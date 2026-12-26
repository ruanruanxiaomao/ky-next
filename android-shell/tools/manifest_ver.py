#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
manifest_ver.py —— 就地改写二进制 AndroidManifest.xml（AXML）的版本信息。

背景：本项目的壳层 Java 只能替换 classes.dex + assets/**；AndroidManifest.xml 原样来自基座
      APK（versionName="1.0"、versionCode=1），所以安装器永远显示 1.0。基座不能重编译，
      但 AXML 里的「字符串池」与 arsc 同构，可以**保持字符串顺序、就地重建**：
        · versionName 是字符串池里的一个字面量（rawValue 指向该索引），改内容即可；
        · versionCode 是 manifest 元素上的 int 属性，直接把 4 字节 data 改掉。
      清单字符串池通常 styleCount=0，且后续 chunk 都是顺序排列（无绝对文件偏移），
      因此「重建字符串池 + 原样拼接其后 chunk」是安全的；chunk 内部偏移全是相对本 chunk 起点。

用法（自测）：
  python tools/manifest_ver.py <apk> [版本名] [版本号]
"""
import os
import struct
import sys
import zipfile

try:
    import arsc_label                     # build/ 与 tools/ 都在 sys.path 上
except Exception:                         # 允许从任意目录直接运行
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import arsc_label

RES_XML_TYPE = 0x0003
RES_XML_START_ELEMENT_TYPE = 0x0102


def _iter_chunks(man, start):
    off = start
    while off + 8 <= len(man):
        ctyp, chdr, csize = struct.unpack_from('<HHI', man, off)
        if csize < 8 or off + csize > len(man):
            break
        yield off, ctyp, chdr, csize
        off += csize


def _parse_header(man):
    typ, hsize, tsize = struct.unpack_from('<HHI', man, 0)
    if typ != RES_XML_TYPE:
        raise ValueError('不是二进制 XML（表头 0x%04x）' % typ)
    pool = arsc_label.parse_pool(man, hsize)
    return typ, hsize, tsize, pool


def _elements(man, strings, pool_end):
    """遍历全部 START_ELEMENT：产出 (元素名, chunk偏移, chunk大小, 属性列表)。
    属性 = (属性名, rawValue索引, data的绝对偏移, typedValue的data)。"""
    for off, ctyp, chdr, csize in _iter_chunks(man, pool_end):
        if ctyp != RES_XML_START_ELEMENT_TYPE:
            continue
        name_idx = struct.unpack_from('<I', man, off + 20)[0]
        el_name = strings[name_idx] if name_idx < len(strings) else None
        astart, asize, acount = struct.unpack_from('<HHH', man, off + 24)
        attrs = []
        p = off + 16 + astart
        for _ in range(acount):
            _ns, a_name, a_raw, _tsz, a_data = struct.unpack_from('<IIIII', man, p)
            nm = strings[a_name] if a_name < len(strings) else '?'
            attrs.append((nm, a_raw, p + 16, a_data))
            p += asize
        yield el_name, off, csize, attrs


def _rebuild(man, hsize, pool, new_strings, rest):
    """用新字符串池重建整个 AXML：表头 + 原文件头余部 + 新池 + rest（池之后的全部 chunk，可已插入新块）。"""
    new_pool = arsc_label.build_pool(new_strings, pool['utf8'])
    total = hsize + len(new_pool) + len(rest)
    return (struct.pack('<HHI', RES_XML_TYPE, hsize, total) + bytes(man[8:hsize])
            + new_pool + rest)


def read_ver(man):
    """返回 (versionName, versionCode)；缺一为 None。"""
    _typ, hsize, _tsize, pool = _parse_header(man)
    strings = pool['strings']
    vname = vcode = None
    for el_name, _off, _csize, attrs in _elements(man, strings, hsize + pool['csize']):
        if el_name != 'manifest':
            continue
        for nm, a_raw, _doff, a_data in attrs:
            if nm == 'versionName':
                vname = strings[a_raw] if a_raw < len(strings) else None
            elif nm == 'versionCode':
                vcode = a_data
    return vname, vcode


def patch_cleartext(man):
    """把 <application android:usesCleartextTraffic> 改成 true。

    v3.0 的 RSS 直连允许 http 源（GET），而基座清单写的是 false；
    targetSdk 36 下系统会直接拦掉明文 HTTP。只改这个布尔属性，不动其它节点。
    """
    man = bytearray(man)
    _typ, hsize, _tsize, pool = _parse_header(man)
    strings = pool['strings']
    for el_name, _off, _csize, attrs in _elements(man, strings, hsize + pool['csize']):
        if el_name != 'application':
            continue
        for nm, _raw, doff, a_data in attrs:
            if nm == 'usesCleartextTraffic':
                struct.pack_into('<I', man, doff, 0xFFFFFFFF)
                return bytes(man), 'usesCleartextTraffic %s -> true' % ('true' if a_data else 'false')
    return bytes(man), 'usesCleartextTraffic 不存在（未改）'


def patch_debuggable(man, enabled=False):
    """把 <application android:debuggable> 改为指定布尔值；默认 False 产出非调试发布包。"""
    man = bytearray(man)
    _typ, hsize, _tsize, pool = _parse_header(man)
    strings = pool['strings']
    for el_name, _off, _csize, attrs in _elements(man, strings, hsize + pool['csize']):
        if el_name != 'application':
            continue
        for nm, _raw, doff, a_data in attrs:
            if nm == 'debuggable':
                struct.pack_into('<I', man, doff, 0xFFFFFFFF if enabled else 0)
                return bytes(man), 'debuggable %s -> %s' % ('true' if a_data else 'false', bool(enabled))
    return bytes(man), 'debuggable 不存在（未改）'


ANDROID_NS = 'http://schemas.android.com/apk/res/android'
TTS_ACTION = 'android.intent.action.TTS_SERVICE'


def _axml_string_index(strings, value):
    """返回字符串索引；不存在则追加到池尾（不改变已有索引）。"""
    if value in strings:
        return strings.index(value)
    strings.append(value)
    return len(strings) - 1


def _axml_start(name_idx, attrs):
    """构造 START_ELEMENT chunk；attrs = [(ns, name, raw, dataType, data)]。"""
    size = 16 + 20 + 20 * len(attrs)
    out = struct.pack('<HHIII', RES_XML_START_ELEMENT_TYPE, 16, size, 1, 0xFFFFFFFF)
    out += struct.pack('<IIHHHHHH', 0xFFFFFFFF, name_idx, 20, 20, len(attrs), 0, 0, 0)
    for ns, aname, raw, dtype, data in attrs:
        out += struct.pack('<II', ns, aname)
        out += struct.pack('<I', raw)
        out += struct.pack('<HBBI', 8, 0, dtype, data)
    return out


def _axml_end(name_idx):
    return (struct.pack('<HHIII', 0x0103, 16, 24, 1, 0xFFFFFFFF)
            + struct.pack('<II', 0xFFFFFFFF, name_idx))


VC_PACKAGE = 'com.vcassistant'


def patch_tts_queries(man):
    """在 <manifest> 下插入 <queries>，声明 TTS_SERVICE 与 com.vcassistant 包可见性。

    targetSdk 30+ 如果不在清单里声明 TTS_SERVICE，系统不允许应用发现语音引擎；
    同理不声明 com.vcassistant 包可见性时，系统会隐藏其 BridgeAuthProvider
    （getContentResolver().call 报 Unknown authority）。基座清单没有 <queries>，这里补上。
    """
    man = bytearray(man)
    _typ, hsize, _tsize, pool = _parse_header(man)
    if pool['style_count'] != 0:
        raise ValueError('清单字符串池带 style，未支持（styleCount=%d）' % pool['style_count'])
    strings = pool['strings']
    pool_end = pool['off'] + pool['csize']

    insert_at = None
    for el_name, off, csize, _attrs in _elements(man, strings, pool_end):
        if el_name == 'queries':
            return bytes(man), 'queries 已存在（未改）'
        if el_name == 'manifest' and insert_at is None:
            insert_at = off + csize
    if insert_at is None:
        raise ValueError('清单里没有 <manifest>')

    new_strings = list(strings)
    ns_idx = _axml_string_index(new_strings, ANDROID_NS)
    queries_idx = _axml_string_index(new_strings, 'queries')
    intent_idx = _axml_string_index(new_strings, 'intent')
    action_idx = _axml_string_index(new_strings, 'action')
    package_idx = _axml_string_index(new_strings, 'package')
    name_idx = _axml_string_index(new_strings, 'name')
    tts_idx = _axml_string_index(new_strings, TTS_ACTION)
    vc_idx = _axml_string_index(new_strings, VC_PACKAGE)

    chunks = (
        _axml_start(queries_idx, [])
        + _axml_start(intent_idx, [])
        + _axml_start(action_idx, [(ns_idx, name_idx, tts_idx, 0x03, tts_idx)])
        + _axml_end(action_idx)
        + _axml_end(intent_idx)
        + _axml_start(package_idx, [(ns_idx, name_idx, vc_idx, 0x03, vc_idx)])
        + _axml_end(package_idx)
        + _axml_end(queries_idx)
    )

    rest = bytes(man[pool_end:])
    rel = insert_at - pool_end
    new_rest = rest[:rel] + chunks + rest[rel:]
    return _rebuild(man, hsize, pool, new_strings, new_rest), 'queries: ' + TTS_ACTION + ' + ' + VC_PACKAGE


MD_MIMES = ['text/markdown', 'text/x-markdown']
HTML_MIMES = ['text/html', 'application/xhtml+xml']


def patch_markdown_intent(man):
    """给主 activity 增加 Markdown / HTML 的 VIEW / SEND intent-filter。

    这样别的应用生成 .md / .html 后，可以用「打开方式 / 分享」直接交给本应用查看。
    """
    man = bytearray(man)
    _typ, hsize, _tsize, pool = _parse_header(man)
    if pool['style_count'] != 0:
        raise ValueError('清单字符串池带 style，未支持（styleCount=%d）' % pool['style_count'])
    strings = pool['strings']
    has_md = 'text/markdown' in strings
    has_html = 'text/html' in strings
    if has_md and has_html:
        return bytes(man), 'markdown/html intent 已存在（未改）'

    pool_end = pool['off'] + pool['csize']
    insert_at = None
    for el_name, off, csize, _attrs in _elements(man, strings, pool_end):
        if el_name == 'activity':
            insert_at = off + csize
            break
    if insert_at is None:
        raise ValueError('清单里没有 <activity>')

    new_strings = list(strings)
    ns_idx = _axml_string_index(new_strings, ANDROID_NS)
    filter_idx = _axml_string_index(new_strings, 'intent-filter')
    action_idx = _axml_string_index(new_strings, 'action')
    category_idx = _axml_string_index(new_strings, 'category')
    data_idx = _axml_string_index(new_strings, 'data')
    name_idx = _axml_string_index(new_strings, 'name')
    mime_idx = _axml_string_index(new_strings, 'mimeType')

    def string_attr(value):
        idx = _axml_string_index(new_strings, value)
        return (ns_idx, name_idx, idx, 0x03, idx)

    def mime_attr(value):
        idx = _axml_string_index(new_strings, value)
        return (ns_idx, mime_idx, idx, 0x03, idx)

    def intent_filter(actions, categories, mimes):
        out = _axml_start(filter_idx, [])
        for value in actions:
            out += _axml_start(action_idx, [string_attr(value)]) + _axml_end(action_idx)
        for value in categories:
            out += _axml_start(category_idx, [string_attr(value)]) + _axml_end(category_idx)
        for value in mimes:
            out += _axml_start(data_idx, [mime_attr(value)]) + _axml_end(data_idx)
        return out + _axml_end(filter_idx)

    chunks = b''
    added = []
    if not has_md:
        chunks += (
            intent_filter(
                ['android.intent.action.VIEW'],
                ['android.intent.category.DEFAULT', 'android.intent.category.BROWSABLE'],
                MD_MIMES,
            )
            + intent_filter(['android.intent.action.SEND'], ['android.intent.category.DEFAULT'], MD_MIMES)
        )
        added.append('markdown')
    if not has_html:
        chunks += (
            intent_filter(
                ['android.intent.action.VIEW'],
                ['android.intent.category.DEFAULT', 'android.intent.category.BROWSABLE'],
                HTML_MIMES,
            )
            + intent_filter(['android.intent.action.SEND'], ['android.intent.category.DEFAULT'], HTML_MIMES)
        )
        added.append('html')

    rest = bytes(man[pool_end:])
    rel = insert_at - pool_end
    new_rest = rest[:rel] + chunks + rest[rel:]
    return _rebuild(man, hsize, pool, new_strings, new_rest), \
        'document: VIEW + SEND (' + ', '.join(added) + ')'


def patch_manifest(man, version_name=None, version_code=None):
    """把 versionName / versionCode 改掉，返回新的 AXML 字节（结构不变，只有字符串池变长/变短）。"""
    man = bytearray(man)
    typ, hsize, tsize = struct.unpack_from('<HHI', man, 0)
    if typ != RES_XML_TYPE:
        raise ValueError('不是二进制 XML（表头 0x%04x）' % typ)
    if tsize != len(man):
        raise ValueError('清单长度与表头不符：%d vs %d' % (tsize, len(man)))
    pool = arsc_label.parse_pool(man, hsize)
    if pool['style_count'] != 0:
        raise ValueError('清单字符串池带 style，未支持（styleCount=%d）' % pool['style_count'])
    strings = pool['strings']

    vname_idx = vcode_off = None
    for el_name, _off, _csize, attrs in _elements(man, strings, hsize + pool['csize']):
        if el_name != 'manifest':
            continue
        for nm, a_raw, doff, _a_data in attrs:
            if nm == 'versionName':
                vname_idx = a_raw
            elif nm == 'versionCode':
                vcode_off = doff

    changed = []
    if version_code is not None:
        if vcode_off is None:
            raise ValueError('清单里没有 versionCode 属性')
        old = struct.unpack_from('<I', man, vcode_off)[0]
        struct.pack_into('<I', man, vcode_off, int(version_code))
        changed.append('versionCode %s -> %s' % (old, int(version_code)))

    if version_name is not None:
        if vname_idx is None:
            raise ValueError('清单里没有 versionName 属性')
        old = strings[vname_idx]
        if old == version_name:
            changed.append('versionName 已是 %r' % version_name)
        else:
            new_strings = list(strings)
            new_strings[vname_idx] = str(version_name)
            pool_end = pool['off'] + pool['csize']
            rest = bytes(man[pool_end:])
            man = bytearray(_rebuild(man, hsize, pool, new_strings, rest))
            changed.append('versionName %r -> %r（字符串池 #%d）' % (old, version_name, vname_idx))
    return bytes(man), changed


def _selftest(apk, name, code):
    z = zipfile.ZipFile(apk)
    man = z.read('AndroidManifest.xml')
    before = read_ver(man)
    out, changed = patch_manifest(man, name, code)
    after = read_ver(out)
    print('apk        :', apk)
    print('before     :', before)
    print('changed    :', changed)
    print('after      :', after)
    print('manifest   : %d -> %d bytes' % (len(man), len(out)))
    assert after[0] == name, 'versionName 未写回: %r' % (after[0],)
    assert after[1] == int(code), 'versionCode 未写回: %r' % (after[1],)
    # 结构自检：包名等其它属性不变
    typ, hsize, tsize = struct.unpack_from('<HHI', out, 0)
    assert typ == RES_XML_TYPE and tsize == len(out)
    p = arsc_label.parse_pool(out, hsize)
    assert p['count'] == arsc_label.parse_pool(man, hsize)['count'], '字符串数变化'
    assert 'com.kaoyan' in ' '.join(p['strings']), '包名丢失'
    print('SELFTEST_OK')


if __name__ == '__main__':
    _here = os.path.dirname(os.path.abspath(__file__))
    apk = sys.argv[1] if len(sys.argv) > 1 else \
        os.path.normpath(os.path.join(_here, '..', 'base', '基座_平板端.apk'))
    name = sys.argv[2] if len(sys.argv) > 2 else '4.0.0'
    code = sys.argv[3] if len(sys.argv) > 3 else 200
    _selftest(apk, name, code)
