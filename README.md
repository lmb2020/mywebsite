# EENOTES · 电子工程工作台

纯静态个人主页：网页串口助手、开源硬件项目、调试笔记，以及移植到本站风格的工具页转换器。  
没有后端、没有数据库、没有构建步骤，直接放到 GitHub Pages / Cloudflare Pages 即可访问。

---

## 目录结构

```text
mywebsite-main/
├── index.html                    首页（工具箱 / 我的开源 / 调试笔记）
├── open-source.html              我的开源完整列表
├── serial.html                   网页串口助手（独立工具页）
├── Gerber-to-3D.html             Gerber to 3D 工具页
├── tool-converter.html           网页源码转换器：把外部工具页转成 EENOTES 风格
├── assets/
│   ├── config.js                 全站文案统一配置（品牌名、副标题、页脚说明、年份）
│   ├── data.js                   首页【实用工具】与【调试笔记】数据
│   ├── projects.js               【我的开源】项目数据（手动填写 / 只写链接）
│   ├── projects-cache.json       开源项目自动抓取缓存（由脚本生成，可提交到仓库）
│   ├── links.js                  页脚【找到我】【友情链接】数据
│   ├── app.js                    首页交互、卡片渲染、笔记弹窗、开源混合加载、图标
│   ├── theme.js                  深 / 浅色与主题色切换
│   ├── style.css                 全站共享样式
│   └── pcb-bg.jpg                真实 PCB 电路板摄影背景
├── functions/api/oshwhub.js      Cloudflare Pages Function：实时抓取单个工程信息
├── scripts/fetch-projects.js     Node 脚本：批量抓取 projects.js 里的链接生成缓存
├── .github/workflows/
│   └── update-projects-cache.yml GitHub Actions：定时运行上面的抓取脚本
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
    id: 'serial',                 // 工具唯一标识（不参与页面跳转，详见下方说明）
    title: '网页串口助手',         // 卡片标题
    desc: '一句话介绍工具用途。',   // 卡片简介
    cat: '串口调试',              // 分类；首页筛选按钮按它自动生成
    icon: 'terminal',             // 图标：见下方「工具图标列表」；未匹配任意名字时自动回退 chip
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

> `target: '_blank'` 只作用于工具卡片上的链接；不在当前页打开就删掉这一行。

### `id` 字段是干什么的？

`id` 是你给这个工具起的**稳定英文短名（slug）**，不是文件名，也不是图标名：

- 文件名/跳转地址看 `href`（如 `serial.html`），图标看 `icon`（如 `terminal`）。
- `id` 会渲染到卡片上的 `data-tool-id="serial"` 属性，方便以后做锚点定位、单独样式、统计或脚本查找。
- 目前页面渲染不强制依赖 `id`，但**建议每个工具都写且保持唯一**，用小写字母/数字/短横线（如 `serial`、`resistor-color`、`pcb-width`），后续扩展功能时不用再补。
- 如果暂时不想写也可以省略，但不要和别的工具重复。

### 工具图标列表

`assets/app.js` 的 `ICONS` 全部为内置 SVG，离线可用；未填写或写错会自动回退 `chip`。

| 图标 key | 适用场景 |
| --- | --- |
| `terminal` / `serial` / `uart` | 串口助手、命令行、终端类 |
| `chip` | 芯片、MCU、默认兜底图标 |
| `resistor` / `resistance` | 电阻、色环、阻值计算 |
| `capacitor` / `cap` | 电容、标码识别 |
| `diode` | 二极管、整流、钳位 |
| `inductor` | 电感、磁珠、滤波 |
| `transistor` / `bjt` | 三极管、开关管、MOS 驱动 |
| `opamp` / `amplifier` / `amp` | 运放、功放、模拟放大电路 |
| `logic` / `gate` / `digital` | 逻辑门、数字电路、组合逻辑 |
| `memory` / `flash` / `eeprom` | 存储芯片、Flash、EEPROM |
| `connector` / `header` / `gpio` / `pin` | 排针、端子、GPIO 引脚 |
| `sensor` | 传感器、采集模块 |
| `led` / `light` | LED、指示灯、照明 |
| `motor` / `driver` / `motorDriver` | 电机、驱动电路 |
| `wireless` / `wifi` / `rf` / `antenna` / `bluetooth` | 无线、射频、天线、蓝牙 |
| `temperature` / `temp` / `thermometer` | 温度、温湿度、热敏 |
| `fuse` / `protection` | 保险丝、过流/过压保护 |
| `usb` / `typeC` / `type_c` | USB、Type-C、接口供电 |
| `oscilloscope` / `scope` | 示波器、波形测量 |
| `waveform` / `signal` | 信号发生器、PWM、频率 |
| `multimeter` / `meter` | 万用表、电压/电流/通断测量 |
| `calculator` / `calc` / `unit` / `formula` | 计算器、单位换算、公式工具 |
| `converter` / `convert` | 格式转换、编码转换、进制转换 |
| `pcb` / `trace` | PCB 走线、线宽、铜厚、封装设计 |
| `power` / `voltage` / `supply` / `regulator` / `buck` / `boost` / `ldo` | 电源、电压、功耗、稳压、负载计算 |
| `battery` / `charger` | 电池、充放电、续航估算 |
| `code` | 代码生成、脚本工具 |

新增图标：在 `assets/app.js` 的 `ICONS` 对象里添加一条 24×24 SVG，再在下方别名区按需补充别名即可。

---

## 三、新增【我的开源】

数据在 `assets/projects.js` 的 `OSH_PROJECTS` 数组里。支持**手动填写**和**只写链接自动抓取**两种方式，可混用：

### 方式一：手动填写（最稳定，字段优先）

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

### 方式二：只写链接（自动抓取）

```js
const OSH_PROJECTS = [
  {
    url: 'https://oshwhub.com/hnant/your-project'
  }
];
```

页面会按以下顺序补全缺失的标题/简介/标签/协议等字段：

1. 先用你在 `projects.js` 里手写的字段（手动字段永远优先，可只覆盖部分字段）。
2. 读取 `assets/projects-cache.json`（`scripts/fetch-projects.js` 生成，可提交到仓库）。
3. 再请求 `/api/oshwhub?url=...`（仅 Cloudflare Pages 的 Functions 生效，失败会静默跳过）。
4. 抓到的结果同时缓存到浏览器 `localStorage`，下次直接显示。

**如何更新缓存：**

- 本地运行（Node.js 18+，无需安装依赖）：
  ```powershell
  node scripts/fetch-projects.js
  ```
  会重新生成 `assets/projects-cache.json`。
- 已上传 GitHub：仓库里的 `.github/workflows/update-projects-cache.yml` 会每周一自动运行，也会在 `assets/projects.js` 或脚本变更时自动运行；也可以在仓库的 **Actions → Update open-source cache → Run workflow** 手动触发。首次使用需在 **Settings → Actions → General → Workflow permissions** 勾选 **Read and write permissions**，否则 Action 无法提交缓存。
- 部署在 Cloudflare Pages：即使缓存还没更新，页面也会尝试通过 `functions/api/oshwhub.js` 实时抓取。
- 注意：嘉立创个人主页的项目列表是 JS 动态加载的，脚本不会自动发现主页里的全部项目；请在 `assets/projects.js` 中列出要展示的工程链接（最少只写 `url`）。

其他说明：

- 首页【我的开源】横向滑动展示；「查看更多」进入 `open-source.html` 查看完整列表和统计（项目数、标签数、协议数）。
- 不要把 `url` 写到 `oshwhub.com` 以外的域名，接口只允许嘉立创开源广场链接。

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

### GitHub Pages

- 只需要上传项目根目录这些静态文件；`functions/` 不会在 GitHub Pages 上运行（`/api/oshwhub` 会 404，前端会静默跳过，不影响手写项目和缓存）。
- 开源项目自动抓取依赖 `assets/projects-cache.json`，由 GitHub Actions 定时运行脚本更新并提交；记得打开 Actions 写权限（见第三节）。
- 更新后若页面没变化，按 `Ctrl + F5` 强制刷新缓存，或开无痕窗口确认。

### Cloudflare Pages

- 上传整个项目根目录，构建命令留空即可。
- `functions/api/oshwhub.js` 会自动成为 Pages Function，可通过 `https://你的域名/api/oshwhub?url=...` 实时抓取。

