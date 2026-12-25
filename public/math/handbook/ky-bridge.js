/* ky-bridge.js —— 知识手册（iframe）→ 宿主页（assets/www/index.html）的桥  v3.9.0
   为什么需要：手册跑在 iframe 里，父页面读不到 iframe 内的选中状态；
   用户点某张公式卡时，父页面（刷题页）要能知道「当前是哪张卡」，才能算相关题、带出上下文。
   由这里 postMessage 出去，父页在 openFrame() 里监听。
   约定消息体：{ky:'handbook', id, subject, chapter, group, section, title, tags[], doc}
   深链：#ky-ch=<章节名>（URL 编码）→ 跳到该章第一张卡；旧的 #<关键词> 仍交给手册自身脚本。
   约束：ES5、无网络请求（不 fetch / 不 XHR）、幂等（window.__kyHbBridge 已存在则直接返回）。 */
(function () {
  'use strict';
  if (window.__kyHbBridge) return;

  var VERSION = 'v3.9.0';
  var HI_CLASS = 'ky-bridge-hi';
  var HI_MS = 1800;
  /* 三种卡片结构都认：公式区 [data-formula-card]、带 data-card-id 的卡、以及最外层 .formula-card */
  var CARD_SEL = '[data-formula-card],.formula-card[data-card-id],.formula-card';

  function str(v) {
    return (v === null || v === undefined) ? '' : String(v);
  }

  function allCards() {
    var arr = window.FORMULA_CARDS;
    return (arr && arr.length) ? arr : [];
  }

  function cardOf(id) {
    var arr = allCards(), i;
    id = str(id);
    if (!id) return null;
    for (i = 0; i < arr.length; i++) {
      if (arr[i] && str(arr[i].id) === id) return arr[i];
    }
    return null;
  }

  function cardByChapter(name) {
    var arr = allCards(), i, ch;
    name = str(name);
    if (!name) return null;
    for (i = 0; i < arr.length; i++) {
      ch = str(arr[i] && arr[i].chapter);
      if (ch && (ch === name || ch.indexOf(name) === 0)) return arr[i];
    }
    return null;
  }

  function post(card) {
    if (!card) return;
    var tags = (card.tags && card.tags.length) ? card.tags.slice(0, 12) : [];
    var msg = {
      ky: 'handbook',
      id: str(card.id),
      subject: str(card.subject),
      chapter: str(card.chapter),
      group: str(card.group),
      section: str(card.group || card.chapter),
      title: str(card.title),
      tags: tags,
      doc: 'handbook'
    };
    try { parent.postMessage(msg, '*'); } catch (e) {}
  }

  /* 从 DOM 还原一张卡：优先用 FORMULA_CARDS 里的完整对象；
     找不到（比如渲染结构换了）就只用 DOM 上的 data-* 字段，宁可信息少也不报错。 */
  function cardFromEl(el) {
    if (!el) return null;
    var id = str(el.getAttribute('data-formula-card')) ||
             str(el.getAttribute('data-card-id')) ||
             str(el.id);
    var hit = cardOf(id);
    if (hit) return hit;
    if (!id) return null;
    var g = function (n) { return str(el.getAttribute(n)); };
    return {
      id: id,
      subject: g('data-subject'),
      chapter: g('data-chapter'),
      group: g('data-group'),
      title: g('data-title'),
      tags: g('data-tags') ? g('data-tags').split(',') : []
    };
  }

  function onDocClick(e) {
    var t = e && e.target;
    var el = (t && t.closest) ? t.closest(CARD_SEL) : null;
    if (!el) return;
    post(cardFromEl(el));
  }

  function cardEl(id) {
    id = str(id);
    if (!id) return null;
    var el = null, node = null;
    try { el = document.getElementById(id); } catch (e) { el = null; }
    if (!el) {
      try {
        node = document.querySelector('[data-formula-card="' + id.replace(/["\\]/g, '') + '"]');
      } catch (e2) { node = null; }
      el = node;
    }
    if (!el) return null;
    if (el.closest) {
      node = el.closest('.formula-card');
      if (node) el = node;
    }
    return el;
  }

  function jumpTo(id) {
    var el = cardEl(id);
    if (!el) return false;
    try {
      if (el.scrollIntoView) el.scrollIntoView({ block: 'center' });
    } catch (e) {
      try { if (el.scrollIntoView) el.scrollIntoView(); } catch (e2) {}
    }
    try {
      if (el.classList) {
        el.classList.add(HI_CLASS);
        setTimeout(function () {
          try { el.classList.remove(HI_CLASS); } catch (e3) {}
        }, HI_MS);
      }
    } catch (e4) {}
    return true;
  }

  /* 手册自带的深链脚本会把 "#ky-ch=xxx" 当搜索词做模糊匹配，
     结果列表被过滤、还可能滚到一张无关的卡上。走 #ky-ch= 时先清掉它的副作用。 */
  function clearStrayQuery() {
    try {
      var hint = document.getElementById('kyHandHint');
      if (hint && hint.style) hint.style.display = 'none';
    } catch (e) {}
    try {
      var box = document.getElementById('searchInput');
      if (box && box.value) {
        box.value = '';
        box.dispatchEvent(new Event('input', { bubbles: true }));
      }
    } catch (e2) {}
  }

  function jumpChapter(name) {
    var card = cardByChapter(name);
    if (!card) return;                         /* 找不到就安静忽略，不报错 */
    clearStrayQuery();
    var tries = 0;
    function step() {
      tries += 1;
      if (jumpTo(card.id)) return;
      if (tries === 3) {
        /* 还找不到：多半是筛选条件把卡挡住了，回到「全部」再试 */
        try {
          var btn = document.getElementById('resetFilters');
          if (btn) btn.click();
        } catch (e) {}
      }
      if (tries < 8) setTimeout(step, 140);
    }
    setTimeout(step, 220);                     /* 等 app.js 的 150ms 搜索防抖重渲染 */
  }

  function kyChapterFromHash() {
    var h = str(location.hash);
    if (h.indexOf('#ky-ch=') !== 0) return '';
    var raw = h.slice(7);
    try { raw = decodeURIComponent(raw); } catch (e) { raw = raw; }
    return str(raw).replace(/^\s+|\s+$/g, '');
  }

  function onHashChange() {
    var name = kyChapterFromHash();
    if (name) jumpChapter(name);
  }

  document.addEventListener('click', onDocClick, true);
  window.addEventListener('hashchange', onHashChange, false);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      var name = kyChapterFromHash();
      if (name) setTimeout(function () { jumpChapter(name); }, 900);
    });
  } else {
    var bootName = kyChapterFromHash();
    if (bootName) setTimeout(function () { jumpChapter(bootName); }, 900);
  }

  window.__kyHbBridge = { version: VERSION, post: post, jumpTo: jumpTo };
})();
