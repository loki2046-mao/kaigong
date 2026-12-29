// v8/chime.js
window.chime = /* @__PURE__ */ (() => {
  const voices = /* @__PURE__ */ new Set();
  const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
  let bus, band2, field2, ctx, out, noise, enabled = false;
  function stop2(src) {
    voices.delete(src);
    try {
      src.stop();
    } catch {
    }
    src.disconnect();
  }
  function enable2(on) {
    enabled = false;
    if (!on) {
      if (band2) band2.gain.value = field2.gain.value = 0;
      if (out) out.gain.value = 0;
      voices.forEach(stop2);
      return;
    }
    try {
      if (!ctx || ctx.state === "closed") {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        ctx = new Audio();
        out = ctx.createGain();
        out.connect(ctx.destination);
        band2 = ctx.createGain();
        field2 = ctx.createGain();
        band2.connect(ctx.destination);
        field2.connect(ctx.destination);
        bus = out;
        noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.7), ctx.sampleRate);
        const samples2 = noise.getChannelData(0);
        for (let i = 0; i < samples2.length; i++) samples2[i] = Math.random() * 2 - 1;
      }
      if (ctx.state !== "running") ctx.resume()?.catch(() => {
      });
      out.gain.value = 0.28;
      enabled = true;
    } catch {
    }
  }
  function voice(src, tail, at, attack, length, peak) {
    if (voices.size >= 24) stop2(voices.values().next().value);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(peak, at + attack);
    env.gain.exponentialRampToValueAtTime(1e-4, at + length);
    tail.connect(env);
    env.connect(bus);
    src.onended = () => {
      voices.delete(src);
      src.disconnect();
      tail.disconnect();
      env.disconnect();
    };
    src.start(at);
    voices.add(src);
    src.stop(at + length + 8e-3);
  }
  function tone(at, hz, end, length, peak, attack = 4e-3) {
    const src = ctx.createOscillator();
    src.frequency.setValueAtTime(hz, at);
    src.frequency.exponentialRampToValueAtTime(end, at + length * 0.35);
    voice(src, src, at, attack, length, peak);
  }
  function air(at, hz, end, length, peak, attack) {
    const src = ctx.createBufferSource(), band3 = ctx.createBiquadFilter();
    src.buffer = noise;
    band3.type = "bandpass";
    band3.Q.value = 1.3;
    band3.frequency.setValueAtTime(hz, at);
    band3.frequency.exponentialRampToValueAtTime(end, at + length * 0.75);
    src.connect(band3);
    voice(src, band3, at, attack, length, peak);
  }
  function string(at, degree, vol = 0.32, length = 0.73) {
    const f = 293.665 * 2 ** (scale[degree] / 12);
    tone(at, f * 1.008, f, length, vol);
    tone(at, f * 2.007, f * 2.002, length * 0.52, vol * 0.35);
    tone(at, f * 3.02, f * 3.01, length * 0.24, vol * 0.13);
  }
  function play2(name, n = 0) {
    if (!enabled || !ctx || ctx.state === "closed") return;
    const t = ctx.currentTime + 4e-3;
    switch (name) {
      case "draw":
        air(t, 430, 1380, 0.27, 0.14, 0.041);
        air(t, 1030, 2580, 0.41, 0.064, 0.18);
        tone(t, 112, 180, 0.45, 0.094, 0.073);
        tone(t + 0.043, 312, 475, 0.32, 0.044, 0.11);
        break;
      case "shot":
        tone(t + 0.024, 412, 107, 0.29, 0.15);
        air(t + 0.095, 1700, 290, 0.3, 0.32, 0.04);
        air(t, 4600, 1850, 0.055, 0.64, 2e-3);
        tone(t, 186, 72, 0.14, 0.36, 3e-3);
        tone(t + 0.012, 341, 216, 0.19, 0.31);
        tone(t + 0.016, 678, 440, 0.103, 0.14);
        air(t + 0.018, 2910, 680, 0.285, 0.49, 0.018);
        break;
      case "jar":
        for (const hz of [913, 1423, 2731, 3654]) tone(t, hz, hz * 0.94, 0.23, 0.115);
        air(t, 4100, 590, 0.32, 0.45, 2e-3);
        break;
      case "hit":
        tone(t, 246, 72, 0.135, 0.41);
        air(t, 740, 230, 0.14, 0.3, 2e-3);
        string(t, Math.min(8, Math.max(0, (n | 0) - 1)));
        air(t, 2300, 1110, 0.09, 0.13, 3e-3);
        break;
      case "focus":
        tone(t, 880, 1174.66, 0.105, 0.13);
        break;
      case "bloom":
        tone(t, 187, 65, 0.38, 0.48);
        air(t, 860, 2730, 0.57, 0.38, 0.017);
        [3, 5, 7, 9].forEach((d, i) => tone(
          t + 0.04 + i * 0.043,
          587.33 * 2 ** (scale[d] / 12),
          880,
          0.15,
          0.054
        ));
        break;
      case "miss":
        air(t, 640, 266, 0.19, 0.36, 7e-3);
        tone(t, 135, 84, 0.16, 0.18);
        break;
      case "steel":
        for (const hz of [780, 1580, 2605]) tone(t + 0.07, hz + 10, hz, 0.42, 0.13);
      case "forge":
        air(t, 220, 2150, 0.8, 0.19, 0.14);
        tone(t, 91, 146, 0.7, 0.13, 0.16);
        string(t + 0.06, name === "steel" ? 4 : 2, 0.16, 0.74);
        string(t + 0.31, name === "steel" ? 7 : 5, 0.14, 0.54);
        break;
      case "crash":
        tone(t, 142, 47, 0.47, 0.41);
        air(t, 2400, 380, 0.44, 0.44, 7e-3);
        [587.33, 880, 1175, 1760, 2422].forEach((hz, i) => tone(t + 2e-3 * i, hz + 17, hz, 1.12 - i * 0.11, 0.15 / (i + 1), 4e-3));
        [5, 7, 9].forEach((d, i) => string(t + 0.1 + i * 0.075, d, 0.15, 0.94));
        break;
      case "rockDraw":
        air(t, 140, 1060, 0.62, 0.2, 0.31);
        tone(t, 78, 117, 0.61, 0.11, 0.24);
        break;
      case "tideDraw":
        air(t, 410, 2360, 0.59, 0.17, 0.23);
        tone(t, 293, 440, 0.54, 0.044, 0.23);
        break;
      case "rockShot":
        tone(t, 147, 53, 0.35, 0.48 * n);
        air(t, 465, 115, 0.45, 0.59 * n, 0.018);
        tone(t + 0.034, 930, 580, 0.39, 0.09 * n);
        break;
      case "tideShot":
        air(t, 3500, 680, 0.55, 0.34 * n, 0.024);
        tone(t, 880, 394, 0.43, 0.1 * n, 0.035);
        tone(t + 0.04, 1175, 588, 0.47, 0.052 * n);
        break;
      case "rockGuard":
        tone(t, 156, 44, 0.58, 0.57);
        air(t, 960, 103, 0.54, 0.76, 0.011);
        for (const [i, hz] of [512, 770, 1301, 2023].entries())
          tone(t + i * 0.033, hz + 8, hz, 0.83, 0.16 / (i + 1));
        air(t + 0.12, 328, 123, 0.53, 0.37, 0.025);
        break;
      case "tideGuard":
        tone(t, 171, 69, 0.49, 0.41);
        air(t, 1983, 570, 0.59, 0.41, 0.03);
        [740, 1108, 1480].forEach((hz, i) => tone(t + 0.062 * i, hz * 0.92, hz, 0.85, 0.127 / (1 + i * 0.3), 0.046));
        break;
      case "honor":
      case "coronation":
        tone(t, 119, 40, 0.8, 0.56);
        air(t, 720, 144, 0.6, 0.55, 0.013);
        air(t + 0.06, 140, 810, 0.68, 0.37, 0.22);
        if (name === "coronation") tone(t + 0.34, 146, 54, 0.53, 0.29);
        break;
      case "herald":
        tone(t, 147, 69, 0.82, 0.38);
        tone(t, 219, 220, 1.62, 0.24, 0.035);
        string(t + 0.026, 0, 0.17, 1.45);
        string(t + 0.19, 3, 0.12, 1.05);
        air(t, 1820, 533, 0.58, 0.21, 0.061);
        break;
      case "stamp":
        tone(t, 176, 47, 0.59, 0.59);
        air(t, 920, 182, 0.36, 0.56, 5e-3);
        tone(t + 0.027, 146, 147, 1.69, 0.24, 0.022);
        tone(t + 0.043, 293, 294, 1.78, 0.14, 0.018);
        tone(t + 0.087, 878, 880, 1.44, 0.066, 0.043);
        break;
      case "rare":
      case "gold":
      case "set": {
        const notes2 = name === "rare" ? [1, 4, 6, 8] : name === "gold" ? [0, 3, 4, 7, 9] : [0, 2, 3, 4, 5, 7, 8, 9];
        air(t, 290, 2050, 0.69, 0.12, 0.23);
        notes2.forEach((d, i) => string(t + i * (name === "set" ? 0.145 : 0.128), d, 0.16, 1.24));
        tone(t + (name === "set" ? 1.09 : 0.5), 149, 68, 0.58, 0.27);
        break;
      }
      case "claim":
        [3, 6, 8].forEach((d, i) => string(t + i * 0.08, d, 0.21, 0.86));
        break;
      case "danger":
        air(t, 1250, 85, 0.52, 0.3, 6e-3);
        tone(t, 218, 73, 0.48, 0.35);
        tone(t + 0.23, 330, 175, 0.37, 0.18);
        break;
      case "parry":
        air(t, 3180, 277, 0.18, 0.33, 9e-3);
        string(t, 5, 0.32, 0.43);
        string(t + 0.055, 8, 0.16, 0.67);
        break;
      case "hurt":
        tone(t, 120, 44, 0.38, 0.5);
        air(t, 410, 123, 0.3, 0.48, 9e-3);
        break;
      case "clear":
        [3, 4, 5].forEach((d, i) => string(t + 0.08 + i * 0.102, d, 0.24));
        break;
      case "win":
        [0, 2, 3, 5, 6, 8].forEach((d, i) => string(t + 0.07 + i * 0.115, d, 0.25, 1.2));
        string(t + 0.655, 5, 0.23, 1.5);
    }
  }
  let beat = 0, next2 = 0;
  const phrases = [[5, 4, 3, 1, 0, 2, 3, 4], [5, 7, 6, 4, 3, 1, 3, 5], [8, 7, 5, 4, 6, 4, 3, 1], [3, 5, 4, 2, 1, 3, 0, null]];
  function mix(fx, score2, ambient) {
    enable2(fx || score2 || ambient);
    if (!ctx || !band2) return;
    enabled = fx;
    out.gain.value = fx ? 0.28 : 0;
    band2.gain.value = score2 ? 0.115 : 0;
    field2.gain.value = ambient ? 0.16 : 0;
  }
  function tick(chapter, mounted) {
    if (!ctx || ctx.state !== "running" || !field2.gain.value && !band2.gain.value) return;
    const now = ctx.currentTime;
    if (next2 > now + 0.11) return;
    const t = next2 = Math.max(next2, now + 0.01), i = beat % 16, j = Math.floor(beat / 16) % 4;
    next2 += mounted ? 0.22 : chapter < 0 ? 0.36 : 0.27;
    beat++;
    bus = band2;
    if (band2.gain.value) {
      if (i % 4 === 0) tone(t, i === 4 ? 110 : 147, i === 4 ? 110 : 147, 1.25, 0.4, 0.012);
      const d = phrases[j][i >> 1];
      if (i % 2 === 0 && d != null) {
        string(t, d, 0.24, 1.22);
        if (j % 2 && i % 4 === 0) {
          const f = 293.665 * 2 ** (scale[d] / 12);
          tone(t, f * 0.976, f, 0.96, 0.19, 0.13);
          air(t, f * 2, f, 0.46, 0.05, 0.08);
        }
      }
    }
    bus = field2;
    if (field2.gain.value) {
      if (mounted && i % 4 !== 3) {
        tone(t, 144, 59, 0.13, 0.46);
        air(t, 693, 229, 0.1, 0.31, 3e-3);
        if (i % 4 === 1) tone(t + 0.07, 1540, 1520, 0.12, 0.046);
      }
      if (chapter < 0) {
        if (i === 0 || i === 3) tone(t, i ? 1760 : 1175, i ? 1760 : 1175, 1.85, 0.105);
      } else if (chapter === 0) {
        air(t, 350, 140, 0.56, 0.17, 0.09);
        if (i % 3 === 0) air(t, 3100, 820, 0.062, 0.19, 1e-3);
        if (i === 5 || i === 6) tone(t, 1610, 2310, 0.16, 0.052, 0.04);
      } else {
        const h = [0, 2400, 1640, 460, 530, 234, 3500, 650, 980, 390, 640, 440][chapter];
        air(t, h * 0.68, h * (1 + 0.32 * Math.sin(i * 0.39)), 0.68, chapter === 6 ? 0.14 : 0.24, 0.29);
        if (chapter === 5 && i % 8 === 0) tone(t, 120, 48, 0.63, 0.39);
        if (chapter === 8 && i % 4 === 0) tone(t, 671, 545, 1.25, 0.04, 0.44);
      }
    }
    bus = out;
  }
  return { enable: enable2, play: play2, mix, tick };
})();

// v8/levels.mjs
var chapters = [
  ["伙房借弓", "land:0", "leaf", "老周把旧弓往灶台上一搁。先试试手，再帮我清几只坛子。", "老周把这张旧弓送给了你。明早，营门当值。", [
    ["solo", 0.39, "D", "借弓试手"],
    ["cord", 0.31, "JJJ", "三坛一绳"],
    ["bloom", 0.48, "RRR", "灶边灯花"],
    ["lock", 0.36, "LG", "一箭开营门"],
    ["fan", 0.52, "DJJR", "伙房小考"]
  ]],
  ["营门当值", "autumn-v2", "leaf", "阿雀已经爬上门楼。旧盾和哨灯，得在交班前收干净。", "晚归的骑兵赶在关门前进了城。", [
    ["pair", 0.57, "RR", "两盏晨灯"],
    ["wall", 0.35, "SS", "叠盾藏扣"],
    ["high", 0.32, "J", "越过墨障"],
    ["lock", 0.53, "LG", "门前双扣"],
    ["safe", 0.38, "RSD", "末班哨"]
  ]],
  ["追风练场", "land:1", "bamboo", "竹影就是风向。看清它们合到一起的那一刻。", "你学会了在移动的靶子前面留出一箭的距离。", [
    ["moving", 0.48, "DD", "竹间双靶"],
    ["flag", 0.37, "F"],
    ["switch", 0.55, "RR"],
    ["wall", 0.45, "SD"],
    ["wheel", 0.36, "JRD"]
  ]],
  ["马上试锋", "frontier:0", "grass", "教头抛来缰绳。等马蹄落地，试试能不能稳住弓。", "马鞍上多了一道缰绳磨出的印记。", [
    ["solo", 0.57, "D"],
    ["pair", 0.31, "JJ"],
    ["cord", 0.38, "RRR"],
    ["high", 0.25, "D"],
    ["fan", 0.45, "JSRD"]
  ]],
  ["飞鸿初试", "outpost-v4", "wind", "山口有人放起金灯。把一簇火借给远处的红灯。", "边营的试弓令到了，教头送你走到渡口。", [
    ["gold", 0.53, "RRR", "金灯引路"],
    ["moving", 0.41, "RR"],
    ["wall", 0.35, "SSD"],
    ["switch", 0.5, "JD"],
    ["seal", 0.43, "LGR", "试开重门"]
  ]],
  ["边营远射", "land:2", "sand", "沙丘遮住近路，留意高处的通道。", "烽火台上起了第二道烟，轮到你守风口。", [
    ["pair", 0.31, "DD"],
    ["cord", 0.44, "JJJ"],
    ["lock", 0.51, "LG"],
    ["flag", 0.36, "FD"],
    ["highFan", 0.33, "LJG", "大漠落星"]
  ]],
  ["风口守望", "frontier:1", "rain", "风会把箭吹偏。旗后的火把只在帘子掀起时露面。", "守夜的最后一刻，雨停了。", [
    ["moving", 0.51, "DD"],
    ["gold", 0.42, "RRR"],
    ["flag", 0.57, "FF"],
    ["seal", 0.32, "LGD"],
    ["safe", 0.46, "RFD"]
  ]],
  ["穿杨试炼", "fort-v4", "wind", "小靶只比铜钱大一点。等金色箭路穿过它的正中。", "教头把银护腕递过来，北地已开始下雪。", [
    ["switch", 0.55, "DD"],
    ["cord", 0.35, "RRR"],
    ["moving", 0.32, "DD"],
    ["wall", 0.51, "SD"],
    ["ink", 0.41, "JRDD"]
  ]],
  ["踏雪骑射", "winter-v4", "snow", "薄冰盖住了路。马在跑，灯也在跑。", "城门上的积雪落进你肩头，远处传来大比的鼓声。", [
    ["moving", 0.33, "DD"],
    ["cord", 0.46, "JJJ", "马上三坛"],
    ["flag", 0.52, "F"],
    ["lock", 0.37, "LG"],
    ["wheel", 0.49, "JSD"]
  ]],
  ["封帅大比", "ceremony-v4", "confetti", "老周把一只旧坛摆上了校场。还记得最开始那一箭吗？", "老周举起新酒，教头把将印系在你腰间。", [
    ["pair", 0.54, "JD"],
    ["seal", 0.38, "LGR"],
    ["flag", 0.45, "FDF"],
    ["highFan", 0.32, "SLG"],
    ["duet", 0.53, "JRLFGD"]
  ]],
  ["粮道巡护", "land:3", "water", "粮船靠了岸。打通前面这条路，今夜全营都有热饭。", "从河岸到营地，一路灯火相接。", [
    ["seal", 0.44, "LGD"],
    ["cord", 0.34, "JJJ"],
    ["gold", 0.49, "RRR", "渡口传灯"],
    ["wall", 0.49, "SLG"],
    ["ink", 0.36, "RLGD"]
  ]],
  ["边关授赏", "night", "night", "千家万户都在等一场灯会。最后一程，照亮归路。", "那个从伙房借来一张旧弓的人，今晚点亮了一座城。", [
    ["flag", 0.43, "FD"],
    ["moving", 0.37, "DJ"],
    ["gold", 0.54, "RRR", "城楼传火"],
    ["highFan", 0.35, "SFR"],
    ["duet", 0.43, "RRRRRR", "万家灯火"]
  ]]
];
var kinds = { D: "disc", J: "jar", R: "rope", L: "latch", G: "gate", F: "flag", S: "shield" };
var help = {
  solo: "按住拉弓，金线穿过靶心时松手",
  pair: "让金线穿过两个目标，试试一箭双响",
  cord: "瞄准上方绳扣，也可以逐个击破",
  bloom: "箭飞到花心时，再点一下开花",
  fan: "穿过近靶，箭到花心再点一下",
  lock: "瞄准门闩，试试一箭穿过两处",
  wall: "射中上方绳扣，整排盾架就会倒下",
  high: "点左下角切换高抛，越过墨灯",
  safe: "等墨灯移开，箭到花心时开花",
  moving: "远靶在动，预判两靶重合的时机",
  flag: "旗帘掀起时，让箭穿过红心",
  switch: "两靶上下交错，等它们排成一线",
  wheel: "瞄准转动的花心，再点一下开花",
  gold: "金灯连上两盏红灯时，射向金灯",
  seal: "穿过门闩和营门，再取远靶",
  highFan: "高抛越过墨灯，箭到花心时开花",
  ink: "先中近靶，避开墨灯，在花心开花",
  duet: "分两箭瞄准两处花心，点按开花"
};
function level(index, variant = 0) {
  const chapter = Math.floor(index / 5), row = chapters[chapter];
  const [form2, angle2, types, title] = row[5][index % 5];
  const change = variant ? [0.069, -0.055, 0.094][(variant + chapter) % 3] * (index % 2 ? -1 : 1) : 0;
  return {
    index,
    chapter,
    chapterName: row[0],
    art: row[1],
    weather: row[2],
    intro: row[3],
    outro: row[4],
    form: form2,
    variant,
    title,
    kinds: [...types].map((k) => kinds[k]),
    angle: Math.max(0.25, Math.min(0.61, angle2 + change)),
    hint: help[form2],
    wind: [5, 6, 9, 11].includes(chapter),
    precision: [4, 7, 9].includes(chapter),
    mounted: chapter === 3 || chapter === 8 || [23, 48, 56].includes(index),
    limit: form2 === "duet" ? 2 : 1,
    burst: index >= 2 && !["lock", "seal", "high", "flag", "wall", "cord"].includes(form2)
  };
}

// v8/rules.mjs
var clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
var distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var FLIGHT = 1.36;
var BLOOM = 2.84;
var CHAIN = 3.82;
var sweep = (t, gain = 1) => 1 - Math.abs(1 - t * gain / 1.81 % 2);
function layout(w, h) {
  const portrait = w <= h, unit = Math.min(w, h), small = h < 515 && !portrait;
  const foot2 = h * (small ? 0.745 : portrait ? 0.793 : 0.79);
  const size = Math.min(w * 0.419, h * 0.388);
  const heroX = portrait ? w * 0.187 : Math.max(w * 0.145, (w - 1.75 * h) * 0.5);
  const x = heroX + size * 0.34, y = foot2 - size * 0.582;
  const length = Math.min(w * (portrait ? 0.932 : 0.905) - x, 1.49 * h);
  return { w, h, unit, foot: foot2, size, heroX, x, y, length, portrait, radius: Math.min(unit * (portrait ? 0.055 : 0.045), length * 0.092) };
}
function createRound(index, { variant = 0, limited = false, saved: saved2 = null, legacy = 0, gear = {} } = {}) {
  const l = level(index, variant);
  const done = new Set(Array.isArray(saved2?.done) ? saved2.done.filter((i) => Number.isInteger(i) && i >= 0 && i < l.kinds.length) : []);
  if (saved2?.done?.includes("gold") && l.form === "gold") done.add("gold");
  if (!saved2) for (let i = 0; i < Math.min(legacy, l.kinds.length - 1); i++) done.add(i);
  if (l.kinds.every((_, i) => done.has(i))) done.clear();
  return {
    ...l,
    limited,
    done,
    gear,
    time: 0,
    high: !!saved2?.high,
    litAt: /* @__PURE__ */ new Map(),
    projectile: null,
    finished: false,
    shots: Number.isSafeInteger(saved2?.shots) && saved2.shots >= 0 ? saved2.shots : 0
  };
}
function trajectory(g2, s2) {
  const t = s2.time;
  const delta = s2.mounted ? Math.sin(t * 4.3) * g2.radius * 0.49 * (s2.gear.rideAmplitude ?? 1) : 0;
  const wind = s2.wind ? Math.sin(t * 1.77) * 0.055 * (s2.gear.windScale ?? 1) : 0;
  const launch2 = s2.projectile;
  return { ...g2, delta: launch2 ? launch2.dy * g2.h : delta, wind: launch2 ? launch2.wind : wind, arc: s2.high ? 0.735 : 0.238 };
}
function path(g2, a, u) {
  const base = g2.y + (g2.delta || 0);
  return { x: g2.x + g2.length * u, y: base * (1 - u) + g2.h * ((0.747 - 0.696 * a) * u - (g2.arc ?? 0.238) * u * (1 - u) + (g2.wind || 0) * u * u) };
}
function aimAt(g2, x, y) {
  const u = clamp((x - g2.x) / g2.length, 0.065, 1.26);
  return clamp((path(g2, 0, u).y - y) / (0.696 * u * g2.h));
}
function targets(g2, s2) {
  const t = s2.time + s2.variant * 0.66, r = g2.radius, lamps = [], flowers = [];
  const { form: f, angle: a, kinds: kinds2 } = s2;
  let index = 0;
  const lit2 = s2.done;
  const neutral = { ...g2, arc: 0.238, delta: 0, wind: 0 };
  const point2 = (u, ang = a) => path(neutral, ang, u);
  const put = (p, kind = kinds2[index], scale = 1, open = true) => {
    const optional = ["ink", "gold", "flagcord"].includes(kind);
    const id = optional ? kind : index++;
    const size = scale * r * (s2.precision && !optional ? 0.84 : 1);
    lamps.push({ ...p, kind, id, r: size, open, optional });
  };
  const triangle = (u, ang, rotate2 = 0, small = false) => {
    const center = point2(u, ang);
    const tip = point2(u + 0.01, ang), start = Math.atan2(tip.y - center.y, tip.x - center.x);
    const ids = [];
    for (let i = 0; i < 3; i++) {
      const phi = start + 2 * Math.PI * i / 3 + rotate2 + (f === "ink" ? 0 : s2.variant * 0.66);
      const d = (small ? 1.61 : s2.limited ? 2.08 : 1.94) * r;
      ids.push(index);
      put({ x: center.x + Math.cos(phi) * d, y: center.y + Math.sin(phi) * d }, kinds2[index], small ? 0.8 : 1);
    }
    if (ids.some((id) => !lit2.has(id))) flowers.push({ ...center, ids, u });
  };
  const slide = (u, k, amplitude = 1.84) => {
    const p = point2(u);
    p.y += k * r * amplitude;
    return p;
  };
  const spread = (lo, hi, i, n) => lo + (hi - lo) * i / (n - 1);
  const speed = 1.64 + s2.chapter * 0.065;
  switch (f) {
    case "solo":
      put(point2([0.725, 0.565, 0.835, 0.65][s2.variant]), kinds2[0], 1.24);
      break;
    case "pair":
      put(point2([0.31, 0.41, 0.24, 0.32][s2.variant]));
      put(point2([0.835, 0.861, 0.715, 0.691][s2.variant]));
      break;
    case "moving":
      put(point2(0.34));
      put(slide(0.81, Math.sin(t * speed), 2.28));
      break;
    case "switch":
      put(slide(0.35, Math.sin(t * speed), 1.46));
      put(slide(0.8, -Math.sin(t * speed), 1.74));
      break;
    case "lock":
    case "seal":
      for (let i = 0; i < kinds2.length; i++) put(point2(spread(0.294, 0.864, i, kinds2.length)), kinds2[i], i === 0 ? 0.88 : 1, i !== 1 || lit2.has(0));
      break;
    case "flag":
      for (let i = 0; i < kinds2.length; i++) {
        const u = kinds2.length === 1 ? 0.68 : spread(0.295, 0.842, i, kinds2.length);
        put(point2(u), kinds2[i], 1, kinds2[i] !== "flag" || Math.cos((t + (0.48 - u) * FLIGHT) * 1.94) > 0.02);
      }
      break;
    case "cord":
    case "wall": {
      const pair = kinds2.length === 2;
      for (let i = 0; i < kinds2.length; i++) put(point2(spread(pair ? 0.46 : 0.285, 0.852, i, kinds2.length), a + (i % 2 ? pair ? 0.25 : 0.18 : 0)), kinds2[i], 0.92);
      const pin = point2(0.621, a + 0.29);
      pin.y = Math.min(pin.y, Math.min(...lamps.map((v) => v.y)) - r * 2.08);
      pin.y = Math.max(path(neutral, 1, 0.621).y + 2, pin.y);
      put(pin, "flagcord", 0.75);
      break;
    }
    case "high":
      put(point2(0.887), kinds2[0], 1.04);
      put(point2(0.475), "ink", 1.27);
      break;
    case "bloom":
      triangle(0.61, a);
      break;
    case "wheel":
      triangle(0.634, a, t * 0.91);
      break;
    case "fan":
    case "ink":
      put(point2(0.221));
      triangle(0.722, a);
      if (f === "ink") put(slide(0.397, Math.cos(t * 1.93), 3.23), "ink", 0.94);
      break;
    case "safe":
    case "highFan":
      triangle(0.74, a);
      put(slide(0.326, f === "safe" ? Math.cos(t * 2) : 0, 2.9), "ink", 1.03);
      break;
    case "gold": {
      const anchor2 = point2(0.68);
      put(point2(0.212));
      put({ x: anchor2.x - 2.09 * r, y: anchor2.y - 2.27 * r });
      put({ x: anchor2.x + 2.09 * r, y: anchor2.y + 2.27 * r });
      put(slide(0.68, Math.sin(t * 1.52), 2.83), "gold", 0.91);
      break;
    }
    case "duet":
      triangle(0.398, 0.213 + s2.variant * 0.029, 0, true);
      triangle(0.78, 0.625 - s2.variant * 0.022, t * 0.38, true);
      break;
  }
  return { lamps, flowers };
}
function launch(g2, s2, aim) {
  if (s2.finished || s2.projectile || s2.limited && s2.shots >= s2.limit) return false;
  const track = trajectory(g2, s2);
  s2.shots++;
  s2.projectile = { aim, dy: track.delta / g2.h, wind: track.wind, u: 0, hits: [], perfect: false, blocked: false };
  return true;
}
function advance(g2, s2, dt, burst = false) {
  const events = [];
  if (s2.finished) return events;
  if (!s2.projectile) {
    s2.time += dt;
    return events;
  }
  const shot = s2.projectile, track = trajectory(g2, s2), n = Math.max(1, Math.ceil(dt * 120));
  const dynamic = ["flag", "ink", "safe", "wheel", "duet", "switch", "moving"].includes(s2.form);
  const initial = targets(g2, s2);
  for (let j = 0; j < n; j++) {
    let ignite = function(a, linked = false) {
      if (s2.done.has(a.id) || a.kind === "ink") return;
      if (a.kind === "gate" && !s2.done.has(0) && ["lock", "seal"].includes(s2.form)) return;
      if (!a.open && a.kind === "flag") return;
      if (!a.optional) {
        if (a.kind === "shield" && !linked && !explode) shot.ricochet = a;
        s2.done.add(a.id);
        shot.hits.push(a.kind);
        if (!linked) shot.contacts ?? (shot.contacts = /* @__PURE__ */ new Set());
        if (!linked) shot.contacts.add(a.id);
      } else if (a.kind === "gold") {
        s2.done.add("gold");
      }
      events.push({ type: "lit", a, hits: shot.hits.length });
      if (a.kind === "gold" || a.kind === "flagcord") {
        shot.trick = a.kind === "gold" ? "借火传灯" : s2.index === 1 ? "一箭三响" : "一箭断索";
        shot.perfect = true;
        for (const b of lamps) if (!b.optional && !s2.done.has(b.id) && (a.kind === "flagcord" || distance(a, b) <= g2.radius * CHAIN)) {
          events.push({ type: "link", a, b });
          ignite(b, true);
        }
      }
    };
    if (s2.form !== "gold") s2.time += dt / n;
    let speed = 1;
    for (const center of initial.flowers) {
      const u = center.u, d = distance(path(track, shot.aim, shot.u), center) / g2.radius;
      const v = distance(path(track, shot.aim, u + 0.01), path(track, shot.aim, u - 0.01)) / 0.02 / FLIGHT;
      const focus = clamp(g2.radius / (v * (s2.limited ? 0.16 : 0.22)), 0.128, 0.77);
      speed = Math.min(speed, focus + (1 - focus) * clamp((d - 1.22) / 0.7));
    }
    shot.u += dt / n / FLIGHT * speed;
    const arrow2 = path(track, shot.aim, shot.u);
    const { lamps } = dynamic ? targets(g2, s2) : initial;
    const explode = burst && s2.burst;
    const blocked = lamps.find((a) => !s2.done.has(a.id) && distance(arrow2, a) < a.r && (a.kind === "ink" || a.kind === "flag" && !a.open || a.kind === "gate" && !a.open && !s2.done.has(0)));
    if (!blocked) {
      if (explode) events.push({ type: "bloom", a: arrow2 });
      for (const a of lamps) {
        const gap = distance(arrow2, a);
        if ((!s2.done.has(a.id) || shot.contacts?.has(a.id)) && gap < a.r * 0.32 && a.kind !== "ink") shot.perfect = true;
        if (gap <= (explode ? BLOOM * g2.radius : a.r * (s2.gear.radius ?? 1))) ignite(a);
      }
    }
    const won = s2.kinds.every((_, i) => s2.done.has(i));
    if (won || blocked || explode || shot.u >= 1.165 || arrow2.x > g2.w + 4 || arrow2.y < 0) {
      const hits = shot.hits.length;
      s2.finished = won || s2.limited && s2.shots >= s2.limit;
      s2.projectile = null;
      const trick = shot.trick || (hits >= 2 ? explode ? "箭上开花" : s2.high ? "越障连穿" : "一箭连穿" : "");
      const perfect = hits > 0 && (hits >= 2 || shot.perfect || lamps.some((a) => shot.contacts?.has(a.id) && Math.abs(path(track, shot.aim, (a.x - g2.x) / g2.length).y - a.y) < a.r * 0.38));
      events.push({ type: "stop", ricochet: shot.ricochet, won, hits, kinds: shot.hits, perfect, blocked: blocked?.kind || "", explode, trick, a: arrow2 });
      break;
    }
  }
  return events;
}
function forecast(g2, s2, aim) {
  const copy = { ...s2, done: new Set(s2.done) };
  launch(g2, copy, aim);
  const stop2 = advance(g2, copy, 4).at(-1);
  return { on: copy.done, blocked: stop2?.blocked };
}

