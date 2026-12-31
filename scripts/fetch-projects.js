/* 抓取 assets/projects.js 里所有 oshwhub 工程链接，生成 assets/projects-cache.json。
   用法：node scripts/fetch-projects.js
   需要 Node.js 18+（内置 fetch），无需安装任何依赖。
   GitHub Actions 工作流会定时自动运行本脚本并提交缓存文件。 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const PROJECTS_FILE = path.join(ROOT, 'assets', 'projects.js');
const CACHE_FILE = path.join(ROOT, 'assets', 'projects-cache.json');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

function decodeEntities(value) {
  return String(value || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16)));
}

function stripTags(value) {
  return decodeEntities(String(value || '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function readMeta(html) {
  const result = {};
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const key = (tag.match(/(?:name|property)=["']([^"']+)["']/i) || [])[1];
    const content = (tag.match(/content=["']([^"']*)["']/i) || [])[1];
    if (key && content && !result[key.toLowerCase()]) result[key.toLowerCase()] = decodeEntities(content);
  }
  return result;
}

function uniqueTags(html) {
  const tags = [];
  const re = /<a\b[^>]*href=["'][^"']*\/explore\?tag=[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = re.exec(html)) && tags.length < 8) {
    const text = stripTags(match[1]);
    if (text && text.length <= 16 && !tags.includes(text) && text !== '开源广场') tags.push(text);
  }
  return tags;
}

function readLicense(plain) {
  const index = plain.indexOf('开源协议');
  if (index < 0) return '';
  const slice = plain.slice(index, index + 260);
  const match = slice.match(/(LGPL\s*[0-9.]+|GPL\s*[0-9.]+|Apache(?:\s*License)?\s*[0-9.]*|MIT|CC\s*BY(?:-NC|-SA|-ND)?\s*[0-9.]*|BSD(?:\s*[0-9]-Clause)?)/i);
  return match ? match[1].replace(/\s+/g, ' ').trim() : '';
}

function readCover(html) {
  const match = html.match(/https:\/\/image\.lceda\.cn\/pullimage\/[^"'\\\s)]+/i);
  return match ? match[0].replace(/\\\//g, '/') : '';
}

function parseProject(url, html) {
  const meta = readMeta(html);
  const plain = stripTags(html);
  const rawTitle = meta['jlc:title'] || meta['og:title'] || (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '';
  const title = stripTags(rawTitle)
    .replace(/^工程详情\s*[-–—]\s*/, '')
    .replace(/\s*[-–—]\s*立创开源硬件平台\s*$/, '')
    .trim();
  const updatedMatch = plain.match(/更新时间[：:]\s*([0-9]{4}-[0-9]{2}-[0-9]{2})/);
  const viewsMatch = html.match(/\\?"views\\?"\s*:\s*(\d+)/);
  const parsedPath = new URL(url).pathname.split('/').filter(Boolean);

  return {
    url,
    title: title || '嘉立创开源项目',
    desc: stripTags(meta.description || meta['og:description'] || ''),
    tags: uniqueTags(html),
    license: readLicense(plain),
    updated: updatedMatch ? updatedMatch[1] : '',
    views: viewsMatch ? viewsMatch[1] : '',
    author: parsedPath[0] || '',
    cover: readCover(html),
    source: 'oshwhub'
  };
}

async function fetchHtml(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml', 'Accept-Language': 'zh-CN,zh;q=0.9' },
      signal: ctrl.signal
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function readProjectUrls() {
  const source = fs.readFileSync(PROJECTS_FILE, 'utf8');
  const sandbox = {};
  vm.runInNewContext(source + '\n;globalThis.__OSH_PROJECTS__ = OSH_PROJECTS;', sandbox, { timeout: 2000 });
  const list = Array.isArray(sandbox.__OSH_PROJECTS__) ? sandbox.__OSH_PROJECTS__ : [];
  const urls = [];
  for (const item of list) {
    const url = item && typeof item.url === 'string' ? item.url.trim() : '';
    if (/^https?:\/\/(?:www\.)?oshwhub\.com\//i.test(url) && !urls.includes(url)) urls.push(url);
  }
  for (const arg of process.argv.slice(2)) {
    if (/^https?:\/\/(?:www\.)?oshwhub\.com\//i.test(arg) && !urls.includes(arg)) urls.push(arg);
  }
  return urls;
}

function readCache() {
  try {
    const data = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    if (data && typeof data.projects === 'object' && data.projects) return data;
  } catch (err) { /* 首次运行没有缓存文件 */ }
  return { updatedAt: '', projects: {} };
}

async function main() {
  const urls = readProjectUrls();
  if (!urls.length) {
    console.log('assets/projects.js 中没有找到 oshwhub 工程链接。');
    return;
  }

  const cache = readCache();
  let ok = 0;
  let failed = 0;

  for (const url of urls) {
    try {
      const html = await fetchHtml(url);
      cache.projects[url] = parseProject(url, html);
      ok++;
      console.log('OK  ' + (cache.projects[url].title || url));
    } catch (err) {
      failed++;
      console.warn('FAIL ' + url + ' -> ' + (err && err.message ? err.message : err));
      if (!cache.projects[url]) {
        cache.projects[url] = { url, title: '嘉立创开源项目', desc: '', tags: [], license: '', updated: '', source: 'oshwhub' };
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 350));
  }

  cache.updatedAt = new Date().toISOString();
  fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2) + '\n', 'utf8');
  console.log('完成：成功 ' + ok + ' 个，失败 ' + failed + ' 个，已写入 assets/projects-cache.json');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
