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

  var ICONS = {
    terminal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="13" rx="2.5"/><path d="M7 20.5h10M12 17.5v3M7 9l2.2 2.2L7 13.4M12 13.4h4"/></svg>',
    chip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="6" y="6" width="12" height="12" rx="3"/><rect x="10" y="10" width="4" height="4" rx="1"/><path d="M9 6V3M12 6V3M15 6V3M9 21v-3M12 21v-3M15 21v-3M6 9H3M6 12H3M6 15H3M21 9h-3M21 12h-3M21 15h-3"/></svg>'
  };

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
    var attrs = ' href="' + escHTML(tool.href) + '" data-cat="' + escHTML(tool.cat) + '"';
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
  function projectCardHTML(project, index) {
    var url = project.url || '#';
    var tags = (project.tags || []).slice(0, 4).map(function (tag) {
      return '<span class="project-tag">' + escHTML(tag) + '</span>';
    }).join('');
    var bits = [];
    if (project.license) bits.push('<span>' + escHTML(project.license) + '</span>');
    if (project.updated) bits.push('<span>更新 ' + escHTML(project.updated) + '</span>');
    if (project.views) bits.push('<span>' + escHTML(project.views) + ' 浏览</span>');
    var author = '@' + (project.author || 'hnant');

    return '<article class="project-card">' +
      '<a class="project-cover" href="' + escHTML(url) + '" target="_blank" rel="noopener">' +
        '<span class="project-cover-top"><span class="project-num">' + String(index + 1).padStart(2, '0') + '</span><span class="project-platform">OSHWHUB / 开源工程</span></span>' +
        '<span class="project-cover-title">' + escHTML(project.title || '开源项目') + '</span>' +
        '<span class="project-tags">' + tags + '</span>' +
      '</a>' +
      '<div class="project-body">' +
        '<div class="project-meta">' + bits.join('') + '</div>' +
        '<p class="project-desc">' + escHTML(project.desc || '点开原工程查看详情。') + '</p>' +
        '<div class="project-foot"><span class="project-author">' + escHTML(author) + '</span><a class="project-link" href="' + escHTML(url) + '" target="_blank" rel="noopener">打开工程 <span>↗</span></a></div>' +
      '</div>' +
    '</article>';
  }

  function initOpenSourceHome() {
    var track = $('#oshTrack');
    if (!track || typeof OSH_PROJECTS === 'undefined') return;
    track.innerHTML = OSH_PROJECTS.map(projectCardHTML).join('');
    setupTrack(track, $('#oshPrev'), $('#oshNext'), { cardSelector: '.project-card' });
  }

  function initOpenSourcePage() {
    var grid = $('#projectGrid');
    if (!grid || typeof OSH_PROJECTS === 'undefined') return;

    var projects = OSH_PROJECTS.slice();
    grid.innerHTML = projects.map(projectCardHTML).join('');

    var tags = {};
    var licenses = {};
    projects.forEach(function (project) {
      (project.tags || []).forEach(function (tag) { tags[tag] = true; });
      if (project.license) licenses[project.license] = true;
    });

    var total = $('#oshTotal'); if (total) total.textContent = String(projects.length);
    var tagEl = $('#oshTags'); if (tagEl) tagEl.textContent = String(Object.keys(tags).length);
    var licenseEl = $('#oshLicense'); if (licenseEl) licenseEl.textContent = String(Object.keys(licenses).length);
    var status = $('#oshStatus'); if (status) status.textContent = '已加载 ' + projects.length + ' 个开源工程';
    var dot = $('#oshDot'); if (dot) { dot.classList.add('on'); dot.classList.remove('warn'); }
  }

  initNav();
  initThemePanel();
  initToolbox();
  initNotes();
  initOpenSourceHome();
  initOpenSourcePage();
})();
