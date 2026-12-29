// wx-compat.mjs
var info = wx.getSystemInfoSync();
var devicePixelRatio = Math.min(2, info.pixelRatio || 1);
var Path2D = class {
  constructor(d = "") {
    this.ops = [];
    const a = d.match(/[a-zA-Z]|-?(?:\d*\.)?\d+(?:e[+-]?\d+)?/g) || [];
    let cmd, x = 0, y = 0, sx = 0, sy = 0;
    while (a.length) {
      if (/^[a-z]$/i.test(a[0])) cmd = a.shift();
      const k = cmd.toUpperCase(), rel = k !== cmd, n = { M: 2, L: 2, Q: 4, C: 6, H: 1, V: 1, A: 7, T: 2, Z: 0 }[k];
      if (n === void 0 || a.length < n) throw Error("Path " + cmd);
      let v = a.splice(0, n).map((s2, i) => Number(s2) + (rel ? i % 2 || k === "V" ? y : x : 0));
      if (k === "Z") {
        this.ops.push(["closePath"]);
        x = sx;
        y = sy;
        cmd = "";
        continue;
      }
      if (k === "A") {
        const [r, ry, rot, big, cw, u, w] = v, dx2 = (u - x) / 2, dy = (w - y) / 2;
        const scale = Math.sqrt(Math.max(0, r * r / (dx2 * dx2 + dy * dy) - 1)) * (big === cw ? -1 : 1);
        const cx2 = x + dx2 - dy * scale, cy2 = y + dy + dx2 * scale;
        this.ops.push(["arc", cx2, cy2, r, Math.atan2(y - cy2, x - cx2), Math.atan2(w - cy2, u - cx2), !cw]);
        x = u;
        y = w;
        continue;
      }
      if (k === "T") {
        const last2 = this.ops[this.ops.length - 1];
        this.ops.push(["quadraticCurveTo", 2 * x - last2[1], 2 * y - last2[2], ...v]);
        [x, y] = v;
        continue;
      }
      if (k === "H") v.push(y);
      if (k === "V") v.unshift(x);
      x = v[n > 2 ? n - 2 : 0];
      y = v[n > 2 ? n - 1 : 1];
      this.ops.push([{ M: "moveTo", C: "bezierCurveTo", Q: "quadraticCurveTo" }[k] || "lineTo", ...v]);
      if (k === "M") {
        sx = x;
        sy = y;
        cmd = rel ? "l" : "L";
      }
    }
  }
  ellipse(...args) {
    this.ops.push(["ellipse", ...args]);
  }
};
var seen = /* @__PURE__ */ new WeakSet();
function prepare(a) {
  const c2 = a.getContext("2d");
  if (seen.has(c2)) return a;
  seen.add(c2);
  if (!c2.setLineDash) c2.setLineDash = () => {
  };
  if (!c2.ellipse) c2.ellipse = function(x, y, w, h, r, s2, e, rev) {
    this.save();
    this.translate(x, y);
    this.rotate(r);
    this.scale(w, h);
    this.arc(0, 0, 1, s2, e, rev);
    this.restore();
  };
  for (const op of ["fill", "stroke", "clip"]) {
    const fn = c2[op].bind(c2);
    c2[op] = function(path5, ...rest2) {
      if (path5 instanceof Path2D) {
        c2.beginPath();
        for (const [key4, ...args] of path5.ops) c2[key4](...args);
        return fn(...rest2);
      }
      return path5 === void 0 ? fn() : fn(path5, ...rest2);
    };
  }
  return a;
}
var document = { createElement: () => prepare(wx.createCanvas()), getElementById: () => ({ getBoundingClientRect: () => ({ top: Math.min(info.windowHeight * 0.74, (info.safeArea?.bottom || info.windowHeight) - 198) }) }) };
var OffscreenCanvas = class {
  constructor(w, h) {
    const a = document.createElement();
    a.width = w;
    a.height = h;
    return a;
  }
};
var wxWidth = info.windowWidth;
var wxHeight = info.windowHeight;
var face = "sans-serif";
function setGameFont(f) {
  face = f || "sans-serif";
}
function gameFont() {
  return face;
}

// wx-map.json
var wx_map_default = {
  "assets/river-night.webp": "p1/i0.jpg",
  "assets/frontier-sun.webp": "p1/i1.jpg",
  "assets/training-diptych.webp": "p1/i2.jpg",
  "assets/drill-diptych.webp": "p1/i3.jpg",
  "assets/pass-diptych.webp": "p1/i4.jpg",
  "assets/frontier.webp": "p1/i5.jpg",
  "assets/armour-campaign-v1.webp": "p1/i6.png",
  "assets/armour-regalia-v1.webp": "p2/i7.png",
  "assets/bow-hands-v1.webp": "p2/i8.png",
  "art/recruit-female-v1.webp": "p2/i9.png",
  "art/general-female-v2.webp": "p2/i10.png",
  "art/silver-female-v1.webp": "p2/i11.png",
  "art/ranger-female-v5.webp": "p2/i12.png",
  "art/winter-female-v5.webp": "p2/i13.png",
  "art/recruit-male-v5.webp": "p2/i14.png",
  "art/general-male-v5.webp": "p3/i15.png",
  "art/silver-male-v5.webp": "p3/i16.png",
  "art/ranger-male-v5.webp": "p3/i17.png",
  "art/winter-male-v5.webp": "p3/i18.png",
  "art/camp-winter-v4.webp": "p3/i19.jpg",
  "art/camp-outpost-v4.webp": "p3/i20.jpg",
  "art/camp-fort-v4.webp": "p3/i21.jpg",
  "art/camp-ceremony-v4.webp": "p3/i22.jpg",
  "bgm.mp3": "p3/i23.mp3",
  "clear.mp3": "p3/i24.mp3",
  "draw.mp3": "p3/i25.mp3",
  "hit.mp3": "p3/i26.mp3",
  "horse-path-loop.mp3": "p4/i27.mp3",
  "lantern.mp3": "p4/i28.mp3",
  "miss.mp3": "p4/i29.mp3",
  "over.mp3": "p4/i30.mp3",
  "pot-break.mp3": "p4/i31.mp3",
  "release.mp3": "p4/i32.mp3",
  "rope.mp3": "p4/i33.mp3",
  "shield.mp3": "p4/i34.mp3",
  font: "p4/i35.ttf",
  "assets/range-960.webp": "p4/range-960.jpg",
  "assets/mobile-960.webp": "p4/mobile-960.jpg",
  "assets/stand-960.webp": "p4/stand-960.png",
  "assets/land.webp": "p4/land.jpg"
};

// ../../v8/levels.mjs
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
var chinese = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"];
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

// ../../v8/rules.mjs
var clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
var distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var FLIGHT = 1.36;
var BLOOM = 2.84;
var CHAIN = 3.82;
var sweep = (t, gain = 1) => 1 - Math.abs(1 - t * gain / 1.81 % 2);
function layout(w, h) {
  const portrait = w <= h, unit2 = Math.min(w, h), small = h < 515 && !portrait;
  const foot3 = h * (small ? 0.745 : portrait ? 0.793 : 0.79);
  const size = Math.min(w * 0.419, h * 0.388);
  const heroX = portrait ? w * 0.187 : Math.max(w * 0.145, (w - 1.75 * h) * 0.5);
  const x = heroX + size * 0.34, y = foot3 - size * 0.582;
  const length = Math.min(w * (portrait ? 0.932 : 0.905) - x, 1.49 * h);
  return { w, h, unit: unit2, foot: foot3, size, heroX, x, y, length, portrait, radius: Math.min(unit2 * (portrait ? 0.055 : 0.045), length * 0.092) };
}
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
function snapshot(s2) {
  return { done: [...s2.done], shots: s2.shots, variant: s2.variant, high: s2.high };
}
function trajectory(g2, s2) {
  const t = s2.time;
  const delta = s2.mounted ? Math.sin(t * 4.3) * g2.radius * 0.49 * (s2.gear.rideAmplitude ?? 1) : 0;
  const wind2 = s2.wind ? Math.sin(t * 1.77) * 0.055 * (s2.gear.windScale ?? 1) : 0;
  const launch2 = s2.projectile;
  return { ...g2, delta: launch2 ? launch2.dy * g2.h : delta, wind: launch2 ? launch2.wind : wind2, arc: s2.high ? 0.735 : 0.238 };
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
  const lit = s2.done;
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
    const tip = point2(u + 0.01, ang), start2 = Math.atan2(tip.y - center.y, tip.x - center.x);
    const ids = [];
    for (let i = 0; i < 3; i++) {
      const phi = start2 + 2 * Math.PI * i / 3 + rotate2 + (f === "ink" ? 0 : s2.variant * 0.66);
      const d = (small ? 1.61 : s2.limited ? 2.08 : 1.94) * r;
      ids.push(index);
      put({ x: center.x + Math.cos(phi) * d, y: center.y + Math.sin(phi) * d }, kinds2[index], small ? 0.8 : 1);
    }
    if (ids.some((id) => !lit.has(id))) flowers.push({ ...center, ids, u });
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
      for (let i = 0; i < kinds2.length; i++) put(point2(spread(0.294, 0.864, i, kinds2.length)), kinds2[i], i === 0 ? 0.88 : 1, i !== 1 || lit.has(0));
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
  const track2 = trajectory(g2, s2);
  s2.shots++;
  s2.projectile = { aim, dy: track2.delta / g2.h, wind: track2.wind, u: 0, hits: [], perfect: false, blocked: false };
  return true;
}
function advance(g2, s2, dt, burst = false) {
  const events = [];
  if (s2.finished) return events;
  if (!s2.projectile) {
    s2.time += dt;
    return events;
  }
  const shot = s2.projectile, track2 = trajectory(g2, s2), n = Math.max(1, Math.ceil(dt * 120));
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
      const u = center.u, d = distance(path(track2, shot.aim, shot.u), center) / g2.radius;
      const v = distance(path(track2, shot.aim, u + 0.01), path(track2, shot.aim, u - 0.01)) / 0.02 / FLIGHT;
      const focus = clamp(g2.radius / (v * (s2.limited ? 0.16 : 0.22)), 0.128, 0.77);
      speed = Math.min(speed, focus + (1 - focus) * clamp((d - 1.22) / 0.7));
    }
    shot.u += dt / n / FLIGHT * speed;
    const arrow = path(track2, shot.aim, shot.u);
    const { lamps } = dynamic ? targets(g2, s2) : initial;
    const explode = burst && s2.burst;
    const blocked = lamps.find((a) => !s2.done.has(a.id) && distance(arrow, a) < a.r && (a.kind === "ink" || a.kind === "flag" && !a.open || a.kind === "gate" && !a.open && !s2.done.has(0)));
    if (!blocked) {
      if (explode) events.push({ type: "bloom", a: arrow });
      for (const a of lamps) {
        const gap = distance(arrow, a);
        if ((!s2.done.has(a.id) || shot.contacts?.has(a.id)) && gap < a.r * 0.32 && a.kind !== "ink") shot.perfect = true;
        if (gap <= (explode ? BLOOM * g2.radius : a.r * (s2.gear.radius ?? 1))) ignite(a);
      }
    }
    const won = s2.kinds.every((_, i) => s2.done.has(i));
    if (won || blocked || explode || shot.u >= 1.165 || arrow.x > g2.w + 4 || arrow.y < 0) {
      const hits = shot.hits.length;
      s2.finished = won || s2.limited && s2.shots >= s2.limit;
      s2.projectile = null;
      const trick = shot.trick || (hits >= 2 ? explode ? "箭上开花" : s2.high ? "越障连穿" : "一箭连穿" : "");
      const perfect = hits > 0 && (hits >= 2 || shot.perfect || lamps.some((a) => shot.contacts?.has(a.id) && Math.abs(path(track2, shot.aim, (a.x - g2.x) / g2.length).y - a.y) < a.r * 0.38));
      events.push({ type: "stop", ricochet: shot.ricochet, won, hits, kinds: shot.hits, perfect, blocked: blocked?.kind || "", explode, trick, a: arrow });
      break;
    }
  }
  return events;
}
function forecast(g2, s2, aim) {
  const copy = { ...s2, done: new Set(s2.done) };
  launch(g2, copy, aim);
  const stop = advance(g2, copy, 4).slice(-1)[0];
  return { on: copy.done, blocked: stop?.blocked };
}
function bloomReady(g2, s2) {
  if (!s2.projectile || !s2.burst) return false;
  const { lamps, flowers } = targets(g2, s2);
  const p = path(trajectory(g2, s2), s2.projectile.aim, s2.projectile.u);
  return flowers.some((f) => f.ids.every((id) => s2.done.has(id) || distance(lamps[id], p) <= BLOOM * g2.radius));
}

// ../../v93/contest.mjs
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

// ../../v94/contest.mjs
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
  const { i, direction, weather: weather2 } = f;
  const gust = Math.sin(elapsed * (1.03 + i * 0.23) + weather2) * 0.75 + Math.sin(elapsed * 2.73 + weather2 * 0.43) * 0.25;
  return direction * ([1.64, 2.22, 2.78, 3.28, 3.7][i] + [0.29, 0.44, 0.76, 1.08, 1.45][i] * gust);
}
function drift(i, wind2) {
  return wind2 * 0.1 * (distances[i] / 30) ** 0.93;
}
function rise(i, age) {
  return [0, 0.025, 0.059, 0.092, 0.143][i] + 1.46 * clamp(1 - age / 0.85) ** 1.5;
}
function bearing(f, age, dx2 = 0, dy = 0) {
  const { i, breath, lift } = f;
  const t = age * Math.PI / (2 * lift), load = clamp((age - 2.8) / 2.4);
  const hand = load * 0.119;
  const y = (0.91 + i * 0.032) * Math.cos(t) + 0.45 * clamp(1 - age / 0.63) + (0.068 + i * 9e-3) * Math.sin(age * 3.23 + breath) + hand * Math.sin(age * 9.75 + breath);
  const x = (0.195 + 0.029 * i) * Math.sin(age * 2.3 + breath) + 0.049 * Math.sin(age * 4.37 + breath * 0.71) + hand * Math.sin(age * 8.71 + 1.4);
  return { x: clamp(x + dx2, -1.48, 1.48), y: clamp(y + dy, -1.46, 1.46) };
}
function release(i, sight2, age, wind2) {
  const push = drift(i, wind2), fall = rise(i, age);
  const target3 = rate(i, sight2.y + fall, 0, sight2.x + push);
  return { ...target3, sight: { ...sight2 }, push, fall, wind: wind2, age };
}
function trim(dx2, dy, w, h) {
  const scale = clamp(Math.min(w * 0.25, h * 0.235), 72, 162);
  const step2 = (d, s2) => clamp(Math.sign(d) * Math.max(0, Math.abs(d) - 4) / s2, -1.14, 1.14);
  return { x: step2(dx2, scale), y: step2(dy, dy > 0 ? scale * 0.68 : scale) };
}
function partner(f, wind2, random = Math.random) {
  const lead = (random() - 0.5) * (0.52 - 0.046 * f.i);
  return { age: f.lift + lead, trim: -drift(f.i, wind2) * 0.68 + (random() - 0.5) * 0.24 };
}

// ../../camp-economy.mjs
var GOODS = [
  { id: "steady", slot: "bow", name: "定弦弓", price: 90, note: "蓄力放慢 6% / 9% / 12%，便于细调。" },
  { id: "swift", slot: "bow", name: "游骑弓", price: 120, note: "蓄力加快 6% / 9% / 12%，适合熟练弓手。" },
  { id: "wind", slot: "arrow", name: "沉羽箭", price: 110, note: "风偏减少 10% / 15% / 20%。" },
  { id: "broad", slot: "arrow", name: "校场箭", price: 100, note: "命中范围增加 3% / 5% / 7%。" },
  { id: "guard", slot: "guard", name: "稳腕护具", price: 80, note: "蓄力放慢 3% / 4% / 5%。" },
  { id: "saddle", slot: "mount", name: "合身马鞍", price: 130, note: "骑射起伏减少 8% / 12% / 16%。" }
];
var SLOT_NAMES = { bow: "弓", arrow: "箭", guard: "护具", mount: "骑具" };
function account(p) {
  if (!p.armory) p.armory = { balance: 0, earned: 0, items: {}, equipped: {}, receipts: {}, ledger: [] };
  const a = p.armory;
  a.items ?? (a.items = {});
  a.equipped ?? (a.equipped = {});
  a.receipts ?? (a.receipts = {});
  a.ledger ?? (a.ledger = []);
  return a;
}
function credit(p, id, amount, label) {
  const a = account(p);
  if (a.receipts[id]) return 0;
  a.receipts[id] = true;
  a.balance += amount;
  a.earned += amount;
  a.ledger.unshift({ id, label, amount, at: Date.now() });
  a.ledger = a.ledger.slice(0, 60);
  return amount;
}
function migratePay(p) {
  const a = account(p);
  if (a.migrated) return;
  const finished = /* @__PURE__ */ new Set();
  for (const rows of [p.records, ...(p.runs || []).map((r) => r.records)]) for (const [id, r] of Object.entries(rows || {})) if (r.finished) finished.add(id);
  for (const id of finished) credit(p, "first-" + id, 40, "旧战绩补发 · 第" + (+id + 1) + "关");
  for (let c2 = 0; c2 < 12; c2++) {
    if (Array.from({ length: 5 }, (_, i) => String(c2 * 5 + i)).every((id) => finished.has(id))) credit(p, "chapter-" + c2, 80, "旧战绩补发 · 通章赏赐");
    if (p.bestChapters?.[c2]?.stars === 3) credit(p, "stars-" + c2, 60, "旧战绩补发 · 三星赏赐");
  }
  for (const [id, q] of Object.entries(p.quests || {})) if (q.claimed) credit(p, "quest-" + id, 60, "旧委托补发");
  a.migrated = true;
}
function missionPay(p, mission, eventId) {
  const a = account(p);
  if (a.receipts["finish-" + eventId]) return { amount: 0, first: false };
  const first = !a.receipts["first-" + mission];
  const amount = credit(p, first ? "first-" + mission : "repeat-" + eventId, first ? 40 : 5, `${first ? "首次通关" : "重练通关"} · 第${mission + 1}关`);
  a.receipts["finish-" + eventId] = true;
  let bonus = 0;
  if (mission % 5 === 4) bonus = credit(p, "chapter-" + Math.floor(mission / 5), 80, "通章赏赐 · 第" + (Math.floor(mission / 5) + 1) + "回");
  return { amount: amount + bonus, first, bonus };
}
function starPay(p, chapter, stars2) {
  return stars2 === 3 ? credit(p, "stars-" + chapter, 60, "三星赏赐 · 第" + (chapter + 1) + "回") : 0;
}
function buy(p, id) {
  const a = account(p), g2 = GOODS.find((g3) => g3.id === id);
  if (!g2 || a.items[id] || a.balance < g2.price) return false;
  a.balance -= g2.price;
  a.items[id] = 1;
  a.equipped[g2.slot] = id;
  a.ledger.unshift({ label: "购入 · " + g2.name, amount: -g2.price, at: Date.now() });
  a.ledger = a.ledger.slice(0, 60);
  return true;
}
function upgradePrice(level2) {
  return level2 === 1 ? 90 : level2 === 2 ? 150 : null;
}
function upgrade(p, id) {
  const a = account(p), g2 = GOODS.find((g3) => g3.id === id), cost = upgradePrice(a.items[id]);
  if (!g2 || cost === null || a.balance < cost) return false;
  a.balance -= cost;
  a.items[id]++;
  a.ledger.unshift({ label: "强化 · " + g2.name + " " + a.items[id] + "阶", amount: -cost, at: Date.now() });
  a.ledger = a.ledger.slice(0, 60);
  return true;
}
function applyLoadout(b, s2) {
  if (s2.competitive || s2.trialSeed) return b;
  const l = s2.loadout || {};
  if (l.steady) b.gain *= 1 - [0.06, 0.09, 0.12][l.steady - 1];
  if (l.swift) b.gain *= 1 + [0.06, 0.09, 0.12][l.swift - 1];
  if (l.guard) b.gain *= 1 - [0.03, 0.04, 0.05][l.guard - 1];
  if (l.wind) b.windScale *= 1 - [0.1, 0.15, 0.2][l.wind - 1];
  if (l.broad) b.radius *= 1 + [0.03, 0.05, 0.07][l.broad - 1];
  if (l.saddle && b.mounted) b.rideAmplitude *= 1 - [0.08, 0.12, 0.16][l.saddle - 1];
  return b;
}

// ../../camp-equipment.mjs
function migrateQuestTools(p) {
  if (p.questToolsV5) return;
  const gifts2 = { cook: "relic-1-2", guard: "relic-3-7", coach: "relic-3-0", coach2: "relic-5-2" };
  p.loot ?? (p.loot = {});
  for (const [id, gift] of Object.entries(gifts2)) if (p.quests?.[id]?.claimed) p.loot[gift] = Math.max(1, p.loot[gift] || 0);
  p.questToolsV5 = true;
}

// ../../content.mjs?v=oct25-arrow1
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

// ../../engine.mjs
var GOAL = RANKS.length;
var RECIPES = ["soft", "soft", "soft", "stubborn", "volley", "soft", "stubborn", "wind", "shaky", "volley", "soft", "soft", "willow", "willow", "volley", "moving", "moving", "moving", "wind", "volley", "mounted", "mounted", "mounted", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"].concat(["wind", "moving", "wind", "moving", "volley", "willow", "shaky", "willow", "moving", "volley", "mounted", "mounted", "wind", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"]);
function seedNumber(text) {
  let h = 2166136261;
  for (const c2 of String(text)) h = Math.imul(h ^ c2.charCodeAt(0), 16777619);
  return h >>> 0;
}

// ../../camp-experience.mjs
var STAR_GOALS = [["五关走完", "命中率 ≥ 80%", "神射 ≥ 3 次"], ["五关走完", "门闩一箭即开", "全程最多失手 1 箭"], ["五关走完", "旗靶未被挡箭", "神射 ≥ 3 次"], ["五关走完", "骑射命中率 ≥ 80%", "骑射神射 ≥ 3 次"], ["五关走完", "小靶挑战命中 ≥ 1", "神射 ≥ 3 次"], ["五关走完", "命中率 ≥ 85%", "全程最多失手 1 箭"], ["五关走完", "旗靶未被挡箭", "神射 ≥ 3 次"], ["五关走完", "命中率 ≥ 80%", "小靶挑战命中 ≥ 1"], ["五关走完", "骑射命中率 ≥ 80%", "全程最多失手 1 箭"], ["五关走完", "小靶挑战命中 ≥ 1", "神射 ≥ 5 次"]];
function starChecks(rows, c2) {
  const sum3 = (k) => rows.reduce((n, r) => n + (r[k] || 0), 0), shots = sum3("shots"), hits = sum3("hits"), perfect = sum3("perfect"), misses = shots - hits;
  const cleanLatch = rows.some((r) => r.latchHits > 0) && sum3("latchMisses") === 0, flagClean = rows.some((r) => r.flagHits > 0) && sum3("blocked") === 0;
  const checks = [[hits / shots >= 0.8, perfect >= 3], [cleanLatch, misses <= 1], [flagClean, perfect >= 3], [hits / shots >= 0.8, sum3("mountedPerfect") >= 3], [sum3("precisionHits") >= 1, perfect >= 3], [hits / shots >= 0.85, misses <= 1], [flagClean, perfect >= 3], [hits / shots >= 0.8, sum3("precisionHits") >= 1], [hits / shots >= 0.8, misses <= 1], [sum3("precisionHits") >= 1, perfect >= 5]][c2] || [hits / shots >= (c2 === 11 ? 0.85 : 0.8), perfect >= (c2 === 11 ? 5 : 3)];
  return [true, ...checks];
}
function milestone(m) {
  return [{ npc: "伙头兵", text: "这张旧弓借你了。明日操练，记得先来吃饭。", gift: "relic-0-1" }, { npc: "哨长", text: "往后看见你的箭，我就知道营门有人守着。", gift: "relic-2-0" }, { npc: "教头", text: "你开始懂得等风了。这只护指，留给肯练的人。", gift: "relic-1-6" }, { npc: "马倌", text: "马认得你的脚步了。跑多远，都记得回来。", gift: "relic-3-0" }, { npc: "教头", text: "银甲披在身上，本领还得长在手上。", gift: "relic-5-1" }, { npc: "伙头兵", text: "行军图上那个饭碗，是我给你标的归路。", gift: "relic-3-7" }, { npc: "哨长", text: "风大时我摇这只铃。你听见了，就知道有人等你。", gift: "relic-2-6" }, { npc: "教头", text: "当年那块靶心木片，我替你一直留着。", gift: "relic-1-5" }, { npc: "马倌", text: "雪地走过一趟，这块石头就有了你的故事。", gift: "relic-4-3" }, { npc: "伙头兵", text: "将军，饭好了。今天坐上席。", gift: "relic-5-7" }][Math.floor(m / 5)] || { npc: "军需官", text: m < 55 ? "粮道畅通，军中的饭火有你一份功劳。" : "边关任务完成，这枚赏功章请收好。", gift: m < 55 ? "relic-6-0" : "relic-6-6" };
}
function rememberMilestone(p, m) {
  p.memories ?? (p.memories = {});
  const c2 = Math.floor(m / 5);
  if (p.memories[c2]) return null;
  const item = milestone(m);
  p.memories[c2] = { ...item, at: Date.now() };
  p.loot ?? (p.loot = {});
  p.loot[item.gift] = (p.loot[item.gift] || 0) + 1;
  return item;
}
function trialSeed(value, date = new Date(Date.now() + 8 * 36e5)) {
  const clean = String(value || "").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 32);
  return clean || "daily-" + date.toISOString().slice(0, 10);
}
STAR_GOALS.push(["五关走完", "命中率 ≥ 80%", "神射 ≥ 3 次"], ["五关走完", "命中率 ≥ 85%", "神射 ≥ 5 次"]);

// ../../v9/moon.mjs
var dayId = () => trialSeed("").slice(6);
var names2 = ["初照", "流萤", "逆风", "飞骑", "满月"];
var seals = [
  ["照夜", "一箭穿过两盏红灯", "朱灯照夜", 2],
  ["摘星", "一局借火追月两次", "踏雪飞星", 3],
  ["长虹", "连续三箭合环命中", "星河归雁", 6],
  ["逐日", "集齐前三枚，解锁金甲", "曜日金甲", null]
];
function field(seed, i, t, skill = "", ride2 = true) {
  const n = seedNumber("moon-1/" + seed + "/" + i);
  const phase = n % 37 * 0.17, p = t * (1.45 + i * 0.14) + phase;
  const wind2 = [0, 0, 0.047, 0.024, 0.057][i] * Math.sin(p);
  const dy = ride2 && i >= 3 ? 0.016 * Math.sin(4.3 * t + phase) : 0;
  const low = [0.206, 0.261, 0.174, 0.28, 0.197][i] + n % 13 * 4e-3 + [0, 0.056, 0.034, 0.046, 0.06][i] * Math.sin(p + 0.1);
  const high = 0.608 + (n >>> 9) % 13 * 4e-3;
  const delta = [0, 0.038, 0.015, 0.04, 0.056][i] * Math.sin(p + 0.55);
  const move2 = [0, 0.052, 0.036, 0.048, 0.061][i] * Math.sin(p * 0.93);
  const period = [2.24, 2.16, 2.07, 1.92, 1.86][i];
  const cycle = t / period + 0.105 + ((n >>> 12) % 14 - 6.5) * [0.01, 0.013, 0.018, 0.021, 0.025][i], timing = cycle - Math.floor(cycle) - 0.5;
  const width = [0.149, 0.138, 0.125, 0.112, 0.099][i];
  const open = Math.abs(timing) <= width;
  const targets2 = [
    { id: 0, kind: "red", u: [0.421, 0.35, 0.471, 0.39, 0.355][i] + (n >>> 7) % 6 * 9e-3, angle: low + delta * 0.53, band: 0.099 },
    { id: 1, kind: "red", u: [0.834, 0.785, 0.858, 0.81, 0.835][i] + (n >>> 5) % 5 * 9e-3, angle: low - delta * 0.66, band: 0.068 },
    { id: 2, kind: "gold", u: [0.688, 0.738, 0.61, 0.674, 0.73][i] + (n >>> 16) % 10 * 8e-3, angle: high + move2, band: 0.067 }
  ];
  for (const a of targets2) {
    a.aim = a.angle + (dy * (1 - a.u) + wind2 * a.u * a.u) / (0.696 * a.u);
    if (skill === "plate") a.band *= 1.52;
  }
  const highLamp = targets2[2];
  const ceiling = Math.max(...targets2.slice(0, 2).map((a) => a.aim)) + 0.17;
  if (highLamp.aim < ceiling) {
    highLamp.angle += ceiling - highLamp.aim;
    highLamp.aim = ceiling;
  }
  for (const red3 of targets2.slice(0, 2)) red3.band = Math.min(red3.band, highLamp.aim - red3.aim - highLamp.band - 2e-3);
  return { targets: targets2, wind: wind2, dy, open, timing, width, period };
}
var covered = (q, aim) => q.targets.filter((a) => Math.abs(a.aim - aim) <= a.band);
function score(q, aim, lit) {
  const lamps = covered(q, aim), hits = lamps.map((a) => a.id);
  const gold6 = hits.includes(2), moon = gold6 && q.open, pair = hits.length === 2 && !gold6;
  const closest = q.targets.reduce((a, b) => Math.abs(b.aim - aim) < Math.abs(a.aim - aim) ? b : a);
  const perfect = moon && Math.abs(q.timing) <= q.width * 0.44 && Math.abs(aim - closest.aim) < 0.026;
  const bonus = moon && lit ? 80 : 0;
  const pts = gold6 ? moon ? (perfect ? 200 : 180) + bonus : 40 : 50 * hits.length;
  const title = perfect ? "正中月心" : moon ? "金灯入弦" : gold6 ? "擦月" : pair ? "一箭双灯" : pts ? "点灯" : "落空";
  const tip = moon ? bonus ? "借火成功，额外得 80 分" : perfect ? "正中金灯，时机分毫不差" : "再靠近环心松手，可得 200 分" : gold6 ? q.timing < 0 ? "松早了，等金环收紧再放" : "松晚了，金环刚亮就放" : pair ? lit ? "火种还在，下一次合环可加 80 分" : "已得火种，合环射金灯加 80 分" : hits.length ? "让金线同时穿过两盏红灯" : aim > closest.aim ? "箭高了，把金线往下压" : "箭低了，往上抬一点";
  return { title, tip, hits, moon, pair, perfect, bonus, pts, lit: pair || lit && !moon };
}
var sum = (rows) => rows.reduce((n, r) => n + r.pts, 0);
function medals(rows) {
  const found = [rows.some((a) => a.pair), rows.filter((a) => a.bonus).length >= 2, rows.some((r, i) => r.moon && rows[i - 1]?.moon && rows[i - 2]?.moon)];
  return found.flatMap((ok, i) => ok ? [i] : []);
}
function record(prev, rows) {
  const points = sum(rows), pb = !prev || points > prev.best;
  return {
    best: pb ? points : prev.best,
    rows: pb ? rows : prev.rows,
    first: prev?.first ?? points,
    last: points,
    stamp: Date.now(),
    count: (prev?.count || 0) + 1
  };
}
var meter = (q) => 1 - clamp((Math.abs(q.timing) - q.width) / (0.5 - q.width));
function challenge(n) {
  return "游" + String(n).padStart(4, "0");
}
var thresholds = [300, 600, 850];
var stars = (n) => thresholds.filter((v) => n >= v).length;
function lastShot(points, lit, ownBest, duel) {
  const max = lit ? 280 : 200;
  const record2 = ownBest != null && ownBest >= points && ownBest < points + max;
  const need = record2 ? Math.ceil((ownBest - points + 1) / 10) * 10 : thresholds.find((n) => n > points && n <= points + max) - points;
  if (!need || duel && !record2) return lit ? "最后一箭 · 借火追月" : "最后一箭 · 稳住";
  const goal2 = record2 ? duel ? "反超对手" : "刷新纪录" : "再添一星";
  const cue = need <= 50 ? "点红灯" : need <= 100 ? "穿双红" : need > (lit ? 260 : 180) ? "正中月心" : "合环追月";
  return "再得 " + need + " 分" + goal2 + " · " + cue;
}

