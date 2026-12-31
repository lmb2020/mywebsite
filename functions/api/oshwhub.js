/* Cloudflare Pages Function：/api/oshwhub?url=...
   抓取单个嘉立创开源广场工程页的标题、简介、标签与开源协议。
   注意：GitHub Pages 不运行 Functions，纯 GitHub Pages 部署请使用 scripts/fetch-projects.js 生成缓存文件。 */

const ALLOWED_HOST = /(^|\.)oshwhub\.com$/i;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-store',
      ...extraHeaders
    }
  });
}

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
    if (key && content && !result[key.toLowerCase()]) {
      result[key.toLowerCase()] = decodeEntities(content);
    }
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

export async function onRequestGet(context) {
  const requestUrl = new URL(context.request.url);
  const target = requestUrl.searchParams.get('url');
  if (!target) return json({ ok: false, error: '缺少 url 参数' }, 400);

  let parsed;
  try {
    parsed = new URL(target);
  } catch (error) {
    return json({ ok: false, error: 'URL 格式不正确' }, 400);
  }
  if (!ALLOWED_HOST.test(parsed.hostname)) {
    return json({ ok: false, error: '只支持 oshwhub.com 的工程链接' }, 400);
  }

  try {
    const response = await fetch(parsed.toString(), {
      headers: {
        'User-Agent': UA,
        'Accept': 'text/html,application/xhtml+xml',
        'Accept-Language': 'zh-CN,zh;q=0.9'
      },
      cf: { cacheTtl: 1800, cacheEverything: true }
    });
    if (!response.ok) return json({ ok: false, error: '源站返回 ' + response.status }, 502);

    const html = await response.text();
    const meta = readMeta(html);
    const plain = stripTags(html);
    const rawTitle = meta['jlc:title'] || meta['og:title'] || (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '';
    const title = stripTags(rawTitle)
      .replace(/^工程详情\s*[-–—]\s*/, '')
      .replace(/\s*[-–—]\s*立创开源硬件平台\s*$/, '')
      .trim();

    const description = stripTags(meta.description || meta['og:description'] || '');
    const tags = uniqueTags(html);
    const license = readLicense(plain);
    const updatedMatch = plain.match(/更新时间[：:]\s*([0-9]{4}-[0-9]{2}-[0-9]{2})/);
    const viewsMatch = html.match(/\\?"views\\?"\s*:\s*(\d+)/);
    const parsedPath = parsed.pathname.split('/').filter(Boolean);

    const project = {
      url: parsed.toString(),
      title: title || '嘉立创开源项目',
      desc: description,
      tags,
      license,
      updated: updatedMatch ? updatedMatch[1] : '',
      views: viewsMatch ? viewsMatch[1] : '',
      author: parsedPath[0] || '',
      cover: readCover(html),
      source: 'oshwhub'
    };

    return json({ ok: true, project }, 200, { 'Cache-Control': 'public, max-age=1800' });
  } catch (error) {
    return json({ ok: false, error: '抓取失败：' + (error && error.message ? error.message : '网络错误') }, 502);
  }
}
