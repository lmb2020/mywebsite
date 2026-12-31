/* =========================================================
   EENOTES · 主题引擎
   在 <head> 中同步加载，避免深色/浅色切换时闪白
   ========================================================= */
(function () {
  'use strict';

  var THEME_KEY = 'eenotes.theme';
  var ACCENT_KEY = 'eenotes.accent';
  var DEFAULT_THEME = 'dark';
  var DEFAULT_ACCENT = '#3fd6a4';
  var PRESETS = ['#3fd6a4', '#e0a84e', '#5b8dfa', '#a06bff', '#ff7a45', '#f06bb0'];

  var root = document.documentElement;
  var currentTheme = DEFAULT_THEME;
  var currentAccent = DEFAULT_ACCENT;

  function safeGet(key) {
    try { return window.localStorage.getItem(key); } catch (err) { return null; }
  }

  function safeSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (err) { /* file:// 下可能不可用 */ }
  }

  function normalize(hex) {
    if (!hex) return null;
    var value = String(hex).trim();
    if (value.charAt(0) !== '#') value = '#' + value;
    return /^#[0-9a-fA-F]{6}$/.test(value) ? value.toLowerCase() : null;
  }

  function hexToRgb(hex) {
    var value = normalize(hex) || DEFAULT_ACCENT;
    value = value.slice(1);
    return {
      r: parseInt(value.slice(0, 2), 16),
      g: parseInt(value.slice(2, 4), 16),
      b: parseInt(value.slice(4, 6), 16)
    };
  }

  function toHex(number) {
    var part = Math.round(Math.max(0, Math.min(255, number))).toString(16);
    return part.length === 1 ? '0' + part : part;
  }

  function mix(hex, target, ratio) {
    var a = hexToRgb(hex);
    var b = hexToRgb(target);
    return '#' +
      toHex(a.r + (b.r - a.r) * ratio) +
      toHex(a.g + (b.g - a.g) * ratio) +
      toHex(a.b + (b.b - a.b) * ratio);
  }

  function luminance(hex) {
    var rgb = hexToRgb(hex);
    var channel = function (value) {
      var v = value / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * channel(rgb.r) + 0.7152 * channel(rgb.g) + 0.0722 * channel(rgb.b);
  }

  function apply(theme, accent) {
    currentTheme = theme === 'light' ? 'light' : 'dark';
    currentAccent = normalize(accent) || DEFAULT_ACCENT;

    var adjusted = currentTheme === 'light'
      ? mix(currentAccent, '#000000', 0.42)
      : currentAccent;
    var strong = currentTheme === 'light'
      ? mix(adjusted, '#000000', 0.14)
      : mix(adjusted, '#ffffff', 0.26);
    var rgb = hexToRgb(adjusted);
    var soft = 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',0.15)';
    var ink = luminance(adjusted) > 0.52 ? '#08130e' : '#ffffff';

    root.setAttribute('data-theme', currentTheme);
    root.style.setProperty('--accent', adjusted);
    root.style.setProperty('--accent-strong', strong);
    root.style.setProperty('--accent-soft', soft);
    root.style.setProperty('--accent-ink', ink);
    root.setAttribute('data-accent', currentAccent.slice(1));
  }

  function syncLinks() {
    var theme = currentTheme;
    var accent = currentAccent.replace('#', '');
    var query = '?theme=' + theme + '&accent=' + accent;

    Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (link) {
      var raw = link.getAttribute('href');
      if (!raw) return;
      if (/^(https?:|mailto:|tel:|javascript:|data:|#)/i.test(raw)) return;

      var hash = '';
      var hashIndex = raw.indexOf('#');
      if (hashIndex >= 0) {
        hash = raw.slice(hashIndex);
        raw = raw.slice(0, hashIndex);
      }
      var queryIndex = raw.indexOf('?');
      if (queryIndex >= 0) raw = raw.slice(0, queryIndex);
      if (!/\.html$/i.test(raw)) return;

      link.setAttribute('href', raw + query + hash);
    });
  }

  function notify() {
    try {
      document.dispatchEvent(new CustomEvent('eenotes:themechange', {
        detail: { theme: currentTheme, accent: currentAccent }
      }));
    } catch (err) { /* 老浏览器忽略 */ }
  }

  function setTheme(theme) {
    if (theme !== 'light' && theme !== 'dark') return;
    apply(theme, currentAccent);
    safeSet(THEME_KEY, currentTheme);
    syncLinks();
    notify();
  }

  function setAccent(accent) {
    var value = normalize(accent);
    if (!value) return;
    apply(currentTheme, value);
    safeSet(ACCENT_KEY, currentAccent);
    syncLinks();
    notify();
  }

  function toggle() {
    setTheme(currentTheme === 'dark' ? 'light' : 'dark');
  }

  /* 初始化：URL 参数优先，其次本地存储，最后默认值 */
  var params = new URLSearchParams(window.location.search);
  var paramTheme = params.get('theme');
  var paramAccent = params.get('accent');
  var storedTheme = safeGet(THEME_KEY);
  var storedAccent = safeGet(ACCENT_KEY);

  var initialTheme = (paramTheme === 'light' || paramTheme === 'dark')
    ? paramTheme
    : (storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : DEFAULT_THEME);
  var initialAccent = normalize(paramAccent ? '#' + paramAccent.replace('#', '') : null)
    || normalize(storedAccent)
    || DEFAULT_ACCENT;

  apply(initialTheme, initialAccent);
  if (paramTheme || paramAccent) {
    safeSet(THEME_KEY, currentTheme);
    safeSet(ACCENT_KEY, currentAccent);
  }

  window.EETheme = {
    presets: PRESETS.slice(),
    getTheme: function () { return currentTheme; },
    getAccent: function () { return currentAccent; },
    setTheme: setTheme,
    setAccent: setAccent,
    toggle: toggle,
    apply: apply,
    syncLinks: syncLinks
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncLinks);
  } else {
    syncLinks();
  }
})();