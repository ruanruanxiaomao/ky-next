#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
arsc_label.py —— 就地改写 APK 里 resources.arsc 的 **全局字符串池**，用于修改应用名（android:label）。

背景：本项目的壳层 Java 只能改 classes.dex + assets/**，AndroidManifest.xml 与资源来自基座 APK，
      不能重新编译。但清单里的 `android:label` 指向 @string/app_name，其值就存在 resources.arsc 的
      全局字符串池里（本基座只有 6 个字符串：5 条 mipmap 路径 + 1 条「考研词汇」）。
      字符串池以「索引」被资源表引用，因此只要**保持字符串顺序、就地重建字符串池**并把
      package 段整体后移，资源表内部偏移（相对 package 起点）全部不受影响。

约束（本文件在越界时会直接报错，绝不静默产出坏包）：
  · 只处理 txt 表头 + 全局字符串池 + 其后原样保留；
  · 字符串池不能带 style（styleCount 必须为 0）；
  · UTF-8 / UTF-16 两种编码都支持，并按原样保留。

用法（自测）：
  python tools/arsc_label.py <apk> [新名字]
"""
import os
import struct
import sys
import zipfile


def _u8_len(b, p):
    """UTF-8 池里长度字段：1 字节，或 0x80|hi + lo（大端）。返回 (值, 新位置)。"""
    v = b[p]
    if v & 0x80:
        return ((v & 0x7F) << 8) | b[p + 1], p + 2
    return v, p + 1


def _u16_len(b, p):
    v = struct.unpack_from('<H', b, p)[0]
    if v & 0x8000:
        return ((v & 0x7FFF) << 16) | struct.unpack_from('<H', b, p + 2)[0], p + 4
    return v, p + 2


def _enc_u8_len(n):
    if n > 0x7F:
        return bytes([0x80 | (n >> 8), n & 0xFF])
    return bytes([n])


def _enc_u16_len(n):
    if n > 0x7FFF:
        return struct.pack('<HH', 0x8000 | (n >> 16), n & 0xFFFF)
    return struct.pack('<H', n)


def parse_pool(b, off):
    typ, hsize, csize = struct.unpack_from('<HHI', b, off)
    if typ != 0x0001:
        raise ValueError('不是字符串池 chunk: 0x%04x' % typ)
    count, style_count, flags, strings_start, styles_start = struct.unpack_from('<IIIII', b, off + 8)
    utf8 = bool(flags & 0x100)
    strings = []
    for i in range(count):
        o = struct.unpack_from('<I', b, off + 28 + i * 4)[0]
        p = off + strings_start + o
        if utf8:
            _, p = _u8_len(b, p)          # u16len（忽略）
            n, p = _u8_len(b, p)          # u8len
            strings.append(b[p:p + n].decode('utf-8', 'replace'))
        else:
            n, p = _u16_len(b, p)
            strings.append(b[p:p + n * 2].decode('utf-16-le', 'replace'))
    return dict(off=off, hsize=hsize, csize=csize, count=count, style_count=style_count,
                flags=flags, utf8=utf8, strings=strings,
                styles_start=styles_start)


def build_pool(strings, utf8):
    count = len(strings)
    header = 28
    strings_start = header + 4 * count
    offsets = []
    data = bytearray()
    for s in strings:
        offsets.append(len(data))
        if utf8:
            d = s.encode('utf-8')
            u16 = len(s.encode('utf-16-le')) // 2
            data += _enc_u8_len(u16) + _enc_u8_len(len(d)) + d + b'\x00'
        else:
            u = s.encode('utf-16-le')
            data += _enc_u16_len(len(u) // 2) + u + b'\x00\x00'
    pad = (-(strings_start + len(data))) % 4
    data += b'\x00' * pad
    size = strings_start + len(data)
    out = struct.pack('<HHIIIIII', 0x0001, header, size, count, 0,
                      (0x100 if utf8 else 0), strings_start, 0)
    out += b''.join(struct.pack('<I', o) for o in offsets)
    out += bytes(data)
    return out


def patch_app_name(arsc, new_name):
    """把全局字符串池里「非路径」的那条（app_name）替换为 new_name，返回新 arsc 字节。"""
    typ, hsize, tsize = struct.unpack_from('<HHI', arsc, 0)
    if typ != 0x0002:
        raise ValueError('resources.arsc 表头异常: 0x%04x' % typ)
    if tsize != len(arsc):
        raise ValueError('resources.arsc 长度与表头不符: %d vs %d' % (tsize, len(arsc)))
    pool = parse_pool(arsc, hsize)
    if pool['style_count'] != 0:
        raise ValueError('字符串池带 style，未支持（styleCount=%d）' % pool['style_count'])

    # 找出「候选 app_name」：排除资源文件路径（res/...）
    idxs = [i for i, s in enumerate(pool['strings']) if not s.startswith('res/')]
    if len(idxs) != 1:
        raise ValueError('无法唯一定位 app_name 字符串，候选=%r' % [(i, pool['strings'][i]) for i in idxs])
    target = idxs[0]
    old = pool['strings'][target]

    strings = list(pool['strings'])
    strings[target] = new_name
    new_pool = build_pool(strings, pool['utf8'])

    pool_end = pool['off'] + pool['csize']
    rest = arsc[pool_end:]
    new_total = hsize + len(new_pool) + len(rest)
    out = struct.pack('<HHI', 0x0002, hsize, new_total) + arsc[8:hsize] + new_pool + rest
    return out, target, old


def _pkg_key_pool(arsc, pkg_off):
    key_rel = struct.unpack_from('<I', arsc, pkg_off + 276)[0]
    pkg_hsize = struct.unpack_from('<H', arsc, pkg_off + 2)[0]
    return parse_pool(arsc, pkg_off + key_rel), pkg_hsize


def find_app_name(arsc, key='app_name'):
    """遍历资源表，返回 app_name 条目引用的 **全局字符串池索引**。"""
    typ, hsize, tsize = struct.unpack_from('<HHI', arsc, 0)
    gpool = parse_pool(arsc, hsize)
    off = hsize + gpool['csize']
    while off + 8 <= len(arsc):
        t, hs, cs = struct.unpack_from('<HHI', arsc, off)
        if t == 0x0200:
            keys, pkg_hsize = _pkg_key_pool(arsc, off)
            sub, end = off + pkg_hsize, off + cs
            while sub + 8 <= end:
                st, shs, scs = struct.unpack_from('<HHI', arsc, sub)
                if st == 0x0201:
                    entry_count = struct.unpack_from('<I', arsc, sub + 12)[0]
                    entries_start = struct.unpack_from('<I', arsc, sub + 16)[0]
                    for i in range(entry_count):
                        eo = struct.unpack_from('<I', arsc, sub + shs + i * 4)[0]
                        if eo == 0xFFFFFFFF:
                            continue
                        base = sub + entries_start + eo
                        e_size, e_flags, e_key = struct.unpack_from('<HHI', arsc, base)
                        if e_flags & 0x0001:
                            continue
                        vbase = base + e_size
                        _vs, _r, v_type = struct.unpack_from('<HBB', arsc, vbase)
                        v_data = struct.unpack_from('<I', arsc, vbase + 4)[0]
                        kname = keys['strings'][e_key] if e_key < keys['count'] else '?'
                        if kname == key:
                            return v_data, v_type, kname
                sub += scs
        off += cs
    return None


def _selftest(apk, new_name):
    z = zipfile.ZipFile(apk)
    arsc = z.read('resources.arsc')
    print('apk           :', apk)
    before = find_app_name(arsc)
    print('app_name 引用 :', before)
    out, idx, old = patch_app_name(arsc, new_name)
    print('app_name idx  :', idx, repr(old), '->', repr(new_name))
    print('arsc %d -> %d bytes' % (len(arsc), len(out)))
    # 重新解析校验
    typ, hsize, tsize = struct.unpack_from('<HHI', out, 0)
    assert tsize == len(out), '表头长度不符'
    p2 = parse_pool(out, hsize)
    assert p2['strings'][idx] == new_name, '写回失败'
    assert p2['count'] == parse_pool(arsc, hsize)['count'], '字符串数变化'
    # package 段是否还在原位结构上
    off = hsize + p2['csize']
    t, hs, cs = struct.unpack_from('<HHI', out, off)
    assert t == 0x0200, 'package chunk 未就位'
    # 资源表 → 仍指向同一个全局字符串索引，且该索引现在就是新名字
    after = find_app_name(out)
    assert before and after and before[0] == after[0] == idx, 'app_name 引用漂移: %r -> %r (idx=%d)' % (before, after, idx)
    assert after[1] == 0x03, 'app_name 值类型异常: 0x%02x' % after[1]
    print('app_name 仍指向  : 全局字符串 #%d = %r（type=0x%02x）' % (after[0], p2['strings'][after[0]], after[1]))
    print('SELFTEST_OK')


if __name__ == '__main__':
    _here = os.path.dirname(os.path.abspath(__file__))
    apk = sys.argv[1] if len(sys.argv) > 1 else \
        os.path.normpath(os.path.join(_here, '..', 'base', '基座_平板端.apk'))
    name = sys.argv[2] if len(sys.argv) > 2 else 'KY 学习台'
    _selftest(apk, name)