// camp-loot.mjs
var groups = [["伙房旧物", "封签酒坛,竹饭牌,木汤匙,小盐罐,红绳葫芦,灶火石,麦穗结,小蒸笼"], ["校场拾遗", "旧箭镞,断羽箭,护弓绳,鹿皮指套,磨弦蜡,靶心木片,铜护指,试弓竹尺"], ["营门信物", "哨长铜铃,旧门牌,灯穗结,巡夜木筹,半枚铜钱,旗角布片,传令竹筒,绳轮铁环"], ["马背行囊", "小马蹄铁,鬃毛绳结,皮革水囊,马鞍铜扣,草料香包,磨旧缰绳,银色铃铛,行军地图"], ["山野纪念", "秋叶书签,河滩白石,松果,雪纹石,山雀羽毛,月牙木雕,野花压片,风干松脂"], ["将军藏匣", "飞鸿绣片,银甲小扣,教头手札,封帅印拓,旧弓铭牌,胜场红绸,同袍木像,归营信笺"]];
var TRINKETS = groups.flatMap(([group, names2], g2) => names2.split(",").map((name, i) => ({ id: `relic-${g2}-${i}`, name, group, rarity: i === 7 ? "珍藏" : i >= 5 ? "稀有" : "常见", story: `${group}里留下的${name}。${["伙头兵说，吃饱才有力气把弓拉稳。", "教头没有丢掉它：每一道磨痕，都是练过的证据。", "哨长把它交给你，算是一起守过营门的记号。", "马倌笑着说，跑远了也别忘了回来。", "行军路上偶然拾得，收起来就成了一段记忆。", "没有金银贵重，却有人认真为你留下。"][g2]}` })));
var notes = ["坛口还封着。伙头兵坚持说，等你封帅那天才许开。", "饭牌背面多刻了一横，据说能多领半个馒头。", "柄上有两道牙印。伙头兵拒绝解释。", "盖子总是拧不紧，好在里面装的是盐。", "摇一摇有声音。马倌说不是酒，是他的秘密。", "看着不起眼，雨夜全营都来借它。", "第一年丰收时编的结，绳子比麦穗还新。", "小得只蒸得下一只包子，正好藏私房点心。", "箭尖磨钝了，教头却说这支最值得留。", "只剩半片尾羽，仍倔强地指着远方。", "旧弓上的结，解开后就再也系不出原样。", "比拇指大一圈。前主人说，长大些就合适了。", "闻起来像蜂蜜，千万别拿给伙头兵。", "红漆正中间留着箭孔，算是一份无声的夸奖。", "内侧刻着三道线：稳、准、再稳一点。", "长度不算准，教头用它量的是你有没有偷懒。", "铃声很轻，哨长说足够叫醒一个想家的人。", "门牌换过三次，这块被留下垫过茶杯。", "从旧灯上解下，晒过一天的太阳。", "有一根特别短，因为守夜的人把它当筷子用了。", "另一半在谁手里？营里至少有三种说法。", "边角烧焦了一点，金线却还在发亮。", "信早送到了，竹筒还留着奔跑的声音。", "转起来吱呀响，听久了像有人在哼歌。", "比你的掌心小，是小马第一次换下来的。", "打结的人手很笨，马却一直耐心等着。", "只准装水。至少马倌交给你时是这么说的。", "擦亮之后，居然能照见一只眼睛。", "马闻见就凑过来，你还没想好算不算宝物。", "磨旧的地方恰好贴合手掌。", "铃舌不见了，安静得很有将军气派。", "地图上有个饭碗标记，那是伙头兵添的。", "夹进书里后，整页都像秋天。", "摸起来温凉，适合握在手里等风停。", "鳞片里藏着一颗很努力也没掉出来的松子。", "纹路像雪花，却怎么捂都不会化。", "羽毛很轻，留下它的人说可以当书签。", "教头刻到一半觉得不像月亮，于是送给了你。", "颜色淡了，采花那天的好天气还记得。", "透着光看，里面像藏着一小片夕阳。", "针脚歪了一处。绣的人说那是飞鸿转弯。", "铠甲修补过，这枚扣子终于能歇一歇。", "第一行只有两个字：别急。后面全是画歪的靶。", "印泥还很鲜红，摸的时候要小心。", "名字留白，等你亲手写上去。", "系在弓上会飘，教头说练习时先解下来。", "木像眉毛画得太粗，大家却都说像你。", "信封里没写大道理，只有一句：记得回来吃饭。"];
TRINKETS.forEach((item, i) => item.story = notes[i]);
var borderNames = ["运粮铜符", "巡边卷图", "传令皮囊", "粮车木模", "霜纹箭镞", "守关绣章", "边关赏功章", "封口家书"];
var borderStories = ["铜符碰在车辕上叮当响，是粮车归营的声音。", "每折一道，都记着巡过的一段路。", "皮面磨白了，送过的消息却从未耽搁。", "老周刻的，车上永远有吃不完的粮。", "在风口捡回，箭尖还带着晨霜。", "针脚整齐，阿雀说她拆了三回才满意。", "不必戴给别人看，你自己知道这一程的分量。", "信里只问饭够不够吃，并没有问你立了多少功。"];
borderNames.forEach((name, i) => TRINKETS.push({ id: "relic-6-" + i, name, group: "边关行记", rarity: i === 7 ? "珍藏" : i >= 5 ? "稀有" : "常见", story: borderStories[i], art: "art/relics-border-v6.webp", rect: [i % 4 * 384, Math.floor(i / 4) * 512, 384, 512] }));

// camp-economy.mjs
var GOODS = [
  { id: "steady", slot: "bow", name: "定弦弓", price: 90, note: "蓄力放慢 6% / 9% / 12%，便于细调。" },
  { id: "swift", slot: "bow", name: "游骑弓", price: 120, note: "蓄力加快 6% / 9% / 12%，适合熟练弓手。" },
  { id: "wind", slot: "arrow", name: "沉羽箭", price: 110, note: "风偏减少 10% / 15% / 20%。" },
  { id: "broad", slot: "arrow", name: "校场箭", price: 100, note: "命中范围增加 3% / 5% / 7%。" },
  { id: "guard", slot: "guard", name: "稳腕护具", price: 80, note: "蓄力放慢 3% / 4% / 5%。" },
  { id: "saddle", slot: "mount", name: "合身马鞍", price: 130, note: "骑射起伏减少 8% / 12% / 16%。" }
];
var SLOT_NAMES = { bow: "弓", arrow: "箭", guard: "护具", mount: "骑具" };

// content.mjs?v=oct25-arrow1
var RANKS = [
  {
    "title": "伙头兵",
    "bowName": "五斗弓",
    "win": "行，至少不用回去劈柴了。"
  },
  {
    "title": "伙房力士",
    "bowName": "七斗弓",
    "win": "伙房力士，记你一功。"
  },
  {
    "title": "小卒",
    "bowName": "八斗弓",
    "win": "小卒，记你一功。"
  },
  {
    "title": "新兵",
    "bowName": "九斗弓",
    "win": "新兵，记你一功。"
  },
  {
    "title": "新兵什长",
    "bowName": "一石弓",
    "win": "新兵什长，记你一功。"
  },
  {
    "title": "弓手",
    "bowName": "一石一斗",
    "win": "弓手，记你一功。"
  },
  {
    "title": "熟练弓手",
    "bowName": "一石二斗",
    "win": "熟练弓手，记你一功。"
  },
  {
    "title": "营中好手",
    "bowName": "一石三斗",
    "win": "营中好手，记你一功。"
  },
  {
    "title": "精锐",
    "bowName": "一石四斗",
    "win": "精锐，记你一功。"
  },
  {
    "title": "军中力士",
    "bowName": "一石五斗",
    "win": "军中力士，记你一功。"
  },
  {
    "title": "骁骑",
    "bowName": "一石七斗",
    "win": "骁骑，记你一功。"
  },
  {
    "title": "军中神射",
    "bowName": "二石弓",
    "win": "军中神射，记你一功。"
  },
  {
    "title": "校尉",
    "bowName": "二石二斗",
    "win": "校尉，记你一功。"
  },
  {
    "title": "偏将",
    "bowName": "二石五斗",
    "win": "偏将，记你一功。"
  },
  {
    "title": "先锋将",
    "bowName": "二石七斗",
    "win": "先锋将，记你一功。"
  },
  {
    "title": "猛将",
    "bowName": "三石弓",
    "win": "猛将，记你一功。"
  },
  {
    "title": "万人敌",
    "bowName": "三石五斗",
    "win": "万人敌。满营无声。"
  },
  {
    "title": "武状元候选",
    "bowName": "四石弓",
    "win": "武状元候选，记你一功。"
  },
  {
    "title": "武状元",
    "bowName": "四石二斗",
    "win": "武状元，记你一功。"
  },
  {
    "title": "羽林郎",
    "bowName": "四石五斗",
    "win": "羽林郎，记你一功。"
  },
  {
    "title": "中郎将",
    "bowName": "五石弓",
    "win": "中郎将，记你一功。"
  },
  {
    "title": "镇北副将",
    "bowName": "五石一斗",
    "win": "镇北副将，记你一功。"
  },
  {
    "title": "镇北将军",
    "bowName": "五石三斗",
    "win": "镇北将军，记你一功。"
  },
  {
    "title": "镇南将军",
    "bowName": "五石五斗",
    "win": "镇南将军，记你一功。"
  },
  {
    "title": "骠骑将军",
    "bowName": "六石弓",
    "win": "骠骑将军，记你一功。"
  },
  {
    "title": "飞鸿将军",
    "bowName": "六石二斗",
    "win": "飞鸿将军，记你一功。"
  },
  {
    "title": "武安侯",
    "bowName": "六石五斗",
    "win": "侯印到手。"
  },
  {
    "title": "骠骑大将军",
    "bowName": "六石七斗",
    "win": "骠骑大将军，记你一功。"
  },
  {
    "title": "兵马副帅",
    "bowName": "七石弓",
    "win": "兵马副帅，记你一功。"
  },
  {
    "title": "大将军",
    "bowName": "七石 · 校场大比",
    "win": "大将军，封！"
  }
];
RANKS.push(...["游击将军", "游击将军", "游击将军", "游击将军", "昭武将军", "昭武将军", "昭武将军", "昭武将军", "昭武将军", "镇军将军", "镇军将军", "镇军将军", "镇军将军", "镇军将军", "骠骑将军", "骠骑将军", "骠骑将军", "骠骑将军", "骠骑将军", "大将军"].map((title, i) => ({ title, bowName: ["追风弓", "穿杨弓", "踏雪弓", "定军弓"][Math.floor(i / 5)], win: ["前排小声点，他真会。", "这手稳得像开了挂。", "刚才谁说不行？", "给将军递茶！"][i % 4] })));
RANKS[29].title = "游击将军";

// engine.mjs
var GOAL = RANKS.length;
var RECIPES = ["soft", "soft", "soft", "stubborn", "volley", "soft", "stubborn", "wind", "shaky", "volley", "soft", "soft", "willow", "willow", "volley", "moving", "moving", "moving", "wind", "volley", "mounted", "mounted", "mounted", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"].concat(["wind", "moving", "wind", "moving", "volley", "willow", "shaky", "willow", "moving", "volley", "mounted", "mounted", "wind", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"]);
function seedNumber(text) {
  let h = 2166136261;
  for (const c2 of String(text)) h = Math.imul(h ^ c2.charCodeAt(0), 16777619);
  return h >>> 0;
}

// camp-experience.mjs
var STAR_GOALS = [["五关走完", "命中率 ≥ 80%", "神射 ≥ 3 次"], ["五关走完", "门闩一箭即开", "全程最多失手 1 箭"], ["五关走完", "旗靶未被挡箭", "神射 ≥ 3 次"], ["五关走完", "骑射命中率 ≥ 80%", "骑射神射 ≥ 3 次"], ["五关走完", "小靶挑战命中 ≥ 1", "神射 ≥ 3 次"], ["五关走完", "命中率 ≥ 85%", "全程最多失手 1 箭"], ["五关走完", "旗靶未被挡箭", "神射 ≥ 3 次"], ["五关走完", "命中率 ≥ 80%", "小靶挑战命中 ≥ 1"], ["五关走完", "骑射命中率 ≥ 80%", "全程最多失手 1 箭"], ["五关走完", "小靶挑战命中 ≥ 1", "神射 ≥ 5 次"]];
function trialSeed(value, date = new Date(Date.now() + 8 * 36e5)) {
  const clean = String(value || "").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 32);
  return clean || "daily-" + date.toISOString().slice(0, 10);
}
STAR_GOALS.push(["五关走完", "命中率 ≥ 80%", "神射 ≥ 3 次"], ["五关走完", "命中率 ≥ 85%", "神射 ≥ 5 次"]);

// loadout-summary.mjs
var PRESETS = [{ id: "steady", name: "稳射", note: "放慢蓄力，留出调整时间。", items: ["steady", "broad", "guard"], arrow: "heavy" }, { id: "swift", name: "追风", note: "更快出箭，也更考验松手时机。", items: ["swift", "wind"], arrow: "light" }, { id: "rider", name: "骑射", note: "收住马步起伏，稳住手腕。", items: ["steady", "wind", "guard", "saddle"], arrow: "heavy" }];

// v8/gear.mjs
var extra = [
  { id: "scale", slot: "guard", name: "连鳞护腕", price: 100, note: "反弹格挡延长 0.12 / 0.20 / 0.28 秒。" },
  { id: "cloud", slot: "mount", name: "踏云鞍", price: 150, note: "骑射起伏减轻 6% / 9% / 12%，受风减轻 5% / 8% / 10%。" },
  { id: "mail", slot: "armor", name: "玄鳞甲", price: 120, note: "每关抵挡反弹伤害 1 / 2 / 3 点。" },
  { id: "plate", slot: "armor", name: "镇岳铠", price: 120, note: "每关抵挡爆炸伤害 1 / 2 / 3 点。" },
  { id: "helm", slot: "helmet", name: "明光盔", price: 100, note: "每关生命增加 1 / 2 / 3 点。" },
  { id: "plume", slot: "helmet", name: "赤翎盔", price: 100, note: "爆炸格挡延长 0.12 / 0.20 / 0.28 秒。" }
];
var catalog = new Map([...GOODS, ...extra].map((g2) => [g2.id, g2]));
var GOODS2 = ["steady", "swift", "wind", "broad", "guard", "scale", "saddle", "cloud", "mail", "plate", "helm", "plume"].map((id) => catalog.get(id));
var SLOT_NAMES2 = { ...SLOT_NAMES, armor: "铠甲", helmet: "头盔" };
var PRESETS2 = [
  ...PRESETS,
  { id: "counter", name: "防反", note: "延长格挡，抵挡反弹伤害。", items: ["steady", "broad", "scale", "cloud", "mail", "helm"], arrow: "heavy" },
  { id: "blast", name: "防爆", note: "防备爆炸，留出格挡时间。", items: ["swift", "wind", "guard", "saddle", "plate", "plume"], arrow: "light" }
];

// v8/armour.mjs
var officer = {
  plate: {
    chest: [442, 56, 359, 401],
    shoulder: [829, 65, 345, 185],
    bracer: [837, 284, 319, 156],
    hip: [1157, 63, 188, 384],
    cloth: [1347, 60, 186, 394]
  },
  mail: {
    chest: [442, 568, 359, 401],
    shoulder: [829, 577, 345, 185],
    bracer: [837, 796, 319, 156],
    hip: [1157, 575, 188, 384],
    cloth: [1347, 572, 186, 394]
  }
};
var coats = {
  female: [[10, 21, 281, 301], [315, 21, 281, 301], [622, 21, 281, 301], [931, 21, 281, 301], [1237, 21, 297, 301]],
  male: [[10, 335, 281, 299], [315, 335, 281, 299], [622, 335, 281, 299], [931, 335, 281, 299], [1237, 335, 297, 299]]
};
var sleeves = {
  female: [[5, 638, 294, 156], [311, 638, 296, 156], [616, 638, 299, 156], [927, 638, 296, 156], [1225, 638, 310, 156]],
  male: [[317, 840, 294, 156], [616, 840, 299, 156], [927, 840, 296, 156], [1234, 840, 297, 156], [1225, 638, 310, 156]]
};
var leather = [6, 850, 291, 135];
function paintSleeve(c2, s2) {
  const set = officer[s2.gear.armor];
  if (set) c2.drawImage(s2.regalia, ...set.shoulder, -25, -29, 112, 58);
  else c2.drawImage(s2.campaign, ...sleeves[s2.character][s2.tier], -25, -30, 113, 60);
}
function paintCuff(c2, s2) {
  const id = s2.gear.guard;
  if (id === "guard" || id === "scale") {
    const set = id === "guard" ? officer.mail : officer.plate;
    c2.drawImage(s2.regalia, ...set.bracer, -20, -24, 100, 48);
  } else c2.drawImage(s2.campaign, ...leather, -20, -23, 101, 46);
}
function paintSkirt(c2, s2, sway) {
  const set = officer[s2.gear.armor];
  if (!set) return;
  const swing = Math.max(-1, Math.min(1, sway));
  for (const d of s2.mounted ? [-1] : [-1, 1]) {
    c2.save();
    c2.translate(d * 24, 2);
    c2.rotate(s2.mounted ? 0.973 - 0.08 * swing : -d * (d < 0 ? 0.588 : 0.483) + swing * 0.125);
    c2.scale(d < 0 ? -1 : 1, s2.mounted ? 0.73 : 1);
    c2.drawImage(s2.regalia, ...set.hip, -30, -10, 60, 122);
    c2.restore();
  }
  if (!s2.mounted) {
    c2.save();
    c2.translate(7, 0);
    c2.rotate(0.02 + swing * 0.166);
    c2.drawImage(s2.regalia, ...set.cloth, -29, -7, 59, 126);
    c2.restore();
  }
}
function paintTorso(c2, s2, turn2) {
  const set = officer[s2.gear.armor];
  c2.save();
  c2.scale(1 + 0.045 * turn2, 1);
  if (set) c2.drawImage(s2.regalia, ...set.chest, -63, -112, 119, 133);
  else c2.drawImage(s2.campaign, ...coats[s2.character][s2.tier], -63, -113, 125, 135);
  c2.restore();
}
var lip;
function paintCollar(c2, s2, turn2) {
  lip ?? (lip = new Path2D("M-26 -102L-20 -108Q-10 -104 9 -86L22 -98L31 -97L28 -78L3 -71L-24 -86Z"));
  c2.save();
  c2.clip(lip);
  paintTorso(c2, s2, turn2);
  c2.restore();
}

// v8/arms.mjs
function paintSegment(c2, s2, from, to, thickness, paint4) {
  const x = to[0] - from[0], y = to[1] - from[1];
  c2.save();
  c2.translate(...from);
  c2.rotate(Math.atan2(y, x));
  c2.scale(Math.max(0.22, Math.hypot(x, y) / 73), thickness);
  paint4(c2, s2);
  c2.restore();
}
var poses = [
  [840, 24, 248, 232, -19, -19, 39, 37],
  [840, 294, 250, 200, -20, -17, 44, 35],
  [840, 516, 255, 208, -20, -22, 45, 37],
  [840, 725, 294, 258, -20, -28, 52, 46]
];
function paintFingers(c2, s2, { wrist, hand, near, release: release3 = 0, angle: angle2 = 0 }) {
  const male2 = s2.character === "male", size = male2 ? 1.09 : 1;
  const dx2 = hand[0] - wrist[0], dy = hand[1] - wrist[1];
  const direction = Math.atan2(dy, dx2);
  const t = Math.max(0, Math.min(1, release3));
  const row = !near ? 0 : t < 0.32 ? 1 : t < 0.74 ? 2 : 3;
  const [x, y, w, h, u, v, width, height] = poses[row];
  c2.save();
  c2.translate(...hand);
  c2.rotate(direction);
  const reach = Math.hypot(dx2, dy);
  const cuff = c2.createLinearGradient(0, -10 * size, 0, 10 * size);
  for (const [n, col] of [[0, "#382021"], [0.18, "#d8a56a"], [0.32, "#825137"], [0.62, "#573021"], [1, "#28191c"]]) cuff.addColorStop(n, col);
  c2.fillStyle = cuff;
  c2.beginPath();
  c2.ellipse(-reach, 0, 5, 10 * size, 0, 0, 2 * Math.PI);
  c2.fill();
  if (!near) c2.rotate(angle2 - direction);
  c2.scale(size, size);
  if (near) {
    const extension = row === 1 ? t : row === 2 ? t - 0.55 : t - 1;
    c2.translate(-17, 0);
    c2.rotate(-0.12 * t);
    c2.scale(1 + 0.32 * extension, 1 + 0.22 * extension);
    c2.translate(17, 0);
  }
  c2.drawImage(s2.archery, x + (male2 ? 362 : 0), y, w, h, u, v, width, height);
  c2.restore();
}
function paintArm(c2, s2, pose) {
  const { shoulder, elbow, wrist, near } = pose;
  const width = (s2.character === "male" ? 1.09 : 1) * (near ? 1 : 0.95);
  paintSegment(c2, s2, shoulder, elbow, near ? -width : width, paintSleeve);
  paintSegment(c2, s2, elbow, wrist, width, paintCuff);
  if (near) paintFingers(c2, s2, pose);
}

// v8/torso.mjs
var ink = "#22171e";
var ochre = ["#5d321f", "#aa6429", "#eeb459", "#fff4b4", "#ba752d", "#ffe4a1"];
var silver = ["#1b374d", "#477493", "#aed4e0", "#f3ffff", "#6b9cb8", "#ebfaff"];
var brass = ["#452b24", "#885a40", "#b68b56", "#ffdf9c", "#91613a", "#d9b37b"];
var red = ["#31171f", "#572022", "#862f2b", "#c65538", "#6e2223", "#edaa67"];
var ivory = ["#4e4a52", "#928880", "#cebdab", "#faf1dd", "#ad9c92", "#fffcf0"];
var indigo = ["#0e172a", "#1c2d49", "#2c4567", "#5a7192", "#384969", "#8fa2ba"];
var umber = ["#22171b", "#3d2521", "#6a3b26", "#a87242", "#623a26", "#cf9650"];
var azure = ["#1f2430", "#313842", "#526073", "#888982", "#555c62", "#a8aca4"];
var grey = ["#212532", "#3e4250", "#767b87", "#c3ccd1", "#77767c", "#e6e7e1"];
var amber = ["#4a1f19", "#7e3d1f", "#b47029", "#dc9240", "#c57524", "#ffc568"];
function style(s2) {
  const f = s2.character === "female", t = s2.tier || 0, armor = s2.gear?.armor;
  const fire2 = armor === "plate", water = armor === "mail", suit = fire2 || water;
  const trim = fire2 ? ochre : water ? silver : [brass, f ? ochre : brass, f ? ochre : brass, brass, grey][t];
  const fabric = fire2 ? red : water ? indigo : [azure, f ? red : umber, f ? ivory : indigo, amber, indigo][t];
  return { f, t, water, suit, trim, fabric };
}
var curves = /* @__PURE__ */ new Map();
function path2(c2, d, paint4, line3, width = 1) {
  let p = curves.get(d);
  if (!p) {
    p = new Path2D(d);
    curves.set(d, p);
  }
  if (paint4) {
    c2.fillStyle = paint4;
    c2.fill(p);
  }
  if (line3) {
    c2.lineWidth = width;
    c2.strokeStyle = line3;
    c2.stroke(p);
  }
  return p;
}
function ramp(c2, x, y, xx, yy, stops) {
  const v = c2.createLinearGradient(x, y, xx, yy);
  stops.forEach((a, i) => v.addColorStop(i / (stops.length - 1), a));
  return v;
}
var flecks;
function pigment(c2) {
  if (!flecks) {
    const patch = document.createElement("canvas");
    patch.width = patch.height = 96;
    const b = patch.getContext("2d");
    let seed2 = 245;
    const rand = () => (seed2 = Math.imul(seed2, 1664525) + 1013904223 >>> 0) / 4294967296;
    b.lineCap = "round";
    for (let i = 0; i < 1520; i++) {
      const x = rand() * 96, y = rand() * 96;
      b.lineWidth = 0.35 + rand() ** 3 * 2.2;
      b.strokeStyle = i % 2 ? "#ffd59917" : "#160e2015";
      b.beginPath();
      b.moveTo(x, y);
      b.lineTo(x + rand() ** 2 * 9, y - rand() ** 2 * 5);
      b.stroke();
    }
    flecks = c2.createPattern(patch, "repeat");
  }
  return flecks;
}
function paintCape(c2, s2, sway = 0) {
  const a = style(s2), { fabric: p, f, t, suit, water } = a;
  if (!suit && t === 0 && f) return;
  const [black, dark2, base, light3, warm, shine] = p;
  const u = Math.max(-1, Math.min(1, sway));
  const aft = 18 * u, up = 37 * u;
  if (!flecks && typeof document !== "undefined") pigment(c2);
  c2.save();
  c2.lineJoin = "round";
  c2.lineCap = "round";
  c2.translate(-8, -85);
  c2.scale(s2.mounted ? 0.98 : f ? 0.94 : 0.96, s2.mounted ? 0.54 : !suit && t === 0 ? 0.57 : 0.96);
  c2.translate(8, 85);
  const top = [-26, -87];
  const A = [-74, -3, -176 - aft, 3 - up, -180 - 0.57 * aft, 92 - up];
  const B = [-174 - aft, 75 - up, -117 - aft, 125 - up, -47, 106];
  const P = [-76, -8, -202 + aft * 0.38, 55 - up, -145 - 0.65 * aft, 146 - up * 0.77];
  const Q = [-115 - aft, 94 - up, -87 - aft, 165 - up, -39, 127];
  const tails = [-65, 19, -153 - aft, 114 - up, -86 - aft, 177 - up * 0.62];
  const fold = (start, lines, fill3, stroke, w = 1) => {
    c2.beginPath();
    c2.moveTo(...start);
    for (const points of lines) {
      if (points.length === 2) c2.lineTo(...points);
      else c2.bezierCurveTo(...points);
    }
    if (fill3) {
      c2.closePath();
      c2.fillStyle = fill3;
      c2.fill();
      if (flecks && typeof fill3 !== "string") {
        c2.fillStyle = flecks;
        c2.fill();
      }
    }
    if (stroke) {
      c2.lineWidth = w;
      c2.strokeStyle = stroke;
      c2.stroke();
    }
  };
  fold(top, [tails, [-58, 141, -38, 154, -10, 103], [9, 52, -11, -37, ...top]], ramp(c2, -132, 71, -45, 134, [light3, base, warm, black, dark2]), ink, 2);
  fold([-86 - aft, 177 - up * 0.62], [[-100 - aft, 126 - up, -68, 114, -34, 81], [-71, 104, -77, 144, -86 - aft, 177 - up * 0.62]], light3 + "4f");
  fold(top, [P, Q, [-16, 71, 9, -22, ...top]], ramp(c2, -147, 54, -72, 107, [black, dark2, warm, base, dark2]), ink, 2.5);
  fold(top, [A, B, [-12, 74, 6, -58, ...top]], ramp(c2, -123, -37, -79, 90, [black, base, light3, warm, dark2, black]), ink, 2.3);
  c2.save();
  c2.clip();
  fold([-35, -70], [[-69, -1, -173 - aft, 11 - up, -178 - 0.57 * aft, 85 - up], [-148 - aft, 30 - up, -73, -1, -35, -70]], shine + "83");
  fold([-180 - 0.57 * aft, 92 - up], [[-123 - aft, 21 - up, -77, 80, -25, -65], [-55, 28, -95, 19, -137 - aft, 32 - up]], black + "6d");
  fold([-33, -47], [[-58, 1, -91 - aft, 15 - up, -129 - aft, 45 - up], [-94 - aft, 21 - up, -77, 38, -33, -47]], light3 + "8b");
  fold([-137 - aft, 62 - up], [[-96 - aft, 31 - up, -70, 63, -39, -2], [-64, 39, -60, 65, -88, 68 - up]], black + "62");
  fold([-43, -29], [[-82, 12, -112 - aft, 34 - up, -139 - aft, 36 - up]], null, shine + "76", 1.6);
  fold([-107 - aft, 44 - up], [[-75 - aft, 14 - up, -51, 18, -40, -23]], null, shine + "51", 2.8);
  c2.restore();
  fold([-145 - 0.65 * aft, 146 - up * 0.77], [[-126 - aft, 64 - up, -80, 105, -36, 8], [-62, 71, -118 - aft, 72 - up, -145 - 0.65 * aft, 146 - up * 0.77]], light3 + "63");
  fold([-130 - 0.65 * aft, 128 - up * 0.77], [[-102 - aft, 89 - up, -62, 137, -31, 43]], null, shine + "5e", 2);
  fold([-170 - 0.57 * aft, 86 - up], [[-149 - aft, 83 - up, -101, 130 - up, -37, 99]], null, black + "92", 3);
  if (suit || t >= 2) {
    const line3 = water ? "#99dce8" : a.trim[2];
    fold([-171 - 0.57 * aft, 82 - up], [[-162 - aft, 17 - up, -73, -3, -39, -64]], null, line3 + "c2", 2.4);
    fold([-167 - 0.57 * aft, 80 - up], [[-154 - aft, 22 - up, -71, -1, -40, -61]], null, shine + "ab", 1);
    fold([-145 - 0.65 * aft, 138 - up * 0.77], [[-124 - aft, 94 - up, -76, 158 - up, -38, 115]], null, line3 + "ac", 2.6);
  }
  c2.restore();
}
function paintNeck(c2, s2) {
  const neck = s2.character === "female" ? ["#ae503a", "#f1a371", "#ffce9e", "#ffe3be"] : ["#873e2e", "#c17b55", "#e6ac82", "#ffce9e"];
  path2(c2, "M-13 -122L13 -119Q10 -101 18 -92L9 -78L-15 -97Z", ramp(c2, 2, -114, -4, -88, neck), "#4f2822", 1.6);
}
var fletching = [
  [225, 176, 1, "M188 160L196 152L201 153L204 143L210 146L210 141L215 144L215 137L220 139L221 134L226 136Q231 123 240 164L246 163L249 168L229 201L215 204L204 177Z"],
  [247, 207, 1.1, "M218 185L221 180L225 180L227 174L232 177L234 173L239 174L239 170L245 169L246 165L250 166L251 163L256 168L258 165L261 165L266 182L264 186L271 196L245 225L235 228L227 204Z"],
  [240, 185, 0.97, "M200 164L208 161L210 154L215 155L218 149L221 151L223 148L228 147L231 144L236 144L238 140L244 140L247 136L252 140L256 139L262 158L263 165L242 197L225 198Z"],
  [246, 207, 1.06, "M211 184L216 183L216 175L222 178L224 171L230 172L232 166L238 167L238 163L244 166L247 162L252 165L255 162L260 164L264 181L262 185L265 190L230 224L224 214L226 203Z"],
  [223, 185, 1.04, "M192 163L196 162L198 151L203 154L205 149L210 151L214 144L219 146L221 142L227 146L228 141L233 145L235 142L241 159L238 163L242 177L210 200L201 180Z"]
];
function paintQuiver(c2, s2) {
  if (s2.character !== "female") return;
  const [x, y, k, d] = fletching[s2.tier];
  c2.save();
  c2.translate(-52, -72);
  c2.scale(k, k);
  c2.translate(-x, -y);
  c2.clip(path2(c2, d));
  c2.drawImage(s2.sheet, 180, 125, 97, 110, 180, 125, 97, 110);
  c2.restore();
}

