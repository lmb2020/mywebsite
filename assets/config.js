/* 全站文案统一配置：修改这里即可同步所有页面的品牌、标题、页脚说明与年份 */
window.SITE_CONFIG = {
  brand: 'EENOTES',
  tagline: '电子工程工作台',
  footerNote: '纯静态 / 无追踪',
  year: '2026'
};

(function () {
  'use strict';
  var cfg = window.SITE_CONFIG;

  function setText(selector, text) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = text;
    });
  }

  function render() {
    var fullTitle = cfg.brand + ' · ' + cfg.tagline;

    setText('[data-site-title]', fullTitle);
    setText('[data-site-brand]', cfg.brand);
    setText('[data-site-tagline]', cfg.tagline);
    setText('[data-site-note]', cfg.footerNote);
    setText('[data-site-year]', '© ' + cfg.year);

    document.querySelectorAll('[data-site-home]').forEach(function (el) {
      el.setAttribute('aria-label', cfg.brand + ' 首页');
    });

    /* <html data-page-title="我的开源"> 会自动生成「我的开源 · EENOTES」；首页不填则使用完整标题 */
    var pageLabel = document.documentElement.getAttribute('data-page-title');
    document.title = pageLabel ? pageLabel + ' · ' + cfg.brand : fullTitle;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
