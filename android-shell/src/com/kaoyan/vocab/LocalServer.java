package com.kaoyan.vocab;

import android.content.res.AssetManager;
import android.util.Log;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

/**
 * 只监听 127.0.0.1 的迷你 HTTP 服务：把 assets/www 的静态产物以固定端口服务给 KY 主页面。
 * 端口固定（18344），因为 IndexedDB / localStorage 按 origin 隔离，端口一变数据就"丢"了。
 * 此前同类里的 /proxy（开放转发）与 /sysfont（任意文件读）因全仓无消费者已删除。
 */
class LocalServer {
  private static final String TAG = "LocalServer";
  /* 单次请求体上限：pdf 上传/导入够用，同时挡住"一个 Content-Length 就 OOM" */
  private static final int MAX_BODY = 8 * 1024 * 1024;
  private static final int MAX_HEADERS = 100;

  private final AssetManager am;
  private final String root;
  private ServerSocket ss;
  private int port;
  private volatile boolean running = true;
  private final ExecutorService pool = new ThreadPoolExecutor(
          4, 8, 30, TimeUnit.SECONDS, new ArrayBlockingQueue<>(128), new ThreadPoolExecutor.AbortPolicy());

  private final int fixedPort;

  LocalServer(AssetManager am, String root, int port) {
    this.am = am;
    this.root = root == null ? "" : root;
    this.fixedPort = port;
  }

  void start() throws IOException {
    ServerSocket s = new ServerSocket();
    s.setReuseAddress(true);
    try {
      s.bind(new InetSocketAddress(InetAddress.getByName("127.0.0.1"), fixedPort), 16);
    } catch (IOException e) {
      Log.e(TAG, "port " + fixedPort + " bind failed", e);
      try { s.close(); } catch (Throwable ignored) {}
      throw e;
    }
    ss = s;
    port = fixedPort;
    Thread t = new Thread(new Runnable() { public void run() { loop(); } }, "ky-http");
    t.setDaemon(true);
    t.start();
    Log.i(TAG, "serving at " + baseUrl());
  }

  String baseUrl() {
    return ss == null ? "" : "http://127.0.0.1:" + port;
  }

  void stop() {
    running = false;
    try { if (ss != null) ss.close(); } catch (Throwable ignored) {}
    pool.shutdownNow();
  }

  private void loop() {
    while (running) {
      final Socket c;
      try {
        c = ss.accept();
      } catch (Throwable e) {
        if (running) Log.w(TAG, "accept failed: " + e);
        continue;
      }
      /* 有界线程池 + 20s 超时：静态资源请求不应占用长连接与无限线程 */
      try {
        pool.execute(new Runnable() {
          public void run() {
            try {
              handle(c);
            } catch (Throwable e) {
              if (running) Log.w(TAG, "request failed: " + e);
            } finally {
              try { c.close(); } catch (Throwable ignored) {}
            }
          }
        });
      } catch (RejectedExecutionException rejected) {
        try { c.close(); } catch (Throwable ignored) {}
      }
    }
  }