// v8/tack.mjs
var male = [
  [
    [209, 773, 251, 781, 196, 815, 331, 752, 396, 816, 430, 676, 452, 744, 453, 667],
    [193, 772, 237, 780, 179, 811, 311, 751, 385, 812, 427, 682, 450, 750, 451, 673],
    [195, 783, 241, 790, 181, 822, 315, 762, 387, 824, 431, 703, 453, 766, 454, 693]
  ],
  [
    [219, 778, 253, 781, 208, 810, 331, 751, 395, 814, 430, 676, 454, 742, 455, 666],
    [198, 773, 238, 778, 188, 809, 311, 750, 385, 811, 427, 682, 450, 750, 451, 673],
    [205, 781, 244, 788, 194, 817, 315, 760, 388, 822, 432, 700, 454, 764, 455, 690]
  ],
  [
    [211, 760, 253, 770, 198, 800, 327, 749, 395, 816, 429, 677, 452, 745, 453, 667],
    [198, 757, 239, 767, 180, 798, 311, 750, 385, 814, 427, 684, 451, 751, 452, 674],
    [202, 766, 245, 776, 188, 804, 315, 759, 389, 820, 431, 701, 454, 763, 454, 691]
  ],
  [
    [189, 769, 235, 783, 171, 804, 350, 779, 410, 819, 453, 692, 478, 749, 471, 686],
    [159, 765, 192, 777, 141, 807, 299, 778, 370, 820, 425, 695, 439, 762, 450, 687],
    [202, 780, 240, 791, 174, 816, 329, 787, 390, 827, 428, 715, 459, 775, 448, 706]
  ],
  [
    [197, 774, 246, 784, 185, 823, 330, 787, 404, 825, 424, 676, 448, 740, 453, 670],
    [195, 779, 245, 785, 183, 829, 326, 791, 391, 829, 427, 698, 459, 760, 452, 692],
    [207, 778, 263, 786, 198, 825, 343, 791, 410, 825, 436, 694, 465, 754, 464, 685]
  ]
];
var female = [
  [
    [228, 768, 277, 780, 208, 819, 391, 780, 440, 815, 471, 681, 498, 747, 500, 673],
    [231, 765, 267, 771, 213, 815, 359, 781, 429, 828, 467, 689, 494, 755, 495, 679],
    [216, 777, 251, 789, 199, 827, 351, 786, 410, 835, 435, 702, 460, 766, 460, 692]
  ],
  [
    [225, 774, 294, 783, 213, 829, 383, 780, 441, 810, 435, 694, 460, 750, 465, 681],
    [205, 772, 246, 778, 195, 837, 344, 781, 396, 811, 400, 705, 431, 755, 429, 691],
    [216, 772, 262, 780, 206, 841, 360, 782, 415, 814, 413, 709, 444, 763, 442, 695]
  ],
  [
    [225, 788, 282, 804, 199, 851, 397, 800, 456, 834, 455, 700, 482, 760, 487, 686],
    [216, 783, 262, 802, 177, 845, 368, 796, 424, 833, 435, 717, 466, 776, 469, 703],
    [218, 788, 260, 808, 182, 859, 361, 803, 422, 837, 427, 712, 457, 769, 460, 697]
  ],
  [
    [229, 780, 294, 788, 214, 838, 388, 780, 447, 811, 439, 694, 466, 751, 468, 680],
    [221, 779, 263, 788, 203, 830, 359, 781, 414, 811, 407, 696, 440, 751, 441, 681],
    [224, 777, 267, 787, 209, 831, 363, 782, 421, 814, 417, 700, 449, 756, 451, 685]
  ],
  [
    [223, 770, 283, 777, 208, 833, 380, 779, 438, 815, 434, 693, 461, 749, 465, 682],
    [198, 769, 248, 776, 191, 839, 344, 776, 405, 813, 408, 695, 440, 752, 441, 685],
    [220, 776, 262, 785, 207, 842, 354, 780, 422, 815, 422, 698, 453, 754, 456, 687]
  ]
];
var commonWing = [
  [326, 738, 303, 789, 291, 821, 321, 811],
  [307, 736, 289, 784, 279, 819, 311, 811],
  [309, 748, 291, 799, 282, 832, 313, 824]
];
var wings = [
  [
    commonWing,
    commonWing,
    [[320, 737, 306, 787, 295, 818, 317, 809], [308, 734, 294, 787, 283, 817, 308, 810], [308, 745, 296, 799, 289, 826, 311, 821]],
    [[343, 743, 320, 792, 305, 822, 344, 815], [294, 748, 272, 792, 263, 825, 294, 818], [325, 752, 306, 807, 296, 835, 327, 829]],
    [[313, 716, 303, 757, 294, 786, 314, 781], [304, 722, 299, 765, 290, 793, 307, 788], [317, 716, 314, 763, 309, 789, 324, 783]]
  ],
  [
    [[382, 747, 356, 786, 343, 819, 376, 822], [354, 754, 341, 788, 323, 813, 350, 821], [345, 764, 332, 792, 318, 831, 345, 835]],
    [[358, 733, 349, 782, 337, 817, 366, 823], [320, 736, 313, 790, 300, 827, 323, 833], [336, 738, 329, 795, 316, 832, 340, 839]],
    [[375, 759, 358, 799, 343, 834, 373, 841], [346, 763, 328, 812, 312, 837, 343, 843], [339, 769, 329, 823, 314, 845, 342, 852]],
    [[364, 738, 350, 791, 339, 824, 367, 830], [337, 738, 322, 790, 307, 825, 333, 828], [339, 741, 329, 794, 315, 831, 343, 837]],
    [[350, 733, 345, 781, 325, 822, 356, 830], [320, 731, 308, 782, 295, 821, 321, 827], [338, 736, 328, 782, 309, 827, 336, 835]]
  ]
];
var oxblood = {
  edge: "#311511",
  deep: "#441b15",
  shade: "#792d1d",
  body: "#9d4725",
  light: "#d78042",
  cloth: "#98351d",
  gem: ["#ffdf88", "#ce4a22", "#702014", "#210e09"]
};
var jade = {
  edge: "#081e23",
  deep: "#08292d",
  shade: "#06454a",
  body: "#11686b",
  light: "#44a18e",
  cloth: "#1c9d94",
  gem: ["#edfff2", "#86ecc7", "#369284", "#063436"]
};
var bronze = ["#7e4219", "#edaf56", "#fff4bd", "#c87a2a", "#6c3618", "#f7ca76"];
var dark = "#351807";
var pale = "#fff1b9";
var gold = "#f9c573";
var tau = Math.PI * 2;
function metal(c2, x, y, X, Y, stops = bronze) {
  const g2 = c2.createLinearGradient(x, y, X, Y);
  stops.forEach((color, i) => g2.addColorStop(i / (stops.length - 1), color));
  return g2;
}
function shape(c2, d, fill3, stroke, w = 1) {
  const curve = new Path2D(d);
  if (fill3) {
    c2.fillStyle = fill3;
    c2.fill(curve);
  }
  if (stroke) {
    c2.strokeStyle = stroke;
    c2.lineWidth = w;
    c2.stroke(curve);
  }
}
function dot(c2, x, y, r, fill3, ry = r) {
  c2.fillStyle = fill3;
  c2.beginPath();
  c2.ellipse(x, y, r, ry, 0, 0, tau);
  c2.fill();
}
function nail(c2, x, y, r = 1.8) {
  dot(c2, x + 0.4, y + 0.6, r + 0.7, dark);
  dot(c2, x, y, r, "#d4863c");
  dot(c2, x - 0.22 * r, y - 0.28 * r, r * 0.62, pale);
}
function boss(c2, p, x, y, r, aspect = 1) {
  c2.save();
  c2.translate(x, y);
  c2.scale(r / 12, r * aspect / 12);
  dot(c2, 0, 1, 13, p.edge);
  dot(c2, 0, 0, 12, metal(c2, -8, -12, 7, 11));
  dot(c2, 0, 0, 9.3, "#743616");
  for (let i = 0; i < 10; i++) {
    c2.rotate(tau / 10);
    dot(c2, 0, 8.8, 1.45, gold, 2.1);
  }
  dot(c2, 0, 0, 7.8, dark);
  dot(c2, 0, 0, 7.1, metal(c2, 2, 7, 0, -6));
  dot(c2, 0, 0, 5.9, metal(c2, -4, -6, 3, 7, p.gem));
  dot(c2, -2.5, -2.4, 2, "#fffbd4", 1.25);
  dot(c2, 2.8, 2.6, 0.84, pale);
  c2.restore();
}
function fringe(c2, p, x, y, k, angle2) {
  c2.save();
  c2.translate(x, y);
  c2.rotate(angle2);
  c2.scale(k, k);
  const cord2 = metal(c2, -9, 0, 10, 0, [p.deep, p.body, p.light, p.cloth, p.shade, p.deep]);
  shape(c2, "M0 -5 L0 8", null, dark, 3.4);
  shape(c2, "M0 -5 L0 8", null, gold, 1.3);
  shape(c2, "M-3 6 Q-8 14 -10 34 Q-7 33 -6 32 L-7 36 Q-2 38 2 37 L4 34 L4 37 L10 34 Q7 14 3 6Z", cord2, p.edge, 1.4);
  for (const n of [-7, -4, -1, 3, 7]) shape(c2, "M" + n * 0.3 + " 9 Q" + n * 0.72 + " 22 " + n + " 34", null, n % 2 ? p.light : p.deep, 0.8);
  shape(c2, "M-4 9 L-3 4 L0 1 L3 4 L4 9 Q0 12 -4 9Z", metal(c2, -4, 5, 4, 6), dark);
  nail(c2, 0, 0, 2.7);
  c2.restore();
}
var scroll = "M9 34 C13 25 26 32 26 22 C26 16 18 16 18 21 C18 24 23 24 22 21 M10 28 C6 15 20 7 29 15 C39 22 29 35 20 34 Q13 34 13 39 M19 40 C29 41 33 33 43 35 C53 38 47 44 43 40 M33 29 C36 23 48 30 49 21 C49 12 38 12 39 18 C40 21 44 20 44 18 M33 14 Q40 6 49 11";
function crane(c2) {
  const g2 = metal(c2, 14, 9, 32, 45, ["#fff4bb", "#e9a73d", "#fff0a8", "#cd7f32", "#ffe3a5"]);
  shape(c2, "M16 31 Q32 28 33 23 C35 18 30 16 35 12 Q40 8 42 13 L49 16 L41 15 Q38 14 38 18 C42 28 31 36 16 31Z", g2, dark, 1.35);
  shape(c2, "M30 29 Q15 25 11 9 Q18 14 24 15 L18 8 Q32 14 33 26 Z", g2, dark, 1);
  shape(c2, "M31 28 Q21 23 16 16 M31 26 L24 17 M27 29 Q14 27 11 22", null, "#84461c", 1.15);
  shape(c2, "M22 31 Q12 33 10 41 Q17 34 26 33 Q23 38 17 41 Q26 41 32 33", g2);
  shape(c2, "M33 31 L40 35 L40 40 M36 29 L44 33 L46 37", null, g2, 1.3);
  dot(c2, 39, 12.4, 1, dark);
  dot(c2, 36, 10.6, 1.5, "#da4c1f");
  shape(c2, "M5 11 Q7 5 13 7 M39 42 C45 42 51 40 51 35 C51 30 46 30 46 32", null, g2, 1.6);
}
function skirt(c2, p, a) {
  const [x, y, X, Y, u, v] = a;
  c2.save();
  c2.transform((X - x) / 58, (Y - y) / 58, (u - x) / 52, (v - y) / 52, x, y);
  const cloth = metal(c2, 6, -2, 10, 52, [p.deep, p.shade, p.body, p.shade, p.deep]);
  const hem = metal(c2, 0, 8, 52, 35);
  shape(c2, "M0 0 Q27 4 57 0 L58 48 Q56 54 4 53 Q-1 52 0 45Z", "#1e0f0e9c", p.edge, 3.4);
  shape(c2, "M0 0 Q26 5 57 0 L56 45 Q54 52 4 50 Q0 50 0 45Z", cloth, hem, 2.6);
  shape(c2, "M4 3 L4 44 Q6 49 52 44 L53 3", null, p.light, 1.3);
  for (let i = 7; i < 54; i += 6) nail(c2, i, 48 - 0.04 * i, 1.12);
  if (p === jade) crane(c2);
  else {
    shape(c2, scroll, null, p.deep, 3.5);
    c2.translate(0, -1.3);
    shape(c2, scroll, null, "#f39b57", 1.6);
  }
  nail(c2, 5, 6, 2);
  nail(c2, 51, 6, 2);
  c2.restore();
  fringe(c2, p, u + 7, v - 1, 0.68, 0.2);
}
function strap(c2, p, x, y, X, Y, h, bend, fancy = false) {
  c2.save();
  c2.translate(x, y);
  c2.rotate(Math.atan2(Y - y, X - x));
  const l = Math.hypot(X - x, Y - y);
  const d = "M0 0 Q" + l * 0.5 + " " + bend + " " + l + " 0";
  const leather2 = metal(c2, 0, -h * 0.5, 0, h * 0.73, [p.deep, p.body, p.light, p.body, p.shade, p.deep]);
  c2.lineCap = "butt";
  shape(c2, d, null, p.edge, h + 3.5);
  shape(c2, d, null, metal(c2, 0, 0, l, 0), h + 1.1);
  shape(c2, d, null, leather2, h - 2.8);
  if (fancy) {
    for (let i = 14; i < l - 8; i += 17) {
      const f = i / l;
      nail(c2, i, 2 * f * (1 - f) * bend, h * 0.135);
    }
    c2.translate(l * 0.52, bend * 0.47);
    c2.scale(h / 22, h / 22);
    const curl = "M-23 1 Q-12 -5 -9 0 Q-6 6 0 6 Q7 6 10 1 C15 -7 4 -8 3 -3 C3 0 6 1 7 -2 M-11 -4 Q-5 -7 -2 -3 Q3 4 -3 3 M12 3 Q17 -1 23 0";
    shape(c2, curl, null, p.deep, 3);
    c2.translate(0, -1);
    shape(c2, curl, null, gold, 1.45);
  }
  c2.restore();
}
function frontRoll(c2, p, wing, a) {
  const [x, y, u, v, l, b, r, t] = wing;
  const [sx, sy] = a.slice(6, 8);
  strap(c2, p, x + 1, y + 5, sx, sy, 10, 2);
  const flap = `M${x - 2} ${y + 5} Q${u} ${v} ${l} ${b} Q${(l + r) * 0.5} ${Math.max(b, t) + 5} ${r} ${t} Q${r + 3} ${v - 6} ${x + 4} ${y + 4}Z`;
  const edge = metal(c2, x, y, r, t);
  shape(c2, flap, metal(c2, l, b - 4, r, t, [p.deep, p.shade, p.body, p.light, p.body, p.deep]), dark, 4.5);
  shape(c2, flap, null, edge, 2.2);
  const mid = (l + r) * 0.5;
  c2.save();
  c2.clip(new Path2D(flap));
  shape(c2, "M" + (x + 2) + " " + (y + 7) + " Q" + (u + 2) + " " + v + " " + (l + 4) + " " + (b - 3) + " Q" + mid + " " + (b - 1) + " " + (r - 2) + " " + (t - 3), null, pale, 1);
  const size = Math.min(7, (r - l) * 0.24);
  const cy = (t + b) * 0.5 - 13;
  nail(c2, x + 1, y + 10, 2.6);
  boss(c2, p, mid + 2, cy, size, 1.15);
  for (let i = 0; i < 3; i++) nail(c2, mid + (i - 1) * 6, cy + 10, 1.2);
  c2.restore();
}
function collar(c2, p, a, longFringe) {
  const [x, y, X, Y] = a.slice(6, 10);
  const h = x > 340 ? 21 : 16;
  strap(c2, p, X, Y, X + 12, Y - 18, 9, 1);
  strap(c2, p, x, y, X, Y, h, 4, true);
  fringe(c2, p, x - 2, y + 9, 0.87, 0.14);
  boss(c2, p, x, y, 9, 1.15);
  c2.save();
  c2.translate(X, Y);
  fringe(c2, p, -3, 16, longFringe ? 1.31 : 0.89, 0.22);
  const glint = metal(c2, -11, -15, 12, 18);
  shape(c2, "M0 -22 Q5 -16 13 -11 Q12 3 15 7 Q4 10 0 21 Q-6 11 -14 8 L-13 -10 Q-6 -13 0 -22Z", glint, dark, 1.7);
  shape(c2, "M0 -18 Q17 -6 9 7 L0 15 L-10 7 Q-15 -5 0 -18Z", p.shade, dark, 1.6);
  boss(c2, p, 0, -1, 11, 1.19);
  nail(c2, 0, -17, 1.4);
  nail(c2, 0, 15, 1.66);
  c2.restore();
}
function bridle(c2, p, a) {
  const [x, y, X, Y, bx, by] = a.slice(10);
  strap(c2, p, x, y, bx, by, 6, -2);
  strap(c2, p, x, y, X - 2, Y - 6, 7, 1);
  strap(c2, p, X - 2, Y - 6, Math.min(X + 26, 507), Y - 16, 6, -4);
  nail(c2, X - 3, Y - 8, 3.4);
  nail(c2, x + (X - x) * 0.52, y + (Y - y) * 0.47, 2.3);
  c2.save();
  c2.translate(x, y);
  if (p === jade) {
    shape(c2, "M-1 -2 Q-12 -6 -29 4 Q-19 3 -13 6 Q-22 8 -26 15 Q-8 10 -4 5Z", metal(c2, -20, -4, -12, 12, [p.light, p.body, p.deep]), dark, 1.6);
    shape(c2, "M-5 0 Q-15 0 -23 3 M-6 4 L-19 11", null, gold, 1);
  }
  fringe(c2, p, -5, 6, 0.56, 0.32);
  boss(c2, p, 0, 0, 8.5, 1.13);
  c2.restore();
}
function draw(c2, a, p, gender, tier, pose) {
  c2.lineJoin = c2.lineCap = "round";
  const [x, y] = a;
  const end = Math.max(112, x - 59);
  const offset = gender === 0 && tier === 4 ? -19 : gender && tier ? -9 : 0;
  strap(c2, p, end, y + 28 + offset, x + 5, y + 7, 12, 4, true);
  fringe(c2, p, end + 6, y + 29 + offset, 0.77, 0.27);
  boss(c2, p, end + 6, y + 25 + offset, 7);
  skirt(c2, p, a);
  frontRoll(c2, p, wings[gender][tier][pose], a);
  collar(c2, p, a, !gender && tier === 3);
  bridle(c2, p, a);
  c2.globalCompositeOperation = "source-atop";
  c2.fillStyle = metal(c2, 0, 664, 0, 866, ["#fff3cb10", "#30211b17", "#080f171e", "#2e1c0b4b"]);
  c2.fillRect(100, 636, 412, 280);
  c2.globalCompositeOperation = "destination-over";
  c2.shadowColor = "#210c09ad";
  c2.shadowBlur = 7;
  c2.shadowOffsetY = 4;
  c2.drawImage(c2.canvas, 100, 636, 412, 280);
}
function paintTack(c2, s2, pose) {
  const mount2 = s2.gear?.mount;
  if (!s2.mounted || mount2 !== "saddle" && mount2 !== "cloud") return;
  const rider = s2.character === "female";
  const anchors = (rider ? female : male)[s2.tier]?.[pose];
  if (!anchors) return;
  const canvas2 = document.createElement("canvas");
  canvas2.width = 824;
  canvas2.height = 560;
  const ctx = canvas2.getContext("2d");
  ctx.setTransform(2, 0, 0, 2, -200, -1272);
  draw(ctx, anchors, mount2 === "cloud" ? jade : oxblood, Number(rider), s2.tier, pose);
  c2.drawImage(canvas2, 512 * pose + 100, 636, 412, 280);
}

// v8/roots.mjs
var foot = {
  female: [
    [238, 262, 487, 1, "M87 303L136 314L193 301L210 271L210 259L277 259L331 305L352 352L410 443L408 491L95 491Z"],
    [266, 273, 489, 0.99, "M102 483L143 412L167 380L172 369L167 357L155 343L162 331L199 312L208 303L204 301L227 287L236 269L300 269L345 309L368 345L436 414L452 495L93 495Z"],
    [276, 269, 502, 0.95, "M153 423L159 382L150 367L156 352L150 343L190 320L216 306L232 298L244 265L309 265L355 312L395 367L468 453L491 506L69 506L113 455Z"],
    [266, 268, 490, 0.99, "M100 476L150 414L176 364L144 358L163 332L187 321L193 312L211 299L223 287L231 264L310 264L334 296L376 345L428 411L451 494L99 494Z"],
    [265, 254, 485, 1, "M90 479L184 366L175 347L168 339L169 330L152 321L183 304L216 277L229 250L298 250L339 292L382 362L464 491L92 491Z"]
  ],
  male: [
    [235, 282, 468, 1.02, "M39 477L90 365L82 321L161 314L194 296L195 278L273 278L326 350L418 459L428 476Z"],
    [235, 279, 473, 1, "M49 476L90 306L177 298L195 275L274 275L332 352L404 446L412 478Z"],
    [235, 277, 473, 1, "M81 476L120 339L196 273L273 273L339 346L413 474L413 477Z"],
    [269, 284, 462, 1.1, "M115 467L180 353L179 345L181 340L206 298L216 281L305 281L373 345L370 374L381 469Z"],
    [246, 263, 465, 1.08, "M70 470L68 339L151 317L200 271L205 259L283 259L341 332L361 342L402 374L417 472Z"]
  ]
};
var ride = {
  female: [
    [281, 689, 1004, 0.91, 2, "M-5 790L50 780L89 712L177 687L219 699L251 686L310 686L337 690L387 656L420 665L436 666L447 647L496 633L512 682L512 1018L37 1018L37 941L-5 928Z"],
    [258, 690, 994, 1, 1, "M9 1016L15 802L72 748L114 750L174 761L208 725L234 687L290 687L305 698L373 666L403 657L425 636L479 640L501 694L501 1016Z"],
    [291, 699, 1018, 0.89, 1, "M-8 1024L-8 815L82 759L122 758L177 767L225 732L260 696L320 696L335 707L388 667L438 660L462 643L520 648L520 790L478 801L476 921L518 1024Z"],
    [268, 695, 994, 0.98, 1, "M18 1024L18 806L67 749L116 748L170 757L182 763L215 725L243 692L302 692L321 701L391 661L414 654L436 635L504 637L504 1024Z"],
    [259, 693, 994, 1, 1, "M15 1016L15 809L80 751L116 746L165 762L195 730L231 690L286 690L306 704L355 665L393 662L436 636L505 635L505 1016Z"]
  ],
  male: [
    [262, 702, 994, 0.96, 2, "M-8 1010L-8 772L91 719L187 728L229 699L287 699L320 710L356 688L387 675L413 664L494 652L510 1010Z"],
    [258, 699, 994, 0.96, 2, "M-8 1010L-8 772L105 720L180 733L226 696L291 696L318 708L364 681L387 674L415 663L494 655L510 1010Z"],
    [260, 699, 994, 0.96, 2, "M-8 1010L-8 772L105 720L173 731L231 696L289 696L318 707L358 683L387 675L410 664L494 653L510 1010Z"],
    [275, 707, 994, 0.9, 2, "M-45 1010L-45 855L57 738L126 754L186 745L235 704L306 704L338 715Q385 664 424 679L430 682L436 679L446 669L500 663L510 1010Z"],
    [274, 685, 994, 0.9, 2, "M-31 1010L-31 831L56 709L138 721L200 704L242 682L303 682L334 703Q393 644 432 662L439 665L450 658L521 641L521 1010Z"]
  ]
};
function mane(c2, s2) {
  const { tier: t, character, sheet: sheet3 } = s2;
  const f = character === "female";
  if (!f && t >= 3) return;
  let x, y, w, h, dx2, dy, dw, dh, edge;
  if (!f) {
    x = 385;
    y = 641;
    w = 43;
    h = 103;
    dx2 = 325;
    dy = 656;
    dw = 103;
    dh = 105;
    edge = "M327 725Q333 681 377 648L420 661Q418 699 404 715L408 706Q395 718 394 727L394 720Q378 734 374 748L373 742L355 756L328 729Z";
  } else if (t === 0) {
    x = 430;
    y = 630;
    w = 41;
    h = 87;
    dx2 = 375;
    dy = 647;
    dw = 69;
    dh = 87;
    edge = "M377 690L399 640L439 647L441 658L439 669L408 688L388 702Z";
  } else {
    x = t === 2 ? 412 : 380;
    y = t === 2 ? 632 : 626;
    w = t === 2 ? 43 : 53;
    h = 114;
    dx2 = t === 2 ? 356 : 320;
    dy = t === 2 ? 644 : 638;
    dw = t === 2 ? 97 : 94;
    dh = 118;
    edge = t === 2 ? "M356 707Q367 666 412 640L453 639L453 671Q432 701 407 753L384 750Z" : "M320 704Q330 665 374 641L418 642L414 677Q385 694 370 743L348 739Z";
  }
  const lock = document.createElement("canvas");
  lock.width = 2 * dw;
  lock.height = 2 * dh;
  const m = lock.getContext("2d");
  m.scale(2, 2);
  m.translate(-dx2, -dy);
  m.fillStyle = "#000";
  m.shadowBlur = 12;
  m.shadowColor = "#000";
  const shape2 = new Path2D(edge);
  m.fill(shape2);
  m.shadowBlur = 0;
  m.globalCompositeOperation = "source-in";
  m.drawImage(sheet3, x, y, w, h, dx2, dy, dw, dh);
  m.globalCompositeOperation = "destination-in";
  const g2 = m.createLinearGradient(dx2, 0, dx2 + dw, 0);
  g2.addColorStop(0, "#0000");
  g2.addColorStop(0.1, "#000");
  g2.addColorStop(0.86, "#000");
  g2.addColorStop(1, "#0000");
  m.fillStyle = g2;
  m.fillRect(dx2, dy, dw, dh);
  if (!f) {
    const lower = m.createLinearGradient(351, 729, 368, 746);
    lower.addColorStop(0, "#000");
    lower.addColorStop(0.55, "#000");
    lower.addColorStop(1, "#0000");
    m.fillStyle = lower;
    m.fillRect(dx2, dy, dw, dh);
  }
  c2.drawImage(lock, dx2, dy, dw, dh);
  c2.save();
  const head = f ? [[436, 664], [417, 653], [452, 662], [423, 656], [424, 656]][t] : [426, 671];
  c2.translate(...head);
  const glint = f ? t === 0 ? "#86614a" : "#ddc1a7" : "#fff4d9";
  const shade = f ? t === 0 ? "#312120" : "#70635e" : "#c4af9d";
  for (let j = 0; j < 5; j++) {
    c2.save();
    c2.rotate(-0.025 * j);
    c2.translate(-j * 10, Math.max(-5, j * (j - 3) * 1.7) + (j % 2 ? 3 : 0));
    c2.fillStyle = shade;
    c2.globalAlpha = 0.67;
    c2.fill(new Path2D("M-2 3Q-18 -17 -43 -4Q-32 -7 -26 -2Q-12 4 -2 3Z"));
    c2.fillStyle = glint;
    c2.globalAlpha = 0.5;
    c2.fill(new Path2D("M-4 0Q-20 -15 -43 -4Q-25 -11 -4 0Z"));
    c2.restore();
  }
  c2.restore();
  if (f && t !== 0 && t !== 2) {
    c2.save();
    const line3 = new Path2D(t === 4 ? "M306 702Q340 746 431 754" : t === 1 ? "M309 707Q343 757 432 755" : "M322 708Q353 755 438 752");
    c2.lineCap = "round";
    c2.lineWidth = 5;
    c2.strokeStyle = "#2b1a17";
    c2.stroke(line3);
    c2.lineWidth = 2.5;
    c2.strokeStyle = t === 4 ? "#59566a" : "#7b4d33";
    c2.stroke(line3);
    c2.restore();
  }
}
var cache = /* @__PURE__ */ new WeakMap();
function compose(s2) {
  const { mounted, character, tier, sheet: sheet3 } = s2;
  const [x, y, base, sx] = mounted ? ride[character][tier] : foot[character][tier];
  const [col, edge] = mounted ? ride[character][tier].slice(4) : [2, foot[character][tier][4]];
  const belt2 = mounted ? 188 : 264;
  const layer = document.createElement("canvas");
  layer.width = 1024;
  layer.height = 800;
  const c2 = layer.getContext("2d");
  c2.scale(2, 2);
  c2.translate(256, belt2 - 112);
  c2.scale(sx, (506 - belt2) / (base - y));
  c2.translate(-x, -y);
  c2.imageSmoothingQuality = "high";
  c2.save();
  c2.clip(new Path2D(edge));
  c2.drawImage(sheet3, -col * 512, 0, 1536, 1024);
  c2.restore();
  if (mounted) {
    mane(c2, s2);
    c2.translate(-col * 512, 0);
    paintTack(c2, s2, col);
  }
  return layer;
}
function drawRoots(c2, s2) {
  const token = [s2.character, s2.tier, s2.mounted, s2.gear?.mount].join("|");
  let item = cache.get(s2);
  if (item?.token !== token) {
    item = { token, layer: compose(s2) };
    cache.set(s2, item);
  }
  c2.drawImage(item.layer, 0, 112, 512, 400);
}

// v8/headgear.mjs
var sizes = { female: [99, 88, 109, 94, 93], male: [100, 100, 100, 112, 107] };
var pitches = { female: [0, 1, 0, 1, 0], male: [0, 0, 0, 2, 1] };
var dx = { female: [13, 16, 13, 12, 12], male: [9, 9, 9, 10, 8] };
var fitted = (s2) => s2.gear.helmet === "plume" || s2.gear.helmet === "helm";
function mount(c2, s2, eyeX, eyeY) {
  const scale = sizes[s2.character][s2.tier] / 100;
  c2.translate(eyeX + dx[s2.character][s2.tier], eyeY - 2);
  c2.rotate(pitches[s2.character][s2.tier] * Math.PI / 180);
  c2.scale(1.13 * scale, 1.055 * scale);
  c2.translate(-175, -128);
  c2.scale(212 / 435, 173 / 355);
}
var inner;
function clipHelmet(c2, s2, eyeX, eyeY) {
  if (!fitted(s2)) return;
  const t = c2.getTransform();
  mount(c2, s2, eyeX, eyeY);
  inner ?? (inner = new Path2D("M213 228 Q223 145 295 142 Q355 149 384 195 C410 211 432 236 425 262 Q424 251 417 244 Q424 265 411 278 Q416 273 416 266 Q415 283 408 291 Q409 280 406 279 Q403 297 393 313 L444 453 H230 Z"));
  c2.clip(inner);
  c2.setTransform(t);
}
function paintHeadgear(c2, s2, eyeX, eyeY) {
  if (!fitted(s2)) return;
  c2.save();
  mount(c2, s2, eyeX, eyeY);
  c2.drawImage(s2.regalia, 0, s2.gear.helmet === "plume" ? 60 : 572, 435, 355, 0, 0, 435, 355);
  c2.restore();
}

// v8/portrait.mjs
var heads = {
  female: [
    [209, 155, 228, 121, 181, 54, 1.02, "M0 209H99Q110 181 106 147L156 127Q174 156 195 155", "L198 151Q209 155 220 165L221 156Q233 161 239 160L284 150"],
    [224, 182, 236, 157, 190, 96, 1.18, "M0 234H132Q119 199 140 168Q144 162 151 162L146 168Q158 159 170 158L166 161L179 156Q180 169 190 174L187 174Q194 180 210 182", "L215 182Q225 186 232 193L234 185Q245 190 251 188L309 161"],
    [230, 155, 246, 121, 198, 60, 0.98, "M0 232H109L117 147L172 128Q188 160 209 159", "L218 155Q228 158 240 166L241 156Q248 161 257 161L303 150"],
    [225, 182, 243, 154, 190, 95, 1.06, "M0 223H124L129 180L178 155Q194 183 210 182", "L215 182Q225 185 235 193L236 185Q247 191 258 190L300 164"],
    [210, 165, 226, 141, 184, 87, 1.09, "M0 172L106 141L146 125Q164 148 194 157", "L200 159Q209 166 220 171L221 171Q229 175 236 174L285 147"]
  ],
  male: [
    [179, 164, 211, 127, 151, 59, 0.98, "M0 121L51 124L99 118L129 120Q129 142 146 151L142 151L155 164", "L164 163Q177 169 191 179L193 167Q210 173 216 170L252 153"],
    [179, 164, 209, 126, 151, 59, 0.98, "M0 121L51 124L99 118L129 120Q129 142 146 151L142 151L155 164", "L163 161Q177 167 191 179L193 166Q210 173 216 170L253 153"],
    [180, 165, 210, 126, 151, 59, 0.98, "M0 121L51 124L99 118L129 120Q129 142 146 151L142 151L155 166", "L166 163Q178 167 191 177L193 167Q210 174 216 171L255 153"],
    [179, 174, 212, 141, 148, 63, 0.96, "M0 176L65 136L107 138Q130 159 143 164L157 167", "L164 169Q178 173 194 181L196 182Q208 186 217 186L271 161"],
    [176, 154, 196, 119, 147, 50, 1, "M0 157L44 145L110 125L133 138L153 143", "L161 148Q175 153 189 162L190 160Q200 162 207 161L212 157L218 148L250 138"]
  ]
};
var crops = /* @__PURE__ */ new WeakMap();
function hair(c2, x, y, sway, t, col) {
  const red2 = col === "plume", blue = col === "helm";
  const fabric = blue ? "#345aa1" : red2 ? "#bc2221" : "#763128";
  const shine = blue ? "#a9d8ff" : red2 ? "#ffae58" : "#efb781";
  const dark2 = blue ? "#131c50" : red2 ? "#471320" : "#36181a";
  c2.save();
  c2.translate(x, y);
  for (let i = 0; i < 5; i++) {
    const drift = 13 * Math.sin(t * 2.6 + i * 0.61);
    const tip = -107 - 9 * i - 5 * sway;
    const end = 66 + 17 * i + drift - 47 * sway;
    c2.beginPath();
    c2.moveTo(0, 2);
    c2.bezierCurveTo(-65, 8, -47, end - 36, tip, end);
    c2.bezierCurveTo(tip + 59, end - 3, -45, 24, 1, 8);
    c2.fillStyle = ["#291e22d9", "#4a3330de", "#21191de3", "#2d2023d6", "#3c2b29e4"][i];
    c2.fill();
    c2.strokeStyle = "#21181dbd";
    c2.lineWidth = 1;
    c2.stroke();
    for (let j = 0; j < 4; j++) {
      c2.beginPath();
      c2.moveTo(-4, 7);
      c2.bezierCurveTo(-64, 5 + j * 4, -55 - j * 9, end - 35 + j * 6, tip - 6 + j * 4, end - 4 + j * 2.5);
      c2.lineWidth = 0.65 + j * 0.13;
      c2.strokeStyle = ["#402729a3", "#27151ab6", "#352421bc", "#a96637aa"][j];
      c2.stroke();
    }
    c2.beginPath();
    c2.moveTo(-9, 9);
    c2.bezierCurveTo(-47, 16, -67, end - 28, tip + 9, end - 4);
    c2.strokeStyle = i === 1 ? "#bc8465a6" : "#906550a0";
    c2.lineWidth = i % 2 + 1;
    c2.stroke();
  }
  c2.restore();
  stream(c2, x, y, 146, 80 - 50 * sway, 2.3, 4, t, 10, fabric, dark2, shine);
  stream(c2, x, y + 4, 133, 126 - 60 * sway, 0.5, 9, t, 6, fabric, dark2, shine);
}
function stream(c2, x, y, span, rise2, a, b, t, w, fg, shadow, glint) {
  c2.save();
  c2.translate(x, y);
  const at = (i, h) => {
    const u = i / 16, wind = u * Math.sin(t * 3.1 - 5 * u + a);
    return [-u * span, Math.sin(u * 2.7) * b + wind * 11 + u * rise2 + u * u * 10 * Math.sin(8 * u - t * 3.6) + h * w * (0.55 + u * 0.47)];
  };
  c2.beginPath();
  c2.moveTo(0, 0);
  for (let i = 0; i <= 16; i++) c2.lineTo(...at(i, -0.55));
  c2.lineTo(...at(14.5, 0.06));
  for (let i = 16; i >= 0; i--) c2.lineTo(...at(i, 0.48));
  const color = c2.createLinearGradient(0, 0, -span, 0);
  color.addColorStop(0, shadow);
  color.addColorStop(0.37, fg);
  color.addColorStop(0.66, shadow);
  color.addColorStop(0.94, fg);
  c2.closePath();
  c2.fillStyle = color;
  c2.fill();
  c2.strokeStyle = shadow;
  c2.lineWidth = 1.1;
  c2.stroke();
  c2.beginPath();
  for (let i = 0; i <= 16; i++) c2.lineTo(...at(i, -0.37));
  c2.strokeStyle = glint;
  c2.lineWidth = 1.1;
  c2.stroke();
  c2.restore();
}
function poseHead(c2, s2, p) {
  const def = heads[s2.character][s2.tier];
  const [nx, ny, , , , , scale, nape, jaw] = def;
  let edge = crops.get(def);
  if (!edge) {
    const split = "M" + (nx - 40) + " 0V" + (ny - 36) + "L" + (nx - 19) + " " + (ny - 15) + "L" + (nx - 14) + " " + (ny + 10);
    edge = {
      outline: new Path2D(nape + jaw + "V0H0Z"),
      behind: new Path2D(split + "L0 260V0Z"),
      front: new Path2D("M" + (nx - 42) + " 0V" + (ny - 36) + "L" + (nx - 21) + " " + (ny - 15) + "L" + (nx - 16) + " " + (ny + 10) + "L320 260V0Z")
    };
    crops.set(def, edge);
  }
  c2.translate(...p.head);
  c2.rotate(p.spine + p.tilt);
  c2.scale(scale, scale);
  c2.translate(-nx, -ny);
  return edge;
}
function paintHair(c2, s2, p, t) {
  const [, , ex, ey, hx, hy] = heads[s2.character][s2.tier];
  c2.save();
  const edge = poseHead(c2, s2, p);
  if (fitted(s2)) clipHelmet(c2, s2, ex, ey);
  else if (s2.character === "female" || s2.tier >= 3) hair(c2, hx, hy, p.sway, t, s2.gear.helmet);
  else stream(c2, hx, hy, 146, 63 - p.sway * 37, 0, 14, t, 7, "#5b7597", "#222439", "#d9e8ff");
  c2.clip(edge.outline);
  c2.clip(edge.behind);
  c2.drawImage(s2.sheet, 80, 0, 320, 240, 0, 0, 320, 240);
  c2.restore();
}
function paintFace(c2, s2, p) {
  const [, , ex, ey, , , scale] = heads[s2.character][s2.tier];
  const female2 = s2.character === "female";
  c2.save();
  const edge = poseHead(c2, s2, p);
  c2.save();
  clipHelmet(c2, s2, ex, ey);
  c2.clip(edge.outline);
  c2.clip(edge.front);
  c2.drawImage(s2.sheet, 80, 0, 320, 240, 0, 0, 320, 240);
  c2.save();
  c2.translate(ex, ey);
  const unit = 1 / scale;
  c2.scale(unit, unit);
  c2.lineCap = "round";
  c2.beginPath();
  c2.moveTo(-11, -2.4);
  c2.quadraticCurveTo(-4, -10.4, 6, -3.3);
  c2.strokeStyle = "#35141cac";
  c2.lineWidth = 1.45;
  c2.stroke();
  c2.beginPath();
  c2.arc(-1.7, -1.8, 1.14, 0, Math.PI * 2);
  c2.fillStyle = "#fff9d9";
  c2.fill();
  c2.beginPath();
  c2.arc(1.4, 2.75, 0.75, 0, Math.PI * 2);
  c2.fillStyle = "#ffdb8f";
  c2.fill();
  if (female2) {
    c2.beginPath();
    c2.moveTo(-3, -14);
    c2.quadraticCurveTo(-1, -4.8, 6, -1.2);
    c2.strokeStyle = "#fff1bc42";
    c2.lineWidth = 0.8;
    c2.stroke();
    for (let i = 0; i < 3; i++) {
      c2.beginPath();
      c2.moveTo(21 + 3 * i, -44 + 3 * i);
      c2.quadraticCurveTo(41 + 6 * i, -33 + i, 34 + 5 * i, -11 + i);
      c2.strokeStyle = ["#edd295b8", "#c8926eb3", "#ffde9fb5"][i];
      c2.lineWidth = 1.15 - i * 0.23;
      c2.stroke();
    }
  }
  c2.restore();
  c2.restore();
  c2.translate(-80, 0);
  paintHeadgear(c2, s2, ex + 80, ey);
  c2.restore();
}

