package com.kaoyan.vocab;

import android.util.Log;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

/**
 * KY 查看器 · 交互 HTML 的独立源服务（127.0.0.1:18345）。
 *
 * 为什么需要它：iframe 用 srcdoc + sandbox（无 allow-same-origin）时是 opaque origin，
 * localStorage / sessionStorage / cookie / indexedDB 全部抛 SecurityError，相对路径也会解析到
 * KY 自己的 18344 端口。成熟实现（Sandpack / playground-sandbox）都是把用户页面放到
 * **另一个源**上，再开 allow-same-origin：页面能正常读写自己的存储，同时与宿主跨源隔离。
 *
 * 这里用不同端口实现「另一个源」：页面 origin = http://127.0.0.1:18345，
 * 与 KY 的 http://127.0.0.1:18344 不同，父页面 DOM / localStorage 依然读不到。
 * 只监听回环地址，只服务 ky-docs/ 目录下的白名单文件。
 */
class DocServer {
    private static final String TAG = "KyDocServer";
    static final int PORT = 18345;

    /**
     * 兼容样式：Android WebView 在跨源 iframe 里遇到 backdrop-filter 模糊会整块不绘制，
     * 关掉后布局与文字正常。原生桥已不注入 WebView，安全隔离不再依赖页面内脚本。
     */
    private static final String COMPAT =
            "<style id=\"ky-compat\">*,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}</style>";

    private static final int MAX_FILE = 4 * 1024 * 1024;

    private final File root;
    private final ExecutorService pool = new ThreadPoolExecutor(
            2, 8, 30, TimeUnit.SECONDS, new ArrayBlockingQueue<>(64), new ThreadPoolExecutor.AbortPolicy());
    private ServerSocket ss;

    DocServer(File root) {
        this.root = root;
        if (!root.exists()) {
            //noinspection ResultOfMethodCallIgnored
            root.mkdirs();
        }
    }

    String baseUrl() {
        return ss == null ? "" : "http://127.0.0.1:" + PORT;
    }

    void start() throws IOException {
        ServerSocket s = new ServerSocket();
        s.setReuseAddress(true);
        s.bind(new InetSocketAddress(InetAddress.getByName("127.0.0.1"), PORT), 16);
        ss = s;
        Thread t = new Thread(new Runnable() {
            public void run() {
                loop();
            }
        }, "ky-doc-http");
        t.setDaemon(true);
        t.start();
        Log.i(TAG, "serving at " + baseUrl() + " root=" + root.getAbsolutePath());
    }

    void stop() {
        try {
            if (ss != null) ss.close();
        } catch (Throwable ignored) {
        }
        pool.shutdownNow();
        ss = null;
    }

    /** 把页面写到 ky-docs/<id>.html，返回可给 iframe.src 的地址；id 必须是安全字符。 */
    String publish(String id, String html) {
        String safe = safeId(id);
        if (safe.isEmpty() || html == null || html.isEmpty()) {
            return "";
        }
        byte[] bytes = html.getBytes(StandardCharsets.UTF_8);
        if (bytes.length > MAX_FILE) {
            Log.w(TAG, "publish rejected: " + bytes.length + " bytes exceeds " + MAX_FILE);
            return "";
        }
        try {
            File file = new File(root, safe + ".html");
            File tmp = new File(root, safe + ".html.tmp");
            FileOutputStream fos = new FileOutputStream(tmp);
            try {
                fos.write(bytes);
                fos.getFD().sync();
            } finally {
                fos.close();
            }
            if (!tmp.renameTo(file)) {
                //noinspection ResultOfMethodCallIgnored
                tmp.delete();
                throw new IOException("atomic rename failed");
            }
            return baseUrl() + "/d/" + safe + ".html";
        } catch (Throwable e) {
            Log.e(TAG, "publish failed: " + safe, e);
            return "";
        }
    }

    /** 已发布过就返回地址，避免重复过桥传大字符串。 */
    String urlFor(String id) {
        String safe = safeId(id);
        if (safe.isEmpty()) return "";
        File file = new File(root, safe + ".html");
        return file.isFile() ? baseUrl() + "/d/" + safe + ".html" : "";
    }

