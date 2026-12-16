/* =========================================================
   EENOTES · 内容数据
   想新增工具 / 笔记，只需要在这里复制一条记录：
   - 工具：在 TOOLS 里加一项，并新建对应的 html 页面
   - 笔记：在 NOTES 里加一项，自动出现在首页
   ========================================================= */

const TOOLS = [
  {
    id: 'serial',
    title: '网页串口助手',
    desc: 'Web Serial 收发终端：文本 / HEX 双模式、时间戳、自动滚动，选好端口就能对话。',
    cat: '串口调试',
    icon: 'terminal',
    href: 'serial.html',
    target: '_blank'
  },
  {
    id: 'convert',
    title: '单位换算',
    desc: 'dBm ↔ mW、dB ↔ 电压倍数、pF / nF / µF，输入任意一侧，另一侧立即更新。',
    cat: '单位换算',
    icon: 'swap',
    href: 'convert.html',
    target: '_blank'
  },
  {
    id: 'resistor',
    title: '色环电阻计算器',
    desc: '四环 / 五环按颜色读值，误差范围与电阻图形同步更新，不必再背色码表。',
    cat: '计算工具',
    icon: 'resistor',
    href: 'resistor.html',
    target: '_blank'
  },
  {
    id: 'divider',
    title: '分压 & LED 限流',
    desc: '电阻分压一次算清输出电压、电流与功耗；LED 串阻给出 E24 建议值和实际电流。',
    cat: '计算工具',
    icon: 'divider',
    href: 'divider.html',
    target: '_blank'
  },
   {
    id: 'logo',
    title: 'LOGO 生成',
    desc: '输入呼号或字母，挑一个电路图标和配色，实时生成 640 × 640 的 PNG 徽标。',
    cat: '其他工具',
    icon: 'logo',
    href: 'logo.html',
    target: '_blank'
  },
  {
    id: 'ohms',
    title: '欧姆定律 & 功率',
    desc: '电压、电流、电阻、功率互算，三种已知条件组合，输入完直接出结果。',
    cat: '计算工具',
    icon: 'formula',
    href: 'ohms-law.html',
    target: '_blank'
  },
  {
    id: 'pcb-trace',
    title: 'PCB 铜厚 / 线宽 / 电流',
    desc: '按 IPC-2221 由电流、铜厚和允许温升反推最小走线宽度，并估算电阻、压降与功耗。',
    cat: '计算工具',
    icon: 'pcb',
    href: 'pcb-trace.html',
    target: '_blank'
  },
   {
    id: 'serial',
    title: '网页串口助手',
    desc: 'Web Serial 收发终端：文本 / HEX 双模式、时间戳、自动滚动，选好端口就能对话。',
    cat: '串口调试',
    icon: 'terminal',
    href: 'serial.html',
    target: '_blank'
  },
  {
    id: 'logo',
    title: 'LOGO 生成',
    desc: '输入呼号或字母，挑一个电路图标和配色，实时生成 640 × 640 的 PNG 徽标。',
    cat: '其他工具',
    icon: 'logo',
    href: 'logo.html',
    target: '_blank'
  },
  {
    id: 'hex',
    title: 'HEX / ASCII 转换',
    desc: '文本与 HEX 字节双向转换，UTF-8 中文不乱码，字节数统计与一键复制。',
    cat: '其他工具',
    icon: 'code',
    href: 'hex.html',
    target: '_blank'
  },
   {
    id: 'logo',
    title: 'LOGO 生成',
    desc: '输入呼号或字母，挑一个电路图标和配色，实时生成 640 × 640 的 PNG 徽标。',
    cat: '其他工具',
    icon: 'logo',
    href: 'logo.html',
    target: '_blank'
  }
];