// v8/archery.mjs
var lerp = (a, b, x) => a + (b - a) * x;
var smooth = (x) => (x = clamp(x), x * x * (3 - 2 * x));
var ease = (x, a, b) => smooth((x - a) / (b - a));
var tween = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
var shift = ([x, y], a, b) => [x + a, y + b];
function rotate([x, y], a) {
  return [x * Math.cos(a) - y * Math.sin(a), y * Math.cos(a) + x * Math.sin(a)];
}
function along([x, y], a, u, v = 0) {
  const [dx2, dy] = rotate([u, v], a);
  return [x + dx2, y + dy];
}
var belt = (s2) => s2.mounted ? 188 : 264;
var riderScale = (s2) => s2.mounted ? 0.79 : 1;
function inWorld(s2, x, y, size) {
  const scale = size / 512;
  return { x, y: y + (belt(s2) - 512) * scale, k: scale * riderScale(s2) };
}
var opened = 194;
var wristRest = 52;
var rest = [113, 35];
var anchor = (angle2) => [-13, -86 + Math.max(0, -angle2 - 0.17) * 45];
function bearing(g2, s2, aim) {
  const { x, y, k } = inWorld(s2, g2.heroX, g2.foot + g2.delta, g2.size);
  const p = path(g2, aim, 0.18);
  return clamp(Math.atan2(p.y - y + k * 86, p.x - x + k * 13), -0.49, 0.26);
}
function arrowPath(g2, aim, u) {
  const p = path(g2, aim, u), origin = g2.nocked;
  if (!origin || u >= 0.18) return p;
  const target2 = path(g2, aim, 0.18), t = u / 0.18;
  const k = 1 - ease(t, 0.56, 1);
  return { x: lerp(p.x, lerp(origin.x, target2.x, t), k), y: lerp(p.y, lerp(origin.y, target2.y, t), k) };
}
function flightOrigin(g2, s2, angle2) {
  const { x, y, k } = inWorld(s2, g2.heroX, g2.foot + g2.delta, g2.size);
  const [tx, ty] = along(anchor(angle2), angle2, opened + 21);
  return { x: x + tx * k, y: y + ty * k };
}
function solve(a, b, len1, len2, side, bend) {
  const dx2 = b[0] - a[0], dy = b[1] - a[1], d = Math.max(0.01, Math.hypot(dx2, dy));
  const h = clamp((d * d + len1 ** 2 - len2 ** 2) / (2 * d), 0, d);
  const reach = Math.sqrt(Math.max(0, len1 ** 2 - h * h)) * side * bend;
  return [a[0] + (h * dx2 - dy * reach) / d, a[1] + (h * dy + dx2 * reach) / d];
}
function limb(side, flex) {
  const sign = side ? 1 : -1;
  const bend = 55 + 40 * flex;
  const height = 183 - 23 * flex;
  return [0, 18 * sign, 0, 45 * sign, 2, sign * 106, 14 - bend * 0.5, sign * 116, 7 - bend * 0.81, sign * (height - 23), -bend - 5, sign * (height - 14), -bend, sign * height];
}
function form(s2, { time: time2 = 0, aim = -0.105, age = null, after: after2 = null, held = 0.7, cancel: cancel2 = false, reduce = false } = {}) {
  const lead = after2 != null && !cancel2 && !reduce ? 0.12 * clamp(1 - held / 0.6) : 0;
  const early = after2 != null && after2 < lead;
  const shooting = after2 != null && !cancel2 && !early;
  const t = Math.max(0, (after2 ?? 0) - lead);
  const at = early ? lerp(held, 0.6, after2 / lead) : after2 != null && !cancel2 ? Math.max(0.6, held) : after2 != null ? held : age ?? 0;
  const drawing = age != null || after2 != null;
  const idle = reduce ? 0 : Math.sin(time2 * 2.65);
  const recover = after2 == null ? 0 : cancel2 ? ease(t, 0, 0.32) : ease(t, 0.22, 0.74 - lead);
  const retain = 1 - recover;
  const lift = drawing ? (reduce ? 1 : ease(at, 0.025, 0.32)) * retain : 0;
  const draw3 = drawing ? (reduce ? 1 : ease(at, 0.174, 0.6)) * retain : 0;
  const set = drawing ? (reduce ? 0 : Math.sin(Math.PI * ease(at, 0, 0.21))) * retain : 0;
  const snap = shooting && !reduce ? Math.sin(Math.PI * ease(t, 0, 0.155)) : 0;
  const follow = shooting ? ease(t, 0, 0.112) * retain : 0;
  const tug = shooting && !reduce ? Math.sin(Math.PI * ease(t, 0.04, 0.44)) : 0;
  const tension = shooting ? draw3 * (1 - ease(t, 0, 0.058)) : draw3;
  const shiver = shooting && !reduce ? Math.sin((t - 0.058) * 109) * Math.exp(-Math.max(0, t - 0.058) * 17) * ease(t, 0.048, 0.066) * draw3 : 0;
  const flex = clamp(tension - 0.065 * shiver, -0.09, 1);
  const angle2 = lerp(s2.mounted ? 0.42 : 0.71, aim, lift) + set * 0.055 + snap * 0.048 + follow * 0.038;
  const opening = lerp(wristRest, opened, tension) - shiver * 13;
  const spine = 0.063 + 0.055 * set - 0.143 * draw3 - 0.044 * follow + 0.076 * snap + 9e-3 * idle * (1 - lift);
  const shiftY = 6 * set + 3 * snap + (1 - lift) * idle * 1.45;
  const axis = (pt) => shift(rotate(pt, spine), 0, shiftY);
  const heldGrip = along(anchor(aim), aim, opened, 11);
  const half = along([129, -75], aim, 0, 6);
  const grip = tween([rest[0] + idle * 1.8, rest[1] + idle * 1.1 + set * 8], tween(half, heldGrip, draw3), lift);
  grip[0] += 8 * snap + 2 * follow;
  grip[1] += 6 * tug;
  const shoulder = axis([35 + draw3 * 6, -72 + draw3 * 2]);
  const wrist = along(grip, lerp(0.96, angle2, lift), -16);
  const elbow = solve(shoulder, wrist, 76, 73, 1, 0.49 - 0.22 * draw3);
  elbow[0] += 12 * (1 - lift);
  const bowArm = { shoulder, elbow, wrist, hand: grip, angle: angle2, near: false, release: 0 };
  const grab = reduce ? lift : ease(at, 0.025, 0.245) * retain;
  const handRest = [-66 + 2 * idle, 36 + 2 * set];
  const hook = along(grip, angle2, -lerp(wristRest, opened, draw3), -11);
  const hand = shooting ? tween(handRest, shift(anchor(aim), -53 * ease(t, 0, 0.11), -13 * ease(t, 0, 0.12) + 4 * tug), retain) : tween(handRest, hook, grab);
  const pivot = axis([-33 - 10 * draw3, -71]);
  const wristAngle = lerp(1.56, angle2 * 0.39, grab);
  const drawWrist = along(hand, wristAngle, -17, 2);
  const cocked = [lerp(-9, -112, draw3) - follow * 19, lerp(-22, -80, draw3) - follow * 8];
  const relaxed = solve(pivot, drawWrist, 61, 62, 1, 0.71);
  const rearElbow = shooting ? tween(relaxed, [-112 - 19 * ease(t, 0, 0.12), -80 - 9 * ease(t, 0, 0.12)], retain) : tween(relaxed, cocked, grab);
  if (!shooting) {
    rearElbow[0] -= 13 * Math.sin(grab * Math.PI);
    rearElbow[1] += 12 * Math.sin(draw3 * Math.PI);
  }
  const stringArm = { shoulder: pivot, elbow: rearElbow, wrist: drawWrist, hand, near: true, angle: angle2, release: follow };
  const sway = reduce ? 0 : clamp(0.23 * Math.sin(time2 * 3.4) + 0.54 * draw3 + 0.86 * tug - 0.2 * set, -1, 1);
  return {
    spine,
    shiftY,
    turn: draw3,
    lift,
    grip,
    angle: angle2,
    lead,
    early,
    opening,
    flex,
    sway,
    snap,
    follow,
    bowArm,
    stringArm,
    shaft: shooting ? 0 : reduce ? lift : ease(at, 0.175, 0.25) * retain,
    head: axis([1, -105]),
    tilt: -spine * 0.63 + aim * 0.18 * lift - 0.03 * follow,
    limbs: [limb(0, flex), limb(1, flex)]
  };
}

// v8/stave.mjs
var wood = [40, 260, 207, 80, 68, 76, 952];
var swift = [294, 532, 475, 342, 67, 341, 955];
var steady = [558, 795, 741, 606, 67, 606, 955];
function staveParts(kind, limbs) {
  const [left, right, x, topX, topY, baseX, baseY] = kind === "steady" ? steady : kind === "swift" ? swift : wood;
  const sx = 0.4, half = 32, mid = 512, width = right - left;
  return limbs.map((pts, i) => {
    const sign = i ? 1 : -1;
    const tipX = i ? baseX : topX, tipY = i ? baseY : topY;
    const jointY = mid + sign * 80;
    const height = tipY - jointY;
    const dx2 = (pts.at(-2) - (tipX - x) * sx) / height;
    const dy = (pts.at(-1) - half * sign) / height;
    const start = i ? jointY - 3 : 32, end = i ? 992 : jointY + 3;
    return {
      matrix: [sx, 0, dx2, dy, 0, half * sign],
      src: [left, start, width, end - start],
      dest: [left - x, start - jointY, width, end - start],
      groove: [tipX - x, height]
    };
  });
}
function paintStave(c2, s2, limbs) {
  const parts = staveParts(s2.gear.bow, limbs);
  for (const part of parts) {
    c2.save();
    c2.transform(...part.matrix);
    c2.drawImage(s2.archery, ...part.src, ...part.dest);
    c2.restore();
  }
  const x = parts[0].src[0] - parts[0].dest[0];
  c2.drawImage(s2.archery, x - 28, 431, 56, 162, -11.2, -32.4, 22.4, 64.8);
}

// v8/figure.mjs
var gilded = /* @__PURE__ */ new WeakMap();
function goldAtlas(sheet3) {
  if (!gilded.has(sheet3)) {
    const canvas2 = document.createElement("canvas");
    canvas2.width = sheet3.width;
    canvas2.height = sheet3.height;
    const c2 = canvas2.getContext("2d");
    c2.drawImage(sheet3, 0, 0);
    const im = c2.getImageData(0, 0, canvas2.width, canvas2.height), d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const y = 0.3 * d[i] + 0.6 * d[i + 1] + 0.1 * d[i + 2];
      if (d[i] > d[i + 1] * 1.65) {
        d[i] = y * 0.66;
        d[i + 1] = y * 0.39;
        d[i + 2] = y * 1.21;
      } else {
        d[i] = y * 1.42;
        d[i + 1] = y * 1.09;
        d[i + 2] = y * 0.59 + Math.max(0, y - 160);
      }
    }
    c2.putImageData(im, 0, 0);
    gilded.set(sheet3, canvas2);
  }
  return gilded.get(sheet3);
}
function sheetFor(s2) {
  const key2 = ["recruit", "general", "silver", "ranger", "winter"][s2.tier];
  const version = s2.character === "male" || s2.tier >= 3 ? 5 : s2.tier === 1 ? 2 : 1;
  return "art/" + key2 + "-" + s2.character + "-v" + version + ".webp";
}
async function dress(s2, imageFor2) {
  const [sheet3, campaign2, regalia, archery] = await Promise.all([
    imageFor2(sheetFor(s2)),
    imageFor2("assets/armour-campaign-v1.webp"),
    imageFor2("assets/armour-regalia-v1.webp"),
    imageFor2("assets/bow-hands-v1.webp")
  ]);
  Object.assign(s2, { sheet: sheet3, campaign: campaign2, regalia, archery });
  return s2;
}
function paintString(c2, p) {
  const { grip, angle: angle2, opening, limbs } = p;
  c2.save();
  c2.translate(...grip);
  c2.rotate(angle2);
  c2.beginPath();
  c2.moveTo(...limbs[0].slice(-2));
  c2.lineTo(-opening, -11);
  c2.lineTo(...limbs[1].slice(-2));
  c2.strokeStyle = "#331e19ce";
  c2.lineWidth = 2.5;
  c2.stroke();
  c2.strokeStyle = "#efcda3";
  c2.lineWidth = 1.12;
  c2.stroke();
  c2.restore();
}
function paintBow(c2, s2, p) {
  const { grip, angle: angle2, opening, limbs, shaft } = p;
  c2.save();
  c2.translate(...grip);
  c2.rotate(angle2);
  paintStave(c2, s2, limbs);
  c2.restore();
  paintFingers(c2, s2, p.bowArm);
  if (shaft <= 0) return;
  c2.save();
  c2.globalAlpha *= shaft;
  c2.translate(...grip);
  c2.rotate(angle2);
  c2.translate(-opening, -11);
  const head = s2.gear.arrow === "broad" ? 10 : 6;
  const trim = s2.gear.arrow === "wind" ? "#a9edff" : s2.gear.arrow === "broad" ? "#ffc156" : "#ffedc1";
  c2.fillStyle = "#281b19";
  c2.fillRect(0, -2.6, 204, 5.2);
  c2.fillStyle = "#c7a273";
  c2.fillRect(5, -1.8, 199, 1.9);
  for (const side of [1, -1]) {
    c2.save();
    c2.scale(1, side);
    c2.beginPath();
    c2.moveTo(2, 0);
    c2.lineTo(9, 7);
    c2.lineTo(32, 7);
    c2.lineTo(46, 0);
    const vanes = c2.createLinearGradient(3, 0, 41, 6);
    vanes.addColorStop(0, "#5a3124");
    vanes.addColorStop(0.46, side === 1 ? "#a33c2a" : trim);
    vanes.addColorStop(1, side === 1 ? "#511c18" : "#88533a");
    c2.fillStyle = vanes;
    c2.fill();
    c2.strokeStyle = "#341711";
    c2.lineWidth = 1.1;
    c2.stroke();
    c2.beginPath();
    for (let x = 13; x <= 33; x += 4) {
      c2.moveTo(x, 1);
      c2.lineTo(x - 6, 6);
    }
    c2.strokeStyle = "#fff2cf80";
    c2.lineWidth = 0.9;
    c2.stroke();
    c2.beginPath();
    c2.moveTo(195, 0);
    c2.lineTo(191, head);
    c2.lineTo(215, 0);
    c2.fillStyle = side === 1 ? "#685257" : trim;
    c2.fill();
    c2.strokeStyle = "#301925";
    c2.stroke();
    c2.restore();
  }
  c2.restore();
}
function drawFigure(c2, s2, p, x, y, height, time2 = 0) {
  if (s2.gear?.sun && s2.regalia) s2 = { ...s2, regalia: goldAtlas(s2.regalia), gear: { ...s2.gear, armor: "plate", guard: "scale", helmet: "plume" } };
  const { x: bx, y: by, k } = inWorld(s2, x, y, height);
  c2.save();
  c2.lineCap = "round";
  c2.lineJoin = "round";
  c2.save();
  c2.translate(bx, by);
  c2.scale(k, k);
  paintCape(c2, s2, p.sway);
  c2.restore();
  c2.save();
  c2.translate(x - height / 2, y - height);
  c2.scale(height / 512, height / 512);
  drawRoots(c2, s2);
  c2.restore();
  c2.translate(bx, by);
  c2.scale(k, k);
  paintSkirt(c2, s2, p.sway);
  paintHair(c2, s2, p, time2);
  c2.save();
  c2.translate(0, p.shiftY);
  c2.rotate(p.spine);
  paintQuiver(c2, s2);
  c2.restore();
  paintArm(c2, s2, p.bowArm);
  c2.save();
  c2.translate(0, p.shiftY);
  c2.rotate(p.spine);
  paintTorso(c2, s2, p.turn);
  c2.restore();
  paintString(c2, p);
  c2.save();
  c2.translate(0, p.shiftY);
  c2.rotate(p.spine);
  paintNeck(c2, s2);
  c2.restore();
  paintFace(c2, s2, p);
  c2.save();
  c2.translate(0, p.shiftY);
  c2.rotate(p.spine);
  paintCollar(c2, s2, p.turn);
  c2.restore();
  paintBow(c2, s2, p);
  paintArm(c2, s2, p.stringArm);
  c2.restore();
}

// v8/suits.mjs
var samples = {
  plate: { armor: "plate", helmet: "plume", guard: "scale", mount: "saddle", bow: "swift", arrow: "broad" },
  mail: { armor: "mail", helmet: "helm", guard: "guard", mount: "cloud", bow: "steady", arrow: "wind" }
};
function suitFX(gear) {
  const kind = gear?.armor;
  if (kind !== "plate" && kind !== "mail") return null;
  const full = gear.helmet === samples[kind].helmet && ["guard", "scale"].includes(gear.guard);
  return { kind, full };
}

// release/lantern-701/public/lantern-art.mjs
var stamps = /* @__PURE__ */ new Map();
var palettes = {
  red: ["#ff6934", "#ffe575", "#ff5b17", "#d6190b", "#760e18", "#ffbc45", "#ffc561", "#ff4f19"],
  gold: ["#ffd245", "#ffffce", "#fff983", "#ffba22", "#ba3a0c", "#fff9a5", "#fffce1", "#f28c1a"],
  ink: ["#68baff", "#295277", "#203953", "#102338", "#050d1a", "#5095bf", "#99ddfb", "#4687ba"],
  king: ["#ff8c24", "#fff49a", "#ff6815", "#ae102a", "#360c25", "#ffca44", "#fff0ad", "#e1410f"]
};
var PI = Math.PI;
var tau2 = PI * 2;
function paint(c2, fill3, edge, w = 1) {
  if (fill3) {
    c2.fillStyle = fill3;
    c2.fill();
  }
  if (edge) {
    c2.lineWidth = w;
    c2.strokeStyle = edge;
    c2.stroke();
  }
}
function poly(c2, path4, fill3, edge, w) {
  c2.beginPath();
  c2.moveTo(path4[0], path4[1]);
  for (let i = 2; i < path4.length; i += 2) c2.lineTo(path4[i], path4[i + 1]);
  if (fill3) c2.closePath();
  paint(c2, fill3, edge, w);
}
function oval(c2, x, y, rx, ry, fill3, edge, w) {
  c2.beginPath();
  c2.ellipse(x, y, rx, ry, 0, 0, tau2);
  paint(c2, fill3, edge, w);
}
function star(c2, x, y, long, short, fill3, points = 4, start = 0) {
  c2.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = start + PI * i / points, r = i % 2 ? short : long;
    c2.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
  }
  c2.closePath();
  paint(c2, fill3);
}
function colors(gradient, list) {
  list.forEach((color, i) => gradient.addColorStop(i / (list.length - 1), color));
  return gradient;
}
function brass2(c2, wide, blue = false) {
  return colors(c2.createLinearGradient(-wide, 0, wide, 0), blue ? ["#162448", "#5798bc", "#bedfe6", "#477a99", "#193250", "#71a8bd", "#183550"] : ["#783312", "#f2a835", "#fff3a1", "#eaa045", "#9a4010", "#ffc860", "#8e380e"]);
}
function silhouette(c2) {
  c2.beginPath();
  c2.moveTo(0, -87);
  c2.bezierCurveTo(66, -87, 99, -54, 99, -2);
  c2.bezierCurveTo(99, 48, 65, 86, 0, 86);
  c2.bezierCurveTo(-66, 86, -99, 48, -99, -2);
  c2.bezierCurveTo(-99, -54, -66, -87, 0, -87);
  c2.closePath();
}
function paper(c2, kind, p, metal3) {
  const blue = kind === "ink", royal = kind === "king", gold4 = kind === "gold";
  const shadow = blue ? "#071525" : "#5a1910";
  silhouette(c2);
  paint(c2, shadow, "#180f22", 8);
  const radial = colors(c2.createRadialGradient(-9, 18, 4, 0, 3, 108), p.slice(1, 5));
  c2.save();
  c2.clip();
  paint(c2, radial);
  for (let i = -3; i <= 3; i++) {
    const q2 = Math.sin(i * 0.395), x = q2 * 105;
    c2.beginPath();
    c2.moveTo(q2 * 32, -89);
    c2.bezierCurveTo(x * 1.19, -75, x * 1.19, 75, q2 * 32, 91);
    paint(c2, null, blue ? "#020e2288" : "#80230b88", royal ? 8 : 4);
    c2.save();
    c2.translate(-2, 0);
    c2.beginPath();
    c2.moveTo(q2 * 32, -89);
    c2.bezierCurveTo(x * 1.19, -75, x * 1.19, 75, q2 * 32, 91);
    paint(c2, null, royal ? metal3 : blue ? "#84c3ed66" : gold4 ? "#fffed99c" : "#ffc0469c", royal ? 4.5 : 2);
    c2.restore();
  }
  for (let j = -17; j <= 17; j++) {
    const y = j * 5;
    c2.beginPath();
    c2.moveTo(-105, y);
    c2.quadraticCurveTo(0, y + 7, 105, y);
    paint(c2, null, j % 2 ? "#60151926" : "#ffffe223", 1);
  }
  for (const s2 of [-1, 1]) {
    c2.save();
    c2.scale(1, s2);
    c2.beginPath();
    c2.moveTo(-102, 27);
    c2.quadraticCurveTo(0, 92, 102, 27);
    c2.lineTo(102, 105);
    c2.lineTo(-102, 105);
    c2.closePath();
    paint(c2, blue ? "#08122075" : royal ? "#500d28a8" : "#83140d38", p[5], royal ? 5 : 2.4);
    c2.beginPath();
    c2.moveTo(-102, 36);
    c2.quadraticCurveTo(0, 103, 102, 36);
    paint(c2, null, metal3, 2.5);
    for (let i = -3; i <= 3; i++) {
      const x = i * 19, y = 72 - x * x * 44e-4;
      poly(c2, [x - 5, y, x, y - 6, x + 5, y, x, y + 5], p[6]);
    }
    c2.restore();
  }
  const gleam = c2.createRadialGradient(-62, -39, 0, -62, -39, 54);
  gleam.addColorStop(0, "#fffcce55");
  gleam.addColorStop(1, "#ffffeb00");
  c2.fillStyle = gleam;
  c2.fillRect(-100, -88, 200, 176);
  c2.restore();
  silhouette(c2);
  paint(c2, null, p[5], 3.8);
  c2.beginPath();
  c2.moveTo(-98, 2);
  c2.bezierCurveTo(-101, -40, -68, -76, -33, -79);
  paint(c2, null, blue ? "#c7eeff" : "#fff6ae", 5);
  c2.beginPath();
  c2.moveTo(95, 14);
  c2.quadraticCurveTo(89, 54, 55, 69);
  paint(c2, null, p[6], 3);
}
function rim(c2, kind, metal3) {
  const blue = kind === "ink", king = kind === "king";
  const dark2 = blue ? "#0e1b33" : "#52201b";
  for (const s2 of [-1, 1]) {
    c2.save();
    c2.scale(1, s2);
    const w = king ? 53 : 36;
    poly(c2, [-w, 82, -w * 0.78, 98, w * 0.78, 98, w, 82], metal3, dark2, 4);
    poly(c2, [-w, 80, -w - 6, 84, 0, 89, w + 6, 84, w, 80, 0, 83], metal3, dark2, 2);
    poly(c2, [-w * 0.79, 97, 0, 100, w * 0.79, 97], null, palettes[kind][6], 3);
    c2.restore();
  }
  if (!king) {
    oval(c2, 0, -101, 8, 8, null, dark2, 6);
    oval(c2, 0, -101, 8, 8, null, metal3, 3);
  }
}
function pagoda(c2, metal3) {
  oval(c2, 0, -128, 7, 8, "#ffdf73", "#633115", 3);
  for (const [y, w, h] of [[-96, 63, 28], [-70, 108, 31]]) {
    c2.beginPath();
    c2.moveTo(-w, y - 13);
    c2.quadraticCurveTo(-w * 0.62, y + 2, -14, y - h);
    c2.lineTo(14, y - h);
    c2.quadraticCurveTo(w * 0.62, y + 2, w, y - 13);
    c2.lineTo(w - 13, y + 7);
    c2.quadraticCurveTo(0, y + 20, -w + 13, y + 7);
    c2.closePath();
    paint(c2, "#34203b", "#3b131b", 8);
    paint(c2, null, "#e9ab45", 3);
    for (let i = -3; i <= 3; i++) {
      poly(c2, [i * 6, y - h + 6, i * w * 0.231, y + 3], null, metal3, i === 0 ? 5 : 3);
    }
    c2.beginPath();
    c2.moveTo(-w, y - 13);
    c2.quadraticCurveTo(-w + 10, y + 4, -w * 0.66, y + 3);
    c2.quadraticCurveTo(0, y + 9, w * 0.66, y + 3);
    c2.quadraticCurveTo(w - 10, y + 4, w, y - 13);
    paint(c2, null, "#ffdb70", 5);
    for (const s2 of [-1, 1]) oval(c2, s2 * w, y - 14, 4, 5, "#fffac3", "#d28515", 2);
  }
  for (const s2 of [-1, 1]) {
    const x = s2 * 95;
    poly(c2, [x, -64, x, -27], null, "#ffc35a", 3);
    oval(c2, x, -27, 6, 8, "#ffdb63", "#5c230e", 2);
    poly(c2, [x, -24, x - 5, -6, x + 5, -6], "#efa333", "#73301c", 1);
  }
}
function face(c2, kind, p, metal3) {
  if (kind === "ink") {
    oval(c2, 0, 0, 58, 57, "#08172de6", "#799ab9", 3);
    for (const color of ["#061424", "#ebfbff"]) {
      for (const s2 of [-1, 1]) {
        poly(c2, [-42, -42 * s2, 42, 42 * s2], null, color, color === "#061424" ? 33 : 21);
      }
    }
    return;
  }
  if (kind === "gold") {
    star(c2, 0, 0, 78, 41, "#a43b0c", 8);
    star(c2, 0, 0, 72, 37, "#ff8220", 8);
    oval(c2, 0, 0, 36, 36, "#c64f09", "#ffe886", 5);
    star(c2, 0, 0, 50, 17, "#fffddd");
    oval(c2, 0, 0, 12, 12, "#ffffff");
    return;
  }
  if (kind === "king") {
    oval(c2, 0, 1, 57, 57, "#6b1127", "#ffc559", 6);
    oval(c2, 0, 1, 49, 49, "#411837", "#b97531", 2);
    poly(c2, [-42, -18, -19, -5, 0, -35, 19, -5, 42, -18, 30, 18, -30, 18], metal3, "#fff1a6", 4);
    poly(c2, [-27, 29, 27, 29], null, "#ffce5d", 7);
    poly(c2, [0, -12, 7, 0, 0, 11, -7, 0], "#ba1029");
    for (const s2 of [-1, 1]) oval(c2, s2 * 42, -20, 4, 4, "#fffbc2");
    return;
  }
  oval(c2, 0, 0, 45, 45, "#c5190bcc", "#ffcf56", 4.4);
  for (let j = 0; j < 4; j++) {
    c2.save();
    c2.rotate(j * PI / 2);
    c2.beginPath();
    c2.moveTo(0, 0);
    c2.bezierCurveTo(24, -16, 15, -32, 0, -37);
    c2.bezierCurveTo(-15, -32, -24, -16, 0, 0);
    paint(c2, null, "#ffda63", 5.7);
    c2.restore();
  }
  star(c2, 0, 0, 14, 10, "#fff8c7");
  for (const s2 of [-1, 1]) {
    poly(c2, [s2 * 50, 0, s2 * 64, -10, s2 * 79, 0, s2 * 64, 10], p[5], "#a7380c", 2);
    oval(c2, s2 * 65, 0, 4, 4, "#fff3b6");
  }
}
function tassel(c2, kind) {
  const blue = kind === "ink", p = palettes[kind];
  const metal3 = brass2(c2, 18, blue), dark2 = blue ? "#0f1e35" : "#68201b";
  poly(c2, [0, 0, 0, 23], null, dark2, 8);
  poly(c2, [0, 0, 0, 23], null, p[6], 4);
  poly(c2, [0, 4, 9, 13, 0, 22, -9, 13], metal3, dark2, 2.5);
  c2.beginPath();
  c2.moveTo(-8, 26);
  c2.quadraticCurveTo(-9, 44, -15, 62);
  c2.quadraticCurveTo(0, 71, 15, 62);
  c2.quadraticCurveTo(9, 44, 8, 26);
  c2.closePath();
  paint(c2, kind === "gold" ? "#ffaa20" : blue ? "#1d4567" : "#b31318", dark2, 3);
  for (let j = -2; j <= 2; j++) poly(c2, [j * 3, 31, j * 5.7, 63 - Math.abs(j)], null, j < 0 ? p[6] : p[7], 2);
  oval(c2, 0, 26, 10, 6, metal3, dark2, 2);
}
function body(c2, kind) {
  const p = palettes[kind], metal3 = brass2(c2, 77, kind === "ink");
  c2.lineJoin = c2.lineCap = "round";
  const halo = c2.createRadialGradient(0, 0, 64, 0, 0, 225);
  halo.addColorStop(0, p[0] + (kind === "ink" ? "67" : "aa"));
  halo.addColorStop(0.36, p[0] + (kind === "gold" ? "70" : "32"));
  halo.addColorStop(1, p[0] + "00");
  oval(c2, 0, 0, 225, 225, halo);
  paper(c2, kind, p, metal3);
  rim(c2, kind, metal3);
  if (kind === "king") pagoda(c2, metal3);
  face(c2, kind, p, metal3);
}
function stamp(fn, kind, w, h, x, y) {
  let canvas2;
  try {
    if (typeof OffscreenCanvas === "function") canvas2 = new OffscreenCanvas(w, h);
    else if (typeof document !== "undefined") {
      canvas2 = document.createElement("canvas");
      canvas2.width = w;
      canvas2.height = h;
    }
    if (!canvas2) return null;
    const c2 = canvas2.getContext("2d");
    if (!c2) return null;
    c2.translate(x, y);
    fn(c2, kind);
    return canvas2;
  } catch {
    return null;
  }
}
function getStamp(kind) {
  if (!stamps.has(kind)) stamps.set(kind, {
    body: stamp(body, kind, 452, 452, 226, 226),
    tail: stamp(tassel, kind, 40, 74, 20, 2)
  });
  return stamps.get(kind);
}
function plume(c2, stamp3, kind, x, y, size, sway) {
  c2.save();
  c2.translate(x, y);
  c2.rotate(sway);
  c2.scale(size, size);
  if (stamp3) c2.drawImage(stamp3, -20, -2);
  else tassel(c2, kind);
  c2.restore();
}
function paintLantern(ctx, { x, y, r, kind = "red", t = 0, phase = 0, lit: lit2 = false, hp = 1, maxHp = 1 }) {
  if (!(r > 0)) return;
  if (!Object.prototype.hasOwnProperty.call(palettes, kind)) kind = "red";
  const s2 = getStamp(kind), c2 = ctx, gold4 = kind === "gold", king = kind === "king", blue = kind === "ink";
  const a = t * 3.4 + phase, sway = Math.sin(a) * 0.155 + Math.sin(0.49 * a) * 0.085;
  c2.save();
  c2.translate(x, y);
  c2.scale(r / 100, r / 100);
  c2.lineJoin = c2.lineCap = "round";
  if (lit2) {
    c2.save();
    c2.rotate(a * 0.5);
    const color = blue ? "#b4ebff" : "#fff3ab";
    for (let i = 0; i < 4; i++) {
      c2.rotate(PI / 2);
      c2.beginPath();
      c2.arc(0, 0, 119 + 3 * Math.sin(a * 2), -0.32, 0.32);
      paint(c2, null, color, 5);
    }
    c2.restore();
  }
  if (king) for (const sign of [-1, 1]) plume(c2, s2.tail, kind, sign * 69, 54, 0.84, sway + sign * 0.18);
  plume(c2, s2.tail, kind, 0, 96, king ? 1.2 : 1, sway);
  if (s2.body) c2.drawImage(s2.body, -226, -226);
  else body(c2, kind);
  if (king && hp < maxHp) {
    c2.save();
    c2.globalAlpha *= 0.75 + 0.24 * Math.sin(a * 2);
    poly(c2, [-64, -61, -54, -33, -68, -15, -62, 10], null, "#fff6b2", 4.3);
    if (hp <= 1) poly(c2, [81, -39, 61, -3, 74, 11, 58, 37, 68, 55], null, "#fff6b2", 5);
    c2.restore();
  }
  if (gold4 || king) {
    for (let i = 0; i < (gold4 ? 5 : 3); i++) {
      const theta = t * 0.7 + phase + tau2 * i / (gold4 ? 5 : 3), radius = 119 + Math.sin(a + i) * 11;
      const size = 10 + 7 * Math.cos(a * 1.6 + i * 2);
      star(c2, Math.cos(theta) * radius, Math.sin(theta) * radius, size, size * 0.27, "#fff9b7");
    }
  }
  c2.restore();
}