    private static String safeId(String id) {
        if (id == null) return "";
        StringBuilder b = new StringBuilder();
        boolean altered = false;
        for (int i = 0; i < id.length() && b.length() < 64; i++) {
            char c = id.charAt(i);
            if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9')
                    || c == '-' || c == '_') {
                b.append(c);
            } else {
                altered = true;
            }
        }
        if (b.length() < id.length()) altered = true;
        String s = b.toString();
        /* 丢字符/截断过时加原串哈希后缀，避免不同 id 净化后碰撞互相覆盖 */
        return altered && !s.isEmpty() ? s + "-" + Integer.toHexString(id.hashCode()) : s;
    }

    private void loop() {
        while (ss != null && !ss.isClosed()) {
            final Socket c;
            try {
                c = ss.accept();
            } catch (Throwable e) {
                if (ss != null && !ss.isClosed()) Log.w(TAG, "accept failed: " + e);
                continue;
            }
            /* 有界线程池处理慢连接，队列满时拒绝并关闭，避免连接洪峰耗尽内存与线程 */
            try {
                pool.execute(new Runnable() {
                    public void run() {
                        try {
                            handle(c);
                        } catch (Throwable e) {
                            if (ss != null && !ss.isClosed()) Log.w(TAG, "request failed: " + e);
                        } finally {
                            try {
                                c.close();
                            } catch (Throwable ignored) {
                            }
                        }
                    }
                });
            } catch (RejectedExecutionException rejected) {
                try {
                    c.close();
                } catch (Throwable ignored) {
                }
            }
        }
    }

    private void handle(Socket c) throws IOException {
        c.setSoTimeout(20000);
        InputStream in = new BufferedInputStream(c.getInputStream());
        OutputStream out = c.getOutputStream();
        String line = HttpUtil.readLine(in);
        if (line == null || line.trim().isEmpty()) return;
        String[] parts = line.trim().split(" ");
        if (parts.length < 2) {
            text(out, 400, "bad request");
            return;
        }
        String method = parts[0].toUpperCase(Locale.ROOT);
        String target = parts[1];
        /* 把请求头读掉，保持连接语义干净 */
        String h;
        int hn = 0;
        while ((h = HttpUtil.readLine(in)) != null && !h.isEmpty()) {
            if (++hn > 100) break;
        }
        if (!"GET".equals(method) && !"HEAD".equals(method)) {
            text(out, 405, "method not allowed");
            return;
        }
        int q = target.indexOf('?');
        String path = q >= 0 ? target.substring(0, q) : target;
        if (path.equals("/favicon.ico")) {
            text(out, 204, "");
            return;
        }
        if (!path.startsWith("/d/")) {
            text(out, 404, "not found");
            return;
        }
        String name = path.substring(3);
        if (!name.matches("[A-Za-z0-9._-]{1,80}") || name.contains("..")) {
            text(out, 400, "bad name");
            return;
        }
        File file = new File(root, name);
        String canonical = file.getCanonicalPath();
        if (!canonical.startsWith(root.getCanonicalPath() + File.separator) || !file.isFile()) {
            text(out, 404, "not found");
            return;
        }
        long size = file.length();
        if (size > MAX_FILE) {
            text(out, 413, "too large");
            return;
        }
        byte[] data = readFile(file);
        if (data == null) {
            text(out, 500, "read failed");
            return;
        }
        String mime = HttpUtil.mime(name);
        boolean html = mime.startsWith("text/html");
        if (html) {
            String body = new String(data, StandardCharsets.UTF_8);
            body = ShellBridge.injectAfterHead(body, COMPAT);
            data = body.getBytes(StandardCharsets.UTF_8);
        }
        byte[] head = ("HTTP/1.1 200 OK\r\n"
                + "Content-Type: " + mime + "\r\n"
                + "Content-Length: " + data.length + "\r\n"
                + "Cache-Control: no-store\r\n"
                + "X-Content-Type-Options: nosniff\r\n"
                + (html ? "Content-Security-Policy: frame-ancestors http://127.0.0.1:18344\r\n" : "")
                + "Connection: close\r\n\r\n").getBytes(StandardCharsets.UTF_8);
        out.write(head);
        if (!"HEAD".equals(method)) out.write(data);
        out.flush();
    }

    private static byte[] readFile(File file) {
        try (FileInputStream fis = new FileInputStream(file)) {
            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            int n;
            while ((n = fis.read(buf)) > 0) bos.write(buf, 0, n);
            return bos.toByteArray();
        } catch (Throwable t) {
            Log.w(TAG, "read failed: " + file, t);
            return null;
        }
    }

    private static void text(OutputStream out, int code, String body) throws IOException {
        byte[] b = (body == null ? "" : body).getBytes(StandardCharsets.UTF_8);
        byte[] head = ("HTTP/1.1 " + code + " X\r\n"
                + "Content-Type: text/plain; charset=utf-8\r\n"
                + "Content-Length: " + b.length + "\r\n"
                + "Connection: close\r\n\r\n").getBytes(StandardCharsets.UTF_8);
        out.write(head);
        out.write(b);
        out.flush();
    }
}
