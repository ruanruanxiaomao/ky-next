package com.kaoyan.vocab;

/**
 * 主页面桥 shim 与来源判定（纯字符串逻辑，不依赖 Android API，便于 JVM 单测）。
 *
 * 安全模型：主 WebView 不调用 addJavascriptInterface，因此任意 18345 文档及其子 iframe
 * 默认都没有 window.KYNative / window.KYTts。只有 18344 主页面的 HTML 会被 LocalServer
 * 注入本 shim，shim 通过 prompt() 调原生；原生侧再校验调用帧 URL 必须属于 18344。
 */
public final class ShellBridge {

    public static final String PROMPT_PREFIX = "__kyBridge:";

    private ShellBridge() {
    }

    static boolean isTrustedBridgeUrl(String url) {
        return url != null && url.startsWith("http://127.0.0.1:18344/");
    }

    static String shimScriptTag() {
        return "<script>(function(){"
                + "if(window.__kyShellShim)return;window.__kyShellShim=true;"
                + "function call(m,a){var r=window.prompt('__kyBridge:'+JSON.stringify({m:m,a:a}),'');"
                + "if(!r)return null;try{return JSON.parse(r)}catch(e){return null}}"
                + "window.KYNative={"
                + "saveBase64:function(f,m,b){call('saveBase64',[f,m,b])},"
                + "publishHtml:function(id,c){var r=call('publishHtml',[id,c]);return typeof r==='string'?r:''},"
                + "docUrl:function(id){var r=call('docUrl',[id]);return typeof r==='string'?r:''},"
                + "getVcToken:function(){var r=call('getVcToken',[]);return typeof r==='string'?r:''}"
                + "};"
                + "window.KYTts={"
                + "speak:function(t,r){call('ttsSpeak',[t,r])},"
                + "stop:function(){call('ttsStop',[])}"
                + "};"
                + "})()</script>";
    }

    /** 把片段插入真实 <head ...> 标签之后；跳过 HTML 注释，避免注释里的 <head> 干扰位置。 */
    static String injectAfterHead(String html, String snippet) {
        if (html == null || html.isEmpty()) {
            return snippet;
        }
        int i = 0;
        while (i < html.length()) {
            int lt = html.indexOf('<', i);
            if (lt < 0) break;
            if (html.startsWith("<!--", lt)) {
                int end = html.indexOf("-->", lt + 4);
                i = end < 0 ? html.length() : end + 3;
                continue;
            }
            if (html.regionMatches(true, lt, "<head", 0, 5)) {
                int after = lt + 5;
                if (after < html.length()) {
                    char next = html.charAt(after);
                    if (next == '>' || Character.isWhitespace(next)) {
                        int close = html.indexOf('>', after);
                        if (close > 0) {
                            return html.substring(0, close + 1) + snippet + html.substring(close + 1);
                        }
                    }
                }
            }
            i = lt + 1;
        }
        return snippet + html;
    }
}
