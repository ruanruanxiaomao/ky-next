#!/usr/bin/env python3
"""把 app v2 的 dist/ 打包进平板基座 APK，并沿用旧签名做覆盖升级。

用法：
  pnpm build
  python android-shell/build_apk.py

产物：android-shell/out/KY-next-tablet.apk
"""
import os
import shutil
import struct
import subprocess
import sys
import zipfile
from hashlib import md5

KIT = os.path.dirname(os.path.abspath(__file__))
PROJECT = os.path.dirname(KIT)
DIST = os.path.join(PROJECT, "dist")
TMP = os.path.join(KIT, "work")
BASE_APK = os.path.join(KIT, "base", "基座_平板端.apk")
OUT_APK = os.path.join(KIT, "out", "KY-next-tablet.apk")
_JAVA_FALLBACK = r"C:\Program Files\Microsoft\jdk-21.0.13.102-hotspot"
JAVA_HOME = os.environ.get("JAVA_HOME") or (
    _JAVA_FALLBACK if os.path.isdir(_JAVA_FALLBACK) else ""
)
SDK = (
    os.environ.get("ANDROID_HOME")
    or os.environ.get("ANDROID_SDK_ROOT")
    or os.path.join(os.environ.get("LOCALAPPDATA", ""), "Android", "Sdk")
)
ANDROID_JAR = os.path.join(SDK, "platforms", "android-36", "android.jar")
R8_JAR = os.path.join(KIT, "tools", "r8-8.3.37.jar")
APKSIG_JAR = os.path.join(KIT, "tools", "apksig-8.7.3.jar")
KEYSTORE = os.path.join(KIT, "sign", "kaoyan_v6.jks")
SIGN_SRC = os.path.join(KIT, "sign", "SignApk.java")
LOCAL_SIGN_FILE = os.path.join(KIT, "sign", "ky-signing.local")
SRC = os.path.join(KIT, "src")


