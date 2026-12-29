// v8/chime.js
window.chime = /* @__PURE__ */ (() => {
  const voices = /* @__PURE__ */ new Set();
  const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
  let bus, band2, field2, ctx, out, noise, enabled = false;
  function stop(src) {
    voices.delete(src);
    try {
      src.stop();
    } catch {
    }
    src.disconnect();
  }
  function enable(on) {
    enabled = false;
    if (!on) {
      if (band2) band2.gain.value = field2.gain.value = 0;
      if (out) out.gain.value = 0;
      voices.forEach(stop);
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
    if (voices.size >= 24) stop(voices.values().next().value);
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
  function tone(at, hz, end2, length, peak, attack = 4e-3) {
    const src = ctx.createOscillator();
    src.frequency.setValueAtTime(hz, at);
    src.frequency.exponentialRampToValueAtTime(end2, at + length * 0.35);
    voice(src, src, at, attack, length, peak);
  }
  function air(at, hz, end2, length, peak, attack) {
    const src = ctx.createBufferSource(), band3 = ctx.createBiquadFilter();
    src.buffer = noise;
    band3.type = "bandpass";
    band3.Q.value = 1.3;
    band3.frequency.setValueAtTime(hz, at);
    band3.frequency.exponentialRampToValueAtTime(end2, at + length * 0.75);
    src.connect(band3);
    voice(src, band3, at, attack, length, peak);
  }
  function string(at, degree, vol = 0.32, length = 0.73) {
    const f = 293.665 * 2 ** (scale[degree] / 12);
    tone(at, f * 1.008, f, length, vol);
    tone(at, f * 2.007, f * 2.002, length * 0.52, vol * 0.35);
    tone(at, f * 3.02, f * 3.01, length * 0.24, vol * 0.13);
  }
  function play(name, n = 0) {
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
  let beat = 0, next = 0;
  const phrases = [[5, 4, 3, 1, 0, 2, 3, 4], [5, 7, 6, 4, 3, 1, 3, 5], [8, 7, 5, 4, 6, 4, 3, 1], [3, 5, 4, 2, 1, 3, 0, null]];
  function mix3(fx2, score, ambient) {
    enable(fx2 || score || ambient);
    if (!ctx || !band2) return;
    enabled = fx2;
    out.gain.value = fx2 ? 0.28 : 0;
    band2.gain.value = score ? 0.115 : 0;
    field2.gain.value = ambient ? 0.16 : 0;
  }
  function tick(chapter, mounted) {
    if (!ctx || ctx.state !== "running" || !field2.gain.value && !band2.gain.value) return;
    const now = ctx.currentTime;
    if (next > now + 0.11) return;
    const t = next = Math.max(next, now + 0.01), i = beat % 16, j = Math.floor(beat / 16) % 4;
    next += mounted ? 0.22 : chapter < 0 ? 0.36 : 0.27;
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
  return { enable, play, mix: mix3, tick };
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
  const [form2, angle, types, title] = row[5][index % 5];
  const change2 = variant ? [0.069, -0.055, 0.094][(variant + chapter) % 3] * (index % 2 ? -1 : 1) : 0;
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
    angle: Math.max(0.25, Math.min(0.61, angle + change2)),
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
function createRound(index, { variant = 0, limited = false, saved = null, legacy = 0, gear = {} } = {}) {
  const l = level(index, variant);
  const done = new Set(Array.isArray(saved?.done) ? saved.done.filter((i) => Number.isInteger(i) && i >= 0 && i < l.kinds.length) : []);
  if (saved?.done?.includes("gold") && l.form === "gold") done.add("gold");
  if (!saved) for (let i = 0; i < Math.min(legacy, l.kinds.length - 1); i++) done.add(i);
  if (l.kinds.every((_, i) => done.has(i))) done.clear();
  return {
    ...l,
    limited,
    done,
    gear,
    time: 0,
    high: !!saved?.high,
    litAt: /* @__PURE__ */ new Map(),
    projectile: null,
    finished: false,
    shots: Number.isSafeInteger(saved?.shots) && saved.shots >= 0 ? saved.shots : 0
  };
}

// v93/contest.mjs
var names = ["青羽", "赤枭"];
var distances = [30, 35, 40, 45, 50];
var phases = distances.map((n) => n + " 米");
var clockLimit = 10;
var ringWidth = 0.1;
var target = (i) => ({ aim: 0, metres: distances[i], r: 0.095 * 30 / distances[i] });
var duration = (i) => distances[i] / 49;
function point(i, y, side) {
  const slope = [0.3, 0.57, -0.42, 0.78, -0.72][i] * (side ? 1 : -1);
  return { x: y * slope, y };
}
function rate(i, a, side = 0, x = point(i, a, side).x) {
  const d = Math.hypot(x, a);
  const rings = d > 1 + 1e-9 ? 0 : 11 - Math.max(1, Math.ceil(d / ringWidth - 1e-9));
  const tip = rings ? rings + " 环" : Math.abs(x) > Math.abs(a) ? x < 0 ? "偏左" : "偏右" : a < 0 ? "偏高" : "偏低";
  return { aim: a, x, y: a, rings, d, tip };
}
function compare(a, b) {
  return a === b ? a ? "both" : "empty" : a > b ? "left" : "right";
}

// v94/contest.mjs
function conditions(i, random = Math.random) {
  const direction = random() < 0.5 ? -1 : 1;
  return {
    i,
    direction,
    weather: random() * Math.PI * 2,
    breath: random() * Math.PI * 2,
    lift: [1.36, 1.3, 1.28, 1.24, 1.19][i] + (random() - 0.5) * 0.29
  };
}
function windAt(f, elapsed) {
  const { i, direction, weather } = f;
  const gust = Math.sin(elapsed * (1.03 + i * 0.23) + weather) * 0.75 + Math.sin(elapsed * 2.73 + weather * 0.43) * 0.25;
  return direction * ([1.64, 2.22, 2.78, 3.28, 3.7][i] + [0.29, 0.44, 0.76, 1.08, 1.45][i] * gust);
}
function drift(i, wind2) {
  return wind2 * 0.1 * (distances[i] / 30) ** 0.93;
}
function rise(i, age) {
  return [0, 0.025, 0.059, 0.092, 0.143][i] + 1.46 * clamp(1 - age / 0.85) ** 1.5;
}
function bearing(f, age, dx = 0, dy = 0) {
  const { i, breath, lift } = f;
  const t = age * Math.PI / (2 * lift), load = clamp((age - 2.8) / 2.4);
  const hand = load * 0.119;
  const y = (0.91 + i * 0.032) * Math.cos(t) + 0.45 * clamp(1 - age / 0.63) + (0.068 + i * 9e-3) * Math.sin(age * 3.23 + breath) + hand * Math.sin(age * 9.75 + breath);
  const x = (0.195 + 0.029 * i) * Math.sin(age * 2.3 + breath) + 0.049 * Math.sin(age * 4.37 + breath * 0.71) + hand * Math.sin(age * 8.71 + 1.4);
  return { x: clamp(x + dx, -1.48, 1.48), y: clamp(y + dy, -1.46, 1.46) };
}
function release(i, sight2, age, wind2) {
  const push = drift(i, wind2), fall = rise(i, age);
  const target2 = rate(i, sight2.y + fall, 0, sight2.x + push);
  return { ...target2, sight: { ...sight2 }, push, fall, wind: wind2, age };
}
function trim(dx, dy, w, h) {
  const scale = clamp(Math.min(w * 0.25, h * 0.235), 72, 162);
  const step = (d, s) => clamp(Math.sign(d) * Math.max(0, Math.abs(d) - 4) / s, -1.14, 1.14);
  return { x: step(dx, scale), y: step(dy, dy > 0 ? scale * 0.68 : scale) };
}
function partner(f, wind2, random = Math.random) {
  const lead = (random() - 0.5) * (0.52 - 0.046 * f.i);
  return { age: f.lift + lead, trim: -drift(f.i, wind2) * 0.68 + (random() - 0.5) * 0.24 };
}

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

// camp-experience.mjs
var STAR_GOALS = [["五关走完", "命中率 ≥ 80%", "神射 ≥ 3 次"], ["五关走完", "门闩一箭即开", "全程最多失手 1 箭"], ["五关走完", "旗靶未被挡箭", "神射 ≥ 3 次"], ["五关走完", "骑射命中率 ≥ 80%", "骑射神射 ≥ 3 次"], ["五关走完", "小靶挑战命中 ≥ 1", "神射 ≥ 3 次"], ["五关走完", "命中率 ≥ 85%", "全程最多失手 1 箭"], ["五关走完", "旗靶未被挡箭", "神射 ≥ 3 次"], ["五关走完", "命中率 ≥ 80%", "小靶挑战命中 ≥ 1"], ["五关走完", "骑射命中率 ≥ 80%", "全程最多失手 1 箭"], ["五关走完", "小靶挑战命中 ≥ 1", "神射 ≥ 5 次"]];
STAR_GOALS.push(["五关走完", "命中率 ≥ 80%", "神射 ≥ 3 次"], ["五关走完", "命中率 ≥ 85%", "神射 ≥ 5 次"]);

// v9/moon.mjs
var sum = (rows) => rows.reduce((n, r) => n + r.pts, 0);

// v96/poster.mjs
var formats = {
  moving: ["追风移靶", "以箭抵达靶面时的环数判胜　同环各得一灯　脱靶不得灯"],
  classic: ["五回争灯", "高环得一灯　同环各得一灯　脱靶不得灯"],
  speed: ["快箭夺灯", "先中七环及以上得一灯　相差不超过 50 毫秒同得灯"],
  band: ["穿金环", "命中指定金环得两灯　紧邻一环得一灯"]
};
function makeCard({ city, seed, rows, other, bot: bot2, mode: mode2 = "classic" }) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1440;
  const c2 = canvas.getContext("2d");
  const gold = "#f4cc89", paper = "#fff3d5", blue2 = "#afcfd2", coral = "#ff946f";
  const [title, rule] = formats[mode2] || formats.classic;
  const score = sum(rows), rival = sum(other);
  const date = String(seed).replace(/^(\d{4})-?(\d{2})-?(\d{2})$/, "$1 · $2 · $3");
  const text = (s, x, y, size, fill = paper, width = 980) => {
    c2.font = size + "px KG, serif";
    c2.textAlign = "center";
    c2.textBaseline = "middle";
    c2.fillStyle = fill;
    c2.fillText(String(s), x, y, width);
  };
  const line2 = (pts, col, w = 1.6) => {
    c2.strokeStyle = col;
    c2.lineWidth = w;
    c2.beginPath();
    pts.forEach(([x, y], i) => i ? c2.lineTo(x, y) : c2.moveTo(x, y));
    c2.stroke();
  };
  const diamond = (x, y, r, col) => {
    c2.beginPath();
    c2.moveTo(x - r, y);
    c2.lineTo(x, y - r);
    c2.lineTo(x + r, y);
    c2.lineTo(x, y + r);
    c2.closePath();
    c2.fillStyle = col;
    c2.fill();
  };
  const stamp = (s, x, y, size) => {
    c2.save();
    c2.translate(x, y);
    c2.rotate(-0.043);
    const w = size * 1.21, h = size * (s.length + 0.25);
    c2.fillStyle = "#b53d28";
    c2.fillRect(-w / 2, -h / 2, w, h);
    c2.strokeStyle = "#ffc48e";
    c2.lineWidth = 2;
    c2.strokeRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8);
    Array.from(s).forEach((ch, i) => text(ch, 0, (i - (s.length - 1) * 0.5) * size + 1, size * 0.92, "#fff0cc"));
    c2.restore();
  };
  const glow2 = (x, y, r, col) => {
    const g = c2.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, "#00000000");
    c2.fillStyle = g;
    c2.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const band2 = (y, inner, outer = 95) => {
    for (const d of [-1, 1]) {
      const x = 540 + d * inner;
      line2([[x, y], [540 + d * (540 - outer), y]], "#efc4828c");
      diamond(x, y, 5, gold);
    }
  };
  c2.fillStyle = "#071926";
  c2.fillRect(0, 0, 1080, 1440);
  c2.imageSmoothingQuality = "high";
  if (city) c2.drawImage(city, -93, 0, 1410, 940);
  const wash = c2.createLinearGradient(0, 0, 0, 950);
  for (const [t, col] of [[0, "#0413263a"], [0.35, "#04132600"], [0.54, "#04132600"], [0.705, "#07192650"], [0.79, "#071926de"], [0.96, "#071926"]]) wash.addColorStop(t, col);
  c2.fillStyle = wash;
  c2.fillRect(0, 0, 1080, 950);
  glow2(894, 280, 342, "#00183097");
  glow2(500, 915, 625, "#297f893b");
  c2.save();
  c2.shadowColor = "#001324";
  c2.shadowBlur = 21;
  c2.shadowOffsetY = 5;
  Array.from("双弓争灯").forEach((ch, i) => text(ch, 903 + [2, -1, 2, -5][i], 135 + i * 111, 113, paper));
  c2.restore();
  stamp("开弓", 793, 437, 42);
  c2.strokeStyle = "#f1cb8875";
  c2.lineWidth = 1.5;
  c2.strokeRect(29, 29, 1022, 1382);
  for (const [x, sx] of [[29, 1], [1051, -1]]) for (const [y, sy] of [[29, 1], [1411, -1]]) {
    c2.save();
    c2.translate(x, y);
    c2.scale(sx, sy);
    line2([[0, 84], [0, 0], [84, 0]], gold, 3);
    line2([[13, 58], [13, 27], [27, 27], [27, 13], [58, 13]], gold, 2);
    diamond(13, 13, 4, gold);
    c2.restore();
  }
  const heading = title + "　" + (bot2 ? "副将陪练" : "双人同屏") + "　" + date;
  c2.save();
  c2.shadowColor = "#001324";
  c2.shadowBlur = 9;
  text(heading, 540, 708, 35, gold, 750);
  c2.restore();
  band2(706, 388);
  const tie = rival === score;
  text("青羽 · 夺灯", 301, 774, 35, blue2);
  text("赤枭 · 夺灯", 779, 774, 35, coral);
  text(rival, 301, 859, 120, rival >= score ? paper : blue2, 325);
  text(score, 779, 859, 120, score >= rival ? paper : blue2, 325);
  stamp(tie ? "平局" : rival > score ? "青胜" : "赤胜", 540, 836, 43);
  text(rule, 540, 942, 29, blue2, 910);
  line2([[92, 975], [988, 975]], "#f4cc894a");
  const moving2 = mode2 === "moving";
  const speed = mode2 === "speed" || moving2, banded = mode2 === "band";
  function rowScore(r, x, y) {
    const ink3 = r.pts ? gold : paper;
    text(r.title, x, y, speed ? 36 : 42, ink3, 150);
    if (speed) {
      const time = Number.isFinite(r.seconds) ? r.seconds.toFixed(3) + " 秒" : "—";
      const dx = r.shot?.motion?.delta;
      const shift2 = dx == null ? "—" : (dx > 0 ? "靶右" : "靶左") + (10 * Math.abs(dx)).toFixed(1) + " 格";
      text(moving2 ? shift2 : time, x, y + 38, 27, blue2, 152);
    }
    text(r.pts + " 灯", x, y + (speed ? 73 : 47), 28, r.pts ? gold : blue2, 152);
  }
  const xs = [166, 353, 540, 727, 914];
  xs.forEach((x, i) => {
    text(phases[i], x, banded ? 1006 : 1011, banded ? 28 : 33, banded ? blue2 : gold, 160);
    if (banded) text(other[i].goal || rows[i].goal, x, 1044, 31, gold, 166);
    rowScore(other[i], x, speed ? 1061 : banded ? 1094 : 1080);
    rowScore(rows[i], x, speed ? 1196 : 1213);
  });
  line2([[111, 1165], [968, 1165]], "#f4cc8940");
  text("青", 71, speed ? 1098 : banded ? 1117 : 1103, 27, blue2);
  text("赤", 71, speed ? 1233 : 1236, 27, coral);
  line2([[92, 1305], [988, 1305]], "#f4cc894d");
  diamond(540, 1305, 6, gold);
  const footer = tie ? "平分秋色" : (rival > score ? "青羽" : "赤枭") + "多得 " + Math.abs(score - rival) + " 灯";
  text(footer, 540, 1354, 36, blue2, 880);
  return canvas;
}

// v93/sight.mjs
var TAU = Math.PI * 2;
var disc = (c2, x, y, r, fill, edge, w = 1) => {
  c2.beginPath();
  c2.arc(x, y, r, 0, TAU);
  if (fill) {
    c2.fillStyle = fill;
    c2.fill();
  }
  if (edge) {
    c2.strokeStyle = edge;
    c2.lineWidth = w;
    c2.stroke();
  }
};
var cx = 644;
var cy = 513;
var unit = 370;
function makeTarget(stand2) {
  const image = document.createElement("canvas");
  image.width = stand2.naturalWidth;
  image.height = stand2.naturalHeight;
  const c2 = image.getContext("2d");
  c2.drawImage(stand2, 0, 0);
  c2.translate(cx, cy);
  const paint = ["#d8160a", "#fff4cb", "#ffca51", "#fff2d1", "#fff2d1", "#254556", "#254556", "#fff1d6", "#fff1d6", "#70341e"];
  for (let j = 10; j >= 1; j--) {
    const r = j * ringWidth * unit;
    c2.beginPath();
    c2.arc(0, 0, r, 0, TAU);
    c2.arc(0, 0, (j - 1) * ringWidth * unit, 0, TAU, true);
    c2.globalAlpha = [1, 0.99, 0.68, 0.71, 0.23, 0.22, 0.93, 0.93, 0.15, 0.13, 0.9][j];
    c2.fillStyle = paint[j - 1];
    c2.fill("evenodd");
  }
  c2.globalAlpha = 1;
  const shade = c2.createRadialGradient(-50, -85, 20, 0, 0, unit);
  shade.addColorStop(0, "#ffdc7500");
  shade.addColorStop(0.72, "#ffaa5b04");
  shade.addColorStop(0.95, "#5f22142a");
  shade.addColorStop(1, "#20121964");
  disc(c2, 0, 0, unit, shade);
  disc(c2, 0, 0, unit + 3, null, "#562914", 4);
  for (let j = 0; j < 72; j++) {
    const a = j * TAU / 72;
    c2.save();
    c2.rotate(a);
    c2.strokeStyle = "#fce1a9c9";
    c2.lineWidth = j % 3 === 0 ? 3 : 1.75;
    c2.beginPath();
    c2.moveTo(0, -unit + 5);
    c2.lineTo(0, -unit + (j % 3 === 0 ? 16 : 10));
    c2.stroke();
    c2.restore();
  }
  const levels = [image];
  for (let i = 0; i < 4; i++) {
    const src = levels.at(-1), half = document.createElement("canvas");
    half.width = Math.round(src.width / 2);
    half.height = Math.round(src.height / 2);
    half.getContext("2d").drawImage(src, 0, 0, half.width, half.height);
    levels.push(half);
  }
  return levels;
}
function place(c2, board, x, y, r, detail) {
  c2.save();
  c2.translate(x, y);
  for (const side of [-1, 0, 1]) {
    c2.save();
    c2.translate(side * r * 1.06, r * 1.84);
    c2.scale(side ? 0.43 : 1.76, side ? 0.093 : 0.168);
    const g = c2.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, side ? "#000516fc" : "#001019bb");
    g.addColorStop(1, "#00101900");
    disc(c2, 0, 0, r, g);
    c2.restore();
  }
  c2.imageSmoothingEnabled = true;
  c2.imageSmoothingQuality = "high";
  const k = r / unit;
  const dpr = c2.getTransform().a;
  const level2 = clamp(Math.floor(-Math.log2(k * dpr)), 0, board.length - 1);
  c2.drawImage(board[level2], -cx * k, -cy * k, board[0].width * k, board[0].height * k);
  for (let j = 10; j >= 1; j--) {
    const gold = j === 6 || j === 10;
    const color = j === 1 ? "#9f1b09" : gold ? "#ffe3a2" : "#582811d9";
    disc(c2, 0, 0, r * ringWidth * j, null, color, Math.max(0.77 / dpr, r * (j === 1 ? 0.011 : 85e-4)));
  }
  if (detail > 0.73 && r >= 85) {
    c2.globalAlpha = clamp((detail - 0.73) / 0.27);
    c2.textAlign = "center";
    c2.textBaseline = "middle";
    c2.font = r * 0.087 + "px KG,serif";
    for (const side of [-1, 1]) for (let n = 1; n < 10; n++) {
      c2.fillStyle = n === 5 || n === 6 || n === 9 ? "#ffedc3" : "#542a20";
      c2.fillText(10 - n, side * r * ringWidth * (n + 0.5), 0);
    }
  }
  c2.restore();
}

// v94/sights.mjs
var PI = Math.PI;
function sight(c2, x, y, r, i) {
  const a = clamp(r * 0.265, 8.7, 21);
  c2.save();
  c2.translate(x, y);
  if (i) c2.rotate(PI / 2);
  c2.lineCap = "round";
  c2.lineJoin = "round";
  const ink3 = i ? "#ffad52" : "#5df5ff";
  for (const [colour, width] of [["#061727ee", clamp(a * 0.24, 2.55, 4.4)], [ink3, clamp(a * 0.124, 1.26, 2.25)]]) {
    c2.strokeStyle = colour;
    c2.lineWidth = width;
    for (let k = 0; k < 2; k++) {
      c2.beginPath();
      if (i) {
        c2.moveTo(a * 0.65, -a * 0.57);
        c2.lineTo(a * 1.1, 0);
        c2.lineTo(a * 0.65, a * 0.57);
      } else c2.arc(0, 0, a, -0.75, 0.75);
      c2.moveTo(a * 0.54, 0);
      c2.lineTo(a * 1.29, 0);
      c2.stroke();
      c2.rotate(PI);
    }
  }
  c2.restore();
}
function pennant(c2, x, y, size, wind2, time, red3) {
  const force = clamp(Math.abs(wind2) / 5);
  c2.save();
  c2.translate(x, y);
  c2.scale(Math.sign(wind2) * size, size);
  const post = c2.createLinearGradient(-0.043, 0, 0.043, 0);
  for (const [k, tone] of [[0, "#281722"], [0.24, "#ffc575"], [0.47, "#b3622a"], [1, "#451c19"]]) post.addColorStop(k, tone);
  c2.fillStyle = "#0a131c85";
  c2.beginPath();
  c2.ellipse(0, 0.015, 0.36, 0.061, 0, 0, 2 * PI);
  c2.fill();
  c2.fillStyle = post;
  c2.fillRect(-0.04, -2.28, 0.08, 2.28);
  for (const j of [-0.15, -1.7, -2.24]) {
    c2.fillStyle = "#efb45b";
    c2.fillRect(-0.062, j, 0.124, 0.043);
  }
  c2.translate(0, -2.28);
  c2.beginPath();
  c2.moveTo(0, -0.235);
  c2.lineTo(0.087, -0.035);
  c2.lineTo(0, 0.035);
  c2.lineTo(-0.087, -0.035);
  c2.closePath();
  c2.fillStyle = "#ffdd8a";
  c2.fill();
  c2.strokeStyle = "#592414";
  c2.lineWidth = 0.02;
  c2.stroke();
  const len = 0.75 + force * 0.44;
  const wave = (u) => Math.sin(9.2 * u - time * (4.3 + force * 4.2)) * 0.091 * u;
  const edge = (u, j) => 0.09 + u * (0.37 - 0.36 * force) + wave(u) + j * (0.42 - 0.16 * u);
  const fold = c2.createLinearGradient(0, 0, len, 0);
  const cols = red3 ? ["#7e1717", "#ed5531", "#83211a", "#ec5a2f", "#7d201b"] : ["#123e57", "#2f9aba", "#143e66", "#2686a6", "#17435e"];
  cols.forEach((v, i) => fold.addColorStop(i * 0.25, v));
  c2.beginPath();
  const point2 = (u, j) => c2.lineTo(u * len, edge(u, j));
  for (let j = 0; j <= 20; j++) point2(j / 20, 0);
  point2(0.78, 0.5);
  for (let j = 20; j >= 0; j--) point2(j / 20, 1);
  c2.closePath();
  c2.fillStyle = fold;
  c2.fill();
  c2.strokeStyle = "#ffcf72";
  c2.lineWidth = 0.027;
  c2.stroke();
  c2.beginPath();
  for (let j = 0; j <= 20; j++) point2(j / 27, 0.85);
  c2.strokeStyle = "#ffc963c0";
  c2.lineWidth = 0.015;
  c2.stroke();
  c2.translate(0.205, edge(0.205, 0.48));
  c2.rotate(PI * 0.25);
  c2.strokeStyle = "#ffe29a";
  c2.lineWidth = 0.036;
  c2.strokeRect(-0.073, -0.073, 0.146, 0.146);
  c2.fillStyle = "#f7c47e";
  c2.fillRect(-0.031, -0.031, 0.062, 0.062);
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
  const [dx, dy] = rotate([u, v], a);
  return [x + dx, y + dy];
}
var opened = 194;
var wristRest = 52;
var rest = [113, 35];
var anchor = (angle) => [-13, -86 + Math.max(0, -angle - 0.17) * 45];
function solve(a, b, len1, len2, side, bend) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(0.01, Math.hypot(dx, dy));
  const h = clamp((d * d + len1 ** 2 - len2 ** 2) / (2 * d), 0, d);
  const reach = Math.sqrt(Math.max(0, len1 ** 2 - h * h)) * side * bend;
  return [a[0] + (h * dx - dy * reach) / d, a[1] + (h * dy + dx * reach) / d];
}
function limb(side, flex) {
  const sign = side ? 1 : -1;
  const bend = 55 + 40 * flex;
  const height = 183 - 23 * flex;
  return [0, 18 * sign, 0, 45 * sign, 2, sign * 106, 14 - bend * 0.5, sign * 116, 7 - bend * 0.81, sign * (height - 23), -bend - 5, sign * (height - 14), -bend, sign * height];
}
function form(s, { time = 0, aim = -0.105, age = null, after = null, held = 0.7, cancel = false, reduce = false } = {}) {
  const lead = after != null && !cancel && !reduce ? 0.12 * clamp(1 - held / 0.6) : 0;
  const early = after != null && after < lead;
  const shooting = after != null && !cancel && !early;
  const t = Math.max(0, (after ?? 0) - lead);
  const at = early ? lerp(held, 0.6, after / lead) : after != null && !cancel ? Math.max(0.6, held) : after != null ? held : age ?? 0;
  const drawing = age != null || after != null;
  const idle = reduce ? 0 : Math.sin(time * 2.65);
  const recover = after == null ? 0 : cancel ? ease(t, 0, 0.32) : ease(t, 0.22, 0.74 - lead);
  const retain = 1 - recover;
  const lift = drawing ? (reduce ? 1 : ease(at, 0.025, 0.32)) * retain : 0;
  const draw = drawing ? (reduce ? 1 : ease(at, 0.174, 0.6)) * retain : 0;
  const set2 = drawing ? (reduce ? 0 : Math.sin(Math.PI * ease(at, 0, 0.21))) * retain : 0;
  const snap = shooting && !reduce ? Math.sin(Math.PI * ease(t, 0, 0.155)) : 0;
  const follow = shooting ? ease(t, 0, 0.112) * retain : 0;
  const tug = shooting && !reduce ? Math.sin(Math.PI * ease(t, 0.04, 0.44)) : 0;
  const tension = shooting ? draw * (1 - ease(t, 0, 0.058)) : draw;
  const shiver = shooting && !reduce ? Math.sin((t - 0.058) * 109) * Math.exp(-Math.max(0, t - 0.058) * 17) * ease(t, 0.048, 0.066) * draw : 0;
  const flex = clamp(tension - 0.065 * shiver, -0.09, 1);
  const angle = lerp(s.mounted ? 0.42 : 0.71, aim, lift) + set2 * 0.055 + snap * 0.048 + follow * 0.038;
  const opening = lerp(wristRest, opened, tension) - shiver * 13;
  const spine = 0.063 + 0.055 * set2 - 0.143 * draw - 0.044 * follow + 0.076 * snap + 9e-3 * idle * (1 - lift);
  const shiftY = 6 * set2 + 3 * snap + (1 - lift) * idle * 1.45;
  const axis = (pt) => shift(rotate(pt, spine), 0, shiftY);
  const heldGrip = along(anchor(aim), aim, opened, 11);
  const half = along([129, -75], aim, 0, 6);
  const grip = tween([rest[0] + idle * 1.8, rest[1] + idle * 1.1 + set2 * 8], tween(half, heldGrip, draw), lift);
  grip[0] += 8 * snap + 2 * follow;
  grip[1] += 6 * tug;
  const shoulder = axis([35 + draw * 6, -72 + draw * 2]);
  const wrist = along(grip, lerp(0.96, angle, lift), -16);
  const elbow = solve(shoulder, wrist, 76, 73, 1, 0.49 - 0.22 * draw);
  elbow[0] += 12 * (1 - lift);
  const bowArm = { shoulder, elbow, wrist, hand: grip, angle, near: false, release: 0 };
  const grab = reduce ? lift : ease(at, 0.025, 0.245) * retain;
  const handRest = [-66 + 2 * idle, 36 + 2 * set2];
  const hook = along(grip, angle, -lerp(wristRest, opened, draw), -11);
  const hand = shooting ? tween(handRest, shift(anchor(aim), -53 * ease(t, 0, 0.11), -13 * ease(t, 0, 0.12) + 4 * tug), retain) : tween(handRest, hook, grab);
  const pivot = axis([-33 - 10 * draw, -71]);
  const wristAngle = lerp(1.56, angle * 0.39, grab);
  const drawWrist = along(hand, wristAngle, -17, 2);
  const cocked = [lerp(-9, -112, draw) - follow * 19, lerp(-22, -80, draw) - follow * 8];
  const relaxed = solve(pivot, drawWrist, 61, 62, 1, 0.71);
  const rearElbow = shooting ? tween(relaxed, [-112 - 19 * ease(t, 0, 0.12), -80 - 9 * ease(t, 0, 0.12)], retain) : tween(relaxed, cocked, grab);
  if (!shooting) {
    rearElbow[0] -= 13 * Math.sin(grab * Math.PI);
    rearElbow[1] += 12 * Math.sin(draw * Math.PI);
  }
  const stringArm = { shoulder: pivot, elbow: rearElbow, wrist: drawWrist, hand, near: true, angle, release: follow };
  const sway = reduce ? 0 : clamp(0.23 * Math.sin(time * 3.4) + 0.54 * draw + 0.86 * tug - 0.2 * set2, -1, 1);
  return {
    spine,
    shiftY,
    turn: draw,
    lift,
    grip,
    angle,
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
function paintSleeve(c2, s) {
  const set2 = officer[s.gear.armor];
  if (set2) c2.drawImage(s.regalia, ...set2.shoulder, -25, -29, 112, 58);
  else c2.drawImage(s.campaign, ...sleeves[s.character][s.tier], -25, -30, 113, 60);
}
function paintCuff(c2, s) {
  const id = s.gear.guard;
  if (id === "guard" || id === "scale") {
    const set2 = id === "guard" ? officer.mail : officer.plate;
    c2.drawImage(s.regalia, ...set2.bracer, -20, -24, 100, 48);
  } else c2.drawImage(s.campaign, ...leather, -20, -23, 101, 46);
}
function paintSkirt(c2, s, sway) {
  const set2 = officer[s.gear.armor];
  if (!set2) return;
  const swing = Math.max(-1, Math.min(1, sway));
  for (const d of s.mounted ? [-1] : [-1, 1]) {
    c2.save();
    c2.translate(d * 24, 2);
    c2.rotate(s.mounted ? 0.973 - 0.08 * swing : -d * (d < 0 ? 0.588 : 0.483) + swing * 0.125);
    c2.scale(d < 0 ? -1 : 1, s.mounted ? 0.73 : 1);
    c2.drawImage(s.regalia, ...set2.hip, -30, -10, 60, 122);
    c2.restore();
  }
  if (!s.mounted) {
    c2.save();
    c2.translate(7, 0);
    c2.rotate(0.02 + swing * 0.166);
    c2.drawImage(s.regalia, ...set2.cloth, -29, -7, 59, 126);
    c2.restore();
  }
}
function paintTorso(c2, s, turn) {
  const set2 = officer[s.gear.armor];
  c2.save();
  c2.scale(1 + 0.045 * turn, 1);
  if (set2) c2.drawImage(s.regalia, ...set2.chest, -63, -112, 119, 133);
  else c2.drawImage(s.campaign, ...coats[s.character][s.tier], -63, -113, 125, 135);
  c2.restore();
}

// v8/arms.mjs
function paintSegment(c2, s, from, to, thickness, paint) {
  const x = to[0] - from[0], y = to[1] - from[1];
  c2.save();
  c2.translate(...from);
  c2.rotate(Math.atan2(y, x));
  c2.scale(Math.max(0.22, Math.hypot(x, y) / 73), thickness);
  paint(c2, s);
  c2.restore();
}
var poses = [
  [840, 24, 248, 232, -19, -19, 39, 37],
  [840, 294, 250, 200, -20, -17, 44, 35],
  [840, 516, 255, 208, -20, -22, 45, 37],
  [840, 725, 294, 258, -20, -28, 52, 46]
];
function paintFingers(c2, s, { wrist, hand, near, release: release2 = 0, angle = 0 }) {
  const male = s.character === "male", size = male ? 1.09 : 1;
  const dx = hand[0] - wrist[0], dy = hand[1] - wrist[1];
  const direction = Math.atan2(dy, dx);
  const t = Math.max(0, Math.min(1, release2));
  const row = !near ? 0 : t < 0.32 ? 1 : t < 0.74 ? 2 : 3;
  const [x, y, w, h, u, v, width, height] = poses[row];
  c2.save();
  c2.translate(...hand);
  c2.rotate(direction);
  const reach = Math.hypot(dx, dy);
  const cuff = c2.createLinearGradient(0, -10 * size, 0, 10 * size);
  for (const [n, col] of [[0, "#382021"], [0.18, "#d8a56a"], [0.32, "#825137"], [0.62, "#573021"], [1, "#28191c"]]) cuff.addColorStop(n, col);
  c2.fillStyle = cuff;
  c2.beginPath();
  c2.ellipse(-reach, 0, 5, 10 * size, 0, 0, 2 * Math.PI);
  c2.fill();
  if (!near) c2.rotate(angle - direction);
  c2.scale(size, size);
  if (near) {
    const extension = row === 1 ? t : row === 2 ? t - 0.55 : t - 1;
    c2.translate(-17, 0);
    c2.rotate(-0.12 * t);
    c2.scale(1 + 0.32 * extension, 1 + 0.22 * extension);
    c2.translate(17, 0);
  }
  c2.drawImage(s.archery, x + (male ? 362 : 0), y, w, h, u, v, width, height);
  c2.restore();
}
function paintArm(c2, s, pose) {
  const { shoulder, elbow, wrist, near } = pose;
  const width = (s.character === "male" ? 1.09 : 1) * (near ? 1 : 0.95);
  paintSegment(c2, s, shoulder, elbow, near ? -width : width, paintSleeve);
  paintSegment(c2, s, elbow, wrist, width, paintCuff);
  if (near) paintFingers(c2, s, pose);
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
    const dx = (pts.at(-2) - (tipX - x) * sx) / height;
    const dy = (pts.at(-1) - half * sign) / height;
    const start2 = i ? jointY - 3 : 32, end2 = i ? 992 : jointY + 3;
    return {
      matrix: [sx, 0, dx, dy, 0, half * sign],
      src: [left, start2, width, end2 - start2],
      dest: [left - x, start2 - jointY, width, end2 - start2],
      groove: [tipX - x, height]
    };
  });
}
function paintStave(c2, s, limbs) {
  const parts = staveParts(s.gear.bow, limbs);
  for (const part of parts) {
    c2.save();
    c2.transform(...part.matrix);
    c2.drawImage(s.archery, ...part.src, ...part.dest);
    c2.restore();
  }
  const x = parts[0].src[0] - parts[0].dest[0];
  c2.drawImage(s.archery, x - 28, 431, 56, 162, -11.2, -32.4, 22.4, 64.8);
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
function style(s) {
  const f = s.character === "female", t = s.tier || 0, armor = s.gear?.armor;
  const fire = armor === "plate", water = armor === "mail", suit = fire || water;
  const trim2 = fire ? ochre : water ? silver : [brass, f ? ochre : brass, f ? ochre : brass, brass, grey][t];
  const fabric = fire ? red : water ? indigo : [azure, f ? red : umber, f ? ivory : indigo, amber, indigo][t];
  return { f, t, water, suit, trim: trim2, fabric };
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
    let seed = 245;
    const rand = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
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
function paintCape(c2, s, sway = 0) {
  const a = style(s), { fabric: p, f, t, suit, water } = a;
  if (!suit && t === 0 && f) return;
  const [black, dark, base, light, warm, shine] = p;
  const u = Math.max(-1, Math.min(1, sway));
  const aft = 18 * u, up = 37 * u;
  if (!flecks && typeof document !== "undefined") pigment(c2);
  c2.save();
  c2.lineJoin = "round";
  c2.lineCap = "round";
  c2.translate(-8, -85);
  c2.scale(s.mounted ? 0.98 : f ? 0.94 : 0.96, s.mounted ? 0.54 : !suit && t === 0 ? 0.57 : 0.96);
  c2.translate(8, 85);
  const top = [-26, -87];
  const A = [-74, -3, -176 - aft, 3 - up, -180 - 0.57 * aft, 92 - up];
  const B = [-174 - aft, 75 - up, -117 - aft, 125 - up, -47, 106];
  const P = [-76, -8, -202 + aft * 0.38, 55 - up, -145 - 0.65 * aft, 146 - up * 0.77];
  const Q = [-115 - aft, 94 - up, -87 - aft, 165 - up, -39, 127];
  const tails = [-65, 19, -153 - aft, 114 - up, -86 - aft, 177 - up * 0.62];
  const fold = (start2, lines, fill, stroke2, w = 1) => {
    c2.beginPath();
    c2.moveTo(...start2);
    for (const points of lines) {
      if (points.length === 2) c2.lineTo(...points);
      else c2.bezierCurveTo(...points);
    }
    if (fill) {
      c2.closePath();
      c2.fillStyle = fill;
      c2.fill();
      if (flecks && typeof fill !== "string") {
        c2.fillStyle = flecks;
        c2.fill();
      }
    }
    if (stroke2) {
      c2.lineWidth = w;
      c2.strokeStyle = stroke2;
      c2.stroke();
    }
  };
  fold(top, [tails, [-58, 141, -38, 154, -10, 103], [9, 52, -11, -37, ...top]], ramp(c2, -132, 71, -45, 134, [light, base, warm, black, dark]), ink, 2);
  fold([-86 - aft, 177 - up * 0.62], [[-100 - aft, 126 - up, -68, 114, -34, 81], [-71, 104, -77, 144, -86 - aft, 177 - up * 0.62]], light + "4f");
  fold(top, [P, Q, [-16, 71, 9, -22, ...top]], ramp(c2, -147, 54, -72, 107, [black, dark, warm, base, dark]), ink, 2.5);
  fold(top, [A, B, [-12, 74, 6, -58, ...top]], ramp(c2, -123, -37, -79, 90, [black, base, light, warm, dark, black]), ink, 2.3);
  c2.save();
  c2.clip();
  fold([-35, -70], [[-69, -1, -173 - aft, 11 - up, -178 - 0.57 * aft, 85 - up], [-148 - aft, 30 - up, -73, -1, -35, -70]], shine + "83");
  fold([-180 - 0.57 * aft, 92 - up], [[-123 - aft, 21 - up, -77, 80, -25, -65], [-55, 28, -95, 19, -137 - aft, 32 - up]], black + "6d");
  fold([-33, -47], [[-58, 1, -91 - aft, 15 - up, -129 - aft, 45 - up], [-94 - aft, 21 - up, -77, 38, -33, -47]], light + "8b");
  fold([-137 - aft, 62 - up], [[-96 - aft, 31 - up, -70, 63, -39, -2], [-64, 39, -60, 65, -88, 68 - up]], black + "62");
  fold([-43, -29], [[-82, 12, -112 - aft, 34 - up, -139 - aft, 36 - up]], null, shine + "76", 1.6);
  fold([-107 - aft, 44 - up], [[-75 - aft, 14 - up, -51, 18, -40, -23]], null, shine + "51", 2.8);
  c2.restore();
  fold([-145 - 0.65 * aft, 146 - up * 0.77], [[-126 - aft, 64 - up, -80, 105, -36, 8], [-62, 71, -118 - aft, 72 - up, -145 - 0.65 * aft, 146 - up * 0.77]], light + "63");
  fold([-130 - 0.65 * aft, 128 - up * 0.77], [[-102 - aft, 89 - up, -62, 137, -31, 43]], null, shine + "5e", 2);
  fold([-170 - 0.57 * aft, 86 - up], [[-149 - aft, 83 - up, -101, 130 - up, -37, 99]], null, black + "92", 3);
  if (suit || t >= 2) {
    const line2 = water ? "#99dce8" : a.trim[2];
    fold([-171 - 0.57 * aft, 82 - up], [[-162 - aft, 17 - up, -73, -3, -39, -64]], null, line2 + "c2", 2.4);
    fold([-167 - 0.57 * aft, 80 - up], [[-154 - aft, 22 - up, -71, -1, -40, -61]], null, shine + "ab", 1);
    fold([-145 - 0.65 * aft, 138 - up * 0.77], [[-124 - aft, 94 - up, -76, 158 - up, -38, 115]], null, line2 + "ac", 2.6);
  }
  c2.restore();
}

// v92/rear.mjs
var mix = (a, b, q) => a + (b - a) * q;
var move = (a, b, q) => a.map((x, i) => mix(x, b[i], q));
var ink2 = "#21191f";
function gradient(c2, x, X, colors) {
  const g = c2.createLinearGradient(x, 0, X, 0);
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
function path2(c2, d, border, color, w = 1) {
  const p = new Path2D(d);
  if (color) {
    c2.fillStyle = color;
    c2.fill(p);
  }
  if (border) {
    c2.lineWidth = w;
    c2.strokeStyle = border;
    c2.stroke(p);
  }
  return p;
}
function quiver(c2, s, k) {
  const red3 = s.character === "male", trim2 = red3 ? "#f5ba67" : "#c0e4ec";
  c2.save();
  c2.translate(-67, -32);
  c2.rotate(-0.91 + k * 0.045);
  function band2(y, height) {
    const g = gradient(c2, -20, 20, ["#3d221b", "#d79351", "#fff0b9", "#a36534", "#693227"]);
    path2(c2, "M-21 " + y + " q21 7 42 0 v" + height + " q-21 7 -42 0Z", ink2, g, 1.1);
  }
  for (let i = 0; i < 6; i++) {
    c2.save();
    c2.translate(-14 + i * 5.5, 12);
    c2.rotate((i - 2.5) * 0.055);
    const h = 48 + [5, 15, 9, 19, 7, 11][i];
    c2.translate(0, -h);
    path2(c2, "M-1 80V2H1V80", ink2, "#d3a568", 0.8);
    path2(c2, "M0 0 L5 4 L5 20 L0 29 L-3 22 L-3 5Z", ink2, gradient(c2, -3, 5, ["#746556", trim2, "#fff4c6", "#c38155"]), 0.72);
    path2(c2, "M0 1V30M0 7L4 4M0 11L4 8M0 15L4 12M0 19L4 16M0 23L4 20", "#4b2721aa", null, 0.72);
    c2.restore();
  }
  const body = path2(c2, "M-19 1 L-14 106 Q1 112 16 106 L19 1 Q0 7 -19 1Z", ink2, "#382224", 1.8);
  c2.save();
  c2.clip(body);
  c2.drawImage(s.regalia, 1348, (red3 ? 0 : 512) + 65, 182, 386, -22, -3, 46, 112);
  c2.fillStyle = gradient(c2, -19, 19, ["#150c11c6", "#ecd6a527", "#0000", "#20151cbb"]);
  c2.fillRect(-20, 0, 40, 111);
  c2.restore();
  band2(-2, 6);
  band2(9, 2);
  c2.restore();
}
function helmet(c2, s, a) {
  const red3 = s.character === "male", offset = red3 ? 0 : 512;
  const trim2 = red3 ? "#ffd58d" : "#e2f3f7";
  const panel = red3 ? ["#51181b", "#8c3728", "#671f1a", "#471518"] : ["#172436", "#526681", "#253b4b", "#1b1e2e"];
  c2.save();
  c2.translate(a.head[0] * 0.58 + 4, -95 + a.shiftY);
  c2.rotate(a.tilt * 0.67 + a.spine * 0.49);
  path2(c2, "M-41 -58 Q-42 -108 7 -104 Q47 -92 41 -54 L34 -18 L4 1 L-51 -5Z", ink2, gradient(c2, -46, 54, panel), 2);
  c2.save();
  c2.clip(new Path2D("M8 -78 H44 Q54 -62 48 -35 Q47 -16 19 -11 L0 -21Z"));
  if (red3) c2.drawImage(s.sheet, 224, 80, 96, 105, -15, -86, 102, 94);
  else c2.drawImage(s.sheet, 252, 94, 90, 104, -17, -88, 108, 92);
  c2.restore();
  c2.save();
  c2.clip(new Path2D("M-170 -208H69V-53Q12 -58 -38 -53H-60L-74 5H-170Z"));
  c2.drawImage(s.regalia, 0, 60 + offset, 435, 355, -146, -180, 209, 173);
  c2.restore();
  c2.save();
  const back = path2(c2, "M-55 -61Q-23 -54 25 -64 L42 -44 L34 -13 L39 -4 Q-18 12 -58 -5 L-55 -26Z", ink2, gradient(c2, -60, 19, panel), 1.25);
  c2.clip(back);
  c2.drawImage(s.regalia, 1170, 91 + offset, 165, 330, -72, -68, 120, 89);
  c2.restore();
  path2(c2, "M-55 -60 Q-23 -54 25 -64 M-58 -5 Q-18 12 39 -4", trim2, null, 1.4);
  c2.clip(new Path2D("M9 -65 L52 -48 Q41 -26 47 -10 Q12 -6 16 -35Z"));
  c2.drawImage(s.regalia, 209, 252 + offset, 105, 139, 8, -68, 43, 62);
  c2.restore();
}
function bow(c2, s, a, grip, angle, hook, k, lean, fore) {
  c2.save();
  c2.translate(...grip);
  c2.transform(Math.cos(angle), Math.sin(angle), -Math.sin(lean), Math.cos(lean), 0, 0);
  const [up, down] = a.limbs;
  c2.scale(k, 0.69);
  const string = "M" + up.at(-2) + " " + up.at(-1) + "L" + -a.opening + " -21L" + down.at(-2) + " " + down.at(-1);
  path2(c2, string, ink2, null, 3);
  path2(c2, string, "#ffecbd", null, 1.45);
  paintStave(c2, s, a.limbs);
  c2.restore();
  paintFingers(c2, s, fore);
  if (a.shaft > 0) {
    c2.save();
    c2.translate(...hook);
    c2.rotate(angle);
    c2.globalAlpha *= a.shaft;
    const end2 = 215 * k, col = s.character === "male" ? "#ffd076" : "#9df6ff";
    path2(c2, "M0 0 H" + (end2 - 7), ink2, null, 4);
    path2(c2, "M0 0 H" + (end2 - 7), "#ffc778", null, 1.66);
    path2(c2, "M" + end2 + " 0 l-15 -5 l3 5 l-3 5Z M4 0 l4 -5 h15 l5 5 l-5 5 h-15Z", ink2, col);
    c2.restore();
  }
}
function drawRear(c2, p, { x, y, size, tx, ty, clock: clock2, reduced: reduced2 }) {
  const s = p.round, d = p.side ? -1 : 1, k = size / 220;
  const age = p.aim == null ? null : p.chargeAge;
  const steep = Math.min(1, Math.max(0, ((y - ty) / Math.abs(tx - x) - 0.84) * 0.86));
  const nock = [14 + 26 * steep, -89 - 13 * steep];
  const pitch = Math.max(-1.24, Math.min(-0.09, Math.atan2(ty - y - k * nock[1], Math.abs(tx - x) - k * nock[0]) - 0.033));
  const a = form(s, { time: clock2 + p.side, aim: pitch, age, after: p.after, held: p.held ?? p.chargeAge, reduce: reduced2 });
  c2.save();
  c2.translate(x, y);
  c2.scale(k * d, k);
  c2.lineCap = "round";
  c2.lineJoin = "round";
  const l = a.lift, q = a.turn;
  const angle = mix(0.44, pitch, l) + 0.032 * a.snap;
  const extension = 0.58;
  const lean = mix(0.045, Math.min(0.08, pitch + 0.86), l);
  const anchor2 = along(along(nock, angle, 194 * extension), lean, 0, 14.49);
  const grip = move([104, 4], move([109, -79], anchor2, q), l);
  grip[0] += a.snap * 4;
  grip[1] += a.shiftY;
  const hook = along(along(grip, lean, 0, -14.49), angle, -a.opening * extension);
  const hand = move([-66, 8], hook, Math.min(1, 1.53 * l));
  if (p.after != null && !a.early) {
    const t = a.follow;
    hand[0] = mix(-66, nock[0], l) - 44 * t;
    hand[1] = mix(8, nock[1], l) - 11 * t;
  }
  const shoulder = [38 + 9 * q, -69 + a.shiftY];
  const wrist = along(grip, angle, -12);
  const elbow = move([45, -11], [(wrist[0] + shoulder[0]) / 2 + 1, (wrist[1] - 69) / 2 + 13 - 9 * q], l);
  const fore = { grip, elbow, wrist, hand: grip, shoulder, angle: lean };
  paintArm(c2, s, fore);
  bow(c2, s, a, grip, angle, hook, extension, lean, fore);
  c2.save();
  c2.rotate(a.spine);
  c2.translate(0, a.shiftY);
  paintSkirt(c2, s, a.sway);
  paintTorso(c2, s, q);
  c2.save();
  c2.translate(49 + q * 5, -9);
  c2.scale(1.3, 1);
  paintCape(c2, s, a.sway);
  c2.restore();
  const off = p.side ? 0 : 512;
  c2.save();
  c2.clip(new Path2D("M-36 -96H24L28 -19L-8 -3L-38 -17Z"));
  c2.drawImage(s.regalia, 1346, 77 + off, 182, 371, -39, -105, 70, 103);
  c2.restore();
  c2.restore();
  const joint = move([-65, -32], [-24 - 71 * q - 16 * a.follow, -39 - 34 * q - 10 * a.follow], l);
  const shoulder2 = [-35, -71 + a.shiftY];
  const nearWrist = along(hand, mix(1.5, angle * 0.39, l), -15);
  const draw = { shoulder: shoulder2, wrist: nearWrist, hand, elbow: joint, angle, near: true, release: a.follow };
  quiver(c2, s, a.sway);
  paintArm(c2, s, draw);
  helmet(c2, s, a);
  c2.restore();
  const tip = along(along(grip, lean, 0, -14.49), angle, 21 * extension);
  return { x: x + d * k * tip[0], y: y + k * tip[1] };
}

// v95/rules.mjs
var modes = {
  classic: { name: "五回争灯", intro: "环数高者得灯 · 同环各一灯", rules: "每回环数高者得一灯，同环各得一灯。双方都未上靶时不得灯。" },
  speed: { name: "快箭夺灯", intro: "至少七环 · 先出箭者得灯", rules: "至少七环才算有效。两人都达标时，先出箭者得一灯，相差不超过 50 毫秒则各得一灯。计时从本回开始到松手。" },
  band: { name: "穿金环", intro: "射中金环得两灯 · 相邻得一灯", rules: "每回指定一段金色环带。射中得两灯，紧邻环带内外的任一环得一灯，其他不得灯。红心未必有分。" }
};
var bands = [[7, 8], [5, 6], [8, 9], [4, 5], [7, 7]];
var band = (i) => bands[i];
var goal = (i) => {
  const [l, h] = band(i), d = "零一二三四五六七八九十";
  return d[l] + (h === l ? "" : "至" + d[h]) + "环";
};
var bandPoints = (i, rings) => {
  const [l, h] = band(i);
  return rings >= l && rings <= h ? 2 : rings === l - 1 || rings === h + 1 ? 1 : 0;
};
var sum2 = (log2) => log2.reduce((points, row) => points.map((x, s) => x + row.pts[s]), [0, 0]);
var ringName = (r) => r ? r + " 环" : "脱靶";
var mark = (shot) => shot.sight ? ringName(shot.rings) : "未射";
function result(mode2, i, shots) {
  const [a, b] = shots.map((s) => s.rings);
  let pts;
  if (mode2 === "classic") {
    const win2 = compare(a, b);
    pts = [+(win2 === "both" || win2 === "left"), +(win2 === "both" || win2 === "right")];
  } else if (mode2 === "speed") {
    const [x, y] = shots.map((s) => s.rings >= 7 ? s.ms : Infinity);
    pts = [+(a >= 7 && x <= y + 50), +(b >= 7 && y <= x + 50)];
  } else pts = shots.map((s) => bandPoints(i, s.rings));
  const win = pts[0] === pts[1] ? pts[0] ? "both" : "empty" : pts[0] > pts[1] ? "left" : "right";
  const banner = win === "both" ? "各得" + (pts[0] === 2 ? "两" : "一") + "灯" : win === "empty" ? "无人得灯" : names[win === "left" ? 0 : 1] + (mode2 === "speed" && a >= 7 && b >= 7 ? "抢先夺灯" : mode2 === "band" ? "胜此回" : "夺灯");
  return { i, shots, pts, win, banner, a, b };
}
function breakdown(i, shot) {
  if (!shot?.sight) return null;
  const { sight: sight2, y, rings, push, fall } = shot;
  const atRelease = rate(i, sight2.y, 0, sight2.x);
  const still = rate(i, y, 0, sight2.x);
  const delta = rings - still.rings;
  const count = (v) => (Math.abs(v) / ringWidth).toFixed(1);
  const hint = shot.age < 0.85 && atRelease.rings > still.rings ? "弓未拉满，箭落得更低" : !rings && !still.rings ? shot.age < 0.85 ? "弓未拉满，无风也会脱靶" : "即使无风，这箭也会脱靶" : delta === 0 ? "风改变了位置，环数未变" : !rings ? "横风把箭吹出了靶面" : !still.rings ? "横风把箭吹回了靶面" : "横风让这箭" + (delta > 0 ? "多" : "少") + "了 " + Math.abs(delta) + " 环";
  return { atRelease, still, delta, hint, wind: "风向" + (push > 0 ? "右" : "左") + "推 " + count(push) + " 格", drop: "下坠 " + count(fall) + " 格" };
}
function opponentPlan(f, wind2, mode2, random = Math.random) {
  const p = partner(f, wind2, random);
  if (mode2 === "band") {
    const [l, h] = band(f.i), radius = (10.5 - (l + h) / 2) * ringWidth;
    p.trim = (wind2 > 0 ? 1 : -1) * radius - drift(f.i, wind2) * 0.78 + (random() - 0.5) * 0.14;
  }
  if (mode2 === "speed") p.age -= 0.075;
  return p;
}

// v96/motion.mjs
var modes2 = { ...modes, moving: {
  name: "追风移靶",
  intro: "预判箭到时的靶位 · 高环得灯",
  rules: "靶车往返，越远越快。看准靶子将到的位置，留出横风的余量。箭飞行时靶车还会走，按各自箭到时的靶位判环。高环得灯，同环各得一灯，未上靶不得灯。验靶时金色虚圈标记松手时的靶心。"
} };
var result2 = (mode2, i, shots) => result(mode2 === "moving" ? "classic" : mode2, i, shots);
function rail(i, rng = Math.random) {
  return {
    span: [1.1, 1.26, 1.42, 1.57, 1.72][i],
    rate: Math.PI * 2 / [5.8, 5.55, 5.35, 5.05, 4.88][i],
    phase: rng() * Math.PI * 2
  };
}
var targetX = (path4, t) => path4.span * Math.sin(path4.phase + t * path4.rate);
var sightLimit = 2.68;
function freeAim(f, age, dx = 0, dy = 0) {
  const a = bearing(f, age, 0, dy);
  return { x: clamp(a.x + dx, -sightLimit, sightLimit), y: a.y };
}
function steer(dx, dy, w, h) {
  const move2 = trim(dx, dy, w, h);
  const span = clamp(Math.min(w * 0.205, h * 0.255), 51, 205);
  const u = clamp((Math.abs(dx) - 3) / span);
  return { ...move2, x: Math.sign(dx) * sightLimit * u * (0.82 + 0.18 * u) };
}
function movingOpponent(f, wind2, path4, now, rng = Math.random) {
  const p = partner(f, wind2, rng);
  const lead = duration(f.i) * (0.62 + 0.58 * rng());
  const guess = targetX(path4, now + p.age + lead);
  p.trim = clamp(guess * 0.94 - drift(f.i, wind2) * 0.73 + (rng() - 0.5) * 0.37, -sightLimit, sightLimit);
  return p;
}
function depart(i, aim, age, wind2, path4, now) {
  const { push, fall } = release(i, aim, age, wind2);
  return {
    aim: aim.y,
    sight: { ...aim },
    age,
    wind: wind2,
    push,
    fall,
    x: aim.x + push,
    y: aim.y + fall,
    launchTime: now,
    originX: targetX(path4, now)
  };
}
function impact(i, arrow, path4) {
  const seconds = duration(i), end2 = targetX(path4, arrow.launchTime + seconds);
  const hit = rate(i, arrow.y, 0, arrow.x - end2), start2 = arrow.originX;
  return {
    ...arrow,
    ...hit,
    sight: { x: arrow.sight.x - end2, y: arrow.sight.y },
    motion: {
      start: start2,
      end: end2,
      delta: end2 - start2,
      seconds,
      worldSight: arrow.sight.x,
      worldX: arrow.x,
      phase: path4.phase + arrow.launchTime * path4.rate,
      span: path4.span,
      rate: path4.rate
    }
  };
}
function analyse(i, shot) {
  const info = breakdown(i, shot);
  if (!shot.motion) return info;
  const m = shot.motion;
  info.atRelease = rate(i, shot.sight.y, 0, m.worldSight - m.start);
  const dir = m.delta > 0 ? "右" : "左", amount = Math.abs(m.delta * 10).toFixed(1);
  const turned = Math.cos(m.phase) * Math.cos(m.phase + m.rate * m.seconds) < 0;
  const move2 = amount === "0.0" ? "回到原位" : "向" + dir + "移 " + amount + " 格";
  info.shift = "箭飞 " + m.seconds.toFixed(2) + " 秒 · 靶" + (turned ? "折返后净" : "") + move2;
  const miss = Math.abs(shot.x * 10).toFixed(1);
  info.guide = shot.rings === 10 ? "正中红心" : Math.abs(shot.y) > Math.abs(shot.x) ? shot.age < 0.85 ? "弓没拉满，箭落低了" : "落点偏" + (shot.y > 0 ? "低" : "高") + " " + Math.abs(shot.y * 10).toFixed(1) + " 格" : "落点在靶心" + (shot.x < 0 ? "左" : "右") + "侧 " + miss + " 格";
  return info;
}

// v96/carriage.mjs
var TAU2 = Math.PI * 2;
function stroke(c2, points, color, width) {
  c2.beginPath();
  points.forEach(([x, y], i) => i ? c2.lineTo(x, y) : c2.moveTo(x, y));
  c2.strokeStyle = color;
  c2.lineWidth = width;
  c2.stroke();
}
function track(c2, x, y, r, span) {
  const w = span + 1.63;
  c2.save();
  c2.translate(x, y);
  c2.scale(r, r);
  const g = c2.createLinearGradient(0, 1.85, 0, 2.05);
  for (const [n, col] of [[0, "#251822"], [0.22, "#835435"], [0.44, "#e0ad60"], [0.6, "#603219"], [1, "#201113"]]) g.addColorStop(n, col);
  c2.fillStyle = "#110f19b8";
  c2.fillRect(-w, 1.99, w * 2, 0.09);
  c2.fillStyle = g;
  c2.fillRect(-w, 1.85, 2 * w, 0.18);
  stroke(c2, [[-w, 1.86], [w, 1.86]], "#ffda8b", 0.019);
  for (let i = -5; i <= 5; i++) {
    const center = i * w / 5.4;
    c2.fillStyle = "#3c1d17";
    c2.fillRect(center - 0.04, 1.89, 0.08, 0.13);
    c2.fillStyle = "#f0b65a";
    c2.fillRect(center - 0.019, 1.93, 0.038, 0.044);
  }
  for (const dir of [-1, 1]) {
    c2.save();
    c2.scale(dir, 1);
    c2.fillStyle = g;
    c2.fillRect(w - 0.12, 1.65, 0.15, 0.38);
    c2.fillStyle = "#9b4a21";
    c2.fillRect(w - 0.13, 1.6, 0.17, 0.22);
    c2.fillStyle = "#fac365";
    c2.fillRect(w - 0.145, 1.62, 0.2, 0.058);
    c2.translate(w - 0.045, 1.54);
    c2.rotate(Math.PI / 4);
    c2.fillRect(-0.062, -0.062, 0.124, 0.124);
    c2.restore();
  }
  c2.restore();
}
function wheels(c2, x, y, r, pos) {
  c2.save();
  c2.translate(x, y);
  c2.scale(r, r);
  c2.fillStyle = "#472415";
  c2.fillRect(-1.28, 1.69, 2.56, 0.11);
  c2.fillStyle = "#ffcc72";
  c2.fillRect(-1.28, 1.7, 2.56, 0.022);
  for (const sign of [-1, 1]) {
    c2.save();
    c2.translate(sign * 1.03, 1.785);
    c2.rotate(pos / 0.143);
    c2.beginPath();
    c2.arc(0, 0, 0.143, 0, TAU2);
    c2.fillStyle = "#462a20";
    c2.fill();
    c2.strokeStyle = "#dba35c";
    c2.lineWidth = 0.029;
    c2.stroke();
    for (let k = 0; k < 3; k++) {
      c2.rotate(TAU2 / 6);
      stroke(c2, [[-0.12, 0], [0.12, 0]], "#be8346", 0.021);
    }
    c2.beginPath();
    c2.arc(0, 0, 0.042, 0, TAU2);
    c2.fillStyle = "#ffde8d";
    c2.fill();
    c2.restore();
  }
  c2.restore();
}
function frame(w, h, shot) {
  const m = shot.motion;
  const tall = w <= h;
  const halfW = (tall ? 0.45 : 0.23) * w, halfH = (tall ? 0.185 : 0.36) * h;
  let lo = Math.min(-m.delta, 0), hi = Math.max(-m.delta, 0);
  const turn = Math.ceil((m.phase - Math.PI / 2) / Math.PI) * Math.PI + Math.PI / 2;
  if (turn <= m.phase + m.seconds * m.rate) {
    const edge = m.span * Math.sin(turn) - m.end;
    lo = Math.min(lo, edge);
    hi = Math.max(hi, edge);
  }
  const left = Math.min(lo - 1.46, shot.sight.x - 0.25, shot.x - 0.25);
  const right = Math.max(hi + 1.46, shot.sight.x + 0.25, shot.x + 0.25);
  const r = Math.min(halfW * 2 / (right - left), halfH / Math.max(1.48, Math.abs(shot.y) + 0.22, Math.abs(shot.sight.y) + 0.22));
  return { x: w * (tall ? 0.5 : 0.278) - (left + right) * r / 2, y: h * (tall ? 0.332 : 0.535), r };
}
function replay(m, time) {
  if (time >= m.seconds) return 0;
  return targetX(m, clamp(time, 0, m.seconds)) - m.end;
}
function formerCentre(c2, x, y, r, m, t) {
  const start2 = x - r * m.delta;
  const q = clamp(t / m.seconds);
  if (q <= 0 || Math.abs(x - start2) < r * 0.13) return;
  c2.save();
  c2.globalAlpha = clamp(q * 3);
  const rad = clamp(r * 0.128, 5, 22);
  for (const [color, width] of [["#301810", 3.8], ["#ffe399", 1.9]]) {
    c2.beginPath();
    c2.arc(start2, y, rad, 0, TAU2);
    c2.setLineDash([rad * 0.35, rad * 0.28]);
    c2.strokeStyle = color;
    c2.lineWidth = width;
    c2.stroke();
    c2.setLineDash([]);
  }
  c2.restore();
}

// v96/range.mjs
var blue = ["#88f7ff", "#25bfdc", "#00536f"];
var red2 = ["#ffb268", "#ff612d", "#89260f"];
var teams = [blue, red2];
var pi = Math.PI;
var TAU3 = pi * 2;
var smooth2 = (v) => (v = clamp(v), v * v * (3 - 2 * v));
var mix2 = (a, b, q) => a + (b - a) * q;
function line(c2, path4, tint, width = 1) {
  c2.beginPath();
  path4.forEach(([x, y], j) => j ? c2.lineTo(x, y) : c2.moveTo(x, y));
  c2.strokeStyle = tint;
  c2.lineWidth = width;
  c2.stroke();
}
function disc2(c2, x, y, r, fill, stroke2, w = 1) {
  c2.beginPath();
  c2.arc(x, y, r, 0, TAU3);
  if (fill) {
    c2.fillStyle = fill;
    c2.fill();
  }
  if (stroke2) {
    c2.strokeStyle = stroke2;
    c2.lineWidth = w;
    c2.stroke();
  }
}
function glow(c2, x, y, r, tint) {
  const grad = c2.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, tint);
  grad.addColorStop(1, tint.slice(0, 7) + "00");
  c2.fillStyle = grad;
  c2.fillRect(x - r, y - r, r * 2, r * 2);
}
function gild(c2, x, y, r, idx2) {
  const [low, high] = band(idx2);
  const a = (10 - high) * 0.1 * r, b = (11 - low) * 0.1 * r;
  c2.save();
  c2.translate(x, y);
  disc2(c2, 0, 0, r, "#0d142d69");
  const gilt = c2.createLinearGradient(-b, 0, b, b);
  for (const [u, col] of [[0, "#fffcc0"], [0.35, "#ffb21e"], [0.7, "#fff799"], [1, "#ee8514"]]) gilt.addColorStop(u, col);
  c2.beginPath();
  c2.arc(0, 0, b, 0, TAU3);
  c2.arc(0, 0, a, 0, TAU3, true);
  c2.fillStyle = gilt;
  c2.fill("evenodd");
  for (const d of [a, b]) disc2(c2, 0, 0, d, null, "#5c2706", Math.max(0.9, r * 0.011));
  if (low !== high) disc2(c2, 0, 0, (b + a) / 2, null, "#96580d", Math.max(0.65, r * 8e-3));
  c2.restore();
}
function inspectView(w, h, shot) {
  if (shot?.motion) return frame(w, h, shot);
  const tall = w <= h;
  const extent = shot?.sight ? [shot.sight, shot] : [{ x: 0, y: 0 }];
  const halfW = (tall ? 0.45 : 0.23) * w, halfH = (tall ? 0.185 : 0.36) * h;
  const radius = Math.min(
    halfW / Math.max(1.51, ...extent.map((p) => Math.abs(p.x) + 0.16)),
    halfH / Math.max(1.48, ...extent.map((p) => Math.abs(p.y) + 0.18))
  );
  return { x: w * (tall ? 0.5 : 0.278), y: h * (tall ? 0.332 : 0.535), r: radius };
}
function trace(c2, x, y, r, shot, side, time) {
  if (!shot?.sight) return;
  const a = [x + r * shot.sight.x, y + r * shot.sight.y], b = [x + r * shot.x, y + r * shot.y];
  const dist = Math.hypot(b[0] - a[0], b[1] - a[1]), tint = side ? "#ff763d" : "#20e8ff";
  const halo2 = clamp(r * 0.076, 6.4, 15), d = Math.min(halo2 * 0.6, Math.max(3, dist * 0.31));
  const diamond = Math.min(halo2, Math.max(4.1, dist * 0.405));
  const ink3 = "#07101f";
  c2.save();
  const progress = smooth2(time / (shot.motion?.seconds || 0.36));
  const dy = mix2(a[1], b[1], clamp(progress * 2));
  const dx = mix2(a[0], b[0], shot.fall > 0.02 ? clamp(progress * 2 - 1) : progress);
  if (dist >= halo2 * 0.95) {
    const bend = [a[0], dy];
    line(c2, [a, bend, [dx, dy]], ink3, 4.7);
    c2.setLineDash([3, 3]);
    line(c2, [a, bend], "#fff7da", 1.95);
    c2.setLineDash([]);
    line(c2, [bend, [dx, dy]], tint, 2);
    if (Math.abs(dx - a[0]) > halo2 * 2.45) {
      const sign = Math.sign(dx - a[0]), mid = (dx + a[0]) / 2;
      const chevron = [[mid - sign * 3, dy - 3.5], [mid + sign * 1, dy], [mid - sign * 3, dy + 3.5]];
      line(c2, chevron, ink3, 4.4);
      line(c2, chevron, tint, 2.1);
    }
  }
  const [u, v] = a, k = dist < d + diamond + 2 ? Math.max(halo2, (dist + d + 2) * 1.42) : diamond;
  const outline = [[u, v - k], [u + k, v], [u, v + k], [u - k, v], [u, v - k]];
  line(c2, outline, ink3, 5.2);
  line(c2, outline, "#fff7cd", 2.35);
  if (progress > (shot.motion ? 0.88 : 0.52)) {
    c2.globalAlpha = shot.motion ? smooth2((progress - 0.88) / 0.12) : smooth2((progress - 0.52) / 0.48);
    disc2(c2, b[0], b[1], d + 1.2, "#fff7d9", ink3, 2.55);
    disc2(c2, b[0], b[1], d - 0.52, tint, ink3, 1.05);
  }
  c2.restore();
}
function flight(c2, p, dest, r, idx2, clock2, from, h) {
  const u = clamp((clock2 - p.release) / duration(idx2));
  const [light, base, deep] = teams[p.side];
  const trajectory = (t) => {
    const depth = 1 + 1.72 * t, v = 2.72 * t / depth;
    const { push, fall } = p.shot;
    return [
      mix2(from.x, dest.x - r * push, v) + r * push * t * v,
      mix2(from.y, dest.y - r * fall, v) + r * fall * t * v - 4 * t * (1 - t) * r * (0.5 + 0.16 * idx2) / depth
    ];
  };
  const head = trajectory(u), back = trajectory(Math.max(u - 0.04, 0));
  const angle = Math.atan2(head[1] - back[1], head[0] - back[0]);
  const size = clamp(Math.min(h * 0.115, c2.canvas.clientWidth * 0.157), 31, 145) / (1 + 2.5 * u);
  const k = Math.min(0.38, u);
  c2.save();
  for (let a = 0; a < 3; a++) {
    const col = [light, base, light][a];
    const dir = [0, -1, 1][a];
    for (let j = 0; j < 18; j++) {
      const pt = (t) => {
        const [x, y] = trajectory(u - (1 - t) * k);
        return [x, y + dir * Math.sin(pi * t) * size * 0.154];
      };
      c2.globalAlpha = (0.12 + 0.85 * j / 17) * (a ? 0.77 : 1);
      line(c2, [pt(j / 18), pt((j + 1) / 18)], col, (a ? 1 : 1.8) + j * size * 5e-3);
    }
  }
  c2.globalAlpha = 1;
  glow(c2, ...head, size * 0.57, base + "cc");
  c2.translate(...head);
  c2.rotate(angle);
  c2.lineJoin = "round";
  line(c2, [[-size, 0], [0, 0]], deep, size * 0.094);
  line(c2, [[-size, 0], [0, 0]], "#fff5c7", size * 0.047);
  for (const sign of [-1, 1]) {
    c2.fillStyle = base;
    c2.strokeStyle = light;
    c2.lineWidth = 1;
    c2.beginPath();
    c2.moveTo(-size * 0.7, 0);
    c2.lineTo(-size, sign * size * 0.135);
    c2.lineTo(-size * 0.95, 0);
    c2.fill();
    c2.stroke();
  }
  c2.fillStyle = "#ffffcd";
  c2.beginPath();
  c2.moveTo(size * 0.045, 0);
  c2.lineTo(-size * 0.23, size * 0.079);
  c2.lineTo(-size * 0.19, 0);
  c2.lineTo(-size * 0.23, -size * 0.079);
  c2.closePath();
  c2.fill();
  c2.restore();
}
function halo(c2, from, side, h, clock2) {
  const [light, base] = teams[side];
  const s = clamp(h * 0.042, 13, 39);
  glow(c2, from.x, from.y, s * 1.44, base + "ac");
  for (let j = 0; j < 6; j++) {
    const t = (clock2 * 1.52 + j * 0.173) % 1, dist = (1 - t) * s * 1.14;
    const a = j * 2.4 + clock2 * 2;
    disc2(c2, from.x + Math.cos(a) * dist, from.y + Math.sin(a) * dist, s * 0.051, light);
  }
}
function feather(c2, w, h) {
  const wash = c2.createLinearGradient(0, 0, 0, h);
  for (const [pos, col] of [[0, "#02112891"], [0.24, "#061f3e26"], [0.36, "#08111a00"], [0.665, "#04121b00"], [0.826, "#011522a8"], [0.94, "#031223e0"], [1, "#020e18f4"]]) wash.addColorStop(pos, col);
  c2.fillStyle = wash;
  c2.fillRect(0, 0, w, h);
}
function createRange(canvas, background2, portrait2, stand2, reduced2) {
  let board;
  const c2 = canvas.getContext("2d", { alpha: false });
  let w, h, dpr, small, size, offset, heel, plate, ph, pw, cacheKey = "";
  const cache2 = document.createElement("canvas"), staticC = cache2.getContext("2d", { alpha: false });
  function resize() {
    board ?? (board = makeTarget(stand2));
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    dpr = clamp(window.devicePixelRatio || 1, 1, Math.min(3, Math.max(1, 2600 / Math.max(w, h))));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    c2.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    c2.lineJoin = "round";
    c2.lineCap = "round";
    small = w / h < 0.94;
    plate = small ? portrait2 : background2;
    const ar = plate.naturalWidth / plate.naturalHeight;
    pw = Math.max(w, Math.min(w * 1.17, ar * h));
    ph = Math.max(h, Math.min(h * 1.14, w / ar));
    size = Math.min(h * (small ? 0.302 : 0.409), w * (small ? 0.362 : 0.358));
    offset = Math.min(w * (small ? 0.15 : 0.141), size * 0.73);
    heel = h * (small ? 0.854 : 0.905);
    cache2.width = canvas.width;
    cache2.height = canvas.height;
    cacheKey = "";
    staticC.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    staticC.lineJoin = "round";
    staticC.lineCap = "round";
  }
  function draw({ clock: clock2, players: players2, phase: phase2, idx: idx2, settled: settled2, bot: bot2, wind: wind2, mode: mode2, focus: focus2, shown: shown2, switched: switched2, path: path4 }) {
    const elapsed = clock2 - settled2;
    const checking = phase2 === "judge" || phase2 === "archive";
    const review = checking ? reduced2 || phase2 === "archive" ? 1 : smooth2((elapsed - 0.04) / 0.38) : 0;
    const shot = shown2?.shots[focus2], cam = checking ? inspectView(w, h, shot) : null;
    const t = target(idx2);
    const x = checking ? mix2(w * 0.5, cam.x, review) : w * 0.5, baseY = h * ((small ? 0.462 : 0.437) + t.r * 0.1);
    const rr = Math.min(w * 0.118, h * 0.075) * 30 / t.metres;
    const held = players2.some((p) => p.aim != null && (!bot2 || !p.side));
    const y = checking ? mix2(baseY, cam.y, review) : baseY;
    const r = checking ? mix2(rr, cam.r, review) : rr;
    const zoom = r / rr;
    const moving2 = mode2 === "moving";
    const motion = checking && shot?.motion;
    const since = reduced2 ? 10 : Math.min(clock2 - switched2, phase2 === "archive" ? 10 : elapsed - 0.42);
    const lane = moving2 ? targetX(path4, clock2) : 0;
    const carriage = checking ? mix2(lane, motion ? replay(motion, since) : 0, review) : lane;
    const key = [idx2, review, mode2, r, x].join(":");
    const stable = review === 0 || review === 1;
    if (stable && key === cacheKey) {
      c2.drawImage(cache2, 0, 0, w, h);
    } else {
      drawField(stable ? staticC : c2);
      if (stable) {
        cacheKey = key;
        c2.drawImage(cache2, 0, 0, w, h);
      }
    }
    function drawField(c3) {
      c3.save();
      c3.translate(x, y);
      c3.scale(zoom, zoom);
      c3.drawImage(plate, -pw / 2, -ph * 0.5 + h * 0.5 - baseY, pw, ph);
      c3.restore();
      if (review > 0.01) {
        c3.fillStyle = "rgba(2,14,25," + review * 0.51 + ")";
        c3.fillRect(0, 0, w, h);
      }
      if (moving2) {
        if (!review) track(c3, x, y, r, path4.span);
      } else place(c3, board, x, y, r, review);
      if (mode2 === "band") gild(c3, x, y, r, idx2);
    }
    if (review < 0.92) {
      c2.save();
      c2.globalAlpha = 1 - smooth2(review / 0.92);
      const mast = Math.min(w * 0.091, Math.max(rr * 0.97, Math.min(w * 0.086, h * 0.07)));
      const spread = moving2 ? Math.min(w * 0.426, rr * (path4.span + 1.94) + 0.38 * mast) : Math.min(w * 0.325, rr * 1.59 + mast * 1.52);
      for (const dir of [-1, 1]) {
        const flag = moving2 ? Math.min(mast, w * 0.072) : mast;
        pennant(c2, x + dir * spread * zoom, y + (moving2 ? 1.56 : 1.845) * r, flag * zoom, wind2, reduced2 ? 0 : clock2, dir === 1);
      }
      c2.restore();
    }
    if (moving2) {
      const cx2 = x + carriage * r;
      place(c2, board, cx2, y, r, review);
      if (review < 0.96) wheels(c2, cx2, y, r, carriage);
    }
    if (!reduced2 && review < 0.1) {
      for (let j = 0; j < 36; j++) {
        const u = (j * 0.737 + clock2 * 0.018) % 1, v = (j * 0.3337 + clock2 * 0.025) % 1;
        const dx = ((j * 0.663 + clock2 * 0.027 * Math.sign(wind2)) % 1 + 1) % 1 * w;
        c2.globalAlpha = 0.55 * Math.sin(v * pi);
        disc2(c2, dx, h * (0.87 - v * 0.58), 0.6 + u * 0.97, j % 2 ? "#ffe693" : "#ffba4c");
      }
      c2.globalAlpha = 1;
    }
    const origins = [];
    for (const p of players2) {
      if (review > 0.95) continue;
      c2.save();
      const dir = p.side ? 1 : -1;
      const pos = x + dir * (x - offset) * (1 + review * 1.28);
      const aim = p.aim ?? p.shot?.sight;
      const tx = x + r * (p.shot?.motion?.worldSight ?? aim?.x ?? 0), ty = y + r * (aim?.y || 0);
      origins[p.side] = drawRear(c2, p, { x: pos, y: heel + h * 0.226 * review, size: size * (1 + 0.25 * review), tx, ty, clock: clock2, reduced: reduced2 });
      c2.restore();
    }
    for (const p of players2) {
      const from = origins[p.side];
      if (!from) continue;
      if (!reduced2 && p.aim != null) halo(c2, from, p.side, size, clock2);
      if (p.shot?.aim != null && !p.arrived) {
        if (!p.launchAt) p.launchAt = { x: from.x / w, y: from.y / h };
        flight(c2, p, { x: x + r * p.shot.x, y: y + r * p.shot.y }, r, idx2, clock2, { x: p.launchAt.x * w, y: p.launchAt.y * h }, h);
      }
    }
    if (held) for (const p of players2) {
      if (!p.aim || bot2 && p.side) continue;
      sight(c2, x + r * p.aim.x, y + r * p.aim.y, r, p.side);
    }
    feather(c2, w, h);
    if (checking && review === 1) {
      if (motion) formerCentre(c2, x, y, r, motion, since);
      trace(c2, x, y, r, shot, focus2, since);
    }
  }
  return { draw, resize };
}

// camp-loot.mjs
var groups = [["伙房旧物", "封签酒坛,竹饭牌,木汤匙,小盐罐,红绳葫芦,灶火石,麦穗结,小蒸笼"], ["校场拾遗", "旧箭镞,断羽箭,护弓绳,鹿皮指套,磨弦蜡,靶心木片,铜护指,试弓竹尺"], ["营门信物", "哨长铜铃,旧门牌,灯穗结,巡夜木筹,半枚铜钱,旗角布片,传令竹筒,绳轮铁环"], ["马背行囊", "小马蹄铁,鬃毛绳结,皮革水囊,马鞍铜扣,草料香包,磨旧缰绳,银色铃铛,行军地图"], ["山野纪念", "秋叶书签,河滩白石,松果,雪纹石,山雀羽毛,月牙木雕,野花压片,风干松脂"], ["将军藏匣", "飞鸿绣片,银甲小扣,教头手札,封帅印拓,旧弓铭牌,胜场红绸,同袍木像,归营信笺"]];
var TRINKETS = groups.flatMap(([group, names2], g) => names2.split(",").map((name, i) => ({ id: `relic-${g}-${i}`, name, group, rarity: i === 7 ? "珍藏" : i >= 5 ? "稀有" : "常见", story: `${group}里留下的${name}。${["伙头兵说，吃饱才有力气把弓拉稳。", "教头没有丢掉它：每一道磨痕，都是练过的证据。", "哨长把它交给你，算是一起守过营门的记号。", "马倌笑着说，跑远了也别忘了回来。", "行军路上偶然拾得，收起来就成了一段记忆。", "没有金银贵重，却有人认真为你留下。"][g]}` })));
var notes = ["坛口还封着。伙头兵坚持说，等你封帅那天才许开。", "饭牌背面多刻了一横，据说能多领半个馒头。", "柄上有两道牙印。伙头兵拒绝解释。", "盖子总是拧不紧，好在里面装的是盐。", "摇一摇有声音。马倌说不是酒，是他的秘密。", "看着不起眼，雨夜全营都来借它。", "第一年丰收时编的结，绳子比麦穗还新。", "小得只蒸得下一只包子，正好藏私房点心。", "箭尖磨钝了，教头却说这支最值得留。", "只剩半片尾羽，仍倔强地指着远方。", "旧弓上的结，解开后就再也系不出原样。", "比拇指大一圈。前主人说，长大些就合适了。", "闻起来像蜂蜜，千万别拿给伙头兵。", "红漆正中间留着箭孔，算是一份无声的夸奖。", "内侧刻着三道线：稳、准、再稳一点。", "长度不算准，教头用它量的是你有没有偷懒。", "铃声很轻，哨长说足够叫醒一个想家的人。", "门牌换过三次，这块被留下垫过茶杯。", "从旧灯上解下，晒过一天的太阳。", "有一根特别短，因为守夜的人把它当筷子用了。", "另一半在谁手里？营里至少有三种说法。", "边角烧焦了一点，金线却还在发亮。", "信早送到了，竹筒还留着奔跑的声音。", "转起来吱呀响，听久了像有人在哼歌。", "比你的掌心小，是小马第一次换下来的。", "打结的人手很笨，马却一直耐心等着。", "只准装水。至少马倌交给你时是这么说的。", "擦亮之后，居然能照见一只眼睛。", "马闻见就凑过来，你还没想好算不算宝物。", "磨旧的地方恰好贴合手掌。", "铃舌不见了，安静得很有将军气派。", "地图上有个饭碗标记，那是伙头兵添的。", "夹进书里后，整页都像秋天。", "摸起来温凉，适合握在手里等风停。", "鳞片里藏着一颗很努力也没掉出来的松子。", "纹路像雪花，却怎么捂都不会化。", "羽毛很轻，留下它的人说可以当书签。", "教头刻到一半觉得不像月亮，于是送给了你。", "颜色淡了，采花那天的好天气还记得。", "透着光看，里面像藏着一小片夕阳。", "针脚歪了一处。绣的人说那是飞鸿转弯。", "铠甲修补过，这枚扣子终于能歇一歇。", "第一行只有两个字：别急。后面全是画歪的靶。", "印泥还很鲜红，摸的时候要小心。", "名字留白，等你亲手写上去。", "系在弓上会飘，教头说练习时先解下来。", "木像眉毛画得太粗，大家却都说像你。", "信封里没写大道理，只有一句：记得回来吃饭。"];
TRINKETS.forEach((item, i) => item.story = notes[i]);
var borderNames = ["运粮铜符", "巡边卷图", "传令皮囊", "粮车木模", "霜纹箭镞", "守关绣章", "边关赏功章", "封口家书"];
var borderStories = ["铜符碰在车辕上叮当响，是粮车归营的声音。", "每折一道，都记着巡过的一段路。", "皮面磨白了，送过的消息却从未耽搁。", "老周刻的，车上永远有吃不完的粮。", "在风口捡回，箭尖还带着晨霜。", "针脚整齐，阿雀说她拆了三回才满意。", "不必戴给别人看，你自己知道这一程的分量。", "信里只问饭够不够吃，并没有问你立了多少功。"];
borderNames.forEach((name, i) => TRINKETS.push({ id: "relic-6-" + i, name, group: "边关行记", rarity: i === 7 ? "珍藏" : i >= 5 ? "稀有" : "常见", story: borderStories[i], art: "art/relics-border-v6.webp", rect: [i % 4 * 384, Math.floor(i / 4) * 512, 384, 512] }));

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
var catalog = new Map([...GOODS, ...extra].map((g) => [g.id, g]));
var GOODS2 = ["steady", "swift", "wind", "broad", "guard", "scale", "saddle", "cloud", "mail", "plate", "helm", "plume"].map((id) => catalog.get(id));
var SLOT_NAMES2 = { ...SLOT_NAMES, armor: "铠甲", helmet: "头盔" };
var PRESETS2 = [
  ...PRESETS,
  { id: "counter", name: "防反", note: "延长格挡，抵挡反弹伤害。", items: ["steady", "broad", "scale", "cloud", "mail", "helm"], arrow: "heavy" },
  { id: "blast", name: "防爆", note: "防备爆炸，留出格挡时间。", items: ["swift", "wind", "guard", "saddle", "plate", "plume"], arrow: "light" }
];

// v8/tack.mjs
var tau = Math.PI * 2;

// v8/figure.mjs
function sheetFor(s) {
  const key = ["recruit", "general", "silver", "ranger", "winter"][s.tier];
  const version = s.character === "male" || s.tier >= 3 ? 5 : s.tier === 1 ? 2 : 1;
  return "art/" + key + "-" + s.character + "-v" + version + ".webp";
}
async function dress(s, imageFor2) {
  const [sheet, campaign, regalia, archery] = await Promise.all([
    imageFor2(sheetFor(s)),
    imageFor2("assets/armour-campaign-v1.webp"),
    imageFor2("assets/armour-regalia-v1.webp"),
    imageFor2("assets/bow-hands-v1.webp")
  ]);
  Object.assign(s, { sheet, campaign, regalia, archery });
  return s;
}

// v8/suits.mjs
var samples = {
  plate: { armor: "plate", helmet: "plume", guard: "scale", mount: "saddle", bow: "swift", arrow: "broad" },
  mail: { armor: "mail", helmet: "helm", guard: "guard", mount: "cloud", bow: "steady", arrow: "wind" }
};

// v96/twin.mjs
var $ = (k) => document.getElementById(k);
var stage = $("duo");
var c = $("duelField");
var sound = window.chime;
var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
var background = new Image();
var portrait = new Image();
var stand = new Image();
background.src = "assets/range-960.webp";
portrait.src = "assets/mobile-960.webp";
stand.src = "assets/stand-960.webp";
var art = createRange(c, background, portrait, stand, reduced);
var buttons = [$("pad0"), $("pad1")];
var path3 = rail(0);
var mode = "moving";
var focus = 0;
var shown = null;
var switched = 0;
var glyphs = "一二三四五";
var set = (n, t) => {
  if (n.textContent !== String(t)) n.textContent = t;
};
var playing = false;
var boot = false;
var muted = false;
try {
  muted = JSON.parse(localStorage.getItem("kg9-moon-v1"))?.audio?.[0] === false;
} catch {
}
function wake() {
  if (!playing) {
    sound.mix(!muted, false, false);
    playing = true;
  }
}
function fx(k, n = 1) {
  if (playing && !muted) sound.play(k, n);
}
var cache = /* @__PURE__ */ new Map();
function imageFor(url) {
  if (!cache.has(url)) {
    const im = new Image();
    im.src = url;
    cache.set(url, im.decode().then(() => im));
  }
  return cache.get(url);
}
var players = ["mail", "plate"].map((kit, i) => ({
  round: { ...createRound(0), chapter: 11, weather: "night", form: "twin", character: i ? "male" : "female", tier: i ? 3 : 1, gear: { ...samples[kit] } },
  side: i,
  aim: null,
  chargeAge: 0,
  ghost: null,
  held: 0,
  after: null,
  shotAim: 0,
  cancel: false
}));
var clock = 0;
var prev = 0;
var spent = 0;
var idx = 0;
var bot = false;
var log = [];
var phase = "ready";
var pause = false;
var settled = 0;
var delay = 0;
var field = conditions(0);
var wind = windAt(field, 0);
var opponent;
var moving = () => mode === "moving";
var aimAt = (...args) => (moving() ? freeAim : bearing)(...args);
var keys = /* @__PURE__ */ new Set();
var layoutNow = () => art.resize();
var resting = () => bot ? "按住左侧拉弓 · 拖动调弓" : matchMedia("(pointer:coarse)").matches ? "各按一侧拉弓 · 拖动调弓" : "青羽按 A · 赤枭按 L";
var aid = () => players.some((p) => typeof p.pid === "number") ? "拖动调弓 · 松手出箭" : bot ? "按住 A · 用 S、D 左右调弓" : "青羽用 S、D · 赤枭用 J、K 左右调弓";
var change = (v) => {
  if (v !== "round") stage.removeAttribute("data-aim");
  phase = stage.dataset.phase = v;
  $("startModes").hidden = $("intro").hidden = v !== "ready";
  const inspecting = v === "judge" || v === "archive";
  $("pads").hidden = v !== "round";
  $("recap").hidden = !inspecting;
  $("twActions").hidden = inspecting;
  $("history9").hidden = v !== "end";
  set($("title9"), inspecting ? "第" + glyphs[shown.i] + "回 · " + phases[shown.i] + " 验靶" : v === "ready" ? "双弓争灯" : modes2[mode].name);
  $("again9").hidden = v !== "end";
  set($("twinMenu"), v === "round" ? "暂停" : v === "archive" ? "回战果" : "规则");
};
var status = (text, tip = "") => {
  const n = $("roundPhrase");
  n.textContent = text;
  if (tip) {
    const small = document.createElement("small");
    small.textContent = tip;
    n.append(small);
  }
};
function initRound(keepWeather = false) {
  spent = 0;
  settled = 0;
  delay = mode === "speed" ? 0.065 + Math.random() * 0.29 : 0.55 + Math.random() * 0.97;
  keys.clear();
  if (!keepWeather) {
    field = conditions(idx);
    path3 = rail(idx);
  }
  wind = windAt(field, 0);
  opponent = null;
  for (const p of players) {
    const i = p.side;
    Object.assign(p, { aim: null, dx: 0, dy: 0, launchAt: null, shotAim: 0, pid: null, age: 0, chargeAge: 0, release: -10, after: null, shot: null, arrived: false });
    p.round.projectile = null;
    const n = buttons[i];
    n.disabled = bot && i === 1;
    set(n, bot && i ? "副将就位" : names[i] + "拉弓");
    set($("state" + i), phase === "ready" ? i ? "镇岳铠" : "玄鳞甲" : i && bot ? "副将" : "就位");
  }
  marks();
  status("");
  if (phase === "round") {
    message();
    set($("message9"), resting());
  }
}
function marks() {
  const b = $("rounds");
  b.replaceChildren();
  for (let j = 0; j < 5; j++) {
    const item = document.createElement("i");
    item.className = log[j]?.win || (idx === j && phase !== "ready" ? "current" : "");
    b.append(item);
  }
  sum2(log).forEach((v, i) => set($("sum" + i), v));
}
function choose(id) {
  mode = id;
  stage.dataset.mode = id;
  for (const el of document.querySelectorAll("#formats button")) el.setAttribute("aria-pressed", el.dataset.mode === mode);
  set($("brief9"), modes2[id].intro);
  set($("message9"), moving() ? "看风旗，瞄在靶子前面 · 拖动调弓" : "看旗辨风 · 按住拉弓，松手出箭");
  set($("ruleTitle"), modes2[id].name);
  set($("rules9"), "五回从三十米射到五十米，每回十秒，每人一箭。红心十环，压线计内环。" + modes2[id].rules + "五回后灯多者胜。");
}
function lobby() {
  choose(mode);
  stage.removeAttribute("data-bot");
  bot = false;
  idx = 0;
  log = [];
  change("ready");
  initRound();
}
function start(single) {
  const preview = phase === "ready";
  wake();
  bot = single;
  idx = 0;
  log = [];
  stage.toggleAttribute("data-bot", bot);
  change("round");
  initRound(preview);
  fx("steel");
}
function message() {
  const remaining = Math.max(0, Math.ceil(clockLimit - spent));
  const time = mode === "speed" ? "已用 " + Math.min(spent, clockLimit).toFixed(1) : remaining;
  const txt = "第" + glyphs[idx] + "回 · " + phases[idx] + "　" + time + " 秒";
  const drift2 = wind < 0 ? "风向左" : "风向右";
  const level2 = Math.abs(wind) < 2 ? "微风" : Math.abs(wind) < 3.5 ? "和风" : "劲风";
  const tip = drift2 + " · " + level2 + (mode === "band" ? "　射" + goal(idx) : mode === "speed" ? "　抢七环" : moving() ? "　箭飞 " + duration(idx).toFixed(2) + " 秒" : "");
  if ($("roundPhrase").dataset.tm !== txt + tip || !$("roundPhrase").children.length) {
    $("roundPhrase").dataset.tm = txt + tip;
    status(txt, tip);
  }
}
function hold(p, id, y = 0, x = 0) {
  if (!boot || pause || phase !== "round" || p.pid !== null || p.shot) return;
  wake();
  p.pid = id;
  p.dx = 0;
  p.dy = 0;
  p.aim = aimAt(field, 0);
  p.origin = y;
  p.originX = x;
  p.begin = clock;
  p.chargeAge = 0;
  p.age = 0;
  fx("draw");
  fx(p.side ? "rockDraw" : "tideDraw", 0.45);
}
function abort(p) {
  if (p.pid === null) return;
  p.aim = null;
  p.pid = null;
  set(buttons[p.side], p.side && bot ? "副将就位" : names[p.side] + "拉弓");
  set($("state" + p.side), "就位");
}
function launch(p) {
  if (phase !== "round" || pause || p.pid === null || p.shot) return;
  const i = p.side;
  const arrow = moving() ? depart(idx, p.aim, p.chargeAge, wind, path3, clock) : release(idx, p.aim, p.chargeAge, wind);
  p.shot = { ...arrow, ms: Math.round(spent * 1e3) };
  p.shotAim = p.aim.y;
  p.held = p.chargeAge;
  p.release = clock;
  p.round.projectile = { u: 0, wind, aim: p.aim };
  p.aim = null;
  p.pid = null;
  fx("shot");
  fx(i ? "rockShot" : "tideShot", 0.65);
  const n = buttons[i];
  n.disabled = true;
  set(n, "出箭");
  set($("state" + i), "箭已离弦");
}
function arrowStep(p) {
  const i = p.side, pr = p.round.projectile;
  const u = (clock - p.release) / duration(idx);
  pr.u = Math.min(1, u);
  if (u < 1) return;
  if (moving()) p.shot = impact(idx, p.shot, path3);
  p.round.projectile = null;
  p.arrived = true;
  p.landed = clock;
  const shot = p.shot;
  set($("state" + i), "已射");
  set(buttons[i], "已射");
  if (shot.rings) {
    fx("hit", shot.rings > 7 ? 2 : 1);
  } else fx("miss");
}
function actor(p, dt) {
  const i = p.side, auto = bot && i;
  if (p.shot) {
    if (p.round.projectile) arrowStep(p);
    return;
  }
  if (spent >= clockLimit) {
    abort(p);
    p.shot = { rings: 0, tip: "未出箭" };
    p.arrived = true;
    buttons[i].disabled = true;
    set(buttons[i], "收弓");
    set($("state" + i), "未出箭");
    return;
  }
  if (auto && spent > delay && p.pid === null) {
    opponent = moving() ? movingOpponent(field, wind, path3, clock) : opponentPlan(field, wind, mode);
    hold(p, "bot");
  }
  if (p.pid === null) return;
  p.age = p.chargeAge = clock - p.begin;
  if (auto) {
    p.dx = opponent.trim * clamp(p.age / 0.76);
  } else if (typeof p.pid === "string") {
    const direction = Number(keys.has(i ? "KeyK" : "KeyD")) - Number(keys.has(i ? "KeyJ" : "KeyS"));
    const limit = moving() ? sightLimit : 1.14;
    p.dx = clamp(p.dx + dt * direction * (moving() ? 2.36 : 0.82), -limit, limit);
  }
  p.aim = aimAt(field, p.age, p.dx, p.dy);
  const state = p.age < 0.85 ? "引弓" : p.age < 2.8 ? "持弓" : "手颤";
  set(buttons[i], auto ? "副将持弓" : names[i] + "持弓");
  set($("state" + i), state);
  if (auto && p.age >= opponent.age) launch(p);
}
function element(tag, txt, cls) {
  const n = document.createElement(tag);
  if (txt) n.textContent = txt;
  if (cls) n.className = cls;
  return n;
}
function selectShot(side) {
  focus = side;
  switched = clock;
  const shot = shown.shots[side], detail = $("detail9"), info = analyse(shown.i, shot);
  $("repeat9").hidden = !shot.motion;
  $("recap").dataset.side = side;
  for (let j = 0; j < 2; j++) $("review" + j).setAttribute("aria-pressed", String(j === side));
  detail.replaceChildren();
  if (!info) {
    detail.append(element("p", "未出箭 · 本回超时", "why"), element("p", "没有瞄点或落点记录"));
    return;
  }
  const stats = element("div", "", "ringSteps");
  for (const [label, rings, cls] of [["松手瞄点", info.atRelease.rings, "loosed"], ["无风落点", info.still.rings, "still"], ["实际落点", shot.rings, "landed"]]) {
    const stat = element("div", "", cls);
    stat.append(element("small", label), element("b", ringName(rings)));
    stats.append(stat);
  }
  if (shot.motion) {
    detail.append(
      stats,
      element("p", info.shift, "shift9"),
      element("p", info.wind + "　" + info.drop, "offsets"),
      element("p", info.guide, "why")
    );
    return;
  }
  detail.append(
    stats,
    element("p", info.wind + "　" + info.drop, "offsets"),
    element("small", "一格为一环宽 · 无风落点已计下坠", "scale9"),
    element("p", info.hint, "why")
  );
}
function inspect(i, archive = false, side = 0) {
  shown = log[i];
  settled = clock;
  change(archive ? "archive" : "judge");
  $("prior9").hidden = !archive;
  $("prior9").disabled = i === 0;
  set($("next9"), i === 4 ? archive ? "回到战果" : "查看战果" : "下一回 ›");
  set($("result9"), (mode === "band" ? "金环 · " + goal(i) + "　" : mode === "speed" ? "抢七环　" : "") + shown.banner);
  for (let j = 0; j < 2; j++) {
    const shot = shown.shots[j], n = $("review" + j);
    const timer = mode === "speed" && shot.sight ? (shot.ms / 1e3).toFixed(3) + " 秒　" : "";
    n.replaceChildren(element("span", names[j] + "　" + mark(shot)), element("small", timer + "+" + shown.pts[j] + " 灯"));
  }
  selectShot(side);
  status("");
}
function judge() {
  const record = result2(mode, idx, players.map((p) => p.shot));
  log.push(record);
  for (const p of players) set($("state" + p.side), mark(p.shot));
  marks();
  inspect(idx);
  if (record.win !== "empty") fx("clear");
}
function advance() {
  if (pause) return;
  if (phase === "archive") {
    if (shown.i === 4) end(true);
    else inspect(shown.i + 1, true, focus);
  } else if (phase === "judge") {
    if (idx === 4) end();
    else {
      idx++;
      change("round");
      initRound();
    }
  }
}
function end(again = false) {
  change("end");
  const [a, b] = sum2(log);
  const delta = a - b;
  status(delta === 0 ? "平分秋色" : names[delta > 0 ? 0 : 1] + "获胜", a + " 灯　对　" + b + " 灯");
  set($("message9"), "各回环数　" + log.map((row) => row.a + "比" + row.b).join("　"));
  players.forEach((p, i) => set($("state" + i), log.reduce((n, r) => n + r.shots[i].rings, 0) + " 环"));
  if (!again) fx("win");
}
function loop(now) {
  const dt = Math.min(0.05, (now - prev) / 1e3);
  prev = now;
  if (!pause && !document.hidden) {
    clock += dt;
    if (phase === "round") {
      spent += dt;
      wind = windAt(field, spent);
      message();
      for (const p of players) actor(p, dt);
      if (players.every((p) => p.arrived)) judge();
      else {
        const aiming = players.some((p) => p.aim != null && (!bot || !p.side));
        stage.toggleAttribute("data-aim", aiming);
        set($("message9"), aiming ? aid() : players.every((p) => p.shot) ? "" : bot && players[0].shot ? "等待副将出箭" : resting());
      }
    }
    for (const p of players) p.after = clock - p.release < 0.74 ? clock - p.release : null;
    art.draw({ clock, players, phase, idx: phase === "archive" ? shown.i : idx, settled, bot, wind, mode, focus, shown, switched, path: path3 });
  }
  requestAnimationFrame(loop);
}
function paused(v) {
  pause = v;
  $("cover9").hidden = !v;
  prev = performance.now();
  if (v) {
    keys.clear();
    players.forEach(abort);
    sound.enable(false);
    playing = false;
  } else wake();
}
function home() {
  location.hash = "home";
}
buttons.forEach((btn, i) => {
  const p = players[i];
  btn.onpointerdown = (e) => {
    if (e.button !== 0 || i && bot || p.pid !== null) return;
    e.preventDefault();
    btn.setPointerCapture(e.pointerId);
    hold(p, e.pointerId, e.clientY, e.clientX);
  };
  btn.onpointermove = (e) => {
    if (p.pid !== e.pointerId) return;
    const move2 = (moving() ? steer : trim)(e.clientX - p.originX, e.clientY - p.origin, c.clientWidth, c.clientHeight);
    p.dx = move2.x;
    p.dy = move2.y;
    p.aim = aimAt(field, p.chargeAge, p.dx, p.dy);
  };
  btn.onpointerup = (e) => {
    if (p.pid === e.pointerId) launch(p);
  };
  btn.onlostpointercapture = btn.onpointercancel = (e) => {
    if (p.pid === e.pointerId) abort(p);
  };
  btn.oncontextmenu = (e) => e.preventDefault();
});
var playerKey = (e) => e.code === "KeyA" ? players[0] : e.code === "KeyL" && !bot ? players[1] : null;
window.addEventListener("keydown", (e) => {
  if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
  if (!pause && phase === "round" && ["KeyS", "KeyD", "KeyJ", "KeyK"].includes(e.code)) {
    e.preventDefault();
    keys.add(e.code);
    return;
  }
  if (e.code === "Escape") {
    paused(!pause);
    return;
  }
  if ((e.code === "Enter" || e.code === "Space") && !pause && ["judge", "archive"].includes(phase) && !e.target.closest?.("button")) {
    e.preventDefault();
    advance();
    return;
  }
  const p = playerKey(e);
  if (p) {
    e.preventDefault();
    hold(p, e.code);
  }
});
window.addEventListener("keyup", (e) => {
  keys.delete(e.code);
  const p = playerKey(e);
  if (p?.pid === e.code) launch(p);
});
window.addEventListener("resize", () => {
  if (boot) {
    keys.clear();
    players.forEach(abort);
    layoutNow();
  }
});
function interrupt() {
  if (phase === "round") paused(true);
}
window.addEventListener("blur", interrupt);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) interrupt();
});
$("exitDuo").onclick = $("home9").onclick = home;
$("twinMenu").onclick = () => phase === "archive" ? end(true) : paused(true);
for (const b of document.querySelectorAll("#formats button")) b.onclick = () => choose(b.dataset.mode);
$("repeat9").onclick = () => {
  if (!pause) switched = clock;
};
$("review0").onclick = () => selectShot(0);
$("review1").onclick = () => selectShot(1);
$("next9").onclick = advance;
$("prior9").onclick = () => {
  if (phase === "archive" && shown.i > 0) inspect(shown.i - 1, true, focus);
};
$("history9").onclick = () => {
  if (phase === "end") inspect(0, true);
};
$("resume9").onclick = () => paused(false);
$("robot").onclick = () => start(true);
$("together").onclick = () => start(false);
$("print9").onclick = () => {
  if (phase !== "end") return;
  const make = (side) => log.map(({ shots, pts, i }) => {
    const shot = shots[side];
    return { pts: pts[side], title: mark(shot), seconds: shot.sight ? shot.ms / 1e3 : null, goal: goal(i), shot };
  });
  const result3 = makeCard({ city: background, seed: new Date(Date.now() + 288e5).toISOString().slice(0, 10), other: make(0), rows: make(1), bot, mode });
  const a = document.createElement("a");
  a.href = result3.toDataURL("image/png");
  a.download = "开弓·" + modes2[mode].name + ".png";
  a.click();
};
$("reset9").onclick = lobby;
$("redo9").onclick = () => start(bot);
async function init() {
  await Promise.all([document.fonts.load("28px KG", "双弓争灯"), background.decode(), portrait.decode(), stand.decode(), ...players.map((p) => dress(p.round, imageFor))]);
  layoutNow();
  lobby();
  boot = true;
  $("loading9").hidden = true;
  prev = performance.now();
  requestAnimationFrame(loop);
}
init().catch((e) => {
  set($("loading9"), "灯会加载失败，请重新打开");
  console.error(e);
});