const NOTES = [
  {
    tag: '电源',
    minutes: 3,
    title: '去耦电容：近，比多更重要',
    excerpt: '0.1 µF 的作用是给高频瞬态电流一条最短回路。走线电感会让它在高频段"失效"，位置比数量更关键。',
    body: `
      <p>0.1 µF 的作用是给高频瞬态电流一条最短回路。电容到芯片电源引脚之间的走线（约 1 nH/mm）会与电容串联，走线越长，高频阻抗越高，去耦就越"名义化"。</p>
      <ul>
        <li><strong>位置：</strong>0.1 µF 放在引脚 2 mm 内，地端过孔直接落到地平面。</li>
        <li><strong>分工：</strong>10 µF 管中频段，可以稍远；同一电源轨的每个引脚各配一颗，不要一颗电容"喂"四个引脚。</li>
        <li><strong>选型：</strong>X7R 比 Y5V 的直流偏压特性稳定；0402 比 0603 的 ESL 更低。</li>
      </ul>
      <p>真要压噪声，先改布局，再换电容。封装和位置带来的改善，通常比把 0.1 µF 换成更贵的型号更明显。</p>
    `
  },
  {
    tag: '接口',
    minutes: 4,
    title: 'I2C 上拉电阻：先用上升时间算',
    excerpt: '总线电容 100 pF、400 kHz，上拉能取多大？把上升时间公式代进去，比背"4.7 kΩ"可靠。',
    body: `
      <p>I2C 的上升沿是上拉电阻给总线电容充电的过程，近似为 <strong>t_r ≈ 0.8473 × R × C_bus</strong>。标准模式 100 kHz 要求 t_r ≤ 1000 ns，快速模式 400 kHz 要求 ≤ 300 ns。</p>
      <p><strong>例子：</strong>总线电容 100 pF、400 kHz，R ≤ 300 ns / (0.8473 × 100 pF) ≈ 3.5 kΩ，取 2.2–3.3 kΩ 比较稳妥。</p>
      <ul>
        <li>别忘了灌电流：I²C 规定低电平约 3 mA，上拉太小会拉不下来。</li>
        <li>上拉太大，上升沿变缓，时序余量被吃掉。</li>
        <li>长线、多主或电容超标时，用 I²C 缓冲器或主动上拉，而不是继续减小电阻。</li>
      </ul>
      <p>经验值可以用，但先算一遍，再决定要不要偏离。</p>
    `
  },
  {
    tag: '接口',
    minutes: 2,
    title: 'USB-C 受电端，两颗 5.1 kΩ 别省',
    excerpt: 'CC1、CC2 各一颗独立下拉，Source 才会稳定给 5 V；并联成一颗，插反方向就可能不供电。',
    body: `
      <p>Type-C 受电设备（sink）需要在 CC1、CC2 上各接一颗 5.1 kΩ ±1% 下拉电阻到 GND，Source 才会把它识别为标准 UFP 并输出 5 V。</p>
      <ul>
        <li>两颗必须独立，不能并联成一颗 2.55 kΩ。</li>
        <li>只接一颗，插反方向就可能不供电——这是最常见的"偶发不上电"。</li>
        <li>要做 PD 取电，CC 交给 PD 控制器管理，但电阻位置仍要留在 CC 上。</li>
      </ul>
      <p>原理图评审时，先看这两颗电阻有没有被"优化"掉。</p>
    `
  },
   {
    tag: '电源',
    minutes: 3,
    title: '去耦电容：近，比多更重要',
    excerpt: '0.1 µF 的作用是给高频瞬态电流一条最短回路。走线电感会让它在高频段"失效"，位置比数量更关键。',
    body: `
      <p>0.1 µF 的作用是给高频瞬态电流一条最短回路。电容到芯片电源引脚之间的走线（约 1 nH/mm）会与电容串联，走线越长，高频阻抗越高，去耦就越"名义化"。</p>
      <ul>
        <li><strong>位置：</strong>0.1 µF 放在引脚 2 mm 内，地端过孔直接落到地平面。</li>
        <li><strong>分工：</strong>10 µF 管中频段，可以稍远；同一电源轨的每个引脚各配一颗，不要一颗电容"喂"四个引脚。</li>
        <li><strong>选型：</strong>X7R 比 Y5V 的直流偏压特性稳定；0402 比 0603 的 ESL 更低。</li>
      </ul>
      <p>真要压噪声，先改布局，再换电容。封装和位置带来的改善，通常比把 0.1 µF 换成更贵的型号更明显。</p>
    `
  },
  {
    tag: 'PCB',
    minutes: 4,
    title: '差分对：等长之外，更要连续参考平面',
    excerpt: '等长解决时序，参考平面决定阻抗与回流。跨分割的差分对，等长得再准也会辐射。',
    body: `
      <p>等长解决的是时序偏差，参考平面决定的是阻抗与回流。参考平面被分割、开槽或跨分割时，回流被迫绕行，共模噪声和辐射都会上升。</p>
      <ul>
        <li>90 Ω 差分对先按 4–6 mil 线宽 / 间距做阻抗计算，再让板厂复核叠层。</li>
        <li>换层时在旁边补地过孔，给回流一条就近的路。</li>
        <li>必须跨分割时，在跨点附近加缝合电容（0.1 µF + 小封装）。</li>
        <li>大多数接口把等长控制在 5 mil 内够用，先把参考平面做连续，再谈等长。</li>
      </ul>
      <p>差分对的"地"不是背景，而是信号的一部分。</p>
    `
  },
   {
    tag: '电源',
    minutes: 3,
    title: '去耦电容：近，比多更重要',
    excerpt: '0.1 µF 的作用是给高频瞬态电流一条最短回路。走线电感会让它在高频段"失效"，位置比数量更关键。',
    body: `
      <p>0.1 µF 的作用是给高频瞬态电流一条最短回路。电容到芯片电源引脚之间的走线（约 1 nH/mm）会与电容串联，走线越长，高频阻抗越高，去耦就越"名义化"。</p>
      <ul>
        <li><strong>位置：</strong>0.1 µF 放在引脚 2 mm 内，地端过孔直接落到地平面。</li>
        <li><strong>分工：</strong>10 µF 管中频段，可以稍远；同一电源轨的每个引脚各配一颗，不要一颗电容"喂"四个引脚。</li>
        <li><strong>选型：</strong>X7R 比 Y5V 的直流偏压特性稳定；0402 比 0603 的 ESL 更低。</li>
      </ul>
      <p>真要压噪声，先改布局，再换电容。封装和位置带来的改善，通常比把 0.1 µF 换成更贵的型号更明显。</p>
    `
  },
  {
    tag: '电源',
    minutes: 3,
    title: 'Buck 的输入热环路，越小越安静',
    excerpt: '输入电容—上管—下管—地，这个高 di/dt 环路面积决定了大半传导与辐射噪声。',
    body: `
      <p>Buck 的噪声主要来自输入电容—上管—下管—地形成的高 di/dt 环路（hot loop）。这个环路面积决定了很大一部分传导与辐射噪声。</p>
      <ul>
        <li>输入电容紧贴 VIN 与 PGND 引脚，环路面积越小越好，必要时用多个小封装并联。</li>
        <li>SW 节点铜皮只做到够载流，别让它变成天线。</li>
        <li>FB 从输出电容开尔文取样，远离 SW 和电感。</li>
        <li>功率地与信号地在 IC 的 PGND 单点汇合，别在平面里随便找地方连。</li>
      </ul>
      <p>电感下方可以铺地，但别让 SW 铜皮大面积延伸出去。</p>
    `
  },
   {
    tag: '电源',
    minutes: 3,
    title: '去耦电容：近，比多更重要',
    excerpt: '0.1 µF 的作用是给高频瞬态电流一条最短回路。走线电感会让它在高频段"失效"，位置比数量更关键。',
    body: `
      <p>0.1 µF 的作用是给高频瞬态电流一条最短回路。电容到芯片电源引脚之间的走线（约 1 nH/mm）会与电容串联，走线越长，高频阻抗越高，去耦就越"名义化"。</p>
      <ul>
        <li><strong>位置：</strong>0.1 µF 放在引脚 2 mm 内，地端过孔直接落到地平面。</li>
        <li><strong>分工：</strong>10 µF 管中频段，可以稍远；同一电源轨的每个引脚各配一颗，不要一颗电容"喂"四个引脚。</li>
        <li><strong>选型：</strong>X7R 比 Y5V 的直流偏压特性稳定；0402 比 0603 的 ESL 更低。</li>
      </ul>
      <p>真要压噪声，先改布局，再换电容。封装和位置带来的改善，通常比把 0.1 µF 换成更贵的型号更明显。</p>
    `
  },
  {
    tag: '调试',
    minutes: 3,
    title: '串口不通，先查这四件事',
    excerpt: '共地、交叉、电平、参数——把"有没有发"和"有没有收"分开，比反复换线快得多。',
    body: `
      <ul>
        <li><strong>共地：</strong>USB-TTL 的 GND 必须与目标板相连，只连 TX/RX 是最常见的错误。</li>
        <li><strong>交叉：</strong>TX 接 RX、RX 接 TX；很多"没反应"是画板时同名相连。</li>
        <li><strong>电平：</strong>3.3 V 器件直连 5 V TTL 可能不识高电平，5 V 器件接 3.3 V 可能判错；不确定就加电平转换。</li>
        <li><strong>参数：</strong>波特率、数据位、停止位、校验、流控要一致，CH340 与 CP2102 的默认流控行为并不相同。</li>
      </ul>
      <p>还不行就用示波器看 TX 有没有波形，把"有没有发"和"有没有收"分开排查。先定位问题在哪一侧，再换线、换板、换芯片。</p>
    `
  }
];
const onToolClick = (tool) => {
  if (tool.target === '_blank') {
    window.open(tool.href, '_blank');
  } else {
    location.assign(tool.href);
  }
};
