package com.kaoyan.vocab;

import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.provider.DocumentsContract;
import android.provider.OpenableColumns;
import android.util.Log;
import android.view.KeyEvent;
import android.view.ViewGroup;
import android.view.Window;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.Closeable;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

/**
 * KY-Toolkit · Android WebView 壳层（平板端 com.kaoyan.vocab；含递归资源解包）
 *
 * 说明：本文件是按原始 APK 内 classes.dex 反汇编（baksmali）忠实还原的壳层源码，
 * 并在 v8 中新增「导出=保存成文件」能力（JS 桥 KYNative + DownloadListener + SAF）。
 * 原始壳层未改动任何逻辑的其余部分，仅新增下载相关代码，位置已用 [V8-NEW] 标注。
 */
public class MainActivity extends Activity {

    private static final String TAG = "KaoyanVocab";
    private static final String ASSET_DIR = "www";
    private static final String HOME_PAGE = "index.html";
    /** 解包指纹文件名（构建期写入 assets/www/.assetver，内容是「版本号-首页md5」）。 */
    private static final String ASSET_STAMP = ".assetver";
    private static final int REQ_FILE_CHOOSER = 0x3e9; // 1001 导入：选择备份文件

    // [V8-NEW] 保存成文件（SAF CREATE_DOCUMENT）请求码
    static final int REQ_SAVE_FILE = 1002;

    // [V2.14] 不再用固定清单：整棵 assets/www 树递归解包（含 math/ 静态资源）。

    private WebView webView;
    private ValueCallback<Uri[]> filePathCallback;

    /** 当前页面 URL（UI 线程在 onPageStarted 更新；桥回调在后台线程只能读这个字段，不能调 webView.getUrl()） */
    private volatile String currentPageUrl = "";

    // 系统「打开方式 / 分享」收到的 Markdown / HTML，等页面加载完再交给 Web 层（VC 旧 JSON/PDF Intent 已移除）
    private String pendingShareMd;
    private String pendingShareMdName;
    /** "markdown" 或 "html"，决定 Web 层用渲染器还是沙盒 iframe 打开。 */
    private String pendingShareMdKind;
    /** VC 生成的 Markdown 带回来的来源会话，用于引用时回到原会话。 */
    private String pendingShareMdConversationId;
    private String pendingShareMdSessionTitle;

    // 平板端原生英文朗读（window.KYTts）
    private KYTTS ttsBridge;
    private NativeBridge nativeBridge;

    private LocalServer wwwServer;
    /** KY 查看器：交互 HTML 的独立源服务（127.0.0.1:18345） */
    private DocServer docServer;

    // [P1-16] 拍照（<input capture> / accept=image/*）待写入的 MediaStore Uri
    private Uri pendingCamUri;

    // [V8-NEW] 待写入的目标文件名与内容（SAF 保存对话框返回后写盘）
    private String pendingSaveName;
    private byte[] pendingSaveBytes;

    /** VC openKyApp 拉起的同步请求：ky_target_route 仅放行内部 hash 路由字符，避免脚本注入。 */
    private String pendingKySyncRoute;

    private void captureKySyncIntent(Intent intent) {
        if (intent == null || !intent.getBooleanExtra("ky_sync_now", false)) {
            return;
        }
        String route = intent.getStringExtra("ky_target_route");
        if (route == null || route.trim().isEmpty() || "#/reader".equals(route.trim())) {
            route = "#/library";
        } else if (!route.startsWith("#/") || !route.matches("#/[A-Za-z0-9/_=%-]*")) {
            route = "#/library";
        }
        this.pendingKySyncRoute = route;
    }

    private void dispatchPendingKySync(WebView view) {
        final String route = this.pendingKySyncRoute;
        if (route == null || view == null) {
            return;
        }
        this.pendingKySyncRoute = null;
        String script = "(function(){try{var r=" + JSONObject.quote(route)
                + ";if(/^#\\/[A-Za-z0-9/_=%-]*$/.test(r)&&location.hash!==r){location.hash=r;}"
                + "window.dispatchEvent(new Event('ky-force-sync'));}catch(e){}})();";
        view.evaluateJavascript(script, null);
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        captureShareIntent(getIntent());
        captureKySyncIntent(getIntent());

        Window window = getWindow();
        window.setStatusBarColor(0xFFF6F4EF);
        window.setNavigationBarColor(0xFFF6F4EF);

        WebView wv = new WebView(this);
        this.webView = wv;
        wv.setLayoutParams(new ViewGroup.LayoutParams(-1, -1));
        // [v3.21.7] WebView 还没画出内容的那一帧原来是一块白/灰空白窗，和纸色界面反差很大，
        // 看起来就是「先旧后新」。两处都要设：窗口底色（WebView 首次绘制前露出的就是它）
        // 与 WebView 自身底色（内容区铺开前）。
        getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(0xFFF5EFE2));
        wv.setBackgroundColor(0xFFF5EFE2);
        setContentView(wv);