// ../../v96/poster.mjs
var formats = {
  moving: ["追风移靶", "以箭抵达靶面时的环数判胜　同环各得一灯　脱靶不得灯"],
  classic: ["五回争灯", "高环得一灯　同环各得一灯　脱靶不得灯"],
  speed: ["快箭夺灯", "先中七环及以上得一灯　相差不超过 50 毫秒同得灯"],
  band: ["穿金环", "命中指定金环得两灯　紧邻一环得一灯"]
};
function makeCard({ city: city2, seed, rows, other, bot, mode: mode2 = "classic" }) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1440;
  const c2 = canvas.getContext("2d");
  const gold6 = "#f4cc89", paper3 = "#fff3d5", blue2 = "#afcfd2", coral = "#ff946f";
  const [title, rule] = formats[mode2] || formats.classic;
  const score2 = sum(rows), rival = sum(other);
  const date = String(seed).replace(/^(\d{4})-?(\d{2})-?(\d{2})$/, "$1 · $2 · $3");
  const text = (s2, x, y, size, fill3 = paper3, width = 980) => {
    c2.font = size + "px " + gameFont();
    c2.textAlign = "center";
    c2.textBaseline = "middle";
    c2.fillStyle = fill3;
    c2.fillText(String(s2), x, y, width);
  };
  const line4 = (pts, col, w = 1.6) => {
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
  const glow3 = (x, y, r, col) => {
    const g2 = c2.createRadialGradient(x, y, 0, x, y, r);
    g2.addColorStop(0, col);
    g2.addColorStop(1, "#00000000");
    c2.fillStyle = g2;
    c2.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const band3 = (y, inner2, outer = 95) => {
    for (const d of [-1, 1]) {
      const x = 540 + d * inner2;
      line4([[x, y], [540 + d * (540 - outer), y]], "#efc4828c");
      diamond2(x, y, 5, gold6);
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
  glow3(894, 280, 342, "#00183097");
  glow3(500, 915, 625, "#297f893b");
  c2.save();
  c2.shadowColor = "#001324";
  c2.shadowBlur = 21;
  c2.shadowOffsetY = 5;
  Array.from("双弓争灯").forEach((ch, i) => text(ch, 903 + [2, -1, 2, -5][i], 135 + i * 111, 113, paper3));
  c2.restore();
  stamp3("拉弓别手抖", 793, 402, 33);
  c2.strokeStyle = "#f1cb8875";
  c2.lineWidth = 1.5;
  c2.strokeRect(29, 29, 1022, 1382);
  for (const [x, sx] of [[29, 1], [1051, -1]]) for (const [y, sy] of [[29, 1], [1411, -1]]) {
    c2.save();
    c2.translate(x, y);
    c2.scale(sx, sy);
    line4([[0, 84], [0, 0], [84, 0]], gold6, 3);
    line4([[13, 58], [13, 27], [27, 27], [27, 13], [58, 13]], gold6, 2);
    diamond2(13, 13, 4, gold6);
    c2.restore();
  }
  const heading = title + "　" + (bot ? "副将陪练" : "双人同屏") + "　" + date;
  c2.save();
  c2.shadowColor = "#001324";
  c2.shadowBlur = 9;
  text(heading, 540, 708, 35, gold6, 750);
  c2.restore();
  band3(706, 388);
  const tie = rival === score2;
  text("青羽 · 夺灯", 301, 774, 35, blue2);
  text("赤枭 · 夺灯", 779, 774, 35, coral);
  text(rival, 301, 859, 120, rival >= score2 ? paper3 : blue2, 325);
  text(score2, 779, 859, 120, score2 >= rival ? paper3 : blue2, 325);
  stamp3(tie ? "平局" : rival > score2 ? "青胜" : "赤胜", 540, 836, 43);
  text(rule, 540, 942, 29, blue2, 910);
  line4([[92, 975], [988, 975]], "#f4cc894a");
  const moving = mode2 === "moving";
  const speed = mode2 === "speed" || moving, banded = mode2 === "band";
  function rowScore(r, x, y) {
    const ink7 = r.pts ? gold6 : paper3;
    text(r.title, x, y, speed ? 36 : 42, ink7, 150);
    if (speed) {
      const time2 = Number.isFinite(r.seconds) ? r.seconds.toFixed(3) + " 秒" : "—";
      const dx2 = r.shot?.motion?.delta;
      const shift2 = dx2 == null ? "—" : (dx2 > 0 ? "靶右" : "靶左") + (10 * Math.abs(dx2)).toFixed(1) + " 格";
      text(moving ? shift2 : time2, x, y + 38, 27, blue2, 152);
    }
    text(r.pts + " 灯", x, y + (speed ? 73 : 47), 28, r.pts ? gold6 : blue2, 152);
  }
  const xs = [166, 353, 540, 727, 914];
  xs.forEach((x, i) => {
    text(phases[i], x, banded ? 1006 : 1011, banded ? 28 : 33, banded ? blue2 : gold6, 160);
    if (banded) text(other[i].goal || rows[i].goal, x, 1044, 31, gold6, 166);
    rowScore(other[i], x, speed ? 1061 : banded ? 1094 : 1080);
    rowScore(rows[i], x, speed ? 1196 : 1213);
  });
  line4([[111, 1165], [968, 1165]], "#f4cc8940");
  text("青", 71, speed ? 1098 : banded ? 1117 : 1103, 27, blue2);
  text("赤", 71, speed ? 1233 : 1236, 27, coral);
  line4([[92, 1305], [988, 1305]], "#f4cc894d");
  diamond2(540, 1305, 6, gold6);
  const footer = tie ? "平分秋色" : (rival > score2 ? "青羽" : "赤枭") + "多得 " + Math.abs(score2 - rival) + " 灯";
  text(footer, 540, 1354, 36, blue2, 880);
  return canvas;
}

// ../../v93/sight.mjs
var TAU = Math.PI * 2;
var disc = (c2, x, y, r, fill3, edge, w = 1) => {
  c2.beginPath();
  c2.arc(x, y, r, 0, TAU);
  if (fill3) {
    c2.fillStyle = fill3;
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
function makeTarget(stand) {
  const image2 = document.createElement("canvas");
  image2.width = stand.width;
  image2.height = stand.height;
  const c2 = image2.getContext("2d");
  c2.drawImage(stand, 0, 0);
  c2.translate(cx, cy);
  const paint3 = ["#d8160a", "#fff4cb", "#ffca51", "#fff2d1", "#fff2d1", "#254556", "#254556", "#fff1d6", "#fff1d6", "#70341e"];
  for (let j = 10; j >= 1; j--) {
    const r = j * ringWidth * unit;
    c2.beginPath();
    c2.arc(0, 0, r, 0, TAU);
    c2.arc(0, 0, (j - 1) * ringWidth * unit, 0, TAU, true);
    c2.globalAlpha = [1, 0.99, 0.68, 0.71, 0.23, 0.22, 0.93, 0.93, 0.15, 0.13, 0.9][j];
    c2.fillStyle = paint3[j - 1];
    c2.fill();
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
  const levels = [image2];
  for (let i = 0; i < 4; i++) {
    const src = levels.slice(-1)[0], half = document.createElement("canvas");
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
    const g2 = c2.createRadialGradient(0, 0, 0, 0, 0, r);
    g2.addColorStop(0, side ? "#000516fc" : "#001019bb");
    g2.addColorStop(1, "#00101900");
    disc(c2, 0, 0, r, g2);
    c2.restore();
  }
  c2.imageSmoothingEnabled = true;
  c2.imageSmoothingQuality = "high";
  const k = r / unit;
  const dpr = c2.getTransform?.()?.a || devicePixelRatio;
  const level2 = clamp(Math.floor(-Math.log2(k * dpr)), 0, board.length - 1);
  c2.drawImage(board[level2], -cx * k, -cy * k, board[0].width * k, board[0].height * k);
  for (let j = 10; j >= 1; j--) {
    const gold6 = j === 6 || j === 10;
    const color = j === 1 ? "#9f1b09" : gold6 ? "#ffe3a2" : "#582811d9";
    disc(c2, 0, 0, r * ringWidth * j, null, color, Math.max(0.77 / dpr, r * (j === 1 ? 0.011 : 85e-4)));
  }
  if (detail > 0.73 && r >= 85) {
    c2.globalAlpha = clamp((detail - 0.73) / 0.27);
    c2.textAlign = "center";
    c2.textBaseline = "middle";
    c2.font = r * 0.087 + "px " + gameFont();
    for (const side of [-1, 1]) for (let n = 1; n < 10; n++) {
      c2.fillStyle = n === 5 || n === 6 || n === 9 ? "#ffedc3" : "#542a20";
      c2.fillText(10 - n, side * r * ringWidth * (n + 0.5), 0);
    }
  }
  c2.restore();
}

// ../../v94/sights.mjs
var PI = Math.PI;
function sight(c2, x, y, r, i) {
  const a = clamp(r * 0.265, 8.7, 21);
  c2.save();
  c2.translate(x, y);
  if (i) c2.rotate(PI / 2);
  c2.lineCap = "round";
  c2.lineJoin = "round";
  const ink7 = i ? "#ffad52" : "#5df5ff";
  for (const [colour, width] of [["#061727ee", clamp(a * 0.24, 2.55, 4.4)], [ink7, clamp(a * 0.124, 1.26, 2.25)]]) {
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
function pennant(c2, x, y, size, wind2, time2, red3) {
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
  const wave = (u) => Math.sin(9.2 * u - time2 * (4.3 + force * 4.2)) * 0.091 * u;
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

// ../../v8/archery.mjs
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
function bearing2(g2, s2, aim) {
  const { x, y, k } = inWorld(s2, g2.heroX, g2.foot + g2.delta, g2.size);
  const p = path(g2, aim, 0.18);
  return clamp(Math.atan2(p.y - y + k * 86, p.x - x + k * 13), -0.49, 0.26);
}
function arrowPath(g2, aim, u) {
  const p = path(g2, aim, u), origin = g2.nocked;
  if (!origin || u >= 0.18) return p;
  const target3 = path(g2, aim, 0.18), t = u / 0.18;
  const k = 1 - ease(t, 0.56, 1);
  return { x: lerp(p.x, lerp(origin.x, target3.x, t), k), y: lerp(p.y, lerp(origin.y, target3.y, t), k) };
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
function form(s2, { time: time2 = 0, aim = -0.105, age = null, after = null, held: held2 = 0.7, cancel = false, reduce = false } = {}) {
  const lead = after != null && !cancel && !reduce ? 0.12 * clamp(1 - held2 / 0.6) : 0;
  const early = after != null && after < lead;
  const shooting = after != null && !cancel && !early;
  const t = Math.max(0, (after ?? 0) - lead);
  const at = early ? lerp(held2, 0.6, after / lead) : after != null && !cancel ? Math.max(0.6, held2) : after != null ? held2 : age ?? 0;
  const drawing = age != null || after != null;
  const idle = reduce ? 0 : Math.sin(time2 * 2.65);
  const recover = after == null ? 0 : cancel ? ease(t, 0, 0.32) : ease(t, 0.22, 0.74 - lead);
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

// ../../v8/armour.mjs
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

// ../../v8/arms.mjs
function paintSegment(c2, s2, from, to, thickness, paint3) {
  const x = to[0] - from[0], y = to[1] - from[1];
  c2.save();
  c2.translate(...from);
  c2.rotate(Math.atan2(y, x));
  c2.scale(Math.max(0.22, Math.hypot(x, y) / 73), thickness);
  paint3(c2, s2);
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

// ../../v8/stave.mjs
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
    const dx2 = (pts.slice(-2)[0] - (tipX - x) * sx) / height;
    const dy = (pts.slice(-1)[0] - half * sign) / height;
    const start2 = i ? jointY - 3 : 32, end = i ? 992 : jointY + 3;
    return {
      matrix: [sx, 0, dx2, dy, 0, half * sign],
      src: [left, start2, width, end - start2],
      dest: [left - x, start2 - jointY, width, end - start2],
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

// ../../v8/torso.mjs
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
  const fire = armor === "plate", water = armor === "mail", suit = fire || water;
  const trim2 = fire ? ochre : water ? silver : [brass, f ? ochre : brass, f ? ochre : brass, brass, grey][t];
  const fabric = fire ? red : water ? indigo : [azure, f ? red : umber, f ? ivory : indigo, amber, indigo][t];
  return { f, t, water, suit, trim: trim2, fabric };
}
var curves = /* @__PURE__ */ new Map();
function path2(c2, d, paint3, line4, width = 1) {
  let p = curves.get(d);
  if (!p) {
    p = new Path2D(d);
    curves.set(d, p);
  }
  if (paint3) {
    c2.fillStyle = paint3;
    c2.fill(p);
  }
  if (line4) {
    c2.lineWidth = width;
    c2.strokeStyle = line4;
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
  const top2 = [-26, -87];
  const A = [-74, -3, -176 - aft, 3 - up, -180 - 0.57 * aft, 92 - up];
  const B = [-174 - aft, 75 - up, -117 - aft, 125 - up, -47, 106];
  const P = [-76, -8, -202 + aft * 0.38, 55 - up, -145 - 0.65 * aft, 146 - up * 0.77];
  const Q = [-115 - aft, 94 - up, -87 - aft, 165 - up, -39, 127];
  const tails = [-65, 19, -153 - aft, 114 - up, -86 - aft, 177 - up * 0.62];
  const fold = (start2, lines, fill3, stroke2, w = 1) => {
    c2.beginPath();
    c2.moveTo(...start2);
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
    if (stroke2) {
      c2.lineWidth = w;
      c2.strokeStyle = stroke2;
      c2.stroke();
    }
  };
  fold(top2, [tails, [-58, 141, -38, 154, -10, 103], [9, 52, -11, -37, ...top2]], ramp(c2, -132, 71, -45, 134, [light3, base, warm, black, dark2]), ink, 2);
  fold([-86 - aft, 177 - up * 0.62], [[-100 - aft, 126 - up, -68, 114, -34, 81], [-71, 104, -77, 144, -86 - aft, 177 - up * 0.62]], light3 + "4f");
  fold(top2, [P, Q, [-16, 71, 9, -22, ...top2]], ramp(c2, -147, 54, -72, 107, [black, dark2, warm, base, dark2]), ink, 2.5);
  fold(top2, [A, B, [-12, 74, 6, -58, ...top2]], ramp(c2, -123, -37, -79, 90, [black, base, light3, warm, dark2, black]), ink, 2.3);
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
    const line4 = water ? "#99dce8" : a.trim[2];
    fold([-171 - 0.57 * aft, 82 - up], [[-162 - aft, 17 - up, -73, -3, -39, -64]], null, line4 + "c2", 2.4);
    fold([-167 - 0.57 * aft, 80 - up], [[-154 - aft, 22 - up, -71, -1, -40, -61]], null, shine + "ab", 1);
    fold([-145 - 0.65 * aft, 138 - up * 0.77], [[-124 - aft, 94 - up, -76, 158 - up, -38, 115]], null, line4 + "ac", 2.6);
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

// ../../v92/rear.mjs
var mix = (a, b, q) => a + (b - a) * q;
var move = (a, b, q) => a.map((x, i) => mix(x, b[i], q));
var ink2 = "#21191f";
function gradient(c2, x, X, colors2) {
  const g2 = c2.createLinearGradient(x, 0, X, 0);
  colors2.forEach((v, i) => g2.addColorStop(i / (colors2.length - 1), v));
  return g2;
}
function path3(c2, d, border, color, w = 1) {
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
function quiver(c2, s2, k) {
  const red3 = s2.character === "male", trim2 = red3 ? "#f5ba67" : "#c0e4ec";
  c2.save();
  c2.translate(-67, -32);
  c2.rotate(-0.91 + k * 0.045);
  function band3(y, height) {
    const g2 = gradient(c2, -20, 20, ["#3d221b", "#d79351", "#fff0b9", "#a36534", "#693227"]);
    path3(c2, "M-21 " + y + " q21 7 42 0 v" + height + " q-21 7 -42 0Z", ink2, g2, 1.1);
  }
  for (let i = 0; i < 6; i++) {
    c2.save();
    c2.translate(-14 + i * 5.5, 12);
    c2.rotate((i - 2.5) * 0.055);
    const h = 48 + [5, 15, 9, 19, 7, 11][i];
    c2.translate(0, -h);
    path3(c2, "M-1 80V2H1V80", ink2, "#d3a568", 0.8);
    path3(c2, "M0 0 L5 4 L5 20 L0 29 L-3 22 L-3 5Z", ink2, gradient(c2, -3, 5, ["#746556", trim2, "#fff4c6", "#c38155"]), 0.72);
    path3(c2, "M0 1V30M0 7L4 4M0 11L4 8M0 15L4 12M0 19L4 16M0 23L4 20", "#4b2721aa", null, 0.72);
    c2.restore();
  }
  const body2 = path3(c2, "M-19 1 L-14 106 Q1 112 16 106 L19 1 Q0 7 -19 1Z", ink2, "#382224", 1.8);
  c2.save();
  c2.clip(body2);
  c2.drawImage(s2.regalia, 1348, (red3 ? 0 : 512) + 65, 182, 386, -22, -3, 46, 112);
  c2.fillStyle = gradient(c2, -19, 19, ["#150c11c6", "#ecd6a527", "#0000", "#20151cbb"]);
  c2.fillRect(-20, 0, 40, 111);
  c2.restore();
  band3(-2, 6);
  band3(9, 2);
  c2.restore();
}
function helmet(c2, s2, a) {
  const red3 = s2.character === "male", offset = red3 ? 0 : 512;
  const trim2 = red3 ? "#ffd58d" : "#e2f3f7";
  const panel2 = red3 ? ["#51181b", "#8c3728", "#671f1a", "#471518"] : ["#172436", "#526681", "#253b4b", "#1b1e2e"];
  c2.save();
  c2.translate(a.head[0] * 0.58 + 4, -95 + a.shiftY);
  c2.rotate(a.tilt * 0.67 + a.spine * 0.49);
  path3(c2, "M-41 -58 Q-42 -108 7 -104 Q47 -92 41 -54 L34 -18 L4 1 L-51 -5Z", ink2, gradient(c2, -46, 54, panel2), 2);
  c2.save();
  c2.clip(new Path2D("M8 -78 H44 Q54 -62 48 -35 Q47 -16 19 -11 L0 -21Z"));
  if (red3) c2.drawImage(s2.sheet, 224, 80, 96, 105, -15, -86, 102, 94);
  else c2.drawImage(s2.sheet, 252, 94, 90, 104, -17, -88, 108, 92);
  c2.restore();
  c2.save();
  c2.clip(new Path2D("M-170 -208H69V-53Q12 -58 -38 -53H-60L-74 5H-170Z"));
  c2.drawImage(s2.regalia, 0, 60 + offset, 435, 355, -146, -180, 209, 173);
  c2.restore();
  c2.save();
  const back2 = path3(c2, "M-55 -61Q-23 -54 25 -64 L42 -44 L34 -13 L39 -4 Q-18 12 -58 -5 L-55 -26Z", ink2, gradient(c2, -60, 19, panel2), 1.25);
  c2.clip(back2);
  c2.drawImage(s2.regalia, 1170, 91 + offset, 165, 330, -72, -68, 120, 89);
  c2.restore();
  path3(c2, "M-55 -60 Q-23 -54 25 -64 M-58 -5 Q-18 12 39 -4", trim2, null, 1.4);
  c2.clip(new Path2D("M9 -65 L52 -48 Q41 -26 47 -10 Q12 -6 16 -35Z"));
  c2.drawImage(s2.regalia, 209, 252 + offset, 105, 139, 8, -68, 43, 62);
  c2.restore();
}
function bow(c2, s2, a, grip, angle2, hook, k, lean, fore) {
  c2.save();
  c2.translate(...grip);
  c2.transform(Math.cos(angle2), Math.sin(angle2), -Math.sin(lean), Math.cos(lean), 0, 0);
  const [up, down] = a.limbs;
  c2.scale(k, 0.69);
  const string = "M" + up.slice(-2)[0] + " " + up.slice(-1)[0] + "L" + -a.opening + " -21L" + down.slice(-2)[0] + " " + down.slice(-1)[0];
  path3(c2, string, ink2, null, 3);
  path3(c2, string, "#ffecbd", null, 1.45);
  paintStave(c2, s2, a.limbs);
  c2.restore();
  paintFingers(c2, s2, fore);
  if (a.shaft > 0) {
    c2.save();
    c2.translate(...hook);
    c2.rotate(angle2);
    c2.globalAlpha *= a.shaft;
    const end = 215 * k, col = s2.character === "male" ? "#ffd076" : "#9df6ff";
    path3(c2, "M0 0 H" + (end - 7), ink2, null, 4);
    path3(c2, "M0 0 H" + (end - 7), "#ffc778", null, 1.66);
    path3(c2, "M" + end + " 0 l-15 -5 l3 5 l-3 5Z M4 0 l4 -5 h15 l5 5 l-5 5 h-15Z", ink2, col);
    c2.restore();
  }
}
function drawRear(c2, p, { x, y, size, tx, ty, clock, reduced: reduced2 }) {
  const s2 = p.round, d = p.side ? -1 : 1, k = size / 220;
  const age = p.aim == null ? null : p.chargeAge;
  const steep = Math.min(1, Math.max(0, ((y - ty) / Math.abs(tx - x) - 0.84) * 0.86));
  const nock = [14 + 26 * steep, -89 - 13 * steep];
  const pitch = Math.max(-1.24, Math.min(-0.09, Math.atan2(ty - y - k * nock[1], Math.abs(tx - x) - k * nock[0]) - 0.033));
  const a = form(s2, { time: clock + p.side, aim: pitch, age, after: p.after, held: p.held ?? p.chargeAge, reduce: reduced2 });
  c2.save();
  c2.translate(x, y);
  c2.scale(k * d, k);
  c2.lineCap = "round";
  c2.lineJoin = "round";
  const l = a.lift, q = a.turn;
  const angle2 = mix(0.44, pitch, l) + 0.032 * a.snap;
  const extension = 0.58;
  const lean = mix(0.045, Math.min(0.08, pitch + 0.86), l);
  const anchor2 = along(along(nock, angle2, 194 * extension), lean, 0, 14.49);
  const grip = move([104, 4], move([109, -79], anchor2, q), l);
  grip[0] += a.snap * 4;
  grip[1] += a.shiftY;
  const hook = along(along(grip, lean, 0, -14.49), angle2, -a.opening * extension);
  const hand = move([-66, 8], hook, Math.min(1, 1.53 * l));
  if (p.after != null && !a.early) {
    const t = a.follow;
    hand[0] = mix(-66, nock[0], l) - 44 * t;
    hand[1] = mix(8, nock[1], l) - 11 * t;
  }
  const shoulder = [38 + 9 * q, -69 + a.shiftY];
  const wrist = along(grip, angle2, -12);
  const elbow = move([45, -11], [(wrist[0] + shoulder[0]) / 2 + 1, (wrist[1] - 69) / 2 + 13 - 9 * q], l);
  const fore = { grip, elbow, wrist, hand: grip, shoulder, angle: lean };
  paintArm(c2, s2, fore);
  bow(c2, s2, a, grip, angle2, hook, extension, lean, fore);
  c2.save();
  c2.rotate(a.spine);
  c2.translate(0, a.shiftY);
  paintSkirt(c2, s2, a.sway);
  paintTorso(c2, s2, q);
  c2.save();
  c2.translate(49 + q * 5, -9);
  c2.scale(1.3, 1);
  paintCape(c2, s2, a.sway);
  c2.restore();
  const off = p.side ? 0 : 512;
  c2.save();
  c2.clip(new Path2D("M-36 -96H24L28 -19L-8 -3L-38 -17Z"));
  c2.drawImage(s2.regalia, 1346, 77 + off, 182, 371, -39, -105, 70, 103);
  c2.restore();
  c2.restore();
  const joint = move([-65, -32], [-24 - 71 * q - 16 * a.follow, -39 - 34 * q - 10 * a.follow], l);
  const shoulder2 = [-35, -71 + a.shiftY];
  const nearWrist = along(hand, mix(1.5, angle2 * 0.39, l), -15);
  const draw3 = { shoulder: shoulder2, wrist: nearWrist, hand, elbow: joint, angle: angle2, near: true, release: a.follow };
  quiver(c2, s2, a.sway);
  paintArm(c2, s2, draw3);
  helmet(c2, s2, a);
  c2.restore();
  const tip = along(along(grip, lean, 0, -14.49), angle2, 21 * extension);
  return { x: x + d * k * tip[0], y: y + k * tip[1] };
}

// ../../v95/rules.mjs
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
var sum2 = (log) => log.reduce((points, row) => points.map((x, s2) => x + row.pts[s2]), [0, 0]);
var ringName = (r) => r ? r + " 环" : "脱靶";
var mark = (shot) => shot.sight ? ringName(shot.rings) : "未射";
function result(mode2, i, shots) {
  const [a, b] = shots.map((s2) => s2.rings);
  let pts;
  if (mode2 === "classic") {
    const win3 = compare(a, b);
    pts = [+(win3 === "both" || win3 === "left"), +(win3 === "both" || win3 === "right")];
  } else if (mode2 === "speed") {
    const [x, y] = shots.map((s2) => s2.rings >= 7 ? s2.ms : Infinity);
    pts = [+(a >= 7 && x <= y + 50), +(b >= 7 && y <= x + 50)];
  } else pts = shots.map((s2) => bandPoints(i, s2.rings));
  const win2 = pts[0] === pts[1] ? pts[0] ? "both" : "empty" : pts[0] > pts[1] ? "left" : "right";
  const banner = win2 === "both" ? "各得" + (pts[0] === 2 ? "两" : "一") + "灯" : win2 === "empty" ? "无人得灯" : names[win2 === "left" ? 0 : 1] + (mode2 === "speed" && a >= 7 && b >= 7 ? "抢先夺灯" : mode2 === "band" ? "胜此回" : "夺灯");
  return { i, shots, pts, win: win2, banner, a, b };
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

// ../../v96/motion.mjs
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
var targetX = (path5, t) => path5.span * Math.sin(path5.phase + t * path5.rate);
var sightLimit = 2.68;
function freeAim(f, age, dx2 = 0, dy = 0) {
  const a = bearing(f, age, 0, dy);
  return { x: clamp(a.x + dx2, -sightLimit, sightLimit), y: a.y };
}
function steer(dx2, dy, w, h) {
  const move2 = trim(dx2, dy, w, h);
  const span = clamp(Math.min(w * 0.205, h * 0.255), 51, 205);
  const u = clamp((Math.abs(dx2) - 3) / span);
  return { ...move2, x: Math.sign(dx2) * sightLimit * u * (0.82 + 0.18 * u) };
}
function movingOpponent(f, wind2, path5, now, rng = Math.random) {
  const p = partner(f, wind2, rng);
  const lead = duration(f.i) * (0.62 + 0.58 * rng());
  const guess = targetX(path5, now + p.age + lead);
  p.trim = clamp(guess * 0.94 - drift(f.i, wind2) * 0.73 + (rng() - 0.5) * 0.37, -sightLimit, sightLimit);
  return p;
}
function depart(i, aim, age, wind2, path5, now) {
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
    originX: targetX(path5, now)
  };
}
function impact(i, arrow, path5) {
  const seconds = duration(i), end = targetX(path5, arrow.launchTime + seconds);
  const hit2 = rate(i, arrow.y, 0, arrow.x - end), start2 = arrow.originX;
  return {
    ...arrow,
    ...hit2,
    sight: { x: arrow.sight.x - end, y: arrow.sight.y },
    motion: {
      start: start2,
      end,
      delta: end - start2,
      seconds,
      worldSight: arrow.sight.x,
      worldX: arrow.x,
      phase: path5.phase + arrow.launchTime * path5.rate,
      span: path5.span,
      rate: path5.rate
    }
  };
}
function analyse(i, shot) {
  const info3 = breakdown(i, shot);
  if (!shot.motion) return info3;
  const m = shot.motion;
  info3.atRelease = rate(i, shot.sight.y, 0, m.worldSight - m.start);
  const dir = m.delta > 0 ? "右" : "左", amount = Math.abs(m.delta * 10).toFixed(1);
  const turned = Math.cos(m.phase) * Math.cos(m.phase + m.rate * m.seconds) < 0;
  const move2 = amount === "0.0" ? "回到原位" : "向" + dir + "移 " + amount + " 格";
  info3.shift = "箭飞 " + m.seconds.toFixed(2) + " 秒 · 靶" + (turned ? "折返后净" : "") + move2;
  const miss = Math.abs(shot.x * 10).toFixed(1);
  info3.guide = shot.rings === 10 ? "正中红心" : Math.abs(shot.y) > Math.abs(shot.x) ? shot.age < 0.85 ? "弓没拉满，箭落低了" : "落点偏" + (shot.y > 0 ? "低" : "高") + " " + Math.abs(shot.y * 10).toFixed(1) + " 格" : "落点在靶心" + (shot.x < 0 ? "左" : "右") + "侧 " + miss + " 格";
  return info3;
}

// ../../v96/carriage.mjs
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
  const g2 = c2.createLinearGradient(0, 1.85, 0, 2.05);
  for (const [n, col] of [[0, "#251822"], [0.22, "#835435"], [0.44, "#e0ad60"], [0.6, "#603219"], [1, "#201113"]]) g2.addColorStop(n, col);
  c2.fillStyle = "#110f19b8";
  c2.fillRect(-w, 1.99, w * 2, 0.09);
  c2.fillStyle = g2;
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
    c2.fillStyle = g2;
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
  const turn2 = Math.ceil((m.phase - Math.PI / 2) / Math.PI) * Math.PI + Math.PI / 2;
  if (turn2 <= m.phase + m.seconds * m.rate) {
    const edge = m.span * Math.sin(turn2) - m.end;
    lo = Math.min(lo, edge);
    hi = Math.max(hi, edge);
  }
  const left = Math.min(lo - 1.46, shot.sight.x - 0.25, shot.x - 0.25);
  const right = Math.max(hi + 1.46, shot.sight.x + 0.25, shot.x + 0.25);
  const r = Math.min(halfW * 2 / (right - left), halfH / Math.max(1.48, Math.abs(shot.y) + 0.22, Math.abs(shot.sight.y) + 0.22));
  return { x: w * (tall ? 0.5 : 0.278) - (left + right) * r / 2, y: h * (tall ? 0.332 : 0.535), r };
}
function replay(m, time2) {
  if (time2 >= m.seconds) return 0;
  return targetX(m, clamp(time2, 0, m.seconds)) - m.end;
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

// ../../v96/range.mjs
var blue = ["#88f7ff", "#25bfdc", "#00536f"];
var red2 = ["#ffb268", "#ff612d", "#89260f"];
var teams = [blue, red2];
var pi = Math.PI;
var TAU3 = pi * 2;
var smooth2 = (v) => (v = clamp(v), v * v * (3 - 2 * v));
var mix2 = (a, b, q) => a + (b - a) * q;
function line(c2, path5, tint, width = 1) {
  c2.beginPath();
  path5.forEach(([x, y], j) => j ? c2.lineTo(x, y) : c2.moveTo(x, y));
  c2.strokeStyle = tint;
  c2.lineWidth = width;
  c2.stroke();
}
function disc2(c2, x, y, r, fill3, stroke2, w = 1) {
  c2.beginPath();
  c2.arc(x, y, r, 0, TAU3);
  if (fill3) {
    c2.fillStyle = fill3;
    c2.fill();
  }
  if (stroke2) {
    c2.strokeStyle = stroke2;
    c2.lineWidth = w;
    c2.stroke();
  }
}
function glow(c2, x, y, r, tint) {
  const grad2 = c2.createRadialGradient(x, y, 0, x, y, r);
  grad2.addColorStop(0, tint);
  grad2.addColorStop(1, tint.slice(0, 7) + "00");
  c2.fillStyle = grad2;
  c2.fillRect(x - r, y - r, r * 2, r * 2);
}
function gild(c2, x, y, r, idx) {
  const [low, high] = band(idx);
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
  c2.fill();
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
function trace(c2, x, y, r, shot, side, time2) {
  if (!shot?.sight) return;
  const a = [x + r * shot.sight.x, y + r * shot.sight.y], b = [x + r * shot.x, y + r * shot.y];
  const dist = Math.hypot(b[0] - a[0], b[1] - a[1]), tint = side ? "#ff763d" : "#20e8ff";
  const halo2 = clamp(r * 0.076, 6.4, 15), d = Math.min(halo2 * 0.6, Math.max(3, dist * 0.31));
  const diamond2 = Math.min(halo2, Math.max(4.1, dist * 0.405));
  const ink7 = "#07101f";
  c2.save();
  const progress = smooth2(time2 / (shot.motion?.seconds || 0.36));
  const dy = mix2(a[1], b[1], clamp(progress * 2));
  const dx2 = mix2(a[0], b[0], shot.fall > 0.02 ? clamp(progress * 2 - 1) : progress);
  if (dist >= halo2 * 0.95) {
    const bend = [a[0], dy];
    line(c2, [a, bend, [dx2, dy]], ink7, 4.7);
    c2.setLineDash([3, 3]);
    line(c2, [a, bend], "#fff7da", 1.95);
    c2.setLineDash([]);
    line(c2, [bend, [dx2, dy]], tint, 2);
    if (Math.abs(dx2 - a[0]) > halo2 * 2.45) {
      const sign = Math.sign(dx2 - a[0]), mid = (dx2 + a[0]) / 2;
      const chevron = [[mid - sign * 3, dy - 3.5], [mid + sign * 1, dy], [mid - sign * 3, dy + 3.5]];
      line(c2, chevron, ink7, 4.4);
      line(c2, chevron, tint, 2.1);
    }
  }
  const [u, v] = a, k = dist < d + diamond2 + 2 ? Math.max(halo2, (dist + d + 2) * 1.42) : diamond2;
  const outline = [[u, v - k], [u + k, v], [u, v + k], [u - k, v], [u, v - k]];
  line(c2, outline, ink7, 5.2);
  line(c2, outline, "#fff7cd", 2.35);
  if (progress > (shot.motion ? 0.88 : 0.52)) {
    c2.globalAlpha = shot.motion ? smooth2((progress - 0.88) / 0.12) : smooth2((progress - 0.52) / 0.48);
    disc2(c2, b[0], b[1], d + 1.2, "#fff7d9", ink7, 2.55);
    disc2(c2, b[0], b[1], d - 0.52, tint, ink7, 1.05);
  }
  c2.restore();
}
function flight(c2, p, dest, r, idx, clock, from, h) {
  const u = clamp((clock - p.release) / duration(idx));
  const [light3, base, deep] = teams[p.side];
  const trajectory2 = (t) => {
    const depth = 1 + 1.72 * t, v = 2.72 * t / depth;
    const { push, fall } = p.shot;
    return [
      mix2(from.x, dest.x - r * push, v) + r * push * t * v,
      mix2(from.y, dest.y - r * fall, v) + r * fall * t * v - 4 * t * (1 - t) * r * (0.5 + 0.16 * idx) / depth
    ];
  };
  const head = trajectory2(u), back2 = trajectory2(Math.max(u - 0.04, 0));
  const angle2 = Math.atan2(head[1] - back2[1], head[0] - back2[0]);
  const size = clamp(Math.min(h * 0.115, wxWidth * 0.157), 31, 145) / (1 + 2.5 * u);
  const k = Math.min(0.38, u);
  c2.save();
  for (let a = 0; a < 3; a++) {
    const col = [light3, base, light3][a];
    const dir = [0, -1, 1][a];
    for (let j = 0; j < 18; j++) {
      const pt = (t) => {
        const [x, y] = trajectory2(u - (1 - t) * k);
        return [x, y + dir * Math.sin(pi * t) * size * 0.154];
      };
      c2.globalAlpha = (0.12 + 0.85 * j / 17) * (a ? 0.77 : 1);
      line(c2, [pt(j / 18), pt((j + 1) / 18)], col, (a ? 1 : 1.8) + j * size * 5e-3);
    }
  }
  c2.globalAlpha = 1;
  glow(c2, ...head, size * 0.57, base + "cc");
  c2.translate(...head);
  c2.rotate(angle2);
  c2.lineJoin = "round";
  line(c2, [[-size, 0], [0, 0]], deep, size * 0.094);
  line(c2, [[-size, 0], [0, 0]], "#fff5c7", size * 0.047);
  for (const sign of [-1, 1]) {
    c2.fillStyle = base;
    c2.strokeStyle = light3;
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
function halo(c2, from, side, h, clock) {
  const [light3, base] = teams[side];
  const s2 = clamp(h * 0.042, 13, 39);
  glow(c2, from.x, from.y, s2 * 1.44, base + "ac");
  for (let j = 0; j < 6; j++) {
    const t = (clock * 1.52 + j * 0.173) % 1, dist = (1 - t) * s2 * 1.14;
    const a = j * 2.4 + clock * 2;
    disc2(c2, from.x + Math.cos(a) * dist, from.y + Math.sin(a) * dist, s2 * 0.051, light3);
  }
}
function feather(c2, w, h) {
  const wash2 = c2.createLinearGradient(0, 0, 0, h);
  for (const [pos, col] of [[0, "#02112891"], [0.24, "#061f3e26"], [0.36, "#08111a00"], [0.665, "#04121b00"], [0.826, "#011522a8"], [0.94, "#031223e0"], [1, "#020e18f4"]]) wash2.addColorStop(pos, col);
  c2.fillStyle = wash2;
  c2.fillRect(0, 0, w, h);
}
function createRange(canvas, background, portrait, stand, reduced2) {
  let board;
  const c2 = canvas.getContext("2d", { alpha: false });
  let w, h, dpr, small, size, offset, heel, plate, ph, pw, cacheKey = "";
  const cache2 = document.createElement("canvas"), staticC = cache2.getContext("2d", { alpha: false });
  function resize() {
    board ?? (board = makeTarget(stand));
    w = wxWidth;
    h = wxHeight;
    dpr = clamp(devicePixelRatio || 1, 1, Math.min(3, Math.max(1, 2600 / Math.max(w, h))));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    c2.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    c2.lineJoin = "round";
    c2.lineCap = "round";
    small = w / h < 0.94;
    plate = small ? portrait : background;
    const ar = plate.width / plate.height;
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
  function draw3({ clock, players, phase, idx, settled, bot, wind: wind2, mode: mode2, focus, shown, switched, path: path5 }) {
    const elapsed = clock - settled;
    const checking = phase === "judge" || phase === "archive";
    const review = checking ? reduced2 || phase === "archive" ? 1 : smooth2((elapsed - 0.04) / 0.38) : 0;
    const shot = shown?.shots[focus], cam = checking ? inspectView(w, h, shot) : null;
    const t = target(idx);
    const x = checking ? mix2(w * 0.5, cam.x, review) : w * 0.5, baseY = h * ((small ? 0.462 : 0.437) + t.r * 0.1);
    const rr = Math.min(w * 0.118, h * 0.075) * 30 / t.metres;
    const held2 = players.some((p) => p.aim != null && (!bot || !p.side));
    const y = checking ? mix2(baseY, cam.y, review) : baseY;
    const r = checking ? mix2(rr, cam.r, review) : rr;
    const zoom = r / rr;
    const moving = mode2 === "moving";
    const motion = checking && shot?.motion;
    const since = reduced2 ? 10 : Math.min(clock - switched, phase === "archive" ? 10 : elapsed - 0.42);
    const lane = moving ? targetX(path5, clock) : 0;
    const carriage = checking ? mix2(lane, motion ? replay(motion, since) : 0, review) : lane;
    const key4 = [idx, review, mode2, r, x].join(":");
    const stable = review === 0 || review === 1;
    if (stable && key4 === cacheKey) {
      c2.drawImage(cache2, 0, 0, w, h);
    } else {
      drawField(stable ? staticC : c2);
      if (stable) {
        cacheKey = key4;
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
      if (moving) {
        if (!review) track(c3, x, y, r, path5.span);
      } else place(c3, board, x, y, r, review);
      if (mode2 === "band") gild(c3, x, y, r, idx);
    }
    if (review < 0.92) {
      c2.save();
      c2.globalAlpha = 1 - smooth2(review / 0.92);
      const mast = Math.min(w * 0.091, Math.max(rr * 0.97, Math.min(w * 0.086, h * 0.07)));
      const spread = moving ? Math.min(w * 0.426, rr * (path5.span + 1.94) + 0.38 * mast) : Math.min(w * 0.325, rr * 1.59 + mast * 1.52);
      for (const dir of [-1, 1]) {
        const flag2 = moving ? Math.min(mast, w * 0.072) : mast;
        pennant(c2, x + dir * spread * zoom, y + (moving ? 1.56 : 1.845) * r, flag2 * zoom, wind2, reduced2 ? 0 : clock, dir === 1);
      }
      c2.restore();
    }
    if (moving) {
      const cx2 = x + carriage * r;
      place(c2, board, cx2, y, r, review);
      if (review < 0.96) wheels(c2, cx2, y, r, carriage);
    }
    if (!reduced2 && review < 0.1) {
      for (let j = 0; j < 36; j++) {
        const u = (j * 0.737 + clock * 0.018) % 1, v = (j * 0.3337 + clock * 0.025) % 1;
        const dx2 = ((j * 0.663 + clock * 0.027 * Math.sign(wind2)) % 1 + 1) % 1 * w;
        c2.globalAlpha = 0.55 * Math.sin(v * pi);
        disc2(c2, dx2, h * (0.87 - v * 0.58), 0.6 + u * 0.97, j % 2 ? "#ffe693" : "#ffba4c");
      }
      c2.globalAlpha = 1;
    }
    const origins = [];
    for (const p of players) {
      if (review > 0.95) continue;
      c2.save();
      const dir = p.side ? 1 : -1;
      const pos = x + dir * (x - offset) * (1 + review * 1.28);
      const aim = p.aim ?? p.shot?.sight;
      const tx = x + r * (p.shot?.motion?.worldSight ?? aim?.x ?? 0), ty = y + r * (aim?.y || 0);
      origins[p.side] = drawRear(c2, p, { x: pos, y: heel + h * 0.226 * review, size: size * (1 + 0.25 * review), tx, ty, clock, reduced: reduced2 });
      c2.restore();
    }
    for (const p of players) {
      const from = origins[p.side];
      if (!from) continue;
      if (!reduced2 && p.aim != null) halo(c2, from, p.side, size, clock);
      if (p.shot?.aim != null && !p.arrived) {
        if (!p.launchAt) p.launchAt = { x: from.x / w, y: from.y / h };
        flight(c2, p, { x: x + r * p.shot.x, y: y + r * p.shot.y }, r, idx, clock, { x: p.launchAt.x * w, y: p.launchAt.y * h }, h);
      }
    }
    if (held2) for (const p of players) {
      if (!p.aim || bot && p.side) continue;
      sight(c2, x + r * p.aim.x, y + r * p.aim.y, r, p.side);
    }
    feather(c2, w, h);
    if (checking && review === 1) {
      if (motion) formerCentre(c2, x, y, r, motion, since);
      trace(c2, x, y, r, shot, focus, since);
    }
  }
  return { draw: draw3, resize };
}

// ../../camp-loot.mjs
var groups = [["伙房旧物", "封签酒坛,竹饭牌,木汤匙,小盐罐,红绳葫芦,灶火石,麦穗结,小蒸笼"], ["校场拾遗", "旧箭镞,断羽箭,护弓绳,鹿皮指套,磨弦蜡,靶心木片,铜护指,试弓竹尺"], ["营门信物", "哨长铜铃,旧门牌,灯穗结,巡夜木筹,半枚铜钱,旗角布片,传令竹筒,绳轮铁环"], ["马背行囊", "小马蹄铁,鬃毛绳结,皮革水囊,马鞍铜扣,草料香包,磨旧缰绳,银色铃铛,行军地图"], ["山野纪念", "秋叶书签,河滩白石,松果,雪纹石,山雀羽毛,月牙木雕,野花压片,风干松脂"], ["将军藏匣", "飞鸿绣片,银甲小扣,教头手札,封帅印拓,旧弓铭牌,胜场红绸,同袍木像,归营信笺"]];
var TRINKETS = groups.flatMap(([group, names3], g2) => names3.split(",").map((name, i) => ({ id: `relic-${g2}-${i}`, name, group, rarity: i === 7 ? "珍藏" : i >= 5 ? "稀有" : "常见", story: `${group}里留下的${name}。${["伙头兵说，吃饱才有力气把弓拉稳。", "教头没有丢掉它：每一道磨痕，都是练过的证据。", "哨长把它交给你，算是一起守过营门的记号。", "马倌笑着说，跑远了也别忘了回来。", "行军路上偶然拾得，收起来就成了一段记忆。", "没有金银贵重，却有人认真为你留下。"][g2]}` })));
function grantLoot(profile2, eventId, random = Math.random) {
  profile2.loot ?? (profile2.loot = {});
  profile2.lootEvents ?? (profile2.lootEvents = {});
  if (profile2.lootEvents[eventId]) return null;
  const roll = random(), rarity = roll < 0.08 ? "珍藏" : roll < 0.3 ? "稀有" : "常见";
  let pool = TRINKETS.filter((x) => x.rarity === rarity);
  if (Number.isInteger(profile2.lootFocus) && profile2.lootFocus >= 0 && profile2.lootFocus < 7 && eventId.includes("mission-")) {
    pool = TRINKETS.filter((x) => x.id.startsWith("relic-" + profile2.lootFocus + "-") && x.rarity === rarity);
    delete profile2.lootFocus;
  }
  const unseen = pool.filter((x) => !profile2.loot[x.id]);
  if (unseen.length && random() < 0.7) pool = unseen;
  const item = pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
  profile2.loot[item.id] = (profile2.loot[item.id] || 0) + 1;
  profile2.lootEvents[eventId] = item.id;
  profile2.lastLoot = item.id;
  return item;
}
var notes = ["坛口还封着。伙头兵坚持说，等你封帅那天才许开。", "饭牌背面多刻了一横，据说能多领半个馒头。", "柄上有两道牙印。伙头兵拒绝解释。", "盖子总是拧不紧，好在里面装的是盐。", "摇一摇有声音。马倌说不是酒，是他的秘密。", "看着不起眼，雨夜全营都来借它。", "第一年丰收时编的结，绳子比麦穗还新。", "小得只蒸得下一只包子，正好藏私房点心。", "箭尖磨钝了，教头却说这支最值得留。", "只剩半片尾羽，仍倔强地指着远方。", "旧弓上的结，解开后就再也系不出原样。", "比拇指大一圈。前主人说，长大些就合适了。", "闻起来像蜂蜜，千万别拿给伙头兵。", "红漆正中间留着箭孔，算是一份无声的夸奖。", "内侧刻着三道线：稳、准、再稳一点。", "长度不算准，教头用它量的是你有没有偷懒。", "铃声很轻，哨长说足够叫醒一个想家的人。", "门牌换过三次，这块被留下垫过茶杯。", "从旧灯上解下，晒过一天的太阳。", "有一根特别短，因为守夜的人把它当筷子用了。", "另一半在谁手里？营里至少有三种说法。", "边角烧焦了一点，金线却还在发亮。", "信早送到了，竹筒还留着奔跑的声音。", "转起来吱呀响，听久了像有人在哼歌。", "比你的掌心小，是小马第一次换下来的。", "打结的人手很笨，马却一直耐心等着。", "只准装水。至少马倌交给你时是这么说的。", "擦亮之后，居然能照见一只眼睛。", "马闻见就凑过来，你还没想好算不算宝物。", "磨旧的地方恰好贴合手掌。", "铃舌不见了，安静得很有将军气派。", "地图上有个饭碗标记，那是伙头兵添的。", "夹进书里后，整页都像秋天。", "摸起来温凉，适合握在手里等风停。", "鳞片里藏着一颗很努力也没掉出来的松子。", "纹路像雪花，却怎么捂都不会化。", "羽毛很轻，留下它的人说可以当书签。", "教头刻到一半觉得不像月亮，于是送给了你。", "颜色淡了，采花那天的好天气还记得。", "透着光看，里面像藏着一小片夕阳。", "针脚歪了一处。绣的人说那是飞鸿转弯。", "铠甲修补过，这枚扣子终于能歇一歇。", "第一行只有两个字：别急。后面全是画歪的靶。", "印泥还很鲜红，摸的时候要小心。", "名字留白，等你亲手写上去。", "系在弓上会飘，教头说练习时先解下来。", "木像眉毛画得太粗，大家却都说像你。", "信封里没写大道理，只有一句：记得回来吃饭。"];
TRINKETS.forEach((item, i) => item.story = notes[i]);
var borderNames = ["运粮铜符", "巡边卷图", "传令皮囊", "粮车木模", "霜纹箭镞", "守关绣章", "边关赏功章", "封口家书"];
var borderStories = ["铜符碰在车辕上叮当响，是粮车归营的声音。", "每折一道，都记着巡过的一段路。", "皮面磨白了，送过的消息却从未耽搁。", "老周刻的，车上永远有吃不完的粮。", "在风口捡回，箭尖还带着晨霜。", "针脚整齐，阿雀说她拆了三回才满意。", "不必戴给别人看，你自己知道这一程的分量。", "信里只问饭够不够吃，并没有问你立了多少功。"];
borderNames.forEach((name, i) => TRINKETS.push({ id: "relic-6-" + i, name, group: "边关行记", rarity: i === 7 ? "珍藏" : i >= 5 ? "稀有" : "常见", story: borderStories[i], art: "art/relics-border-v6.webp", rect: [i % 4 * 384, Math.floor(i / 4) * 512, 384, 512] }));

// ../../v8/finds.mjs
var marks = [
  ["连珠玉", "一箭命中三个目标"],
  ["天际羽", "精准命中，目标在画面最右两成"],
  ["回锋印", "在反击最后四分之一时间内格挡"]
];
var completeShelf = (p) => TRINKETS.every((t) => p.loot?.[t.id] > 0);
function discover(p, shot) {
  var _a;
  const found = (_a = p.v8).marks ?? (_a.marks = {});
  const newNames = [];
  [shot.hits >= 3, shot.far && shot.perfect, shot.lateBlock].forEach((ok, i) => {
    if (ok && !found[i]) {
      found[i] = true;
      newNames.push(marks[i][0]);
    }
  });
  return newNames;
}
function firstLoot(p, event, index, lap) {
  if (!lap && index <= 14 && index % 2 === 0 && !Number.isInteger(p.lootFocus)) {
    const item = TRINKETS.slice(0, 8).find((t) => !p.loot?.[t.id]);
    if (item && !p.lootEvents?.[event]) {
      p.loot ?? (p.loot = {});
      p.lootEvents ?? (p.lootEvents = {});
      p.loot[item.id] = 1;
      p.lootEvents[event] = p.lastLoot = item.id;
      return item;
    }
  }
  return grantLoot(p, event);
}

// ../../loadout-summary.mjs
var PRESETS = [{ id: "steady", name: "稳射", note: "放慢蓄力，留出调整时间。", items: ["steady", "broad", "guard"], arrow: "heavy" }, { id: "swift", name: "追风", note: "更快出箭，也更考验松手时机。", items: ["swift", "wind"], arrow: "light" }, { id: "rider", name: "骑射", note: "收住马步起伏，稳住手腕。", items: ["steady", "wind", "guard", "saddle"], arrow: "heavy" }];

// ../../v8/gear.mjs
var windowBonus = [0, 0.12, 0.2, 0.28];
var cloudRide = [0, 6, 9, 12];
var cloudWind = [0, 5, 8, 10];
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
var rank = (n) => Number.isSafeInteger(n) && n > 0 ? Math.min(n, 3) : 0;
function canPay(p, cost) {
  const a = p.armory;
  return cost != null && Number.isSafeInteger(a?.balance) && a.balance >= cost && (a.ledger == null || Array.isArray(a.ledger));
}
function spend(a, cost, label) {
  a.balance -= cost;
  a.ledger.unshift({ label, amount: -cost, at: Date.now() });
  if (a.ledger.length > 60) a.ledger.length = 60;
  return true;
}
function buy2(p, id) {
  const g2 = catalog.get(id);
  if (!g2 || p.armory?.items?.[id] || !canPay(p, g2.price)) return false;
  if (GOODS.includes(g2)) return buy(p, id);
  const a = account(p);
  a.items[id] = 1;
  a.equipped[g2.slot] = id;
  return spend(a, g2.price, "购入 · " + g2.name);
}
function upgrade2(p, id) {
  const g2 = catalog.get(id);
  if (!g2) return false;
  const cost = upgradePrice(p.armory?.items?.[id]);
  if (!canPay(p, cost)) return false;
  if (GOODS.includes(g2)) return upgrade(p, id);
  const a = account(p);
  a.items[id]++;
  return spend(a, cost, "强化 · " + g2.name + " " + a.items[id] + "阶");
}
function equip(p, id) {
  const g2 = catalog.get(id);
  if (!g2 || !rank(p.armory?.items?.[id])) return false;
  const a = account(p);
  if (a.equipped[g2.slot] === id) delete a.equipped[g2.slot];
  else a.equipped[g2.slot] = id;
  return true;
}
function loadout2(p, competitive = false) {
  const out = {};
  if (competitive) return out;
  const a = p.armory;
  for (const g2 of GOODS2) {
    const level2 = rank(a?.items?.[g2.id]);
    if (level2 && a.equipped?.[g2.slot] === g2.id) out[g2.id] = level2;
  }
  return out;
}
function cloudEffect(b, n) {
  if (n) {
    if (b.mounted) b.rideAmplitude *= 1 - cloudRide[n] / 100;
    b.windScale *= 1 - cloudWind[n] / 100;
  }
  return b;
}
function applyLoadout2(b, s2) {
  if (s2.competitive || s2.trialSeed) return b;
  applyLoadout(b, s2);
  return cloudEffect(b, rank(s2.loadout?.cloud));
}
function defense(p, competitive = false) {
  const l = loadout2(p, competitive);
  return { health: 3 + (l.helm || 0), bounce: l.mail || 0, blast: l.plate || 0, bounceTime: windowBonus[l.scale || 0], blastTime: windowBonus[l.plume || 0] };
}
var PRESETS2 = [
  ...PRESETS,
  { id: "counter", name: "防反", note: "延长格挡，抵挡反弹伤害。", items: ["steady", "broad", "scale", "cloud", "mail", "helm"], arrow: "heavy" },
  { id: "blast", name: "防爆", note: "防备爆炸，留出格挡时间。", items: ["swift", "wind", "guard", "saddle", "plate", "plume"], arrow: "light" }
];

// ../../v8/tack.mjs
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
function shape(c2, d, fill3, stroke2, w = 1) {
  const curve = new Path2D(d);
  if (fill3) {
    c2.fillStyle = fill3;
    c2.fill(curve);
  }
  if (stroke2) {
    c2.strokeStyle = stroke2;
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
  const cy2 = (t + b) * 0.5 - 13;
  nail(c2, x + 1, y + 10, 2.6);
  boss(c2, p, mid + 2, cy2, size, 1.15);
  for (let i = 0; i < 3; i++) nail(c2, mid + (i - 1) * 6, cy2 + 10, 1.2);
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
  const canvas = document.createElement("canvas");
  canvas.width = 824;
  canvas.height = 560;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(2, 0, 0, 2, -200, -1272);
  draw(ctx, anchors, mount2 === "cloud" ? jade : oxblood, Number(rider), s2.tier, pose);
  c2.drawImage(canvas, 512 * pose + 100, 636, 412, 280);
}

// ../../v8/roots.mjs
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
  const { tier: t, character, sheet } = s2;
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
  m.drawImage(sheet, x, y, w, h, dx2, dy, dw, dh);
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
    const line4 = new Path2D(t === 4 ? "M306 702Q340 746 431 754" : t === 1 ? "M309 707Q343 757 432 755" : "M322 708Q353 755 438 752");
    c2.lineCap = "round";
    c2.lineWidth = 5;
    c2.strokeStyle = "#2b1a17";
    c2.stroke(line4);
    c2.lineWidth = 2.5;
    c2.strokeStyle = t === 4 ? "#59566a" : "#7b4d33";
    c2.stroke(line4);
    c2.restore();
  }
}
var cache = /* @__PURE__ */ new WeakMap();
function compose(s2) {
  const { mounted, character, tier, sheet } = s2;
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
  c2.drawImage(sheet, -col * 512, 0, 1536, 1024);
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

// ../../v8/headgear.mjs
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
  c2.save();
  mount(c2, s2, eyeX, eyeY);
  inner ?? (inner = new Path2D("M213 228 Q223 145 295 142 Q355 149 384 195 C410 211 432 236 425 262 Q424 251 417 244 Q424 265 411 278 Q416 273 416 266 Q415 283 408 291 Q409 280 406 279 Q403 297 393 313 L444 453 H230 Z"));
  c2.beginPath();
  for (const [op, ...args] of inner.ops) c2[op](...args);
  c2.restore();
  c2.clip();
}
function paintHeadgear(c2, s2, eyeX, eyeY) {
  if (!fitted(s2)) return;
  c2.save();
  mount(c2, s2, eyeX, eyeY);
  c2.drawImage(s2.regalia, 0, s2.gear.helmet === "plume" ? 60 : 572, 435, 355, 0, 0, 435, 355);
  c2.restore();
}

// ../../v8/portrait.mjs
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
  const red3 = col === "plume", blue2 = col === "helm";
  const fabric = blue2 ? "#345aa1" : red3 ? "#bc2221" : "#763128";
  const shine = blue2 ? "#a9d8ff" : red3 ? "#ffae58" : "#efb781";
  const dark2 = blue2 ? "#131c50" : red3 ? "#471320" : "#36181a";
  c2.save();
  c2.translate(x, y);
  for (let i = 0; i < 5; i++) {
    const drift2 = 13 * Math.sin(t * 2.6 + i * 0.61);
    const tip = -107 - 9 * i - 5 * sway;
    const end = 66 + 17 * i + drift2 - 47 * sway;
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
function stream(c2, x, y, span, rise3, a, b, t, w, fg, shadow, glint) {
  c2.save();
  c2.translate(x, y);
  const at = (i, h) => {
    const u = i / 16, wind2 = u * Math.sin(t * 3.1 - 5 * u + a);
    return [-u * span, Math.sin(u * 2.7) * b + wind2 * 11 + u * rise3 + u * u * 10 * Math.sin(8 * u - t * 3.6) + h * w * (0.55 + u * 0.47)];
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
  const unit2 = 1 / scale;
  c2.scale(unit2, unit2);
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

// ../../v8/figure.mjs
var gilded = /* @__PURE__ */ new WeakMap();
function goldAtlas(sheet) {
  if (!gilded.has(sheet)) {
    const canvas = document.createElement("canvas");
    canvas.width = sheet.width;
    canvas.height = sheet.height;
    const c2 = canvas.getContext("2d");
    c2.drawImage(sheet, 0, 0);
    const im = c2.getImageData(0, 0, canvas.width, canvas.height), d = im.data;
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
    gilded.set(sheet, canvas);
  }
  return gilded.get(sheet);
}
function wardrobe(p) {
  const valid3 = loadout2(p), look = {};
  for (const g2 of GOODS2) if (valid3[g2.id]) look[g2.slot] = g2.id;
  if (p.v8?.sun && completeShelf(p)) look.sun = true;
  return look;
}
function sheetFor(s2) {
  const key4 = ["recruit", "general", "silver", "ranger", "winter"][s2.tier];
  const version = s2.character === "male" || s2.tier >= 3 ? 5 : s2.tier === 1 ? 2 : 1;
  return "art/" + key4 + "-" + s2.character + "-v" + version + ".webp";
}
async function dress(s2, imageFor) {
  const [sheet, campaign, regalia, archery] = await Promise.all([
    imageFor(sheetFor(s2)),
    imageFor("assets/armour-campaign-v1.webp"),
    imageFor("assets/armour-regalia-v1.webp"),
    imageFor("assets/bow-hands-v1.webp")
  ]);
  Object.assign(s2, { sheet, campaign, regalia, archery });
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
  const trim2 = s2.gear.arrow === "wind" ? "#a9edff" : s2.gear.arrow === "broad" ? "#ffc156" : "#ffedc1";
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
    vanes.addColorStop(0.46, side === 1 ? "#a33c2a" : trim2);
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
    c2.fillStyle = side === 1 ? "#685257" : trim2;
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

// ../../v8/suits.mjs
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

// wx-twin.mjs
var glyphs = "一二三四五";
var team = ["#94efff", "#ffab7a"];
var gold2 = "#ffda92";
var paper = "#fff2d8";
var mist = "#bfced2";
var inside = (r, x, y) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
async function createTwin(env) {
  const { cv: cv2, c: c2, W: W2, H: H2, top: top2, foot: foot3, image: image2, home: home2, sound: sound2, saveCard: saveCard2, ui: ui2 } = env;
  const { txt: txt2, btn: btn2, hit: hit2, panel: panel2, line: line4 } = ui2;
  const players = ["mail", "plate"].map((kit, side) => ({
    round: {
      ...createRound(0),
      chapter: 11,
      weather: "night",
      form: "twin",
      character: side ? "male" : "female",
      tier: side ? 3 : 1,
      gear: { ...samples[kit] }
    },
    side,
    ghost: null,
    cancel: false
  }));
  const [background, portrait, stand] = await Promise.all([
    image2("assets/range-960.webp"),
    image2("assets/mobile-960.webp"),
    image2("assets/stand-960.webp"),
    ...players.map((p) => dress(p.round, image2))
  ]);
  const art2 = createRange(cv2, background, portrait, stand, false);
  art2.resize();
  let phase = "ready", mode2 = "moving", pause = false, hidden2 = false, bot = false;
  let clock = 0, spent = 0, idx = 0, field2, path5, wind2, opponent, delay;
  let log = [], shown = null, focus = 0, switched = 0, settled = 0;
  const moving = () => mode2 === "moving";
  const aimAt2 = (p) => (moving() ? freeAim : bearing)(field2, p.chargeAge, p.dx, p.dy);
  function initRound(keepWeather = false) {
    spent = settled = 0;
    delay = mode2 === "speed" ? 0.065 + Math.random() * 0.29 : 0.55 + Math.random() * 0.97;
    if (!keepWeather) {
      field2 = conditions(idx);
      path5 = rail(idx);
    }
    wind2 = windAt(field2, 0);
    opponent = null;
    for (const p of players) {
      Object.assign(p, {
        aim: null,
        dx: 0,
        dy: 0,
        launchAt: null,
        shotAim: 0,
        pid: null,
        age: 0,
        chargeAge: 0,
        held: 0,
        release: -10,
        after: null,
        shot: null,
        arrived: false,
        landed: null
      });
      p.round.projectile = null;
    }
  }
  function lobby() {
    phase = "ready";
    bot = false;
    idx = focus = 0;
    log = [];
    shown = null;
    initRound();
  }
  function start2(single) {
    const preview = phase === "ready";
    phase = "round";
    bot = single;
    idx = focus = 0;
    log = [];
    shown = null;
    initRound(preview);
    sound2("lantern");
  }
  function hold(p, id, x = 0, y = 0) {
    if (p.shot || p.pid !== null) return;
    p.pid = id;
    p.originX = x;
    p.originY = y;
    p.begin = clock;
    p.age = p.chargeAge = p.dx = p.dy = 0;
    p.aim = aimAt2(p);
    sound2("draw");
  }
  function abort(p) {
    p.pid = null;
    p.aim = null;
  }
  function launch2(p) {
    if (p.pid === null || p.shot) return;
    const arrow = moving() ? depart(idx, p.aim, p.chargeAge, wind2, path5, clock) : release(idx, p.aim, p.chargeAge, wind2);
    p.shot = { ...arrow, ms: Math.round(spent * 1e3) };
    p.shotAim = p.aim.y;
    p.held = p.chargeAge;
    p.release = clock;
    p.round.projectile = { u: 0, wind: wind2, aim: p.aim };
    abort(p);
    sound2("release");
  }
  function actor2(p) {
    const auto = bot && p.side, arrow = p.round.projectile;
    if (arrow) {
      arrow.u = Math.min(1, (clock - p.release) / duration(idx));
      if (arrow.u === 1) {
        if (moving()) p.shot = impact(idx, p.shot, path5);
        p.round.projectile = null;
        p.arrived = true;
        p.landed = clock;
        sound2(p.shot.rings ? "hit" : "miss");
      }
      return;
    }
    if (p.shot) return;
    if (spent >= clockLimit) {
      abort(p);
      p.shot = { rings: 0, tip: "未出箭" };
      p.arrived = true;
      return;
    }
    if (auto && spent > delay && p.pid === null) {
      opponent = moving() ? movingOpponent(field2, wind2, path5, clock) : opponentPlan(field2, wind2, mode2);
      hold(p, "bot");
    }
    if (p.pid === null) return;
    p.age = p.chargeAge = clock - p.begin;
    if (auto) p.dx = opponent.trim * clamp(p.age / 0.76);
    p.aim = aimAt2(p);
    if (auto && p.age >= opponent.age) launch2(p);
  }
  function inspect(i, archive = false, side = 0) {
    shown = log[i];
    focus = side;
    settled = switched = clock;
    phase = archive ? "archive" : "judge";
  }
  function step2(dt) {
    clock += dt;
    if (phase === "round") {
      spent += dt;
      wind2 = windAt(field2, spent);
      players.forEach(actor2);
      if (players.every((p) => p.arrived)) {
        log.push(result2(mode2, idx, players.map((p) => p.shot)));
        inspect(idx);
        if (shown.win !== "empty") sound2("clear");
      }
    }
    for (const p of players) p.after = clock - p.release < 0.74 ? clock - p.release : null;
  }
  function advance2() {
    if (pause || !shown || phase !== "judge" && phase !== "archive") return;
    if (shown.i === 4) {
      if (phase === "judge") sound2("over");
      phase = "end";
    } else if (phase === "archive") inspect(shown.i + 1, true, focus);
    else if (phase === "judge") {
      idx++;
      phase = "round";
      shown = null;
      initRound();
    }
  }
  function save() {
    if (phase !== "end") return;
    const rowsFor = (side) => log.map(({ shots, pts, i }) => {
      const shot = shots[side];
      return { pts: pts[side], title: mark(shot), seconds: shot.sight ? shot.ms / 1e3 : null, goal: goal(i), shot };
    });
    const seed = new Date(Date.now() + 288e5).toISOString().slice(0, 10);
    return saveCard2(makeCard({ city: background, seed, other: rowsFor(0), rows: rowsFor(1), bot, mode: mode2 }));
  }
  function paused() {
    pause = true;
    players.forEach(abort);
  }
  const cx2 = W2 / 2, margin = Math.min(W2 * 0.042, 20), gap = Math.min(W2 * 0.022, 10);
  const inner2 = W2 - 2 * margin, half = (inner2 - gap) / 2;
  const actionH = clamp(H2 * 0.063, 41, 56), actionY = foot3 - actionH - 3;
  const pair = (y, h) => [0, 1].map((i) => ({ x: margin + (half + gap) * i, y, w: half, h }));
  const pads = pair(actionY, actionH);
  const reviewY = H2 * 0.556, reviewH = actionY - reviewY - gap;
  const reviews = pair(reviewY + reviewH * 0.145, clamp(reviewH * 0.19, 39, 55));
  function touch(type, id, x, y) {
    if (phase !== "round" || pause || hidden2) return;
    const active = players.find((p) => p.pid === id);
    if (type === "start") {
      if (active || id == null) return;
      const i = pads.findIndex((r) => inside(r, x, y));
      if (i < 0 || i === 1 && bot) return;
      hold(players[i], id, x, y);
    } else if (active) {
      if (type === "cancel") {
        abort(active);
        return;
      }
      if (type === "move" && Number.isFinite(x) && Number.isFinite(y)) {
        const move2 = (moving() ? steer : trim)(x - active.originX, y - active.originY, W2, H2);
        active.dx = move2.x;
        active.dy = move2.y;
        active.aim = aimAt2(active);
      } else if (type === "end") launch2(active);
    }
  }
  const size = clamp(W2 / 390, 0.85, 1.24), navH = clamp(H2 * 0.046, 34, 40);
  const menuW = clamp(W2 * 0.168, 56, 80), navY = top2 + navH / 2;
  const label = (s2, x, y, pt, tint = paper, width = inner2) => txt2(s2, x, y, Math.round(pt * size), tint, width);
  function wash2(y0, y1, alpha) {
    const grad2 = c2.createLinearGradient(0, y0, 0, y1);
    grad2.addColorStop(0, "rgba(3,16,30," + alpha + ")");
    grad2.addColorStop(1, "rgba(3,16,30,0)");
    c2.fillStyle = grad2;
    c2.fillRect(0, Math.min(y0, y1), W2, Math.abs(y1 - y0));
  }
  function pairButton(r, s2, fn, style2) {
    btn2(s2, r.x, r.y, r.w, r.h, fn, style2);
  }
  function diamond2(x, y, r, fill3, stroke2) {
    c2.beginPath();
    c2.moveTo(x - r, y);
    c2.lineTo(x, y + r);
    c2.lineTo(x + r, y);
    c2.lineTo(x, y - r);
    c2.closePath();
    if (fill3) {
      c2.fillStyle = fill3;
      c2.fill();
    }
    c2.strokeStyle = stroke2;
    c2.lineWidth = 1.45;
    c2.stroke();
  }
  function header() {
    const review = phase === "judge" || phase === "archive";
    const title = review ? "第" + glyphs[shown.i] + "回 · " + phases[shown.i] + " 验靶" : phase === "ready" ? "双弓争灯" : modes2[mode2].name;
    wash2(0, navY + navH * 1.4, 0.39);
    btn2("首页", margin, top2, menuW, navH, home2, "ghost");
    label(title, cx2, navY, review ? 22 : phase === "ready" ? 32 : 26, gold2, inner2 - menuW * 2 - 10);
    const archive = phase === "archive";
    btn2(
      archive ? "回战果" : phase === "round" ? "暂停" : "规则",
      W2 - margin - menuW,
      top2,
      menuW,
      navH,
      archive ? () => {
        phase = "end";
      } : paused,
      "ghost"
    );
  }
  function setup() {
    const y = top2 + navH + clamp(H2 * 0.027, 9, 28), w = (inner2 - 3 * gap * 0.47) / 4, h = clamp(H2 * 0.056, 37, 48);
    Object.keys(modes2).forEach((key4, i) => {
      btn2(modes2[key4].name, margin + (w + gap * 0.47) * i, y, w, h, () => {
        mode2 = key4;
      }, key4 === mode2 ? "gold" : "navy");
    });
    label(modes2[mode2].intro, cx2, y + h + 21, 17, gold2);
    wash2(H2, actionY - 64, 0.75);
    label(moving() ? "看风旗，瞄在靶子前面 · 拖动调弓" : "看旗辨风 · 按住拉弓，松手出箭", cx2, actionY - 20, 16, gold2);
    pairButton(pads[0], "单人战副将", () => start2(true), "blue");
    pairButton(pads[1], "双人同屏", () => start2(false), "red");
  }
  function hud() {
    const y = top2 + navH + gap, h = clamp(H2 * 0.096, 64, 83), sums = sum2(log);
    const remaining = Math.max(0, Math.ceil(clockLimit - spent));
    const timer = mode2 === "speed" ? "已用 " + Math.min(spent, clockLimit).toFixed(1) : "余 " + remaining;
    panel2(margin, y, inner2, h, 0.78);
    for (const p of players) {
      const i = p.side, x = margin + inner2 * (i ? 0.864 : 0.136);
      label(names[i], x, y + h * 0.3, 17, team[i], inner2 * 0.22);
      label(sums[i] + " 灯", x, y + h * 0.72, 19, paper, inner2 * 0.22);
    }
    label("第" + glyphs[idx] + "回 · " + phases[idx] + "　" + timer + " 秒", cx2, y + h * 0.22, 16, remaining < 4 ? team[1] : gold2, inner2 * 0.54);
    const level2 = Math.abs(wind2) < 2 ? "微风" : Math.abs(wind2) < 3.5 ? "和风" : "劲风";
    const goalText = mode2 === "band" ? "　射" + goal(idx) : mode2 === "speed" ? "　抢七环" : moving() ? "　箭飞 " + duration(idx).toFixed(2) + " 秒" : "";
    label(level2 + (wind2 < 0 ? "向左" : "向右") + goalText, cx2, y + h * 0.52, 14, paper, inner2 * 0.54);
    for (let i = 0; i < 5; i++) {
      const mark2 = log[i]?.win, col = mark2 === "left" ? team[0] : mark2 === "right" ? team[1] : mark2 === "both" ? gold2 : mark2 ? "#677986" : null;
      diamond2(cx2 + (i - 2) * 19 * size, y + h * 0.82, (i === idx ? 5 : 3.8) * size, col, i === idx ? gold2 : col || "#8d989f");
    }
    wash2(H2, actionY - 65, 0.73);
    const pulling = players.some((p) => p.aim && (!bot || !p.side));
    const message = pulling ? "拖动调弓 · 松手出箭" : players.every((p) => p.shot) ? "箭已离弦" : bot ? players[0].shot ? "等待副将出箭" : "按住左侧拉弓 · 拖动调弓" : "各按一侧拉弓 · 拖动调弓";
    label(message, cx2, actionY - 20, 16, gold2);
    for (const p of players) {
      const i = p.side, auto = bot && i;
      const status2 = p.shot ? p.arrived ? p.shot.sight ? "已射" : "未出箭" : "出箭" : p.aim ? p.age < 0.85 ? "引弓" : p.age < 2.8 ? "持弓" : "手颤" : auto ? "就位" : "拉弓";
      const pad = pads[i];
      pairButton(pad, (auto ? "副将" : names[i]) + status2, null, p.shot ? "navy" : i ? "red" : "blue");
      if (p.aim) {
        const x = pad.x + pad.w * 0.15, y2 = pad.y + pad.h * 0.82;
        line4(x, y2, x + pad.w * 0.7 * clamp(p.age / 0.85), y2, p.age >= 2.8 ? team[1] : team[i], 2);
      }
    }
  }
  function reviewSlot(r, side) {
    const { x, y, w, h } = r, shot = shown.shots[side], selected = focus === side;
    const timer = mode2 === "speed" && shot.sight ? (shot.ms / 1e3).toFixed(3) + " 秒　" : "";
    const light3 = c2.createLinearGradient(x, y, x, y + h);
    light3.addColorStop(0, side ? "#79341f" : "#18556b");
    light3.addColorStop(1, side ? "#391e19" : "#0c2e40");
    c2.fillStyle = selected ? light3 : "rgba(6,25,39,.92)";
    c2.fillRect(x, y, w, h);
    c2.strokeStyle = selected ? team[side] : "#7a7564";
    c2.lineWidth = selected ? 1.4 : 1;
    c2.strokeRect(x, y, w, h);
    label(names[side] + "　" + mark(shot), x + w * 0.5, y + h * 0.34, 18, team[side], w - 8);
    label(timer + "+" + shown.pts[side] + " 灯", x + w * 0.5, y + h * 0.73, 14, paper, w - 8);
    hit2(x, y, w, h, () => {
      focus = side;
      switched = clock;
    });
  }
  function recap() {
    const shot = shown.shots[focus], details = analyse(shown.i, shot);
    const banner = (mode2 === "band" ? "金环 · " + goal(shown.i) + "　" : mode2 === "speed" ? "抢七环　" : "") + shown.banner;
    const y = reviews[0].y, h = reviews[0].h;
    const shade = c2.createLinearGradient(0, H2 * 0.506, 0, reviewY);
    shade.addColorStop(0, "rgba(4,20,33,0)");
    shade.addColorStop(1, "rgba(4,20,33,.91)");
    c2.fillStyle = shade;
    c2.fillRect(0, H2 * 0.506, W2, H2 * 0.494);
    if (shot.motion) {
      const w = clamp(W2 * 0.254, 84, 120), rh = clamp(reviewH * 0.116, 32, 40);
      const x = cx2 + gap;
      const mid = y - rh / 2 - gap * 0.8;
      label(banner, cx2 - w * 0.55, mid, 21, gold2, inner2 * 0.46);
      btn2("重看移靶", x, mid - rh * 0.5, w, rh, () => {
        switched = clock;
      }, "ghost");
    } else label(banner, cx2, (y + reviewY) * 0.5, 21, gold2);
    reviews.forEach(reviewSlot);
    const a = y + h, b = actionY - a;
    if (details) {
      const stats = [["松手瞄点", details.atRelease.rings], ["无风落点", details.still.rings], ["实际落点", shot.rings]];
      stats.forEach(([name, rings], i) => {
        const x = margin + inner2 * (i + 0.5) / 3, cy2 = a + b * 0.175, col = i === 2 ? team[focus] : paper;
        if (i) line4(x - inner2 / 6, a + b * 0.11, x - inner2 / 6, a + b * 0.39, "rgba(233,209,162,.3)");
        if (i === 0) diamond2(x - size * 34, cy2, 5 * size, null, paper);
        if (i === 2) {
          c2.beginPath();
          c2.arc(x - size * 34, cy2, 4.5 * size, 0, Math.PI * 2);
          c2.fillStyle = team[focus];
          c2.fill();
          c2.strokeStyle = paper;
          c2.lineWidth = 1.2;
          c2.stroke();
        }
        label(name, x + (i === 1 ? 0 : 6 * size), cy2, 15, col, inner2 * 0.23);
        label(ringName(rings), x, a + b * 0.345, 21, col, inner2 * 0.28);
      });
      const offsets = details.wind + "　" + details.drop;
      label(shot.motion ? details.shift : offsets, cx2, a + b * 0.555, 16, gold2);
      label(shot.motion ? offsets : "一格为一环宽 · 无风落点已计下坠", cx2, a + b * 0.715, 15, shot.motion ? gold2 : mist);
      label(details.guide || details.hint, cx2, a + b * 0.865, 15, mist);
    } else {
      label("未出箭 · 本回超时", cx2, a + b * 0.4, 19, gold2);
      label("没有瞄点或落点记录", cx2, a + b * 0.65, 15, mist);
    }
    const archive = phase === "archive";
    if (archive && shown.i > 0) pairButton(pads[0], "上一回", () => inspect(shown.i - 1, true, focus), "navy");
    const next = shown.i < 4 ? "下一回" : archive ? "回到战果" : "查看战果";
    pairButton(archive && shown.i > 0 ? pads[1] : { ...pads[0], x: cx2 - half / 2 }, next, advance2, "red");
  }
  function summary() {
    const [a, b] = sum2(log), won = a > b ? 0 : 1;
    const winner = a === b ? "平分秋色" : names[won] + "获胜";
    const y = top2 + navH + gap * 2, endButtons = pair(actionY - actionH - gap, actionH);
    const h = endButtons[0].y - y - gap * 1.75;
    panel2(margin, y, inner2, h, 0.88);
    label(winner, cx2, y + h * 0.1, 29, gold2);
    label(a + " 灯　对　" + b + " 灯", cx2, y + h * 0.21, 23, paper);
    const sideX = [cx2 - inner2 * 0.295, cx2 + inner2 * 0.295];
    sideX.forEach((x, i) => {
      const total = log.reduce((n, row) => n + row.shots[i].rings, 0);
      label(names[i] + " · " + total + " 环", x, y + h * 0.323, 16, team[i], inner2 * 0.35);
    });
    label("距离", cx2, y + h * 0.323, 14, mist);
    line4(margin + 14, y + h * 0.381, W2 - margin - 14, y + h * 0.381, "rgba(243,206,146,.5)");
    log.forEach((row, i) => {
      const mid = y + h * (0.448 + 0.116 * i);
      label(phases[i], cx2, mid, 15, mist);
      sideX.forEach((x, j) => {
        const text = mark(row.shots[j]) + "　+" + row.pts[j] + "灯";
        label(text, x, mid, 16, row.pts[j] ? team[j] : paper, inner2 * 0.35);
      });
      if (i < 4) line4(margin + 14, mid + h * 0.057, W2 - margin - 14, mid + h * 0.057, "rgba(235,203,156,.16)");
    });
    pairButton(endButtons[0], "逐箭复盘", () => inspect(0, true), "blue");
    pairButton(endButtons[1], "存战报", save, "gold");
    pairButton(pads[0], "换赛制", lobby, "navy");
    pairButton(pads[1], "再来一局", () => start2(bot), "red");
  }
  function rules() {
    c2.fillStyle = "rgba(1,10,21,.68)";
    c2.fillRect(0, 0, W2, H2);
    const width = inner2 - 34, fs = Math.floor(clamp(width / 19, 14, 20));
    const text = [
      "五回从三十米射到五十米，每回十秒，每人一箭。红心十环，压线计内环。五回后灯多者胜。",
      modes2[mode2].rules,
      "按住拉弓，拖动调弓，松手出箭。验靶时可切换两人，空心菱形是松手瞄点，实心圆是实际落点。一格为一环宽。"
    ];
    const lines = [];
    const count = Math.floor(width / fs);
    for (const paragraph of text) {
      let s2 = paragraph;
      while (s2) {
        let n = count;
        if (s2[n] && "，。、』）".includes(s2[n])) n--;
        lines.push(s2.slice(0, n));
        s2 = s2.slice(n);
      }
    }
    const span = foot3 - top2, bar = actionH + 38, head = 63;
    const leading = Math.min(fs * 1.66, (span - bar - head) / lines.length);
    const h = bar + head + lines.length * leading, y = top2 + (span - h) / 2;
    panel2(margin, y, inner2, h, 0.97);
    label(modes2[mode2].name + " · " + (phase === "round" ? "已暂停" : "规则"), cx2, y + 32, 23, gold2);
    lines.forEach((s2, i) => txt2(s2, cx2, y + head + leading * (i + 0.5), Math.min(fs, Math.floor(leading * 0.82)), paper, width));
    const w = (width - gap) / 2;
    btn2("首页", cx2 - gap / 2 - w, y + h - 17 - actionH, w, actionH, home2, "navy");
    btn2(phase === "round" ? "继续" : "知道了", cx2 + gap / 2, y + h - 17 - actionH, w, actionH, () => {
      pause = false;
    }, "red");
  }
  function frame3(dt) {
    if (hidden2) return;
    if (!pause) step2(clamp(dt, 0, 0.05));
    c2.save();
    art2.draw({ clock, players, phase, idx: phase === "archive" ? shown.i : idx, settled, bot, wind: wind2, mode: mode2, focus, shown, switched, path: path5 });
    c2.restore();
    c2.setTransform(cv2.width / W2, 0, 0, cv2.height / H2, 0, 0);
    c2.save();
    if (pause) rules();
    else {
      header();
      if (phase === "ready") setup();
      else if (phase === "round") hud();
      else if (phase === "end") summary();
      else recap();
    }
    c2.restore();
  }
  function hide() {
    hidden2 = true;
    if (phase === "round") paused();
  }
  function show() {
    hidden2 = false;
  }
  function debug() {
    return {
      phase,
      mode: mode2,
      idx,
      log,
      bot,
      pause,
      spent,
      clock,
      wind: wind2,
      shown,
      focus,
      switched,
      pads,
      reviews,
      players: players.map((p) => ({ pid: p.pid, shot: !!p.shot, aim: p.aim, arrived: p.arrived }))
    };
  }
  lobby();
  return { frame: frame3, touch, hide, show, debug };
}

// ../lantern-701/public/lantern-art.mjs
var stamps = /* @__PURE__ */ new Map();
var palettes = {
  red: ["#ff6934", "#ffe575", "#ff5b17", "#d6190b", "#760e18", "#ffbc45", "#ffc561", "#ff4f19"],
  gold: ["#ffd245", "#ffffce", "#fff983", "#ffba22", "#ba3a0c", "#fff9a5", "#fffce1", "#f28c1a"],
  ink: ["#68baff", "#295277", "#203953", "#102338", "#050d1a", "#5095bf", "#99ddfb", "#4687ba"],
  king: ["#ff8c24", "#fff49a", "#ff6815", "#ae102a", "#360c25", "#ffca44", "#fff0ad", "#e1410f"]
};
var PI2 = Math.PI;
var tau2 = PI2 * 2;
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
function poly(c2, path5, fill3, edge, w) {
  c2.beginPath();
  c2.moveTo(path5[0], path5[1]);
  for (let i = 2; i < path5.length; i += 2) c2.lineTo(path5[i], path5[i + 1]);
  if (fill3) c2.closePath();
  paint(c2, fill3, edge, w);
}
function oval(c2, x, y, rx, ry, fill3, edge, w) {
  c2.beginPath();
  c2.ellipse(x, y, rx, ry, 0, 0, tau2);
  paint(c2, fill3, edge, w);
}
function star(c2, x, y, long, short, fill3, points = 4, start2 = 0) {
  c2.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = start2 + PI2 * i / points, r = i % 2 ? short : long;
    c2.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
  }
  c2.closePath();
  paint(c2, fill3);
}
function colors(gradient2, list) {
  list.forEach((color, i) => gradient2.addColorStop(i / (list.length - 1), color));
  return gradient2;
}
function brass2(c2, wide, blue2 = false) {
  return colors(c2.createLinearGradient(-wide, 0, wide, 0), blue2 ? ["#162448", "#5798bc", "#bedfe6", "#477a99", "#193250", "#71a8bd", "#183550"] : ["#783312", "#f2a835", "#fff3a1", "#eaa045", "#9a4010", "#ffc860", "#8e380e"]);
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
function paper2(c2, kind, p, metal3) {
  const blue2 = kind === "ink", royal = kind === "king", gold6 = kind === "gold";
  const shadow = blue2 ? "#071525" : "#5a1910";
  silhouette(c2);
  paint(c2, shadow, "#180f22", 8);
  const radial = colors(c2.createRadialGradient(-9, 18, 4, 0, 3, 108), p.slice(1, 5));
  c2.save();
  c2.clip();
  paint(c2, radial);
  for (let i = -3; i <= 3; i++) {
    const q = Math.sin(i * 0.395), x = q * 105;
    c2.beginPath();
    c2.moveTo(q * 32, -89);
    c2.bezierCurveTo(x * 1.19, -75, x * 1.19, 75, q * 32, 91);
    paint(c2, null, blue2 ? "#020e2288" : "#80230b88", royal ? 8 : 4);
    c2.save();
    c2.translate(-2, 0);
    c2.beginPath();
    c2.moveTo(q * 32, -89);
    c2.bezierCurveTo(x * 1.19, -75, x * 1.19, 75, q * 32, 91);
    paint(c2, null, royal ? metal3 : blue2 ? "#84c3ed66" : gold6 ? "#fffed99c" : "#ffc0469c", royal ? 4.5 : 2);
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
    paint(c2, blue2 ? "#08122075" : royal ? "#500d28a8" : "#83140d38", p[5], royal ? 5 : 2.4);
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
  paint(c2, null, blue2 ? "#c7eeff" : "#fff6ae", 5);
  c2.beginPath();
  c2.moveTo(95, 14);
  c2.quadraticCurveTo(89, 54, 55, 69);
  paint(c2, null, p[6], 3);
}
function rim(c2, kind, metal3) {
  const blue2 = kind === "ink", king = kind === "king";
  const dark2 = blue2 ? "#0e1b33" : "#52201b";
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
function face2(c2, kind, p, metal3) {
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
    c2.rotate(j * PI2 / 2);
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
  const blue2 = kind === "ink", p = palettes[kind];
  const metal3 = brass2(c2, 18, blue2), dark2 = blue2 ? "#0f1e35" : "#68201b";
  poly(c2, [0, 0, 0, 23], null, dark2, 8);
  poly(c2, [0, 0, 0, 23], null, p[6], 4);
  poly(c2, [0, 4, 9, 13, 0, 22, -9, 13], metal3, dark2, 2.5);
  c2.beginPath();
  c2.moveTo(-8, 26);
  c2.quadraticCurveTo(-9, 44, -15, 62);
  c2.quadraticCurveTo(0, 71, 15, 62);
  c2.quadraticCurveTo(9, 44, 8, 26);
  c2.closePath();
  paint(c2, kind === "gold" ? "#ffaa20" : blue2 ? "#1d4567" : "#b31318", dark2, 3);
  for (let j = -2; j <= 2; j++) poly(c2, [j * 3, 31, j * 5.7, 63 - Math.abs(j)], null, j < 0 ? p[6] : p[7], 2);
  oval(c2, 0, 26, 10, 6, metal3, dark2, 2);
}
function body(c2, kind) {
  const p = palettes[kind], metal3 = brass2(c2, 77, kind === "ink");
  c2.lineJoin = c2.lineCap = "round";
  const halo2 = c2.createRadialGradient(0, 0, 64, 0, 0, 225);
  halo2.addColorStop(0, p[0] + (kind === "ink" ? "67" : "aa"));
  halo2.addColorStop(0.36, p[0] + (kind === "gold" ? "70" : "32"));
  halo2.addColorStop(1, p[0] + "00");
  oval(c2, 0, 0, 225, 225, halo2);
  paper2(c2, kind, p, metal3);
  rim(c2, kind, metal3);
  if (kind === "king") pagoda(c2, metal3);
  face2(c2, kind, p, metal3);
}
function stamp(fn, kind, w, h, x, y) {
  let canvas;
  try {
    if (typeof OffscreenCanvas === "function") canvas = new OffscreenCanvas(w, h);
    else if (typeof document !== "undefined") {
      canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
    }
    if (!canvas) return null;
    const c2 = canvas.getContext("2d");
    if (!c2) return null;
    c2.translate(x, y);
    fn(c2, kind);
    return canvas;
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
function paintLantern(ctx, { x, y, r, kind = "red", t = 0, phase = 0, lit = false, hp = 1, maxHp = 1 }) {
  if (!(r > 0)) return;
  if (!Object.prototype.hasOwnProperty.call(palettes, kind)) kind = "red";
  const s2 = getStamp(kind), c2 = ctx, gold6 = kind === "gold", king = kind === "king", blue2 = kind === "ink";
  const a = t * 3.4 + phase, sway = Math.sin(a) * 0.155 + Math.sin(0.49 * a) * 0.085;
  c2.save();
  c2.translate(x, y);
  c2.scale(r / 100, r / 100);
  c2.lineJoin = c2.lineCap = "round";
  if (lit) {
    c2.save();
    c2.rotate(a * 0.5);
    const color = blue2 ? "#b4ebff" : "#fff3ab";
    for (let i = 0; i < 4; i++) {
      c2.rotate(PI2 / 2);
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
  if (gold6 || king) {
    for (let i = 0; i < (gold6 ? 5 : 3); i++) {
      const theta = t * 0.7 + phase + tau2 * i / (gold6 ? 5 : 3), radius = 119 + Math.sin(a + i) * 11;
      const size = 10 + 7 * Math.cos(a * 1.6 + i * 2);
      star(c2, Math.cos(theta) * radius, Math.sin(theta) * radius, size, size * 0.27, "#fff9b7");
    }
  }
  c2.restore();
}

// ../../v9/lanterns.mjs
var pi2 = Math.PI;
var turn = 2 * pi2;
function place2(g2, a) {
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
    c2.lineTo(x + Math.cos(i * pi2 / 4) * d, y + Math.sin(i * pi2 / 4) * d);
  }
  c2.fillStyle = col;
  c2.fill();
}
function tag(c2, x, y, text, hot, px) {
  c2.save();
  c2.translate(x, y);
  c2.font = px + "px " + gameFont();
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
function drawLamps(c2, g2, q, aim, s2, time2, shadow, reduced2, lit, review) {
  const points = q.targets.map((a) => place2(g2, a)), px = clamp(g2.unit * 0.025, 14, 26);
  c2.save();
  if (shadow && !s2.projectile && aim == null) {
    const track2 = { ...g2, delta: shadow.dy * g2.h, wind: shadow.wind, arc: 0.238 };
    c2.save();
    c2.globalAlpha = review ? 0.76 : 0.44;
    c2.setLineDash([3, 7]);
    c2.beginPath();
    for (let n = 0; n <= 76; n++) {
      const u = 0.17 + n * 0.0109, p = path(track2, shadow.aim, u);
      c2.lineTo(p.x, p.y);
    }
    pathLine(c2, "#a8f3ff", 1.8);
    c2.restore();
  }
  for (const p of points) {
    if (s2.done.has(p.id)) continue;
    const gold6 = p.id === 2, hot = aim != null && Math.abs(aim - p.aim) <= p.band;
    const { x, y, r } = p;
    c2.save();
    c2.translate(x, y);
    const shine = c2.createRadialGradient(0, 0, r * 0.26, 0, 0, r * 2.4);
    shine.addColorStop(0, gold6 ? "#ffd274be" : "#ff6d3177");
    shine.addColorStop(1, "#ff863000");
    c2.fillStyle = shine;
    c2.fillRect(-r * 2.4, -r * 2.4, r * 4.8, r * 4.8);
    if (gold6) {
      const radius = r * (1.43 + (1 - meter(q)) * 0.57);
      const lineColor = q.open ? "#ffffae" : "#fdd887";
      circle(c2, 0, 0, 1.42 * r, "#513021a6", 3.7);
      circle(c2, 0, 0, 1.42 * r, lineColor, q.open ? 2.6 : 1);
      if (!q.open) circle(c2, 0, 0, radius, "#ffea9ccb", 1.6);
      for (let j = 0; j < 4; j++) {
        const angle2 = pi2 * j * 0.5;
        star2(c2, Math.cos(angle2) * radius, Math.sin(angle2) * radius, r * (q.open ? 0.26 : 0.16), lineColor);
        if (q.open) circle(c2, 0, 0, 1.62 * r, "#fff6b7", 2.1, angle2 + 0.18, angle2 + 1.39);
      }
    }
    if (!gold6 || hot) {
      for (let i = 0; i < 4; i++) {
        const a = (i + 0.09) * pi2 / 2, b = a + 1.11;
        circle(c2, 0, 0, r * 1.18, "#5d2119ba", 3, a, b);
        circle(c2, 0, 0, r * 1.18, hot ? "#befffb" : "#ffc888", hot ? 2.5 : 1.1, a, b);
      }
    }
    paintLantern(c2, { x: 0, y: 0, r, kind: p.kind, lit: hot, t: reduced2 ? 0 : time2, phase: p.id });
    c2.restore();
    if (s2.projectile) continue;
    if (gold6) {
      const msg = q.open ? hot ? "松手！" : lit ? "亮环 +260" : "亮环 +180" : lit ? "合环 +260" : "合环 +180";
      const right = !g2.portrait && g2.w - x > r * 2.4 + px * 5.8;
      tag(c2, right ? x + 2.32 * r + px * 2.8 : x, right ? y : y - r * 2 - px * 0.88, msg, q.open, px);
    } else if (p.id === 1 && (!aim || aim < 0.43)) {
      const pos = g2.portrait ? (x + points[0].x) / 2 : x;
      tag(c2, pos, Math.max(y, points[0].y) + r * 1.8 + px * 0.6, "每盏 +50", hot, px);
    }
  }
  c2.restore();
}

// ../../v9/report.mjs
function makeCard2({ city: city2, seed, rows, best, first, other, kit, riding: riding2 }) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1440;
  const c2 = canvas.getContext("2d");
  const gold6 = "#f4cc89", paper3 = "#fff3d5", blue2 = "#afcfd2", coral = "#ff946f";
  const two = Array.isArray(other) && other.length === 5;
  const score2 = sum(rows), rival = two ? sum(other) : 0;
  const date = String(seed).replace(/^(\d{4})-?(\d{2})-?(\d{2})$/, "$1 · $2 · $3");
  const text = (s2, x, y, size, fill3 = paper3, width = 980) => {
    c2.font = size + "px " + gameFont();
    c2.textAlign = "center";
    c2.textBaseline = "middle";
    c2.fillStyle = fill3;
    c2.fillText(String(s2), x, y, width);
  };
  const line4 = (pts, col, w = 1.6) => {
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
  const glow3 = (x, y, r, col) => {
    const g2 = c2.createRadialGradient(x, y, 0, x, y, r);
    g2.addColorStop(0, col);
    g2.addColorStop(1, "#00000000");
    c2.fillStyle = g2;
    c2.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const band3 = (y, inner2, outer = 95) => {
    for (const d of [-1, 1]) {
      const x = 540 + d * inner2;
      line4([[x, y], [540 + d * (540 - outer), y]], "#efc4828c");
      diamond2(x, y, 5, gold6);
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
  glow3(894, 280, 342, "#00183097");
  glow3(500, 915, 625, "#297f893b");
  c2.save();
  c2.shadowColor = "#001324";
  c2.shadowBlur = 21;
  c2.shadowOffsetY = 5;
  Array.from("五箭追月").forEach((ch, i) => text(ch, 903 + [2, -1, 2, -5][i], 135 + i * 111, 113, paper3));
  c2.restore();
  stamp3("拉弓别手抖", 793, 402, 33);
  c2.strokeStyle = "#f1cb8875";
  c2.lineWidth = 1.5;
  c2.strokeRect(29, 29, 1022, 1382);
  for (const [x, sx] of [[29, 1], [1051, -1]]) for (const [y, sy] of [[29, 1], [1411, -1]]) {
    c2.save();
    c2.translate(x, y);
    c2.scale(sx, sy);
    line4([[0, 84], [0, 0], [84, 0]], gold6, 3);
    line4([[13, 58], [13, 27], [27, 27], [27, 13], [58, 13]], gold6, 2);
    diamond2(13, 13, 4, gold6);
    c2.restore();
  }
  const kitName = kit === "plate" ? "镇岳铠" : kit === "mail" ? "玄鳞甲" : "";
  const heading = (two ? "双人同屏" : String(seed).startsWith("游") ? "游历擂" : "追月擂") + "　" + date;
  text(heading, 540, 738, 35, gold6, 620);
  band3(736, 316);
  if (two) {
    const tie = rival === score2;
    text("甲方 · 先手", 301, 808, 35, blue2);
    text("乙方 · 后手", 779, 808, 35, blue2);
    text(rival, 301, 897, 126, rival >= score2 ? paper3 : blue2, 325);
    text(score2, 779, 897, 126, score2 >= rival ? paper3 : blue2, 325);
    stamp3(tie ? "平局" : rival > score2 ? "甲胜" : "乙胜", 540, 870, 43);
  } else {
    const label = score2 + "";
    c2.font = "158px " + gameFont();
    const w = Math.min(485, c2.measureText(label).width);
    text(label, 505, 865, 158, paper3, 485);
    text("分", 507 + w / 2 + 44, 895, 48, gold6);
    for (let i = 0; i < 3; i++) text(i < stars(score2) ? "★" : "☆", 476 + i * 64, 941, 40, gold6);
  }
  const xs = [158, 349, 540, 731, 922];
  const outcome = (r) => r.moon ? "#ffdc87" : r.pair || r.pts === 50 ? coral : r.pts ? paper3 : "#819ba3";
  const rowScore = (r, x, y) => {
    const col = outcome(r);
    text(r.pts, x, y, 53, col, 154);
    text(r.title, x, y + 48, 30, r.pts ? paper3 : col, 162);
  };
  function lantern(x, y, r) {
    c2.save();
    c2.translate(x, y);
    const col = outcome(r);
    if (r.pts) {
      glow3(0, 0, 60, r.moon ? "#ffd2886e" : "#fd623a66");
      const body2 = c2.createRadialGradient(0, 0, 1, 0, 0, 29);
      body2.addColorStop(0, "#fffbd4");
      body2.addColorStop(0.45, r.moon || r.pts === 40 ? "#ffdb74" : "#ff9154");
      body2.addColorStop(1, r.moon || r.pts === 40 ? "#bc6529" : "#a32917");
      c2.fillStyle = body2;
      c2.beginPath();
      c2.ellipse(0, 0, 23, 25, 0, 0, Math.PI * 2);
      c2.fill();
      c2.strokeStyle = gold6;
      c2.lineWidth = 1.6;
      c2.stroke();
      c2.beginPath();
      c2.ellipse(0, 0, 13, 25, 0, 0, Math.PI * 2);
      c2.strokeStyle = "#88291b85";
      c2.stroke();
      for (const d of [-1, 1]) line4([[-11, d * 24], [11, d * 24]], gold6, 4);
      line4([[0, 25], [0, 34]], gold6, 2);
      diamond2(0, 36, 3.8, gold6);
      if (r.perfect) {
        c2.beginPath();
        c2.arc(0, 0, 32, 0.47, Math.PI * 1.85);
        c2.strokeStyle = gold6;
        c2.lineWidth = 2;
        c2.stroke();
        diamond2(32, 3, 5, gold6);
      }
    } else {
      c2.beginPath();
      c2.arc(0, 0, 21, 0, Math.PI * 2);
      c2.strokeStyle = col;
      c2.lineWidth = 1.6;
      c2.stroke();
      line4([[-9, 0], [9, 0]], col, 2);
    }
    c2.restore();
  }
  line4([[92, 965], [988, 965]], "#f4cc894a");
  xs.forEach((x, i) => {
    text(i === 3 && !riding2 ? "逐风" : names2[i], x, 1004, 34, gold6);
    if (two) {
      rowScore(other[i], x, 1071);
      rowScore(rows[i], x, 1197);
    } else {
      lantern(x, 1080, rows[i]);
      rowScore(rows[i], x, 1162);
      if (rows[i].bonus) text("含借火 +" + rows[i].bonus, x, 1254, 25, gold6, 160);
    }
  });
  if (two) {
    line4([[114, 1149], [965, 1149]], "#f4cc8940");
    text("甲", 70, 1090, 26, blue2);
    text("乙", 70, 1216, 26, blue2);
  }
  line4([[92, 1294], [988, 1294]], "#f4cc894d");
  diamond2(540, 1294, 6, gold6);
  const footer = two ? score2 === rival ? "平分秋色" : (rival > score2 ? "甲方" : "乙方") + "胜出 " + Math.abs(score2 - rival) + " 分" : "首局 " + (first ?? score2) + "　　同题最佳 " + Math.max(score2, best ?? 0);
  text(footer + (kitName ? "　　" + kitName : ""), 540, 1352, 36, blue2, 880);
  return canvas;
}

// wx-moon.mjs
var key = "kg9-moon-v1";
var ivory2 = "#fff3c8";
var gold3 = "#ffd481";
var mist2 = "#b8dbdf";
var vermilion = "#ff956b";
var aqua = "#adfff2";
var plus = (n) => n > 0 ? "+" + n : String(n);
var reduced = false;
async function createMoon(env) {
  const { cv: cv2, c: c2, W: W2, H: H2, top: top2, foot: foot3, ui: ui2, painter: art2, home: home2, flash: toast2, sound: sound2, image: image2 } = env;
  const { txt: txt2, btn: btn2, hit: hit2, panel: panel2, line: line4 } = ui2;
  const g2 = layout(W2, H2), mx = W2 / 2;
  const s2 = { ...createRound(0), form: "moon", chapter: 11, weather: "night", tier: 1, character: "female", mounted: false, burst: false };
  const [city2, land, pass, snow] = await Promise.all([
    image2("assets/river-night.webp"),
    image2("assets/land.webp"),
    image2("assets/pass-diptych.webp"),
    image2("art/camp-winter-v4.webp"),
    dress(s2, image2)
  ]);
  const scenes = [
    { chapter: 11, weather: "night", scenery: { image: city2 } },
    { chapter: 5, weather: "sand", scenery: { image: land, tile: 2, cols: 2, rows: 2, vertical: { image: pass, tile: 0, cols: 2, rows: 1 } } },
    { chapter: 8, weather: "snow", scenery: { image: snow } }
  ];
  Object.assign(s2, scenes[0]);
  const resize = () => art2.resize(g2, false, s2);
  resize();
  let book = { marks: [], history: {}, trail: null, sun: false, kit: "mail", ghost: true, riding: false };
  let saved = true, hidden2 = false, screen = "", time2 = 0, hold = 0, release3 = -2, angle2 = 0.34, back2 = "", pending;
  let q, idx, seed, kit, draw3, active, spent, lit, flight2, stop, ref, opened2 = false;
  let rows = [], practice = null, riding2 = false, awards = [], wasBest = false;
  const prefs2 = [...env.prefs];
  const stageName = (i) => i === 3 && !riding2 ? "逐风" : names2[i];
  const digit = "一二三四五";
  try {
    const data = wx.getStorageSync(key);
    const prev = typeof data === "string" && data ? JSON.parse(data) : data;
    if (prev?.history && Array.isArray(prev.marks)) Object.assign(book, prev);
  } catch {
    saved = false;
  }
  function save() {
    try {
      wx.setStorageSync(key, book);
      saved = true;
    } catch {
      if (saved) toast2("存储空间不足，本局仅临时保留");
      saved = false;
    }
  }
  function cancel() {
    draw3 = null;
    opened2 = false;
  }
  function popup(name) {
    cancel();
    screen = name;
    env.riding(false);
  }
  function dismiss() {
    screen = "";
    env.riding(riding2);
  }
  const total = () => sum(rows);
  const topic = () => (riding2 ? "骑" : "") + seed;
  const label = () => seed === dayId() ? "今日擂" : seed.startsWith("游") ? "游历擂" : "旧日擂";
  const current = () => field(seed, idx, s2.time, active ? kit : "", riding2);
  const contextText = () => practice !== null ? "练箭 · 不计分" : (riding2 ? "骑射" : "步射") + " · " + (seed.startsWith("游") ? seed : seed.slice(5).replace("-", "／"));
  function persist() {
    if (practice !== null) return;
    book.run = rows.length < 5 ? { seed, kit, rows, riding: riding2, spent, playedOn: dayId() } : null;
    save();
  }
  function begin(id = dayId(), use = book.kit, resume2 = null) {
    seed = id;
    kit = use;
    riding2 = !!(resume2?.riding ?? book.riding);
    practice = null;
    rows = resume2?.rows || [];
    spent = !!resume2?.spent;
    awards = [];
    wasBest = false;
    ref = book.history[topic()];
    const scene = seed.startsWith("游") ? scenes[Number(seed.slice(1)) % 2 + 1] : scenes[0];
    if (s2.weather !== scene.weather) {
      Object.assign(s2, scene);
      resize();
    }
    next(rows.length);
    persist();
  }
  function next(i) {
    dismiss();
    idx = i;
    draw3 = flight2 = stop = null;
    opened2 = false;
    release3 = -2;
    angle2 = 0.34;
    active = false;
    lit = !!rows[i - 1]?.lit;
    s2.mounted = riding2;
    s2.time = 0;
    s2.projectile = null;
    s2.done.clear();
    s2.litAt.clear();
    s2.gear = { ...samples[kit], sun: !!book.sun, trail: book.trail };
    q = current();
  }
  function aimInfo() {
    const a = draw3?.aim, h = a != null ? covered(q, a) : [], high = h.some((k) => k.id === 2);
    const prompt = draw3 ? high ? q.open ? "现在松手！" : q.timing < 0 ? "稳住，等金环合拢" : "稍等下一圈，亮起再放" : h.length === 2 ? idx === 4 ? "松手穿双灯，稳拿 100 分" : lit ? "红灯已对齐，火种可留给金灯" : "松手穿双灯，攒下火种" : h.length ? "再调一点，让两盏都亮" : "让金线穿过灯心" : practice !== null ? rows[idx].tip : active ? kit === "mail" ? "时间放慢了，等环亮再松手" : "命中范围已扩大，瞄准灯心" : idx === 4 ? lastShot(total(), lit, ref?.best, false) : idx === 0 ? "五箭追月 · 穿双红攒火，合环射金灯" : "双红攒火 · 金环亮起时松手";
    const signal = high && q.open || h.length === 2;
    const txt3 = draw3 ? draw3.cancel ? "松开收弓" : signal ? "松手！" : high ? "等合环" : "松手放箭" : "按住拉弓";
    if (high && q.open && !opened2) sound2("lantern");
    opened2 = high && q.open;
    return { prompt, signal, caption: txt3 };
  }
  function arm() {
    if (draw3 || flight2 || stop || screen) return;
    if (spent && practice === null) return toast2("本局已用过战技");
    active = !active;
    q = current();
    sound2(active ? "shield" : "draw");
  }
  const edge = Math.max(8, W2 * 0.03), side = Math.min(104, W2 * 0.225);
  const bowX = edge + side + 6, bowW = W2 - 2 * bowX, bowH = clamp(H2 * 0.074, 44, 62), bowY = foot3 - bowH - 5;
  function touch(type, id, x, y) {
    if (hidden2 || screen || flight2 || stop) return;
    if (type === "start") {
      if (draw3) return;
      if (!rows.length && practice === null && !seed.startsWith("游") && book.run?.playedOn !== dayId()) begin();
      const from = x >= bowX && x <= bowX + bowW && y >= bowY - 5 ? "button" : "field";
      draw3 = { from, id, start: time2, age: 0, x, y, aim: 0.08 };
      sound2("draw");
    }
    if (!draw3 || draw3.id !== id) return;
    if (type === "cancel") {
      cancel();
      return;
    }
    if (Number.isFinite(x) && Number.isFinite(y)) {
      draw3.px = x;
      draw3.py = y;
      draw3.cancel = x < 6 || x > g2.w - 6 || y < 7 || y > g2.h - 4;
      if (draw3.from === "button") {
        if (draw3.anchor || Math.abs(y - draw3.y) > 13 || Math.abs(x - draw3.x) > 18) {
          draw3.anchor ?? (draw3.anchor = { y, angle: draw3.aim });
          draw3.aim = clamp(draw3.anchor.angle + (draw3.anchor.y - y) / Math.min(g2.h * 0.46, 310));
        }
      } else {
        draw3.aim = aimAt({ ...g2, delta: q.dy * g2.h, wind: q.wind, arc: 0.238 }, Math.max(g2.x + 0.32 * g2.length, x), y);
      }
    }
    if (type === "end") fire();
  }
  function fire() {
    if (!draw3 || draw3.cancel || screen || flight2 || stop) {
      cancel();
      return;
    }
    angle2 = draw3.aim;
    hold = time2 - draw3.start;
    release3 = time2;
    draw3 = null;
    const result3 = score(q, angle2, lit);
    if (idx === 4 && result3.pair) result3.tip = "双灯齐落，稳收 100 分";
    const r2 = { ...result3, aim: angle2, dy: q.dy, wind: q.wind, at: s2.time, skill: active ? kit : "" };
    if (active && practice === null) spent = true;
    flight2 = { r: r2, u: 0, hitPause: 0 };
    s2.projectile = { u: 0, aim: angle2, dy: q.dy, wind: q.wind };
    sound2("release");
  }
  function arrow(dt) {
    const f = flight2, r2 = f.r;
    const speed = f.hitPause > 0 && !reduced ? 0.32 : 1;
    f.hitPause -= dt;
    f.u += dt * speed / 0.92;
    s2.projectile.u = f.u;
    for (const id of r2.hits) {
      const a = q.targets[id];
      if (f.u < a.u || s2.done.has(id)) continue;
      const target3 = place2(g2, a);
      s2.done.add(id);
      const special = r2.moon;
      art2.burst(target3, target3.r * (special ? 3.1 : 1.52), special ? "#fff2a5" : "#ff9f48", special);
      if (r2.bonus) art2.link(place2(g2, q.targets[0]), target3);
      if (r2.hits.length === 2 && id === 1) art2.link(place2(g2, q.targets[0]), target3);
      s2.litAt.set(id, { time: time2, x: target3.x / g2.w, y: target3.y / g2.h, kind: special ? "gold" : "rope" });
      sound2("hit");
      if (special) sound2(r2.perfect ? "clear" : "lantern");
      if (r2.pair && id === 1) sound2("clear");
      f.hitPause = 0.07;
    }
    if (f.u >= (r2.hits.length ? Math.max(...r2.hits.map((i) => q.targets[i].u)) + 0.045 : 1.08)) {
      if (!r2.pts) sound2("miss");
      s2.projectile = flight2 = null;
      finish3(r2);
    }
  }
  function finish3(r2) {
    stop = { r: r2, until: time2 + (idx === 4 || practice !== null ? 1.22 : 1) };
    if (practice === null) {
      rows.push(r2);
      if (rows.length === 5) {
        wasBest = !ref || total() > ref.best;
        book.history[topic()] = record(ref, rows);
        const recent = Object.keys(book.history).sort((a, b) => book.history[b].stamp - book.history[a].stamp);
        for (const k of recent.filter((k2) => /^骑?游/.test(k2)).slice(40)) delete book.history[k];
        for (const k of recent.filter((k2) => !/^骑?游/.test(k2)).slice(60)) delete book.history[k];
        awards = medals(rows).filter((i) => !book.marks.includes(i));
        book.marks.push(...awards);
        if (book.marks.length === 3 && !book.marks.includes(3)) {
          book.marks.push(3);
          awards.push(3);
        }
      }
      persist();
    }
  }
  function after() {
    if (practice !== null) popup("practice");
    else if (idx < 4) next(idx + 1);
    else {
      sound2(awards.length ? "lantern" : "clear");
      resultScreen();
    }
  }
  function frame3(dt) {
    if (hidden2) return;
    dt = clamp(dt, 0, 0.05);
    if (!screen) {
      time2 += dt;
      if (flight2) arrow(dt);
      else if (stop) {
        if (time2 > stop.until) after();
      } else {
        const travel = dt * (active && kit === "mail" ? 0.5 : 1);
        s2.time += travel;
        q = current();
        if (draw3?.from === "button" && !draw3.anchor) {
          draw3.age += travel;
          draw3.aim = 0.08 + 0.74 * sweep(draw3.age, 1.26);
        }
      }
    }
    c2.save();
    paint3(screen ? 0 : dt);
    c2.restore();
    c2.setTransform(cv2.width / W2, 0, 0, cv2.height / H2, 0, 0);
    if (screen) sheet();
    else hud();
  }
  function paint3(dt) {
    const aim = draw3?.aim ?? null, prior = practice !== null ? rows[idx] : book.ghost ? ref?.rows[idx] : null;
    s2.mounted = riding2;
    const t = s2.time;
    s2.wind = true;
    s2.gear.windScale = q.wind / (0.055 * Math.sin(1.77 * 0.33));
    s2.gear.rideAmplitude = q.dy * g2.h / (g2.radius * 0.49 * Math.sin(4.3 * 0.33));
    s2.time = 0.33;
    art2.draw(g2, {
      home: false,
      round: s2,
      aim,
      chargeAge: draw3 ? time2 - draw3.start : 0,
      ghost: null,
      time: time2,
      dt,
      light: 0.62 + 0.36 * clamp(total() / 650),
      after: time2 - release3 < 0.74 ? time2 - release3 : null,
      held: hold,
      shotAim: angle2,
      cancel: false,
      won: false
    });
    s2.time = t;
    if (!stop) drawLamps(c2, g2, q, aim, s2, time2, prior, reduced, lit, practice !== null);
  }
  function switchRide() {
    if (flight2 || stop) return;
    if (practice !== null) return resultScreen();
    cancel();
    if (rows.length) return campaign();
    riding2 = book.riding = !riding2;
    s2.mounted = riding2;
    persist();
    q = current();
    ref = book.history[topic()];
    env.riding(riding2);
    sound2("shield");
    toast2(riding2 ? "已上马 · 后两箭留意马背起伏" : "已下马 · 全程步射");
  }
  function reroll() {
    const phase = seed.startsWith("游") ? 1 - Number(seed.slice(1)) % 2 : 0;
    begin(challenge(1e3 + 2 * Math.floor(Math.random() * 4500) + phase));
  }
  function campaign() {
    cancel();
    env.riding(false);
    home2();
  }
  function menu2() {
    if (flight2 || stop) return;
    if (practice !== null) return resultScreen();
    popup("menu");
  }
  function replaceRun(fn) {
    if (!rows.length || rows.length === 5) return fn();
    pending = fn;
    popup("confirm");
  }
  function shelf() {
    if ((flight2 || stop) && !screen) return;
    back2 = screen;
    popup("book");
  }
  function toggleSeal(i) {
    const [, goal2, , id] = seals[i];
    if (!book.marks.includes(i)) return toast2(goal2);
    if (i === 3) book.sun = !book.sun;
    else book.trail = book.trail === id ? null : id;
    s2.gear.trail = book.trail;
    s2.gear.sun = book.sun;
    save();
    sound2("lantern");
  }
  function setKit(id) {
    book.kit = id;
    if (!rows.length && practice === null) {
      kit = id;
      active = false;
      spent = false;
      s2.gear = { ...samples[id], sun: book.sun, trail: book.trail };
      q = current();
      persist();
    } else save();
    sound2("shield");
  }
  function saveImage() {
    const stats = book.history[topic()];
    const card = makeCard2({ city: city2, rows, kit, seed, riding: riding2, best: stats?.best, first: stats?.first });
    env.saveCard(card);
  }
  function resultScreen() {
    practice = null;
    popup("result");
  }
  function train(i) {
    practice = i;
    next(i);
  }
  function lozenge(x, y, w, h, fill3, stroke2) {
    const cut = Math.min(w * 0.14, h * 0.3);
    c2.beginPath();
    c2.moveTo(x, y + h / 2);
    c2.lineTo(x + cut, y);
    c2.lineTo(x + w - cut, y);
    c2.lineTo(x + w, y + h / 2);
    c2.lineTo(x + w - cut, y + h);
    c2.lineTo(x + cut, y + h);
    c2.closePath();
    c2.fillStyle = fill3;
    c2.fill();
    c2.strokeStyle = stroke2;
    c2.lineWidth = 1.4;
    c2.stroke();
  }
  function hud() {
    const unit2 = clamp(W2 / 390, 0.83, 1.24), training = practice !== null;
    const y = top2 + 5, height = Math.min(74 * unit2, H2 * 0.1);
    const diff = total() - sum(ref?.rows?.slice(0, rows.length) || []);
    const pace = training ? "原箭得分" : ref ? rows.length ? "纪录 " + plus(diff) : "最佳 " + ref.best : label() + " · 首战";
    const bw = clamp(W2 * 0.123, 40, 62), bx = W2 - edge - bw;
    c2.save();
    const shade = c2.createLinearGradient(0, 0, 0, y + height + 20);
    shade.addColorStop(0, "rgba(4,18,35,.85)");
    shade.addColorStop(1, "rgba(4,18,35,0)");
    c2.fillStyle = shade;
    c2.fillRect(0, 0, W2, y + height + 20);
    txt2("拉弓别手抖", W2 * 0.132, y + height * 0.32, 16 * unit2, ivory2, 0.208 * W2);
    c2.fillStyle = "#a83220";
    c2.fillRect(W2 * 0.245, y, 19 * unit2, height * 0.64);
    c2.strokeStyle = gold3;
    c2.lineWidth = 1;
    c2.strokeRect(W2 * 0.245, y, 19 * unit2, height * 0.64);
    txt2("追", W2 * 0.245 + 9.5 * unit2, y + height * 0.17, 14 * unit2, ivory2);
    txt2("月", W2 * 0.245 + 9.5 * unit2, y + height * 0.47, 14 * unit2, ivory2);
    txt2(contextText(), W2 * 0.165, y + height * 0.89, 14 * unit2, ivory2, 0.28 * W2);
    txt2((training ? rows[idx].pts : total()) + " 分", mx, y + height * 0.27, 29 * unit2, ivory2, W2 * 0.28);
    for (let i = 0; i < 5; i++) {
      const r2 = rows[i], a = mx + (i - 2) * W2 * 0.052, b = y + height * 0.64;
      const col = i === idx && !stop ? ivory2 : !r2 ? "#738c9a" : r2.moon ? gold3 : r2.pts ? vermilion : "#627988";
      line4(a - W2 * 0.019, b, a + W2 * 0.018, b, col, 2);
      for (const d of [-1, 1]) {
        line4(a + W2 * 7e-3, b + 3 * d, a + W2 * 0.018, b, col, 1.6);
        line4(a - W2 * 0.019, b + 2 * d, a - W2 * 0.012, b, col, 1.6);
      }
    }
    txt2(pace, mx, y + height * 0.9, 13 * unit2, ivory2, W2 * 0.33);
    btn2("印谱", bx - bw - 5, y, bw, Math.max(37, height * 0.65), shelf);
    btn2("菜单", bx, y, bw, Math.max(37, height * 0.65), menu2);
    const cy2 = Math.max(y + height + 23, H2 * 0.39), left = W2 * 0.204;
    const hint = training ? "青线是原箭轨迹" : [s2.weather === "snow" ? "雪野逐光" : s2.weather === "sand" ? "大漠试锋" : "双红得火种", "两灯交错", "风向在变", riding2 ? "马背起伏" : "灯随风动", riding2 ? "风中骑射" : "风中追月"][idx];
    c2.shadowColor = "#031224";
    c2.shadowBlur = 4;
    c2.shadowOffsetY = 1;
    txt2("第" + digit[idx] + "箭 · " + stageName(idx), left, cy2, 20 * unit2, ivory2, 0.38 * W2);
    txt2(hint, left, cy2 + 24 * unit2, 15 * unit2, ivory2, 0.37 * W2);
    if (lit) txt2("火种在弦 +80", left, cy2 + 45 * unit2, 15 * unit2, aqua, 0.36 * W2);
    c2.restore();
    const busy = !!flight2 || !!stop;
    let { prompt, signal, caption } = aimInfo();
    if (flight2) {
      caption = "箭已离弦";
      prompt = flight2.r.bonus ? "借火追月" : riding2 ? "马踏长风" : "箭行如风";
    }
    if (stop) {
      const r2 = stop.r, w = Math.min(340, W2 - 30), h = 82 * unit2;
      panel2(mx - w / 2, H2 * 0.45 - h / 2, w, h, 0.9);
      txt2(r2.title + (r2.pts ? "  +" + r2.pts : ""), mx, H2 * 0.45 - h * 0.18, 26 * unit2, r2.pts ? gold3 : ivory2, w - 20);
      txt2(r2.tip, mx, H2 * 0.45 + h * 0.19, 15 * unit2, mist2, w - 18);
      prompt = training ? "单箭试炼 · 不计入战报" : idx === 4 ? "五箭已尽" : "下一箭 · " + stageName(idx + 1);
      caption = training ? "对照原箭" : idx === 4 ? "收弓" : "再搭一箭";
    }
    const lock = spent && !training, skill = kit === "mail" ? "凝时" : "破阵";
    const action = training ? "战报" : rows.length ? "首页" : riding2 ? "下马" : "上马";
    const tail = training ? "返回查看" : rows.length ? "保留本局" : riding2 ? "切换步射" : "切换骑射";
    const x = W2 - edge - side;
    c2.save();
    const base = c2.createLinearGradient(0, bowY - 47, 0, H2);
    base.addColorStop(0, "rgba(4,16,32,0)");
    base.addColorStop(0.4, "rgba(4,16,32,.8)");
    base.addColorStop(1, "#040d19");
    c2.fillStyle = base;
    c2.fillRect(0, bowY - 47, W2, H2 - bowY + 47);
    txt2(prompt, mx, bowY - 20, 16.5 * unit2, signal ? aqua : ivory2, W2 - 22);
    const buttonFill = c2.createLinearGradient(0, bowY, 0, bowY + bowH);
    buttonFill.addColorStop(0, signal ? "#ff9b46" : busy ? "#354556" : "#be4a29");
    buttonFill.addColorStop(1, signal ? "#a92808" : busy ? "#1d2d3d" : "#7c1c12");
    lozenge(bowX, bowY, bowW, bowH, buttonFill, signal ? ivory2 : gold3);
    lozenge(bowX + 4, bowY + 4, bowW - 8, bowH - 8, "rgba(0,0,0,0)", "#e0ab64");
    txt2(caption, mx, bowY + bowH * 0.51, 22 * unit2, ivory2, bowW - 26);
    c2.restore();
    btn2(skill, edge, bowY, side, bowH * 0.63, arm, active ? "gold" : lock ? "ghost" : "navy");
    btn2(action, x, bowY, side, bowH * 0.63, switchRide);
    txt2(lock ? "本局已用" : active ? "本箭生效" : kit === "mail" ? "慢半拍" : "扩大命中", edge + side / 2, bowY + bowH * 0.84, 13 * unit2, active ? aqua : mist2, side);
    txt2(tail, x + side / 2, bowY + bowH * 0.84, 13 * unit2, mist2, side);
  }
  function sheet() {
    const w = Math.min(W2 - 20, 458), h = Math.min(foot3 - top2 - 8, Math.min(602, w * 1.6));
    const x = mx - w / 2 + 12, y = top2 + (foot3 - top2 - h) / 2, inner2 = w - 24;
    const scale = clamp(w / 372, 0.86, 1.12);
    const text = (str, p, sz = 16, col = ivory2) => txt2(str, mx, y + p * h, sz * scale, col, inner2 - 6);
    const buttons2 = (p, arr, height = 0.086) => {
      const gap = 5, bw = (inner2 - gap * (arr.length - 1)) / arr.length;
      arr.forEach(([label2, fn, style2], i) => btn2(label2, x + i * (bw + gap), y + p * h, bw, height * h, fn, style2));
    };
    const header = (kicker, title) => {
      text(kicker, 0.05, 14, gold3);
      text(title, 0.116, 28);
      for (const d of [-1, 1]) line4(mx + d * w * 0.2, y + 0.116 * h, mx + d * w * 0.405, y + 0.116 * h, "#ba884c");
    };
    c2.fillStyle = "rgba(1,9,21,.55)";
    c2.fillRect(0, 0, W2, H2);
    panel2(x - 12, y, w, h, 0.97);
    if (screen === "menu") {
      header("拉弓别手抖 · 五箭追月", "歇一歇");
      text(contextText() + (ref ? "　最佳 " + ref.best : "") + (saved ? "" : "　临时存档"), 0.184, 14, mist2);
      buttons2(0.236, [["继续拉弓", dismiss, "red"]], 0.104);
      buttons2(0.365, [["怎么玩", () => popup("rules")], ["印谱与战甲", shelf], ["返回首页", campaign]]);
      buttons2(0.47, [["重开本题", () => replaceRun(() => begin(seed))], ["换个灯阵", () => replaceRun(reroll)], ["回今日擂", () => replaceRun(() => begin())]]);
      text("声 音 与 箭 影", 0.62, 16, gold3);
      buttons2(0.67, ["乐曲", "风声", "音效"].map((n, i) => [n + (prefs2[i] ? " 开" : " 关"), () => {
        prefs2[i] = !prefs2[i];
        env.setPrefs([...prefs2]);
      }, prefs2[i] ? "blue" : "ghost"]));
      buttons2(0.778, [["往日灯簿", () => popup("journal")], ["最佳箭影  " + (book.ghost ? "开" : "关"), () => {
        book.ghost = !book.ghost;
        save();
      }]]);
      text("青色虚线显示同题最佳箭路，拉弓后隐去。", 0.929, 14, mist2);
    } else if (screen === "rules") {
      header("五 箭 追 月", "如何出箭");
      const notes2 = [
        ["拉弓", "按住画面拖动，金线穿灯时松手。", "也可按住下方按钮扫弦，拖到边缘收弓。"],
        ["双红", "每盏 50 分，一箭穿双灯得火种。", "下次合环命中多得 80 分，火种只存一枚。"],
        ["追月", "金环合拢时松手得 180 分。", "正中月心 200 分，过早或过晚 40 分。"],
        ["战技", "每局一次，拉弓前点击左下角。", "玄鳞使时间变慢，镇岳扩大命中范围。"],
        ["星级", "300、600、850 分各得一星。", "步射、骑射分开记分，独立于主线。"]
      ];
      notes2.forEach(([head, a, b], i) => {
        const p = 0.206 + i * 0.133;
        text(head + "  ·  " + a, p, 16, gold3);
        text(b, p + 0.051, 14, mist2);
      });
      buttons2(0.88, [["知道了", dismiss, "red"]]);
    } else if (screen === "book") {
      header("追 月 · " + book.marks.length + " / 4", "弓手印谱");
      text("集印解锁箭尾与金甲，点击已得印记换装。", 0.187, 14, mist2);
      seals.forEach(([name, goal2, effect, id], i) => {
        const on = i === 3 ? book.sun : book.trail === id, got = book.marks.includes(i), p = 0.224 + i * 0.111;
        const yy = y + p * h;
        c2.fillStyle = on ? "rgba(182,86,37,.45)" : got ? "rgba(58,116,123,.46)" : "rgba(65,87,110,.31)";
        c2.fillRect(x, yy, inner2, 0.1 * h);
        txt2(name, x + inner2 * 0.12, yy + 0.05 * h, 19 * scale, got ? gold3 : mist2, inner2 * 0.2);
        txt2(effect, x + inner2 * 0.5, yy + 0.031 * h, 15 * scale, got ? ivory2 : mist2, inner2 * 0.53);
        txt2(goal2, x + inner2 * 0.5, yy + 0.073 * h, 13 * scale, mist2, inner2 * 0.53);
        txt2(got ? on ? "卸下" : "穿戴" : "未得", x + inner2 * 0.885, yy + 0.05 * h, 16 * scale, on ? aqua : got ? gold3 : mist2, inner2 * 0.19);
        hit2(x, yy, inner2, 0.1 * h, () => toggleSeal(i));
      });
      text("出 战 甲 胄", 0.702, 16, gold3);
      buttons2(0.74, [["玄鳞 · 凝时", () => setKit("mail"), book.kit === "mail" ? "gold" : "navy"], ["镇岳 · 破阵", () => setKit("plate"), book.kit === "plate" ? "gold" : "navy"]], 0.075);
      text((!rows.length ? "本局" : "下局") + " · " + (book.kit === "mail" ? "玄鳞，灯阵与扫弦速度减半" : "镇岳，放宽本箭命中范围"), 0.856, 14, mist2);
      buttons2(0.893, [["返回", () => back2 ? popup(back2) : dismiss(), "red"]], 0.078);
    } else if (screen === "journal") {
      header("在 这 台 设 备 上", "往日灯簿");
      const list = Object.entries(book.history).sort(([, a], [, b]) => b.stamp - a.stamp).slice(0, 8);
      text(list.length ? "最近八题 · 点击任一题再战" : "打完一局后，这里会留下首局和最佳战绩。", 0.19, 14, mist2);
      list.forEach(([id, h2], i) => buttons2(0.23 + i * 0.079, [[id + "   首局 " + h2.first + "  ·  最佳 " + h2.best, () => {
        replaceRun(() => {
          book.riding = id.startsWith("骑");
          begin(id.replace(/^骑/, ""));
        });
      }]], 0.069));
      buttons2(0.88, [["返回", menu2, "red"]]);
    } else if (screen === "confirm") {
      header("本 局 未 完", "另开一局？");
      text("还剩 " + (5 - rows.length) + " 箭", 0.35, 26, gold3);
      text("另开一局后，当前成绩不计入战报。", 0.45, 16, mist2);
      buttons2(0.67, [["继续这一局", dismiss, "red"]]);
      buttons2(0.78, [["另开一局", pending]]);
    } else if (screen === "result") {
      const best = book.history[topic()], diff = ref ? total() - ref.best : 0;
      header(seed + " · " + (riding2 ? "骑射" : "步射") + "战报", total() === 1e3 ? "五箭满月" : wasBest && ref ? "刷新纪录" : total() >= 800 ? "摘星逐月" : total() >= 500 ? "灯火满城" : "且试锋芒");
      const k = stars(total());
      text(total() + " 分", 0.214, 38, gold3);
      text("★".repeat(k) + "☆".repeat(3 - k), 0.289, 21, gold3);
      text("首局 " + best.first + "　最佳 " + best.best + "　第 " + best.count + " 局" + (ref ? "　较原纪录 " + plus(diff) : ""), 0.35, 14, mist2);
      const low = rows.map((r2, i) => r2.pts - (ref?.rows[i]?.pts || 0));
      const weakest = ref && Math.min(...low) < 0 ? low.indexOf(Math.min(...low)) : rows.findIndex((r2) => r2.pts === Math.min(...rows.map((v) => v.pts)));
      const bw = (inner2 - 16) / 5;
      rows.forEach((r2, i) => {
        const bx = x + i * (bw + 4), by = y + 0.39 * h, cx2 = bx + bw / 2;
        c2.fillStyle = i === weakest ? "rgba(131,53,39,.8)" : "rgba(45,85,102,.8)";
        c2.fillRect(bx, by, bw, 0.155 * h);
        txt2(stageName(i), cx2, by + 0.033 * h, 14 * scale, ivory2, bw - 4);
        txt2(String(r2.pts), cx2, by + 0.078 * h, 23 * scale, gold3, bw - 4);
        txt2(ref ? plus(low[i]) : r2.moon ? "追月" : r2.pair ? "双灯" : r2.title, cx2, by + 0.129 * h, 13 * scale, mist2, bw - 4);
        hit2(bx, by, bw, 0.155 * h, () => train(i));
      });
      text((ref ? "下排是每箭分差，" : "") + "点任一箭单练，不改战报。", 0.585, 14, mist2);
      const lesson = rows[weakest];
      const gain = !book.marks.includes(0) ? "一箭穿两盏红灯" : !book.marks.includes(1) ? "双红接合环，两次借火得摘星印" : !book.marks.includes(2) ? "连续三箭合环得长虹印" : "五箭正中月心，满分一千";
      if (awards.length) buttons2(0.621, [["新印  " + awards.map((i) => seals[i][0]).join(" · ") + "   去穿戴", shelf, "gold"]], 0.074);
      else text("下一局 · " + gain, 0.659, 15, gold3);
      text(!saved ? "本次仅临时保留" : awards.includes(3) ? "印谱已齐，可穿曜日金甲。" : "第" + digit[weakest] + "箭 · " + lesson.tip, 0.739, 15, ivory2);
      buttons2(0.79, [["再来五箭", () => begin(seed), "red"], ["保存战报", saveImage, "gold"]]);
      buttons2(0.892, [["印谱", shelf], ["换阵", reroll], ["主线", campaign]], 0.078);
    } else if (screen === "practice") {
      const r2 = stop.r, d = r2.pts - rows[idx].pts;
      header("第 " + digit[idx] + " 箭 · " + stageName(idx), "单箭复盘");
      text(r2.pts + " 分", 0.299, 42, gold3);
      text("原箭 " + rows[idx].pts + "　" + (d === 0 ? "持平" : d > 0 ? "提高 " + d + " 分" : "少了 " + -d + " 分"), 0.406, 18, mist2);
      text(r2.tip, 0.54, 17, ivory2);
      buttons2(0.686, [["再练这一箭", () => train(idx), "red"]]);
      buttons2(0.797, [["回战报", resultScreen], ["再来五箭", () => begin(seed)]]);
    }
  }
  function hide() {
    hidden2 = true;
    cancel();
    env.riding(false);
    if (!screen && practice === null && !flight2 && !stop) popup("menu");
  }
  function show() {
    hidden2 = false;
    env.riding(!screen && riding2);
  }
  function debug() {
    return {
      phase: screen || (flight2 ? "flight" : stop ? "impact" : draw3 ? "aim" : "ready"),
      screen,
      idx,
      rows,
      flight: !!flight2,
      stop: !!stop,
      riding: riding2,
      spent,
      active,
      lit,
      kit,
      seed,
      q,
      practice,
      draw: draw3,
      marks: book.marks,
      points: total(),
      awards,
      trail: book.trail,
      sun: book.sun,
      saved,
      weather: s2.weather
    };
  }
  const r = book.run;
  if (r && Array.isArray(r.rows) && r.rows.length && r.rows.length < 5 && (r.playedOn || r.seed) === dayId()) {
    begin(r.seed, r.kit, r);
    toast2("已续上局 · 第" + digit[idx] + "箭");
  } else begin();
  if (!saved) toast2("暂时无法写入本地存档");
  return { frame: frame3, touch, hide, show, debug };
}

// ../../v8/props.mjs
var stamps2 = /* @__PURE__ */ new Map();
var tau3 = Math.PI * 2;
var ink3 = "#251420";
var light = "#fff2ab";
var gold4 = "#ffcb61";
var brass3 = ["#75321b", "#f4a139", "#fff5b8", "#f9b149", "#a85016", "#ffd880", "#713920"];
var silk = ["#63112a", "#c81323", "#ff5634", "#a6091b", "#690e22", "#df2121", "#760d26"];
var teal = ["#0c2233", "#1e525f", "#85ced2", "#28596a", "#0d2633", "#2a777b", "#102333"];
function grad(c2, x, y, u, v, colors2) {
  const g2 = c2.createLinearGradient(x, y, u, v);
  colors2.forEach((k, i) => g2.addColorStop(i / (colors2.length - 1), k));
  return g2;
}
function band2(c2, w, colors2 = brass3) {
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
function path4(c2, d, f, s2, w) {
  paint2(c2, new Path2D(d), f, s2, w);
}
function oval2(c2, x, y, a, b, f, s2, w) {
  const p = new Path2D();
  p.ellipse(x, y, a, b, 0, 0, tau3);
  paint2(c2, p, f, s2, w);
}
function disc3(c2, x, y, r, f, s2, w) {
  oval2(c2, x, y, r, r, f, s2, w);
}
function rim2(c2, d, f) {
  path4(c2, d, f, ink3, 10);
  path4(c2, d, null, metal2(c2, 83), 4);
}
function button(c2, x, y, r) {
  disc3(c2, x, y, r, grad(c2, x - r, y - r, x + r * 0.46, y + r, [light, gold4, "#9e5120", "#602814"]), ink3, 2.6);
  disc3(c2, x - r * 0.29, y - r * 0.34, r * 0.31, "#fff9ce");
}
function mirror(c2, fn) {
  for (const s2 of [-1, 1]) {
    c2.save();
    c2.scale(s2, 1);
    fn();
    c2.restore();
  }
}
function target2(c2, small = false) {
  const straw = grad(c2, -55, -92, 49, 82, ["#fff5b4", "#f7d681", "#c1883f", "#864222"]);
  disc3(c2, 0, 0, 96, "#592816", ink3, 8);
  disc3(c2, 0, 0, 92, straw, metal2(c2, 88), 8);
  if (!small) {
    c2.save();
    for (let k = 0; k < 72; k++) {
      c2.rotate(tau3 / 72);
      path4(c2, "M67 -7 Q79 -6 89 0", null, k % 2 ? "#82512a90" : "#fff0a9", 3);
      path4(c2, "M60 1 Q70 3 80 8", null, k % 2 ? "#ffedb080" : "#75411a99", 2);
      if (k % 9 === 0) {
        path4(c2, "M61 -5L94 -8 94 7 61 4Z", "#683020", ink3, 2);
        path4(c2, "M67 -4H86 M67 3H86", null, gold4, 2.7);
      }
    }
    c2.restore();
  }
  disc3(c2, 0, 0, 65, "#fff0bc", "#5c2c18", 4);
  const red3 = grad(c2, -21, -61, 19, 52, ["#f84924", "#c50815", "#850e20"]);
  disc3(c2, 0, 0, 58, red3);
  disc3(c2, 0, 0, 42, grad(c2, 0, -43, 0, 42, ["#ffffdd", "#fada8f"]));
  disc3(c2, 0, 0, 26, red3, "#8c241a", 3);
  disc3(c2, 0, 0, 7, "#ffde67");
  path4(c2, "M-89 -23 A91 91 0 0 1 -20 -89", null, light, 5);
}
function jar(c2) {
  const body2 = "M-36 -69Q-34 -54 -56 -49C-97 -39 -98 -4 -81 34Q-65 70 -50 85L-47 96Q-2 107 47 96L50 85Q67 68 81 34C98 -4 97 -39 56 -49Q34 -54 36 -69Z";
  rim2(c2, body2, band2(c2, 88, ["#421722", "#96351f", "#d97935", "#b84a22", "#773020", "#451626", "#76271a"]));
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
    path4(c2, "M-84 -6Q0 13 84 -6", null, i % 2 ? "#feb97524" : "#53192430", 2);
    c2.restore();
  }
  for (const y of [-33, 59]) {
    c2.save();
    c2.translate(0, y);
    path4(c2, "M-82 -8Q0 11 82 -8L85 4Q0 25 -85 4Z", "#632213", "#fecc70", 3);
    c2.restore();
  }
  path4(c2, "M-84 43 Q0 105 84 43V110H-84Z", "#3a0b1a6e");
  path4(c2, "M-51 85Q0 96 51 85", null, band2(c2, 51), 6);
  c2.restore();
  path4(c2, "M-69 -3Q-72 4 -65 19", null, "#ffeeb1ad", 7);
  path4(c2, "M-62 -14L-61 -14", null, light, 6);
  path4(c2, "M0 -46L58 12 0 71 -58 12Z", "#580d1a", ink3, 9);
  path4(c2, "M0 -46L58 12 0 71 -58 12Z", grad(c2, 0, -40, 0, 67, ["#e83216", "#9d0618"]), gold4, 4.5);
  path4(c2, "M-24 -10l6 5 M-29 4l7 5 M-27 30l9 -11 M-10 -11H26 M-1 -11V3L-5 13 M15 -11V11H23 M-10 0H25V34H-10Z M-9 21H23", null, "#ffedaa", 5.6);
  oval2(c2, 0, -74, 50, 14, "#6a1a1a", ink3, 6);
  const lid = "M-50 -80L-38 -97Q-3 -107 37 -98L50 -80L55 -67L39 -50 17 -62 -6 -45 -29 -60 -51 -49 -62 -69Z";
  rim2(c2, lid, band2(c2, 55, silk));
  path4(c2, "M-37 -91Q0 -103 35 -91", null, "#ff8e48", 6);
  path4(c2, "M-52 -76Q0 -66 52 -76", null, "#471513", 13);
  path4(c2, "M-52 -76Q0 -66 52 -76", null, gold4, 7);
  path4(c2, "M22 -74Q61 -101 69 -73 Q68 -60 35 -70L51 -42 37 -34 32 -67", null, ink3, 10);
  path4(c2, "M22 -74Q61 -101 69 -73 Q68 -60 35 -70L51 -42 37 -34 32 -67", null, gold4, 5);
  button(c2, 29, -71, 8);
}
function shield(c2) {
  const shape2 = "M0 -101L85 -69L82 4Q79 63 0 105Q-79 63 -82 4L-85 -69Z";
  rim2(c2, shape2, metal2(c2, 90));
  const inset = "M0 -83L69 -58L65 11Q60 55 0 86Q-60 55 -65 11L-69 -58Z";
  path4(c2, inset, band2(c2, 70, ["#72301b", "#d28541", "#ad592a", "#5a281b"]), ink3, 5);
  c2.save();
  c2.clip(new Path2D(inset));
  for (let i = -3; i < 3; i++) {
    c2.save();
    c2.translate(i * 29 + 14, 0);
    path4(c2, "M0 -83V81", null, "#42251c", 5);
    path4(c2, "M3 -83V77", null, "#f9ae63", 2);
    path4(c2, "M12 -72Q5 -52 11 -21T11 51M19 -61Q22 -33 15 8T18 57", null, "#5a25196e", 2);
    c2.restore();
  }
  path4(c2, "M-70 -45L0 -18 70 -45 70 -28 0 -1 -70 -28Z M0 -95L15 -86 10 77 0 88 -10 77 -15 -86Z", band2(c2, 70, teal), ink3, 3);
  c2.restore();
  mirror(c2, () => {
    path4(c2, "M0 -94L76 -64 74 -20 53 -27 55 -51 0 -72Z", band2(c2, 72, teal), "#efc573", 3);
    path4(c2, "M74 4Q73 52 0 96L0 73Q49 48 54 10Z", band2(c2, 85, teal), gold4, 3);
    for (const [x, y] of [[62, -52], [66, -34], [61, 19], [42, 51], [17, 73]]) button(c2, x, y, 6);
  });
  path4(c2, "M0 -59L21 -20 55 0 22 21 0 56 -22 21 -55 0 -21 -20Z", metal2(c2, 53), ink3, 5);
  disc3(c2, 0, 0, 35, "#142536", gold4, 4);
  const boss2 = c2.createRadialGradient(-9, -14, 1, -4, -4, 31);
  ["#f4ffff", "#8accce", "#427783", "#14293b", "#609daa"].forEach((k, i) => boss2.addColorStop(i / 4, k));
  disc3(c2, 0, 0, 26, boss2, ink3, 3);
  path4(c2, "M-17 -12Q-11 -23 2 -20", null, "#f4ffed", 4);
}
function clasp(c2) {
  disc3(c2, 0, 0, 82, metal2(c2, 88), ink3, 9);
  disc3(c2, 0, 0, 61, "#1f2d34", ink3, 5);
  disc3(c2, 0, 0, 53, "#6a3218", gold4, 3);
  for (let i = 0; i < 8; i++) button(c2, Math.cos(i * tau3 / 8) * 72, Math.sin(i * tau3 / 8) * 72, 6);
  const bolt = "M-103 -19L-95 -27H95L103 -19V19L95 27H-95L-103 19Z";
  rim2(c2, bolt, grad(c2, 0, -28, 0, 28, ["#f4ab51", "#ac5d30", "#592315", "#361d22"]));
  mirror(c2, () => {
    path4(c2, "M99 -23L88 -28 80 -28 80 26 88 28 99 22Z", metal2(c2, 64), ink3, 3);
    path4(c2, "M54 -26V26M62 -26V26", null, light, 4);
    path4(c2, "M34 -41C55 -111 92 -66 51 -38L28 -23", null, ink3, 17);
    path4(c2, "M34 -41C55 -111 92 -66 51 -38L28 -23", null, "#cf161d", 11);
    path4(c2, "M34 -41C55 -111 92 -66 51 -38L28 -23", null, "#ff8351", 3);
    path4(c2, "M20 30Q23 67 57 88L48 88 46 99Q8 71 11 42Z", "#d51323", ink3, 4);
    path4(c2, "M17 42Q27 75 49 89", null, gold4, 3);
  });
  woven(c2, false);
}
function woven(c2, jade2) {
  const rope = jade2 ? "#22a5a3" : "#ef2323";
  const knot = "M0 -65L30 -36Q71 -36 59 0L30 30Q32 66 0 62L-30 34Q-68 31 -59 0L-31 -30Q-28 -66 0 -65Z";
  path4(c2, knot, jade2 ? "#125969" : "#8d1319", ink3, 8);
  path4(c2, knot, null, gold4, 4);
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
    for (const [k, w] of [[ink3, 22], [rope, 16], [jade2 ? "#aefff2" : "#ffb45d", 4]]) path4(c2, weave, null, k, w);
    c2.restore();
  }
  path4(c2, "M0 -27L27 0 0 27 -27 0Z", metal2(c2, 27), ink3, 5);
  path4(c2, "M0 -17L17 0 0 17 -17 0Z", jade2 ? "#0a4c59" : "#870f18", light, 2.5);
  disc3(c2, 0, 0, 6, "#fff6c9");
}
function cord(c2) {
  mirror(c2, () => {
    const loop = "M0 -106C-7 -72 76 -81 76 -31Q96 -20 86 11 Q78 37 40 23";
    const lower = "M39 4 C101 19 69 97 17 42";
    for (const d of [loop, lower]) {
      path4(c2, d, null, ink3, 24);
      path4(c2, d, null, "#ab5c22", 17);
      path4(c2, d, null, "#ffd36b", 11);
      c2.save();
      c2.setLineDash([3, 9]);
      path4(c2, d, null, "#fff8c4", 8);
      c2.restore();
    }
    path4(c2, "M6 37L31 62 44 108 27 100 17 115 -5 47Z", band2(c2, 37, silk), ink3, 4);
    path4(c2, "M9 51L26 99", null, gold4, 4);
  });
  path4(c2, "M-15 -94V-55H15V-94Z", band2(c2, 15), ink3, 4);
  path4(c2, "M-15 -87H15M-15 -77H15M-15 -67H15", null, "#6a371d", 3);
  woven(c2, true);
}
function innerTarget(c2) {
  c2.save();
  c2.scale(0.61, 0.61);
  target2(c2, true);
  c2.restore();
}
function gate(c2, open) {
  const bronze2 = metal2(c2, 80);
  path4(c2, "M-85 -63H85V82H-85Z", "#121d29", ink3, 6);
  if (open) innerTarget(c2);
  else {
    for (let i = 0; i < 6; i++) {
      const x = -66 + i * 22;
      path4(c2, "M" + x + " -59h22V78h-22Z", grad(c2, x, 0, x + 22, 0, ["#622a20", "#ae4832", "#79301c"]), ink3, 2);
    }
    for (const y of [-37, 39]) {
      c2.save();
      c2.translate(0, y);
      path4(c2, "M-67 -9H67V9H-67Z", "#283848", gold4, 2);
      for (const x of [-50, -24, 0, 24, 50]) button(c2, x, 0, 4.5);
      c2.restore();
    }
    path4(c2, "M-56 -16H56V16H-56Z", band2(c2, 56), ink3, 5);
    path4(c2, "M-44 -9H44V9H-44Z", "#40272b", gold4, 2);
    disc3(c2, 0, 0, 21, bronze2, ink3, 4);
    path4(c2, "M-6 -7H6V8H-6Z", ink3);
  }
  mirror(c2, () => {
    path4(c2, "M62 -61H87V79H62Z", band2(c2, 87, silk), ink3, 6);
    path4(c2, "M69 -61V70", null, "#fc7743", 4);
    path4(c2, "M58 55H90V73L96 77V86H53V77L58 73Z", bronze2, ink3, 5);
    path4(c2, "M57 -54H90V-32H57Z", bronze2, ink3, 3);
  });
  const eaves = "M-96 -79Q-53 -68 -25 -99L-23 -105H23L25 -99Q54 -68 96 -79L85 -58Q0 -43 -85 -58Z";
  rim2(c2, eaves, grad(c2, 0, -99, 0, -52, ["#122133", "#427882", "#173341", "#0d1324"]));
  for (let i = -4; i <= 4; i++) path4(c2, "M" + i * 7 + " -95Q" + i * 12 + " -74 " + i * 19 + " -61", null, "#82acab", 2.6);
  path4(c2, "M-88 -65Q0 -47 88 -65", null, gold4, 4);
  path4(c2, "M0 -95L20 -76 0 -57 -20 -76Z", "#bc2918", light, 4);
  button(c2, 0, -77, 6);
}
function flag(c2, open) {
  if (open) innerTarget(c2);
  mirror(c2, () => {
    const curtain = open ? "M-3 -73Q19 -5 64 12L56 68 82 93 90 63 80 8 86 -73Z" : "M0 -74V54L41 93 80 56 84 -74Z";
    rim2(c2, curtain, band2(c2, 85, silk));
    if (open) {
      path4(c2, "M24 -65Q38 -21 74 7L72 70M56 -68Q54 -32 74 7", null, "#ff8459", 5);
      path4(c2, "M57 -1L85 -9 88 7 62 17Z", metal2(c2, 77), ink3, 4);
    } else {
      path4(c2, "M71 -64L68 49 42 74 11 47V-64", null, gold4, 4);
      path4(c2, "M56 -54Q17 -42 21 -3Q37 -10 43 16L58 30Q57 -16 44 -27Z", "#f4ac47");
      path4(c2, "M44 42L30 26 43 5 56 26Z", "#ffc665");
    }
  });
  path4(c2, "M-87 -85H87V-69H-87Z", grad(c2, 0, -85, 0, -69, [light, "#d59735", "#734023"]), ink3, 5);
  for (const x of [-94, 94]) button(c2, x, -77, 9);
  for (const x of [-64, -32, 32, 64]) path4(c2, "M" + x + " -85v20", null, "#f7c865", 7);
}
var art = { disc: (c2) => target2(c2), jar, shield, latch: clasp, flagcord: cord, flag, gate };
function stamp2(kind, open) {
  const key4 = kind + (open ? "1" : "0");
  if (stamps2.has(key4)) return stamps2.get(key4);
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
  stamps2.set(key4, c2 ? layer : null);
  return stamps2.get(key4);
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

// ../../v8/trails.mjs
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
var TAU4 = 2 * Math.PI;
var clamp2 = (x) => Math.max(0, Math.min(1, x));
var shimmer = (i, t) => 0.5 + 0.5 * Math.sin(i * 15.27 + t * 6);
function ink4(c2, color, w) {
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
  c2.ellipse(x, y, rx, ry, 0, 0, TAU4);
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
        ink4(c2, "#ffe785", 0.5);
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
        ink4(c2, shade, 0.65);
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
      ink4(c2, shade, 1);
      oval3(c2, 0, 0, 4, 6.4, hot);
      ink4(c2, "#ffb14c", 0.7);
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
        c2.rotate(TAU4 / 6);
      }
      ink4(c2, "#347fc8", 2.6);
      ink4(c2, light3, 1.3);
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
      ink4(c2, shade, 0.9);
      c2.beginPath();
      c2.moveTo(-11, 4);
      c2.quadraticCurveTo(1, -4, 12, -4);
      c2.quadraticCurveTo(8, 2, -11, 4);
      fill(c2, hot);
      c2.beginPath();
      c2.moveTo(-8, 2.7);
      c2.quadraticCurveTo(0, -2, 13, -4);
      ink4(c2, light3, 0.9);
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
      ink4(c2, shade, 0.9);
      c2.beginPath();
      c2.moveTo(-14, -5);
      c2.quadraticCurveTo(0, -1, 11, 2);
      ink4(c2, light3, 1.5);
      for (let x = -6; x < 6; x += 4) {
        c2.beginPath();
        c2.moveTo(x - 3, -4 + (x + 6) * 0.21);
        c2.lineTo(x + 1, x * 0.27 - 0.45);
        c2.lineTo(x - 3, 1.1);
        ink4(c2, "#ffd96b", 0.7);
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
      ink4(c2, shade, 0.82);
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
  ink4(c2, "#894321", 4);
  ink4(c2, "#fff4b5", 2);
  c2.beginPath();
  c2.moveTo(6, 0);
  c2.lineTo(-11, 5);
  c2.lineTo(-8, 0);
  c2.lineTo(-11, -5);
  c2.closePath();
  fill(c2, "#fff1ad");
  ink4(c2, "#ffa845", 0.9);
  for (const s2 of [-1, 1]) for (let j = 0; j < 4; j++) {
    c2.beginPath();
    c2.moveTo(-30 - j * 3, 0);
    c2.lineTo(-34 - j * 3, 4 * s2);
    ink4(c2, "#ffdf81", 1.7);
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
  const line4 = [], steps = 24;
  for (let i = 0; i <= steps; i++) {
    const u = first + (t - first) * i / steps;
    line4.push(point2(u));
  }
  c2.beginPath();
  for (const p of line4) c2.lineTo(p.x, p.y);
  c2.globalAlpha = opacity * 0.25;
  ink4(c2, ramp2(shade), scale * 13);
  c2.globalAlpha = opacity * 0.58;
  ink4(c2, ramp2(hot), scale * 8);
  c2.globalAlpha = opacity;
  ink4(c2, ramp2(hot), scale * 4);
  ink4(c2, ramp2(light3), scale * 1.8);
  if (!reduced2) {
    const accent = ramp2(light3);
    for (const sign of [-1, 1]) {
      c2.beginPath();
      for (let i = 0; i <= steps; i++) {
        const p = line4[i], q = line4[Math.max(0, i - 1)], u = i / steps;
        const dx2 = p.x - q.x, dy = p.y - q.y, len = Math.hypot(dx2, dy) || 1;
        const d = scale * sign * (4 + 7 * Math.sin((t - first) * 11 * u + time2 * 4.1)) * Math.sin(u * Math.PI);
        c2.lineTo(p.x - dy * d / len, p.y + dx2 * d / len);
      }
      c2.globalAlpha = opacity * 0.88;
      ink4(c2, accent, scale * 1.14);
    }
    const step2 = id === 2 || id === 6 ? 0.113 : 0.087;
    for (let i = 0; i < 19; i++) {
      const u = 0.018 + i * step2;
      if (u >= t) break;
      const age = (t - u) / span;
      if (age >= 1) continue;
      const emit = u + (t - u) * 0.13;
      const p = point2(emit), q = point2(emit - 4e-3);
      const angle2 = Math.atan2(p.y - q.y, p.x - q.x);
      const r = scale * (i % 2 ? -1 : 1) * (7 + age * 20 + 4 * Math.sin(time2 * 3 + i * 11)) * clamp2(age * 7);
      const x = p.x - Math.sin(angle2) * r, y = p.y + Math.cos(angle2) * r;
      const power = clamp2(age * 5) * clamp2((1 - age) * 2);
      c2.globalAlpha = opacity * power;
      const k = scale * (0.65 + 0.32 * power) * (0.79 + 0.23 * shimmer(i, time2 * 0.32));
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

// ../../v8/volley.mjs
var rock = { ink: "#5e130a", body: "#bd2912", edge: "#ff7825", foil: "#ffca4f", tip: "#fff4be" };
var tide = { ink: "#062d52", body: "#1265a6", edge: "#1bbdd5", foil: "#79f4fb", tip: "#ecfffc" };
var smooth3 = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
var line2 = (c2, tint, w) => {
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
  return (q, j = 0) => {
    if (q < 0.16) return [lerp2(gx, x, q / 0.16) + j, lerp2(gy, y, q / 0.16)];
    if (q > 0.77) {
      const t2 = (q - 0.77) / 0.23, v2 = 1 - t2;
      return [v2 * v2 * n + 2 * v2 * t2 * tx + t2 * t2 * hx + j, v2 * v2 * m + 2 * v2 * t2 * ty + t2 * t2 * hy];
    }
    const t = (q - 0.16) / 0.61, v = 1 - t;
    return [v ** 3 * x + 3 * v * v * t * a + 3 * v * t * t * d + t ** 3 * n + j, v ** 3 * y + 3 * v * v * t * b + 3 * v * t * t * e + t ** 3 * m];
  };
}
function limb2(c2, point2, p, full, age, reduced2, power, side) {
  const warm = p === rock;
  const spread = (full ? 1.04 : 0.64) * (0.44 + 0.56 * power);
  const gap = (reduced2 ? 0 : 3 * Math.sin(age * 2.25 + side)) + 3;
  const at = (t, j) => point2(t, 12 + (j + gap) * spread);
  const glow3 = c2.createLinearGradient(...at(0.02, 0), ...at(1, 0));
  for (const [u, col] of [[0, p.edge + "00"], [0.24, p.body + "55"], [0.53, p.edge + "a0"], [0.8, p.foil + "78"], [1, p.edge + "00"]]) glow3.addColorStop(u, col);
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
  fill2(c2, glow3);
  line2(c2, p.edge + "a8", 1.1);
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
  line2(c2, p.edge + "55", 6);
  line2(c2, p.foil, 1.9);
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
  line2(c2, p.tip, 1.6);
  if (!full || reduced2) return;
  const alpha = c2.globalAlpha;
  for (let i = 0; i < 4; i++) {
    const t = (i * 0.25 + age * 0.78 + side * 0.12) % 1;
    const q = 1 - t;
    c2.globalAlpha = alpha * Math.sin(t * Math.PI) ** 1.2;
    const offset = 9 + q * (i === 1 ? 65 : 41);
    const [x, y] = at(q, offset);
    c2.beginPath();
    c2.moveTo(x, y);
    c2.quadraticCurveTo(...at(q + 0.05, offset + 7), ...at(q + 0.1, offset + 11));
    line2(c2, p.ink + "77", 6);
    line2(c2, p.foil, 4);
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
  const t = Math.max(0, age), power = reduced2 ? 1 : smooth3(t / 0.64);
  c2.save();
  c2.translate(x, y);
  c2.scale(k, k);
  c2.translate(...g2.actor.grip);
  c2.rotate(g2.actor.angle);
  c2.lineJoin = "round";
  c2.lineCap = "round";
  c2.globalAlpha *= (fx.full ? 1 : 0.79) * (reduced2 ? 1 : smooth3(t / 0.15));
  limbs.forEach((points, i) => limb2(c2, limbTrack(points), p, fx.full, t, reduced2, power, i));
  const mid = -11;
  const grip = (limbs[0][0] + limbs[1][0]) / 2;
  const length = fx.full ? 74 : 46;
  c2.globalAlpha *= 0.42 + 0.55 * power;
  const edge = c2.createLinearGradient(grip - length, mid, grip + 25, mid);
  edge.addColorStop(0, p.edge + "00");
  edge.addColorStop(0.48, p.foil);
  edge.addColorStop(0.93, p.tip);
  edge.addColorStop(1, p.foil + "00");
  c2.beginPath();
  c2.moveTo(grip - length, mid);
  c2.lineTo(grip + 25, mid);
  line2(c2, edge, 4.6);
  light2(c2, grip + 17, mid, fx.full ? 26 : 16, p);
  c2.restore();
}
function release2(c2, g2, round, p, tip, u, scale) {
  const t = u / 0.23, alpha = c2.globalAlpha;
  c2.globalAlpha = alpha * smooth3(t * 5) * smooth3((1 - t) * 1.55);
  drawnLimbs(g2, round).forEach((points, i) => {
    const [a, b] = limbTrack(points)(0.94 - 0.72 * t, 8);
    const sx = a, sy = b;
    const dx2 = tip.x - sx, dy = tip.y - sy;
    const start2 = Math.max(0, (t - 0.23) * 1.15);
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
    for (let j = 0; j <= 10; j++) c2.lineTo(...at(lerp2(start2, 1, j / 10), 0));
    for (let j = 9; j >= 0; j--) {
      const w = p === rock ? j === 4 ? 13 : 5 : 7;
      c2.lineTo(...at(lerp2(start2, 1, j / 10), w * scale * Math.sin(j * Math.PI / 10)));
    }
    c2.closePath();
    fill2(c2, grad2);
    line2(c2, p.foil, scale);
  });
  c2.globalAlpha = alpha;
}
function wake(g2, aim, u, span, width) {
  return (q, y = 0) => {
    const t = u - q * span;
    const a = arrowPath(g2, aim, t), b = arrowPath(g2, aim, t + 1e-3);
    const dx2 = b.x - a.x, dy = b.y - a.y;
    const f = y * width / Math.hypot(dx2, dy);
    return [a.x - dy * f, a.y + dx2 * f];
  };
}
function plume2(c2, p, at, side, alpha) {
  const a = (q, y) => at(q, y * side);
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
  line2(c2, p.ink + "9a", 1.3);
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
  line2(c2, p.foil, 1.7);
}
function drawFlight(c2, g2, round, fx, reduced2) {
  if (!fx || !round.projectile) return;
  const { u, aim } = round.projectile;
  if (u <= 0) return;
  const p = fx.kind === "plate" ? rock : tide;
  const hasTrail = round.gear?.trail != null;
  const scale = clamp(g2.unit / 420, 0.8, 1.7);
  const length = (hasTrail ? 85 : fx.full ? 150 : 112) * scale;
  const q = arrowPath(g2, aim, u), r = arrowPath(g2, aim, u - 0.01);
  const span = Math.min(u, (reduced2 ? 0.64 : 1) * length * 0.01 / Math.hypot(q.x - r.x, q.y - r.y), 0.56);
  const stretch = smooth3(u * g2.length / (0.53 * length));
  const width = scale * (fx.full ? 1.24 : 0.63) * (reduced2 ? 0.45 : 1) * (0.35 + 0.65 * stretch);
  const at = wake(g2, aim, u, span, width);
  const [x, y] = at(1);
  c2.save();
  c2.lineJoin = "round";
  c2.lineCap = "round";
  if (fx.full && !reduced2 && u < 0.23) release2(c2, g2, round, p, q, u, scale);
  const alpha = c2.globalAlpha * (hasTrail ? 0.72 : 1) * smooth3(u / 0.07);
  if (!reduced2 && fx.full) {
    plume2(c2, p, at, 1, alpha * stretch);
    plume2(c2, p, at, -1, alpha * 0.91 * stretch);
  }
  const ink7 = c2.createLinearGradient(x, y, q.x, q.y);
  ink7.addColorStop(0, p.body + "00");
  ink7.addColorStop(0.42, p.body + "bd");
  ink7.addColorStop(0.83, p.edge);
  ink7.addColorStop(1, p.foil);
  c2.globalAlpha = alpha;
  c2.beginPath();
  c2.moveTo(x, y);
  for (let i = 19; i >= 0; i--) c2.lineTo(...at(i / 20));
  line2(c2, ink7, 10 * width);
  line2(c2, ink7, 7 * width);
  const ridge2 = c2.createLinearGradient(x, y, q.x, q.y);
  ridge2.addColorStop(0, p.edge + "00");
  ridge2.addColorStop(0.45, p.foil);
  ridge2.addColorStop(1, p.tip);
  line2(c2, ridge2, 2.6 * scale);
  if (!reduced2) light2(c2, q.x, q.y, (fx.full ? 14 : 9) * scale, p);
  c2.restore();
}
function drawDraft(c2, g2, s2, fx, age, reduced2) {
  if (!fx?.full || reduced2 || age <= 0) return;
  const limbs = drawnLimbs(g2, s2);
  if (limbs.length !== 2) return;
  const k = g2.size / 512;
  const p = fx.kind === "plate" ? rock : tide;
  const rise3 = smooth3(age / 0.55) * g2.actor.lift;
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
    const drift2 = Math.sin(age * 2.7 + side) * 5;
    const wind2 = c2.createLinearGradient(-382, 0, 4, 0);
    wind2.addColorStop(0, p.edge + "00");
    wind2.addColorStop(0.4, p.edge + "a4");
    wind2.addColorStop(0.92, p.foil);
    wind2.addColorStop(1, p.tip);
    c2.globalAlpha = rise3 * 0.91;
    c2.beginPath();
    c2.moveTo(-432, -91 + drift2);
    if (p === rock) {
      c2.lineTo(-239, -8 + drift2);
      c2.lineTo(-275, -33 + drift2);
      c2.lineTo(-154, 5);
      c2.lineTo(-174, -7);
      c2.lineTo(-73, 9);
      c2.lineTo(0, 0);
      c2.lineTo(-148, -3);
      c2.lineTo(-245, -24);
      c2.lineTo(-212, -6);
    } else {
      c2.bezierCurveTo(-255, -56 + drift2, -185, 43 + drift2, 0, 0);
      c2.bezierCurveTo(-159, 17, -191, -22 + drift2, -284, -42 + drift2);
      c2.quadraticCurveTo(-227, -19, -246, -19);
    }
    c2.closePath();
    fill2(c2, wind2);
    c2.beginPath();
    c2.moveTo(-395, -80 + drift2);
    c2.bezierCurveTo(-240, -30 + drift2, -119, 23 + drift2, 0, 0);
    line2(c2, wind2, 4);
    c2.beginPath();
    c2.moveTo(-263, -2);
    c2.quadraticCurveTo(-158, 38 + drift2, -62, 14);
    c2.globalAlpha = rise3 * 0.7;
    line2(c2, wind2, 2.5);
    for (let i = 0; i < 6; i++) {
      const u = (i * 0.16667 + age * (0.53 + i * 0.019)) % 1;
      c2.globalAlpha = rise3 * Math.sin(u * Math.PI) ** 1.4;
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

// ../../v8/bulwark.mjs
var sat = (x) => Math.min(1, Math.max(0, x));
var rise2 = (x) => 1 - (1 - sat(x)) ** 3;
var ease2 = (x) => sat(x) ** 2 * (3 - 2 * sat(x));
var cuts = /* @__PURE__ */ new Map();
function carve(c2, d, fill3, edge, width = 1) {
  let path5 = cuts.get(d);
  if (!path5) {
    path5 = new Path2D(d);
    cuts.set(d, path5);
  }
  if (fill3) {
    c2.fillStyle = fill3;
    c2.fill(path5);
  }
  if (edge) {
    c2.lineWidth = width;
    c2.strokeStyle = edge;
    c2.stroke(path5);
  }
}
function wash(c2, x1, y1, x2, y2, ...inks) {
  const g2 = c2.createLinearGradient(x1, y1, x2, y2);
  inks.forEach((ink7, i) => g2.addColorStop(i / (inks.length - 1), ink7));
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
  const k = rise2((t - delay) / 0.21);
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
  const y = -208 + rise2((t - delay - 0.06) / 0.54) * 278;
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
  const k = rise2((t - 0.05) / 0.37);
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
  const k = rise2(t / 0.24);
  if (k === 0) return;
  c2.save();
  c2.translate(96, -109);
  c2.scale(k, k);
  c2.translate(-96, 109);
  haze(c2, 92, -111, 68, 118, "#17bcdf99");
  const pool = wash(c2, 0, 0, 0, -218, "#048aa355", "#015174dd", "#102f51ef", "#47d6f5a2");
  carve(c2, "M-13 -6C136 -25 110 -147 40 -212C158 -176 155 -17 28 -4Z", pool);
  const rows = 10;
  for (let j = rows - 1; j >= 0; j--) {
    for (let i = full ? -1 : 0; i <= 1; i++) {
      const u = (j + 0.6 + (i === 0 ? 0 : 0.42)) / rows;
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
  const ink7 = rock2 ? "#71231f" : "#037093", rim3 = rock2 ? "#ffd265" : "#dcffff";
  for (let i = 0; i < (full ? 18 : 9); i++) {
    const { delay, tilt, speed, spin, size } = chips[i];
    const f = (t - delay - 0.054) / 0.79;
    if (f <= 0 || f >= 1) continue;
    const r = (1 - Math.exp(-2.7 * f)) * speed * (parry ? 1 : 0.83);
    const x = Math.cos(tilt) * r, y = Math.sin(tilt) * r + (rock2 ? 72 : 42) * f * f - (parry ? 32 : 8) * f;
    c2.save();
    c2.translate(x, y);
    c2.globalAlpha *= rise2(f / 0.1) * (1 - ease2((f - 0.36) / 0.64));
    c2.rotate(tilt + spin * f);
    if (blast && i % 3 === 0) {
      c2.scale(size, size);
      carve(c2, "M-3 0L0 -.27L1 0L0 .29Z", rim3);
    } else if (rock2) {
      c2.scale(size, size);
      carve(c2, "M-1 -.38L.44 -.74L1 .3L.19 .93L-.62 .52Z", ink7, rim3, 0.19);
      carve(c2, "M-1 -.38L.44 -.74L-.25 .21Z", rim3);
    } else {
      c2.scale(size, size);
      carve(c2, "M-1.6 0Q.65 -1.2 1 0Q.42 .89 -1.6 0Z", "#5ee5fa", rim3, 0.16);
    }
    c2.restore();
  }
}
function drawWard(c2, g2, round, fx, age, kind, result3, reduced2) {
  if (!fx || age < 0 || age >= 1.15 || result3 !== "absorb" && result3 !== "parry") return;
  const rock2 = fx.kind === "plate", parry = result3 === "parry";
  const t = reduced2 ? 0.34 : age;
  const size = g2.size / 200, offset = round.mounted ? 16 : 0;
  c2.save();
  c2.globalAlpha *= rise2(age / 0.085) * (1 - ease2((age - 0.47) / 0.68)) * (fx.full ? 0.98 : 0.87);
  c2.translate(g2.heroX + (offset + (parry ? 11 * rise2(t / 0.29) : 0)) * size, g2.foot + (g2.delta || 0));
  c2.scale(size, size);
  c2.lineJoin = "bevel";
  c2.lineCap = "round";
  if (rock2) mountains(c2, t, fx.full);
  else tide2(c2, t, fx.full);
  c2.translate(rock2 ? 114 : 121, -117);
  if (!reduced2) {
    scatter(c2, t, rock2, fx.full, parry, kind === "blast");
    const reach = rise2((t - 0.035) / 0.32) * (parry ? 1 : 0.6);
    c2.globalAlpha *= 1 - ease2((t - 0.2) / 0.46);
    c2.scale(reach, reach);
    const rim3 = rock2 ? "#fff1a8" : "#e1ffff";
    if (parry) carve(c2, "M-2 6Q26 -55 123 -93Q33 -48 4 14Z", rim3);
    carve(c2, "M2 -8Q32 14 40 68Q20 6 -1 2Z", rim3);
    haze(c2, 1, 0, 34, 40, rock2 ? "#ffb820a9" : "#66fbff9a");
  }
  c2.restore();
}

// ../../v8/paint.mjs
var TAU5 = Math.PI * 2;
var flame = "#ffb24f";
var gold5 = "#ffed9b";
var ice = "#a5ecec";
var ellipse = (ctx, x, y, rx, ry, fill3) => {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU5);
  ctx.fillStyle = fill3;
  ctx.fill();
};
function glow2(ctx, x, y, r, col, alpha = 1) {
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
  c2.arc(x, y, r, 0, TAU5);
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
function createPainter(canvas, city2, reduced2) {
  const c2 = canvas.getContext("2d", { alpha: false });
  const base = document.createElement("canvas");
  const nightMap = document.createElement("canvas");
  const field2 = document.createElement("canvas");
  const petals = [];
  const sparks = [];
  let backdrop;
  function resize(g2, home2, round) {
    const { w, h, portrait } = g2;
    const dpr = Math.min(Math.max(1.5, devicePixelRatio), 3, Math.sqrt(41e5 / (w * h)));
    for (const layer of [canvas, base, nightMap, field2]) {
      layer.width = Math.round(w * dpr);
      layer.height = Math.round(h * dpr);
      const ctx = layer.getContext("2d");
      ctx.setTransform(layer.width / w, 0, 0, layer.height / h, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
    }
    const b = base.getContext("2d");
    const baseY = portrait && home2 ? Math.min(h * 0.812, document.getElementById("start").getBoundingClientRect().top - 11) : g2.foot;
    const k = portrait ? (baseY - 9) / 848 : Math.max(w / 1536, h / 1024);
    const dx2 = portrait ? w * 0.25 - 592 * k : (w - 1536 * k) * 0.5;
    const y = portrait ? 0 : Math.min(0, (h - k * 1024) * 0.23);
    b.fillStyle = "#051424";
    b.fillRect(0, 0, w, h);
    b.drawImage(city2, dx2, y, 1536 * k, 1024 * k);
    if (!portrait) {
      const roofY = home2 ? h * 0.821 : g2.foot - 10;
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
    if (home2 && !portrait) shade(0, 0, w, 0, [[0, "#01111fd4"], [0.325, "#07182968"], [0.58, "#01152300"], [1, "#01152315"]]);
    if (home2 && portrait) shade(w, 0.15 * h, 0.5 * w, 0.39 * h, [[0, "#06122478"], [1, "#0d324000"]]);
    shade(0, 0, 0, h, [[0, "#041422c5"], [0.18, "#0521350c"], [0.53, "#09162600"], [0.8, "#030d1c32"], [1, "#020915c1"]]);
    if (!home2 && round.weather !== "night") {
      const { image: image2, tile = 0, cols = 1, rows = 1 } = portrait && w / h < 0.78 && round.scenery.vertical || round.scenery;
      const sw = image2.width / cols, sh = image2.height / rows;
      const scale = Math.max(w / (sw - 5), h / (sh - 5));
      const bw = (sw - 5) * scale, bh = (sh - 5) * scale;
      const focus = [0.35, 0.52, 0.52, 0.39, 0.33, 0.55, 0.64, 0.64, 0.52, 0.51, 0.5, 0.5][round.chapter];
      b.drawImage(image2, sw * (tile % cols) + 2.5, sh * Math.floor(tile / cols) + 2.5, sw - 5, sh - 5, (w - bw) * focus, (h - bh) * 0.41, bw, bh);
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
  function cityLights(g2, light3, time2, home2) {
    const { x, y, k, sy } = backdrop;
    const { w, h, unit: unit2 } = g2;
    c2.drawImage(base, 0, 0, w, h);
    if (!home2) {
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
      const r = (i % 3 + 4) * unit2 * 4e-3;
      glow2(c2, px, py, r * 1.58, flame, intensity * (0.31 + 0.08 * Math.sin(time2 * 3.3 + i)));
      ellipse(c2, px, py, r * 0.22, r * 0.06, "rgba(255,204,105," + intensity * 0.83 + ")");
    });
    c2.restore();
    for (let i = 0; i < (home2 ? 48 : 12) + 42 * light3; i++) {
      const u = i * 217 % 983 / 983 + Math.sin(time2 * 0.38 + i * 54) * 0.011;
      const abs = (i * 0.7632 + time2 * (9e-3 + i % 5 * 1e-3)) % 1;
      const py = h * (0.69 - abs * 0.68);
      const px = u * w;
      const size = (1 + i * 19 % 8 * 0.65) * unit2 / 610;
      const lamp = i % 4 === 0 || i % 7 === 0;
      c2.globalAlpha = clamp((1 - abs) * 5) * clamp(abs * 12) * (home2 ? 0.94 : 0.53);
      if (lamp) {
        c2.save();
        c2.translate(px, py);
        c2.rotate(Math.sin(i + time2) * 0.15);
        glow2(c2, 0, 0, size * 5, "#ff9638", 0.62);
        c2.fillStyle = "#ff914c";
        c2.fillRect(-size * 0.68, -size, size * 1.36, size * 1.75);
        ellipse(c2, 0, size * 0.49, size * 0.55, size * 0.36, "#ffec91");
        c2.restore();
      } else {
        ellipse(c2, px, py, size * 0.24, size * 0.32, "#ffd591");
        if (i % 3 === 0) glow2(c2, px, py, size * 2.8, flame, 0.64);
      }
    }
    c2.globalAlpha = 1;
  }
  function archer(g2, home2, time2, s2) {
    const { w, h, heroX, foot: foot3, size, portrait } = g2;
    const scale = home2 ? Math.min(portrait ? 0.91 * w : 0.55 * w, (portrait ? 0.407 : 0.71) * h) : size;
    const x = home2 ? w * (portrait ? 0.445 : 0.716) : heroX;
    const y = home2 ? portrait ? backdrop.baseY : h * 0.867 : foot3;
    c2.save();
    const ground2 = s2?.mounted && !home2 ? y + g2.delta - scale * 0.038 : y;
    c2.save();
    c2.translate(x, ground2);
    c2.scale(1, 0.122);
    const shadow = c2.createRadialGradient(0, 0, 0, 0, 0, scale * 0.48);
    shadow.addColorStop(0, "#020815b5");
    shadow.addColorStop(0.69, "#02081588");
    shadow.addColorStop(1, "#02081500");
    c2.fillStyle = shadow;
    c2.fillRect(-scale * 0.5, -scale * 0.5, scale, scale);
    c2.restore();
    if (home2) {
      c2.translate(x, y);
      if (!portrait) c2.scale(-1, 1);
      glow2(c2, 0, -scale * 0.42, scale * 0.55, "#ffa552", 0.27);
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
      const angle2 = (i + Math.random() * 0.58) / amount * TAU5;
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
        shade: i % 3 ? shade : gold5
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
        glow2(c2, p.x, p.y, radius, p.shade, 0.39);
        ring(c2, p.x, p.y, radius, p.shade, 1.8);
        ring(c2, p.x, p.y, radius * 0.82, p.shade, 1, [3, 5]);
      } else {
        ray(c2, p, p.kind, p.shade, 1.8);
        const f = clamp(t * 3);
        glow2(c2, p.x + f * (p.kind.x - p.x), p.y + f * (p.kind.y - p.y), p.r, p.shade);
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
    glow2(c2, 0, 0, r * 1.33, flame, 0.57);
    c2.beginPath();
    for (let i = 0; i < 80; i++) {
      const a = i * TAU5 / 80, l = r * (0.55 + 0.32 * Math.cos(5 * a));
      c2.lineTo(Math.cos(a) * l, Math.sin(a) * l);
    }
    c2.closePath();
    c2.strokeStyle = "#ffedb1";
    c2.lineWidth = 1.6;
    c2.stroke();
    diamond(c2, 0, 0, r * 0.35, gold5);
    c2.restore();
  }
  function festival(g2, round, t, aim, time2) {
    const projected = aim === null ? null : forecast(g2, round, aim);
    const { lamps, flowers } = targets(g2, round);
    const red3 = lamps.filter((a) => !a.optional && !round.done.has(a.id));
    const active = round.projectile;
    if (aim !== null && round.gear.tool === "relic-5-2") {
      const ref = flowers[0] || red3.slice(-1)[0];
      if (ref) {
        const pt = arrowPath(g2, aim, (ref.x - g2.x) / g2.length);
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
    if (knot && red3.length) {
      for (const a of red3) {
        ray(c2, knot, a, "#4d1e18", 4);
        ray(c2, knot, a, "#f15d38", 1.75);
      }
    }
    if (special && red3.length) {
      ring(c2, special.x, special.y, g2.radius * CHAIN, "#ffdf8e99", 1.3, [6, 6]);
      for (const a of red3) if (distance(a, special) <= g2.radius * CHAIN) {
        ray(c2, special, a, "#fddd86b3", 2);
        const u = t * 1.25 % 1;
        diamond(c2, special.x + u * (a.x - special.x), special.y + u * (a.y - special.y), 4, gold5);
      }
    }
    for (const flower of flowers) if (red3.length > 1) {
      const near = aim !== null && distance(arrowPath(g2, aim, flower.u), flower) < g2.radius * 0.86;
      ring(c2, flower.x, flower.y, g2.radius * BLOOM, "#582d1882", 2.8, [3, 6]);
      ring(c2, flower.x, flower.y, g2.radius * BLOOM, near ? "#fff9af" : "#ffdc8bcb", near ? 2.3 : 1.2, [3, 6]);
      if (near) glow2(c2, flower.x, flower.y, g2.radius * 1.61, flame, 0.72);
      sigil(flower, g2.radius * 0.74, t);
    }
    for (const a of lamps) {
      const lit = round.done.has(a.id);
      const blue2 = a.kind === "ink";
      if (lit || !red3.length) continue;
      if (blue2) {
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
      if (!blue2) {
        const m = a.r * 1.18;
        ring(c2, a.x, a.y, m, "#3a1d1399", 2.75, [m * 1.04, m * 0.53]);
        ring(c2, a.x, a.y, m, onLine ? "#fffeca" : "#ffe6aa", onLine ? 2.4 : 1.15, [m * 1.04, m * 0.53]);
        if (onLine) {
          glow2(c2, a.x, a.y, m * 1.66, "#ffc535", 0.42);
          diamond(c2, a.x, a.y - 1.32 * m, 5, "#fff496");
        }
      }
    }
    for (const [id, hit2] of round.litAt) {
      if (!["gold", "rope"].includes(hit2.kind)) continue;
      const elapsed = clamp((time2 - hit2.time) / 1.47);
      if (elapsed >= 1) continue;
      const x = g2.w * hit2.x + Math.sin((Number(id) || 0) * 1.6 + elapsed * 3) * g2.radius * 0.64 * elapsed;
      const y = g2.h * hit2.y - (reduced2 ? 0 : elapsed ** 1.55 * g2.h * 0.25);
      const r = g2.radius * (1 - 0.87 * elapsed);
      c2.save();
      c2.globalAlpha = (1 - elapsed ** 2) * 0.97;
      glow2(c2, x, y, r * 3.25, flame, 0.79);
      paintLantern(c2, { x, y, r, kind: "gold", t, phase: Number(id) || 0 });
      c2.globalCompositeOperation = "lighter";
      glow2(c2, x, y, r * 1.34, gold5, 0.71);
      c2.restore();
    }
    if (active && round.burst) {
      const a = arrowPath(g2, active.aim, active.u);
      const radius = BLOOM * g2.radius;
      const count = red3.filter((b) => distance(b, a) <= radius).length;
      if (count > 1) {
        ring(c2, a.x, a.y, radius + 3, "#255854a8", 3.5);
        ring(c2, a.x, a.y, radius + 3, "#c4ffe9", 1.8);
      }
      ring(c2, a.x, a.y, radius, count ? "#fffabe" : "#fff4c677", count ? 2.1 : 1, [6, 5]);
      glow2(c2, a.x, a.y, radius, flame, count ? 0.21 : 0.1);
    }
  }
  function line4(g2, aim, which, phase = 0, arrow = null, fx = null) {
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
    const q = arrowPath(g2, aim, phase), prev = arrowPath(g2, aim, phase - 0.012);
    const flight2 = arrow === "wind" ? "#50bcff" : arrow === "broad" ? "#ff4b27" : flame;
    if (!fx) {
      c2.globalCompositeOperation = "lighter";
      let old = q;
      for (let j = 1; j <= 20; j++) {
        const p = arrowPath(g2, aim, Math.max(0, phase - j * 0.012));
        c2.globalAlpha = (1 - j / 21) * 0.88;
        ray(c2, old, p, flight2, (5 - j * 0.21) * factor);
        old = p;
      }
      c2.globalAlpha = 1;
      glow2(c2, q.x, q.y, 20 * factor, flight2, 0.78);
    }
    c2.translate(q.x, q.y);
    c2.rotate(Math.atan2(q.y - prev.y, q.x - prev.x));
    c2.scale(factor, factor);
    if (fx) ray(c2, { x: -42, y: 0 }, { x: 0, y: 0 }, fx.kind === "mail" ? "#16405c" : "#58240c", 4.2);
    ray(c2, { x: -42, y: 0 }, { x: 0, y: 0 }, fx?.kind === "mail" ? "#dbffff" : "#fff1ab", 2.3);
    c2.fillStyle = arrow === "wind" ? "#88eaff" : gold5;
    if (arrow === "broad") c2.scale(1, 1.4);
    c2.beginPath();
    c2.moveTo(5, 0);
    c2.lineTo(-11, 4);
    c2.lineTo(-8, 0);
    c2.lineTo(-11, -4);
    c2.fill();
    for (const s2 of [-1, 1]) for (let i = 0; i < 4; i++) ray(c2, { x: -31 - 3 * i, y: 0 }, { x: -35 - 3 * i, y: 4 * s2 }, gold5, 1.7);
    c2.restore();
  }
  function draw3(g2, { home: home2, round, aim, chargeAge, ghost: ghost2, time: time2, dt, light: light3, after, held: held2, cancel, shotAim, won }) {
    const t = reduced2 ? 0 : time2;
    let s2 = round;
    if (home2 || s2.weather === "night") cityLights(g2, light3, t, home2);
    else {
      c2.drawImage(base, 0, 0, g2.w, g2.h);
      if (!reduced2) weather(c2, g2, s2.weather, t);
    }
    const fx = home2 ? null : suitFX(s2.gear);
    if (!home2) {
      g2 = trajectory(g2, s2);
      const angle2 = bearing2(g2, s2, aim ?? s2.projectile?.aim ?? shotAim);
      g2.actor = form(s2, { time: t, age: aim === null ? null : chargeAge, aim: angle2, after, held: held2, cancel, reduce: reduced2 });
      g2.nocked = flightOrigin(g2, s2, angle2);
      if (s2.projectile && g2.actor.lead > 0 && s2.projectile.u < 0.16) {
        const delay = g2.actor.lead / FLIGHT;
        const u = Math.max(0, (s2.projectile.u - delay) * 0.16 / (0.16 - delay));
        s2 = { ...s2, projectile: u > 0 ? { ...s2.projectile, u } : null };
      }
      if (aim !== null) line4(g2, aim, "aim", 0, null, fx);
      else if (ghost2 !== null && !s2.projectile) line4(g2, ghost2, "ghost");
      if (fx && s2.projectile) drawFlight(c2, g2, s2, fx, reduced2);
      if (s2.projectile && s2.gear.trail != null) {
        const { aim: angle3, u } = s2.projectile;
        drawTrail(c2, s2.gear.trail, (f) => arrowPath(g2, angle3, f), u, t, clamp(g2.unit / 390, 0.8, 1.65), reduced2, false);
      }
      festival(g2, s2, t, aim, time2);
    }
    if (fx && aim !== null) drawDraft(c2, g2, s2, fx, chargeAge, reduced2);
    archer(g2, home2, t, s2);
    if (fx && aim !== null) drawCharge(c2, g2, s2, fx, chargeAge, aim, reduced2);
    if (!home2 && s2.projectile) line4(g2, s2.projectile.aim, "shot", s2.projectile.u, s2.gear.arrow, fx);
    if (!home2 && s2.ward && time2 - s2.ward.at < 1.15) {
      const w = s2.ward;
      drawWard(c2, g2, s2, w.fx, time2 - w.at, w.kind, w.result, reduced2);
    }
    if (!reduced2 && won && !fx && Math.floor(time2 * 1.5) !== Math.floor((time2 - dt) * 1.5)) {
      burst({ x: g2.w * (0.16 + 0.68 * Math.random()), y: g2.h * (0.19 + 0.32 * Math.random()) }, g2.unit * 0.14, [gold5, "#f9643c", "#55cded"][Math.floor(Math.random() * 3)], true);
    }
    effects(dt);
    c2.drawImage(field2, 0, 0, g2.w, g2.h);
  }
  return { draw: draw3, resize, burst, link: (a, b) => glint(a, a.r, gold5, b) };
}
function weather(c2, g2, kind, t) {
  const { w, h, unit: unit2 } = g2;
  const snow = kind === "snow", rain = kind === "rain";
  const drifting = ["wind", "sand", "grass", "water"].includes(kind);
  const count = snow ? 107 : rain ? 146 : drifting ? 52 : 25;
  const dx2 = kind === "water" ? 0.016 : rain ? -0.21 : snow ? 0.04 : drifting ? 0.24 : 0.056;
  const dy = rain ? 0.87 : snow ? 0.092 : drifting ? 0 : 0.08;
  const size = unit2 / 610;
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

// ../../camp-profile.mjs
var PROFILE_KEY = "kg-profiles-v1";
function cleanName(value) {
  return [...String(value || "").trim()].slice(0, 16).join("") || "无名弓手";
}
function loadProfiles(storage) {
  let book;
  try {
    book = JSON.parse(storage.getItem(PROFILE_KEY));
  } catch {
  }
  if (!book || !Array.isArray(book.slots) || book.slots.length !== 3) book = { active: 0, slots: [null, null, null] };
  if (!Number.isInteger(book.active) || book.active < 0 || book.active > 2) book.active = 0;
  for (let i = 0; i < 3; i++) if (book.slots[i]) book.slots[i] = { ...book.slots[i], name: cleanName(book.slots[i].name), records: book.slots[i].records || {}, seen: Array.isArray(book.slots[i].seen) ? book.slots[i].seen : [] };
  if (!book.slots[book.active]) {
    let progress = null;
    try {
      progress = JSON.parse(storage.getItem("kg-camp-v1"));
    } catch {
    }
    book.slots[book.active] = { name: "无名弓手", character: "female", progress, records: {}, seen: [], created: Date.now() };
  }
  return book;
}
function persistProfiles(storage, book) {
  storage.setItem(PROFILE_KEY, JSON.stringify(book));
}
function recordShot(profile2, state, result3, kind, mission, bow2 = {}) {
  profile2.seen = [.../* @__PURE__ */ new Set([...profile2.seen || [], kind])];
  const key4 = state.mission;
  const r = profile2.records[key4] || { shots: 0, hits: 0, perfect: 0, title: mission.title };
  r.shots++;
  r.version = 4;
  if (result3.hit && result3.brokenJars === 2) r.trick = "一箭双响";
  else if (bow2.intro?.clever && result3.hit && result3.brokenJars) r.trick = result3.brokenJars === 3 ? "一箭三响" : "落灯破坛";
  if (result3.blocked) r.blocked = (r.blocked || 0) + 1;
  if (kind === "latch") r[result3.hit ? "latchHits" : "latchMisses"] = (r[result3.hit ? "latchHits" : "latchMisses"] || 0) + 1;
  if (kind === "flag" && result3.hit) r.flagHits = (r.flagHits || 0) + 1;
  if (bow2.mounted && result3.kind === "perfect") r.mountedPerfect = (r.mountedPerfect || 0) + 1;
  if (state.precision && result3.hit) r.precisionHits = (r.precisionHits || 0) + 1;
  if (result3.hit) r.hits++;
  if (result3.kind === "perfect") r.perfect++;
  if (state.awaitingNext && !r.finished) {
    r.finished = Date.now();
    r.review = r.hits === r.shots ? "箭箭有着落，心稳胜过弓强。" : r.hits / r.shots >= 0.65 ? "准头渐成，再把松弦的时机磨细些。" : "肯收弓重来，也是弓手的本事。稳住，再进一程。";
    if (r.precisionHits) r.review = "肯选小靶，也敢稳稳松弦。这一箭，赢在胆识与准头。";
    else if (r.mountedPerfect) r.review = "马步未停，弓心不乱。骑射已经有了你的节奏。";
    else if (r.latchHits && !r.latchMisses) r.review = "一箭开门，一箭取心。懂得先后，才是好弓手。";
    else if (r.shots > r.hits && result3.kind === "perfect") r.review = "前面的失手没扰乱你，最后这一箭正中靶心。";
    if (r.trick === "一箭双响") r.review = "正中金芯，一箭穿过两坛。老周听见了两声响。";
    else if (r.trick) r.review = r.trick === "一箭三响" ? "一箭三响。老周说，下次可别碰那坛好酒。" : "落灯破坛，省下一箭。老周把旧弓交给了你。";
    r.story = mission.win;
  }
  profile2.records[key4] = r;
}

// ../../camp-later.mjs
var LATER_CHAPTERS = [
  ["边营远射", [
    ["远营第一箭", "军械官换了一张强弓：距离远了，先找新的力道。", ["disc"]],
    ["隔场击坛", "空坛摆在场边。强弓不必拉满，稳住再放。", ["jar", "jar"]],
    ["远门传令", "先开营门，再射中门后传令靶。", ["latch", "gate"]],
    ["旗后见真章", "箭飞得更久，要看它到达时旗帘的位置。", ["flag", "disc"]],
    ["边营点验", "依次开门、取靶、破坛，办完这一轮再交弓。", ["latch", "gate", "jar"]]
  ]],
  ["风口守望", [
    ["风起一箭", "哨长：风会改变落点，力道区也会跟着移。", ["disc"]],
    ["风口摘灯", "看准绳结的高度；风大时可以收弓重瞄。", ["rope"]],
    ["风过双旗", "两面旗架轮流上场，每一箭重新判断。", ["flag", "flag"]],
    ["风中开门", "绳结与门后靶各有高度，别沿用上一箭的力道。", ["latch", "gate"]],
    ["守望交班", "断绳、穿旗、取靶，完成风口守望。", ["rope", "flag", "disc"]]
  ]],
  ["穿杨试炼", [
    ["小靶初试", "教头换了小靶：难在准，不在快。", ["disc"]],
    ["一线断绳", "绳结更细，先看金区，再定松手的时机。", ["rope"]],
    ["小靶游移", "移动幅度不大，却不能只盯现在的位置。", ["disc", "disc"]],
    ["破盾寻心", "先破大盾，后面的小靶需要重新瞄准。", ["shield", "disc"]],
    ["穿杨验收", "破坛、断绳、取小靶。失手不抹去已经完成的步骤。", ["jar", "rope", "disc"]]
  ]],
  ["踏雪骑射", [
    ["雪地慢马", "换上银甲，先适应雪地里的马步。", ["disc"]],
    ["马上双坛", "两只空坛依次出现，每次都要稳住马背上的弓。", ["jar", "jar"]],
    ["驰马穿旗", "马步在动，旗帘也在开合。看好到箭时的空隙。", ["flag"]],
    ["雪营开门", "马上断绳，再穿过升起的营门。", ["latch", "gate"]],
    ["踏雪会试", "骑射连过陶坛、木盾、圆靶，完成雪营考核。", ["jar", "shield", "disc"]]
  ]],
  ["封帅大比", [
    ["校场重逢", "伙头兵也来了：当年那只空坛，还记得怎么射吗？", ["jar", "disc"]],
    ["营门复试", "哨长摆开门阵：开门之后，再断灯绳。", ["latch", "gate", "rope"]],
    ["风旗会试", "风、移动靶、开合旗帘。每一箭都得重新判断。", ["flag", "disc", "flag"]],
    ["马上破阵", "骑射教头亲自点验：先破盾，再开门取靶。", ["shield", "latch", "gate"]],
    ["封帅终试", "众人静下来。破坛、断绳、开门、穿旗——把一路学到的本领交出来。", ["jar", "rope", "latch", "gate", "flag", "disc"]]
  ]]
];
var CHAPTER_ENDINGS = [
  "旧弓到手。明日去营门当值。",
  "营门交班。教头邀你去追风练场。",
  "移动靶已拿稳，下一回上马。",
  "骑射验收通过，准备飞鸿初试。",
  "你已能独当一面。边营传来新的试弓令。",
  "边营点验通过，下一站是风口哨位。",
  "守望交班。教头备好了穿杨小靶。",
  "穿杨试炼通过，披银甲赴雪营。",
  "踏雪会试结束，全营等你参加封帅大比。",
  "五十关历练完成。伙头兵举起新酒，教头为你系上将印：这张弓，你配得上。"
];
LATER_CHAPTERS.push(["粮道巡护", [
  ["开栅迎粮", "阿雀：先断门闩，清掉粮车前方的旧靶。", ["latch", "gate", "disc"]],
  ["风口清障", "老周：粮车停稳了，替我清出这三处空坛。", ["jar", "jar", "jar"]],
  ["双灯引路", "阿雀：两盏旧灯绳结在风里摆，别照搬上一箭。", ["rope", "rope"]],
  ["盾后通行", "沈砺：先破护盾，再清出门后的通路。", ["shield", "latch", "gate"]],
  ["粮道验收", "粮车将到营门。断绳、开门、取靶，依序完成。", ["rope", "latch", "gate", "disc"]]
]], ["边关授赏", [
  ["穿旗递信", "温简：等旗帘打开，把信箭送过这段风口。", ["flag", "disc"]],
  ["策马双靶", "沈砺：马步在变，第二箭重新找准力道。", ["disc", "jar"]],
  ["细绳传令", "阿雀：远处两道绳结，都要干净利落。", ["latch", "rope"]],
  ["三重校验", "军需官：新装备先试过。破盾、穿旗、断绳。", ["shield", "flag", "rope"]],
  ["归营领赏", "老周：最后这一程，稳稳办完就回来吃饭。", ["latch", "gate", "flag", "jar", "disc"]]
]]);
CHAPTER_ENDINGS.push("粮道已通。营中的补给有了着落，军需官为你记下一份功劳。", "六十关完成。军需官呈上赏赐，温简把你的名字写进边关功簿。");

// ../../engine.mjs?v=camp-impact2
var GOAL2 = RANKS.length;
var RECIPES2 = ["soft", "soft", "soft", "stubborn", "volley", "soft", "stubborn", "wind", "shaky", "volley", "soft", "soft", "willow", "willow", "volley", "moving", "moving", "moving", "wind", "volley", "mounted", "mounted", "mounted", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"].concat(["wind", "moving", "wind", "moving", "volley", "willow", "shaky", "willow", "moving", "volley", "mounted", "mounted", "wind", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"]);

// ../../camp-engine.mjs
var MISSIONS = [
  { title: "先稳住这一箭", story: "伙头兵：想借弓？先让我看看你手稳不稳。", targets: ["disc"], win: "行，手不抖。来帮我清几个破坛子。" },
  { title: "旧坛换新酒", story: "老周：两只大坛排成一线，正中金芯就能一箭穿两坛。小坛连着绳，一碰三响。", targets: ["jar", "jar"], win: "好！坛子都清了。营门那盏灯也交给你了。" },
  { title: "风中摘灯", story: "阿雀：灯火忽明忽暗，亮时取下绳结。", targets: ["rope"], win: "知道往哪里射，比使蛮力重要。" },
  { title: "一箭开营门", story: "哨长：先断门闩绳，等门升起再取后靶。", targets: ["latch", "gate"], win: "绳断门开，归营的路也亮了。" },
  { title: "伙房小考", story: "伙头兵：坛子、灯笼、草靶。能省一箭吗？", targets: ["jar", "rope", "disc"], win: "伙头兵把旧弓递过来：拿去吧。明日操练，别迟到。" }
];
var CHAPTER_NAMES = ["伙房借弓", "营门当值", "追风练场", "马上试锋", "飞鸿初试", ...LATER_CHAPTERS.map((c2) => c2[0])];
var later = [
  ["营门当值", [
    ["晨哨摘灯", "哨长：先卸下旧灯，别惊动歇息的弟兄。", ["rope"]],
    ["清点旧盾", "军械官：两面旧盾，都交给你验。", ["shield", "shield"]],
    ["远处的空坛", "伙头兵把坛子搬远：这次还射得碎吗？", ["jar"]],
    ["一箭开营门", "哨长：先断门闩绳，等门升起，再射门后的靶。", ["latch", "gate"]],
    ["交班之前", "灯、盾、靶，一件件办妥，才算当好了这班哨。", ["rope", "shield", "disc"]]
  ]],
  ["追风练场", [
    ["靶动心不动", "教头拉动滑索：盯住它将到的位置。", ["disc"]],
    ["旗开见靶", "教头：旗帘开合有节奏。看准箭到时能不能穿过。", ["flag"]],
    ["风中的灯", "绳结随风摆动，等稳了再松手。", ["rope"]],
    ["行进破盾", "靶架还在动，破盾之后仍要重新瞄。", ["shield", "disc"]],
    ["追风小考", "三种移动目标，逐一拿下。", ["jar", "rope", "disc"]]
  ]],
  ["马上试锋", [
    ["初上马背", "骑射教头：先习惯马步，别急着满弓。", ["disc"]],
    ["马上击坛", "马背起伏会带动箭头，看好力道区。", ["jar"]],
    ["驰马断绳", "稳住上身，射的是绳结。", ["rope"]],
    ["骑射破阵", "先破盾，再补一箭。马步不停。", ["shield", "disc"]],
    ["骑射验收", "一轮三箭，让马步和松弦合上拍子。", ["jar", "shield", "disc"]]
  ]],
  ["飞鸿初试", [
    ["远阵开弓", "教头换上远靶：今日试你真正的本事。", ["disc"]],
    ["风过营灯", "风在变，绳结在摆。可以收弓重来。", ["rope"]],
    ["双盾连破", "每一面盾都要单独瞄准，别照搬上一箭的力道。", ["shield", "shield", "disc"]],
    ["驰马追风", "马背与靶架同时移动，提前判断落点。", ["jar", "disc"]],
    ["飞鸿初试", "从伙房借来的弓，如今已握得稳稳当当。", ["jar", "latch", "gate", "flag"]]
  ]]
];
for (const [chapter, rows] of [...later, ...LATER_CHAPTERS]) for (const [title, story, targets2] of rows) MISSIONS.push({ chapter, title, story, targets: targets2, win: title === "飞鸿初试" ? "教头点头：此后，你可以独当一面了。" : "办得漂亮。歇口气，再接下一项。" });
MISSIONS.forEach((m, i) => {
  if (i % 5 === 4) m.win = CHAPTER_ENDINGS[Math.floor(i / 5)];
});
function createCamp() {
  return { mission: 0, phase: 0, shots: 0, misses: 0, hits: 0, complete: false, awaitingNext: false };
}

// ../../camp-challenge.mjs
function chapterUnlocked(p, c2) {
  return Number.isInteger(c2) && c2 >= 0 && c2 < 12 && (p.progress?.mission >= (c2 + 1) * 5 || p.progress?.complete && p.progress?.mission >= c2 * 5 + 4 || [p.records, ...(p.runs || []).map((r) => r.records)].some((rows) => Array.from({ length: 5 }, (_, i) => rows?.[c2 * 5 + i]?.finished).every(Boolean)));
}
function chapterScore(records, c2) {
  const rows = Array.from({ length: 5 }, (_, i) => records?.[c2 * 5 + i]);
  if (rows.some((r) => !r?.finished)) return null;
  const shots = rows.reduce((n, r) => n + r.shots, 0), hits = rows.reduce((n, r) => n + r.hits, 0), perfect = rows.reduce((n, r) => n + r.perfect, 0);
  const checks = rows.every((r) => r.version === 4) ? starChecks(rows, c2) : [true, hits / shots >= 0.8, hits / shots >= 0.8 && perfect >= 3];
  return { checks, shots, hits, perfect, accuracy: Math.round(hits / shots * 100), stars: checks.filter(Boolean).length };
}
function finishChapter(p, c2, records, eventId) {
  const score2 = chapterScore(records, c2);
  if (!score2) return null;
  p.chapterResults ?? (p.chapterResults = {});
  if (p.chapterResults[eventId]) return p.chapterResults[eventId];
  p.bestChapters ?? (p.bestChapters = {});
  const previous = p.bestChapters[c2] || (eventId.startsWith("main-") ? null : chapterScore(p.records, c2));
  const better2 = !previous || score2.stars > previous.stars || score2.stars === previous.stars && (score2.accuracy > previous.accuracy || score2.accuracy === previous.accuracy && score2.perfect > previous.perfect);
  if (better2 || !p.bestChapters[c2]) p.bestChapters[c2] = better2 ? score2 : previous;
  return p.chapterResults[eventId] = { ...score2, previous, improved: better2 };
}

// ../../camp-rewards.mjs
var QUESTS = [{ id: "cook", npc: "伙头兵老周", title: "新酒待客", story: "帮我击碎三只旧空坛，新酒就有地方放了。", kind: "jar", goal: 3, reward: "伙房贵客" }, { id: "guard", npc: "斥候阿雀", title: "灯火归营", story: "替晚归的弟兄卸下两盏旧灯，只射绳结。", kind: "rope", goal: 2, reward: "灯火守望" }, { id: "coach", npc: "教头沈砺", title: "马上见真章", story: "在马背上命中五箭，让大家看看你的稳劲。", kind: "mounted", goal: 5, reward: "马上神射" }];
QUESTS.push(
  { id: "cook2", requires: "cook", npc: "伙头兵老周", title: "席前试弓", story: "酒坛收拾好了。再替我打中四次圆靶，给开席助助兴。", kind: "disc", goal: 4, reward: "席间神箭" },
  { id: "guard2", requires: "guard", npc: "斥候阿雀", title: "开门迎归人", story: "旧灯卸下来了。再替我射断两次门闩绳，迎弟兄归营。", kind: "latch", goal: 2, reward: "归营引路人" },
  { id: "coach2", requires: "coach", npc: "教头沈砺", title: "穿旗定心", story: "马步稳了，再穿过三次开合旗靶，练一练眼力与耐心。", kind: "flag", goal: 3, reward: "穿旗定心" }
);
function questHit(p, result3, kind, mounted) {
  if (!result3.hit) return;
  for (const q of QUESTS) {
    const state = p.quests?.[q.id];
    if (state && !state.claimed && (q.kind === kind || q.kind === "jar" && result3.brokenJars > 0 || q.kind === "perfect" && result3.kind === "perfect" || q.kind === "mounted" && mounted)) state.count = Math.min(q.goal, (state.count || 0) + (q.kind === "jar" ? result3.brokenJars || 1 : 1));
  }
}
var gifts = { cook: "relic-1-2", guard: "relic-3-7", coach: "relic-3-0", cook2: "relic-0-1", guard2: "relic-2-2", coach2: "relic-5-2" };
QUESTS.forEach((q) => q.gift = gifts[q.id]);
QUESTS.push({ id: "scribe", npc: "书吏温简", title: "记下三次神射", story: "让我把三次正中靶心写进军中手记。", kind: "perfect", goal: 3, reward: "笔下有名", gift: "relic-5-2" });

// ../../camp-growth.mjs
var RANKS2 = ["初试弓弦", "校场新锐", "百步好手", "破阵先锋", "飞鸿名将", "弓道宗师"];
var THRESHOLDS = [0, 120, 360, 750, 1300, 2100];
var SET_TITLES = ["伙房知己", "校场拾光人", "营门守望者", "马背旧友", "山河收藏家", "归营故人", "边关有归人"];
var SECRETS = [
  { id: "cascade", name: "一箭三响", hint: "在伙房试试小坛连锁。", gift: "relic-0-0" },
  { id: "comeback", name: "失之东隅", hint: "失手之后，仍有漂亮的下一箭。", gift: "relic-1-5" },
  { id: "triple", name: "三箭惊营", hint: "让靶心接连响起三次。", gift: "relic-2-0" },
  { id: "rider", name: "马背听风", hint: "马不停步，心却可以停稳。", gift: "relic-3-6" },
  { id: "knot", name: "解铃人", hint: "细小的绳结，也值得认真瞄准。", gift: "relic-2-2" }
];
function growth(p) {
  const best = {};
  for (const source of [...(p.runs || []).map((r) => r.records || {}), p.records || {}]) for (const [key4, r] of Object.entries(source)) {
    const old = best[key4] || {};
    best[key4] = { finished: old.finished || r.finished, hits: Math.max(old.hits || 0, r.hits || 0), perfect: Math.max(old.perfect || 0, r.perfect || 0) };
  }
  const records = Object.values(best);
  const xp = records.reduce((n, r) => n + (r.finished ? 30 : 0) + Math.min(20, r.hits || 0) * 2 + Math.min(10, r.perfect || 0) * 5, 0);
  let level2 = 0;
  while (level2 < THRESHOLDS.length - 1 && xp >= THRESHOLDS[level2 + 1]) level2++;
  return { xp, level: level2, name: RANKS2[level2], next: THRESHOLDS[level2 + 1] || null };
}
function sets(p) {
  return SET_TITLES.map((title, g2) => {
    const items = TRINKETS.filter((i) => i.id.startsWith(`relic-${g2}-`));
    return { id: g2, name: items[0].group, title, count: items.filter((i) => p.loot?.[i.id] > 0).length, items };
  });
}
function grantSecrets(p, checks) {
  p.secrets ?? (p.secrets = {});
  const found = [];
  for (const secret of SECRETS) {
    if (!checks[secret.id] || p.secrets[secret.id]) continue;
    p.secrets[secret.id] = { at: Date.now() };
    p.loot ?? (p.loot = {});
    p.loot[secret.gift] = (p.loot[secret.gift] || 0) + 1;
    found.push(secret);
  }
  return found;
}
function discoverCascade(p, result3) {
  return grantSecrets(p, { cascade: result3.hit && result3.brokenJars === 3 });
}
function discover2(p, result3, bow2) {
  p.secrets ?? (p.secrets = {});
  p.discoveryRun ?? (p.discoveryRun = { streak: 0, missed: false });
  const run2 = p.discoveryRun;
  const comeback = run2.missed && result3.kind === "perfect";
  run2.streak = result3.kind === "perfect" ? run2.streak + 1 : 0;
  run2.missed = !result3.hit;
  const checks = { cascade: result3.hit && result3.brokenJars === 3, comeback, triple: run2.streak >= 3, rider: bow2.mounted && result3.kind === "perfect", knot: ["rope", "flagcord", "latch"].includes(bow2.kind) && result3.kind === "perfect" };
  return grantSecrets(p, checks);
}

// ../../camp-honors.mjs
var HONORS = [["陪戎校尉", "从九品上"], ["仁勇校尉", "正九品上"], ["御侮校尉", "从八品上"], ["宣节校尉", "正八品上"], ["翊麾校尉", "从七品上"], ["致果校尉", "正七品上"], ["振威校尉", "从六品上"], ["昭武校尉", "正六品上"], ["游击将军", "从五品下"], ["宁远将军", "正五品下"], ["定远将军", "正五品上"], ["云麾将军", "从三品上"]];
function awardHonors(p, c2) {
  if (!Number.isInteger(c2) || !HONORS[c2]) return null;
  p.honors ?? (p.honors = {});
  if (p.honors[c2]) return null;
  const h = { chapter: c2, rank: HONORS[c2][0], grade: HONORS[c2][1], at: Date.now() };
  p.honors[c2] = h;
  return h;
}
function earnedChapter(p, c2) {
  return [p.records, ...(p.runs || []).map((r) => r.records)].some((rows) => Array.from({ length: 5 }, (_, i) => rows?.[c2 * 5 + i]?.finished).every(Boolean));
}
function restoreHonors(p) {
  for (let c2 = 0; c2 < 12; c2++) if (earnedChapter(p, c2)) awardHonors(p, c2);
}

// ../../camp-story.mjs
var STORY_ID = "warm-return";
var STORY_CHOICES = {
  supper: { label: "先备热饭", task: "击碎一只旧空坛", kind: "jar", gift: "relic-0-4", giftName: "红绳葫芦", ending: "老周把一只红绳葫芦挂到饭棚前。往后晚归的人，远远就知道这里还有热饭。" },
  lantern: { label: "先留归灯", task: "射断一处旧灯绳", kind: "rope", gift: "relic-2-2", giftName: "灯穗结", ending: "老周把灯穗系在饭棚的新灯下。往后暮色落下，这盏灯总替归人留着。" }
};
function storyState(p) {
  return p.stories?.[STORY_ID] || { stage: "new", choice: null, count: 0 };
}
function storyShot(p, result3, kind) {
  const state = storyState(p);
  if (!result3.hit || !["first", "second"].includes(state.stage)) return false;
  const expected = state.stage === "first" ? STORY_CHOICES[state.choice]?.kind : "disc";
  if (kind !== expected && !(expected === "jar" && result3.brokenJars > 0) && !(state.stage === "second" && kind === "gate")) return false;
  state.count++;
  const goal2 = state.stage === "first" ? 1 : 2;
  if (state.count >= goal2) {
    state.stage = state.stage === "first" ? "first-ready" : "reward";
    state.count = 0;
  }
  return true;
}

// ../../v8/progress.mjs
var valid = (n, max) => Number.isInteger(n) && n >= 0 && n < max;
var clone = (x) => x == null ? null : JSON.parse(JSON.stringify(x));
var obj = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
var chapters2 = MISSIONS.length / 5;
function session(storage) {
  let stamp3 = null, book, raw, error = "";
  try {
    stamp3 = storage.getItem(PROFILE_KEY);
    if (stamp3 != null) {
      raw = JSON.parse(stamp3);
      if (!valid(raw?.active, 3) || !Array.isArray(raw.slots) || raw.slots.length !== 3 || raw.slots.some((slot) => slot !== null && !obj(slot))) throw Error();
      const active = raw.slots[raw.active];
      if (active) {
        for (const key4 of ["progress", "records", "armory", "loot", "quests", "v8", "bestChapters", "honors", "stories"]) {
          if (active[key4] != null && !obj(active[key4])) throw Error();
        }
        if (active.runs != null && !Array.isArray(active.runs)) throw Error();
        if (active.progress != null && !valid(active.progress.mission, MISSIONS.length + 1)) throw Error();
      }
    }
    book = loadProfiles(storage);
    if (raw) {
      raw.slots[book.active] = book.slots[book.active];
      book = raw;
    }
  } catch {
    book = loadProfiles({ getItem: () => null });
    error = "存档读取失败，本局仅在内存中进行，原档案未改动。";
  }
  const profile2 = book.slots[book.active];
  function save(next = profile2) {
    if (error) return { stored: false, error };
    try {
      if (storage.getItem(PROFILE_KEY) !== stamp3) {
        error = "另一页已更新档案。请刷新后继续，以免覆盖进度。";
        return { stored: false, error };
      }
      next.savedAt = Date.now();
      const candidate = next === profile2 ? book : { ...book, slots: book.slots.map((p, i) => i === book.active ? next : p) };
      const serialized = JSON.stringify(candidate);
      persistProfiles(storage, candidate);
      stamp3 = serialized;
      return { stored: true, error: "" };
    } catch {
      return { stored: false, error: "浏览器未能写入进度，请腾出存储空间再试。" };
    }
  }
  function change(fn) {
    if (error) return { stored: false, error };
    try {
      const draft = clone(profile2);
      migrateQuestTools(draft);
      migratePay(draft);
      restoreHonors(draft);
      if (fn(draft) === false) return { stored: false, error: "" };
      const result3 = save(draft);
      if (result3.stored) {
        for (const key4 of Object.keys(profile2)) if (!(key4 in draft)) delete profile2[key4];
        Object.assign(profile2, draft);
      }
      return result3;
    } catch (e) {
      return { stored: false, error: e?.message || "档案未能更新。" };
    }
  }
  return { profile: profile2, active: book.active, error, save, change };
}
function status(profile2) {
  const p = profile2.progress || {};
  let index = valid(p.mission, MISSIONS.length + 1) ? p.mission : 0;
  if (p.complete && (index === 24 || index === 49)) index++;
  while (index < MISSIONS.length && profile2.records[index]?.finished) index++;
  const complete = index === MISSIONS.length || !!p.complete && index === MISSIONS.length - 1;
  index = Math.min(MISSIONS.length - 1, index);
  let unlocked = complete ? chapters2 : Math.floor(index / 5);
  while (unlocked < chapters2 && chapterUnlocked(profile2, unlocked)) unlocked++;
  return { index, complete, unlocked };
}
function inspectBook(storage) {
  const { profile: profile2, active, error } = session(storage);
  return { profile: profile2, active, error, ...status(profile2) };
}
function changeProfile(storage, fn) {
  return session(storage).change(fn);
}
function countShot(record2, profile2, index, shot, mode2, out) {
  const hit2 = !!shot.hit;
  const kinds2 = hit2 && Array.isArray(shot.kinds) ? shot.kinds.filter((k) => typeof k === "string") : [];
  const perfect = hit2 && !!shot.perfect;
  const jars = kinds2.filter((k) => k === "jar").length;
  const kind = kinds2.includes("latch") ? "latch" : kinds2.includes("flag") ? "flag" : kinds2[0] || shot.attemptedKind || MISSIONS[index].targets[0];
  const result3 = { hit: hit2, kind: perfect ? "perfect" : hit2 ? "good" : shot.blocked ? "blocked" : "short", blocked: !!shot.blocked, brokenJars: jars };
  const bow2 = { kind, mounted: !!shot.mounted, intro: { clever: jars >= 3 } };
  const mission = { ...MISSIONS[index], title: shot.title || MISSIONS[index].title };
  recordShot(record2, { mission: index, precision: !!shot.precision, awaitingNext: !!shot.won }, result3, kind, mission, bow2);
  const row = record2.records[index];
  if (shot.title) row.title = shot.title;
  if (kind !== "flag" && kinds2.includes("flag")) row.flagHits = (row.flagHits || 0) + 1;
  if (hit2) record2.seen = [.../* @__PURE__ */ new Set([...record2.seen, ...kinds2])];
  if (hit2 && typeof shot.trick === "string" && shot.trick) row.trick = shot.trick;
  if (shot.won && row.trick && !["一箭三响", "落灯破坛", "一箭双响"].includes(row.trick)) row.review = row.trick + " · " + row.shots + " 箭过关";
  if (mode2 === "main" || mode2 === "replay") {
    const special = Array.isArray(shot.special) ? shot.special.filter((k) => k === "flagcord" || k === "gold" || k === "ink") : [];
    if (special.length) profile2.seen = [.../* @__PURE__ */ new Set([...profile2.seen, ...special])];
    for (const [i, k] of kinds2.entries()) {
      const single = { hit: hit2, kind: i === 0 ? result3.kind : "good", brokenJars: k === "jar" ? 1 : 0 };
      questHit(profile2, single, k, i === 0 && bow2.mounted);
      storyShot(profile2, single, k);
    }
    let found = [];
    if (mode2 === "main") {
      profile2.lastArrow = { hit: hit2, perfect, blocked: result3.blocked, kind: result3.kind };
      const knot = [...kinds2, ...special].find((k) => ["rope", "flagcord", "latch"].includes(k));
      found = discover2(profile2, result3, { ...bow2, kind: knot || kind });
    } else if (jars === 3) found = discoverCascade(profile2, result3);
    for (const secret of found) {
      out.secrets.push(secret.id);
      out.gifts.push(secret.gift);
    }
  }
  return row;
}
function limitScore(attempt, c2) {
  const score2 = chapterScore(attempt.records, c2);
  if (!score2) return null;
  const shots = score2.shots + (attempt.spent || 0), hits = score2.hits + (attempt.spentHits || 0);
  const perfect = score2.perfect + (attempt.spentPerfect || 0);
  const checks = [true, (attempt.retries || attempt.spent || 0) <= 1, !attempt.spent && hits === shots];
  return { ...score2, shots, hits, perfect, checks, stars: checks.filter(Boolean).length, accuracy: Math.round(hits / shots * 100) };
}
function better(a, b) {
  return !b || a.stars > b.stars || a.stars === b.stars && (a.shots < b.shots || a.shots === b.shots && (a.perfect > b.perfect || a.perfect === b.perfect && a.accuracy > b.accuracy));
}
function finish(profile2, attempt, c2, mode2, out) {
  const v = profile2.v8;
  if (mode2 === "limit") {
    const score2 = limitScore(attempt, c2);
    if (!score2) return;
    v.limitBest ?? (v.limitBest = {});
    out.improved = better(score2, v.limitBest[c2]);
    if (out.improved) v.limitBest[c2] = score2;
    out.score = score2;
    out.best = v.limitBest[c2].stars;
    out.bestRecord = v.limitBest[c2];
  } else {
    const main = mode2 === "main";
    const target3 = main ? profile2 : { records: profile2.records, bestChapters: { ...profile2.bestChapters } };
    const id = main ? "main-" + (profile2.runs?.length || 0) + "-" + c2 : "v8-replay-" + c2;
    const score2 = finishChapter(target3, c2, attempt.records, id);
    if (!score2) return;
    if (!main) profile2.bestChapters = target3.bestChapters;
    out.score = score2;
    out.bestRecord = profile2.bestChapters[c2];
    out.best = out.bestRecord?.stars || score2.stars;
    out.improved = score2.improved;
    if (main || score2.previous?.stars !== 3) out.pay += starPay(profile2, c2, score2.stars);
    if (main) {
      awardHonors(profile2, c2);
      const memory = rememberMilestone(profile2, c2 * 5 + 4);
      if (memory) out.gifts.push(memory.gift);
    }
  }
  out.stars = out.score.stars;
}
var emptyReceipt = () => ({ pay: 0, items: [], secrets: [] });
function earlierMissions(profile2, index, lap) {
  const receipt = emptyReceipt(), credits = profile2.armory?.receipts;
  for (let i = index - index % 5; i < index; i++) {
    const key4 = "run-" + lap + "-mission-" + i;
    const item = profile2.lootEvents?.[key4];
    if (typeof item === "string") receipt.items.push(item);
    if (credits?.["finish-" + key4]) receipt.pay += credits["repeat-" + key4] ? 5 : 40;
  }
  return receipt;
}
function collect(profile2, attempt, mode2, index, lap, out) {
  if (mode2 !== "main" && mode2 !== "replay") return;
  const chapter = Math.floor(index / 5), main = mode2 === "main", v = profile2.v8;
  const pending = v.mainLoot;
  const prior = main ? pending?.chapter === chapter && pending.lap === lap ? pending : earlierMissions(profile2, index, lap) : attempt.chapterLoot;
  const receipt = out.chapterLoot;
  receipt.pay = (Number.isSafeInteger(prior?.pay) ? prior.pay : 0) + out.pay;
  receipt.items = [...Array.isArray(prior?.items) ? prior.items : [], ...out.gifts];
  receipt.secrets = [...Array.isArray(prior?.secrets) ? prior.secrets : [], ...out.secrets];
  if (!main) attempt.chapterLoot = clone(receipt);
  else if (!out.chapter) v.mainLoot = { chapter, lap, ...clone(receipt) };
  else {
    if (!obj(v.receipts)) v.receipts = {};
    v.receipts[chapter] = clone(receipt);
    delete v.mainLoot;
  }
}
function openRun(storage, options = {}) {
  const { profile: profile2, active, error, save, change } = session(storage);
  const main = status(profile2);
  const mode2 = options.practice != null ? "practice" : options.limit ? "limit" : options.chapter != null ? "replay" : "main";
  const c2 = options.chapter ?? 0;
  if (mode2 === "practice" && !valid(options.practice, MISSIONS.length)) throw RangeError("该关卡不存在。");
  const chapterMode = mode2 === "replay" || mode2 === "limit";
  if (chapterMode && (!valid(c2, chapters2) || c2 >= main.unlocked && !(mode2 === "limit" && c2 === 0))) throw RangeError("该章节尚未解锁。");
  const previous = chapterMode ? profile2.v8?.[mode2] : null;
  const resume2 = !options.fresh && previous?.chapter === c2 && valid(previous.index - c2 * 5, 5) && obj(previous.records);
  const first = mode2 === "practice" ? options.practice : mode2 === "main" ? main.index : resume2 ? previous.index : c2 * 5;
  const attempt = mode2 === "main" ? profile2 : resume2 ? clone(previous) : { chapter: c2, index: first, records: {}, seen: [], spent: 0 };
  const lap = profile2.runs?.length || 0;
  const old = profile2.progress;
  const state = { ...createCamp(), ...old, mission: first, awaitingNext: false, complete: main.complete };
  if (old?.mission !== first) {
    state.phase = 0;
    state.precision = state.routeOpen = false;
    delete state.clever;
  }
  for (const k of ["shots", "hits", "misses", "phase"]) if (!Number.isSafeInteger(state[k]) || state[k] < 0) state[k] = 0;
  const mainSave = profile2.v8?.main;
  const mainSnapshot = mainSave?.index === first && mainSave.lap === lap && mainSave.shots === state.shots ? mainSave.snapshot : null;
  const run2 = {
    profile: profile2,
    active,
    mode: mode2,
    error,
    index: first,
    complete: mode2 === "main" && main.complete,
    variant: chapterMode ? attempt.variant ?? (attempt.variant = options.variant || 0) : 0,
    saved: clone(mode2 === "main" ? mainSnapshot : attempt.snapshot),
    legacyPhase: mode2 === "main" ? state.phase : 0,
    retry,
    commit,
    changeProfile(fn) {
      const result3 = change(fn);
      if (result3.stored || result3.error) run2.error = result3.error;
      return result3;
    }
  };
  function persist() {
    var _a;
    if (mode2 === "practice") return { stored: false, error: "" };
    const v = profile2.v8 ?? (profile2.v8 = {});
    if (chapterMode) {
      v.rotations ?? (v.rotations = {});
      (_a = v.rotations)[mode2] ?? (_a[mode2] = {});
      v.rotations[mode2][c2] = run2.variant;
    }
    if (mode2 === "main") {
      profile2.progress = { ...state };
      if (run2.saved == null) delete v.main;
      else v.main = { index: run2.index, lap, shots: state.shots, snapshot: clone(run2.saved) };
    } else if (run2.complete) delete v[mode2];
    else v[mode2] = { ...attempt, index: run2.index, snapshot: clone(run2.saved) };
    const saved = save();
    run2.error = saved.error;
    return saved;
  }
  function retry() {
    if (mode2 !== "limit" && mode2 !== "practice" || run2.complete) return false;
    const row = attempt.records[run2.index];
    if (row?.shots) attempt.retries = (attempt.retries || 0) + 1;
    attempt.spent = (attempt.spent || 0) + (row?.shots || 0);
    attempt.spentHits = (attempt.spentHits || 0) + (row?.hits || 0);
    attempt.spentPerfect = (attempt.spentPerfect || 0) + (row?.perfect || 0);
    delete attempt.records[run2.index];
    run2.saved = null;
    persist();
    return true;
  }
  function commit(shot) {
    const index = run2.index, chapter = Math.floor(index / 5);
    const out = { pay: 0, item: "", gifts: [], secrets: [], chapterLoot: emptyReceipt(), chapter: false, stars: 0, best: 0, rank: "", score: null, improved: false, stored: false, error: "" };
    if (run2.complete) return { ...out, complete: true };
    const won = !!shot.won;
    const snapshot2 = won ? null : clone(shot.snapshot);
    if (mode2 === "main") {
      migrateQuestTools(profile2);
      migratePay(profile2);
      restoreHonors(profile2);
      state.shots++;
      if (shot.hit) state.hits++;
      else state.misses++;
    }
    if (mode2 !== "practice") profile2.v8 ?? (profile2.v8 = {});
    if (mode2 === "main") out.discovered = discover(profile2, shot);
    const row = countShot(attempt, profile2, index, shot, mode2, out);
    out.shots = row.shots;
    run2.saved = snapshot2;
    if (won) {
      if (mode2 === "main") {
        const event = "run-" + lap + "-mission-" + index;
        out.pay = missionPay(profile2, index, event).amount;
        const item = firstLoot(profile2, event, index, lap);
        if (item) {
          out.item = item.name;
          out.itemId = item.id;
          out.gifts.push(item.id);
        }
      }
      if (index % 5 === 4 && mode2 !== "practice") {
        out.chapter = true;
        finish(profile2, attempt, chapter, mode2, out);
      }
      run2.complete = mode2 === "practice" || (chapterMode ? out.chapter : index === MISSIONS.length - 1);
      if (!run2.complete) run2.index++;
      if (mode2 === "main") {
        Object.assign(state, { mission: run2.index, complete: run2.complete, phase: 0, routeOpen: false, precision: false });
        delete state.clever;
        run2.legacyPhase = 0;
      }
    }
    collect(profile2, attempt, mode2, index, lap, out);
    out.rank = profile2.honors?.[chapter]?.rank || growth(profile2).name;
    return { ...out, ...persist(), complete: run2.complete };
  }
  return run2;
}

// ../../v8/frontier.mjs
var clamp3 = (x) => Math.min(1, Math.max(0, x));
var sweep2 = (t) => clamp3(t) ** 2 * (3 - 2 * clamp3(t));
function ground(c2) {
  const g2 = c2.createLinearGradient(0, 400, 0, 514);
  g2.addColorStop(0, "#05121800");
  g2.addColorStop(0.68, "#05121858");
  g2.addColorStop(1, "#05121800");
  c2.fillStyle = g2;
  c2.fillRect(0, 400, 440, 114);
}
function wind(c2, t, seed, spine, span, width, tint) {
  c2.save();
  const n = 50;
  function at(i, edge) {
    const u = i / n, x = span * u;
    const move2 = 8 * u - 3.8 * t + seed;
    return [x, spine + u * (Math.sin(move2) * 8 + Math.sin(move2 * 1.7) * 2.1) + width * edge * (1 - u ** 2) * (0.84 + 0.23 * Math.cos(move2)) - 0.26 * x];
  }
  c2.beginPath();
  for (let i = 0; i <= n; i++) c2.lineTo(...at(i, -0.4));
  for (let i = n; i >= 0; i--) c2.lineTo(...at(i, 0.6));
  c2.fillStyle = tint;
  c2.fill();
  c2.restore();
}
function pennon(c2, t) {
  c2.save();
  c2.translate(447, 415);
  c2.rotate(0.09);
  c2.scale(-1, 1);
  wind(c2, t, 2, 0, 92, 23, "#340d0c");
  wind(c2, t, 2, 1, 102, 16, "#892015");
  wind(c2, t, 1, 0, 138, 7, "#b92916");
  wind(c2, t, 0.6, 8, 106, 2, "#e85122");
  c2.restore();
}
function flock(c2, t) {
  c2.save();
  c2.fillStyle = "#14212a";
  for (let i = 0; i < 7; i++) {
    const x = 331 - i * 15 - t * 10, y = 205 - i * 4 + Math.abs(i - 3) * 9 - 1.4 * t + Math.sin(t + i) * 2;
    c2.save();
    c2.translate(x, y);
    c2.scale(0.72 + i % 3 * 0.24, 0.7);
    c2.rotate(-0.14);
    const tip = 1.8 * Math.sin(3 * t + i) - 1.1;
    c2.beginPath();
    c2.moveTo(-6, tip);
    c2.quadraticCurveTo(-2.8, tip - 1.1, 0, 1);
    c2.quadraticCurveTo(3, tip - 1.2, 7, tip - 0.45);
    c2.quadraticCurveTo(3.7, tip + 0.24, 0, 2.8);
    c2.quadraticCurveTo(-2.5, tip + 0.13, -6, tip);
    c2.fill();
    c2.restore();
  }
  c2.restore();
}
function debris(c2, t, legend) {
  c2.save();
  for (let i = 0; i < (legend ? 29 : 18); i++) {
    const u = (t * (0.14 + 0.017 * (i % 4)) + i * 0.618034) % 1;
    const x = 490 - u * 560, y = 448 - i * 113 % 295 + Math.sin(u * 5 + i) * 14 - u * 98;
    if (x > 106 && x < 332 && y < 352) continue;
    c2.save();
    c2.globalAlpha = 0.82 * sweep2(u * 8) * sweep2((1 - u) * 8);
    c2.translate(x, y);
    c2.rotate(Math.sin(t * 2 + i) * 0.58 + 0.36);
    const k = (i % 5 === 1 ? 1.3 : 0.75) * (1 + 0.45 * Math.sin(t * 2 + i));
    c2.scale(k, k);
    c2.fillStyle = i % 4 ? "#9e2713" : "#e4bc72";
    c2.beginPath();
    c2.moveTo(-6, -1);
    c2.lineTo(7, 0);
    c2.lineTo(0, 1.2);
    c2.fill();
    c2.restore();
  }
  c2.restore();
}
function ink5(c2, t) {
  const p = sweep2(t / 0.81);
  if (p >= 1) return;
  c2.save();
  c2.translate(-240 + p * 870, 280);
  c2.rotate(0.34);
  c2.fillStyle = "#091820";
  c2.fillRect(15, -500, 850, 1e3);
  for (let i = 0; i < 209; i++) {
    const k = i * 137.50776 % 147;
    const x = 36 - k, y = i * 4 - 418;
    c2.beginPath();
    c2.moveTo(x, y);
    c2.lineTo(66, y - 12);
    c2.lineTo(79, y + 12);
    c2.lineTo(x + k * 0.45, y + 1.6);
    c2.fill();
    c2.fillRect(x - 43, y, k * 0.53, 1.6);
    if (i % 6 === 0) c2.fillRect(x - 26, y + 1.7, 3.5, 1.9);
  }
  c2.restore();
}
function frontier({ canvas, front, kind, reduce }) {
  const [back2, over] = [canvas, front].map((el) => {
    el.width = 880;
    el.height = 1100;
    const c2 = el.getContext("2d");
    c2.scale(2, 2);
    return c2;
  });
  return (time2) => {
    const t = reduce ? 3 : time2;
    back2.clearRect(0, 0, 440, 550);
    over.clearRect(0, 0, 440, 550);
    flock(back2, t);
    ground(over);
    pennon(over, t);
    debris(over, t, kind === "legend");
    ink5(over, t);
  };
}

// ../../v8/hazards.mjs
var BLOCK_TIME = 1.36;
var number = (n) => Number.isSafeInteger(n) && n > 0 ? Math.min(n, 6) : 0;
function condition(saved) {
  const c2 = saved?.condition;
  return { wounds: number(c2?.wounds), blast: number(c2?.blast), bounce: number(c2?.bounce) };
}
function reserves(c2, d) {
  return { health: Math.max(1, d.health - c2.wounds), blast: Math.max(0, d.blast - c2.blast), bounce: Math.max(0, d.bounce - c2.bounce) };
}
function incoming(s2, e, d) {
  if (s2.index < 7) return null;
  const kind = e.blocked === "ink" ? "blast" : e.ricochet ? "bounce" : null;
  if (!kind) return null;
  return { kind, duration: BLOCK_TIME + d[kind + "Time"], source: kind === "bounce" ? e.ricochet : e.a };
}
function defend(condition2, defense2, kind, tapped) {
  if (tapped) return "parry";
  if (condition2[kind] < defense2[kind]) {
    condition2[kind]++;
    return "absorb";
  }
  if (++condition2.wounds >= defense2.health) {
    condition2.wounds = 0;
    condition2.blast = 0;
    condition2.bounce = 0;
    return "rest";
  }
  return "hurt";
}

// ../../v8/prizes.mjs
var TRAIL_NAMES = Object.freeze(["灶火流萤", "鸣弦破风", "朱灯照夜", "踏雪飞星", "竹叶听风", "赤羽凌霄", "星河归雁"]);
var SET_PAY = 180;
var groups2 = sets({});
var valid2 = (id) => Number.isInteger(id) && id >= 0 && id < groups2.length;
var owns = (p, item) => Number.isSafeInteger(p?.loot?.[item.id]) && p.loot[item.id] > 0;
var key2 = (id) => "set-" + id;
var isRecord = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
var isComplete = (p, id) => valid2(id) && groups2[id].items.every((item) => owns(p, item));
var isClaimed = (p, id) => valid2(id) && p?.armory?.receipts?.[key2(id)] === true;
function activeTrail(p) {
  const id = p?.v8?.trail;
  return isClaimed(p, id) && isComplete(p, id) ? id : null;
}
function equipTrail(p, id) {
  if (!isRecord(p) || p.v8 != null && !isRecord(p.v8)) return false;
  if (id !== null && !(isClaimed(p, id) && isComplete(p, id))) return false;
  p.v8 ?? (p.v8 = {});
  p.v8.trail = id;
  return true;
}
function claimPrize(p, id) {
  if (!isComplete(p, id) || isClaimed(p, id)) return false;
  const a = p.armory;
  if (a != null && !isRecord(a) || a?.ledger != null && !Array.isArray(a.ledger) || a?.receipts != null && !isRecord(a.receipts) || p.v8 != null && !isRecord(p.v8)) return false;
  const balance = a?.balance ?? 0, earned = a?.earned ?? 0;
  if (![balance, earned].every((n) => Number.isSafeInteger(n) && n >= 0 && Number.isSafeInteger(n + SET_PAY))) return false;
  const wallet = account(p);
  wallet.receipts[key2(id)] = true;
  wallet.balance = balance + SET_PAY;
  wallet.earned = earned + SET_PAY;
  wallet.ledger.unshift({ id: key2(id), label: "集齐赏赐 · " + groups2[id].name, amount: SET_PAY, at: Date.now() });
  wallet.ledger.length = Math.min(60, wallet.ledger.length);
  return equipTrail(p, id);
}

// ../../camp-wardrobe.mjs
var OUTFITS = [{ id: "recruit", name: "初入军营", tier: 0, at: 0 }, { id: "ranger", name: "游骑轻甲", tier: 3, at: 10 }, { id: "general", name: "赤甲将军", tier: 1, at: 15 }, { id: "silver", name: "银甲飞鸿", tier: 2, at: 20 }, { id: "winter", name: "雪境行军", tier: 4, at: 30 }];
function wardrobeProgress(p) {
  return Math.max(p.progress?.complete ? 50 : p.progress?.mission || 0, ...(p.runs || []).map((r) => r.progress?.complete ? 50 : r.progress?.mission || 0));
}
function unlockedOutfits(p) {
  return OUTFITS.filter((o) => wardrobeProgress(p) >= o.at);
}
function outfitTier(p, mission) {
  const selected = unlockedOutfits(p).find((o) => o.id === p.outfit && o.at <= mission);
  if (selected) return selected.tier;
  return mission >= 45 ? 2 : mission >= 30 ? 4 : mission >= 20 ? 2 : mission >= 15 ? 1 : mission >= 10 ? 3 : 0;
}

// wx-native.mjs
var cv = prepare(GameGlobal.__kgCanvas);
var c = cv.getContext("2d");
var info2 = wx.getSystemInfoSync();
var W = info2.windowWidth;
var H = info2.windowHeight;
var g = layout(W, H);
var top = Math.max(52, (wx.getMenuButtonBoundingClientRect?.().bottom || 44) + 6);
var foot2 = H - Math.max(16, H - (info2.safeArea?.bottom || H));
var font = wx.loadFont(wx_map_default.font) || "sans-serif";
setGameFont(font);
var key3 = "kg-wx-profiles-v2";
var store = { getItem() {
  const b = wx.getStorageSync(key3);
  return b ? JSON.stringify(b) : null;
}, setItem(_, v) {
  wx.setStorageSync(key3, JSON.parse(v));
} };
var imageCache = /* @__PURE__ */ new Map();
function image(id) {
  if (!imageCache.has(id)) imageCache.set(id, new Promise((ok, no) => {
    const im = wx.createImage();
    im.onload = () => ok(im);
    im.onerror = () => {
      imageCache.delete(id);
      no(Error(id));
    };
    im.src = wx_map_default[id];
  }));
  return imageCache.get(id);
}
var sounds = {};
var prefs = wx.getStorageSync("kg89-prefs") || [true, true, true];
function sound(id, channel = 2, loop = false) {
  if (hidden || !prefs[channel] || !wx.createInnerAudioContext || !wx_map_default[id + ".mp3"]) return;
  let a = sounds[id];
  if (!a) {
    a = sounds[id] = wx.createInnerAudioContext();
    a.src = wx_map_default[id + ".mp3"];
    a.loop = loop;
    a.volume = channel === 0 ? 0.32 : channel === 1 ? 0.37 : 0.86;
  }
  if (!loop) a.stop();
  a.play();
}
function hush() {
  for (const a of Object.values(sounds)) a.stop();
}
function music() {
  hush();
  sound("bgm", 0, true);
  if (page === "play" && s.mounted || onHorse) sound("horse-path-loop", 1, true);
}
var page = "load";
var buttons = [];
var draw2;
var run;
var s;
var profile;
var painter;
var city;
var time = 0;
var released = -9;
var angle = 0.4;
var held = 0.5;
var ghost = null;
var alert;
var win;
var deadline = 0;
var hidden = false;
var homeActor;
var tab = 0;
var poster;
var rank2;
var posterStart;
var back;
var toast = "";
var until = 0;
var report;
function flash(str) {
  toast = str;
  until = time + 1.6;
}
function ink6(ctx, str, x, y, n, color = "#ffe6ae") {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = n + "px " + font;
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}
var pointers = /* @__PURE__ */ new Map();
var mode = null;
var onHorse = false;
var campaignIndex = 0;
function setPrefs(values) {
  for (let i = 0; i < 3; i++) prefs[i] = !!values[i];
  try {
    wx.setStorageSync("kg89-prefs", prefs);
  } catch {
    flash("声音设置未能写入本机");
  }
  music();
}
function riding(next) {
  if (!!next === onHorse) return;
  onHorse = !!next;
  if (onHorse) sound("horse-path-loop", 1, true);
  else sounds["horse-path-loop"]?.stop();
}
function txt(str, x, y, n, color = "#ffe6ae", maxWidth = W - 16) {
  str = String(str);
  c.font = n + "px " + font;
  const width = c.measureText(str).width;
  if (width > maxWidth && maxWidth > 0) n = Math.max(8, n * maxWidth / width);
  ink6(c, str, x, y, n, color);
}
function line3(x1, y1, x2, y2, color, width = 1) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function box(x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w * 0.2, h * 0.2));
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y);
  c.lineTo(x + w, y + r);
  c.lineTo(x + w, y + h - r);
  c.lineTo(x + w - r, y + h);
  c.lineTo(x + r, y + h);
  c.lineTo(x, y + h - r);
  c.lineTo(x, y + r);
  c.closePath();
}
function panel(x, y, w, h, alpha = 0.94) {
  c.save();
  c.globalAlpha *= alpha;
  box(x, y, w, h, 9);
  c.fillStyle = "#081927";
  c.fill();
  c.lineWidth = 1.3;
  c.strokeStyle = "#bc9259";
  c.stroke();
  box(x + 4, y + 4, w - 8, h - 8, 6);
  c.lineWidth = 0.8;
  c.strokeStyle = "#66503a";
  c.stroke();
  c.restore();
}
function hit(x, y, w, h, fn, label = "") {
  if (fn) buttons.push({ x, y, w, h, fn, label });
}
var dyes = { navy: ["#193548", "#081b2a", "#b39361", "#ffe9be"], blue: ["#176683", "#09334a", "#8bddea", "#d9faff"], red: ["#b54129", "#741e19", "#ffc37b", "#fff4cf"], gold: ["#ffe3a1", "#d8a155", "#ffecb4", "#41230f"], ghost: ["#142735bf", "#091a29cc", "#877755", "#f0debb"] };
function btn(str, x, y, w, h, fn, style2 = "navy") {
  const [a, b, gilt, ink7] = dyes[style2 === true ? "red" : style2] || dyes.navy;
  const r = Math.min(h / 5, 9);
  c.save();
  box(x, y + 2, w, h, r);
  c.fillStyle = "#02091273";
  c.fill();
  box(x + 0.5, y + 0.5, w - 1, h - 1, r);
  const coat = c.createLinearGradient(x, y, x, y + h);
  coat.addColorStop(0, a);
  coat.addColorStop(1, b);
  c.fillStyle = coat;
  c.fill();
  c.lineWidth = 1;
  c.strokeStyle = gilt;
  c.stroke();
  if (w > 72 && h >= 34) {
    box(x + 3.5, y + 3.5, w - 7, h - 7, r - 2);
    c.strokeStyle = gilt + "64";
    c.lineWidth = 0.75;
    c.stroke();
    line3(x + w * 0.36, y + 1, x + w * 0.64, y + 1, gilt, 1.3);
  }
  txt(str, x + w / 2, y + h / 2, Math.min(h * 0.43, w > 205 ? 23 : 19), ink7, w - (w < 60 ? 7 : 14));
  c.restore();
  hit(x, y, w, h, fn, str);
}
var ui = { txt, btn, hit, panel, line: line3 };
async function enterMode(name) {
  menu("load");
  const create = name === "twin" ? createTwin : createMoon;
  const active = await create({ cv, c, W, H, top, foot: foot2, font, image, home, flash, sound, saveCard, prefs, ui, setPrefs, riding, painter });
  page = name;
  mode = active;
  if (hidden) active.hide();
}
function grid(labels, y, cols, fn, h = 43) {
  const w = (W - 32) / cols;
  labels.forEach((v, i) => btn(v, 19 + i % cols * w, y + Math.floor(i / cols) * (h + 7), w - 6, h, () => fn(i)));
}
function update(fn) {
  const res = changeProfile(store, fn);
  profile = inspectBook(store).profile;
  if (!res.stored) flash(res.error || "军饷不足或已达上限");
  return res.stored;
}
function menu(name) {
  if (mode) {
    mode.hide();
    mode = null;
    for (const key4 of ["range-960", "mobile-960", "stand-960", "land"]) imageCache.delete("assets/" + key4 + ".webp");
  }
  if (page === "play" || onHorse) sounds["horse-path-loop"]?.stop();
  if (page === "honor") poster = null;
  onHorse = false;
  page = name;
  tab = 0;
  draw2 = alert = null;
  buttons = [];
  pointers.clear();
}
async function actor(i) {
  const a = { tier: outfitTier(profile, i), character: profile.character === "male" ? "male" : "female", gear: wardrobe(profile) };
  return dress(a, image);
}
async function home() {
  menu("load");
  const b = inspectBook(store);
  profile = b.profile;
  campaignIndex = b.index;
  homeActor = await actor(Math.max(5, b.index));
  painter.resize(g, true, homeActor);
  menu("home");
  if (b.error) flash(b.error);
}
async function start(opts) {
  menu("load");
  run = openRun(store, opts);
  profile = run.profile;
  if (run.complete) {
    menu("chapters");
    return;
  }
  s = createRound(run.index, { limited: run.mode === "limit", saved: run.saved, legacy: run.legacyPhase, variant: run.variant });
  const look = await actor(s.index);
  Object.assign(s, look);
  const competitive = run.mode !== "main";
  s.gear = applyLoadout2({ ...look.gear, gain: 1, radius: 1, windScale: 1, rideAmplitude: 1, mounted: s.mounted, trail: activeTrail(profile) }, { loadout: loadout2(profile, competitive), competitive });
  s.condition = condition(run.saved);
  const scene = ["training:0", "drill:0", "drill:1", "training:1", "outpost-v4", "pass:0", "frontier:1", "fort-v4", "winter-v4", "ceremony-v4", "pass:1", "night"][s.chapter];
  const [name, tile] = scene.split(":");
  s.scenery = tile == null ? { image: name === "night" ? city : await image("art/camp-" + name + ".webp") } : { image: await image("assets/" + name + (name === "frontier" ? "" : "-diptych") + ".webp"), tile: +tile, cols: name === "frontier" ? 1 : 2, rows: name === "frontier" ? 2 : 1 };
  win = false;
  ghost = null;
  released = -9;
  painter.resize(g, false, s);
  menu("play");
  music();
}
async function honor(i, done) {
  menu("load");
  rank2 = i;
  back = done;
  const [bg, a] = await Promise.all([image("assets/frontier-sun.webp"), actor(i * 5 + 5)]);
  const under = document.createElement(), over = document.createElement(), fx = frontier({ canvas: under, front: over, kind: i >= 10 ? "legend" : "promotion", reduce: false });
  const sheet = document.createElement();
  sheet.width = 1080;
  sheet.height = 1620;
  const b = sheet.getContext("2d");
  poster = { sheet, paint(t) {
    b.setTransform(1080 / 440, 0, 0, 1080 / 440, 0, 0);
    b.drawImage(bg, 0, 0, 440, 660);
    fx(t);
    b.drawImage(under, 0, 0, 440, 550);
    drawFigure(b, a, form(a, { time: t }), 209, 425, 346, t);
    b.drawImage(over, 0, 0, 440, 550);
    const shade = b.createLinearGradient(0, 402, 0, 594);
    shade.addColorStop(0, "rgba(6,20,25,0)");
    shade.addColorStop(1, "#061419");
    b.fillStyle = shade;
    b.fillRect(0, 402, 440, 258);
    Array.from(i ? "奉旨晋封" : "奉旨授衔").forEach((v, k) => ink6(b, v, 376, 103 + 34 * k, 29, "#162429"));
    ink6(b, "第" + chinese[i] + "回 · " + chapters[i][0], 220, 493, 20);
    ink6(b, HONORS[i][0], 205, 548, 58);
    b.fillStyle = "#942e1e";
    b.fillRect(337, 525, 25, 47);
    ink6(b, "敕", 349, 538, 18);
    ink6(b, "授", 349, 558, 18);
    ink6(b, HONORS[i][1] + " · " + (i ? "由" + HONORS[i - 1][0] + "晋升" : "初受封赏"), 220, 608, 20);
  } };
  posterStart = time;
  menu("honor");
  sound("clear");
}
var saving = false;
function saveCard(canvas) {
  if (saving) return;
  saving = true;
  const fail2 = (e) => {
    saving = false;
    flash(/cancel/.test(e?.errMsg || "") ? "已取消保存" : "保存失败，请检查相册权限");
  };
  try {
    canvas.toTempFilePath({ fileType: "png", success: (r) => {
      wx.saveImageToPhotosAlbum({ filePath: r.tempFilePath, success() {
        saving = false;
        flash("已存到相册");
      }, fail: fail2 });
    }, fail: fail2 });
  } catch (e) {
    fail2(e);
  }
}
function savePoster() {
  poster.paint(3);
  saveCard(poster.sheet);
}
function finish2(e) {
  const result3 = run.commit({ won: e.won, hit: e.hits > 0, hits: e.hits, perfect: e.perfect, far: s.far, lateBlock: e.lateBlock, kinds: e.kinds, special: s.special, mounted: s.mounted, precision: s.precision, blocked: !!e.blocked, trick: e.trick, title: s.title || s.chapterName, snapshot: { ...snapshot(s), condition: s.condition } });
  if (result3.error) flash(result3.error);
  if (result3.discovered?.length) flash("秘藏 · " + result3.discovered.join(" "));
  if (!e.won) {
    ghost = angle;
    if (s.limited && s.shots >= s.limit) {
      menu("retry");
    } else if (!e.hits) sound("miss");
    return;
  }
  win = true;
  deadline = time + 1.45;
  report = result3;
  sound("clear");
}
function guard(ok) {
  const d = defense(profile), { e, kind, end, duration: duration2 } = alert;
  e.lateBlock = ok && end - time <= duration2 * 0.25;
  const r = defend(s.condition, d, kind, ok), fx = suitFX(s.gear);
  if (fx && (r === "absorb" || ok)) s.ward = { at: time, kind, result: r, fx };
  flash(ok ? "格挡成功" : r === "absorb" ? "护甲抵挡" : r === "rest" ? "重整再战" : "受伤");
  sound(ok ? "shield" : "miss");
  if (r === "rest") {
    s.done.clear();
    e.won = false;
    s.finished = false;
  }
  alert = null;
  finish2(e);
}
function step(dt, burst = false) {
  if (alert) {
    if (time >= alert.end) guard(false);
    return;
  }
  if (win) {
    if (time >= deadline) {
      if (report.chapter && run.mode === "main") honor(s.chapter, () => menu("report")).catch(fail);
      else menu("report");
    }
    return;
  }
  for (const e of advance(g, s, dt, burst)) {
    if (e.type === "lit") {
      if (e.a.x >= W * 0.8) s.far = true;
      if (e.a.optional) s.special.push(e.a.kind);
      s.litAt.set(e.a.id, { time, x: e.a.x / W, y: e.a.y / H, kind: e.a.kind });
      painter.burst(e.a, e.a.r * 2, "#ffb735");
      sound(e.a.kind === "jar" ? "pot-break" : "hit");
    } else if (e.type === "bloom") painter.burst(e.a, g.radius * 3, "#ff9648", true);
    else if (e.type === "stop") {
      const risk = run.mode === "main" && incoming(s, e, defense(profile));
      if (risk) alert = { ...risk, e, end: time + risk.duration };
      else finish2(e);
    }
  }
}
function resume() {
  if (run.complete) return home();
  return start(run.mode === "main" ? {} : { chapter: s.chapter, limit: run.mode === "limit" });
}
function render(dt) {
  buttons = [];
  const mid = W / 2, y = top + 66, h = Math.min(46, (foot2 - y - 65) / 8 - 6);
  c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
  if (mode) {
    c.save();
    try {
      mode.frame(dt);
    } finally {
      c.restore();
    }
    c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
  } else if (page === "play" || page === "home") {
    const homeView = page === "home";
    if (!homeView) {
      if (draw2?.sweep) draw2.aim = sweep(time - draw2.start, s.gear.gain);
      step(dt);
      if (page !== "play") return;
    }
    painter.draw(g, { home: homeView, round: homeView ? homeActor : s, aim: draw2?.aim ?? null, chargeAge: draw2 ? time - draw2.start : 0, ghost: homeView ? null : ghost, time, dt, light: 0.65, after: homeView || time - released > 0.74 ? null : time - released, held, shotAim: angle, cancel: false, won: !homeView && win });
    if (homeView) {
      const unit2 = Math.min(1, (foot2 - top) / 620);
      const titleY = top - Math.min(24, Math.max(0, (645 - H) * 0.3));
      c.save();
      c.shadowColor = "#061b33";
      c.shadowBlur = 6;
      c.shadowOffsetY = 2;
      txt("拉弓别手抖", mid, titleY + 54 * unit2, Math.min(59 * unit2, W * 0.154), "#ffebad", W * 0.84);
      c.restore();
      txt("十二回 · 弦起山河", mid, titleY + 105 * unit2, 21 * unit2);
      const low = foot2 - 51, side = 19, bh = Math.min(55, (foot2 - top) * 0.097);
      const shade = c.createLinearGradient(0, low - 2 * bh - 74, 0, foot2);
      shade.addColorStop(0, "#07162400");
      shade.addColorStop(1, "#030e18e6");
      c.fillStyle = shade;
      c.fillRect(0, low - 2 * bh - 74, W, H);
      btn("双弓争灯", side, low - 2 * bh - 20, W - 2 * side, bh, () => enterMode("twin"), "red");
      btn("单人追月", side, low - bh - 10, mid - side - 5, bh, () => enterMode("moon"), "blue");
      btn(campaignIndex ? "继续历练" : "开始历练", mid + 5, low - bh - 10, mid - side - 5, bh, () => start(), "gold");
      grid(["选章", "军需", "收藏", "营务"], low, 4, (i) => menu(["chapters", "gear", "loot", "camp"][i]));
    } else {
      txt("第" + (s.index + 1) + "关 · " + (s.title || s.chapterName), mid, top + 17, 21);
      txt(s.hint, mid, top + 48, Math.min(16, (W - 30) / s.hint.length));
      txt("生命 " + reserves(s.condition, defense(profile)).health + "   ·   " + s.shots + " 箭", mid, top + 75, 16);
      if (win) txt(report.item ? report.item + " · +" + report.pay + " 文" : "破阵", mid, H * 0.39, 26);
      else if (alert) {
        btn("点按格挡", W * 0.18, foot2 - 90, W * 0.64, 58, () => guard(true), true);
        c.fillStyle = "#ffdd93";
        c.fillRect(W * 0.18, foot2 - 30, W * 0.64 * (alert.end - time) / alert.duration, 4);
      } else {
        if (!s.projectile && !draw2) {
          btn("返回", 12, foot2 - 68, 66, 48, home);
          btn(s.high ? "高抛" : "直射", W - 78, foot2 - 68, 66, 48, () => {
            s.high = !s.high;
          });
        }
        const label = s.projectile ? s.burst ? bloomReady(g, s) ? "现在开花" : "点按开花" : "箭已出弦" : draw2 ? "松手出箭" : "按住拉弓";
        c.fillStyle = "#8c2a1e";
        c.fillRect(85, foot2 - 71, W - 170, 53);
        txt(label, mid, foot2 - 44, 20);
      }
    }
  } else {
    c.fillStyle = "#091d28";
    c.fillRect(0, 0, W, H);
    if (page === "load") {
      txt("正在备齐行装", mid, H / 2, 23);
      return;
    }
    if (page === "honor") {
      if (time - posterStart < 4) poster.paint(time - posterStart);
      const w = Math.min(W, (foot2 - top - 65) / 1.5);
      c.drawImage(poster.sheet, (W - w) / 2, top, w, w * 1.5);
      grid(["重播", "保存图片", "返回"], foot2 - 53, 3, (i) => i === 0 ? posterStart = time : i === 1 ? savePoster() : back());
    } else {
      const title = { gear: "军需 · " + (profile.armory?.balance || 0) + " 文", camp: "营务", chapters: "十二回 · 选章", loot: "七套藏品", marks: "秘藏", honors: "封赏", report: "本关战报", retry: "限箭 · 余箭用尽", slots: "弓手档案", items: "藏品", practice: "自由练习", failure: "载入未完成" }[page];
      txt(title, mid, top + 24, 28);
      btn("返回首页", mid - 74, foot2 - 48, 148, 43, home);
      if (page === "camp") {
        grid(["封赏", "秘藏", "档案", "自由练习"], y, 2, (i) => menu(["honors", "marks", "slots", "practice"][i]), h);
        grid(["乐曲", "环境", "音效"].map((v, i) => v + (prefs[i] ? "开" : "关")), y + 2 * (h + 7), 3, (i) => {
          prefs[i] = !prefs[i];
          setPrefs(prefs);
        }, h);
        txt("触摸目标瞄准，松手放箭", mid, y + 4 * (h + 7), 18);
        txt("箭到花心时再点一次，向左拖动收弓", mid, y + 5 * (h + 7), 16);
        txt("拉弓别手抖 · 9.6.1", mid, y + 6 * (h + 7), 15);
      } else if (page === "slots") {
        const b = wx.getStorageSync(key3) || { active: 0, slots: [null, null, null] };
        grid(b.slots.map((p, i) => (i === b.active ? "当前 · " : "") + (p?.name || "空档案 " + (i + 1))), y, 1, (i) => {
          b.active = i;
          wx.setStorageSync(key3, b);
          return home();
        }, h);
        grid(["女弓手", "男弓手"], y + 4 * (h + 7), 2, (i) => {
          update((p) => {
            p.character = i ? "male" : "female";
          });
          return home();
        }, h);
        btn("改名", mid - 80, y + 5 * (h + 7), 160, h, () => wx.showModal({ title: "弓手姓名", editable: true, success: (r) => {
          if (r.confirm && r.content?.trim()) update((p) => {
            p.name = r.content.trim().slice(0, 12);
          });
        } }));
      } else if (page === "chapters" || page === "honors") {
        const award = page === "honors", unlocked = inspectBook(store).unlocked;
        grid(chapters.map(([v], i) => award ? profile.honors?.[i] ? HONORS[i][0] : "尚未受封" : v), y, 2, (i) => {
          if (award) return profile.honors?.[i] ? honor(i, () => menu("honors")) : flash("请先通关本回");
          if (i >= unlocked && !(tab && i === 0)) return flash("请先完成主线");
          return start({ chapter: i, limit: !!tab, fresh: true });
        }, h);
        if (!award) btn(tab ? "限箭试炼 · 切换" : "再战 · 切换", mid - 90, y + 6 * (h + 7), 180, h, () => tab = 1 - tab);
      } else if (page === "practice") {
        grid(Array.from({ length: 30 }, (_, i) => String(i + 1 + 30 * tab)), y, 5, (i) => start({ practice: tab * 30 + i }), h);
        btn("翻页", mid - 60, y + 6 * (h + 7), 120, h, () => tab = 1 - tab);
      } else if (page === "gear") {
        const items = profile.armory?.items || {}, wear = wardrobe(profile);
        GOODS2.slice(tab * 6, tab * 6 + 6).forEach((a, i) => {
          const k = items[a.id], z = y + i * (h + 7);
          btn(a.name + " · " + (k ? wear[a.slot] === a.id ? "已装备" : "穿戴" : a.price + " 文"), 18, z, W * 0.63, h, () => {
            if (update((p) => k ? equip(p, a.id) : buy2(p, a.id))) sound("shield");
          });
          if (k && k < 3) btn("升 " + upgradePrice(k), W * 0.65 + 8, z, W * 0.35 - 26, h, () => update((p) => upgrade2(p, a.id)), true);
        });
        btn("翻页", mid - 65, y + 6 * (h + 7), 130, h, () => tab = 1 - tab);
      } else if (page === "loot") {
        const groups3 = sets(profile);
        grid(groups3.map((v) => v.name + " " + v.count + "/8"), y, 2, (i) => {
          menu("items");
          tab = i;
        }, h);
        grid(["秘藏", "封赏"], y + 4 * (h + 7), 2, (i) => menu(i ? "honors" : "marks"), h);
      } else if (page === "items") {
        const group = sets(profile)[tab];
        grid(group.items.map((v) => profile.loot?.[v.id] ? v.name : "待寻"), y, 2, (i) => flash(group.items[i].name), h);
        btn(group.count < 8 ? "下关寻这套" : isClaimed(profile, tab) ? "装备 · " + TRAIL_NAMES[tab] : "领取套礼 · 180文", 24, y + 4 * (h + 7), W - 48, h, () => {
          if (update((p) => {
            if (group.count < 8) {
              p.lootFocus = tab;
              return true;
            }
            return isClaimed(p, tab) ? equipTrail(p, tab) : claimPrize(p, tab);
          })) flash(group.count < 8 ? "已指定寻宝" : "已装备箭迹");
        }, true);
        btn("返回收藏", mid - 68, y + 5 * (h + 7), 136, h, () => menu("loot"));
      } else if (page === "marks") {
        marks.forEach(([name, hint], i) => {
          txt(profile.v8?.marks?.[i] ? name : "待解锁", mid, y + i * 2 * (h + 7), 20);
          txt(hint, mid, y + (i * 2 + 1) * (h + 7), 15);
        });
        btn(!completeShelf(profile) ? "集齐 56 件获得曜日金甲" : profile.v8?.sun ? "卸下金甲" : "披甲受封", 16, y + 6 * (h + 7), W - 32, h, () => {
          if (completeShelf(profile)) update((p) => {
            p.v8 ?? (p.v8 = {});
            p.v8.sun = !p.v8.sun;
            p.equipped = p.v8.sun ? "七境无双" : "初入军营";
          });
        });
      } else if (page === "retry") btn("重试本关", mid - 80, H * 0.45, 160, 50, () => {
        run.retry();
        return resume();
      }, true);
      else if (page === "report") {
        txt(s.chapterName + " · " + s.shots + " 箭", mid, y + 32, 24);
        txt(report.item ? report.item + " · 军饷 +" + report.pay + " 文" : report.rank, mid, y + 92, 21);
        if (report.chapter) txt("★".repeat(report.stars || 0) + " " + report.rank, mid, y + 142, 21);
        btn(run.complete ? "回营" : "继续历练", mid - 94, H * 0.64, 188, 54, resume, true);
      } else if (page === "failure") txt(toast.slice(0, 24), mid, H / 2, 14);
    }
  }
  if (until > time) {
    c.fillStyle = "#051624de";
    c.fillRect(0, H * 0.22, W, 44);
    txt(toast, mid, H * 0.22 + 22, 17);
  }
}
function fail(e) {
  console.error(e);
  menu("failure");
  flash(String(e.message || e));
}
function invoke(fn) {
  try {
    Promise.resolve(fn()).catch(fail);
  } catch (e) {
    fail(e);
  }
}
var contains = (b, x, y) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h;
function startDraw(x, y) {
  if (page !== "play" || win) return;
  if (alert) {
    guard(true);
    return;
  }
  if (s.projectile) {
    step(1e-3, true);
    return;
  }
  draw2 = { start: time, sweep: y > foot2 - 85, aim: aimAt(trajectory(g, s), x, y) };
  sound("draw");
}
function moveDraw(x, y) {
  if (!draw2 || page !== "play") return;
  if (x < 12) {
    draw2 = null;
    return;
  }
  if (!draw2.sweep) draw2.aim = aimAt(trajectory(g, s), x, y);
}
function releaseDraw() {
  if (!draw2 || page !== "play") return;
  angle = draw2.aim;
  held = time - draw2.start;
  draw2 = null;
  if (launch(g, s, angle)) {
    released = time;
    s.special = [];
    s.far = false;
    ghost = null;
    sound("release");
  }
}
var finger = (t) => t.identifier ?? t.id ?? 0;
function route(type, e = {}) {
  if (hidden) return;
  let points = e.changedTouches;
  if (!points?.length) {
    const current = Array.from(e.touches || []);
    const ids = new Set(current.map(finger));
    points = type === "cancel" || type === "end" ? [...pointers.values()].filter((p) => type === "cancel" || !ids.has(p.id)) : current;
  }
  for (const t of points) {
    const id = finger(t);
    let p = pointers.get(id);
    const x = t.clientX ?? t.x ?? p?.x, y = t.clientY ?? t.y ?? p?.y;
    if (type === "start") {
      if (p || !mode && pointers.size) continue;
      const b = buttons.find((b2) => contains(b2, x, y));
      p = { id, x, y, b, owner: mode, page };
      pointers.set(id, p);
      if (!b) {
        if (mode) mode.touch("start", id, x, y);
        else startDraw(x, y);
      }
      continue;
    }
    if (!p) continue;
    p.x = x;
    p.y = y;
    if (type !== "move") pointers.delete(id);
    if (p.owner !== mode || p.page !== page) continue;
    if (p.b) {
      if (type !== "end") continue;
      const b = buttons.find((v) => v.label === p.b.label && v.x === p.b.x && v.y === p.b.y && contains(v, x, y));
      if (b) invoke(b.fn);
    } else if (mode) mode.touch(type, id, x, y);
    else if (type === "move") moveDraw(x, y);
    else if (type === "end") releaseDraw();
    else draw2 = null;
  }
}
wx.onTouchStart((e) => route("start", e));
wx.onTouchMove((e) => route("move", e));
wx.onTouchEnd((e) => route("end", e));
wx.onTouchCancel((e) => route("cancel", e));
wx.onHide(() => {
  route("cancel");
  pointers.clear();
  hidden = true;
  draw2 = null;
  mode?.hide();
  hush();
});
wx.onShow(() => {
  hidden = false;
  last = Date.now();
  mode?.show();
  music();
});
var last = Date.now();
function frame2() {
  const now = Date.now(), dt = Math.min(0.05, (now - last) / 1e3);
  last = now;
  if (!hidden) {
    time += dt;
    try {
      render(dt);
    } catch (e) {
      fail(e);
    }
  }
  requestAnimationFrame(frame2);
}
image("assets/river-night.webp").then((a) => {
  city = a;
  painter = createPainter(cv, city, false);
  frame2();
  if (!hidden) music();
  return home();
}).catch(fail);
