package com.kaoyan.vocab;

import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Log;
import android.webkit.JavascriptInterface;

import java.util.Locale;

/**
 * 平板端原生英文朗读桥（window.KYTts）。
 *
 * Android WebView 不提供 Web Speech API 的 speechSynthesis，浏览器的朗读按钮会被隐藏，
 * 这里用系统 TextToSpeech 补上：页面逐句调用 speak(text, rate)，读完由原生回调
 * window.__kyTtsDone() 推进下一句。
 */
public class KYTTS implements TextToSpeech.OnInitListener {

    private static final String TAG = "KaoyanVocab";

    private final MainActivity activity;
    private TextToSpeech tts;
    private volatile boolean ready = false;
    private volatile boolean speaking = false;
    private String pendingText;
    private float pendingRate = 1f;
    private long utteranceSeed = 0;

    public KYTTS(MainActivity activity) {
        this.activity = activity;
        try {
            this.tts = new TextToSpeech(activity, this);
        } catch (Throwable e) {
            Log.e(TAG, "TextToSpeech init failed", e);
            this.tts = null;
            this.ready = false;
        }
    }

    @Override
    public void onInit(int status) {
        if (status != TextToSpeech.SUCCESS || this.tts == null) {
            this.ready = false;
            Log.w(TAG, "TTS init status=" + status);
            this.activity.toast("系统英文语音不可用，请在系统设置中安装语音引擎");
            return;
        }
        int lang = this.tts.setLanguage(Locale.US);
        if (lang == TextToSpeech.LANG_MISSING_DATA || lang == TextToSpeech.LANG_NOT_SUPPORTED) {
            this.ready = false;
            Log.w(TAG, "TTS English not supported: " + lang);
            this.activity.toast("系统缺少英文语音数据，请在系统设置中下载");
            return;
        }
        this.tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override
            public void onStart(String utteranceId) {
                speaking = true;
            }

            @Override
            public void onDone(String utteranceId) {
                speaking = false;
                activity.onTtsDone();
            }

            @Override
            public void onError(String utteranceId) {
                speaking = false;
                activity.onTtsDone();
            }
        });
        this.ready = true;
        Log.i(TAG, "TTS ready");
        String text = this.pendingText;
        float rate = this.pendingRate;
        this.pendingText = null;
        if (text != null) {
            speakNow(text, rate);
        }
    }

    private void speakNow(String text, float rate) {
        if (this.tts == null) {
            return;
        }
        float safeRate = Math.max(0.3f, Math.min(2.0f, rate));
        this.tts.setSpeechRate(safeRate);
        this.speaking = true;
        this.utteranceSeed += 1;
        this.tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "ky-" + this.utteranceSeed);
    }

    @JavascriptInterface
    public void speak(String text, float rate) {
        if (text == null || text.trim().isEmpty()) {
            this.speaking = false;
            this.activity.onTtsDone();
            return;
        }
        if (!this.ready) {
            /* 初始化完成前连点多句时合并进同一条待播文本，避免前面的句子被静默覆盖丢失 */
            this.pendingText = this.pendingText == null ? text : this.pendingText + "\n" + text;
            this.pendingRate = rate;
            return;
        }
        speakNow(text, rate);
    }

    @JavascriptInterface
    public void stop() {
        this.pendingText = null;
        this.speaking = false;
        if (this.tts != null) {
            try {
                this.tts.stop();
            } catch (Throwable ignored) {
            }
        }
    }

    public void shutdown() {
        stop();
        if (this.tts != null) {
            try {
                this.tts.shutdown();
            } catch (Throwable ignored) {
            }
            this.tts = null;
        }
        this.ready = false;
    }
}
