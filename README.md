# EENOTES · 电子工程工作台

纯静态个人主页：网页串口助手、开源硬件项目、调试笔记，以及移植到本站风格的工具页转换器。  
没有后端、没有数据库、没有构建步骤，直接放到 GitHub Pages / Cloudflare Pages 即可访问。

---

## 目录结构

```text
mywebsite-main/
├── index.html              首页（工具箱 / 我的开源 / 调试笔记）
├── open-source.html        我的开源完整列表
├── serial.html             网页串口助手（独立工具页）
├── Gerber-to-3D.html       Gerber to 3D 工具页
├── tool-converter.html     网页源码转换器：把外部工具页转成 EENOTES 风格
├── assets/
│   ├── config.js           全站文案统一配置（品牌名、副标题、页脚说明、年份）
│   ├── data.js             首页【实用工具】与【调试笔记】数据
│   ├── projects.js         【我的开源】项目数据
│   ├── links.js            页脚【找到我】【友情链接】数据
│   ├── app.js              首页交互、卡片渲染、笔记弹窗、主题面板
│   ├── theme.js            深 / 浅色与主题色切换
│   ├── style.css           全站共享样式
│   └── pcb-bg.svg          PCB 电路板风格背景
└── README.md
```

> 所有页面共用的脚本顺序：`theme.js` → `config.js` → 页面数据脚本 → `app.js` → `links.js`。新增页面时保持这个顺序即可。

---

## 一、修改全站品牌 / 页脚文字（统一入口）

打开 `assets/config.js`：

```js
window.SITE_CONFIG = {
  brand: 'EENOTES',            // 品牌名（顶部 Logo、页脚、页面标题后缀）
  tagline: '电子工程工作台',   // 顶部副标题、首页主标题前缀
  footerNote: '纯静态 / 无追踪', // 页脚说明
  year: '2026'                 // 版权年份
};
```

修改后会自动同步所有带以下标记的节点：

| 标记 | 作用 |
| --- | --- |
| `data-site-brand` | 顶部 Logo 的品牌名 |
| `data-site-tagline` | 顶部 Logo 下方的副标题 |
| `data-site-title` | 页脚「品牌 · 副标题」整行 |
| `data-site-note` | 页脚说明 |
| `data-site-year` | 页脚年份（自动补 `© `） |
| `data-site-home` | 首页链接的 `aria-label` |
| `<html data-page-title="xxx">` | 自动生成 `xxx · 品牌名` 作为浏览器标题；不填则用「品牌 · 副标题」 |

新增页面时，按现有页面写法给对应节点加上这些 `data-*` 属性，并在 `<head>` 引入：

```html
<script src="assets/theme.js"></script>
<script src="assets/config.js"></script>
<link rel="stylesheet" href="assets/style.css">
```

---

## 二、新增【实用工具】

数据在 `assets/data.js` 的 `TOOLS` 数组里，复制一条改字段即可：

```js
const TOOLS = [
  {
    id: 'serial',                 // 唯一标识，用于筛选与卡片 key
    title: '网页串口助手',         // 卡片标题
    desc: '一句话介绍工具用途。',   // 卡片简介
    cat: '串口调试',              // 分类；首页筛选按钮按它自动生成
    icon: 'terminal',             // 图标：支持 terminal / chip，其它值回退 chip
    href: 'serial.html',          // 点击后跳转的地址
    target: '_blank'              // 可选：设为 _blank 时在新标签页打开
  }
];
```

步骤：

1. 把新的工具页面放到项目根目录，例如 `my-tool.html`。
2. 想省事，先用 `tool-converter.html` 把外部页面转成统一风格（见第六节）。
3. 在 `TOOLS` 中增加一条记录，`href` 写对应文件名。
4. 只有 1 个工具时首页不显示分类筛选；工具超过 1 个后分类筛选自动出现。

> 注意：`target: '_blank'` 只作用于工具卡片上的链接。如果要在当前页打开，删掉这一行即可。

---

## 三、新增【我的开源】

数据在 `assets/projects.js` 的 `OSH_PROJECTS` 数组里，复制一条改字段即可：

```js
const OSH_PROJECTS = [
  {
    url: 'https://oshwhub.com/你的账号/工程地址', // 必填，点击卡片跳转
    title: '项目标题',
    desc: '一句话介绍这个项目。',
    tags: ['STM32', '电源'],       // 标签数组，页面最多显示前 4 个
    license: 'MIT',               // 开源协议
    updated: '2026-12-31',        // 更新日期 YYYY-MM-DD
    views: '886',                 // 浏览量（纯展示文本）
    author: '@你的昵称'            // 可选，不填默认 @hnant
  }
];
```

- 首页【我的开源】横向滑动展示全部项目；`open-source.html` 展示完整列表和统计（项目数、标签数、协议数）。
- 项目完全由本地 `projects.js` 驱动，不依赖任何爬虫或在线接口，GitHub Pages / Cloudflare Pages 都能正常显示。
- 首页横向轨道展示全部项目（可左右滑动），「在『我的开源』查看全部」进入 `open-source.html` 查看完整列表与统计。

---

## 四、新增【调试笔记】

数据同样在 `assets/data.js` 的 `NOTES` 数组里：

