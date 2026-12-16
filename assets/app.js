/* =========================================================
   EENOTES · 全站交互
   导航 / 主题面板 / 工具卡片 / 笔记 / 相关工具
   ========================================================= */
(function () {
  'use strict';

  var doc = document;
  var $ = function (selector, root) { return (root || doc).querySelector(selector); };
  var $$ = function (selector, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(selector)); };

  /* ---------------- 图标库 ---------------- */
  var ICONS = {
    terminal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="13" rx="2.5"/><path d="M7 20.5h10M12 17.5v3M7 9l2.2 2.2L7 13.4M12 13.4h4"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h13M14 4l3 3-3 3M20 17H7M10 14l-3 3 3 3"/></svg>',
    resistor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M2 12h4M18 12h4"/><rect x="6" y="8" width="12" height="8" rx="3"/><path d="M9 8.4v7.2M12 8.4v7.2M15 8.4v7.2"/></svg>',
    divider: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h5M3 19h5M8 5v14M15 5.5h4M15 18.5h4"/><rect x="9.5" y="3.2" width="5.5" height="4.6" rx="1"/><rect x="9.5" y="16.2" width="5.5" height="4.6" rx="1"/></svg>',
    formula: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 7.5h8M8 12h1.5M11.5 12H13M15.5 12h.01M8 16h1.5M11.5 16H13M15.5 16h.01"/></svg>',
    logo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.4 5 5.6.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.6-.8z"/><circle cx="12" cy="11.5" r="2"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6L3 12l5 6M16 6l5 6-5 6M13.5 4l-3 16"/></svg>',
    baud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 14h3V8h5v6h5V8h5v6h2"/></svg>',
    pcb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h4l3 5h5l3-4h3M3 17h5l3-5"/><circle cx="3" cy="7" r="1.4"/><circle cx="21" cy="8" r="1.4"/><circle cx="3" cy="17" r="1.4"/><circle cx="13" cy="12" r="1.2"/></svg>',
    chip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="6" y="6" width="12" height="12" rx="3"/><rect x="10" y="10" width="4" height="4" rx="1"/><path d="M9 6V3M12 6V3M15 6V3M9 21v-3M12 21v-3M15 21v-3M6 9H3M6 12H3M6 15H3M21 9h-3M21 12h-3M21 15h-3"/></svg>'
  };

  function iconSvg(name) {
    return ICONS[name] || ICONS.chip;
  }

  /* ---------------- 导航 ---------------- */
  var navToggle = $('#navToggle');
  var navLinks = $('#navLinks');

  function closeNav() {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    $$('.nav-link', navLinks).forEach(function (link) {
      link.addEventListener('click', closeNav);
    });
    doc.addEventListener('click', function (event) {
      if (!(event.target instanceof Element)) return;
      if (!event.target.closest('.site-nav')) closeNav();
    });
  }

  var page = doc.body.getAttribute('data-page');
  if (page) {
    var activeKey = page === 'home' ? 'home' : (page === 'opensource' ? 'opensource' : 'tools');
    $$('.nav-link').forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('data-nav') === activeKey);
    });
  }

  /* ---------------- 主题面板 ---------------- */
  var themeToggle = $('#themeToggle');
  var themeMore = $('#themeMore');
  var actions = $('.nav-actions');

  function buildThemePanel() {
    if (!actions || !window.EETheme) return null;
    var existing = $('#themePop');
    if (existing) return existing;

    var pop = doc.createElement('div');
    pop.className = 'theme-pop';
    pop.id = 'themePop';
    pop.hidden = true;

    var swatches = EETheme.presets.map(function (color) {
      return '<button type="button" class="accent-swatch" data-color="' + color + '" style="background:' + color + '" aria-label="强调色 ' + color + '"></button>';
    }).join('');

    pop.innerHTML =
      '<div class="theme-pop-head"><strong>主题配色</strong><button type="button" class="theme-close" id="themeClose" aria-label="关闭主题面板">×</button></div>' +
      '<div class="theme-field"><span>外观</span><div class="seg" id="themeSeg">' +
        '<button type="button" data-theme-opt="dark">深色</button>' +
        '<button type="button" data-theme-opt="light">浅色</button>' +
      '</div></div>' +
      '<div class="theme-field"><span>强调色</span><div class="accent-swatches">' + swatches +
        '<label class="color-pick"><input type="color" id="accentCustom" aria-label="自定义强调色"><span>自定义</span></label>' +
      '</div></div>' +
      '<p class="theme-note">选择会同步到所有工具页；串口日志始终保持深色底，保证可读性。</p>';

    actions.appendChild(pop);

    $('#themeClose', pop).addEventListener('click', function () {
      pop.hidden = true;
      if (themeMore) themeMore.setAttribute('aria-expanded', 'false');
    });

    $$('[data-theme-opt]', pop).forEach(function (button) {
      button.addEventListener('click', function () {
        EETheme.setTheme(button.getAttribute('data-theme-opt'));
      });
    });

    $$('.accent-swatch', pop).forEach(function (button) {
      button.addEventListener('click', function () {
        EETheme.setAccent(button.getAttribute('data-color'));
      });
    });

    var custom = $('#accentCustom', pop);
    if (custom) {
      custom.addEventListener('input', function () {
        EETheme.setAccent(custom.value);
      });
    }

    return pop;
  }

  var themePop = buildThemePanel();

  function syncThemeUI() {
    if (!window.EETheme) return;
    var theme = EETheme.getTheme();
    var accent = EETheme.getAccent();

    $$('[data-theme-opt]').forEach(function (button) {
      button.classList.toggle('on', button.getAttribute('data-theme-opt') === theme);
    });
    $$('.accent-swatch').forEach(function (button) {
      button.classList.toggle('on', button.getAttribute('data-color').toLowerCase() === accent.toLowerCase());
    });
    var custom = $('#accentCustom');
    if (custom) custom.value = accent;

    if (themeToggle) {
      var next = theme === 'dark' ? '浅色' : '深色';
      themeToggle.setAttribute('aria-label', '切换到' + next + '主题');
      themeToggle.setAttribute('title', '切换到' + next + '主题');
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      EETheme.toggle();
    });
  }

  if (themeMore && themePop) {
    themeMore.setAttribute('aria-expanded', 'false');
    themeMore.addEventListener('click', function () {
      themePop.hidden = !themePop.hidden;
      themeMore.setAttribute('aria-expanded', String(!themePop.hidden));
      if (!themePop.hidden) syncThemeUI();
    });

    doc.addEventListener('click', function (event) {
      if (themePop.hidden) return;
      if (!(event.target instanceof Element)) return;
      if (themePop.contains(event.target) || themeMore.contains(event.target)) return;
      themePop.hidden = true;
      themeMore.setAttribute('aria-expanded', 'false');
    });

    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !themePop.hidden) {
        themePop.hidden = true;
        themeMore.setAttribute('aria-expanded', 'false');
      }
    });
  }

  doc.addEventListener('eenotes:themechange', syncThemeUI);
  syncThemeUI();

  /* ---------------- 工具卡片 ---------------- */
  f  /* ---------------- 工具卡片 ---------------- */
  function toolCardHTML(tool, index) {
    var attrs = ' href="' + tool.href + '" data-cat="' + tool.cat + '"';
    if (tool.target) {
      attrs += ' target="' + tool.target + '"';
      if (tool.target === '_blank') attrs += ' rel="noopener"';
    }
    return '<a class="tool-card"' + attrs + '>' +
      '<span class="tool-top">' +
        '<span class="tool-icon">' + iconSvg(tool.icon) + '</span>' +
        '<span class="tool-meta"><span class="tool-cat">' + tool.cat + '</span>' +
        '<span class="tool-num">' + String(index + 1).padStart(2, '0') + '</span></span>' +
      '</span>' +
      '<span class="tool-title">' + tool.title + '</span>' +
      '<span class="tool-desc">' + tool.desc + '</span>' +
      '<span class="tool-foot"><span>打开工具</span><span class="arrow">→</span></span>' +
      '</a>';
  }
}

  function initToolbox() {
    var track = $('#toolTrack');
    if (!track || typeof TOOLS === 'undefined') return;

    track.innerHTML = TOOLS.map(toolCardHTML).join('');

    var filterRow = $('#toolFilters');
    if (filterRow) {
      var cats = [];
      TOOLS.forEach(function (tool) {
        if (cats.indexOf(tool.cat) === -1) cats.push(tool.cat);
      });

      var chips = '<button type="button" class="chip on" data-filter="all">全部 <span class="n">' + TOOLS.length + '</span></button>';
      cats.forEach(function (cat) {
        var count = TOOLS.filter(function (tool) { return tool.cat === cat; }).length;
        chips += '<button type="button" class="chip" data-filter="' + cat + '">' + cat + ' <span class="n">' + count + '</span></button>';
      });
      filterRow.innerHTML = chips;

      filterRow.addEventListener('click', function (event) {
        if (!(event.target instanceof Element)) return;
        var chip = event.target.closest('.chip');
        if (!chip) return;
        var value = chip.getAttribute('data-filter');

        $$('.chip', filterRow).forEach(function (item) {
          item.classList.toggle('on', item === chip);
        });
        $$('.tool-card', track).forEach(function (card) {
          card.style.display = (value === 'all' || card.getAttribute('data-cat') === value) ? '' : 'none';
        });
        track.scrollTo({ left: 0, behavior: 'smooth' });
        updateArrows();
      });
    }

    var prev = $('#toolsPrev');
    var next = $('#toolsNext');

    function updateArrows() {
      if (!prev || !next) return;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    }

    function step(direction) {
      var card = track.querySelector('.tool-card:not([style*="display: none"])');
      var amount = card ? card.getBoundingClientRect().width + 16 : 340;
      track.scrollBy({ left: direction * amount, behavior: 'smooth' });
    }

    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });

    track.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);

    /* 鼠标拖拽横向滚动 */
    var down = false;
    var startX = 0;
    var startLeft = 0;
    var moved = false;

    track.addEventListener('pointerdown', function (event) {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      down = true;
      moved = false;
      startX = event.clientX;
      startLeft = track.scrollLeft;
      track.classList.add('dragging');
    });

    window.addEventListener('pointermove', function (event) {
      if (!down) return;
      var delta = event.clientX - startX;
      if (Math.abs(delta) > 5) moved = true;
      if (moved) track.scrollLeft = startLeft - delta;
    });

    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false;
      track.classList.remove('dragging');
      window.setTimeout(function () { moved = false; }, 0);
    });

    track.addEventListener('click', function (event) {
      if (moved) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);

    updateArrows();
  }

  initToolbox();

  /* ---------------- 笔记 ---------------- */
  function initNotes() {
    var grid = $('#noteGrid');
    if (!grid || typeof NOTES === 'undefined') return;

    grid.innerHTML = NOTES.map(function (note, index) {
      return '<button class="note-card" type="button" data-index="' + index + '">' +
        '<span class="note-meta"><span class="note-tag">' + note.tag + '</span><span>' + note.minutes + ' MIN</span></span>' +
        '<span class="note-title">' + note.title + '</span>' +
        '<span class="note-excerpt">' + note.excerpt + '</span>' +
        '<span class="note-more">阅读笔记 →</span>' +
        '</button>';
    }).join('');

    var modal = $('#noteModal');
    if (!modal) return;

    function open(index) {
      var note = NOTES[index];
      if (!note) return;
      $('#noteTag').textContent = note.tag;
      $('#noteTime').textContent = note.minutes + ' MIN';
      $('#noteTitle').textContent = note.title;
      $('#noteBody').innerHTML = note.body;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      doc.body.classList.add('modal-open');
      var close = $('#modalClose');
      if (close) close.focus();
    }

    function close() {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      doc.body.classList.remove('modal-open');
    }

    $$('.note-card', grid).forEach(function (card) {
      card.addEventListener('click', function () {
        open(Number(card.getAttribute('data-index')));
      });
    });

    var closeButton = $('#modalClose');
    if (closeButton) closeButton.addEventListener('click', close);

    modal.addEventListener('click', function (event) {
      if (event.target instanceof Element && event.target.hasAttribute('data-close')) close();
    });

    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && modal.classList.contains('open')) close();
    });
  }

  initNotes();

  /* ---------------- 相关工具 ---------------- */
  function initRelated() {
    var grid = $('#relatedTools');
    if (!grid || typeof TOOLS === 'undefined') return;

    var currentId = doc.body.getAttribute('data-tool');
    if (!currentId) return;

    var current = TOOLS.filter(function (tool) { return tool.id === currentId; })[0];
    var others = TOOLS.filter(function (tool) { return tool.id !== currentId; });
    var sameCat = current ? others.filter(function (tool) { return tool.cat === current.cat; }) : [];
    var rest = others.filter(function (tool) { return sameCat.indexOf(tool) === -1; });
    var picks = sameCat.concat(rest).slice(0, 3);

    grid.innerHTML = picks.map(function (tool) {
      return toolCardHTML(tool, TOOLS.indexOf(tool));
    }).join('');
  }

  initRelated();

  /* ---------------- 杂项 ---------------- */
  $$('[data-year]').forEach(function (element) {
    element.textContent = String(new Date().getFullYear());
  });

  if (window.EETheme) {
    window.EETheme.syncLinks();
  }
})();
