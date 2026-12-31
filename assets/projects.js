/* 我的开源项目数据：支持两种写法（字段说明见 README.md 第三节）
   1）完整手写：{ url, title, desc, tags, license, updated, views }
   2）只写链接自动抓取：{ url: 'https://oshwhub.com/你的账号/工程地址' }
      - 页面读取 scripts/fetch-projects.js 生成的 assets/projects-cache.json
      - Cloudflare Pages 部署时还会请求 /api/oshwhub 实时补全
*/

const OSH_PROJECTS = [
  {
    url: 'https://oshwhub.com/hnant/a-desktop-temperature-and-humidity-detector-based-on-stm32',
    title: '基于 STM32 的桌面温湿度检测仪',
    desc: 'STM32G030 + 温湿度传感器 + LCD / 数码管，桌面环境监测小项目，第九届立创电赛作品。',
    tags: ['32 位单片机', '立创电赛', 'STM32'],
    license: 'LGPL 3.0',
    updated: '2024-08-19',
    views: '886'
  },
  {
    url: 'https://oshwhub.com/hnant/project_ztrvorab',
    title: '基于 CH570Q 的无线串口工具',
    desc: '沁恒 CH570Q 无线串口，包含发送端与接收端，复刻成本约 5 元，第十一届立创电赛作品。',
    tags: ['串口工具', '立创大赛', 'DIY 设计'],
    license: 'CC BY-NC 4.0',
    updated: '2026-10-15',
    views: '240'
  },
  {
    url: 'https://oshwhub.com/hnant/digital-simple-oscilloscope-based-on-gd32e203',
    title: '基于 GD32E230 的数字简易示波器',
    desc: '从原理图、Layout 到代码的入门级数字示波器，适合 0 基础同学跟着训练营做一遍。',
    tags: ['32 位单片机', '训练营', 'GD32'],
    license: 'GPL 3.0',
    updated: '2024-04-03',
    views: '370'
  }
];