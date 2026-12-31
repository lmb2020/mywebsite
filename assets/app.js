/* EENOTES 全站交互：导航、主题面板、工具卡片、调试笔记、开源项目 */
(function () {
  'use strict';

  var doc = document;
  var $ = function (selector, root) { return (root || doc).querySelector(selector); };
  var $$ = function (selector, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(selector)); };

  function escHTML(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* 工具卡片图标：优先用同名 key，未匹配时回退 chip；别名在下方统一补齐 */
  var ICONS = {
    terminal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="13" rx="2.5"/><path d="M7 20.5h10M12 17.5v3M7 9l2.2 2.2L7 13.4M12 13.4h4"/></svg>',
    chip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="3"/><rect x="10" y="10" width="4" height="4" rx="1"/><path d="M9 6V3M12 6V3M15 6V3M9 21v-3M12 21v-3M15 21v-3M6 9H3M6 12H3M6 15H3M21 9h-3M21 12h-3M21 15h-3"/></svg>',
    resistor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="8" width="12" height="8" rx="2"/><path d="M2 12h4M18 12h4M9 8v8M13 8v8"/></svg>',
    capacitor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h7M15 12h7M10 5v14M14 5v14"/></svg>',
    diode: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h6M16 12h6M8 6l8 6-8 6zM16 6v12"/></svg>',
    inductor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h3M5 12a2 2 0 0 1 4 0 2 2 0 0 1 4 0 2 2 0 0 1 4 0M17 12h5"/></svg>',
    oscilloscope: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="14" rx="2.5"/><path d="M6 12c1.2-4.5 2.4-4.5 3.6 0s2.4 4.5 3.6 0 2.4-4.5 3.6 0"/><path d="M8 21h8M12 18v3"/></svg>',
    waveform: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h3l2-7 3 14 3-14 2 7h7"/></svg>',
    multimeter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2.5" width="14" height="19" rx="2.5"/><rect x="8" y="5.5" width="8" height="4.2" rx="1"/><path d="M12 12.5l-1.8 3.2h2.4l-1.4 3.3"/><path d="M8.5 19h7"/></svg>',
    calculator: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2.5"/><rect x="8" y="6" width="8" height="3" rx="1"/><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 17h.01M12 17h.01M15.5 17h.01" stroke-width="2.4"/></svg>',
    converter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h14M15 5l3 3-3 3M20 16H6M9 13l-3 3 3 3"/></svg>',
    pcb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2.5"/><circle cx="9" cy="9" r="1.5"/><circle cx="15" cy="15" r="1.5"/><path d="M9 10.5V15h4.5M15 13.5V9h-4.5"/></svg>',
    power: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L5 13h6l-1 9 8-12h-6l1-8z"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/></svg>',
    battery: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="16" height="8" rx="2"/><path d="M21 10.5v3M7 10v4M11 10v4M15 10v4"/></svg>',
    transistor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h6M9 6.5v11M9 10l5-3.5M9 14l5 3.5M14 6.5v1.8M14 16v1.8"/></svg>',
    opamp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5l14 7-14 7z"/><path d="M1.5 9H4M1.5 15H4M18 12h4M7 9v4M5 11h4M10.5 11h3"/></svg>',
    logic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h4a7 7 0 0 1 0 14H4z"/><path d="M1 9h3M1 15h3M15 12h5"/></svg>',
    memory: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="16" height="12" rx="2"/><path d="M8 10h2M14 10h2M8 14h2M14 14h2M4 9H2M4 15H2M20 9h2M20 15h2"/></svg>',
    connector: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 7V3M12 7V3M17 7V3M7 21v-4M12 21v-4M17 21v-4"/></svg>',
    sensor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="8" width="14" height="11" rx="2.5"/><circle cx="12" cy="13.5" r="2"/><path d="M8 8V4M12 8V3M16 8V4M3 12H1M23 12h-2"/></svg>',
    led: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h6M16 12h6M8 6l8 6-8 6zM16 6v12M10 4l2-2M15 4l2-2"/></svg>',
    motor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><path d="M9 16V8l3 4 3-4v8M4 12H2M22 12h-2"/></svg>',
    wireless: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10a11 11 0 0 1 16 0M7 13.5a7 7 0 0 1 10 0M10 17a2.8 2.8 0 0 1 4 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor" stroke="none"/></svg>',
    temperature: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14V5a2 2 0 1 1 4 0v9a4 4 0 1 1-4 0z"/><path d="M12 9v7"/></svg>',
    fuse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="9" width="14" height="6" rx="3"/><path d="M2 12h3M19 12h3M8 12h8"/></svg>',
    usb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="4" width="10" height="8" rx="2"/><path d="M9 12v3a3 3 0 0 0 6 0v-3M9 7v2M15 7v2M12 21v-3"/></svg>'
  };

  /* 常用别名，写 data.js 时用任意一个都能命中对应图标 */
  ICONS.serial = ICONS.terminal;
  ICONS.uart = ICONS.terminal;
  ICONS.resistance = ICONS.resistor;
  ICONS.cap = ICONS.capacitor;
  ICONS.scope = ICONS.oscilloscope;
  ICONS.signal = ICONS.waveform;
  ICONS.meter = ICONS.multimeter;
  ICONS.calc = ICONS.calculator;
  ICONS.unit = ICONS.calculator;
  ICONS.formula = ICONS.calculator;
  ICONS.convert = ICONS.converter;
  ICONS.trace = ICONS.pcb;
  ICONS.voltage = ICONS.power;
  ICONS.supply = ICONS.power;
  ICONS.regulator = ICONS.power;
  ICONS.buck = ICONS.power;
  ICONS.boost = ICONS.power;
  ICONS.ldo = ICONS.power;
  ICONS.charger = ICONS.battery;
  ICONS.bjt = ICONS.transistor;
  ICONS.amplifier = ICONS.opamp;
  ICONS.amp = ICONS.opamp;
  ICONS.gate = ICONS.logic;
  ICONS.digital = ICONS.logic;
  ICONS.flash = ICONS.memory;
  ICONS.eeprom = ICONS.memory;
  ICONS.header = ICONS.connector;
  ICONS.gpio = ICONS.connector;
  ICONS.pin = ICONS.connector;
  ICONS.light = ICONS.led;
  ICONS.driver = ICONS.motor;
  ICONS.motorDriver = ICONS.motor;
  ICONS.wifi = ICONS.wireless;
  ICONS.rf = ICONS.wireless;
  ICONS.antenna = ICONS.wireless;
  ICONS.bluetooth = ICONS.wireless;
  ICONS.temp = ICONS.temperature;
  ICONS.thermometer = ICONS.temperature;
  ICONS.protection = ICONS.fuse;
  ICONS.typeC = ICONS.usb;
  ICONS.type_c = ICONS.usb;

  /* ---------------- 导航 ---------------- */
  function initNav() {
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
    if (!page) return;
    var activeKey = page === 'home' ? 'home' : (page === 'opensource' ? 'opensource' : 'tools');
    $$('.nav-link').forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('data-nav') === activeKey);
    });
  }

  /* ---------------- 主题面板 ---------------- */
  function initThemePanel() {
    var themeToggle = $('#themeToggle');
    var themeMore = $('#themeMore');
    var actions = $('.nav-actions');
    if (!window.EETheme) return;

    function buildPanel() {
      if (!actions) return null;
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
      if (custom) custom.addEventListener('input', function () { EETheme.setAccent(custom.value); });
      return pop;
    }

    var themePop = buildPanel();

    function syncUI() {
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

    if (themeToggle) themeToggle.addEventListener('click', function () { EETheme.toggle(); });

    if (themeMore && themePop) {
      themeMore.setAttribute('aria-expanded', 'false');
      themeMore.addEventListener('click', function () {
        themePop.hidden = !themePop.hidden;
        themeMore.setAttribute('aria-expanded', String(!themePop.hidden));
        if (!themePop.hidden) syncUI();
      });
      doc.addEventListener('click', function (event) {
        if (themePop.hidden || !(event.target instanceof Element)) return;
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

    doc.addEventListener('eenotes:themechange', syncUI);
    syncUI();
  }

  /* ---------------- 工具卡片 ---------------- */
  function toolCardHTML(tool, index) {
    var attrs = ' href="' + escHTML(tool.href) + '" data-cat="' + escHTML(tool.cat) + '" data-tool-id="' + escHTML(tool.id || '') + '"';
    if (tool.target) {
      attrs += ' target="' + escHTML(tool.target) + '"';
      if (tool.target === '_blank') attrs += ' rel="noopener"';
    }
    return '<a class="tool-card"' + attrs + '>' +
      '<span class="tool-top">' +
        '<span class="tool-icon">' + (ICONS[tool.icon] || ICONS.chip) + '</span>' +
        '<span class="tool-meta"><span class="tool-cat">' + escHTML(tool.cat) + '</span>' +
        '<span class="tool-num">' + String(index + 1).padStart(2, '0') + '</span></span>' +
      '</span>' +
      '<span class="tool-title">' + escHTML(tool.title) + '</span>' +
      '<span class="tool-desc">' + escHTML(tool.desc) + '</span>' +
      '<span class="tool-foot"><span>打开工具</span><span class="arrow">→</span></span>' +
      '</a>';
  }

  function setupTrack(track, prev, next, opts) {
    opts = opts || {};
    var cardSelector = opts.cardSelector || '.tool-card';

    function updateArrows() {
      if (!prev || !next) return;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    }

    function step(direction) {
      var card = track.querySelector(cardSelector);
      var amount = card ? card.getBoundingClientRect().width + 16 : 340;
      track.scrollBy({ left: direction * amount, behavior: 'smooth' });
    }

    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
    track.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);

    var down = false;
    var moved = false;
    var startX = 0;
    var startLeft = 0;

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
      if (!moved) return;
      event.preventDefault();
      event.stopPropagation();
    }, true);

    updateArrows();
    return { updateArrows: updateArrows };
  }

  function initToolbox() {
    var track = $('#toolTrack');
    if (!track || typeof TOOLS === 'undefined') return;

    track.innerHTML = TOOLS.map(toolCardHTML).join('');
    var filterRow = $('#toolFilters');
    var trackCtl = setupTrack(track, $('#toolsPrev'), $('#toolsNext'), { cardSelector: '.tool-card' });

    if (!filterRow) return;
    if (TOOLS.length <= 1) {
      filterRow.hidden = true;
      return;
    }

    var cats = [];
    TOOLS.forEach(function (tool) {
      if (cats.indexOf(tool.cat) === -1) cats.push(tool.cat);
    });

    var chips = '<button type="button" class="chip on" data-filter="all">全部 <span class="n">' + TOOLS.length + '</span></button>';
    cats.forEach(function (cat) {
      var count = TOOLS.filter(function (tool) { return tool.cat === cat; }).length;
      chips += '<button type="button" class="chip" data-filter="' + escHTML(cat) + '">' + escHTML(cat) + ' <span class="n">' + count + '</span></button>';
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
      trackCtl.updateArrows();
    });
  }

  /* ---------------- 调试笔记 ---------------- */
  var NOTE_LIMIT = 6;

  function initNotes() {
    var grid = $('#noteGrid');
    if (!grid || typeof NOTES === 'undefined') return;

    var moreRow = $('#noteMoreRow');
    var moreBtn = $('#noteMoreBtn');
    var modal = $('#noteModal');
    var expanded = false;

    function open(index) {
      var note = NOTES[index];
      if (!note || !modal) return;
      $('#noteTag').textContent = note.tag;
      $('#noteTime').textContent = note.minutes + ' MIN';
      $('#noteTitle').textContent = note.title;
      $('#noteBody').innerHTML = note.body;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      doc.body.classList.add('modal-open');
      var closeBtn = $('#modalClose');
      if (closeBtn) closeBtn.focus();
    }

    function close() {
      if (!modal) return;
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      doc.body.classList.remove('modal-open');
    }

    function renderNotes() {
      var list = expanded ? NOTES : NOTES.slice(0, NOTE_LIMIT);
      grid.innerHTML = list.map(function (note, index) {
        return '<button class="note-card" type="button" data-index="' + index + '">' +
          '<span class="note-meta"><span class="note-tag">' + escHTML(note.tag) + '</span><span>' + escHTML(note.minutes) + ' MIN</span></span>' +
          '<span class="note-title">' + escHTML(note.title) + '</span>' +
          '<span class="note-excerpt">' + escHTML(note.excerpt) + '</span>' +
          '<span class="note-more">阅读笔记 →</span>' +
          '</button>';
      }).join('');

      $$('.note-card', grid).forEach(function (card) {
        card.addEventListener('click', function () {
          open(Number(card.getAttribute('data-index')));
        });
      });

      if (!moreRow || !moreBtn) return;
      if (NOTES.length <= NOTE_LIMIT) {
        moreRow.hidden = true;
        return;
      }
      moreRow.hidden = false;
      moreBtn.innerHTML = expanded
        ? '<span>收起</span>'
        : '<span>查看更多</span><span class="note-left">还有 ' + (NOTES.length - NOTE_LIMIT) + ' 篇</span>';
    }

    if (moreBtn) {
      moreBtn.addEventListener('click', function () {
        expanded = !expanded;
        renderNotes();
        if (!expanded) {
          var section = $('#notes');
          if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    renderNotes();
    if (!modal) return;

    var closeButton = $('#modalClose');
    if (closeButton) closeButton.addEventListener('click', close);
    modal.addEventListener('click', function (event) {
      if (event.target instanceof Element && event.target.hasAttribute('data-close')) close();
    });
    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && modal.classList.contains('open')) close();
    });
  }

  /* ---------------- 我的开源 ---------------- */
  var OSH_CACHE_KEY = 'eenotes.oshwhub.cache.v1';
  var OSH_CACHE_FILE = 'assets/projects-cache.json';
  var osh = { entries: [], cache: {}, track: null, grid: null, trackCtl: null, loading: false };

  function oshKey(url) {
    return String(url || '').trim().replace(/\/+$/, '').toLowerCase();
  }

  function oshSlug(url) {
    try {
      var parts = new URL(url, location.href).pathname.split('/').filter(Boolean);
      var last = parts[parts.length - 1] || '';
      return decodeURIComponent(last).trim() || '开源工程';
    } catch (err) {
      return '开源工程';
    }
  }

  function oshMerge(entry, cached) {
    var out = {};
    var source = cached || {};
    Object.keys(source).forEach(function (key) {
      if (source[key] != null && source[key] !== '') out[key] = source[key];
    });
    Object.keys(entry || {}).forEach(function (key) {
      var value = entry[key];
      if (key === 'tags') {
        if (Array.isArray(value) && value.length) out.tags = value.slice();
      } else if (value != null && value !== '') {
        out[key] = value;
      }
    });
    out.url = (entry && entry.url) || out.url || '';
    return out;
  }

  function oshProjects() {
    return osh.entries.map(function (entry) {
      return oshMerge(entry, osh.cache[oshKey(entry.url)]);
    }).filter(function (project) { return !!project.url; });
  }

  function oshNeedsEnrich(project) {
    return !project.title || !project.desc;
  }

  function oshIngestCache(data) {
    var src = data && typeof data === 'object' && data.projects && typeof data.projects === 'object' ? data.projects : data;
    if (!src || typeof src !== 'object') return false;
    var changed = false;
    Object.keys(src).forEach(function (key) {
      var value = src[key];
      if (!value || typeof value !== 'object') return;
      var cacheKey = oshKey(key) || oshKey(value.url);
      if (!cacheKey) return;
      osh.cache[cacheKey] = value;
      changed = true;
    });
    return changed;
  }

  function oshReadLocalCache() {
    try {
      var raw = localStorage.getItem(OSH_CACHE_KEY);
      if (raw) oshIngestCache(JSON.parse(raw));
    } catch (err) { /* 隐私模式 / file:// 下 localStorage 不可用时直接忽略 */ }
  }

  function oshWriteLocalCache() {
    try { localStorage.setItem(OSH_CACHE_KEY, JSON.stringify(osh.cache)); } catch (err) { /* 忽略写入失败 */ }
  }

  function oshSetStatus(text, state) {
    var status = $('#oshStatus');
    if (status) status.textContent = text;
    var dot = $('#oshDot');
    if (dot) {
      dot.classList.remove('on', 'warn');
      if (state) dot.classList.add(state);
    }
  }

  function oshSetMeta(id, value) {
    var el = $(id);
    if (el) el.textContent = String(value);
  }

  function oshRender() {
    var projects = oshProjects();

    if (osh.track) {
      osh.track.innerHTML = projects.map(projectCardHTML).join('');
      if (osh.trackCtl) osh.trackCtl.updateArrows();
    }

    if (osh.grid) {
      osh.grid.innerHTML = projects.map(projectCardHTML).join('');

      var tags = {};
      var licenses = {};
      projects.forEach(function (project) {
        (project.tags || []).forEach(function (tag) { tags[tag] = true; });
        if (project.license) licenses[project.license] = true;
      });

      oshSetMeta('#oshTotal', projects.length);
      oshSetMeta('#oshTags', Object.keys(tags).length);
      oshSetMeta('#oshLicense', Object.keys(licenses).length);

      if (osh.loading) {
        oshSetStatus('正在读取项目…', 'warn');
      } else {
        var pending = projects.filter(oshNeedsEnrich).length;
        oshSetStatus('已加载 ' + projects.length + ' 个开源工程' + (pending ? '（' + pending + ' 个待抓取）' : ''), pending ? 'warn' : 'on');
      }
    }
  }

  function fetchJSON(url, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = setTimeout(function () {
        if (ctrl) ctrl.abort();
        reject(new Error('timeout'));
      }, timeoutMs || 6000);
      var opts = ctrl ? { signal: ctrl.signal, cache: 'no-store' } : { cache: 'no-store' };
      fetch(url, opts).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      }).then(function (data) {
        clearTimeout(timer);
        resolve(data);
      }, function (err) {
        clearTimeout(timer);
        reject(err);
      });
    });
  }

  function oshFetchCacheFile() {
    return fetch(OSH_CACHE_FILE, { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(function (data) {
      if (oshIngestCache(data)) {
        oshWriteLocalCache();
        oshRender();
      }
    });
  }

  function oshFetchFromApi(list) {
    var chain = Promise.resolve();
    list.forEach(function (item) {
      chain = chain.then(function () {
        if (!item.url) return null;
        return fetchJSON('api/oshwhub?url=' + encodeURIComponent(item.url), 6000).then(function (data) {
          if (!data || !data.ok || !data.project || typeof data.project !== 'object') return;
          var scraped = data.project;
          scraped.url = item.url;
          osh.cache[oshKey(item.url)] = scraped;
          oshWriteLocalCache();
          oshRender();
        }).catch(function () { /* 接口不可用（如纯 GitHub Pages）时忽略，回退手写数据或缓存文件 */ });
      });
    });
    return chain;
  }

  function oshLoad() {
    var missing = oshProjects().filter(oshNeedsEnrich);
    if (!missing.length) {
      osh.loading = false;
      oshRender();
      if (!osh.grid) return;
      return;
    }
    osh.loading = true;
    oshRender();
    oshFetchCacheFile().catch(function () { /* 没有缓存文件时继续尝试 API */ }).then(function () {
      return oshFetchFromApi(oshProjects().filter(oshNeedsEnrich));
    }).then(function () {
      osh.loading = false;
      oshRender();
    }, function () {
      osh.loading = false;
      oshRender();
    });
  }

  function projectCardHTML(project, index) {
    var url = project.url || '#';
    var tags = (project.tags || []).slice(0, 4).map(function (tag) {
      return '<span class="project-tag">' + escHTML(tag) + '</span>';
    }).join('');
    var bits = [];
    if (project.license) bits.push('<span>' + escHTML(project.license) + '</span>');
    if (project.updated) bits.push('<span>更新 ' + escHTML(project.updated) + '</span>');
    if (project.views) bits.push('<span>' + escHTML(project.views) + ' 浏览</span>');
    var author = '@' + String(project.author || 'hnant').replace(/^@+/, '');

    return '<article class="project-card">' +
      '<a class="project-cover" href="' + escHTML(url) + '" target="_blank" rel="noopener">' +
        '<span class="project-cover-top"><span class="project-num">' + String(index + 1).padStart(2, '0') + '</span><span class="project-platform">OSHWHUB / 开源工程</span></span>' +
        '<span class="project-cover-title">' + escHTML(project.title || oshSlug(url)) + '</span>' +
        '<span class="project-tags">' + tags + '</span>' +
      '</a>' +
      '<div class="project-body">' +
        '<div class="project-meta">' + bits.join('') + '</div>' +
        '<p class="project-desc">' + escHTML(project.desc || '点击打开原工程查看详情。') + '</p>' +
        '<div class="project-foot"><span class="project-author">' + escHTML(author) + '</span><a class="project-link" href="' + escHTML(url) + '" target="_blank" rel="noopener">打开工程 <span>↗</span></a></div>' +
      '</div>' +
    '</article>';
  }

  function initOpenSource() {
    var track = $('#oshTrack');
    var grid = $('#projectGrid');
    if (!track && !grid) return;

    osh.entries = (typeof OSH_PROJECTS !== 'undefined' && Array.isArray(OSH_PROJECTS)) ? OSH_PROJECTS.slice() : [];
    oshReadLocalCache();

    if (track) {
      osh.track = track;
      osh.trackCtl = setupTrack(track, $('#oshPrev'), $('#oshNext'), { cardSelector: '.project-card' });
    }
    if (grid) osh.grid = grid;

    oshRender();
    oshLoad();
  }

  initNav();
  initThemePanel();
  initToolbox();
  initNotes();
  initOpenSource();
})();
