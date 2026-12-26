package com.kaoyan.vocab;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

/** LocalServer 与 DocServer 共用的 HTTP 小工具（此前两边各一份且 MIME 表已漂移）。 */
final class HttpUtil {

    private HttpUtil() {
    }

    private static final int MAX_LINE_BYTES = 8192;

    static String readLine(InputStream in) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        int ch;
        int read = 0;
        while ((ch = in.read()) != -1) {
            if (ch == '\n') break;
            /* 含 CR 在内的原始字节一并计数，防止纯 CR 流绕过长度上限 */
            if (++read > MAX_LINE_BYTES) throw new IOException("line exceeds 8KB limit");
            if (ch != '\r') b.write(ch);
        }
        if (ch == -1 && b.size() == 0) return null;
        return new String(b.toByteArray(), StandardCharsets.UTF_8);
    }

    static String mime(String name) {
        String n = name.toLowerCase(Locale.ROOT);
        if (n.endsWith(".html") || n.endsWith(".htm")) return "text/html; charset=utf-8";
        if (n.endsWith(".js") || n.endsWith(".mjs")) return "text/javascript; charset=utf-8";
        if (n.endsWith(".css")) return "text/css; charset=utf-8";
        if (n.endsWith(".json")) return "application/json; charset=utf-8";
        if (n.endsWith(".png")) return "image/png";
        if (n.endsWith(".jpg") || n.endsWith(".jpeg")) return "image/jpeg";
        if (n.endsWith(".gif")) return "image/gif";
        if (n.endsWith(".webp")) return "image/webp";
        if (n.endsWith(".svg")) return "image/svg+xml";
        if (n.endsWith(".ico")) return "image/x-icon";
        if (n.endsWith(".pdf")) return "application/pdf";
        if (n.endsWith(".wasm")) return "application/wasm";
        if (n.endsWith(".onnx")) return "application/octet-stream";
        if (n.endsWith(".txt")) return "text/plain; charset=utf-8";
        if (n.endsWith(".woff2")) return "font/woff2";
        if (n.endsWith(".woff")) return "font/woff";
        if (n.endsWith(".ttf")) return "font/ttf";
        if (n.endsWith(".otf")) return "font/otf";
        if (n.endsWith(".webmanifest")) return "application/manifest+json";
        return "application/octet-stream";
    }
}