```js
const NOTES = [
  {
    tag: '电源',              // 左上角分类标签
    minutes: 3,               // 预计阅读时间（分钟）
    title: '笔记标题',
    excerpt: '卡片上的摘要，一两句话。',
    body: `
      <p>正文支持任意 HTML 片段：段落、列表、<strong>加粗</strong>等。</p>
      <ul>
        <li>要点一</li>
        <li>要点二</li>
      </ul>
    `
  }
];
```

- 首页默认展示前 6 篇，超过 6 篇自动出现「查看更多 / 收起」按钮。
- 点击卡片弹出全文阅读层。
- `body` 用反引号模板字符串，内部可以放心写多行 HTML。

---

## 五、修改【找到我】【友情链接】

数据在 `assets/links.js` 的 `SITE_LINKS` 数组里：

```js
const SITE_LINKS = [
  {
    title: '找到我',
    items: [
      { label: 'GitHub', href: 'https://github.com/你的用户名', icon: 'github' },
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
```

每条链接可用字段：

| 字段 | 说明 |
| --- | --- |
| `label` | 展示文字（必填） |
| `href` | 跳转地址（必填，新标签页打开） |
| `icon` | 指定内置平台图标：`github` / `bilibili` / `qq` / `oshwhub` / `link` |
| `logo` | 自定义 LOGO 图片地址，优先级最高 |
| 不写 `icon` 也不写 `logo` | 自动读取目标网站的 `https://站点域名/favicon.ico`，失败自动回退默认图标 |

**增加友情链接最简单写法**（自动抓 favicon）：

```js
{ label: '友站名称', href: 'https://example.com' }
```

如果目标站点 favicon 取不到或想固定用某张图：

```js
{ label: '友站名称', href: 'https://example.com', logo: 'assets/friend-logo.png' }
```

不想显示图标（强制只显示文字）：加 `logo: false`。

> 新增分组只需在 `SITE_LINKS` 里加一个 `{ title: '分组名', items: [...] }`，页脚会自动多一组。

---

## 六、把外部网页转换成项目风格（tool-converter）

打开 `tool-converter.html`：

1. 粘贴任意单页工具的完整 HTML（或 `<body>` 内容 + 内联 CSS / JS）。
2. 填写工具标题、简介、分类。
3. 勾选「全屏铺满（保持原页面宽度与比例）」等选项。
4. 点击「生成适配页面」，右侧预览，确认后「复制源码」或「下载 HTML」。
5. 把下载的文件放到项目根目录，再到 `assets/data.js` 的 `TOOLS` 中增加对应卡片即可。

转换器会自动做这些事：

- 套用站点顶栏、页脚、配色变量、深浅主题；
- 过滤原页面自带的 `header / nav / footer` 和旧脚本引用；
- 给工具内容加上隔离作用域，减少样式互相污染；
- 输出页面自动引入 `theme.js`、`config.js`、`style.css`、`links.js`，页脚自动带统一品牌文案。

---

## 七、主题、配色与背景

- 深 / 浅色和 6 套主题色由 `assets/theme.js` 控制，用户选择保存在 `localStorage`（`eenotes.theme` / `eenotes.accent`）。
- 所有颜色变量在 `assets/style.css` 顶部统一声明。改主色优先改 `theme.js` 的 `presets`，不要在各页面写死颜色。
- 背景 `assets/pcb-bg.jpg` 是一张真实 PCB 电路板微距摄影（Pexels 免费图库，作者 Miguel Á. Padriñán，[原图地址](https://www.pexels.com/photo/pcb-board-in-black-and-white-3520683/)，Pexels License 可免费使用）。
- `style.css` 的 `body::after` 引用该图并做主题化处理：深色主题用 `sepia + hue-rotate` 调成青色调，`opacity: .28`；浅色主题反相成淡灰蓝图纸效果，`opacity: .09`。想换背景直接替换 `assets/pcb-bg.jpg` 并调整这两处 `opacity` / `filter` 即可。
- 顶部导航、卡片、按钮、页脚、弹窗都使用共享样式类，子页面保持同一套结构即可自动统一。

---

## 八、本地预览与部署

本地直接双击 `index.html` 可以打开，但部分浏览器会限制本地 `fetch` / 某些页面脚本，建议起一个静态服务器：

```powershell
# 在 mywebsite-main 目录下执行任一命令
python -m http.server 8080
# 或
npx serve .
```

浏览器访问 `http://localhost:8080`。

部署到 GitHub Pages / Cloudflare Pages 时，只需要上传项目根目录这些静态文件（不需要 `functions`、不需要构建命令）。  
**每次更新上传后，如果页面没变化，按 `Ctrl + F5` 强制刷新缓存，或开无痕窗口确认。**

---

## 九、常见维护提醒

- 改完 `data.js` / `projects.js` / `links.js` 后刷新首页，确认控制台没有报错。
- 工具卡片在新标签页打开：在对应 `TOOLS` 项写 `target: '_blank'`；子页面顶部 Logo 回首页不写 `target`，保持当前页跳转。
- 不要把真实密钥、私密链接写进纯静态仓库；所有内容对访问者可见。
- 新增页面记得检查 `<title>`、`meta description`、`data-page-title` 与页脚 `data-site-*` 标记。