        configureWebView();

        File wwwDir = new File(getFilesDir(), ASSET_DIR);
        /* v3.18.1（审计 2.1）：assets/www 解包后约 186MB（其中 tts 的 base64 脚本 169MB），
           原来每次冷启动都无条件全量重写一遍。构建期已把内容指纹写进
           assets/www/.assetver，这里和磁盘上的同一份比对：一致且首页存在就跳过；
           APK 一更新指纹立刻不同，自动重新解包。 */
        String stampAsset = readAssetText(ASSET_DIR + "/" + ASSET_STAMP);
        File stampFile = new File(wwwDir, ASSET_STAMP);
        String stampDisk = readTextFile(stampFile);
        if (!stampAsset.isEmpty() && stampAsset.equals(stampDisk)
                && new File(wwwDir, HOME_PAGE).exists()) {
            Log.i(TAG, "assets skip: stamp unchanged (" + stampAsset + ")");
        } else {
            int count = extractAssets(wwwDir);
            Log.i(TAG, "assets extracted: " + count + " file(s) -> " + wwwDir.getAbsolutePath());
        }

        File home = new File(wwwDir, HOME_PAGE);
        if (!home.exists()) {
            Log.e(TAG, "home page missing: " + home.getAbsolutePath());
            this.webView.loadDataWithBaseURL(null,
                    "<!DOCTYPE html><meta charset='utf-8'><body style='font:16px/1.7 system-ui;padding:2rem;background:#f6f4ef;color:#1b1a18'><h2>资源解包失败</h2><p>未能把内置页面写入应用目录，请重装应用。</p><p style='color:#6f6759;font-size:13px'>"
                            + home.getAbsolutePath() + "</p></body>",
                    "text/html", "utf-8", null);
            return;
        }
        if (this.wwwServer != null && !this.wwwServer.baseUrl().isEmpty()) {
            this.webView.loadUrl(this.wwwServer.baseUrl() + "/");
        } else {
            this.webView.loadDataWithBaseURL(null,
                    "<!DOCTYPE html><meta charset='utf-8'><body style='font:16px/1.7 system-ui;padding:2rem;background:#f6f4ef;color:#1b1a18'><h2>本地服务启动失败</h2><p>请重启应用以恢复 18344 本地页面服务。</p></body>",
                    "text/html", "utf-8", null);
        }
    }

    /** 读取系统「打开方式 / 分享」投递的 Markdown / HTML（文本或 content:// URI）。 */
    private void captureShareIntent(Intent intent) {
        if (intent == null) {
            return;
        }
        String action = intent.getAction();
        /* 「打开方式」：其它应用用 VIEW 直接把 .md / .html 交给本应用 */
        if (Intent.ACTION_VIEW.equals(action) && intent.getData() != null) {
            captureMarkdownMeta(null);
            captureMarkdownUri(intent.getData(), intent.getType());
            return;
        }
        if (!Intent.ACTION_SEND.equals(action)) {
            return;
        }
        Uri stream = intent.hasExtra(Intent.EXTRA_STREAM)
                ? intent.getParcelableExtra(Intent.EXTRA_STREAM)
                : null;
        if (stream != null) {
            String name = displayName(stream);
            if (isMarkdownName(name) || isHtmlName(name)
                    || isMarkdownMime(intent.getType()) || isHtmlMime(intent.getType())) {
                captureMarkdownMeta(intent);
                captureMarkdownUri(stream, intent.getType());
            }
            return;
        }
        String text = intent.getStringExtra(Intent.EXTRA_TEXT);
        if (text == null || text.trim().isEmpty()) {
            return;
        }
        if (!isMarkdownMime(intent.getType()) && !isHtmlMime(intent.getType())) {
            return;
        }
        this.pendingShareMd = text;
        this.pendingShareMdKind = isHtmlMime(intent.getType()) ? "html" : "markdown";
        String title = intent.getStringExtra(Intent.EXTRA_SUBJECT);
        String fallback = "html".equals(this.pendingShareMdKind) ? "分享的页面.html" : "分享的文档.md";
        this.pendingShareMdName = title == null || title.trim().isEmpty() ? fallback : title.trim();
        captureMarkdownMeta(intent);
        Log.i(TAG, "[share] received " + this.pendingShareMdKind + " text chars=" + text.length());
    }

    private static boolean isMarkdownName(String name) {
        if (name == null) {
            return false;
        }
        String lower = name.toLowerCase();
        return lower.endsWith(".md") || lower.endsWith(".markdown") || lower.endsWith(".txt");
    }

    private static boolean isMarkdownMime(String type) {
        if (type == null) {
            return false;
        }
        String lower = type.toLowerCase();
        return lower.contains("markdown");
    }

    private static boolean isHtmlName(String name) {
        if (name == null) {
            return false;
        }
        String lower = name.toLowerCase();
        return lower.endsWith(".html") || lower.endsWith(".htm");
    }

    private static boolean isHtmlMime(String type) {
        if (type == null) {
            return false;
        }
        String lower = type.toLowerCase();
        return lower.contains("text/html") || lower.contains("xhtml");
    }

    /** HTML 自包含页面通常更大，放宽到 2MB；超出后浏览器的 localStorage 也存不下。 */
    private static final int MAX_SHARE_TEXT_BYTES = 2_000_000;

    /** 读取一个 .md / .html URI，转成 UTF-8 文本交给 Web 层。 */
    private void captureMarkdownUri(Uri uri, String mime) {
        if (uri == null) {
            return;
        }
        byte[] bytes = readAll(uri);
        if (bytes == null || bytes.length == 0) {
            Log.e(TAG, "[vc-share] document read failed: " + uri);
            return;
        }
        if (bytes.length > MAX_SHARE_TEXT_BYTES) {
            toast("文档过大（上限约 2MB）");
            return;
        }
        String name = displayName(uri);
        boolean html = isHtmlName(name) || isHtmlMime(mime);
        if (name == null || name.trim().isEmpty()) {
            name = html ? "分享的页面.html" : (isMarkdownMime(mime) ? "分享的文档.md" : "shared.md");
        }
        this.pendingShareMdKind = html ? "html" : "markdown";
        this.pendingShareMd = new String(bytes, java.nio.charset.StandardCharsets.UTF_8);
        this.pendingShareMdName = name;
        Log.i(TAG, "[vc-share] received " + this.pendingShareMdKind + " chars=" + this.pendingShareMd.length() + " name=" + name);
    }

    /** VC 分享 Markdown 时附带的来源会话；普通「打开方式」没有这两个 extra。 */
    private void captureMarkdownMeta(Intent intent) {
        String conversationId = intent == null ? null : intent.getStringExtra("ky_conversation_id");
        String sessionTitle = intent == null ? null : intent.getStringExtra("ky_session_title");
        this.pendingShareMdConversationId = conversationId == null ? "" : conversationId.trim();
        this.pendingShareMdSessionTitle = sessionTitle == null ? "" : sessionTitle.trim();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        captureShareIntent(intent);
        captureKySyncIntent(intent);
        if (this.webView != null && this.pendingShareMd != null) {
            dispatchPendingMd(this.webView);
        }
        if (this.webView != null && this.pendingKySyncRoute != null && !this.currentPageUrl.isEmpty()) {
            dispatchPendingKySync(this.webView);
        }
    }

    /** Markdown / HTML 以文本事件交给 Web 层，由 KY 查看器导入并打开。 */
    private void dispatchPendingMd(WebView view) {
        final String text = this.pendingShareMd;
        final String name = this.pendingShareMdName == null ? "分享的文档.md" : this.pendingShareMdName;
        final String kind = this.pendingShareMdKind == null ? "markdown" : this.pendingShareMdKind;
        final String conversationId = this.pendingShareMdConversationId == null ? "" : this.pendingShareMdConversationId;
        final String sessionTitle = this.pendingShareMdSessionTitle == null ? "" : this.pendingShareMdSessionTitle;
        if (text == null || view == null) {
            return;
        }
        try {
            JSONObject payload = new JSONObject().put("name", name).put("text", text).put("kind", kind);
            if (!conversationId.isEmpty()) {
                payload.put("conversationId", conversationId);
            }
            if (!sessionTitle.isEmpty()) {
                payload.put("sessionTitle", sessionTitle);
            }
            view.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('ky-share-md',{detail:"
                            + payload.toString()
                            + "}))",
                    null);
            this.pendingShareMd = null;
            this.pendingShareMdName = null;
            this.pendingShareMdKind = null;
            this.pendingShareMdConversationId = null;
            this.pendingShareMdSessionTitle = null;
        } catch (Exception error) {
            Log.e(TAG, "[vc-share] markdown dispatch failed: " + error.getMessage());
            toast("分享文档发送失败，请重新分享");
        }
    }

    /** [P1-16] 这次 <input type=file> 请求的是不是图片（capture 或 accept=image/*）。 */
    private boolean wantsImage(WebChromeClient.FileChooserParams params) {
        try {
            if (params.isCaptureEnabled()) return true;
            String[] acc = params.getAcceptTypes();
            if (acc != null) {
                for (String a : acc) {
                    if (a != null && a.toLowerCase().contains("image")) return true;
                }
            }
        } catch (Throwable ignored) {
        }
        return false;
    }

    /** [P1-16] 「拍照 / 从相册选」选择器；拍照目标用 MediaStore 预插 Uri（无需 FileProvider）。 */
    private Intent buildImageChooser() {
        try {
            Intent gallery = new Intent(Intent.ACTION_GET_CONTENT);
            gallery.addCategory(Intent.CATEGORY_OPENABLE);
            gallery.setType("image/*");
            Intent chooser = Intent.createChooser(gallery, "拍照或从相册选择");
            try {
                android.content.ContentValues v = new android.content.ContentValues();
                v.put(android.provider.MediaStore.Images.Media.DISPLAY_NAME,
                        "ky_note_" + System.currentTimeMillis() + ".jpg");
                v.put(android.provider.MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                Uri target = getContentResolver().insert(
                        android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                if (target != null) {
                    Intent capture = new Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE);
                    capture.putExtra(android.provider.MediaStore.EXTRA_OUTPUT, target);
                    capture.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    this.pendingCamUri = target;
                    chooser.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{capture});
                }
            } catch (Exception e) {
                Log.w(TAG, "camera intent unavailable", e);
            }
            return chooser;
        } catch (Exception e) {
            Log.e(TAG, "buildImageChooser failed", e);
            return null;
        }
    }

    private void configureWebView() {
        WebSettings settings = this.webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        /* 主界面固定从 http://127.0.0.1:18344/ 加载，不再使用 file://：
           关闭文件访问与 file 跨源，阻断 file:// 读取本地文件或跨域外发。 */
        settings.setAllowFileAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setAllowContentAccess(false);
        settings.setLoadWithOverviewMode(false);
        settings.setUseWideViewPort(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setTextZoom(100);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);

        // [V3.0-NEW] 换页/重载时把上一页的原生请求全部掐断，避免回调写进新页面
        this.webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                MainActivity.this.currentPageUrl = url == null ? "" : url;
                super.onPageStarted(view, url, favicon);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (MainActivity.this.pendingShareMd != null) {
                    MainActivity.this.dispatchPendingMd(view);
                }
                if (MainActivity.this.pendingKySyncRoute != null) {
                    MainActivity.this.dispatchPendingKySync(view);
                }
                super.onPageFinished(view, url);
            }
        });

        this.webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                             FileChooserParams params) {
                if (MainActivity.this.filePathCallback != null) {
                    MainActivity.this.filePathCallback.onReceiveValue(null);
                }
                MainActivity.this.filePathCallback = callback;
                MainActivity.this.pendingCamUri = null;

                // [P1-16] 内嵌笔记 App 的「拍题」走 <input type=file capture>：
                // 只有 ACTION_OPEN_DOCUMENT 是打不开相机的，这里按 accept/capture 分流，
                // 给一个「拍照 / 从相册选」的选择器（拍照用 MediaStore 预插 Uri，免 FileProvider）。
                Log.i(TAG, "[chooser] capture=" + params.isCaptureEnabled()
                        + " accept=" + java.util.Arrays.toString(params.getAcceptTypes())
                        + " wantsImage=" + wantsImage(params));
                if (wantsImage(params)) {
                    Intent chooser = buildImageChooser();
                    Log.i(TAG, "[chooser] chooser=" + (chooser == null ? "null" : "built")
                            + " uri=" + pendingCamUri);
                    if (chooser != null) {
                        try {
                            MainActivity.this.startActivityForResult(chooser, REQ_FILE_CHOOSER);
                            return true;
                        } catch (Exception eImg) {
                            Log.w(TAG, "image chooser failed, fallback to document picker", eImg);
                            MainActivity.this.pendingCamUri = null;
                        }
                    }
                }

                Log.w(TAG, "[chooser] fallback to ACTION_OPEN_DOCUMENT (camera not offered)");
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                // v2.12 [批量导入]：允许在系统选择器里一次勾选多个文件
                // v2.13：GET_CONTENT 在多选上不稳定，改用 OPEN_DOCUMENT（SAF，多选更可靠）
                intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                Intent chooser = Intent.createChooser(intent, "选择备份文件（可多选）");
                chooser.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                try {
                    MainActivity.this.startActivityForResult(chooser, REQ_FILE_CHOOSER);
                } catch (Exception e) {
                    Log.e(TAG, "failed to open file chooser", e);
                    MainActivity.this.filePathCallback = null;
                    return false;
                }
                return true;
            }

            @Override
            public boolean onJsPrompt(WebView view, String url, String message,
                                      String defaultValue, android.webkit.JsPromptResult result) {
                if (message != null && message.startsWith(ShellBridge.PROMPT_PREFIX)) {
                    return MainActivity.this.handleShellBridgePrompt(url, message, result);
                }
                return super.onJsPrompt(view, url, message, defaultValue, result);
            }
        });

        /* 桥 shim 由 LocalServer 只注入 18344 主页 HTML；原生侧按调用帧 URL 再验一次来源。
           不再调用 addJavascriptInterface，避免跨源 iframe / srcdoc 子帧继承原生桥。 */
        this.nativeBridge = new NativeBridge(this);
        this.ttsBridge = new KYTTS(this);
        // [V8-NEW] ② DownloadListener：捕获 <a download>、blob:、data:、http(s) 等下载
        this.webView.setDownloadListener(new DownloadBridge(this));

        try {
            this.wwwServer = new LocalServer(getAssets(), "www", 18344);
            this.wwwServer.start();
            Log.i(TAG, "www server: " + this.wwwServer.baseUrl());
        } catch (Throwable eW) {
            Log.e(TAG, "www server failed", eW);
        }

        /* KY 查看器：把交互 HTML 放到 18345（不同源，页面可以用自己的存储，仍读不到 KY 的） */
        try {
            this.docServer = new DocServer(new File(getFilesDir(), "ky-docs"));
            this.docServer.start();
            Log.i(TAG, "doc server: " + this.docServer.baseUrl());
        } catch (Throwable eD) {
            Log.e(TAG, "doc server failed", eD);
        }

        this.webView.setBackgroundColor(0xFFF6F4EF);
        this.webView.setOverScrollMode(ViewGroup.OVER_SCROLL_NEVER);
        this.webView.setLongClickable(false);
        this.webView.setHapticFeedbackEnabled(false);

        // 仅 debuggable 构建开启 WebView 远程调试，不再接受共享存储里的 /sdcard/ky_debug 开关
        WebView.setWebContentsDebuggingEnabled(
                (getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0);
    }

    // [V2.14-NEW] 递归解包 assets/www/ 下的全部文件（支持 math/ 等子目录树）。
    // 旧版用固定 ASSET_FILES 清单，无法携带新增静态资源；改为遍历整棵 assets/www。
    /** 读 APK 内的小文本资源（解包指纹用）；失败返回空串。 */
    private String readAssetText(String path) {
        InputStream in = null;
        try {
            in = getAssets().open(path);
            return readStream(in);
        } catch (Exception e) {
            Log.w(TAG, "readAssetText failed: " + path, e);
            return "";
        } finally {
            closeQuietly(in);
        }
    }

    /** 读磁盘上的小文本文件；失败返回空串。 */
    private static String readTextFile(File f) {
        if (f == null || !f.exists() || f.length() > 4096) {
            return "";
        }
        InputStream in = null;
        try {
            in = new FileInputStream(f);
            return readStream(in);
        } catch (Exception e) {
            Log.w(TAG, "readTextFile failed: " + f, e);
            return "";
        } finally {
            closeQuietly(in);
        }
    }

    private static String readStream(InputStream in) throws IOException {
        byte[] buf = new byte[256];
        int n = in.read(buf);
        if (n <= 0) {
            return "";
        }
        return new String(buf, 0, Math.min(n, buf.length), "UTF-8").trim();
    }

    private int extractAssets(File root) {
        if (!root.exists() && !root.mkdirs()) {
            Log.e(TAG, "cannot create " + root);
            return 0;
        }
        int ok = extractTree(ASSET_DIR, root);
        Log.i(TAG, "extractAssets done: " + ok + " file(s)");
        return ok;
    }

    private int extractTree(String assetPath, File out) {
        String[] children = null;
        try {
            children = getAssets().list(assetPath);
        } catch (IOException e) {
            Log.e(TAG, "list assets failed: " + assetPath, e);
        }
        if (children == null) {
            return 0;
        }
        if (children.length == 0) {
            // 无子项：视作文件（对目录 open 会失败，由 copyAssetFile 兜底）
            return copyAssetFile(assetPath, out);
        }
        if (!out.exists() && !out.mkdirs()) {
            Log.e(TAG, "cannot create dir " + out);
            return 0;
        }
        int ok = 0;
        for (String name : children) {
            ok += extractTree(assetPath + "/" + name, new File(out, name));
        }
        return ok;
    }

    private int copyAssetFile(String assetPath, File out) {
        InputStream in = null;
        OutputStream os = null;
        try {
            in = getAssets().open(assetPath);
            File parent = out.getParentFile();
            if (parent != null && !parent.exists() && !parent.mkdirs()) {
                return 0;
            }
            os = new FileOutputStream(out);
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) {
                os.write(buf, 0, n);
            }
            os.flush();
            return 1;
        } catch (IOException e) {
            // 输出流已打开才算写失败；目录无法作为文件打开属预期、建目录后忽略
            if (os != null) Log.e(TAG, "copy asset failed: " + assetPath, e);
            if (!out.exists()) {
                out.mkdirs();
            }
            return 0;
        } finally {
            closeQuietly(in);
            closeQuietly(os);
        }
    }

    private static void closeQuietly(Closeable c) {
        if (c != null) {
            try {
                c.close();
            } catch (IOException ignored) {
            }
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        // [V8-NEW] 保存成文件：把待写内容写入用户选择的 Uri
        if (requestCode == REQ_SAVE_FILE) {
            Uri target = (resultCode == RESULT_OK && data != null) ? data.getData() : null;
            byte[] bytes = this.pendingSaveBytes;
            String name = this.pendingSaveName;
            this.pendingSaveBytes = null;
            this.pendingSaveName = null;
            if (target == null || bytes == null) {
                if (bytes != null) {
                    toast("已取消保存");
                }
                return;
            }
            OutputStream os = null;
            try {
                os = getContentResolver().openOutputStream(target);
                if (os != null) {
                    os.write(bytes);
                    os.flush();
                    toast("已保存：" + name);
                } else {
                    toast("保存失败：无法写入目标文件");
                }
            } catch (Exception e) {
                Log.e(TAG, "save failed", e);
                toast("保存失败：" + e.getMessage());
            } finally {
                closeQuietly(os);
            }
            return;
        }

        if (requestCode == REQ_FILE_CHOOSER) {
            if (this.filePathCallback == null) {
                super.onActivityResult(requestCode, resultCode, data);
                return;
            }
            Uri[] result = null;
            if (resultCode == RESULT_OK && data != null) {
                ClipData clip = data.getClipData();
                if (clip != null) {
                    int count = clip.getItemCount();
                    ArrayList<Uri> uris = new ArrayList<>();
                    for (int i = 0; i < count; i++) {
                        Uri uri = clip.getItemAt(i).getUri();
                        if (uri != null) {
                            uris.add(uri);
                        }
                    }
                    if (!uris.isEmpty()) {
                        result = uris.toArray(new Uri[0]);
                    }
                } else {
                    Uri uri = data.getData();
                    if (uri != null) {
                        result = new Uri[]{uri};
                    }
                }
            }
            // [P1-16] 拍照分支：相机 Activity 只写 EXTRA_OUTPUT，data 是 null
            if (result == null && this.pendingCamUri != null && resultCode == RESULT_OK) {
                result = new Uri[]{this.pendingCamUri};
            } else if (result == null && this.pendingCamUri != null && resultCode != RESULT_OK) {
                // 用户取消拍照：把预插的空记录删掉，别在相册里留空图
                try {
                    getContentResolver().delete(this.pendingCamUri, null, null);
                } catch (Exception ignored) {
                }
            }
            this.pendingCamUri = null;
            this.filePathCallback.onReceiveValue(result);
            this.filePathCallback = null;
            return;
        }

        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    protected void onDestroy() {
        if (this.ttsBridge != null) {
            this.ttsBridge.shutdown();
            this.ttsBridge = null;
        }
        // 必须停掉 www 服务：否则 Activity 重建后新实例绑不上 18344，主页面无法从预期 origin 加载
        if (this.wwwServer != null) {
            try {
                this.wwwServer.stop();
            } catch (Throwable ignored) {
            }
            this.wwwServer = null;
        }
        if (this.docServer != null) {
            try {
                this.docServer.stop();
            } catch (Throwable ignored) {
            }
            this.docServer = null;
        }
        if (this.webView != null) {
            this.webView.loadUrl("about:blank");
            this.webView.destroy();
            this.webView = null;
        }
        super.onDestroy();
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK
                && this.webView != null
                && this.webView.canGoBack()) {
            this.webView.goBack();
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }

    // [V8-NEW] —— 供 NativeBridge / DownloadBridge 调用 ——

    WebView getWebView() {
        return this.webView;
    }

    /** 文件名清洗：SAF 的 EXTRA_TITLE 直接吃字符串，带 \ / : * ? " < > | 或控制字符时
     *  部分 ROM 会打不开对话框 / 落盘失败（审计 1.5）。这里统一处理成安全名。 */
    static String cleanName(String raw) {
        if (raw == null || raw.trim().isEmpty()) {
            return "kaoyan-export.json";
        }
        StringBuilder sb = new StringBuilder(raw.length());
        for (int i = 0; i < raw.length(); i++) {
            char c = raw.charAt(i);
            if (c < 0x20 || c == '\\' || c == '/' || c == ':' || c == '*'
                    || c == '?' || c == '"' || c == '<' || c == '>' || c == '|') {
                sb.append('_');
            } else {
                sb.append(c);
            }
        }
        String s = sb.toString().trim();
        if (s.isEmpty()) {
            return "kaoyan-export.json";
        }
        if (s.length() > 96) {
            s = s.substring(0, 96);
        }
        return s;
    }

    /** 顶层页面来源校验：仅 KY 自己的 18344 主站页面可信（file:// 兜底已移除） */
    boolean isTrustedPage() {
        String url = this.currentPageUrl;
        if ((url == null || url.isEmpty()) && this.webView != null) {
            try {
                url = this.webView.getUrl();
            } catch (Throwable ignored) {
                return false;
            }
        }
        return ShellBridge.isTrustedBridgeUrl(url);
    }

    /** prompt 桥入口：url 为发起 prompt 的帧 URL，必须属于 18344；18345 及其子帧直接拒绝且不触达业务方法。 */
    private boolean handleShellBridgePrompt(String url, String message, android.webkit.JsPromptResult result) {
        if (!ShellBridge.isTrustedBridgeUrl(url) || !isTrustedPage()) {
            Log.w(TAG, "[bridge] rejected bridge prompt from untrusted frame: " + url);
            result.confirm("null");
            return true;
        }
        try {
            JSONObject req = new JSONObject(message.substring(ShellBridge.PROMPT_PREFIX.length()));
            String method = req.optString("m", "");
            JSONArray args = req.optJSONArray("a");
            result.confirm(dispatchShellBridge(method, args == null ? new JSONArray() : args));
        } catch (Exception e) {
            Log.w(TAG, "[bridge] malformed bridge request: " + e.getMessage());
            result.confirm("null");
        }
        return true;
    }

    private String dispatchShellBridge(String method, JSONArray args) {
        switch (method) {
            case "publishHtml":
                return JSONObject.quote(publishHtml(args.optString(0, ""), args.optString(1, "")));
            case "docUrl":
                return JSONObject.quote(docUrl(args.optString(0, "")));
            case "getVcToken":
                return JSONObject.quote(getVcBridgeToken());
            case "saveBase64":
                final String name = args.optString(0, "");
                final String mime = args.optString(1, "");
                final String b64 = args.optString(2, "");
                new Thread(new Runnable() {
                    @Override
                    public void run() {
                        if (nativeBridge != null) nativeBridge.saveBase64(name, mime, b64);
                    }
                }, "ky-save-bridge").start();
                return JSONObject.quote("ok");
            case "ttsSpeak":
                if (ttsBridge != null) ttsBridge.speak(args.optString(0, ""), (float) args.optDouble(1, 1.0));
                return JSONObject.quote("ok");
            case "ttsStop":
                if (ttsBridge != null) ttsBridge.stop();
                return JSONObject.quote("ok");
            default:
                Log.w(TAG, "[bridge] unknown bridge method: " + method);
                return "null";
        }
    }

    /** 通过 VC 的 ContentProvider 获取本次进程随机 Token；仅 com.kaoyan.vocab 包名会被系统放行。 */
    private String getVcBridgeToken() {
        try {
            android.os.Bundle res = getContentResolver().call(
                    Uri.parse("content://com.vcassistant.bridgeauth"), "getToken", null, null);
            String token = res == null ? "" : res.getString("token", "");
            if (token.isEmpty()) Log.w(TAG, "[bridge] VC bridge token is empty");
            return token;
        } catch (Exception e) {
            Log.w(TAG, "[bridge] failed to obtain VC token: " + e.getMessage());
            return "";
        }
    }

    /** 弹出系统「保存到…」对话框（SAF CREATE_DOCUMENT），用户选定位置后写入。 */
    void saveToFile(final String filename, final String mimeType, final byte[] data) {
        final String safeName = cleanName(filename);
        final String safeMime = (mimeType == null || mimeType.isEmpty())
                ? "application/octet-stream" : mimeType;
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                pendingSaveName = safeName;
                pendingSaveBytes = data;
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType(safeMime);
                intent.putExtra(Intent.EXTRA_TITLE, safeName);
                try {
                    startActivityForResult(intent, REQ_SAVE_FILE);
                } catch (Exception e) {
                    Log.e(TAG, "failed to open save dialog", e);
                    pendingSaveName = null;
                    pendingSaveBytes = null;
                    toast("无法打开保存对话框：" + e.getMessage());
                }
            }
        });
    }


    /** KY 查看器：把交互 HTML 发布到独立源，返回 iframe 可用的地址。 */
    String publishHtml(String id, String content) {
        if (this.docServer == null) return "";
        return this.docServer.publish(id, content);
    }


    String docUrl(String id) {
        return this.docServer == null ? "" : this.docServer.urlFor(id);
    }

    /** 原生 TTS 读完一句：通知网页推进下一句。 */
    void onTtsDone() {
        final WebView wv = this.webView;
        if (wv == null) return;
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (MainActivity.this.webView == null) return;
                MainActivity.this.webView.evaluateJavascript(
                        "window.__kyTtsDone&&window.__kyTtsDone();", null);
            }
        });
    }

    void toast(final String message) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                Toast.makeText(MainActivity.this, message, Toast.LENGTH_SHORT).show();
            }
        });
    }

    private byte[] readAll(Uri uri) {
        InputStream in = null;
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        try {
            in = getContentResolver().openInputStream(uri);
            if (in == null) {
                return null;
            }
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) {
                bos.write(buf, 0, n);
            }
            return bos.toByteArray();
        } catch (Exception e) {
            Log.e(TAG, "readAll failed: " + uri, e);
            return null;
        } finally {
            closeQuietly(in);
        }
    }

    private String displayName(Uri uri) {
        Cursor cursor = null;
        try {
            cursor = getContentResolver().query(uri,
                    new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null);
            if (cursor != null && cursor.moveToFirst()) {
                int idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (idx >= 0) {
                    return cursor.getString(idx);
                }
            }
        } catch (Exception ignored) {
        } finally {
            if (cursor != null) {
                cursor.close();
            }
        }
        return null;
    }

}