---

## 九、如何用本地修改覆盖已上传的 GitHub 仓库

假设你的 GitHub 仓库里已经是旧版 EENOTES，本地最新版在 `mywebsite-main` 文件夹。

### 方法 A：网页端直接上传（文件少、最快）

1. 打开 GitHub 仓库主页，点 **Code → Upload files**（或用 **Add file → Upload files**）。
2. 先把本地 `mywebsite-main` 里面的内容全选（**进入 `mywebsite-main` 文件夹内再全选**，不要连外层文件夹一起拖），拖进 GitHub 上传区。
3. GitHub 会自动覆盖同名文件；提交说明填好后点 **Commit changes**。
4. 如果有删除/重命名的文件，网页端不会自动删除旧文件，需要在仓库里手动删除对应旧文件（例如旧的 `assets/pcb-bg.svg`）。

### 方法 B：GitHub Desktop（推荐，不想敲命令）

1. 安装并登录 GitHub Desktop，点 **File → Clone repository**，选择你的 EENOTES 仓库克隆到本地。
2. 打开克隆下来的文件夹，把 `mywebsite-main` **里面的内容**复制进去，选择「替换/覆盖同名文件」。
3. 回到 GitHub Desktop，左侧会列出所有变更；在左下角 Summary 填 `更新站点：图标扩展与开源缓存`，点 **Commit to main**。
4. 点右上角 **Push origin** 推送，GitHub Pages 稍等 1–2 分钟会自动重新发布。

### 方法 C：Git 命令行（最稳，适合作者长期维护）

在本地已有仓库目录里执行：

```powershell
# 如果还没克隆，先克隆
git clone https://github.com/你的用户名/仓库名.git

cd 仓库名

# 把 mywebsite-main 里的改动复制进当前仓库根目录（保留 assets / scripts / functions / .github 的目录结构）

git status                 # 确认变更文件
git add -A
git commit -m "更新站点：图标扩展与开源缓存"
git pull --rebase          # 同步远端，减少冲突
git push origin main       # 如果你的默认分支叫 master，改成 master
```

要点：

- 覆盖时保持目录结构一致，特别是隐藏目录 `.github/workflows/` 也要一起复制，否则 Actions 不会生效。
- 如果仓库默认分支不是 `main`，用 `git branch --show-current` 确认后替换 `main`。
- 推送完成后去 GitHub 仓库 **Actions** 看 `Update open-source cache` 是否成功；首次在 **Settings → Actions → General → Workflow permissions** 勾选 **Read and write permissions**。
- 刷新线上页面用 `Ctrl + F5`，确认拿到的是最新文件。

---

## 十、常见维护提醒

- 改完 `data.js` / `projects.js` / `links.js` 后刷新首页，确认控制台没有报错。
- 工具卡片在新标签页打开：在对应 `TOOLS` 项写 `target: '_blank'`；子页面顶部 Logo 回首页不写 `target`，保持当前页跳转。
- 不要把真实密钥、私密链接写进纯静态仓库；所有内容对访问者可见。
- 新增页面记得检查 `<title>`、`meta description`、`data-page-title` 与页脚 `data-site-*` 标记。
