/* 页脚链接配置：新增 / 修改「找到我」「友情链接」只改 SITE_LINKS，字段说明见 README.md */

const SITE_LINKS = [
  {
    title: '找到我',
    items: [
      { label: 'GitHub', href: 'https://github.com/your-name', icon: 'github' },
      { label: '哔哩哔哩', href: 'https://space.bilibili.com/你的UID', icon: 'bilibili' },
      { label: 'QQ', href: 'https://wpa.qq.com/msgrd?v=3&uin=你的QQ号&site=qq&menu=yes', icon: 'qq' }
    ]
  },
  {
    title: '友情链接',
    items: [
      { label: '嘉立创开源广场 · @HNanT', href: 'https://oshwhub.com/hnant' }
    ]
  }
];

(function () {
  'use strict';

  var ICONS = {
    github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.34-5.47-5.96 0-1.32.47-2.4 1.24-3.24-.13-.3-.54-1.53.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.25 2.88.12 3.18.77.84 1.24 1.92 1.24 3.24 0 4.63-2.8 5.66-5.48 5.95.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12.01 12.01 0 0 0 24 12.5C24 5.87 18.63.5 12 .5z"/></svg>',
    bilibili: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 3.2 10 6M16.5 3.2 14 6"/><rect x="3" y="6" width="18" height="14" rx="3.6"/><path d="M8.8 11.4v2.4M15.2 11.4v2.4"/></svg>',
    qq: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="M12 2.4c-3.1 0-5.35 2.3-5.35 5.3 0 .93.2 1.78.56 2.52C5.8 11.45 5.1 13.25 5.1 15.2c0 3.3 2.9 5 6.9 5s6.9-1.7 6.9-5c0-1.95-.7-3.75-2.11-4.98.36-.74.56-1.59.56-2.52 0-3-2.25-5.3-5.35-5.3zM9.55 7.1a1.05 1.35 0 1 0 0 2.7 1.05 1.35 0 0 0 0-2.7zm4.9 0a1.05 1.35 0 1 0 0 2.7 1.05 1.35 0 0 0 0-2.7zM12 9.55l-1.15 1.2.62.95h1.06l.62-.95zm0 2.05c-2.25 0-4 2.05-4 4.3 0 1.95 1.75 2.95 4 2.95s4-1 4-2.95c0-2.25-1.75-4.3-4-4.3z"/></svg>',
    oshwhub: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="7" width="10" height="10" rx="1.8"/><path d="M10 7V4M14 7V4M10 20v-3M14 20v-3M7 10H4M7 14H4M20 10h-3M20 14h-3"/></svg>',
    link: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.7 3.9 5.8 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.8-3.9-9S9.4 5.7 12 3z"/></svg>'
  };

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function pickIcon(item) {
    if (item.icon && ICONS[item.icon]) return ICONS[item.icon];
    var key = String(item.href || '') + ' ' + String(item.label || '');
    if (/github/i.test(key)) return ICONS.github;
    if (/bilibili|b站|哔哩/i.test(key)) return ICONS.bilibili;
    if (/qq\.com|uin=|qq/i.test(key)) return ICONS.qq;
    if (/oshwhub|立创/i.test(key)) return ICONS.oshwhub;
    return ICONS.link;
  }

  /* logo 显式指定时优先；未指定且未写 icon 时自动读取目标站点 favicon.ico；失败回退内置图标 */
  function pickLogo(item) {
    if (item.logo === false) return null;
    if (item.logo) return String(item.logo);
    if (item.icon) return null;
    try {
      var url = new URL(item.href, location.href);
      if (url.protocol === 'http:' || url.protocol === 'https:') return url.origin + '/favicon.ico';
    } catch (err) { /* 忽略非法链接 */ }
    return null;
  }

  function renderIcon(item) {
    var fallback = pickIcon(item);
    var logo = pickLogo(item);
    if (!logo) return fallback;
    return '<span class="foot-link-ico">' +
      '<img class="foot-link-logo" src="' + esc(logo) + '" alt="" loading="lazy" referrerpolicy="no-referrer" ' +
      'onerror="this.remove();this.nextElementSibling.style.display=\'inline-flex\'">' +
      '<span class="foot-link-fallback" style="display:none">' + fallback + '</span>' +
      '</span>';
  }

  function injectStyle() {
    if (document.getElementById('site-links-style')) return;
    var style = document.createElement('style');
    style.id = 'site-links-style';
    style.textContent =
      '.foot-links{flex:1 0 100%;margin:18px auto 0;padding-top:16px;border-top:1px dashed var(--line-strong,var(--line,rgba(140,210,180,.25)));display:flex;flex-wrap:wrap;gap:14px 44px;font-family:var(--mono,"JetBrains Mono",ui-monospace,monospace);font-size:12.5px;letter-spacing:.03em;color:var(--dim,var(--faint,#90a89b))}' +
      '.foot-link-group{display:flex;align-items:center;gap:10px 12px;flex-wrap:wrap}' +
      '.foot-link-title{display:inline-flex;align-items:center;gap:7px;color:var(--dim,var(--faint,#90a89b));font-size:11.5px;letter-spacing:.12em;white-space:nowrap}' +
      '.foot-link-title::before{content:"";width:5px;height:5px;border-radius:50%;background:var(--accent,#3fd6a4);box-shadow:0 0 8px var(--accent,#3fd6a4)}' +
      '.foot-links-items{display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
      '.foot-link{display:inline-flex;align-items:center;gap:7px;padding:6px 13px 6px 10px;border:1px solid var(--line,rgba(140,210,180,.2));border-radius:999px;background:var(--panel,var(--bg-panel,#0d1c15));color:var(--muted,var(--text-muted,#b9cdc2));text-decoration:none;line-height:1.4;font-size:12px;letter-spacing:.02em;transition:color .2s,border-color .2s,background .2s,transform .2s,box-shadow .2s}' +
      '.foot-link-ico{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;flex:none}' +
      '.foot-link svg{width:15px;height:15px;flex:none;display:block;opacity:.85;transition:opacity .2s}' +
      '.foot-link-logo{width:16px;height:16px;flex:none;display:block;border-radius:4px;object-fit:contain;opacity:.9}' +
      '.foot-link:hover{color:var(--accent,#3fd6a4);border-color:var(--accent,#3fd6a4);background:var(--accent-soft,rgba(63,214,164,.15));transform:translateY(-1px);box-shadow:0 8px 20px -12px var(--accent,#3fd6a4)}' +
      '.foot-link:hover svg,.foot-link:hover .foot-link-logo{opacity:1}';
    (document.head || document.documentElement).appendChild(style);
  }

  function render() {
    var footers = document.querySelectorAll('footer.site-foot, footer.foot');
    if (!footers.length || typeof SITE_LINKS === 'undefined') return;

    var html = SITE_LINKS.map(function (group) {
      var items = (group.items || []).map(function (item) {
        return '<a class="foot-link" href="' + esc(item.href || '#') + '" target="_blank" rel="noopener">' +
          renderIcon(item) + '<span>' + esc(item.label || item.href) + '</span></a>';
      }).join('');
      return '<div class="foot-link-group"><span class="foot-link-title">' + esc(group.title) + '</span>' +
        '<div class="foot-links-items">' + items + '</div></div>';
    }).join('');

    for (var i = 0; i < footers.length; i++) {
      if (footers[i].querySelector('.foot-links')) continue;
      var box = document.createElement('div');
      box.className = 'wrap foot-links';
      box.innerHTML = html;
      footers[i].appendChild(box);
    }
  }

  function boot() {
    injectStyle();
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
