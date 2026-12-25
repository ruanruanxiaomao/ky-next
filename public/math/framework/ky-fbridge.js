/* ky-fbridge.js —— 框架/速记阅读页（iframe）→ 宿主页的桥  v3.9.0
   为什么需要：框架页是长文，父页面要知道当前章节，才能把上下文带进 AI 对话或刷题页。
   约定消息体：{ky:'framework', id:'doc-03#anchor', doc:'framework', section, chapter, title}
   约束：ES5、无网络请求、幂等（window.__kyFbBridge 已存在则直接返回）。 */
(function () {
  'use strict';
  if (window.__kyFbBridge) return;

  var VERSION = 'v3.9.0';
  /* 章名里出现这些词，说明标题带科目归属（「第1章 函数与极限」「2. 函数基础」），
     可以原样当 chapter 传给父页面（父页面自己再做归一化）。 */
  var CHAP_KEYS = ['函数', '极限', '连续', '导数', '微分', '积分', '级数', '微分方程',
                   '向量', '行列式', '矩阵', '方程组', '特征值', '二次型',
                   '概率', '随机变量', '分布', '期望', '方差', '大数', '数理统计',
                   '参数估计', '假设检验', '代数', '三角', '前置'];

  function str(v) {
    return (v === null || v === undefined) ? '' : String(v);
  }

  function textOf(el) {
    if (!el) return '';
    return str(el.textContent).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
  }

  function docId() {
    var v = '';
    try {
      v = document.body ? str(document.body.getAttribute('data-ky-doc')) : '';
    } catch (e) { v = ''; }
    if (v) return v;
    var m = str(location.pathname).match(/doc-(\d{1,2})/i);
    if (!m) return '';
    return 'doc-' + (m[1].length < 2 ? '0' + m[1] : m[1]);
  }

  function chapterOf(title) {
    title = str(title);
    if (!title) return '';
    if (/^第\s*[0-9一二三四五六七八九十百]+\s*[章节]/.test(title)) return title;
    for (var i = 0; i < CHAP_KEYS.length; i++) {
      if (title.indexOf(CHAP_KEYS[i]) >= 0) return title;
    }
    return '';
  }

  function headings(sel) {
    var out = [];
    try { out = document.querySelectorAll(sel || 'h1,h2,h3'); } catch (e) { out = []; }
    return out;
  }

  /* 视口里「最近」的标题：滚过去的那批里，最后一个仍在视口上沿之上的标题。 */
  function currentHeading() {
    var list = headings('h1,h2'), best = null, i, el, top;
    for (i = 0; i < list.length; i++) {
      el = list[i];
      top = 0;
      try { top = el.getBoundingClientRect().top; } catch (e) { top = 0; }
      if (top <= 8) best = el;
      else break;
    }
    if (best) return best;
    return list.length ? list[0] : null;
  }

  /* target 之前最近的一个 h1/h2（target 本身是 h1/h2 就返回它自己）。 */
  function sectionOf(target) {
    if (!target) return null;
    var tag = str(target.tagName).toUpperCase();
    if (tag === 'H1' || tag === 'H2') return target;
    var list = headings('h1,h2,h3'), last = null, i, el, tg;
    for (i = 0; i < list.length; i++) {
      el = list[i];
      if (el === target) return last;
      tg = str(el.tagName).toUpperCase();
      if (tg === 'H1' || tg === 'H2') last = el;
    }
    return last;
  }

  function meta(target) {
    var h = target || currentHeading();
    var sec = sectionOf(h) || h;
    var anchor = (h && h.id) ? str(h.id) : '';
    var title = textOf(h) || textOf(sec);
    var chapter = chapterOf(title) || chapterOf(textOf(sec));
    return {
      ky: 'framework',
      id: docId() + '#' + anchor,
      doc: 'framework',
      section: textOf(sec),
      chapter: chapter,
      title: title
    };
  }

  function post(msg) {
    var body = msg || meta();
    try { parent.postMessage(body, '*'); } catch (e) {}
  }

  function onDocClick(e) {
    var t = e && e.target;
    var h = (t && t.closest) ? t.closest('h1,h2,h3') : null;
    if (!h) return;
    post(meta(h));
  }

  /* 目录/切章时只报「当前章节」：取第一个 h2（没有 h2 就退到 h1）。 */
  function postCurrentChapter() {
    var h = document.querySelector('h2') || document.querySelector('h1');
    post(meta(h));
  }

  document.addEventListener('click', onDocClick, true);
  window.addEventListener('hashchange', postCurrentChapter, false);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(postCurrentChapter, 200);
    });
  } else {
    setTimeout(postCurrentChapter, 200);
  }

  window.__kyFbBridge = { version: VERSION, post: post };
})();