// v8/props.mjs
var stamps2 = /* @__PURE__ */ new Map();
var tau3 = Math.PI * 2;
var ink2 = "#251420";
var light = "#fff2ab";
var gold2 = "#ffcb61";
var brass3 = ["#75321b", "#f4a139", "#fff5b8", "#f9b149", "#a85016", "#ffd880", "#713920"];
var silk = ["#63112a", "#c81323", "#ff5634", "#a6091b", "#690e22", "#df2121", "#760d26"];
var teal = ["#0c2233", "#1e525f", "#85ced2", "#28596a", "#0d2633", "#2a777b", "#102333"];
function grad(c2, x, y, u, v, colors2) {
  const g2 = c2.createLinearGradient(x, y, u, v);
  colors2.forEach((k, i) => g2.addColorStop(i / (colors2.length - 1), k));
  return g2;
}
function band(c2, w, colors2 = brass3) {
  return grad(c2, -w, 0, w, 0, colors2);
}
function metal2(c2, r) {
  return grad(c2, -r, -r, r, r, brass3);
}
function paint2(c2, p, fill3, edge, width = 2) {
  if (fill3) {
    c2.fillStyle = fill3;
    c2.fill(p);
  }
  if (edge) {
    c2.strokeStyle = edge;
    c2.lineWidth = width;
    c2.stroke(p);
  }
}
function path3(c2, d, f, s2, w) {
  paint2(c2, new Path2D(d), f, s2, w);
}
function oval2(c2, x, y, a, b, f, s2, w) {
  const p = new Path2D();
  p.ellipse(x, y, a, b, 0, 0, tau3);
  paint2(c2, p, f, s2, w);
}
function disc(c2, x, y, r, f, s2, w) {
  oval2(c2, x, y, r, r, f, s2, w);
}
function rim2(c2, d, f) {
  path3(c2, d, f, ink2, 10);
  path3(c2, d, null, metal2(c2, 83), 4);
}
function button(c2, x, y, r) {
  disc(c2, x, y, r, grad(c2, x - r, y - r, x + r * 0.46, y + r, [light, gold2, "#9e5120", "#602814"]), ink2, 2.6);
  disc(c2, x - r * 0.29, y - r * 0.34, r * 0.31, "#fff9ce");
}
function mirror(c2, fn) {
  for (const s2 of [-1, 1]) {
    c2.save();
    c2.scale(s2, 1);
    fn();
    c2.restore();
  }
}
function target(c2, small = false) {
  const straw = grad(c2, -55, -92, 49, 82, ["#fff5b4", "#f7d681", "#c1883f", "#864222"]);
  disc(c2, 0, 0, 96, "#592816", ink2, 8);
  disc(c2, 0, 0, 92, straw, metal2(c2, 88), 8);
  if (!small) {
    c2.save();
    for (let k = 0; k < 72; k++) {
      c2.rotate(tau3 / 72);
      path3(c2, "M67 -7 Q79 -6 89 0", null, k % 2 ? "#82512a90" : "#fff0a9", 3);
      path3(c2, "M60 1 Q70 3 80 8", null, k % 2 ? "#ffedb080" : "#75411a99", 2);
      if (k % 9 === 0) {
        path3(c2, "M61 -5L94 -8 94 7 61 4Z", "#683020", ink2, 2);
        path3(c2, "M67 -4H86 M67 3H86", null, gold2, 2.7);
      }
    }
    c2.restore();
  }
  disc(c2, 0, 0, 65, "#fff0bc", "#5c2c18", 4);
  const red2 = grad(c2, -21, -61, 19, 52, ["#f84924", "#c50815", "#850e20"]);
  disc(c2, 0, 0, 58, red2);
  disc(c2, 0, 0, 42, grad(c2, 0, -43, 0, 42, ["#ffffdd", "#fada8f"]));
  disc(c2, 0, 0, 26, red2, "#8c241a", 3);
  disc(c2, 0, 0, 7, "#ffde67");
  path3(c2, "M-89 -23 A91 91 0 0 1 -20 -89", null, light, 5);
}
function jar(c2) {
  const body2 = "M-36 -69Q-34 -54 -56 -49C-97 -39 -98 -4 -81 34Q-65 70 -50 85L-47 96Q-2 107 47 96L50 85Q67 68 81 34C98 -4 97 -39 56 -49Q34 -54 36 -69Z";
  rim2(c2, body2, band(c2, 88, ["#421722", "#96351f", "#d97935", "#b84a22", "#773020", "#451626", "#76271a"]));
  c2.save();
  c2.clip(new Path2D(body2));
  const lightPool = c2.createRadialGradient(-43, -29, 3, -38, -17, 75);
  lightPool.addColorStop(0, "#fffaccbd");
  lightPool.addColorStop(0.42, "#ffbf6260");
  lightPool.addColorStop(1, "#f6b44d00");
  c2.fillStyle = lightPool;
  c2.fillRect(-90, -65, 180, 160);
  for (let i = 0; i < 12; i++) {
    c2.save();
    c2.translate(0, -35 + i * 11);
    path3(c2, "M-84 -6Q0 13 84 -6", null, i % 2 ? "#feb97524" : "#53192430", 2);
    c2.restore();
  }
  for (const y of [-33, 59]) {
    c2.save();
    c2.translate(0, y);
    path3(c2, "M-82 -8Q0 11 82 -8L85 4Q0 25 -85 4Z", "#632213", "#fecc70", 3);
    c2.restore();
  }
  path3(c2, "M-84 43 Q0 105 84 43V110H-84Z", "#3a0b1a6e");
  path3(c2, "M-51 85Q0 96 51 85", null, band(c2, 51), 6);
  c2.restore();
  path3(c2, "M-69 -3Q-72 4 -65 19", null, "#ffeeb1ad", 7);
  path3(c2, "M-62 -14L-61 -14", null, light, 6);
  path3(c2, "M0 -46L58 12 0 71 -58 12Z", "#580d1a", ink2, 9);
  path3(c2, "M0 -46L58 12 0 71 -58 12Z", grad(c2, 0, -40, 0, 67, ["#e83216", "#9d0618"]), gold2, 4.5);
  path3(c2, "M-24 -10l6 5 M-29 4l7 5 M-27 30l9 -11 M-10 -11H26 M-1 -11V3L-5 13 M15 -11V11H23 M-10 0H25V34H-10Z M-9 21H23", null, "#ffedaa", 5.6);
  oval2(c2, 0, -74, 50, 14, "#6a1a1a", ink2, 6);
  const lid = "M-50 -80L-38 -97Q-3 -107 37 -98L50 -80L55 -67L39 -50 17 -62 -6 -45 -29 -60 -51 -49 -62 -69Z";
  rim2(c2, lid, band(c2, 55, silk));
  path3(c2, "M-37 -91Q0 -103 35 -91", null, "#ff8e48", 6);
  path3(c2, "M-52 -76Q0 -66 52 -76", null, "#471513", 13);
  path3(c2, "M-52 -76Q0 -66 52 -76", null, gold2, 7);
  path3(c2, "M22 -74Q61 -101 69 -73 Q68 -60 35 -70L51 -42 37 -34 32 -67", null, ink2, 10);
  path3(c2, "M22 -74Q61 -101 69 -73 Q68 -60 35 -70L51 -42 37 -34 32 -67", null, gold2, 5);
  button(c2, 29, -71, 8);
}
function shield(c2) {
  const shape2 = "M0 -101L85 -69L82 4Q79 63 0 105Q-79 63 -82 4L-85 -69Z";
  rim2(c2, shape2, metal2(c2, 90));
  const inset = "M0 -83L69 -58L65 11Q60 55 0 86Q-60 55 -65 11L-69 -58Z";
  path3(c2, inset, band(c2, 70, ["#72301b", "#d28541", "#ad592a", "#5a281b"]), ink2, 5);
  c2.save();
  c2.clip(new Path2D(inset));
  for (let i = -3; i < 3; i++) {
    c2.save();
    c2.translate(i * 29 + 14, 0);
    path3(c2, "M0 -83V81", null, "#42251c", 5);
    path3(c2, "M3 -83V77", null, "#f9ae63", 2);
    path3(c2, "M12 -72Q5 -52 11 -21T11 51M19 -61Q22 -33 15 8T18 57", null, "#5a25196e", 2);
    c2.restore();
  }
  path3(c2, "M-70 -45L0 -18 70 -45 70 -28 0 -1 -70 -28Z M0 -95L15 -86 10 77 0 88 -10 77 -15 -86Z", band(c2, 70, teal), ink2, 3);
  c2.restore();
  mirror(c2, () => {
    path3(c2, "M0 -94L76 -64 74 -20 53 -27 55 -51 0 -72Z", band(c2, 72, teal), "#efc573", 3);
    path3(c2, "M74 4Q73 52 0 96L0 73Q49 48 54 10Z", band(c2, 85, teal), gold2, 3);
    for (const [x, y] of [[62, -52], [66, -34], [61, 19], [42, 51], [17, 73]]) button(c2, x, y, 6);
  });
  path3(c2, "M0 -59L21 -20 55 0 22 21 0 56 -22 21 -55 0 -21 -20Z", metal2(c2, 53), ink2, 5);
  disc(c2, 0, 0, 35, "#142536", gold2, 4);
  const boss2 = c2.createRadialGradient(-9, -14, 1, -4, -4, 31);
  ["#f4ffff", "#8accce", "#427783", "#14293b", "#609daa"].forEach((k, i) => boss2.addColorStop(i / 4, k));
  disc(c2, 0, 0, 26, boss2, ink2, 3);
  path3(c2, "M-17 -12Q-11 -23 2 -20", null, "#f4ffed", 4);
}
function clasp(c2) {
  disc(c2, 0, 0, 82, metal2(c2, 88), ink2, 9);
  disc(c2, 0, 0, 61, "#1f2d34", ink2, 5);
  disc(c2, 0, 0, 53, "#6a3218", gold2, 3);
  for (let i = 0; i < 8; i++) button(c2, Math.cos(i * tau3 / 8) * 72, Math.sin(i * tau3 / 8) * 72, 6);
  const bolt = "M-103 -19L-95 -27H95L103 -19V19L95 27H-95L-103 19Z";
  rim2(c2, bolt, grad(c2, 0, -28, 0, 28, ["#f4ab51", "#ac5d30", "#592315", "#361d22"]));
  mirror(c2, () => {
    path3(c2, "M99 -23L88 -28 80 -28 80 26 88 28 99 22Z", metal2(c2, 64), ink2, 3);
    path3(c2, "M54 -26V26M62 -26V26", null, light, 4);
    path3(c2, "M34 -41C55 -111 92 -66 51 -38L28 -23", null, ink2, 17);
    path3(c2, "M34 -41C55 -111 92 -66 51 -38L28 -23", null, "#cf161d", 11);
    path3(c2, "M34 -41C55 -111 92 -66 51 -38L28 -23", null, "#ff8351", 3);
    path3(c2, "M20 30Q23 67 57 88L48 88 46 99Q8 71 11 42Z", "#d51323", ink2, 4);
    path3(c2, "M17 42Q27 75 49 89", null, gold2, 3);
  });
  woven(c2, false);
}
function woven(c2, jade2) {
  const rope = jade2 ? "#22a5a3" : "#ef2323";
  const knot = "M0 -65L30 -36Q71 -36 59 0L30 30Q32 66 0 62L-30 34Q-68 31 -59 0L-31 -30Q-28 -66 0 -65Z";
  path3(c2, knot, jade2 ? "#125969" : "#8d1319", ink2, 8);
  path3(c2, knot, null, gold2, 4);
  for (const a of [0, Math.PI / 2]) {
    c2.save();
    c2.rotate(a);
    const weave = "M-43 -8L-8 -43Q3 -54 16 -41L41 -16Q54 -3 43 8L8 43Q-4 55 -16 41L-41 16Q-53 3 -43 -8Z";
    if (a) {
      c2.beginPath();
      c2.rect(-44, -44, 44, 44);
      c2.rect(0, 0, 44, 44);
      c2.clip();
    }
    for (const [k, w] of [[ink2, 22], [rope, 16], [jade2 ? "#aefff2" : "#ffb45d", 4]]) path3(c2, weave, null, k, w);
    c2.restore();
  }
  path3(c2, "M0 -27L27 0 0 27 -27 0Z", metal2(c2, 27), ink2, 5);
  path3(c2, "M0 -17L17 0 0 17 -17 0Z", jade2 ? "#0a4c59" : "#870f18", light, 2.5);
  disc(c2, 0, 0, 6, "#fff6c9");
}
function cord(c2) {
  mirror(c2, () => {
    const loop = "M0 -106C-7 -72 76 -81 76 -31Q96 -20 86 11 Q78 37 40 23";
    const lower = "M39 4 C101 19 69 97 17 42";
    for (const d of [loop, lower]) {
      path3(c2, d, null, ink2, 24);
      path3(c2, d, null, "#ab5c22", 17);
      path3(c2, d, null, "#ffd36b", 11);
      c2.save();
      c2.setLineDash([3, 9]);
      path3(c2, d, null, "#fff8c4", 8);
      c2.restore();
    }
    path3(c2, "M6 37L31 62 44 108 27 100 17 115 -5 47Z", band(c2, 37, silk), ink2, 4);
    path3(c2, "M9 51L26 99", null, gold2, 4);
  });
  path3(c2, "M-15 -94V-55H15V-94Z", band(c2, 15), ink2, 4);
  path3(c2, "M-15 -87H15M-15 -77H15M-15 -67H15", null, "#6a371d", 3);
  woven(c2, true);
}
function innerTarget(c2) {
  c2.save();
  c2.scale(0.61, 0.61);
  target(c2, true);
  c2.restore();
}
function gate(c2, open) {
  const bronze2 = metal2(c2, 80);
  path3(c2, "M-85 -63H85V82H-85Z", "#121d29", ink2, 6);
  if (open) innerTarget(c2);
  else {
    for (let i = 0; i < 6; i++) {
      const x = -66 + i * 22;
      path3(c2, "M" + x + " -59h22V78h-22Z", grad(c2, x, 0, x + 22, 0, ["#622a20", "#ae4832", "#79301c"]), ink2, 2);
    }
    for (const y of [-37, 39]) {
      c2.save();
      c2.translate(0, y);
      path3(c2, "M-67 -9H67V9H-67Z", "#283848", gold2, 2);
      for (const x of [-50, -24, 0, 24, 50]) button(c2, x, 0, 4.5);
      c2.restore();
    }
    path3(c2, "M-56 -16H56V16H-56Z", band(c2, 56), ink2, 5);
    path3(c2, "M-44 -9H44V9H-44Z", "#40272b", gold2, 2);
    disc(c2, 0, 0, 21, bronze2, ink2, 4);
    path3(c2, "M-6 -7H6V8H-6Z", ink2);
  }
  mirror(c2, () => {
    path3(c2, "M62 -61H87V79H62Z", band(c2, 87, silk), ink2, 6);
    path3(c2, "M69 -61V70", null, "#fc7743", 4);
    path3(c2, "M58 55H90V73L96 77V86H53V77L58 73Z", bronze2, ink2, 5);
    path3(c2, "M57 -54H90V-32H57Z", bronze2, ink2, 3);
  });
  const eaves = "M-96 -79Q-53 -68 -25 -99L-23 -105H23L25 -99Q54 -68 96 -79L85 -58Q0 -43 -85 -58Z";
  rim2(c2, eaves, grad(c2, 0, -99, 0, -52, ["#122133", "#427882", "#173341", "#0d1324"]));
  for (let i = -4; i <= 4; i++) path3(c2, "M" + i * 7 + " -95Q" + i * 12 + " -74 " + i * 19 + " -61", null, "#82acab", 2.6);
  path3(c2, "M-88 -65Q0 -47 88 -65", null, gold2, 4);
  path3(c2, "M0 -95L20 -76 0 -57 -20 -76Z", "#bc2918", light, 4);
  button(c2, 0, -77, 6);
}
function flag(c2, open) {
  if (open) innerTarget(c2);
  mirror(c2, () => {
    const curtain = open ? "M-3 -73Q19 -5 64 12L56 68 82 93 90 63 80 8 86 -73Z" : "M0 -74V54L41 93 80 56 84 -74Z";
    rim2(c2, curtain, band(c2, 85, silk));
    if (open) {
      path3(c2, "M24 -65Q38 -21 74 7L72 70M56 -68Q54 -32 74 7", null, "#ff8459", 5);
      path3(c2, "M57 -1L85 -9 88 7 62 17Z", metal2(c2, 77), ink2, 4);
    } else {
      path3(c2, "M71 -64L68 49 42 74 11 47V-64", null, gold2, 4);
      path3(c2, "M56 -54Q17 -42 21 -3Q37 -10 43 16L58 30Q57 -16 44 -27Z", "#f4ac47");
      path3(c2, "M44 42L30 26 43 5 56 26Z", "#ffc665");
    }
  });
  path3(c2, "M-87 -85H87V-69H-87Z", grad(c2, 0, -85, 0, -69, [light, "#d59735", "#734023"]), ink2, 5);
  for (const x of [-94, 94]) button(c2, x, -77, 9);
  for (const x of [-64, -32, 32, 64]) path3(c2, "M" + x + " -85v20", null, "#f7c865", 7);
}
var art = { disc: (c2) => target(c2), jar, shield, latch: clasp, flagcord: cord, flag, gate };
function stamp2(kind, open) {
  const key2 = kind + (open ? "1" : "0");
  if (stamps2.has(key2)) return stamps2.get(key2);
  let layer;
  if (typeof OffscreenCanvas === "function") layer = new OffscreenCanvas(272, 272);
  else if (typeof document !== "undefined") {
    layer = document.createElement("canvas");
    layer.width = layer.height = 272;
  }
  const c2 = layer?.getContext("2d");
  if (c2) {
    c2.translate(136, 136);
    c2.lineJoin = c2.lineCap = "round";
    art[kind](c2, open);
  }
  stamps2.set(key2, c2 ? layer : null);
  return stamps2.get(key2);
}
function drawProp(c2, { x, y, r, kind, t = 0, open = true, phase = 0 }) {
  if (!(r > 0) || !Object.prototype.hasOwnProperty.call(art, kind)) return;
  const exposed = (kind === "gate" || kind === "flag") && !!open;
  const img = stamp2(kind, exposed);
  c2.save();
  c2.translate(x, y);
  c2.scale(r / 100, r / 100);
  if (kind === "flagcord" || kind === "latch") c2.rotate(0.047 * Math.sin(t * 2.8 + phase));
  if (img) {
    c2.imageSmoothingEnabled = true;
    c2.imageSmoothingQuality = "high";
    c2.drawImage(img, -136, -136);
  } else {
    c2.lineJoin = c2.lineCap = "round";
    art[kind](c2, exposed);
  }
  c2.restore();
}

