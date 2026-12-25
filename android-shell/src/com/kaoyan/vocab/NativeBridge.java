package com.kaoyan.vocab;

import android.util.Base64;
import android.util.Log;
import android.webkit.JavascriptInterface;

/**
 * JS → 原生桥。页面通过 window.KYNative.* 调用（仅 KY 自己的页面，见 MainActivity.isTrustedPage）。
 *
 * 暴露给页面的方法（仅 @JavascriptInterface 注解的方法可见，API17+ 安全约束）：
 *   saveBase64(filename, mimeType, base64)  —— blob 导出经 JS 读成 base64 后回传落盘
 *   publishHtml(id, content) / docUrl(id)   —— 交互 HTML 发布到 18345 独立源
 * （引用到 VC 已改走 MCP ky_quote，不再经原生桥）
 *
 * 三方（WebView JS 桥）回调运行在 JavaBridge 后台线程，故所有 UI 动作都转交主线程。
 */
public class NativeBridge {

    private static final String TAG = "KaoyanVocab";

    private final MainActivity activity;

    public NativeBridge(MainActivity activity) {
        this.activity = activity;
    }

    /** 导出体积上限：base64 长度 96MB ≈ 原文 72MB。
     *  原来直接 decode 任意长度，超大内容会在 decode 与 SAF 写盘两处炸，
     *  而且只提示「内容解码错误」，用户无从判断。 */
    private static final long MAX_SAVE_B64 = 96L * 1024 * 1024;

    @JavascriptInterface
    public void saveBase64(String filename, String mimeType, String base64) {
        if (!activity.isTrustedPage()) {
            Log.w(TAG, "[KYNative] saveBase64 rejected: untrusted page");
            return;
        }
        try {
            String s = base64 == null ? "" : base64;
            if (s.length() > MAX_SAVE_B64) {
                Log.w(TAG, "[KYNative] saveBase64 too large: " + s.length() + " chars");
                activity.toast("保存失败：内容过大（上限约 72MB），请分批导出");
                return;
            }
            byte[] data = Base64.decode(s, Base64.DEFAULT);
            Log.i(TAG, "[KYNative] saveBase64 " + filename + " (" + data.length + " B)");
            activity.saveToFile(filename, mimeType, data);
        } catch (Exception e) {
            Log.e(TAG, "[KYNative] saveBase64 failed", e);
            activity.toast("保存失败：内容解码错误");
        }
    }

    /**
     * 交互 HTML：把页面写到 18345 的独立源并返回 iframe 地址。
     * 页面在独立源里可用 localStorage / indexedDB，但与 KY 跨源隔离。
     */
    @JavascriptInterface
    public String publishHtml(String id, String content) {
        if (!activity.isTrustedPage()) return "";
        return activity.publishHtml(id == null ? "" : id, content == null ? "" : content);
    }

    /** 已发布过的页面地址；空串表示需要先 publishHtml。 */
    @JavascriptInterface
    public String docUrl(String id) {
        if (!activity.isTrustedPage()) return "";
        return activity.docUrl(id == null ? "" : id);
    }
}
