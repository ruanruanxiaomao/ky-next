package com.kaoyan.vocab;

import android.net.Uri;
import android.util.Base64;
import android.util.Log;
import android.webkit.DownloadListener;
import android.webkit.WebView;

/**
 * [V8-NEW] WebView DownloadListener 实现。
 *
 * WebView 遇到 <a download> / 下载型链接时会回调本类 onDownloadStart：
 *   - blob:           内容在渲染进程里，原生取不到 → 转交 JS 读取后经 KYNative.saveBase64 回传；
 *   - data:           内容就是 URL 本身 → 原生直接解码落盘（SAF 保存对话框）；
 *   - http(s)/其它：  交给 JS fetch 成 base64 再回传（同源时可用），最终同样走「保存成文件」。
 *
 * 这样无论页面用哪种方式触发下载，最终都统一落到「保存成文件」的 SAF 对话框，
 * 彻底绕开 WebView 对 blob 下载静默丢弃、以及剪贴板/textarea 大字符串瓶颈。
 */
public class DownloadBridge implements DownloadListener {

    private static final String TAG = "KaoyanVocab";

    private final MainActivity activity;

    public DownloadBridge(MainActivity activity) {
        this.activity = activity;
    }

    @Override
    public void onDownloadStart(String url, String userAgent, String contentDisposition,
                                String mimetype, long contentLength) {
        if (url == null) {
            return;
        }
        Log.i(TAG, "[Download] " + url.substring(0, Math.min(url.length(), 96))
                + " mime=" + mimetype + " len=" + contentLength);

        if (url.startsWith("data:")) {
            handleDataUrl(url, contentDisposition);
            return;
        }

        WebView wv = activity.getWebView();
        if (wv == null) {
            return;
        }
        String mime = (mimetype == null || mimetype.isEmpty()) ? "application/octet-stream" : mimetype;
        String filename = guessFileName(contentDisposition, fallbackName(mime));

        String callback = url.startsWith("blob:") ? "__KY_nativeBlobDownload" : "__KY_nativeUrlDownload";
        String js = "(function(){var f=window." + callback + ";"
                + "if(typeof f==='function'){f("
                + jsString(url) + "," + jsString(mime) + "," + jsString(filename)
                + ");return 'ok'}return 'missing'})()";
        try {
            wv.evaluateJavascript(js, new android.webkit.ValueCallback<String>() {
                @Override
                public void onReceiveValue(String value) {
                    if (value != null && value.contains("missing")) {
                        activity.toast("保存失败：页面下载组件未就绪");
                    }
                }
            });
        } catch (Exception e) {
            Log.e(TAG, "[Download] dispatch to page failed", e);
            activity.toast("保存失败：页面组件未就绪");
        }
    }

    private void handleDataUrl(String url, String contentDisposition) {
        try {
            int comma = url.indexOf(',');
            if (comma < 0) {
                return;
            }
            String meta = url.substring(5, comma);      // e.g. "application/json;base64"
            String payload = url.substring(comma + 1);  // may be URL-encoded if not base64
            boolean isBase64 = meta.contains("base64");
            String mime = meta.split(";")[0];
            if (mime.isEmpty()) {
                mime = "application/octet-stream";
            }
            byte[] data = isBase64
                    ? Base64.decode(payload, Base64.DEFAULT)
                    : Uri.decode(payload).getBytes("UTF-8");
            activity.saveToFile(guessFileName(contentDisposition, fallbackName(mime)), mime, data);
        } catch (Exception e) {
            Log.e(TAG, "[Download] data url decode failed", e);
            activity.toast("保存失败：数据解析错误");
        }
    }

    /** disposition 无文件名时按类型给可读兜底名（blob 锚点的 download 属性原生侧拿不到） */
    private static String fallbackName(String mime) {
        if (mime != null && mime.contains("json")) return "ky-export.json";
        if (mime != null && mime.startsWith("text/")) return "ky-export.txt";
        return "download.bin";
    }

    private static String guessFileName(String contentDisposition, String fallback) {
        if (contentDisposition != null) {
            String[] parts = contentDisposition.split(";");
            for (String part : parts) {
                String p = part.trim();
                if (p.startsWith("filename=")) {
                    String name = p.substring("filename=".length()).replace("\"", "").trim();
                    if (!name.isEmpty()) {
                        return name;
                    }
                }
            }
        }
        return fallback;
    }

    /** 生成安全的 JS 字符串字面量：统一走 JSONObject.quote（与 JSON 转义同一套标准实现）。 */
    private static String jsString(String s) {
        return org.json.JSONObject.quote(s);
    }
}