def _load_local_sign():
    if not os.path.isfile(LOCAL_SIGN_FILE):
        return {}
    values = {}
    with open(LOCAL_SIGN_FILE, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            values[k.strip()] = v.strip().strip("\"'")
    return values


_LOCAL_SIGN = _load_local_sign()
KS_PASS = os.environ.get("KY_KEYSTORE_PASSWORD") or _LOCAL_SIGN.get("KY_KEYSTORE_PASSWORD")
ALIAS = "kaoyan"
KEY_PASS = (
    os.environ.get("KY_KEY_PASSWORD")
    or _LOCAL_SIGN.get("KY_KEY_PASSWORD")
    or KS_PASS
)
APP_NAME = "KY 学习台"
APP_VER = "4.0.0"
APP_VERCODE = 200


def run(cmd, stdin_text=None):
    print(">", " ".join(cmd))
    subprocess.run(cmd, check=True, input=stdin_text, text=True, encoding="utf-8")


def reset_dir(path):
    if os.path.isdir(path):
        shutil.rmtree(path)
    os.makedirs(path)


def jdk(name):
    return os.path.join(JAVA_HOME, "bin", name + ".exe")


def build_dex():
    classes = os.path.join(TMP, "classes")
    reset_dir(classes)
    javas = []
    for root, _, files in os.walk(SRC):
        for fn in files:
            if fn.endswith(".java"):
                javas.append(os.path.join(root, fn))
    run([jdk("javac"), "--release", "8", "-encoding", "UTF-8",
         "-cp", ANDROID_JAR, "-d", classes] + javas)
    jar = os.path.join(TMP, "classes.jar")
    if os.path.exists(jar):
        os.remove(jar)
    run([jdk("jar"), "cf", jar, "-C", classes, "."])
    dex_dir = os.path.join(TMP, "dex")
    reset_dir(dex_dir)
    run([jdk("java"), "-cp", R8_JAR, "com.android.tools.r8.D8",
         "--release", "--lib", ANDROID_JAR, "--min-api", "21",
         "--output", dex_dir, jar])
    with open(os.path.join(dex_dir, "classes.dex"), "rb") as f:
        return f.read()


def build_signer():
    signcp = os.path.join(TMP, "signcp")
    reset_dir(signcp)
    run([jdk("javac"), "-encoding", "UTF-8", "-cp", APKSIG_JAR,
         "-d", signcp, SIGN_SRC])
    return signcp


def entry_data_offset(zf, name):
    """条目数据区偏移：本地头起点 + 30 字节头 + 文件名 + extra（ZipInfo 已解析，免手写 ZIP 扫描）"""
    info = zf.getinfo(name)
    return info.header_offset + 30 + len(info.filename.encode("utf-8")) + len(info.extra)


def build_zip(base, out, replacements, extras, res_extra=b""):
    zin = zipfile.ZipFile(base, "r")
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zout:
        written = set()
        for n in zin.namelist():
            if n.startswith("assets/www/"):
                continue
            info = zin.getinfo(n)
            data = replacements.get(n, zin.read(n))
            zi = zipfile.ZipInfo(n, date_time=info.date_time)
            zi.compress_type = zipfile.ZIP_STORED if n == "resources.arsc" else info.compress_type
            zi.external_attr = info.external_attr
            zi.internal_attr = info.internal_attr
            zi.create_system = info.create_system
            if n == "resources.arsc" and res_extra:
                zi.extra = res_extra
            zout.writestr(zi, data)
            written.add(n)
        for n in sorted(extras):
            if n in written:
                continue
            zi = zipfile.ZipInfo(n, date_time=(2026, 1, 1, 0, 0, 0))
            zi.compress_type = zipfile.ZIP_DEFLATED
            zi.external_attr = 0o644 << 16
            zi.create_system = 0
            value = extras[n]
            if isinstance(value, tuple):  # ('file', 路径)：流式拷贝，不全量读进内存
                with open(value[1], "rb") as fsrc, zout.open(zi, "w") as dest:
                    shutil.copyfileobj(fsrc, dest)
            else:
                zout.writestr(zi, value)
    zin.close()


def pack_aligned(base, out, replacements, extras):
    tmp = out + ".pass1"
    build_zip(base, tmp, replacements, extras)
    with zipfile.ZipFile(tmp, "r") as zf:
        data_off = entry_data_offset(zf, "resources.arsc")
    pad = (4 - (data_off % 4)) % 4
    if pad < 4:
        pad += 4
    res_extra = struct.pack("<HH", 0xD935, pad - 4) + b"\x00" * (pad - 4)
    os.remove(tmp)
    build_zip(base, out, replacements, extras, res_extra=res_extra)
    with zipfile.ZipFile(out, "r") as zf:
        if entry_data_offset(zf, "resources.arsc") % 4 != 0:
            raise SystemExit("resources.arsc not aligned")


def collect_dist():
    # 只收集路径不读内容（dist 含百 MB 语音包，全量读进内存峰值过高）；打包时 build_zip 流式拷贝
    out = {}
    total = 0
    for root, _, files in os.walk(DIST):
        for fn in files:
            full = os.path.join(root, fn)
            rel = os.path.relpath(full, DIST).replace(os.sep, "/")
            out["assets/www/" + rel] = ("file", full)
            total += os.path.getsize(full)
    # 指纹必须含文件内容：只哈希文件名时，改了无哈希名文件的内容会误判未变、平板继续跑旧 assets
    h = md5()
    for rel in sorted(out):
        h.update(rel.encode("utf-8"))
        with open(out[rel][1], "rb") as f:
            for chunk in iter(lambda: f.read(1 << 20), b""):
                h.update(chunk)
    digest = h.hexdigest()[:12]
    out["assets/www/.assetver"] = ("ky-next-" + digest).encode("utf-8")
    print("dist files:", len(out), "bytes:", total)
    return out


def main():
    if not KS_PASS or not KEY_PASS:
        raise SystemExit(
            "缺少签名密码环境变量：请设置 KY_KEYSTORE_PASSWORD（若 key 密码不同再设置 KY_KEY_PASSWORD）"
        )
    if not os.path.isdir(DIST):
        raise SystemExit("缺少 dist/，请先运行 pnpm build")
    if not JAVA_HOME or not os.path.isdir(JAVA_HOME):
        raise SystemExit("未找到 JDK 21：请设置 JAVA_HOME 环境变量指向 JDK 安装目录")
    if not os.path.isfile(ANDROID_JAR):
        raise SystemExit(f"未找到 android.jar（{ANDROID_JAR}）：请设置 ANDROID_HOME 指向 Android SDK")
    os.makedirs(TMP, exist_ok=True)
    os.makedirs(os.path.dirname(OUT_APK), exist_ok=True)

    dex = build_dex()
    signcp = build_signer()

    sys.path.insert(0, os.path.join(KIT, "tools"))
    import arsc_label
    import manifest_ver

    with zipfile.ZipFile(BASE_APK, "r") as z:
        arsc = z.read("resources.arsc")
        axml = z.read("AndroidManifest.xml")
    new_arsc, _, old_name = arsc_label.patch_app_name(arsc, APP_NAME)
    new_axml, changed = manifest_ver.patch_manifest(axml, APP_VER, APP_VERCODE)
    new_axml, cc = manifest_ver.patch_cleartext(new_axml)
    new_axml, tq = manifest_ver.patch_tts_queries(new_axml)
    new_axml, md = manifest_ver.patch_markdown_intent(new_axml)
    # 默认产出非 debuggable 发布包；真机调试桥时显式 KY_DEBUGGABLE=1 构建。
    new_axml, dbg = manifest_ver.patch_debuggable(new_axml, os.environ.get("KY_DEBUGGABLE") == "1")
    print("label:", old_name, "->", APP_NAME, "version:", changed, "cleartext:", cc, "tts:", tq, "doc:", md, "dbg:", dbg)

    extras = collect_dist()
    unsigned = os.path.join(TMP, "KY-next-tablet.unsigned.apk")
    if os.path.exists(unsigned):
        os.remove(unsigned)
    pack_aligned(BASE_APK, unsigned, {
        "classes.dex": dex,
        "resources.arsc": new_arsc,
        "AndroidManifest.xml": new_axml,
    }, extras)

    if os.path.exists(OUT_APK):
        os.remove(OUT_APK)
    cp = APKSIG_JAR + os.pathsep + signcp
    run([jdk("java"), "-cp", cp, "SignApk",
         KEYSTORE, ALIAS, unsigned, OUT_APK], stdin_text=KS_PASS + "\n" + KEY_PASS + "\n")
    print("OUT", OUT_APK, os.path.getsize(OUT_APK))


if __name__ == "__main__":
    main()
