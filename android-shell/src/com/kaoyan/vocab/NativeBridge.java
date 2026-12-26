package com.kaoyan.vocab;

import android.util.Base64;
import android.util.Log;
/**
 * 原生保存与文档发布逻辑。不作为 addJavascriptInterface 注入 WebView；
 * 仅由 MainActivity 在确认调用帧 URL 属于 18344 后分发调用（saveBase64 在后台线程执行）。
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
    public String publishHtml(String id, String content) {
        if (!activity.isTrustedPage()) return "";
        return activity.publishHtml(id == null ? "" : id, content == null ? "" : content);
    }

    /** 已发布过的页面地址；空串表示需要先 publishHtml。 */
    public String docUrl(String id) {
        if (!activity.isTrustedPage()) return "";
        return activity.docUrl(id == null ? "" : id);
    }
}