  private void handle(Socket c) throws IOException {
    c.setSoTimeout(20000);
    InputStream in = new BufferedInputStream(c.getInputStream());
    OutputStream out = c.getOutputStream();
    String line = HttpUtil.readLine(in);
    if (line == null || line.trim().length() == 0) return;
    String[] parts = line.trim().split(" ");
    if (parts.length < 2) { writeText(out, 400, "bad request"); return; }

    Map<String, String> hdr = new HashMap<String, String>();
    String h;
    int hn = 0;
    while ((h = HttpUtil.readLine(in)) != null && h.length() > 0) {
      if (++hn > MAX_HEADERS) { writeText(out, 431, "too many headers"); return; }
      int i = h.indexOf(':');
      if (i > 0) hdr.put(h.substring(0, i).trim().toLowerCase(Locale.ROOT), h.substring(i + 1).trim());
    }
    if (!isLoopbackHostHeader(hdr.get("host"))) { writeText(out, 403, "forbidden host"); return; }
    int len;
    try {
      len = Integer.parseInt(hdr.containsKey("content-length") ? hdr.get("content-length") : "0");
    } catch (Throwable ignored) {
      writeText(out, 400, "bad content-length");
      return;
    }
    if (len < 0) len = 0;
    if (len > MAX_BODY) {
      /* 不先分配：直接 413，避免一个 Content-Length 就 OOM */
      writeText(out, 413, "payload too large (> " + (MAX_BODY / 1048576) + "MB)");
      return;
    }
    if (len > 0) {
      int remaining = len;
      byte[] buf = new byte[8192];
      while (remaining > 0) {
        int n = in.read(buf, 0, Math.min(buf.length, remaining));
        if (n < 0) break;
        remaining -= n;
      }
    }

    int q = parts[1].indexOf('?');
    String path = q >= 0 ? parts[1].substring(0, q) : parts[1];
    serveStatic(out, path);
  }

  static boolean isLoopbackHostHeader(String host) {
    if (host == null) return false;
    String value = host.trim().toLowerCase(Locale.ROOT);
    int colon = value.indexOf(':');
    String name = colon >= 0 ? value.substring(0, colon) : value;
    return "127.0.0.1".equals(name) || "localhost".equals(name);
  }

  private void serveStatic(OutputStream out, String rawPath) throws IOException {
    String p;
    try { p = URLDecoder.decode(rawPath, "UTF-8"); } catch (Throwable t) { p = rawPath; }
    /* 逐段校验：拒绝 .. 段（文件名含 ".." 子串的正常文件不受影响） */
    for (String seg : p.split("/")) {
      if (seg.equals("..")) { writeText(out, 400, "bad path"); return; }
    }
    if (p.equals("/") || p.endsWith("/")) p = p + "index.html";
    String asset = root + p;
    byte[] data = readAsset(asset);
    if (data == null) data = readAsset(asset + "/index.html");
    if (data == null) {
      writeText(out, 404, "not found: " + p);
      return;
    }
    String mime = HttpUtil.mime(p);
    if (mime.startsWith("text/html")) {
      /* 仅 18344 主站静态 HTML 注入桥 shim；18345 用户文档不经 LocalServer，永远没有 window.KYNative */
      String html = ShellBridge.injectAfterHead(new String(data, StandardCharsets.UTF_8), ShellBridge.shimScriptTag());
      data = html.getBytes(StandardCharsets.UTF_8);
    }
    byte[] head = ("HTTP/1.1 200 OK\r\n"
        + "Content-Type: " + mime + "\r\n"
        + "Content-Length: " + data.length + "\r\n"
        + "Cache-Control: no-cache\r\n"
        + "X-Content-Type-Options: nosniff\r\n"
        + "Connection: close\r\n\r\n").getBytes(StandardCharsets.UTF_8);
    out.write(head);
    out.write(data);
    out.flush();
  }

  private byte[] readAsset(String path) {
    try (InputStream is = am.open(path)) {
      ByteArrayOutputStream bos = new ByteArrayOutputStream();
      byte[] buf = new byte[16384];
      int n;
      while ((n = is.read(buf)) > 0) bos.write(buf, 0, n);
      return bos.toByteArray();
    } catch (Throwable t) {
      return null;
    }
  }

  private static void writeText(OutputStream out, int code, String text) throws IOException {
    byte[] b = (text == null ? "" : text).getBytes(StandardCharsets.UTF_8);
    byte[] head = ("HTTP/1.1 " + code + " X\r\n"
        + "Content-Type: text/plain; charset=utf-8\r\n"
        + "Content-Length: " + b.length + "\r\n"
        + "X-Content-Type-Options: nosniff\r\n"
        + "Connection: close\r\n\r\n").getBytes(StandardCharsets.UTF_8);
    out.write(head);
    out.write(b);
    out.flush();
  }
}