// v8/trails.mjs
var palettes2 = [
  ["#9e4615", "#ffac24", "#fffa98"],
  // 灶火流萤
  ["#034160", "#25cffa", "#caFFFF"],
  // 鸣弦破风
  ["#921c1a", "#ff522e", "#ffe585"],
  // 朱灯照夜
  ["#365293", "#7ebfff", "#efffff"],
  // 踏雪飞星
  ["#06513a", "#5ddb94", "#e1ff99"],
  // 竹叶听风
  ["#8d1826", "#ff423c", "#ffcc57"],
  // 赤羽凌霄
  ["#432876", "#b78cff", "#fff1ff"]
  // 星河归雁
];
var TAU = 2 * Math.PI;
var clamp2 = (x) => Math.max(0, Math.min(1, x));
var shimmer = (i, t) => 0.5 + 0.5 * Math.sin(i * 15.27 + t * 6);
function ink3(c2, color, w) {
  c2.lineWidth = w;
  c2.strokeStyle = color;
  c2.stroke();
}
function fill(c2, color) {
  c2.fillStyle = color;
  c2.fill();
}
function oval3(c2, x, y, rx, ry, color) {
  c2.beginPath();
  c2.ellipse(x, y, rx, ry, 0, 0, TAU);
  fill(c2, color);
}
function aura(c2, x, y, r, color) {
  const grad2 = c2.createRadialGradient(x, y, 0, x, y, r);
  grad2.addColorStop(0, color + "ec");
  grad2.addColorStop(0.38, color + "66");
  grad2.addColorStop(1, color + "00");
  c2.fillStyle = grad2;
  c2.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function twinkle(c2, x, y, r, col) {
  c2.beginPath();
  for (let j = 0; j < 8; j++) {
    const a = j * Math.PI / 4, w = j % 2 ? r * 0.23 : r;
    c2.lineTo(x + w * Math.cos(a), y + w * Math.sin(a) * 1.37);
  }
  c2.closePath();
  fill(c2, col);
}
function ornament(c2, id, angle2, t, i, colors2) {
  const [shade, hot, light3] = colors2;
  const phase = t + i * 2.79;
  switch (id) {
    case 0: {
      c2.rotate(angle2 + Math.sin(phase * 3) * 0.6);
      aura(c2, 0, 0, 15, hot);
      for (const sign of [-1, 1]) {
        c2.save();
        c2.rotate(sign * (0.83 + 0.36 * Math.cos(phase * 15)));
        oval3(c2, -3.7, 0, 4.2, 1.6, "#fffbcaa8");
        ink3(c2, "#ffe785", 0.5);
        c2.restore();
      }
      oval3(c2, 1, 0, 2.1, 1.6, shade);
      oval3(c2, -2.5, 0, 3, 2.5, "#fff42c");
      oval3(c2, -2.5, 0, 1.9, 1.9, "#fffef0");
      break;
    }
    case 1: {
      c2.rotate(angle2);
      c2.scale(1, i % 2 ? 1 : -1);
      for (const side of [0, 1]) {
        c2.beginPath();
        c2.moveTo(15, 0);
        c2.quadraticCurveTo(8, -10, -18, -2);
        c2.quadraticCurveTo(3, -6, 15, 0);
        fill(c2, side ? hot : light3);
        ink3(c2, shade, 0.65);
        c2.translate(-6, 4);
        c2.scale(0.68, 0.6);
      }
      break;
    }
    case 2: {
      c2.rotate(Math.sin(phase * 4) * 0.26 + 0.22);
      aura(c2, 0, 0, 13, hot);
      c2.fillStyle = "#ffc341";
      c2.fillRect(-0.7, 4, 1.4, 7);
      c2.fillStyle = shade;
      c2.fillRect(-3.4, 9, 1.6, 4);
      oval3(c2, 0, 0, 6.5, 6.9, "#e43019");
      ink3(c2, shade, 1);
      oval3(c2, 0, 0, 4, 6.4, hot);
      ink3(c2, "#ffb14c", 0.7);
      oval3(c2, 0, 0, 1.65, 5.7, light3);
      for (const y of [-7, 5]) {
        c2.fillStyle = shade;
        c2.fillRect(-3.3, y - 0.4, 6.6, 2.8);
        c2.fillStyle = "#ffd05e";
        c2.fillRect(-3, y, 6, 1.7);
      }
      break;
    }
    case 3: {
      c2.rotate(phase * 1.7);
      c2.beginPath();
      for (let n = 0; n < 6; n++) {
        c2.moveTo(0, 0);
        c2.lineTo(0, -9);
        c2.moveTo(-2.7, -6.7);
        c2.lineTo(0, -4.1);
        c2.lineTo(2.7, -6.7);
        c2.rotate(TAU / 6);
      }
      ink3(c2, "#347fc8", 2.6);
      ink3(c2, light3, 1.3);
      twinkle(c2, 0, 0, 3, "#fff");
      break;
    }
    case 4: {
      c2.rotate(angle2 + Math.sin(phase * 3) * 0.86);
      c2.beginPath();
      c2.moveTo(-11, 4);
      c2.bezierCurveTo(-4, 1, -2, -11, 12, -4);
      c2.quadraticCurveTo(7, 3, -11, 4);
      fill(c2, "#199c61");
      ink3(c2, shade, 0.9);
      c2.beginPath();
      c2.moveTo(-11, 4);
      c2.quadraticCurveTo(1, -4, 12, -4);
      c2.quadraticCurveTo(8, 2, -11, 4);
      fill(c2, hot);
      c2.beginPath();
      c2.moveTo(-8, 2.7);
      c2.quadraticCurveTo(0, -2, 13, -4);
      ink3(c2, light3, 0.9);
      break;
    }
    case 5: {
      c2.rotate(angle2 + 0.57 * Math.cos(phase * 3));
      aura(c2, 0, 0, 12, "#ff503c");
      c2.beginPath();
      c2.moveTo(-15, -5);
      c2.quadraticCurveTo(-2, -10, 9, 2);
      c2.lineTo(5, 2);
      c2.quadraticCurveTo(-2, 7, -15, -5);
      fill(c2, hot);
      ink3(c2, shade, 0.9);
      c2.beginPath();
      c2.moveTo(-14, -5);
      c2.quadraticCurveTo(0, -1, 11, 2);
      ink3(c2, light3, 1.5);
      for (let x = -6; x < 6; x += 4) {
        c2.beginPath();
        c2.moveTo(x - 3, -4 + (x + 6) * 0.21);
        c2.lineTo(x + 1, x * 0.27 - 0.45);
        c2.lineTo(x - 3, 1.1);
        ink3(c2, "#ffd96b", 0.7);
      }
      break;
    }
    case 6: {
      c2.rotate(Math.max(-0.5, angle2 * 0.4));
      const lift = 2.6 * Math.sin(phase * 7.1) + 1.8;
      aura(c2, 0, 0, 13, hot);
      c2.beginPath();
      c2.moveTo(-8, -3 - lift);
      c2.quadraticCurveTo(-3, -7 - lift, 1, -0.6);
      c2.quadraticCurveTo(8, -2, 9, -0.55);
      c2.lineTo(1, 1);
      c2.quadraticCurveTo(-4, 7 + lift, -10, 5 + lift);
      c2.quadraticCurveTo(-3, 4 + lift, -3, 1);
      c2.lineTo(-6, 1);
      c2.lineTo(-3, -0.4);
      c2.quadraticCurveTo(-5, -3 - lift, -8, -3 - lift);
      fill(c2, light3);
      ink3(c2, shade, 0.82);
      break;
    }
  }
}
function previewArrow(c2, point2, t, k) {
  const p = point2(t), a = point2(Math.max(0, t - 0.01));
  c2.translate(p.x, p.y);
  c2.rotate(Math.atan2(p.y - a.y, p.x - a.x));
  c2.scale(k, k);
  c2.beginPath();
  c2.moveTo(-40, 0);
  c2.lineTo(1, 0);
  ink3(c2, "#894321", 4);
  ink3(c2, "#fff4b5", 2);
  c2.beginPath();
  c2.moveTo(6, 0);
  c2.lineTo(-11, 5);
  c2.lineTo(-8, 0);
  c2.lineTo(-11, -5);
  c2.closePath();
  fill(c2, "#fff1ad");
  ink3(c2, "#ffa845", 0.9);
  for (const s2 of [-1, 1]) for (let j = 0; j < 4; j++) {
    c2.beginPath();
    c2.moveTo(-30 - j * 3, 0);
    c2.lineTo(-34 - j * 3, 4 * s2);
    ink3(c2, "#ffdf81", 1.7);
  }
}
function drawTrail(c2, id, point2, t, time2 = 0, scale = 1, reduced2 = false, withArrow = true) {
  if (!Number.isInteger(id) || !palettes2[id] || t <= 0 || !Number.isFinite(t) || !(scale > 0)) return;
  const colors2 = palettes2[id], [shade, hot, light3] = colors2;
  const span = reduced2 ? 0.29 : 0.615;
  const first = Math.max(0, t - span), a = point2(first), b = point2(t);
  c2.save();
  c2.lineJoin = "round";
  c2.lineCap = "round";
  c2.setLineDash([]);
  const opacity = c2.globalAlpha;
  const ramp2 = (color) => {
    const g2 = c2.createLinearGradient(a.x, a.y, b.x, b.y);
    g2.addColorStop(0, color + "00");
    g2.addColorStop(0.4, color + "aa");
    g2.addColorStop(1, color);
    return g2;
  };
  const line3 = [], steps = 24;
  for (let i = 0; i <= steps; i++) {
    const u = first + (t - first) * i / steps;
    line3.push(point2(u));
  }
  c2.beginPath();
  for (const p of line3) c2.lineTo(p.x, p.y);
  c2.globalAlpha = opacity * 0.25;
  ink3(c2, ramp2(shade), scale * 13);
  c2.globalAlpha = opacity * 0.58;
  ink3(c2, ramp2(hot), scale * 8);
  c2.globalAlpha = opacity;
  ink3(c2, ramp2(hot), scale * 4);
  ink3(c2, ramp2(light3), scale * 1.8);
  if (!reduced2) {
    const accent = ramp2(light3);
    for (const sign of [-1, 1]) {
      c2.beginPath();
      for (let i = 0; i <= steps; i++) {
        const p = line3[i], q2 = line3[Math.max(0, i - 1)], u = i / steps;
        const dx2 = p.x - q2.x, dy = p.y - q2.y, len = Math.hypot(dx2, dy) || 1;
        const d = scale * sign * (4 + 7 * Math.sin((t - first) * 11 * u + time2 * 4.1)) * Math.sin(u * Math.PI);
        c2.lineTo(p.x - dy * d / len, p.y + dx2 * d / len);
      }
      c2.globalAlpha = opacity * 0.88;
      ink3(c2, accent, scale * 1.14);
    }
    const step = id === 2 || id === 6 ? 0.113 : 0.087;
    for (let i = 0; i < 19; i++) {
      const u = 0.018 + i * step;
      if (u >= t) break;
      const age = (t - u) / span;
      if (age >= 1) continue;
      const emit = u + (t - u) * 0.13;
      const p = point2(emit), q2 = point2(emit - 4e-3);
      const angle2 = Math.atan2(p.y - q2.y, p.x - q2.x);
      const r = scale * (i % 2 ? -1 : 1) * (7 + age * 20 + 4 * Math.sin(time2 * 3 + i * 11)) * clamp2(age * 7);
      const x = p.x - Math.sin(angle2) * r, y = p.y + Math.cos(angle2) * r;
      const power2 = clamp2(age * 5) * clamp2((1 - age) * 2);
      c2.globalAlpha = opacity * power2;
      const k = scale * (0.65 + 0.32 * power2) * (0.79 + 0.23 * shimmer(i, time2 * 0.32));
      c2.save();
      c2.translate(x, y);
      c2.scale(k, k);
      ornament(c2, id, angle2, time2, i, colors2);
      c2.restore();
    }
    for (let i = 0; i < 58; i++) {
      const birth = 0.015 + i * 0.022;
      if (birth >= t) break;
      const elapsed = t - birth, age = elapsed / span;
      if (age > 1) continue;
      const p = point2(birth + elapsed * 0.11);
      const r = scale * clamp2(age * 4);
      const x = p.x + r * 10 * Math.cos(i * 53.57 + age * 2);
      const y = p.y + r * (9 + age * 21) * Math.sin(i * 25.86 + age * 3.4);
      c2.globalAlpha = opacity * clamp2((1 - age) * 2) * clamp2(age * 10) * (0.44 + 0.56 * shimmer(i, time2));
      if (i % (id === 6 ? 2 : 4) === 0) twinkle(c2, x, y, scale * (1.8 + shimmer(i, time2) * 1.3), light3);
      else oval3(c2, x, y, r * 1.28, r * 1.28, i % 3 ? hot : "#fff7be");
    }
  }
  c2.globalAlpha = opacity;
  if (withArrow) previewArrow(c2, point2, t, scale);
  c2.restore();
}

// v8/volley.mjs
var rock = { ink: "#5e130a", body: "#bd2912", edge: "#ff7825", foil: "#ffca4f", tip: "#fff4be" };
var tide = { ink: "#062d52", body: "#1265a6", edge: "#1bbdd5", foil: "#79f4fb", tip: "#ecfffc" };
var smooth2 = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
var line = (c2, tint, w) => {
  c2.strokeStyle = tint;
  c2.lineWidth = w;
  c2.stroke();
};
var fill2 = (c2, tint) => {
  c2.fillStyle = tint;
  c2.fill();
};
var lerp2 = (a, b, t) => a + (b - a) * t;
function light2(c2, x, y, r, p) {
  const g2 = c2.createRadialGradient(x, y, 0, x, y, r);
  g2.addColorStop(0, p.tip);
  g2.addColorStop(0.26, p.foil + "bc");
  g2.addColorStop(0.62, p.edge + "58");
  g2.addColorStop(1, p.edge + "00");
  c2.fillStyle = g2;
  c2.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function drawnLimbs(g2, round) {
  const { x, y, k } = inWorld(round, g2.heroX, g2.foot + g2.delta, g2.size);
  const { grip, angle: angle2, limbs } = g2.actor;
  return limbs.map((points) => {
    const out = [];
    for (let i = 0; i < points.length; i += 2) {
      const [px, py] = along(grip, angle2, points[i], points[i + 1]);
      out.push(x + px * k, y + py * k);
    }
    return out;
  });
}
function limbTrack(points) {
  const [gx, gy, x, y, a, b, d, e, n, m, tx, ty, hx, hy] = points;
  return (q2, j = 0) => {
    if (q2 < 0.16) return [lerp2(gx, x, q2 / 0.16) + j, lerp2(gy, y, q2 / 0.16)];
    if (q2 > 0.77) {
      const t2 = (q2 - 0.77) / 0.23, v2 = 1 - t2;
      return [v2 * v2 * n + 2 * v2 * t2 * tx + t2 * t2 * hx + j, v2 * v2 * m + 2 * v2 * t2 * ty + t2 * t2 * hy];
    }
    const t = (q2 - 0.16) / 0.61, v = 1 - t;
    return [v ** 3 * x + 3 * v * v * t * a + 3 * v * t * t * d + t ** 3 * n + j, v ** 3 * y + 3 * v * v * t * b + 3 * v * t * t * e + t ** 3 * m];
  };
}
function limb2(c2, point2, p, full, age, reduced2, power2, side) {
  const warm = p === rock;
  const spread = (full ? 1.04 : 0.64) * (0.44 + 0.56 * power2);
  const gap = (reduced2 ? 0 : 3 * Math.sin(age * 2.25 + side)) + 3;
  const at = (t, j) => point2(t, 12 + (j + gap) * spread);
  const glow2 = c2.createLinearGradient(...at(0.02, 0), ...at(1, 0));
  for (const [u, col] of [[0, p.edge + "00"], [0.24, p.body + "55"], [0.53, p.edge + "a0"], [0.8, p.foil + "78"], [1, p.edge + "00"]]) glow2.addColorStop(u, col);
  c2.beginPath();
  c2.moveTo(...at(0.02, -4));
  if (warm) {
    c2.lineTo(...at(0.32, 26));
    c2.lineTo(...at(0.28, 12));
    c2.lineTo(...at(0.46, 24));
    c2.lineTo(...at(0.76, 43));
    c2.lineTo(...at(0.63, 20));
    c2.lineTo(...at(0.99, 7));
  } else {
    c2.bezierCurveTo(...at(0.3, 39), ...at(0.53, 26), ...at(0.63, 27));
    c2.quadraticCurveTo(...at(0.52, 16), ...at(0.51, 12));
    c2.bezierCurveTo(...at(0.73, 35), ...at(0.83, 19), ...at(1, 2));
  }
  for (let i = 12; i >= 1; i--) c2.lineTo(...at(i / 13, 0));
  c2.closePath();
  fill2(c2, glow2);
  line(c2, p.edge + "a8", 1.1);
  c2.beginPath();
  c2.moveTo(...at(0.05, 0));
  if (warm) {
    c2.lineTo(...at(0.36, 14));
    c2.lineTo(...at(0.46, 10));
    c2.lineTo(...at(0.75, 42));
    c2.lineTo(...at(0.54, 6));
    c2.lineTo(...at(0.76, 1));
  } else {
    c2.bezierCurveTo(...at(0.22, 26), ...at(0.42, 20), ...at(0.6, 25));
    c2.quadraticCurveTo(...at(0.47, 12), ...at(0.35, 6));
  }
  c2.closePath();
  fill2(c2, p.edge + "55");
  c2.beginPath();
  c2.moveTo(...at(0.1, 0));
  for (let i = 2; i <= 16; i++) c2.lineTo(...at(i / 16, 0));
  line(c2, p.edge + "55", 6);
  line(c2, p.foil, 1.9);
  c2.beginPath();
  c2.moveTo(...at(0.17, 6));
  if (warm) {
    c2.lineTo(...at(0.42, 16));
    c2.lineTo(...at(0.38, 6));
    c2.lineTo(...at(0.74, 40));
  } else {
    c2.quadraticCurveTo(...at(0.39, 19), ...at(0.6, 24));
    c2.moveTo(...at(0.53, 11));
    c2.quadraticCurveTo(...at(0.79, 31), ...at(0.97, 4));
  }
  line(c2, p.tip, 1.6);
  if (!full || reduced2) return;
  const alpha = c2.globalAlpha;
  for (let i = 0; i < 4; i++) {
    const t = (i * 0.25 + age * 0.78 + side * 0.12) % 1;
    const q2 = 1 - t;
    c2.globalAlpha = alpha * Math.sin(t * Math.PI) ** 1.2;
    const offset = 9 + q2 * (i === 1 ? 65 : 41);
    const [x, y] = at(q2, offset);
    c2.beginPath();
    c2.moveTo(x, y);
    c2.quadraticCurveTo(...at(q2 + 0.05, offset + 7), ...at(q2 + 0.1, offset + 11));
    line(c2, p.ink + "77", 6);
    line(c2, p.foil, 4);
    light2(c2, x, y, 9, p);
  }
  c2.globalAlpha = alpha;
}
function drawCharge(c2, g2, round, fx, age, aim, reduced2) {
  if (!fx || aim == null) return;
  const limbs = g2.actor.limbs;
  if (limbs.length !== 2) return;
  const { x, y, k } = inWorld(round, g2.heroX, g2.foot + g2.delta, g2.size);
  const p = fx.kind === "plate" ? rock : tide;
  const t = Math.max(0, age), power2 = reduced2 ? 1 : smooth2(t / 0.64);
  c2.save();
  c2.translate(x, y);
  c2.scale(k, k);
  c2.translate(...g2.actor.grip);
  c2.rotate(g2.actor.angle);
  c2.lineJoin = "round";
  c2.lineCap = "round";
  c2.globalAlpha *= (fx.full ? 1 : 0.79) * (reduced2 ? 1 : smooth2(t / 0.15));
  limbs.forEach((points, i) => limb2(c2, limbTrack(points), p, fx.full, t, reduced2, power2, i));
  const mid = -11;
  const grip = (limbs[0][0] + limbs[1][0]) / 2;
  const length = fx.full ? 74 : 46;
  c2.globalAlpha *= 0.42 + 0.55 * power2;
  const edge = c2.createLinearGradient(grip - length, mid, grip + 25, mid);
  edge.addColorStop(0, p.edge + "00");
  edge.addColorStop(0.48, p.foil);
  edge.addColorStop(0.93, p.tip);
  edge.addColorStop(1, p.foil + "00");
  c2.beginPath();
  c2.moveTo(grip - length, mid);
  c2.lineTo(grip + 25, mid);
  line(c2, edge, 4.6);
  light2(c2, grip + 17, mid, fx.full ? 26 : 16, p);
  c2.restore();
}
function release(c2, g2, round, p, tip, u, scale) {
  const t = u / 0.23, alpha = c2.globalAlpha;
  c2.globalAlpha = alpha * smooth2(t * 5) * smooth2((1 - t) * 1.55);
  drawnLimbs(g2, round).forEach((points, i) => {
    const [a, b] = limbTrack(points)(0.94 - 0.72 * t, 8);
    const sx = a, sy = b;
    const dx2 = tip.x - sx, dy = tip.y - sy;
    const start = Math.max(0, (t - 0.23) * 1.15);
    const at = (v, j) => [
      sx + v * dx2 + (g2.size * 0.17 + j) * v * (1 - v) * 3,
      sy + dy * v * v + (i ? 1 : -1) * j * v * (1 - v) * 2
    ];
    const grad2 = c2.createLinearGradient(sx, sy, tip.x, tip.y);
    grad2.addColorStop(0, p.edge + "00");
    grad2.addColorStop(0.42, p.edge);
    grad2.addColorStop(0.88, p.foil);
    grad2.addColorStop(1, p.tip);
    c2.beginPath();
    for (let j = 0; j <= 10; j++) c2.lineTo(...at(lerp2(start, 1, j / 10), 0));
    for (let j = 9; j >= 0; j--) {
      const w = p === rock ? j === 4 ? 13 : 5 : 7;
      c2.lineTo(...at(lerp2(start, 1, j / 10), w * scale * Math.sin(j * Math.PI / 10)));
    }
    c2.closePath();
    fill2(c2, grad2);
    line(c2, p.foil, scale);
  });
  c2.globalAlpha = alpha;
}
function wake(g2, aim, u, span, width) {
  return (q2, y = 0) => {
    const t = u - q2 * span;
    const a = arrowPath(g2, aim, t), b = arrowPath(g2, aim, t + 1e-3);
    const dx2 = b.x - a.x, dy = b.y - a.y;
    const f = y * width / Math.hypot(dx2, dy);
    return [a.x - dy * f, a.y + dx2 * f];
  };
}
function plume2(c2, p, at, side, alpha) {
  const a = (q2, y) => at(q2, y * side);
  c2.globalAlpha = alpha;
  c2.beginPath();
  c2.moveTo(...a(0.03, 1));
  if (p === rock) {
    c2.lineTo(...a(0.32, 10));
    c2.lineTo(...a(0.26, 6));
    c2.lineTo(...a(0.62, 15));
    c2.lineTo(...a(0.52, 8));
    c2.lineTo(...a(0.97, 12));
    c2.lineTo(...a(0.64, 4));
  } else {
    c2.bezierCurveTo(...a(0.21, 12), ...a(0.36, 14), ...a(0.54, 14));
    c2.quadraticCurveTo(...a(0.44, 11), ...a(0.38, 7));
    c2.quadraticCurveTo(...a(0.68, 14), ...a(0.94, 8));
  }
  c2.quadraticCurveTo(...a(0.31, 2), ...a(0.03, 1));
  c2.closePath();
  fill2(c2, p.body + "ac");
  line(c2, p.ink + "9a", 1.3);
  c2.beginPath();
  c2.moveTo(...a(0.05, 2));
  if (p === rock) {
    c2.lineTo(...a(0.38, 8));
    c2.lineTo(...a(0.31, 4));
    c2.lineTo(...a(0.61, 14));
    c2.lineTo(...a(0.4, 4));
    c2.lineTo(...a(0.79, 9));
  } else {
    c2.quadraticCurveTo(...a(0.27, 11), ...a(0.5, 13));
    c2.moveTo(...a(0.37, 6));
    c2.quadraticCurveTo(...a(0.6, 13), ...a(0.78, 9));
  }
  line(c2, p.foil, 1.7);
}
function drawFlight(c2, g2, round, fx, reduced2) {
  if (!fx || !round.projectile) return;
  const { u, aim } = round.projectile;
  if (u <= 0) return;
  const p = fx.kind === "plate" ? rock : tide;
  const hasTrail = round.gear?.trail != null;
  const scale = clamp(g2.unit / 420, 0.8, 1.7);
  const length = (hasTrail ? 85 : fx.full ? 150 : 112) * scale;
  const q2 = arrowPath(g2, aim, u), r = arrowPath(g2, aim, u - 0.01);
  const span = Math.min(u, (reduced2 ? 0.64 : 1) * length * 0.01 / Math.hypot(q2.x - r.x, q2.y - r.y), 0.56);
  const stretch = smooth2(u * g2.length / (0.53 * length));
  const width = scale * (fx.full ? 1.24 : 0.63) * (reduced2 ? 0.45 : 1) * (0.35 + 0.65 * stretch);
  const at = wake(g2, aim, u, span, width);
  const [x, y] = at(1);
  c2.save();
  c2.lineJoin = "round";
  c2.lineCap = "round";
  if (fx.full && !reduced2 && u < 0.23) release(c2, g2, round, p, q2, u, scale);
  const alpha = c2.globalAlpha * (hasTrail ? 0.72 : 1) * smooth2(u / 0.07);
  if (!reduced2 && fx.full) {
    plume2(c2, p, at, 1, alpha * stretch);
    plume2(c2, p, at, -1, alpha * 0.91 * stretch);
  }
  const ink4 = c2.createLinearGradient(x, y, q2.x, q2.y);
  ink4.addColorStop(0, p.body + "00");
  ink4.addColorStop(0.42, p.body + "bd");
  ink4.addColorStop(0.83, p.edge);
  ink4.addColorStop(1, p.foil);
  c2.globalAlpha = alpha;
  c2.beginPath();
  c2.moveTo(x, y);
  for (let i = 19; i >= 0; i--) c2.lineTo(...at(i / 20));
  line(c2, ink4, 10 * width);
  line(c2, ink4, 7 * width);
  const ridge2 = c2.createLinearGradient(x, y, q2.x, q2.y);
  ridge2.addColorStop(0, p.edge + "00");
  ridge2.addColorStop(0.45, p.foil);
  ridge2.addColorStop(1, p.tip);
  line(c2, ridge2, 2.6 * scale);
  if (!reduced2) light2(c2, q2.x, q2.y, (fx.full ? 14 : 9) * scale, p);
  c2.restore();
}
function drawDraft(c2, g2, s2, fx, age, reduced2) {
  if (!fx?.full || reduced2 || age <= 0) return;
  const limbs = drawnLimbs(g2, s2);
  if (limbs.length !== 2) return;
  const k = g2.size / 512;
  const p = fx.kind === "plate" ? rock : tide;
  const rise2 = smooth2(age / 0.55) * g2.actor.lift;
  c2.save();
  for (const side of [0, 1]) {
    const [nx, ny] = limbs[side].slice(-2);
    const dir = side ? 1 : -1;
    const size = k * (s2.mounted ? 0.81 : 1);
    c2.save();
    c2.translate(nx, ny);
    c2.scale(size, dir * size);
    c2.lineJoin = "round";
    c2.lineCap = "round";
    const drift = Math.sin(age * 2.7 + side) * 5;
    const wind = c2.createLinearGradient(-382, 0, 4, 0);
    wind.addColorStop(0, p.edge + "00");
    wind.addColorStop(0.4, p.edge + "a4");
    wind.addColorStop(0.92, p.foil);
    wind.addColorStop(1, p.tip);
    c2.globalAlpha = rise2 * 0.91;
    c2.beginPath();
    c2.moveTo(-432, -91 + drift);
    if (p === rock) {
      c2.lineTo(-239, -8 + drift);
      c2.lineTo(-275, -33 + drift);
      c2.lineTo(-154, 5);
      c2.lineTo(-174, -7);
      c2.lineTo(-73, 9);
      c2.lineTo(0, 0);
      c2.lineTo(-148, -3);
      c2.lineTo(-245, -24);
      c2.lineTo(-212, -6);
    } else {
      c2.bezierCurveTo(-255, -56 + drift, -185, 43 + drift, 0, 0);
      c2.bezierCurveTo(-159, 17, -191, -22 + drift, -284, -42 + drift);
      c2.quadraticCurveTo(-227, -19, -246, -19);
    }
    c2.closePath();
    fill2(c2, wind);
    c2.beginPath();
    c2.moveTo(-395, -80 + drift);
    c2.bezierCurveTo(-240, -30 + drift, -119, 23 + drift, 0, 0);
    line(c2, wind, 4);
    c2.beginPath();
    c2.moveTo(-263, -2);
    c2.quadraticCurveTo(-158, 38 + drift, -62, 14);
    c2.globalAlpha = rise2 * 0.7;
    line(c2, wind, 2.5);
    for (let i = 0; i < 6; i++) {
      const u = (i * 0.16667 + age * (0.53 + i * 0.019)) % 1;
      c2.globalAlpha = rise2 * Math.sin(u * Math.PI) ** 1.4;
      const ax = -400 * (1 - u), ay = -86 * (1 - u) ** 2 + 18 + 14 * Math.sin(i * 2 + u * 3);
      c2.beginPath();
      c2.moveTo(ax, ay);
      c2.lineTo(ax + 18, ay + 3 * (1 - u));
      c2.lineTo(ax + 5, ay + 4);
      c2.closePath();
      fill2(c2, p.foil);
    }
    c2.restore();
  }
  c2.restore();
}

// v8/bulwark.mjs
var sat = (x) => Math.min(1, Math.max(0, x));
var rise = (x) => 1 - (1 - sat(x)) ** 3;
var ease2 = (x) => sat(x) ** 2 * (3 - 2 * sat(x));
var cuts = /* @__PURE__ */ new Map();
function carve(c2, d, fill3, edge, width = 1) {
  let path4 = cuts.get(d);
  if (!path4) {
    path4 = new Path2D(d);
    cuts.set(d, path4);
  }
  if (fill3) {
    c2.fillStyle = fill3;
    c2.fill(path4);
  }
  if (edge) {
    c2.lineWidth = width;
    c2.strokeStyle = edge;
    c2.stroke(path4);
  }
}
function wash(c2, x1, y1, x2, y2, ...inks) {
  const g2 = c2.createLinearGradient(x1, y1, x2, y2);
  inks.forEach((ink4, i) => g2.addColorStop(i / (inks.length - 1), ink4));
  return g2;
}
function haze(c2, x, y, w, h, color) {
  c2.save();
  c2.translate(x, y);
  c2.scale(w, h);
  const g2 = c2.createRadialGradient(0, 0, 0, 0, 0, 1);
  g2.addColorStop(0, color);
  g2.addColorStop(1, color.slice(0, 7) + "00");
  c2.fillStyle = g2;
  c2.fillRect(-1, -1, 2, 2);
  c2.restore();
}
function ridge(c2, x, wide, tall, t, delay) {
  const k = rise((t - delay) / 0.21);
  if (k === 0) return;
  c2.save();
  c2.translate(x, -5);
  c2.scale(wide, k * tall);
  const edge = wash(c2, 0, -204, 0, -2, "#fff8cc", "#ffc151", "#f49930", "#98411a66");
  const clay = wash(c2, 0, -207, 0, 0, "#ff9d28", "#be3814", "#741e17", "#381d21bc", "#461f19a0");
  carve(c2, "M-23 0L-20 -61L-13 -78L-15 -92L-9 -119L-4 -122L0 -161L18 -206L21 -165L30 -147L28 -124L34 -112L30 -81L35 -57L27 -22L22 0Z", clay, edge, 2);
  carve(c2, "M-22 -2L-19 -61L-12 -78L-14 -92L-8 -118L-3 -121L1 -161L17 -202L6 -146L5 -99L-3 -91L1 -86L-12 -36Z", "#39111ac9");
  carve(c2, "M18 -204L19 -164L28 -147L26 -125L17 -114L21 -144L12 -152Z", "#ffe177");
  carve(c2, "M-5 -97L3 -159L16 -197L6 -147L7 -124Z", "#e56b22");
  carve(c2, "M30 -81L33 -111L28 -122L16 -97L19 -83L9 -38Z", "#ffac39");
  carve(c2, "M6 -102L17 -143L14 -111L18 -106L13 -84L4 -54L3 -69L-6 -35Z", "#671417");
  carve(c2, "M30 -78L24 -45L30 -58L22 -10M-20 -10L-14 -58L-5 -70L1 -90M0 -130L2 -157L17 -202M-7 -48L3 -88L14 -110L16 -135", null, edge, 1.4);
  carve(c2, "M17 -203L21 -165L30 -147L28 -124L34 -112L31 -94L28 -113L25 -119L26 -143L17 -162Z", "#fff0a1");
  const y = -208 + rise((t - delay - 0.06) / 0.54) * 278;
  carve(
    c2,
    "M-18 -18L-7 -115L16 -197L12 -125L25 -145L13 -61L-2 -28Z",
    wash(c2, 0, y - 54, 0, y + 32, "#ffda6000", "#ffe5989a", "#ec540000")
  );
  c2.restore();
}
function mountains(c2, t, full) {
  haze(c2, 81, -105, 64, 123, "#ff800090");
  if (full) ridge(c2, 54, 0.68, 0.74, t, 0.012);
  ridge(c2, 84, 1, full ? 1 : 0.88, t, 0);
  if (full) ridge(c2, 112, 0.64, 0.65, t, 0.045);
  const k = rise((t - 0.05) / 0.37);
  if (!k) return;
  c2.save();
  c2.scale(k, 1);
  const fog = wash(c2, 0, 0, 0, -62, "#92241400", "#c73916ce", "#ffbe47cc");
  carve(c2, "M-35 -9Q-11 -13 42 -17L62 -33L71 -27L89 -56L99 -42L113 -49L146 -17L113 -21L87 -10L123 -6Q60 5 -35 -9Z", fog);
  carve(c2, "M-35 -9Q-3 -15 42 -17L62 -33L71 -27L89 -56L99 -42L113 -49L147 -16L113 -46L99 -39L90 -51L69 -18L62 -29L44 -14Z", "#ffe98b");
  carve(c2, "M22 -27C54 -24 64 -47 99 -36Q148 -15 168 -32C160 -23 143 -20 114 -27S80 -43 51 -30Q40 -25 22 -27Z", "#ffed9a");
  carve(c2, "M-31 -2C32 -19 51 -5 99 -13S155 -19 176 -5C137 -21 111 -5 76 -6S22 -13 -31 -2Z", "#f8b133");
  c2.restore();
}
function tide2(c2, t, full) {
  const k = rise(t / 0.24);
  if (k === 0) return;
  c2.save();
  c2.translate(96, -109);
  c2.scale(k, k);
  c2.translate(-96, 109);
  haze(c2, 92, -111, 68, 118, "#17bcdf99");
  const pool = wash(c2, 0, 0, 0, -218, "#048aa355", "#015174dd", "#102f51ef", "#47d6f5a2");
  carve(c2, "M-13 -6C136 -25 110 -147 40 -212C158 -176 155 -17 28 -4Z", pool);
  const rows2 = 10;
  for (let j = rows2 - 1; j >= 0; j--) {
    for (let i = full ? -1 : 0; i <= 1; i++) {
      const u = (j + 0.6 + (i === 0 ? 0 : 0.42)) / rows2;
      if (u > 1) continue;
      const v = Math.PI * u;
      const x = 48 + Math.sin(v) * 53 + i * 15;
      const y = -197 + u * 174;
      const shine = Math.exp(-(((u - t * 1.8 + 0.11) / 0.24) ** 2));
      c2.save();
      c2.translate(x, y);
      c2.rotate(-Math.atan(0.96 * Math.cos(v)));
      const width = 0.72 + 0.28 * Math.sin(v);
      c2.scale(width, i === 0 ? 1.12 : 1);
      const cell = wash(c2, -9, -9, 10, 12, "#05213e", "#026b91", i === 1 ? "#a6f9ff" : "#34b4ce");
      carve(c2, "M-11 -8Q0 -17 11 -8Q10 6 0 16Q-10 6 -11 -8Z", cell, "#053651", 1.55);
      carve(c2, "M-10 -6Q-6 5 0 10Q7 3 11 -8Q10 7 0 15Q-9 6 -10 -6Z", i === 1 ? "#e1ffff" : "#90f4f2");
      carve(c2, "M0 -8L3 0L0 7L-2 1Z", "#63e1f4");
      if (shine > 0.01) {
        c2.globalAlpha *= shine * 0.55;
        carve(c2, "M0 14Q-9 7 -10 -9L0 -12L10 -8Q10 3 0 14Z", "#e2ffff");
      }
      c2.restore();
    }
  }
  const foam = wash(c2, 0, 0, 0, -218, "#68edff22", "#6fe6fc", "#ffffff", "#b6fffda9");
  carve(c2, "M25 -206C165 -172 121 -21 26 -14C130 -34 149 -164 25 -206Z", foam);
  carve(c2, "M11 -227C119 -212 174 -97 91 -28C163 -106 114 -196 11 -227Z", foam);
  carve(c2, "M-40 -14Q87 2 123 -95Q104 1 -40 -14Z", foam);
  if (full) {
    carve(c2, "M-65 -1C-11 -17 26 -3 72 -19S123 -38 160 -21C95 -41 109 -4 36 -7Q-24 -10 -65 -1Z", foam);
    carve(c2, "M45 -201Q84 -197 93 -174Q79 -202 29 -212L5 -221Z", "#abf7fd");
  }
  c2.restore();
}
var chips = Array.from({ length: 18 }, (_, i) => ({
  delay: i * 29 % 17 * 5e-3,
  tilt: (i * 13 % 19 / 18 - 0.5) * 2.34,
  speed: 52 + i * 47 % 79,
  spin: (i % 2 ? -1 : 1) * (1.7 + i % 5),
  size: 2 + i * 3 % 7 * 0.68
}));
function scatter(c2, t, rock2, full, parry, blast) {
  const ink4 = rock2 ? "#71231f" : "#037093", rim3 = rock2 ? "#ffd265" : "#dcffff";
  for (let i = 0; i < (full ? 18 : 9); i++) {
    const { delay, tilt, speed, spin, size } = chips[i];
    const f = (t - delay - 0.054) / 0.79;
    if (f <= 0 || f >= 1) continue;
    const r = (1 - Math.exp(-2.7 * f)) * speed * (parry ? 1 : 0.83);
    const x = Math.cos(tilt) * r, y = Math.sin(tilt) * r + (rock2 ? 72 : 42) * f * f - (parry ? 32 : 8) * f;
    c2.save();
    c2.translate(x, y);
    c2.globalAlpha *= rise(f / 0.1) * (1 - ease2((f - 0.36) / 0.64));
    c2.rotate(tilt + spin * f);
    if (blast && i % 3 === 0) {
      c2.scale(size, size);
      carve(c2, "M-3 0L0 -.27L1 0L0 .29Z", rim3);
    } else if (rock2) {
      c2.scale(size, size);
      carve(c2, "M-1 -.38L.44 -.74L1 .3L.19 .93L-.62 .52Z", ink4, rim3, 0.19);
      carve(c2, "M-1 -.38L.44 -.74L-.25 .21Z", rim3);
    } else {
      c2.scale(size, size);
      carve(c2, "M-1.6 0Q.65 -1.2 1 0Q.42 .89 -1.6 0Z", "#5ee5fa", rim3, 0.16);
    }
    c2.restore();
  }
}
function drawWard(c2, g2, round, fx, age, kind, result, reduced2) {
  if (!fx || age < 0 || age >= 1.15 || result !== "absorb" && result !== "parry") return;
  const rock2 = fx.kind === "plate", parry = result === "parry";
  const t = reduced2 ? 0.34 : age;
  const size = g2.size / 200, offset = round.mounted ? 16 : 0;
  c2.save();
  c2.globalAlpha *= rise(age / 0.085) * (1 - ease2((age - 0.47) / 0.68)) * (fx.full ? 0.98 : 0.87);
  c2.translate(g2.heroX + (offset + (parry ? 11 * rise(t / 0.29) : 0)) * size, g2.foot + (g2.delta || 0));
  c2.scale(size, size);
  c2.lineJoin = "bevel";
  c2.lineCap = "round";
  if (rock2) mountains(c2, t, fx.full);
  else tide2(c2, t, fx.full);
  c2.translate(rock2 ? 114 : 121, -117);
  if (!reduced2) {
    scatter(c2, t, rock2, fx.full, parry, kind === "blast");
    const reach = rise((t - 0.035) / 0.32) * (parry ? 1 : 0.6);
    c2.globalAlpha *= 1 - ease2((t - 0.2) / 0.46);
    c2.scale(reach, reach);
    const rim3 = rock2 ? "#fff1a8" : "#e1ffff";
    if (parry) carve(c2, "M-2 6Q26 -55 123 -93Q33 -48 4 14Z", rim3);
    carve(c2, "M2 -8Q32 14 40 68Q20 6 -1 2Z", rim3);
    haze(c2, 1, 0, 34, 40, rock2 ? "#ffb820a9" : "#66fbff9a");
  }
  c2.restore();
}

// v8/paint.mjs
var TAU2 = Math.PI * 2;
var flame = "#ffb24f";
var gold3 = "#ffed9b";
var ice = "#a5ecec";
var ellipse = (ctx, x, y, rx, ry, fill3) => {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU2);
  ctx.fillStyle = fill3;
  ctx.fill();
};
function glow(ctx, x, y, r, col, alpha = 1) {
  if (r <= 0) return;
  const grad2 = ctx.createRadialGradient(x, y, 0, x, y, r);
  grad2.addColorStop(0, col);
  grad2.addColorStop(0.34, col + "65");
  grad2.addColorStop(1, col + "00");
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = grad2;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.restore();
}
function ring(c2, x, y, r, col, width = 1, dash = []) {
  c2.save();
  c2.beginPath();
  c2.arc(x, y, r, 0, TAU2);
  c2.lineWidth = width;
  c2.strokeStyle = col;
  c2.setLineDash(dash);
  c2.stroke();
  c2.restore();
}
function ray(c2, a, b, color, width) {
  c2.strokeStyle = color;
  c2.beginPath();
  c2.moveTo(a.x, a.y);
  c2.lineTo(b.x, b.y);
  c2.lineWidth = width;
  c2.stroke();
}
function diamond(c2, x, y, r, tint) {
  c2.fillStyle = tint;
  c2.beginPath();
  c2.moveTo(x, y - r * 1.4);
  c2.lineTo(x + r * 0.25, y - r * 0.22);
  c2.lineTo(x + r, y);
  c2.lineTo(x + r * 0.25, y + r * 0.22);
  c2.lineTo(x, y + r * 1.4);
  c2.lineTo(x - r * 0.25, y + r * 0.22);
  c2.lineTo(x - r, y);
  c2.lineTo(x - r * 0.25, y - r * 0.22);
  c2.fill();
}
var windows = [
  [901, 493],
  [901, 514],
  [901, 529],
  [895, 556],
  [925, 610],
  [978, 599],
  [1053, 625],
  [1097, 668],
  [1088, 694],
  [1225, 649],
  [1176, 718],
  [1202, 717],
  [1232, 694],
  [1260, 667],
  [1332, 711],
  [1127, 660],
  [1024, 653],
  [1008, 615],
  [904, 639],
  [870, 659],
  [853, 673],
  [759, 678],
  [828, 673],
  [716, 686],
  [698, 679],
  [667, 693],
  [615, 635],
  [594, 650],
  [555, 675],
  [539, 678],
  [526, 617],
  [468, 641],
  [390, 635],
  [387, 650],
  [356, 661],
  [390, 697],
  [321, 736],
  [300, 705],
  [222, 601],
  [625, 604],
  [689, 627],
  [803, 631],
  [856, 608],
  [824, 584],
  [934, 715],
  [941, 738],
  [738, 759],
  [650, 751],
  [790, 745],
  [977, 797],
  [484, 760],
  [1171, 777]
];
function createPainter(canvas2, city2, reduced2) {
  const c2 = canvas2.getContext("2d", { alpha: false });
  const base = document.createElement("canvas");
  const nightMap = document.createElement("canvas");
  const field2 = document.createElement("canvas");
  const petals = [];
  const sparks = [];
  let backdrop;
  function resize2(g2, home, round) {
    const { w, h, portrait } = g2;
    const dpr = Math.min(Math.max(1.5, devicePixelRatio), 3, Math.sqrt(41e5 / (w * h)));
    for (const layer of [canvas2, base, nightMap, field2]) {
      layer.width = Math.round(w * dpr);
      layer.height = Math.round(h * dpr);
      const ctx = layer.getContext("2d");
      ctx.setTransform(layer.width / w, 0, 0, layer.height / h, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
    }
    const b = base.getContext("2d");
    const baseY = portrait && home ? Math.min(h * 0.812, document.getElementById("start").getBoundingClientRect().top - 11) : g2.foot;
    const k = portrait ? (baseY - 9) / 848 : Math.max(w / 1536, h / 1024);
    const dx2 = portrait ? w * 0.25 - 592 * k : (w - 1536 * k) * 0.5;
    const y = portrait ? 0 : Math.min(0, (h - k * 1024) * 0.23);
    b.fillStyle = "#051424";
    b.fillRect(0, 0, w, h);
    b.drawImage(city2, dx2, y, 1536 * k, 1024 * k);
    if (!portrait) {
      const roofY = home ? h * 0.821 : g2.foot - 10;
      b.save();
      b.translate(dx2, roofY - 817 * k);
      b.scale(k, k);
      b.beginPath();
      b.moveTo(0, 803);
      b.lineTo(162, 803);
      b.quadraticCurveTo(738, 899, 1365, 797);
      b.lineTo(1536, 793);
      b.lineTo(1536, 1024);
      b.lineTo(0, 1024);
      b.closePath();
      b.clip();
      b.drawImage(city2, 0, 0, 1536, 1024);
      b.restore();
    }
    backdrop = { x: dx2, y, k, sy: k, baseY };
    const shade = (x1, y1, x2, y2, stops) => {
      const gr = b.createLinearGradient(x1, y1, x2, y2);
      for (const [pos, col] of stops) gr.addColorStop(pos, col);
      b.fillStyle = gr;
      b.fillRect(0, 0, w, h);
    };
    if (home && !portrait) shade(0, 0, w, 0, [[0, "#01111fd4"], [0.325, "#07182968"], [0.58, "#01152300"], [1, "#01152315"]]);
    if (home && portrait) shade(w, 0.15 * h, 0.5 * w, 0.39 * h, [[0, "#06122478"], [1, "#0d324000"]]);
    shade(0, 0, 0, h, [[0, "#041422c5"], [0.18, "#0521350c"], [0.53, "#09162600"], [0.8, "#030d1c32"], [1, "#020915c1"]]);
    if (!home && round.weather !== "night") {
      const { image, tile = 0, cols = 1, rows: rows2 = 1 } = portrait && w / h < 0.78 && round.scenery.vertical || round.scenery;
      const sw = image.naturalWidth / cols, sh = image.naturalHeight / rows2;
      const scale = Math.max(w / (sw - 5), h / (sh - 5));
      const bw = (sw - 5) * scale, bh = (sh - 5) * scale;
      const focus = [0.35, 0.52, 0.52, 0.39, 0.33, 0.55, 0.64, 0.64, 0.52, 0.51, 0.5, 0.5][round.chapter];
      b.drawImage(image, sw * (tile % cols) + 2.5, sh * Math.floor(tile / cols) + 2.5, sw - 5, sh - 5, (w - bw) * focus, (h - bh) * 0.41, bw, bh);
      shade(0, 0, 0, h, [[0, "#061721f2"], [0.19, "#05223738"], [0.37, "#07132818"], [0.62, "#0513221e"], [0.83, "#06152688"], [1, "#04121ee0"]]);
      shade(w, 0, 0, 0, [[0, "#05142b21"], [0.42, "#07162a0a"], [1, "#16101317"]]);
    }
    const mask = nightMap.getContext("2d");
    const dark2 = mask.createLinearGradient(0, h * 0.34, 0, h * 0.86);
    for (const [pos, al] of [[0, 0], [0.35, 0.48], [0.74, 0.7], [1, 0.45]]) dark2.addColorStop(pos, "rgba(1,17,36," + al + ")");
    mask.fillStyle = dark2;
    mask.fillRect(0, 0, w, h);
    const f = field2.getContext("2d");
    const v = f.createLinearGradient(0, h * (portrait ? 0.78 : 0.72), 0, h);
    v.addColorStop(0, "#04132200");
    v.addColorStop(0.57, "#051422bf");
    v.addColorStop(1, "#020e1bf7");
    f.fillStyle = v;
    f.fillRect(0, 0, w, h);
    c2.drawImage(base, 0, 0, w, h);
    sparks.length = petals.length = 0;
  }
  function cityLights(g2, light3, time2, home) {
    const { x, y, k, sy } = backdrop;
    const { w, h, unit } = g2;
    c2.drawImage(base, 0, 0, w, h);
    if (!home) {
      c2.globalAlpha = 1 - light3 * 0.98;
      c2.drawImage(nightMap, 0, 0, w, h);
      c2.globalAlpha = 1;
    }
    c2.save();
    c2.globalCompositeOperation = "lighter";
    windows.forEach(([ax, ay], i) => {
      const intensity = clamp((light3 - i * 23 % 47 / 60) * 5);
      const px = x + ax * k, py = y + ay * sy;
      if (!intensity || px < -25 || px > w + 25) return;
      const r = (i % 3 + 4) * unit * 4e-3;
      glow(c2, px, py, r * 1.58, flame, intensity * (0.31 + 0.08 * Math.sin(time2 * 3.3 + i)));
      ellipse(c2, px, py, r * 0.22, r * 0.06, "rgba(255,204,105," + intensity * 0.83 + ")");
    });
    c2.restore();
    for (let i = 0; i < (home ? 48 : 12) + 42 * light3; i++) {
      const u = i * 217 % 983 / 983 + Math.sin(time2 * 0.38 + i * 54) * 0.011;
      const abs = (i * 0.7632 + time2 * (9e-3 + i % 5 * 1e-3)) % 1;
      const py = h * (0.69 - abs * 0.68);
      const px = u * w;
      const size = (1 + i * 19 % 8 * 0.65) * unit / 610;
      const lamp = i % 4 === 0 || i % 7 === 0;
      c2.globalAlpha = clamp((1 - abs) * 5) * clamp(abs * 12) * (home ? 0.94 : 0.53);
      if (lamp) {
        c2.save();
        c2.translate(px, py);
        c2.rotate(Math.sin(i + time2) * 0.15);
        glow(c2, 0, 0, size * 5, "#ff9638", 0.62);
        c2.fillStyle = "#ff914c";
        c2.fillRect(-size * 0.68, -size, size * 1.36, size * 1.75);
        ellipse(c2, 0, size * 0.49, size * 0.55, size * 0.36, "#ffec91");
        c2.restore();
      } else {
        ellipse(c2, px, py, size * 0.24, size * 0.32, "#ffd591");
        if (i % 3 === 0) glow(c2, px, py, size * 2.8, flame, 0.64);
      }
    }
    c2.globalAlpha = 1;
  }
  function archer(g2, home, time2, s2) {
    const { w, h, heroX, foot: foot2, size, portrait } = g2;
    const scale = home ? Math.min(portrait ? 0.91 * w : 0.55 * w, (portrait ? 0.407 : 0.71) * h) : size;
    const x = home ? w * (portrait ? 0.445 : 0.716) : heroX;
    const y = home ? portrait ? backdrop.baseY : h * 0.867 : foot2;
    c2.save();
    const ground = s2?.mounted && !home ? y + g2.delta - scale * 0.038 : y;
    c2.save();
    c2.translate(x, ground);
    c2.scale(1, 0.122);
    const shadow = c2.createRadialGradient(0, 0, 0, 0, 0, scale * 0.48);
    shadow.addColorStop(0, "#020815b5");
    shadow.addColorStop(0.69, "#02081588");
    shadow.addColorStop(1, "#02081500");
    c2.fillStyle = shadow;
    c2.fillRect(-scale * 0.5, -scale * 0.5, scale, scale);
    c2.restore();
    if (home) {
      c2.translate(x, y);
      if (!portrait) c2.scale(-1, 1);
      glow(c2, 0, -scale * 0.42, scale * 0.55, "#ffa552", 0.27);
      drawFigure(c2, s2, form(s2, { age: 1, time: time2, aim: -0.12, reduce: reduced2 }), 0, 0, scale, time2);
    } else drawFigure(c2, s2, g2.actor, x, y + g2.delta, scale, time2);
    c2.restore();
  }
  function glint(a, r, shade, kind) {
    petals.push({ x: a.x, y: a.y, r, shade, kind, age: 0 });
  }
  function burst(a, r, shade, large = false) {
    const amount = reduced2 ? 5 : large ? 62 : 24;
    glint(a, r, shade, "pulse");
    for (let i = 0; i < amount; i++) {
      const angle2 = (i + Math.random() * 0.58) / amount * TAU2;
      const speed = (0.44 + 0.69 * Math.random()) * r * (large ? 2.3 : 3.4);
      sparks.push({
        x: a.x,
        y: a.y,
        vx: Math.cos(angle2) * speed,
        vy: Math.sin(angle2) * speed - r * 0.3,
        ay: r * 1.93,
        r: Math.max(1, r * 0.034),
        age: 0,
        life: (large ? 0.98 : 0.53) * (0.56 + 0.66 * Math.random()),
        shade: i % 3 ? shade : gold3
      });
    }
  }
  function effects(dt) {
    c2.save();
    c2.globalCompositeOperation = "lighter";
    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      p.age += dt;
      const t = p.age / 0.56;
      if (t >= 1) {
        petals.splice(i, 1);
        continue;
      }
      c2.globalAlpha = 1 - t;
      if (p.kind === "pulse") {
        const radius = p.r * (1 - Math.pow(1 - t, 3));
        glow(c2, p.x, p.y, radius, p.shade, 0.39);
        ring(c2, p.x, p.y, radius, p.shade, 1.8);
        ring(c2, p.x, p.y, radius * 0.82, p.shade, 1, [3, 5]);
      } else {
        ray(c2, p, p.kind, p.shade, 1.8);
        const f = clamp(t * 3);
        glow(c2, p.x + f * (p.kind.x - p.x), p.y + f * (p.kind.y - p.y), p.r, p.shade);
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const a = sparks[i];
      a.age += dt;
      if (a.age > a.life) {
        sparks.splice(i, 1);
        continue;
      }
      const alpha = 1 - a.age / a.life;
      a.vx *= Math.exp(-2.2 * dt);
      a.vy = (a.vy + a.ay * dt) * Math.exp(-1.55 * dt);
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      c2.globalAlpha = alpha;
      ray(c2, a, { x: a.x - a.vx * 0.04, y: a.y - a.vy * 0.04 }, a.shade, a.r * 0.73);
      diamond(c2, a.x, a.y, a.r * 1.38, a.shade);
    }
    c2.restore();
  }
  function sigil(p, r, t) {
    c2.save();
    c2.translate(p.x, p.y);
    c2.rotate(t * 0.55);
    glow(c2, 0, 0, r * 1.33, flame, 0.57);
    c2.beginPath();
    for (let i = 0; i < 80; i++) {
      const a = i * TAU2 / 80, l = r * (0.55 + 0.32 * Math.cos(5 * a));
      c2.lineTo(Math.cos(a) * l, Math.sin(a) * l);
    }
    c2.closePath();
    c2.strokeStyle = "#ffedb1";
    c2.lineWidth = 1.6;
    c2.stroke();
    diamond(c2, 0, 0, r * 0.35, gold3);
    c2.restore();
  }
  function festival(g2, round, t, aim, time2) {
    const projected = aim === null ? null : forecast(g2, round, aim);
    const { lamps, flowers } = targets(g2, round);
    const red2 = lamps.filter((a) => !a.optional && !round.done.has(a.id));
    const active2 = round.projectile;
    if (aim !== null && round.gear.tool === "relic-5-2") {
      const ref2 = flowers[0] || red2.at(-1);
      if (ref2) {
        const pt = arrowPath(g2, aim, (ref2.x - g2.x) / g2.length);
        const n = g2.radius * 0.77;
        c2.save();
        ring(c2, pt.x, pt.y, n, "#16323e", 3.8);
        ring(c2, pt.x, pt.y, n, "#abfff4", 2.2);
        for (let k = 0; k < 4; k++) {
          const dx2 = Math.cos(k * Math.PI / 2), dy = Math.sin(k * Math.PI / 2);
          ray(c2, { x: pt.x + n * 0.63 * dx2, y: pt.y + n * 0.63 * dy }, { x: pt.x + n * 1.48 * dx2, y: pt.y + n * 1.48 * dy }, "#b5fff7", 2.5);
        }
        c2.restore();
      }
    }
    const special = lamps.find((a) => a.kind === "gold" && !round.done.has(a.id));
    const knot = lamps.find((a) => a.kind === "flagcord");
    if (knot && red2.length) {
      for (const a of red2) {
        ray(c2, knot, a, "#4d1e18", 4);
        ray(c2, knot, a, "#f15d38", 1.75);
      }
    }
    if (special && red2.length) {
      ring(c2, special.x, special.y, g2.radius * CHAIN, "#ffdf8e99", 1.3, [6, 6]);
      for (const a of red2) if (distance(a, special) <= g2.radius * CHAIN) {
        ray(c2, special, a, "#fddd86b3", 2);
        const u = t * 1.25 % 1;
        diamond(c2, special.x + u * (a.x - special.x), special.y + u * (a.y - special.y), 4, gold3);
      }
    }
    for (const flower of flowers) if (red2.length > 1) {
      const near = aim !== null && distance(arrowPath(g2, aim, flower.u), flower) < g2.radius * 0.86;
      ring(c2, flower.x, flower.y, g2.radius * BLOOM, "#582d1882", 2.8, [3, 6]);
      ring(c2, flower.x, flower.y, g2.radius * BLOOM, near ? "#fff9af" : "#ffdc8bcb", near ? 2.3 : 1.2, [3, 6]);
      if (near) glow(c2, flower.x, flower.y, g2.radius * 1.61, flame, 0.72);
      sigil(flower, g2.radius * 0.74, t);
    }
    for (const a of lamps) {
      const lit2 = round.done.has(a.id);
      const blue = a.kind === "ink";
      if (lit2 || !red2.length) continue;
      if (blue) {
        ring(c2, a.x, a.y, a.r * 1.13, ice, 1.8);
      }
      const onLine = projected?.on.has(a.id);
      const lamp = ["gold", "ink", "rope"].includes(a.kind);
      if (lamp) paintLantern(c2, { ...a, kind: a.kind === "rope" ? "red" : a.kind, t, phase: Number(a.id) || 0, lit: !!onLine });
      else {
        c2.save();
        c2.shadowColor = "#130b08aa";
        c2.shadowBlur = 8;
        c2.shadowOffsetY = 3;
        drawProp(c2, { ...a, t, phase: Number(a.id) || 0 });
        c2.restore();
      }
      if (!blue) {
        const m = a.r * 1.18;
        ring(c2, a.x, a.y, m, "#3a1d1399", 2.75, [m * 1.04, m * 0.53]);
        ring(c2, a.x, a.y, m, onLine ? "#fffeca" : "#ffe6aa", onLine ? 2.4 : 1.15, [m * 1.04, m * 0.53]);
        if (onLine) {
          glow(c2, a.x, a.y, m * 1.66, "#ffc535", 0.42);
          diamond(c2, a.x, a.y - 1.32 * m, 5, "#fff496");
        }
      }
    }
    for (const [id, hit] of round.litAt) {
      if (!["gold", "rope"].includes(hit.kind)) continue;
      const elapsed = clamp((time2 - hit.time) / 1.47);
      if (elapsed >= 1) continue;
      const x = g2.w * hit.x + Math.sin((Number(id) || 0) * 1.6 + elapsed * 3) * g2.radius * 0.64 * elapsed;
      const y = g2.h * hit.y - (reduced2 ? 0 : elapsed ** 1.55 * g2.h * 0.25);
      const r = g2.radius * (1 - 0.87 * elapsed);
      c2.save();
      c2.globalAlpha = (1 - elapsed ** 2) * 0.97;
      glow(c2, x, y, r * 3.25, flame, 0.79);
      paintLantern(c2, { x, y, r, kind: "gold", t, phase: Number(id) || 0 });
      c2.globalCompositeOperation = "lighter";
      glow(c2, x, y, r * 1.34, gold3, 0.71);
      c2.restore();
    }
    if (active2 && round.burst) {
      const a = arrowPath(g2, active2.aim, active2.u);
      const radius = BLOOM * g2.radius;
      const count = red2.filter((b) => distance(b, a) <= radius).length;
      if (count > 1) {
        ring(c2, a.x, a.y, radius + 3, "#255854a8", 3.5);
        ring(c2, a.x, a.y, radius + 3, "#c4ffe9", 1.8);
      }
      ring(c2, a.x, a.y, radius, count ? "#fffabe" : "#fff4c677", count ? 2.1 : 1, [6, 5]);
      glow(c2, a.x, a.y, radius, flame, count ? 0.21 : 0.1);
    }
  }
  function line3(g2, aim, which, phase = 0, arrow2 = null, fx = null) {
    const factor = clamp(g2.unit / 520, 0.82, 1.55);
    if (which === "ghost") {
      c2.save();
      c2.globalAlpha = 0.3;
      for (let j = 1; j < 32; j++) {
        const p = arrowPath(g2, aim, j / 31);
        ellipse(c2, p.x, p.y, factor, factor, "#fff3c0");
      }
      c2.restore();
      return;
    }
    c2.save();
    if (which === "aim") {
      c2.shadowColor = "#211205";
      c2.shadowBlur = 4;
      const steps = Math.max(12, Math.round(g2.length / (10 * factor)));
      for (let j = 0; j <= steps; j++) {
        const u = j / steps;
        const p = arrowPath(g2, aim, u);
        const w = (j % 4 ? 1.65 : 2.3) * factor;
        ellipse(c2, p.x, p.y, w + 1, w + 1, "#653409c0");
        ellipse(c2, p.x, p.y, w, w, fx?.kind === "mail" ? "#c5ffff" : "#fff5a4");
      }
      c2.restore();
      return;
    }
    const q2 = arrowPath(g2, aim, phase), prev2 = arrowPath(g2, aim, phase - 0.012);
    const flight2 = arrow2 === "wind" ? "#50bcff" : arrow2 === "broad" ? "#ff4b27" : flame;
    if (!fx) {
      c2.globalCompositeOperation = "lighter";
      let old = q2;
      for (let j = 1; j <= 20; j++) {
        const p = arrowPath(g2, aim, Math.max(0, phase - j * 0.012));
        c2.globalAlpha = (1 - j / 21) * 0.88;
        ray(c2, old, p, flight2, (5 - j * 0.21) * factor);
        old = p;
      }
      c2.globalAlpha = 1;
      glow(c2, q2.x, q2.y, 20 * factor, flight2, 0.78);
    }
    c2.translate(q2.x, q2.y);
    c2.rotate(Math.atan2(q2.y - prev2.y, q2.x - prev2.x));
    c2.scale(factor, factor);
    if (fx) ray(c2, { x: -42, y: 0 }, { x: 0, y: 0 }, fx.kind === "mail" ? "#16405c" : "#58240c", 4.2);
    ray(c2, { x: -42, y: 0 }, { x: 0, y: 0 }, fx?.kind === "mail" ? "#dbffff" : "#fff1ab", 2.3);
    c2.fillStyle = arrow2 === "wind" ? "#88eaff" : gold3;
    if (arrow2 === "broad") c2.scale(1, 1.4);
    c2.beginPath();
    c2.moveTo(5, 0);
    c2.lineTo(-11, 4);
    c2.lineTo(-8, 0);
    c2.lineTo(-11, -4);
    c2.fill();
    for (const s2 of [-1, 1]) for (let i = 0; i < 4; i++) ray(c2, { x: -31 - 3 * i, y: 0 }, { x: -35 - 3 * i, y: 4 * s2 }, gold3, 1.7);
    c2.restore();
  }
  function draw3(g2, { home, round, aim, chargeAge, ghost, time: time2, dt, light: light3, after: after2, held, cancel: cancel2, shotAim, won }) {
    const t = reduced2 ? 0 : time2;
    let s2 = round;
    if (home || s2.weather === "night") cityLights(g2, light3, t, home);
    else {
      c2.drawImage(base, 0, 0, g2.w, g2.h);
      if (!reduced2) weather(c2, g2, s2.weather, t);
    }
    const fx = home ? null : suitFX(s2.gear);
    if (!home) {
      g2 = trajectory(g2, s2);
      const angle2 = bearing(g2, s2, aim ?? s2.projectile?.aim ?? shotAim);
      g2.actor = form(s2, { time: t, age: aim === null ? null : chargeAge, aim: angle2, after: after2, held, cancel: cancel2, reduce: reduced2 });
      g2.nocked = flightOrigin(g2, s2, angle2);
      if (s2.projectile && g2.actor.lead > 0 && s2.projectile.u < 0.16) {
        const delay = g2.actor.lead / FLIGHT;
        const u = Math.max(0, (s2.projectile.u - delay) * 0.16 / (0.16 - delay));
        s2 = { ...s2, projectile: u > 0 ? { ...s2.projectile, u } : null };
      }
      if (aim !== null) line3(g2, aim, "aim", 0, null, fx);
      else if (ghost !== null && !s2.projectile) line3(g2, ghost, "ghost");
      if (fx && s2.projectile) drawFlight(c2, g2, s2, fx, reduced2);
      if (s2.projectile && s2.gear.trail != null) {
        const { aim: angle3, u } = s2.projectile;
        drawTrail(c2, s2.gear.trail, (f) => arrowPath(g2, angle3, f), u, t, clamp(g2.unit / 390, 0.8, 1.65), reduced2, false);
      }
      festival(g2, s2, t, aim, time2);
    }
    if (fx && aim !== null) drawDraft(c2, g2, s2, fx, chargeAge, reduced2);
    archer(g2, home, t, s2);
    if (fx && aim !== null) drawCharge(c2, g2, s2, fx, chargeAge, aim, reduced2);
    if (!home && s2.projectile) line3(g2, s2.projectile.aim, "shot", s2.projectile.u, s2.gear.arrow, fx);
    if (!home && s2.ward && time2 - s2.ward.at < 1.15) {
      const w = s2.ward;
      drawWard(c2, g2, s2, w.fx, time2 - w.at, w.kind, w.result, reduced2);
    }
    if (!reduced2 && won && !fx && Math.floor(time2 * 1.5) !== Math.floor((time2 - dt) * 1.5)) {
      burst({ x: g2.w * (0.16 + 0.68 * Math.random()), y: g2.h * (0.19 + 0.32 * Math.random()) }, g2.unit * 0.14, [gold3, "#f9643c", "#55cded"][Math.floor(Math.random() * 3)], true);
    }
    effects(dt);
    c2.drawImage(field2, 0, 0, g2.w, g2.h);
  }
  return { draw: draw3, resize: resize2, burst, link: (a, b) => glint(a, a.r, gold3, b) };
}
function weather(c2, g2, kind, t) {
  const { w, h, unit } = g2;
  const snow = kind === "snow", rain = kind === "rain";
  const drifting = ["wind", "sand", "grass", "water"].includes(kind);
  const count = snow ? 107 : rain ? 146 : drifting ? 52 : 25;
  const dx2 = kind === "water" ? 0.016 : rain ? -0.21 : snow ? 0.04 : drifting ? 0.24 : 0.056;
  const dy = rain ? 0.87 : snow ? 0.092 : drifting ? 0 : 0.08;
  const size = unit / 610;
  c2.save();
  for (let i = 1; i <= count; i++) {
    const k = 0.53 + i * 177 % 31 / 32;
    const x = ((i * 0.431 + t * dx2 * k + Math.sin(i + t * 0.6) * 0.014) % 1 + 1) % 1 * w;
    const y = (i * 0.8953 + t * dy * k + Math.cos(i + t * 0.43) * 0.016) % 1 * h;
    c2.globalAlpha = (0.29 + Math.cos(i) * 0.15) * clamp((h - y) / (h * 0.25));
    if (snow) ellipse(c2, x, y, k * 2.36 * size, k * 2.36 * size, "#fff");
    else if (rain) ray(c2, { x, y }, { x: x - 5 * size, y: y + 17 * size }, "#c7ecfc", 0.9);
    else if (drifting) {
      if (y > h * 0.21 && y < h * 0.81) ray(c2, { x, y }, { x: x + size * 16 * k, y: y + (kind === "water" ? 0 : Math.sin(i) * 3) }, kind === "sand" ? "#ffc577" : "#fff2be", 1.2);
    } else {
      c2.save();
      c2.translate(x, y);
      c2.rotate(i + t * k);
      ellipse(c2, 0, 0, 6 * size * k, 2.88 * size, k > 1 && kind === "confetti" ? "#ee3713" : kind === "bamboo" ? "#c6ee63" : "#ffca39");
      c2.restore();
    }
  }
  c2.restore();
}

// v8/gear-icon.mjs
var sheet;
function gearIcon(id, px = 112) {
  const item = GOODS2.findIndex((g2) => g2.id === id);
  const slot = document.createElement("span");
  slot.className = "kg-gear-icon";
  if (item === -1) return slot;
  slot.style.setProperty("--gear-size", px + "px");
  slot.setAttribute("aria-hidden", "true");
  const canvas2 = document.createElement("canvas");
  canvas2.width = canvas2.height = 362;
  slot.append(canvas2);
  if (!sheet) {
    sheet = new Image();
    sheet.src = window.kaigongPortable?.images["assets/armory.webp"] || "assets/armory.webp";
  }
  const show = () => canvas2.getContext("2d").drawImage(sheet, item % 4 * 362, [0, 362, 716][Math.floor(item / 4)], 362, 362, 0, 0, 362, 362);
  if (sheet.naturalWidth) show();
  else sheet.addEventListener("load", show, { once: true });
  return slot;
}

// v9/moon.mjs
var dayId = () => trialSeed("").slice(6);
var names = ["初照", "流萤", "逆风", "飞骑", "满月"];
var seals = [
  ["照夜", "一箭穿过两盏红灯", "朱灯照夜", 2],
  ["摘星", "一局借火追月两次", "踏雪飞星", 3],
  ["长虹", "连续三箭合环命中", "星河归雁", 6],
  ["逐日", "集齐前三枚，解锁金甲", "曜日金甲", null]
];
function field(seed2, i, t, skill = "", ride2 = true) {
  const n = seedNumber("moon-1/" + seed2 + "/" + i);
  const phase = n % 37 * 0.17, p = t * (1.45 + i * 0.14) + phase;
  const wind = [0, 0, 0.047, 0.024, 0.057][i] * Math.sin(p);
  const dy = ride2 && i >= 3 ? 0.016 * Math.sin(4.3 * t + phase) : 0;
  const low = [0.206, 0.261, 0.174, 0.28, 0.197][i] + n % 13 * 4e-3 + [0, 0.056, 0.034, 0.046, 0.06][i] * Math.sin(p + 0.1);
  const high = 0.608 + (n >>> 9) % 13 * 4e-3;
  const delta = [0, 0.038, 0.015, 0.04, 0.056][i] * Math.sin(p + 0.55);
  const move = [0, 0.052, 0.036, 0.048, 0.061][i] * Math.sin(p * 0.93);
  const period = [2.24, 2.16, 2.07, 1.92, 1.86][i];
  const cycle = t / period + 0.105 + ((n >>> 12) % 14 - 6.5) * [0.01, 0.013, 0.018, 0.021, 0.025][i], timing = cycle - Math.floor(cycle) - 0.5;
  const width = [0.149, 0.138, 0.125, 0.112, 0.099][i];
  const open = Math.abs(timing) <= width;
  const targets2 = [
    { id: 0, kind: "red", u: [0.421, 0.35, 0.471, 0.39, 0.355][i] + (n >>> 7) % 6 * 9e-3, angle: low + delta * 0.53, band: 0.099 },
    { id: 1, kind: "red", u: [0.834, 0.785, 0.858, 0.81, 0.835][i] + (n >>> 5) % 5 * 9e-3, angle: low - delta * 0.66, band: 0.068 },
    { id: 2, kind: "gold", u: [0.688, 0.738, 0.61, 0.674, 0.73][i] + (n >>> 16) % 10 * 8e-3, angle: high + move, band: 0.067 }
  ];
  for (const a of targets2) {
    a.aim = a.angle + (dy * (1 - a.u) + wind * a.u * a.u) / (0.696 * a.u);
    if (skill === "plate") a.band *= 1.52;
  }
  const highLamp = targets2[2];
  const ceiling = Math.max(...targets2.slice(0, 2).map((a) => a.aim)) + 0.17;
  if (highLamp.aim < ceiling) {
    highLamp.angle += ceiling - highLamp.aim;
    highLamp.aim = ceiling;
  }
  for (const red2 of targets2.slice(0, 2)) red2.band = Math.min(red2.band, highLamp.aim - red2.aim - highLamp.band - 2e-3);
  return { targets: targets2, wind, dy, open, timing, width, period };
}
var covered = (q2, aim) => q2.targets.filter((a) => Math.abs(a.aim - aim) <= a.band);
function score(q2, aim, lit2) {
  const lamps = covered(q2, aim), hits = lamps.map((a) => a.id);
  const gold4 = hits.includes(2), moon = gold4 && q2.open, pair = hits.length === 2 && !gold4;
  const closest = q2.targets.reduce((a, b) => Math.abs(b.aim - aim) < Math.abs(a.aim - aim) ? b : a);
  const perfect = moon && Math.abs(q2.timing) <= q2.width * 0.44 && Math.abs(aim - closest.aim) < 0.026;
  const bonus = moon && lit2 ? 80 : 0;
  const pts = gold4 ? moon ? (perfect ? 200 : 180) + bonus : 40 : 50 * hits.length;
  const title = perfect ? "正中月心" : moon ? "金灯入弦" : gold4 ? "擦月" : pair ? "一箭双灯" : pts ? "点灯" : "落空";
  const tip = moon ? bonus ? "借火成功，额外得 80 分" : perfect ? "正中金灯，时机分毫不差" : "再靠近环心松手，可得 200 分" : gold4 ? q2.timing < 0 ? "松早了，等金环收紧再放" : "松晚了，金环刚亮就放" : pair ? lit2 ? "火种还在，下一次合环可加 80 分" : "已得火种，合环射金灯加 80 分" : hits.length ? "让金线同时穿过两盏红灯" : aim > closest.aim ? "箭高了，把金线往下压" : "箭低了，往上抬一点";
  return { title, tip, hits, moon, pair, perfect, bonus, pts, lit: pair || lit2 && !moon };
}
var sum = (rows2) => rows2.reduce((n, r) => n + r.pts, 0);
function medals(rows2) {
  const found = [rows2.some((a) => a.pair), rows2.filter((a) => a.bonus).length >= 2, rows2.some((r, i) => r.moon && rows2[i - 1]?.moon && rows2[i - 2]?.moon)];
  return found.flatMap((ok, i) => ok ? [i] : []);
}
function record(prev2, rows2) {
  const points = sum(rows2), pb = !prev2 || points > prev2.best;
  return {
    best: pb ? points : prev2.best,
    rows: pb ? rows2 : prev2.rows,
    first: prev2?.first ?? points,
    last: points,
    stamp: Date.now(),
    count: (prev2?.count || 0) + 1
  };
}
var meter = (q2) => 1 - clamp((Math.abs(q2.timing) - q2.width) / (0.5 - q2.width));
function challenge(n) {
  return "游" + String(n).padStart(4, "0");
}
var thresholds = [300, 600, 850];
var stars = (n) => thresholds.filter((v) => n >= v).length;
function lastShot(points, lit2, ownBest, duel) {
  const max = lit2 ? 280 : 200;
  const record2 = ownBest != null && ownBest >= points && ownBest < points + max;
  const need = record2 ? Math.ceil((ownBest - points + 1) / 10) * 10 : thresholds.find((n) => n > points && n <= points + max) - points;
  if (!need || duel && !record2) return lit2 ? "最后一箭 · 借火追月" : "最后一箭 · 稳住";
  const goal = record2 ? duel ? "反超对手" : "刷新纪录" : "再添一星";
  const cue = need <= 50 ? "点红灯" : need <= 100 ? "穿双红" : need > (lit2 ? 260 : 180) ? "正中月心" : "合环追月";
  return "再得 " + need + " 分" + goal + " · " + cue;
}

// v9/lanterns.mjs
var pi = Math.PI;
var turn = 2 * pi;
function place(g2, a) {
  const p = path({ ...g2, delta: 0, wind: 0, arc: 0.238 }, a.angle, a.u);
  const r = Math.min(0.046 * g2.h, 0.061 * g2.unit) * (a.id === 2 ? 1.08 : 0.94);
  return { ...a, ...p, r };
}
function pathLine(c2, color, width) {
  c2.strokeStyle = color;
  c2.lineWidth = width;
  c2.stroke();
}
function circle(c2, x, y, r, color, width = 1, a = 0, b = turn) {
  c2.beginPath();
  c2.arc(x, y, r, a, b);
  pathLine(c2, color, width);
}
function star2(c2, x, y, w, col) {
  c2.beginPath();
  for (let i = 0; i < 8; i++) {
    const d = i % 2 ? w * 0.25 : w;
    c2.lineTo(x + Math.cos(i * pi / 4) * d, y + Math.sin(i * pi / 4) * d);
  }
  c2.fillStyle = col;
  c2.fill();
}
function tag(c2, x, y, text, hot, px) {
  c2.save();
  c2.translate(x, y);
  c2.font = px + "px KG,serif";
  c2.textAlign = "center";
  c2.textBaseline = "middle";
  const w = c2.measureText(text).width * 0.5 + px * 0.75;
  c2.beginPath();
  for (const [dx2, dy] of [[-w, 0], [-w + 0.36 * px, -px * 0.72], [w - 0.36 * px, -px * 0.72], [w, 0], [w - 0.36 * px, px * 0.72], [-w + 0.36 * px, px * 0.72]]) c2.lineTo(dx2, dy);
  c2.closePath();
  c2.fillStyle = hot ? "#762215eb" : "#031826cf";
  c2.fill();
  pathLine(c2, hot ? "#ffe995" : "#f3cc899c", 1);
  c2.fillStyle = hot ? "#fff5ca" : "#ffdea0";
  c2.fillText(text, 0, px * 0.05);
  c2.restore();
}
function drawLamps(c2, g2, q2, aim, s2, time2, shadow, reduced2, lit2, review) {
  const points = q2.targets.map((a) => place(g2, a)), px = clamp(g2.unit * 0.025, 14, 26);
  c2.save();
  if (shadow && !s2.projectile && aim == null) {
    const track = { ...g2, delta: shadow.dy * g2.h, wind: shadow.wind, arc: 0.238 };
    c2.save();
    c2.globalAlpha = review ? 0.76 : 0.44;
    c2.setLineDash([3, 7]);
    c2.beginPath();
    for (let n = 0; n <= 76; n++) {
      const u = 0.17 + n * 0.0109, p = path(track, shadow.aim, u);
      c2.lineTo(p.x, p.y);
    }
    pathLine(c2, "#a8f3ff", 1.8);
    c2.restore();
  }
  for (const p of points) {
    if (s2.done.has(p.id)) continue;
    const gold4 = p.id === 2, hot = aim != null && Math.abs(aim - p.aim) <= p.band;
    const { x, y, r } = p;
    c2.save();
    c2.translate(x, y);
    const shine = c2.createRadialGradient(0, 0, r * 0.26, 0, 0, r * 2.4);
    shine.addColorStop(0, gold4 ? "#ffd274be" : "#ff6d3177");
    shine.addColorStop(1, "#ff863000");
    c2.fillStyle = shine;
    c2.fillRect(-r * 2.4, -r * 2.4, r * 4.8, r * 4.8);
    if (gold4) {
      const radius = r * (1.43 + (1 - meter(q2)) * 0.57);
      const lineColor = q2.open ? "#ffffae" : "#fdd887";
      circle(c2, 0, 0, 1.42 * r, "#513021a6", 3.7);
      circle(c2, 0, 0, 1.42 * r, lineColor, q2.open ? 2.6 : 1);
      if (!q2.open) circle(c2, 0, 0, radius, "#ffea9ccb", 1.6);
      for (let j = 0; j < 4; j++) {
        const angle2 = pi * j * 0.5;
        star2(c2, Math.cos(angle2) * radius, Math.sin(angle2) * radius, r * (q2.open ? 0.26 : 0.16), lineColor);
        if (q2.open) circle(c2, 0, 0, 1.62 * r, "#fff6b7", 2.1, angle2 + 0.18, angle2 + 1.39);
      }
    }
    if (!gold4 || hot) {
      for (let i = 0; i < 4; i++) {
        const a = (i + 0.09) * pi / 2, b = a + 1.11;
        circle(c2, 0, 0, r * 1.18, "#5d2119ba", 3, a, b);
        circle(c2, 0, 0, r * 1.18, hot ? "#befffb" : "#ffc888", hot ? 2.5 : 1.1, a, b);
      }
    }
    paintLantern(c2, { x: 0, y: 0, r, kind: p.kind, lit: hot, t: reduced2 ? 0 : time2, phase: p.id });
    c2.restore();
    if (s2.projectile) continue;
    if (gold4) {
      const msg = q2.open ? hot ? "松手！" : lit2 ? "亮环 +260" : "亮环 +180" : lit2 ? "合环 +260" : "合环 +180";
      const right = !g2.portrait && g2.w - x > r * 2.4 + px * 5.8;
      tag(c2, right ? x + 2.32 * r + px * 2.8 : x, right ? y : y - r * 2 - px * 0.88, msg, q2.open, px);
    } else if (p.id === 1 && (!aim || aim < 0.43)) {
      const pos = g2.portrait ? (x + points[0].x) / 2 : x;
      tag(c2, pos, Math.max(y, points[0].y) + r * 1.8 + px * 0.6, "每盏 +50", hot, px);
    }
  }
  c2.restore();
}

// v9/report.mjs
function makeCard({ city: city2, seed: seed2, rows: rows2, best, first, other, kit: kit2, riding: riding2 }) {
  const canvas2 = document.createElement("canvas");
  canvas2.width = 1080;
  canvas2.height = 1440;
  const c2 = canvas2.getContext("2d");
  const gold4 = "#f4cc89", paper2 = "#fff3d5", blue = "#afcfd2", coral = "#ff946f";
  const two = Array.isArray(other) && other.length === 5;
  const score2 = sum(rows2), rival = two ? sum(other) : 0;
  const date = String(seed2).replace(/^(\d{4})-?(\d{2})-?(\d{2})$/, "$1 · $2 · $3");
  const text = (s2, x, y, size, fill3 = paper2, width = 980) => {
    c2.font = size + "px KG, serif";
    c2.textAlign = "center";
    c2.textBaseline = "middle";
    c2.fillStyle = fill3;
    c2.fillText(String(s2), x, y, width);
  };
  const line3 = (pts, col, w = 1.6) => {
    c2.strokeStyle = col;
    c2.lineWidth = w;
    c2.beginPath();
    pts.forEach(([x, y], i) => i ? c2.lineTo(x, y) : c2.moveTo(x, y));
    c2.stroke();
  };
  const diamond2 = (x, y, r, col) => {
    c2.beginPath();
    c2.moveTo(x - r, y);
    c2.lineTo(x, y - r);
    c2.lineTo(x + r, y);
    c2.lineTo(x, y + r);
    c2.closePath();
    c2.fillStyle = col;
    c2.fill();
  };
  const stamp3 = (s2, x, y, size) => {
    c2.save();
    c2.translate(x, y);
    c2.rotate(-0.043);
    const w = size * 1.21, h = size * (s2.length + 0.25);
    c2.fillStyle = "#b53d28";
    c2.fillRect(-w / 2, -h / 2, w, h);
    c2.strokeStyle = "#ffc48e";
    c2.lineWidth = 2;
    c2.strokeRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8);
    Array.from(s2).forEach((ch, i) => text(ch, 0, (i - (s2.length - 1) * 0.5) * size + 1, size * 0.92, "#fff0cc"));
    c2.restore();
  };
  const glow2 = (x, y, r, col) => {
    const g2 = c2.createRadialGradient(x, y, 0, x, y, r);
    g2.addColorStop(0, col);
    g2.addColorStop(1, "#00000000");
    c2.fillStyle = g2;
    c2.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const band2 = (y, inner2, outer = 95) => {
    for (const d of [-1, 1]) {
      const x = 540 + d * inner2;
      line3([[x, y], [540 + d * (540 - outer), y]], "#efc4828c");
      diamond2(x, y, 5, gold4);
    }
  };
  c2.fillStyle = "#071926";
  c2.fillRect(0, 0, 1080, 1440);
  c2.imageSmoothingQuality = "high";
  if (city2) c2.drawImage(city2, -93, 0, 1410, 940);
  const wash2 = c2.createLinearGradient(0, 0, 0, 950);
  for (const [t, col] of [[0, "#0413263a"], [0.35, "#04132600"], [0.54, "#04132600"], [0.705, "#07192650"], [0.79, "#071926de"], [0.96, "#071926"]]) wash2.addColorStop(t, col);
  c2.fillStyle = wash2;
  c2.fillRect(0, 0, 1080, 950);
  glow2(894, 280, 342, "#00183097");
  glow2(500, 915, 625, "#297f893b");
  c2.save();
  c2.shadowColor = "#001324";
  c2.shadowBlur = 21;
  c2.shadowOffsetY = 5;
  Array.from("五箭追月").forEach((ch, i) => text(ch, 903 + [2, -1, 2, -5][i], 135 + i * 111, 113, paper2));
  c2.restore();
  stamp3("开弓", 793, 437, 42);
  c2.strokeStyle = "#f1cb8875";
  c2.lineWidth = 1.5;
  c2.strokeRect(29, 29, 1022, 1382);
  for (const [x, sx] of [[29, 1], [1051, -1]]) for (const [y, sy] of [[29, 1], [1411, -1]]) {
    c2.save();
    c2.translate(x, y);
    c2.scale(sx, sy);
    line3([[0, 84], [0, 0], [84, 0]], gold4, 3);
    line3([[13, 58], [13, 27], [27, 27], [27, 13], [58, 13]], gold4, 2);
    diamond2(13, 13, 4, gold4);
    c2.restore();
  }
  const kitName = kit2 === "plate" ? "镇岳铠" : kit2 === "mail" ? "玄鳞甲" : "";
  const heading = (two ? "双人同屏" : String(seed2).startsWith("游") ? "游历擂" : "追月擂") + "　" + date;
  text(heading, 540, 738, 35, gold4, 620);
  band2(736, 316);
  if (two) {
    const tie = rival === score2;
    text("甲方 · 先手", 301, 808, 35, blue);
    text("乙方 · 后手", 779, 808, 35, blue);
    text(rival, 301, 897, 126, rival >= score2 ? paper2 : blue, 325);
    text(score2, 779, 897, 126, score2 >= rival ? paper2 : blue, 325);
    stamp3(tie ? "平局" : rival > score2 ? "甲胜" : "乙胜", 540, 870, 43);
  } else {
    const label2 = score2 + "";
    c2.font = "158px KG, serif";
    const w = Math.min(485, c2.measureText(label2).width);
    text(label2, 505, 865, 158, paper2, 485);
    text("分", 507 + w / 2 + 44, 895, 48, gold4);
    for (let i = 0; i < 3; i++) text(i < stars(score2) ? "★" : "☆", 476 + i * 64, 941, 40, gold4);
  }
  const xs = [158, 349, 540, 731, 922];
  const outcome = (r) => r.moon ? "#ffdc87" : r.pair || r.pts === 50 ? coral : r.pts ? paper2 : "#819ba3";
  const rowScore = (r, x, y) => {
    const col = outcome(r);
    text(r.pts, x, y, 53, col, 154);
    text(r.title, x, y + 48, 30, r.pts ? paper2 : col, 162);
  };
  function lantern(x, y, r) {
    c2.save();
    c2.translate(x, y);
    const col = outcome(r);
    if (r.pts) {
      glow2(0, 0, 60, r.moon ? "#ffd2886e" : "#fd623a66");
      const body2 = c2.createRadialGradient(0, 0, 1, 0, 0, 29);
      body2.addColorStop(0, "#fffbd4");
      body2.addColorStop(0.45, r.moon || r.pts === 40 ? "#ffdb74" : "#ff9154");
      body2.addColorStop(1, r.moon || r.pts === 40 ? "#bc6529" : "#a32917");
      c2.fillStyle = body2;
      c2.beginPath();
      c2.ellipse(0, 0, 23, 25, 0, 0, Math.PI * 2);
      c2.fill();
      c2.strokeStyle = gold4;
      c2.lineWidth = 1.6;
      c2.stroke();
      c2.beginPath();
      c2.ellipse(0, 0, 13, 25, 0, 0, Math.PI * 2);
      c2.strokeStyle = "#88291b85";
      c2.stroke();
      for (const d of [-1, 1]) line3([[-11, d * 24], [11, d * 24]], gold4, 4);
      line3([[0, 25], [0, 34]], gold4, 2);
      diamond2(0, 36, 3.8, gold4);
      if (r.perfect) {
        c2.beginPath();
        c2.arc(0, 0, 32, 0.47, Math.PI * 1.85);
        c2.strokeStyle = gold4;
        c2.lineWidth = 2;
        c2.stroke();
        diamond2(32, 3, 5, gold4);
      }
    } else {
      c2.beginPath();
      c2.arc(0, 0, 21, 0, Math.PI * 2);
      c2.strokeStyle = col;
      c2.lineWidth = 1.6;
      c2.stroke();
      line3([[-9, 0], [9, 0]], col, 2);
    }
    c2.restore();
  }
  line3([[92, 965], [988, 965]], "#f4cc894a");
  xs.forEach((x, i) => {
    text(i === 3 && !riding2 ? "逐风" : names[i], x, 1004, 34, gold4);
    if (two) {
      rowScore(other[i], x, 1071);
      rowScore(rows2[i], x, 1197);
    } else {
      lantern(x, 1080, rows2[i]);
      rowScore(rows2[i], x, 1162);
      if (rows2[i].bonus) text("含借火 +" + rows2[i].bonus, x, 1254, 25, gold4, 160);
    }
  });
  if (two) {
    line3([[114, 1149], [965, 1149]], "#f4cc8940");
    text("甲", 70, 1090, 26, blue);
    text("乙", 70, 1216, 26, blue);
  }
  line3([[92, 1294], [988, 1294]], "#f4cc894d");
  diamond2(540, 1294, 6, gold4);
  const footer = two ? score2 === rival ? "平分秋色" : (rival > score2 ? "甲方" : "乙方") + "胜出 " + Math.abs(score2 - rival) + " 分" : "首局 " + (first ?? score2) + "　　同题最佳 " + Math.max(score2, best ?? 0);
  text(footer + (kitName ? "　　" + kitName : ""), 540, 1352, 36, blue, 880);
  return canvas2;
}

// v91/solo.mjs
var $ = (id) => document.getElementById(id);
var el = (id, txt) => {
  if ($(id).textContent !== txt) $(id).textContent = txt;
};
var canvas = $("range");
var c = canvas.getContext("2d", { alpha: false });
var city = $("city");
var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
var art2 = createPainter(canvas, city, reduced);
var sound = window.chime;
var sheet2 = $("sheet");
var loose = $("loose");
var caption = loose.querySelector("span");
var power = $("power");
var key = "kg9-moon-v1";
var cache2 = /* @__PURE__ */ new Map();
var imageFor = (url) => {
  if (!cache2.has(url)) {
    const im = new Image();
    im.src = url;
    cache2.set(url, im.decode().then(() => im));
  }
  return cache2.get(url);
};
var book = { marks: [], history: {}, trail: null, sun: false, kit: "mail", ghost: true, audio: [true, true, true] };
var saved = true;
var memoTimer;
var awake = false;
var screen = "";
var prev = 0;
var time = 0;
var hold = 0;
var release2 = -2;
var angle = 0.34;
var g;
var s;
var q;
var idx;
var seed;
var kit;
var draw2;
var active;
var spent;
var lit;
var flight;
var stop;
var ref;
var opened2 = false;
var ready = false;
var scenes = [];
var rows = [];
var practice = null;
var riding = false;
var awards = [];
var wasBest = false;
var stageName = (i) => i === 3 && !riding ? "逐风" : names[i];
var digit = "一二三四五";
function toast(t) {
  el("memo", t);
  $("memo").hidden = false;
  clearTimeout(memoTimer);
  memoTimer = setTimeout(() => $("memo").hidden = true, 1900);
}
try {
  const prev2 = JSON.parse(localStorage.getItem(key));
  if (prev2?.history && Array.isArray(prev2.marks) && Array.isArray(prev2.audio)) Object.assign(book, prev2);
} catch {
  saved = false;
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(book));
  } catch {
    if (saved) toast("存储空间不足，本次只保留在当前页面");
    saved = false;
  }
}
function enable() {
  sound.mix(...book.audio);
  awake = true;
}
function wake2() {
  if (!awake) enable();
}
function play(id, n) {
  if (awake) sound.play(id, n);
}
document.addEventListener("pointerdown", wake2, true);
document.addEventListener("keydown", wake2, true);
function resize() {
  if (!s) return;
  g = layout(canvas.clientWidth, canvas.clientHeight);
  art2.resize(g, false, s);
}
function dismiss() {
  screen = "";
  $("shade").hidden = true;
  sheet2.replaceChildren();
  prev = performance.now();
}
function popup(id, kicker, title) {
  cancel();
  screen = id;
  $("shade").hidden = false;
  $("shade").scrollTop = 0;
  sheet2.replaceChildren();
  sheet2.setAttribute("aria-label", title);
  line2(kicker, "kicker");
  line2(title, "", "h2");
}
function line2(txt, css = "", tag2 = "div", parent = sheet2) {
  const n = document.createElement(tag2);
  n.textContent = txt;
  n.className = css;
  parent.append(n);
  return n;
}
var button2 = (title, fn, css = "", parent = sheet2) => {
  const n = line2(title, css, "button", parent);
  n.onclick = fn;
  return n;
};
function links(...pairs) {
  const parent = line2("", "links");
  for (const [n, fn, css] of pairs) button2(n, fn, css || "", parent);
}
var main = (title, fn) => button2(title, fn, "main");
var paragraph = (txt) => line2(txt, "", "p");
var total = () => sum(rows);
var topic = () => (riding ? "骑" : "") + seed;
var label = () => seed === dayId() ? "今日擂" : seed.startsWith("游") ? "游历擂" : "旧日擂";
var current = () => field(seed, idx, s.time, active ? kit : "", riding);
var contextText = () => practice !== null ? "练箭 · 不计分" : (riding ? "骑射" : "步射") + " · " + (seed.startsWith("游") ? seed : seed.slice(5).replace("-", "／"));
function persist() {
  if (practice !== null) return;
  book.run = rows.length < 5 ? { seed, kit, rows, riding, spent, playedOn: dayId() } : null;
  save();
}
function begin(id = dayId(), use = book.kit, resume = null) {
  seed = id;
  kit = use;
  riding = !!(resume?.riding ?? book.riding);
  practice = null;
  rows = resume?.rows || [];
  spent = !!resume?.spent;
  awards = [];
  wasBest = false;
  ref = book.history[topic()];
  const scene = seed.startsWith("游") ? scenes[Number(seed.slice(1)) % 2 + 1] : scenes[0];
  if (s.weather !== scene.weather) {
    Object.assign(s, scene);
    resize();
  }
  next(rows.length);
  persist();
}
function next(i) {
  dismiss();
  idx = i;
  draw2 = flight = stop = null;
  opened2 = false;
  release2 = -2;
  angle = 0.34;
  active = false;
  lit = !!rows[i - 1]?.lit;
  s.mounted = riding;
  s.time = 0;
  s.projectile = null;
  s.done.clear();
  s.litAt.clear();
  s.gear = { ...samples[kit], sun: !!book.sun, trail: book.trail };
  $("impact9").hidden = true;
  q = current();
  hud();
  updateAim();
}
function hud() {
  const training = practice !== null;
  el("day", contextText());
  el("tally", training ? rows[idx].pts : total());
  const a = $("quiver");
  a.replaceChildren();
  for (let i = 0; i < 5; i++) {
    const r = rows[i];
    line2("", i === idx && !stop ? "live" : !r ? "" : r.moon ? "gold" : r.pts ? "red" : "empty", "i", a);
  }
  const diff = total() - sum(ref?.rows?.slice(0, rows.length) || []);
  el("pace", training ? "原箭得分" : ref ? rows.length ? "纪录 " + (diff > 0 ? "+" : "") + diff : "最佳 " + ref.best : label() + " · 首战");
  const legend = $("legend");
  legend.replaceChildren();
  line2("第" + digit[idx] + "箭 · " + stageName(idx), "", "b", legend);
  line2(training ? "青线是原箭轨迹" : [s.weather === "snow" ? "雪野逐光" : s.weather === "sand" ? "大漠试锋" : "双红得火种", "两灯交错", "风向在变", riding ? "马背起伏" : "灯随风动", riding ? "风中骑射" : "风中追月"][idx], "", "span", legend);
  if (lit) line2("火种在弦  +80", "hot", "em", legend);
  const blocked = spent && !training || !!flight || !!stop;
  power.disabled = blocked;
  power.classList.toggle("hot", active);
  power.children[0].textContent = kit === "mail" ? "凝时" : "破阵";
  power.children[1].textContent = spent && !training ? "本局已用" : active ? "本箭生效" : kit === "mail" ? "慢半拍" : "扩大命中";
  $("duel").children[0].textContent = training ? "战报" : rows.length ? "首页" : riding ? "下马" : "上马";
  $("duel").children[1].textContent = training ? "返回查看" : rows.length ? "保留本局" : riding ? "切换步射" : "切换骑射";
}
function updateAim() {
  if (flight || stop) return;
  const a = draw2?.aim, h = a != null ? covered(q, a) : [], high = h.some((k) => k.id === 2);
  const prompt = draw2 ? high ? q.open ? "现在松手！" : q.timing < 0 ? "稳住，等金环合拢" : "稍等下一圈，亮起再放" : h.length === 2 ? idx === 4 ? "松手穿双灯，稳拿 100 分" : lit ? "红灯已对齐，火种可留给金灯" : "松手穿双灯，攒下火种" : h.length ? "再调一点，让两盏都亮" : "让金线穿过灯心" : practice !== null ? rows[idx].tip : active ? kit === "mail" ? "时间放慢了，等环亮再松手" : "命中范围已扩大，瞄准灯心" : idx === 4 ? lastShot(total(), lit, ref?.best, false) : idx === 0 ? "五箭追月 · 穿双红攒火，合环射金灯" : "双红攒火 · 金环亮起时松手";
  el("prompt", prompt);
  const signal = high && q.open || h.length === 2;
  loose.classList.toggle("hot", signal);
  $("prompt").classList.toggle("hot", signal);
  const txt = draw2 ? draw2.cancel ? "松开收弓" : signal ? "松手！" : high ? "等合环" : "松手放箭" : "按住拉弓";
  if (caption.textContent !== txt) caption.textContent = txt;
  if (high && q.open && !opened2) play("focus");
  opened2 = high && q.open;
}
function arm() {
  if (draw2 || flight || stop || screen || spent && practice === null) return;
  active = !active;
  q = current();
  play(active ? "steel" : "draw");
  hud();
  updateAim();
}
function cancel() {
  if (!draw2) return;
  draw2 = null;
  if (q) updateAim();
}
function point(e) {
  if (!draw2 || draw2.id !== e.pointerId) return;
  const x = e.clientX, y = e.clientY;
  if (e.type === "pointerup" && Math.abs(draw2.px - x) < 1 && Math.abs(draw2.py - y) < 1) return;
  draw2.px = x;
  draw2.py = y;
  draw2.cancel = x < 6 || x > g.w - 6 || y < 7 || y > g.h - 4;
  if (draw2.from === "button") {
    if (draw2.anchor || Math.abs(y - draw2.y) > 13 || Math.abs(x - draw2.x) > 18) {
      draw2.anchor ?? (draw2.anchor = { y, angle: draw2.aim });
      draw2.aim = clamp(draw2.anchor.angle + (draw2.anchor.y - y) / Math.min(g.h * 0.46, 310));
    }
  } else {
    draw2.aim = aimAt({ ...g, delta: q.dy * g.h, wind: q.wind, arc: 0.238 }, Math.max(g.x + 0.32 * g.length, x), y);
  }
  updateAim();
}
function press(from, e) {
  if (!ready || screen || draw2 || flight || stop || e?.button > 0) return;
  if (!rows.length && practice === null && !seed.startsWith("游") && book.run?.playedOn !== dayId()) begin();
  if (e) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  draw2 = { from, id: e?.pointerId ?? -1, start: time, age: 0, x: e?.clientX, y: e?.clientY, aim: 0.08 };
  play("draw");
  play(kit === "mail" ? "tideDraw" : "rockDraw", 0.58);
  if (e) point(e);
}
function fire() {
  if (!draw2 || draw2.cancel || screen || flight || stop) {
    cancel();
    return;
  }
  angle = draw2.aim;
  hold = time - draw2.start;
  release2 = time;
  draw2 = null;
  const result = score(q, angle, lit);
  if (idx === 4 && result.pair) result.tip = "双灯齐落，稳收 100 分";
  const r = { ...result, aim: angle, dy: q.dy, wind: q.wind, at: s.time, skill: active ? kit : "" };
  if (active && practice === null) spent = true;
  flight = { r, u: 0, hitPause: 0 };
  s.projectile = { u: 0, aim: angle, dy: q.dy, wind: q.wind };
  play("shot");
  play(kit === "mail" ? "tideShot" : "rockShot", 0.7);
  el("prompt", r.bonus ? "借火追月" : riding ? "马踏长风" : "");
  caption.textContent = "箭已离弦";
  loose.classList.remove("hot");
  power.disabled = true;
}
for (const [node, type] of [[canvas, "field"], [loose, "button"]]) {
  node.addEventListener("pointerdown", (e) => press(type, e));
  node.addEventListener("pointermove", point);
  node.addEventListener("pointerup", (e) => {
    if (draw2?.id === e.pointerId) {
      point(e);
      fire();
    }
  });
  for (const t of ["lostpointercapture", "pointercancel"]) node.addEventListener(t, (e) => {
    if (draw2?.id === e.pointerId) cancel();
  });
  node.oncontextmenu = (e) => e.preventDefault();
}
window.addEventListener("keydown", (e) => {
  if (!ready || e.repeat) return;
  if (e.code === "Escape") {
    if (draw2) cancel();
    else if (!screen) menu();
    else if (screen === "book" && stop && rows.length === 5) resultScreen();
    else if (["menu", "book", "duel", "confirm", "rules", "journal"].includes(screen)) dismiss();
    else if (screen === "practice") resultScreen();
    return;
  }
  if (screen || e.metaKey || e.altKey || e.ctrlKey) return;
  if (e.code === "Space") {
    e.preventDefault();
    press("button");
  }
  if (e.code === "KeyE") arm();
});
window.addEventListener("keyup", (e) => {
  if (e.code === "Space" && draw2?.id === -1) fire();
});
power.onclick = arm;
function arrow(dt) {
  const f = flight, r = f.r;
  const speed = f.hitPause > 0 && !reduced ? 0.32 : 1;
  f.hitPause -= dt;
  f.u += dt * speed / 0.92;
  s.projectile.u = f.u;
  for (const id of r.hits) {
    const a = q.targets[id];
    if (f.u < a.u || s.done.has(id)) continue;
    const target2 = place(g, a);
    s.done.add(id);
    const special = r.moon;
    art2.burst(target2, target2.r * (special ? 3.1 : 1.52), special ? "#fff2a5" : "#ff9f48", special);
    if (r.bonus) art2.link(place(g, q.targets[0]), target2);
    if (r.hits.length === 2 && id === 1) art2.link(place(g, q.targets[0]), target2);
    s.litAt.set(id, { time, x: target2.x / g.w, y: target2.y / g.h, kind: special ? "gold" : "rope" });
    play("hit", s.done.size);
    if (special) play(r.perfect ? "gold" : "bloom");
    if (r.pair && id === 1) play("clear");
    f.hitPause = 0.07;
  }
  if (f.u >= (r.hits.length ? Math.max(...r.hits.map((i) => q.targets[i].u)) + 0.045 : 1.08)) {
    if (!r.pts) play("miss");
    s.projectile = flight = null;
    finish(r);
  }
}
function finish(r) {
  stop = { r, until: time + (idx === 4 || practice !== null ? 1.22 : 1) };
  if (practice === null) {
    rows.push(r);
    if (rows.length === 5) {
      wasBest = !ref || total() > ref.best;
      book.history[topic()] = record(ref, rows);
      const recent = Object.keys(book.history).sort((a, b) => book.history[b].stamp - book.history[a].stamp);
      for (const k of recent.filter((k2) => k2.startsWith("游")).slice(40)) delete book.history[k];
      for (const k of recent.filter((k2) => !k2.startsWith("游")).slice(60)) delete book.history[k];
      awards = medals(rows).filter((i) => !book.marks.includes(i));
      book.marks.push(...awards);
      if (book.marks.length === 3 && !book.marks.includes(3)) {
        book.marks.push(3);
        awards.push(3);
      }
    }
    persist();
  }
  hud();
  const node = $("impact9");
  node.hidden = false;
  node.children[0].textContent = r.title + (r.pts ? "  +" + r.pts : "");
  node.children[1].textContent = r.tip;
  el("prompt", practice !== null ? "单箭试炼 · 不计入战报" : idx === 4 ? "五箭已尽" : "下一箭 · " + stageName(idx + 1));
  caption.textContent = practice !== null ? "对照原箭" : idx === 4 ? "收弓" : "再搭一箭";
}
function after() {
  $("impact9").hidden = true;
  if (practice !== null) practiceDone(stop.r);
  else if (idx < 4) next(idx + 1);
  else {
    play(awards.length ? "set" : wasBest ? "win" : "clear");
    resultScreen();
  }
}
function frame(now) {
  const dt = Math.min(0.05, Math.max((now - prev) / 1e3, 0));
  prev = now;
  if (!screen && !document.hidden) {
    time += dt;
    if (awake) sound.tick(s.chapter, s.mounted);
    if (flight) arrow(dt);
    else if (stop) {
      if (time > stop.until) after();
    } else {
      const travel = dt * (active && kit === "mail" ? 0.5 : 1);
      s.time += travel;
      q = current();
      if (draw2?.from === "button" && !draw2.anchor) {
        draw2.age += travel;
        draw2.aim = 0.08 + 0.74 * sweep(draw2.age, 1.26);
      }
      updateAim();
    }
    paint3(dt);
  }
  requestAnimationFrame(frame);
}
function paint3(dt) {
  const aim = draw2?.aim ?? null, prior = practice !== null ? rows[idx] : book.ghost ? ref?.rows[idx] : null;
  s.mounted = riding;
  const t = s.time;
  s.wind = true;
  s.gear.windScale = q.wind / (0.055 * Math.sin(1.77 * 0.33));
  s.gear.rideAmplitude = q.dy * g.h / (g.radius * 0.49 * Math.sin(4.3 * 0.33));
  s.time = 0.33;
  art2.draw(g, {
    home: false,
    round: s,
    aim,
    chargeAge: draw2 ? time - draw2.start : 0,
    ghost: null,
    time,
    dt,
    light: 0.62 + 0.36 * clamp(total() / 650),
    after: time - release2 < 0.74 ? time - release2 : null,
    held: hold,
    shotAim: angle,
    cancel: false,
    won: false
  });
  s.time = t;
  if (!stop) drawLamps(c, g, q, aim, s, time, prior, reduced, lit, practice !== null);
}
function switchRide() {
  if (flight || stop) return;
  if (practice !== null) return resultScreen();
  cancel();
  if (rows.length) return campaign();
  riding = book.riding = !riding;
  s.mounted = riding;
  persist();
  q = current();
  ref = book.history[topic()];
  hud();
  updateAim();
  play("steel");
  toast(riding ? "已上马 · 后两箭留意马背起伏" : "已下马 · 全程步射");
}
function reroll() {
  const phase = seed.startsWith("游") ? 1 - Number(seed.slice(1)) % 2 : 0;
  begin(challenge(1e3 + 2 * Math.floor(Math.random() * 4500) + phase));
}
function journal() {
  popup("journal", "在 这 台 设 备 上", "往日灯簿");
  const list = Object.entries(book.history).sort(([, a], [, b]) => b.stamp - a.stamp).slice(0, 8);
  if (!list.length) paragraph("打完一局，这里会留下首局分数和最佳战绩。");
  else line2("最近八题 · 点击任一题和当时的自己对擂。", "small");
  for (const [id, h] of list) {
    const item = button2("", () => replaceRun(() => {
      book.riding = id.startsWith("骑");
      begin(id.replace(/^骑/, ""));
    }), "runlog");
    line2(id, "", "b", item);
    line2("首局 " + h.first + "  ·  最佳 " + h.best + "  ›", "", "small", item);
  }
  main("返回", menu);
}
function replaceRun(fn) {
  if (!rows.length) return fn();
  popup("confirm", "本 局 未 完", "另开一局？");
  paragraph("本局还剩 " + (5 - rows.length) + " 箭。离开后本局成绩不计入战报。");
  main("继续这一局", dismiss);
  links(["另开一局", fn]);
}
function campaign() {
  location.hash = "home";
}
function menu() {
  if (!ready) return;
  if (practice !== null) return resultScreen();
  popup("menu", "开 弓 · 五 箭 追 月", "歇一歇");
  const rec = book.history[topic()];
  line2(contextText() + (rec ? "　最佳 " + rec.best : "") + (saved ? "" : "　临时存档"), "small");
  main("继续拉弓", dismiss);
  links(["怎么玩", rules], ["印谱与战甲", () => shelf(menu)], ["返回首页", campaign]);
  links(["重开本题", () => replaceRun(() => begin(seed))], ["换个灯阵", () => replaceRun(reroll)], ["回今日擂", () => replaceRun(() => {
    begin();
  })]);
  line2("声 音 与 箭 影", "rim");
  links(...["音效", "乐曲", "风声"].map((n, i) => [n + (book.audio[i] ? " 开" : " 关"), () => {
    book.audio[i] = !book.audio[i];
    save();
    enable();
    menu();
  }, book.audio[i] ? "on" : ""]));
  links(["往日灯簿", journal], ["最佳箭影  " + (book.ghost ? "开" : "关"), () => {
    book.ghost = !book.ghost;
    save();
    menu();
  }]);
  line2("青色虚线显示同题最佳的箭路，拉弓后隐去。", "small");
}
function rules() {
  popup("rules", "五 箭 追 月", "如何出箭");
  const notes2 = line2("", "notes");
  for (const [name, body2] of [
    ["开弓", "按住画面拖动，金线穿灯时松手。也能按住下方按钮或空格，让准星来回扫动。拖到屏幕边缘可收弓。"],
    ["双红", "每盏 50 分。一箭穿双灯，下一次合环命中另加 80 分。火种只存一枚，落空也保留。"],
    ["追月", "瞄准金灯，等两圈合拢发亮时松手。命中得 180 分，时机和准心都正得 200 分。早晚了只得 40 分。"],
    ["战技", "每局可用一次，拉弓前点左下角或按 E。玄鳞放慢时间，镇岳扩大命中范围。"],
    ["星级", "单人擂 300、600、850 分各一星，独立于主线。"]
  ]) {
    const p = line2("", "", "p", notes2);
    line2(name + "　", "", "b", p);
    p.append(body2);
  }
  main("知道了", dismiss);
}
function shelf(back = dismiss) {
  if ((flight || stop) && !screen) return;
  popup("book", "追 月 · " + book.marks.length + " / 4", "弓手印谱");
  line2("单人局集印，点击已点亮的印记换装。", "small");
  seals.forEach(([name, goal, effect, id], i) => {
    const got = book.marks.includes(i), on = got && (i === 3 ? book.sun : book.trail === id);
    const node = button2("", () => {
      if (!got) return toast(goal);
      if (i === 3) book.sun = !book.sun;
      else book.trail = on ? null : id;
      s.gear.trail = book.trail;
      s.gear.sun = book.sun;
      save();
      play(on ? "steel" : "rare");
      shelf(back);
      paint3(0);
    }, "seal" + (got ? " on" : ""));
    line2(name, "", "b", node);
    const desc = line2(effect, "", "span", node);
    line2(goal, "", "small", desc);
    line2(got ? on ? "卸下" : "穿戴" : "未得", "", "em", node);
  });
  line2("出 战 甲 胄", "rim");
  const sets = line2("", "links");
  for (const [id, name] of [["mail", "玄鳞 · 凝时"], ["plate", "镇岳 · 破阵"]]) {
    const n = button2(name, () => {
      book.kit = id;
      if (!rows.length && practice === null) {
        kit = id;
        active = false;
        spent = false;
        s.gear = { ...samples[id], sun: book.sun, trail: book.trail };
        q = current();
        hud();
        persist();
        paint3(0);
      }
      save();
      play("forge");
      shelf(back);
    }, "gear9" + (id === book.kit ? " on" : ""), sets);
    n.prepend(gearIcon(id, 44));
  }
  line2((!rows.length ? "本局" : "下局") + " · " + (book.kit === "mail" ? "玄鳞，灯阵与扫弦速度减半" : "镇岳，放宽本箭命中范围"), "small");
  main("返回", back);
}
function saveImage() {
  const stats = book.history[topic()];
  const card = makeCard({ city, rows, kit, seed, riding, best: stats?.best, first: stats?.first });
  const link = document.createElement("a");
  link.href = card.toDataURL("image/png");
  link.download = "开弓·五箭追月-" + seed + "-" + total() + ".png";
  link.click();
}
function resultScreen() {
  const best = book.history[topic()];
  practice = null;
  const diff = ref ? total() - ref.best : 0;
  popup("result", seed + " · " + (riding ? "骑 射 战 报" : "步 射 战 报"), total() === 1e3 ? "五箭满月" : wasBest && ref ? "刷新纪录" : total() >= 800 ? "摘星逐月" : total() >= 500 ? "灯火满城" : "且试锋芒");
  const scoreLabel = line2(total() + " 分", "best");
  {
    const k = stars(total());
    const st = line2("★".repeat(k) + "☆".repeat(3 - k), "star9", "span", scoreLabel);
    st.setAttribute("aria-label", k + " 星");
  }
  line2("首局 " + best.first + "　最佳 " + best.best + "　第 " + best.count + " 局" + (ref ? "　较原纪录 " + (diff > 0 ? "+" : "") + diff : ""), "small");
  const bars = line2("", "records");
  const low = rows.map((r, i) => r.pts - (ref?.rows[i]?.pts || 0));
  const weakest = ref && Math.min(...low) < 0 ? low.indexOf(Math.min(...low)) : rows.findIndex((r) => r.pts === Math.min(...rows.map((v) => v.pts)));
  rows.forEach((r, i) => {
    const tile = button2("", () => train(i), i === weakest ? "low" : "", bars);
    line2(stageName(i), "", "small", tile);
    line2(r.pts, "", "b", tile);
    line2(ref ? (low[i] > 0 ? "+" : "") + low[i] : r.moon ? "追月" : r.pair ? "双灯" : r.title, "", "i", tile);
  });
  line2((ref ? "下排为每箭分差，" : "") + "点任一箭单练，不改战报。", "small");
  if (awards.length) {
    const prize = button2("新印", () => shelf(resultScreen), "prize9");
    for (const i of awards) line2(seals[i][0], "", "b", prize);
    line2("去穿戴 ›", "", "span", prize);
    if (awards.includes(3)) line2("印谱已齐，可穿曜日金甲。", "small");
  }
  {
    const lesson = rows[weakest];
    const gain = !book.marks.includes(0) ? "一箭穿两盏红灯" : !book.marks.includes(1) ? "双红接合环，两次借火得摘星印" : !book.marks.includes(2) ? "连续三箭合环得长虹印" : "五箭正中月心，满分一千";
    if (lesson.pts < 100) line2("第" + digit[weakest] + "箭 · " + lesson.tip, "small");
    else if (!awards.includes(3)) line2("下一局 · " + gain, "small");
  }
  main("再来五箭", () => begin(seed));
  links(["保存战报", saveImage], ["印谱", () => shelf(resultScreen)], ["换阵", reroll], ["主线", campaign]);
  if (!saved) line2("本次仅保存在当前页面。", "small");
}
function train(i) {
  practice = i;
  next(i);
}
function practiceDone(r) {
  const d = r.pts - rows[idx].pts;
  popup("practice", "第 " + digit[idx] + " 箭 · " + stageName(idx), "单箭复盘");
  line2(r.pts + " 分", "best");
  line2("原箭 " + rows[idx].pts + "　" + (d === 0 ? "持平" : d > 0 ? "提高 " + d + " 分" : "少了 " + -d + " 分"), "small");
  paragraph(r.tip);
  main("再练这一箭", () => train(idx));
  links(["回战报", resultScreen], ["再来五箭", () => begin(seed)]);
}
$("rest").onclick = menu;
$("duel").onclick = switchRide;
$("book").onclick = () => shelf();
function suspend() {
  if (!ready) return;
  cancel();
  if (!screen && practice === null) menu();
  if (awake) {
    sound.enable(false);
    awake = false;
  }
}
window.addEventListener("blur", suspend);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) suspend();
});
window.addEventListener("resize", () => {
  cancel();
  if (ready) {
    resize();
    paint3(0);
  }
});
async function init() {
  s = { ...createRound(0), form: "moon", chapter: 11, weather: "night", tier: 1, character: "female", mounted: false, burst: false };
  await Promise.all([city.decode(), dress(s, imageFor), document.fonts.load("24px KG", "开弓追月"), document.fonts.ready]);
  const [land, pass, snow] = await Promise.all(["assets/land.webp", "assets/pass-diptych.webp", "art/camp-winter-v4.webp"].map(imageFor));
  scenes = [
    { chapter: 11, weather: "night", scenery: { image: city } },
    { chapter: 5, weather: "sand", scenery: { image: land, tile: 2, cols: 2, rows: 2, vertical: { image: pass, tile: 0, cols: 2, rows: 1 } } },
    { chapter: 8, weather: "snow", scenery: { image: snow } }
  ];
  resize();
  const r = book.run;
  if (r && r.rows.length && r.rows.length < 5 && (r.playedOn || r.seed) === dayId()) {
    begin(r.seed, r.kit, r);
    toast("已续上局 · 第" + digit[idx] + "箭");
  } else begin();
  if (!saved) toast("浏览器未开放存储，关掉页面后进度会丢失");
  $("veil").hidden = true;
  ready = true;
  prev = performance.now();
  requestAnimationFrame(frame);
}
init().catch((e) => {
  el("veil", "载入失败，请重新打开试玩文件");
  console.error(e);
});
