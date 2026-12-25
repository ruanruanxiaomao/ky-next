# -*- coding: utf-8 -*-
"""兼容入口（只此一份实现，真身在 壳层源码_v8/tools/dev/pack_skill.py）。

历史上这里曾有一份 9KB 的简化副本，与构建链路用的 17KB 权威版字段口径会漂移。
现在统一成：本文件只负责转发，参数原样透传。

用法（在本目录下）：
    python -X utf8 tools/dev/pack_skill.py --manifest
    python -X utf8 tools/dev/pack_skill.py --check
"""
import os
import runpy

_here = os.path.dirname(os.path.abspath(__file__))
_real = None
_d = _here
for _ in range(7):
    cand = os.path.join(_d, '壳层源码_v8', 'tools', 'dev', 'pack_skill.py')
    if os.path.isfile(cand):
        _real = cand
        break
    _d = os.path.dirname(_d)

if not _real:
    raise SystemExit('找不到权威实现 壳层源码_v8/tools/dev/pack_skill.py')

runpy.run_path(_real, run_name='__main__')
