// v8/chime.js
window.chime = /* @__PURE__ */ (() => {
  const voices = /* @__PURE__ */ new Set();
  const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
  let bus, band2, field2, ctx, out3, noise, enabled = false;
  function stop2(src) {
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
      if (out3) out3.gain.value = 0;
      voices.forEach(stop2);
      return;
    }
    try {
      if (!ctx || ctx.state === "closed") {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        ctx = new Audio();
        out3 = ctx.createGain();
        out3.connect(ctx.destination);
        band2 = ctx.createGain();
        field2 = ctx.createGain();
        band2.connect(ctx.destination);
        field2.connect(ctx.destination);
        bus = out3;
        noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.7), ctx.sampleRate);
        const samples2 = noise.getChannelData(0);
        for (let i = 0; i < samples2.length; i++) samples2[i] = Math.random() * 2 - 1;
      }
      if (ctx.state !== "running") ctx.resume()?.catch(() => {
      });
      out3.gain.value = 0.28;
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
  let beat = 0, next = 0;
  const phrases = [[5, 4, 3, 1, 0, 2, 3, 4], [5, 7, 6, 4, 3, 1, 3, 5], [8, 7, 5, 4, 6, 4, 3, 1], [3, 5, 4, 2, 1, 3, 0, null]];
  function mix(fx, score2, ambient2) {
    enable(fx || score2 || ambient2);
    if (!ctx || !band2) return;
    enabled = fx;
    out3.gain.value = fx ? 0.28 : 0;
    band2.gain.value = score2 ? 0.115 : 0;
    field2.gain.value = ambient2 ? 0.16 : 0;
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
    bus = out3;
  }
  return { enable, play: play2, mix, tick };
})();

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
function suitLabel(gear) {
  const fx = suitFX(gear);
  if (!fx) return "";
  const name = fx.kind === "plate" ? "镇岳" : "玄鳞";
  return name + (fx.full ? " · 套装" : " · 单甲");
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
  for (let c = 0; c < 12; c++) {
    if (Array.from({ length: 5 }, (_, i) => String(c * 5 + i)).every((id) => finished.has(id))) credit(p, "chapter-" + c, 80, "旧战绩补发 · 通章赏赐");
    if (p.bestChapters?.[c]?.stars === 3) credit(p, "stars-" + c, 60, "旧战绩补发 · 三星赏赐");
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
function questPay(p, id) {
  return credit(p, "quest-" + id, 60, "委托赏赐");
}
function starPay(p, chapter, stars3) {
  return stars3 === 3 ? credit(p, "stars-" + chapter, 60, "三星赏赐 · 第" + (chapter + 1) + "回") : 0;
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
function loadout(p, competitive = false) {
  if (competitive) return {};
  const a = account(p), out3 = {};
  for (const g2 of GOODS) if (a.equipped[g2.slot] === g2.id && a.items[g2.id] >= 1) out3[g2.id] = Math.min(3, a.items[g2.id]);
  return out3;
}
function applyLoadout(b, s) {
  if (s.competitive || s.trialSeed) return b;
  const l = s.loadout || {};
  if (l.steady) b.gain *= 1 - [0.06, 0.09, 0.12][l.steady - 1];
  if (l.swift) b.gain *= 1 + [0.06, 0.09, 0.12][l.swift - 1];
  if (l.guard) b.gain *= 1 - [0.03, 0.04, 0.05][l.guard - 1];
  if (l.wind) b.windScale *= 1 - [0.1, 0.15, 0.2][l.wind - 1];
  if (l.broad) b.radius *= 1 + [0.03, 0.05, 0.07][l.broad - 1];
  if (l.saddle && b.mounted) b.rideAmplitude *= 1 - [0.08, 0.12, 0.16][l.saddle - 1];
  return b;
}

// camp-equipment.mjs
var EQUIPMENT = {
  "relic-3-7": { name: "行军地图", note: "主线关卡详情显示当前机关的行动顺序。" },
  "relic-5-2": { name: "教头手札", note: "主线拉弓时显示练习落点提示。" },
  "relic-1-2": { name: "护弓绳", note: "主线蓄力放慢 8%，留出细调时间。" },
  "relic-3-0": { name: "小马蹄铁", note: "主线骑射起伏减少 10%；站射不生效。" }
};
function activeEquipment(p, competitive = false) {
  return !competitive && EQUIPMENT[p.tool] && p.loot?.[p.tool] > 0 ? p.tool : null;
}
function applyEquipment(b, s) {
  if (s.trialSeed || s.competitive) return b;
  if (s.tool === "relic-1-2") b.gain *= 0.92;
  if (s.tool === "relic-3-0" && b.mounted) b.rideAmplitude *= 0.9;
  return b;
}
function migrateQuestTools(p) {
  if (p.questToolsV5) return;
  const gifts2 = { cook: "relic-1-2", guard: "relic-3-7", coach: "relic-3-0", coach2: "relic-5-2" };
  p.loot ?? (p.loot = {});
  for (const [id, gift] of Object.entries(gifts2)) if (p.quests?.[id]?.claimed) p.loot[gift] = Math.max(1, p.loot[gift] || 0);
  p.questToolsV5 = true;
}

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
var ARROWS = { standard: { name: "练习箭", note: "稳稳当当，适合每一关。" }, light: { name: "燕羽箭", note: "蓄力快 20%，受风偏移增加 45%。" }, heavy: { name: "铁羽箭", note: "蓄力慢 15%，受风偏移减少 45%。" } };
var STAR_GOALS = [["五关走完", "命中率 ≥ 80%", "神射 ≥ 3 次"], ["五关走完", "门闩一箭即开", "全程最多失手 1 箭"], ["五关走完", "旗靶未被挡箭", "神射 ≥ 3 次"], ["五关走完", "骑射命中率 ≥ 80%", "骑射神射 ≥ 3 次"], ["五关走完", "小靶挑战命中 ≥ 1", "神射 ≥ 3 次"], ["五关走完", "命中率 ≥ 85%", "全程最多失手 1 箭"], ["五关走完", "旗靶未被挡箭", "神射 ≥ 3 次"], ["五关走完", "命中率 ≥ 80%", "小靶挑战命中 ≥ 1"], ["五关走完", "骑射命中率 ≥ 80%", "全程最多失手 1 箭"], ["五关走完", "小靶挑战命中 ≥ 1", "神射 ≥ 5 次"]];
function starChecks(rows, c) {
  const sum = (k) => rows.reduce((n, r) => n + (r[k] || 0), 0), shots = sum("shots"), hits = sum("hits"), perfect = sum("perfect"), misses = shots - hits;
  const cleanLatch = rows.some((r) => r.latchHits > 0) && sum("latchMisses") === 0, flagClean = rows.some((r) => r.flagHits > 0) && sum("blocked") === 0;
  const checks = [[hits / shots >= 0.8, perfect >= 3], [cleanLatch, misses <= 1], [flagClean, perfect >= 3], [hits / shots >= 0.8, sum("mountedPerfect") >= 3], [sum("precisionHits") >= 1, perfect >= 3], [hits / shots >= 0.85, misses <= 1], [flagClean, perfect >= 3], [hits / shots >= 0.8, sum("precisionHits") >= 1], [hits / shots >= 0.8, misses <= 1], [sum("precisionHits") >= 1, perfect >= 5]][c] || [hits / shots >= (c === 11 ? 0.85 : 0.8), perfect >= (c === 11 ? 5 : 3)];
  return [true, ...checks];
}
function unlockArrows(p) {
  const furthest = Math.max(p.progress?.mission || 0, ...(p.runs || []).map((r) => r.progress?.complete ? 50 : r.progress?.mission || 0));
  return ["standard", ...furthest >= 5 ? ["light"] : [], ...furthest >= 15 ? ["heavy"] : []];
}
function milestone(m) {
  return [{ npc: "伙头兵", text: "这张旧弓借你了。明日操练，记得先来吃饭。", gift: "relic-0-1" }, { npc: "哨长", text: "往后看见你的箭，我就知道营门有人守着。", gift: "relic-2-0" }, { npc: "教头", text: "你开始懂得等风了。这只护指，留给肯练的人。", gift: "relic-1-6" }, { npc: "马倌", text: "马认得你的脚步了。跑多远，都记得回来。", gift: "relic-3-0" }, { npc: "教头", text: "银甲披在身上，本领还得长在手上。", gift: "relic-5-1" }, { npc: "伙头兵", text: "行军图上那个饭碗，是我给你标的归路。", gift: "relic-3-7" }, { npc: "哨长", text: "风大时我摇这只铃。你听见了，就知道有人等你。", gift: "relic-2-6" }, { npc: "教头", text: "当年那块靶心木片，我替你一直留着。", gift: "relic-1-5" }, { npc: "马倌", text: "雪地走过一趟，这块石头就有了你的故事。", gift: "relic-4-3" }, { npc: "伙头兵", text: "将军，饭好了。今天坐上席。", gift: "relic-5-7" }][Math.floor(m / 5)] || { npc: "军需官", text: m < 55 ? "粮道畅通，军中的饭火有你一份功劳。" : "边关任务完成，这枚赏功章请收好。", gift: m < 55 ? "relic-6-0" : "relic-6-6" };
}
function rememberMilestone(p, m) {
  p.memories ?? (p.memories = {});
  const c = Math.floor(m / 5);
  if (p.memories[c]) return null;
  const item = milestone(m);
  p.memories[c] = { ...item, at: Date.now() };
  p.loot ?? (p.loot = {});
  p.loot[item.gift] = (p.loot[item.gift] || 0) + 1;
  return item;
}
function lootHint(item) {
  const sources = { "relic-0-1": "完成第一回 · 伙房借弓", "relic-2-0": "完成第二回 · 营门当值", "relic-1-6": "完成第三回 · 追风练场", "relic-3-0": "完成第四回 · 马上试锋", "relic-5-1": "完成第五回 · 飞鸿初试", "relic-3-7": "完成第六回 · 边营远射", "relic-2-6": "完成第七回 · 风口守望", "relic-1-5": "完成第八回 · 穿杨试炼", "relic-4-3": "完成第九回 · 踏雪骑射", "relic-5-7": "完成第十回 · 封帅大比" };
  return sources[item.id] || "关卡或委托谢礼；也可用 3 件重复藏品换取。";
}
function duplicateCount(p) {
  return Object.values(p.loot || {}).reduce((n, v) => n + Math.max(0, v - 1), 0);
}
function exchangeLoot(p, id, items2) {
  if (!items2.some((i) => i.id === id) || p.loot?.[id] || duplicateCount(p) < 3) return false;
  let left = 3;
  for (const key2 of Object.keys(p.loot).sort()) {
    const take = Math.min(left, Math.max(0, p.loot[key2] - 1));
    p.loot[key2] -= take;
    left -= take;
    if (!left) break;
  }
  p.loot[id] = 1;
  return true;
}
STAR_GOALS.push(["五关走完", "命中率 ≥ 80%", "神射 ≥ 3 次"], ["五关走完", "命中率 ≥ 85%", "神射 ≥ 5 次"]);

// camp-challenge.mjs
function chapterUnlocked(p, c) {
  return Number.isInteger(c) && c >= 0 && c < 12 && (p.progress?.mission >= (c + 1) * 5 || p.progress?.complete && p.progress?.mission >= c * 5 + 4 || [p.records, ...(p.runs || []).map((r) => r.records)].some((rows) => Array.from({ length: 5 }, (_, i) => rows?.[c * 5 + i]?.finished).every(Boolean)));
}
function chapterScore(records, c) {
  const rows = Array.from({ length: 5 }, (_, i) => records?.[c * 5 + i]);
  if (rows.some((r) => !r?.finished)) return null;
  const shots = rows.reduce((n, r) => n + r.shots, 0), hits = rows.reduce((n, r) => n + r.hits, 0), perfect = rows.reduce((n, r) => n + r.perfect, 0);
  const checks = rows.every((r) => r.version === 4) ? starChecks(rows, c) : [true, hits / shots >= 0.8, hits / shots >= 0.8 && perfect >= 3];
  return { checks, shots, hits, perfect, accuracy: Math.round(hits / shots * 100), stars: checks.filter(Boolean).length };
}
function finishChapter(p, c, records, eventId) {
  const score2 = chapterScore(records, c);
  if (!score2) return null;
  p.chapterResults ?? (p.chapterResults = {});
  if (p.chapterResults[eventId]) return p.chapterResults[eventId];
  p.bestChapters ?? (p.bestChapters = {});
  const previous = p.bestChapters[c] || (eventId.startsWith("main-") ? null : chapterScore(p.records, c));
  const better2 = !previous || score2.stars > previous.stars || score2.stars === previous.stars && (score2.accuracy > previous.accuracy || score2.accuracy === previous.accuracy && score2.perfect > previous.perfect);
  if (better2 || !p.bestChapters[c]) p.bestChapters[c] = better2 ? score2 : previous;
  return p.chapterResults[eventId] = { ...score2, previous, improved: better2 };
}

// camp-loot.mjs
var groups = [["伙房旧物", "封签酒坛,竹饭牌,木汤匙,小盐罐,红绳葫芦,灶火石,麦穗结,小蒸笼"], ["校场拾遗", "旧箭镞,断羽箭,护弓绳,鹿皮指套,磨弦蜡,靶心木片,铜护指,试弓竹尺"], ["营门信物", "哨长铜铃,旧门牌,灯穗结,巡夜木筹,半枚铜钱,旗角布片,传令竹筒,绳轮铁环"], ["马背行囊", "小马蹄铁,鬃毛绳结,皮革水囊,马鞍铜扣,草料香包,磨旧缰绳,银色铃铛,行军地图"], ["山野纪念", "秋叶书签,河滩白石,松果,雪纹石,山雀羽毛,月牙木雕,野花压片,风干松脂"], ["将军藏匣", "飞鸿绣片,银甲小扣,教头手札,封帅印拓,旧弓铭牌,胜场红绸,同袍木像,归营信笺"]];
var TRINKETS = groups.flatMap(([group, names], g2) => names.split(",").map((name, i) => ({ id: `relic-${g2}-${i}`, name, group, rarity: i === 7 ? "珍藏" : i >= 5 ? "稀有" : "常见", story: `${group}里留下的${name}。${["伙头兵说，吃饱才有力气把弓拉稳。", "教头没有丢掉它：每一道磨痕，都是练过的证据。", "哨长把它交给你，算是一起守过营门的记号。", "马倌笑着说，跑远了也别忘了回来。", "行军路上偶然拾得，收起来就成了一段记忆。", "没有金银贵重，却有人认真为你留下。"][g2]}` })));
function grantLoot(profile, eventId, random = Math.random) {
  profile.loot ?? (profile.loot = {});
  profile.lootEvents ?? (profile.lootEvents = {});
  if (profile.lootEvents[eventId]) return null;
  const roll = random(), rarity = roll < 0.08 ? "珍藏" : roll < 0.3 ? "稀有" : "常见";
  let pool = TRINKETS.filter((x) => x.rarity === rarity);
  if (Number.isInteger(profile.lootFocus) && profile.lootFocus >= 0 && profile.lootFocus < 7 && eventId.includes("mission-")) {
    pool = TRINKETS.filter((x) => x.id.startsWith("relic-" + profile.lootFocus + "-") && x.rarity === rarity);
    delete profile.lootFocus;
  }
  const unseen = pool.filter((x) => !profile.loot[x.id]);
  if (unseen.length && random() < 0.7) pool = unseen;
  const item = pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
  profile.loot[item.id] = (profile.loot[item.id] || 0) + 1;
  profile.lootEvents[eventId] = item.id;
  profile.lastLoot = item.id;
  return item;
}
var notes = ["坛口还封着。伙头兵坚持说，等你封帅那天才许开。", "饭牌背面多刻了一横，据说能多领半个馒头。", "柄上有两道牙印。伙头兵拒绝解释。", "盖子总是拧不紧，好在里面装的是盐。", "摇一摇有声音。马倌说不是酒，是他的秘密。", "看着不起眼，雨夜全营都来借它。", "第一年丰收时编的结，绳子比麦穗还新。", "小得只蒸得下一只包子，正好藏私房点心。", "箭尖磨钝了，教头却说这支最值得留。", "只剩半片尾羽，仍倔强地指着远方。", "旧弓上的结，解开后就再也系不出原样。", "比拇指大一圈。前主人说，长大些就合适了。", "闻起来像蜂蜜，千万别拿给伙头兵。", "红漆正中间留着箭孔，算是一份无声的夸奖。", "内侧刻着三道线：稳、准、再稳一点。", "长度不算准，教头用它量的是你有没有偷懒。", "铃声很轻，哨长说足够叫醒一个想家的人。", "门牌换过三次，这块被留下垫过茶杯。", "从旧灯上解下，晒过一天的太阳。", "有一根特别短，因为守夜的人把它当筷子用了。", "另一半在谁手里？营里至少有三种说法。", "边角烧焦了一点，金线却还在发亮。", "信早送到了，竹筒还留着奔跑的声音。", "转起来吱呀响，听久了像有人在哼歌。", "比你的掌心小，是小马第一次换下来的。", "打结的人手很笨，马却一直耐心等着。", "只准装水。至少马倌交给你时是这么说的。", "擦亮之后，居然能照见一只眼睛。", "马闻见就凑过来，你还没想好算不算宝物。", "磨旧的地方恰好贴合手掌。", "铃舌不见了，安静得很有将军气派。", "地图上有个饭碗标记，那是伙头兵添的。", "夹进书里后，整页都像秋天。", "摸起来温凉，适合握在手里等风停。", "鳞片里藏着一颗很努力也没掉出来的松子。", "纹路像雪花，却怎么捂都不会化。", "羽毛很轻，留下它的人说可以当书签。", "教头刻到一半觉得不像月亮，于是送给了你。", "颜色淡了，采花那天的好天气还记得。", "透着光看，里面像藏着一小片夕阳。", "针脚歪了一处。绣的人说那是飞鸿转弯。", "铠甲修补过，这枚扣子终于能歇一歇。", "第一行只有两个字：别急。后面全是画歪的靶。", "印泥还很鲜红，摸的时候要小心。", "名字留白，等你亲手写上去。", "系在弓上会飘，教头说练习时先解下来。", "木像眉毛画得太粗，大家却都说像你。", "信封里没写大道理，只有一句：记得回来吃饭。"];
TRINKETS.forEach((item, i) => item.story = notes[i]);
var borderNames = ["运粮铜符", "巡边卷图", "传令皮囊", "粮车木模", "霜纹箭镞", "守关绣章", "边关赏功章", "封口家书"];
var borderStories = ["铜符碰在车辕上叮当响，是粮车归营的声音。", "每折一道，都记着巡过的一段路。", "皮面磨白了，送过的消息却从未耽搁。", "老周刻的，车上永远有吃不完的粮。", "在风口捡回，箭尖还带着晨霜。", "针脚整齐，阿雀说她拆了三回才满意。", "不必戴给别人看，你自己知道这一程的分量。", "信里只问饭够不够吃，并没有问你立了多少功。"];
borderNames.forEach((name, i) => TRINKETS.push({ id: "relic-6-" + i, name, group: "边关行记", rarity: i === 7 ? "珍藏" : i >= 5 ? "稀有" : "常见", story: borderStories[i], art: "art/relics-border-v6.webp", rect: [i % 4 * 384, Math.floor(i / 4) * 512, 384, 512] }));

// camp-rewards.mjs
var QUESTS = [{ id: "cook", npc: "伙头兵老周", title: "新酒待客", story: "帮我击碎三只旧空坛，新酒就有地方放了。", kind: "jar", goal: 3, reward: "伙房贵客" }, { id: "guard", npc: "斥候阿雀", title: "灯火归营", story: "替晚归的弟兄卸下两盏旧灯，只射绳结。", kind: "rope", goal: 2, reward: "灯火守望" }, { id: "coach", npc: "教头沈砺", title: "马上见真章", story: "在马背上命中五箭，让大家看看你的稳劲。", kind: "mounted", goal: 5, reward: "马上神射" }];
QUESTS.push(
  { id: "cook2", requires: "cook", npc: "伙头兵老周", title: "席前试弓", story: "酒坛收拾好了。再替我打中四次圆靶，给开席助助兴。", kind: "disc", goal: 4, reward: "席间神箭" },
  { id: "guard2", requires: "guard", npc: "斥候阿雀", title: "开门迎归人", story: "旧灯卸下来了。再替我射断两次门闩绳，迎弟兄归营。", kind: "latch", goal: 2, reward: "归营引路人" },
  { id: "coach2", requires: "coach", npc: "教头沈砺", title: "穿旗定心", story: "马步稳了，再穿过三次开合旗靶，练一练眼力与耐心。", kind: "flag", goal: 3, reward: "穿旗定心" }
);
function questAvailable(p, q) {
  return !q.requires || !!p.quests?.[q.requires]?.claimed;
}
function chapterStars(profile, index) {
  return Math.max(profile.bestChapters?.[index]?.stars || 0, chapterScore(profile.records, index)?.stars || 0);
}
function titlesFor(p) {
  return ["初入军营", ...Object.values(p.honors || {}).map((h) => h.rank), ...QUESTS.filter((q) => p.quests?.[q.id]?.claimed).map((q) => q.reward), ...Array.from({ length: 12 }, (_, i) => chapterStars(p, i)).some((n) => n === 3) ? ["三星彩弓"] : [], ...p.progress?.complete ? ["封帅归来"] : []];
}
function questHit(p, result, kind, mounted) {
  if (!result.hit) return;
  for (const q of QUESTS) {
    const state2 = p.quests?.[q.id];
    if (state2 && !state2.claimed && (q.kind === kind || q.kind === "jar" && result.brokenJars > 0 || q.kind === "perfect" && result.kind === "perfect" || q.kind === "mounted" && mounted)) state2.count = Math.min(q.goal, (state2.count || 0) + (q.kind === "jar" ? result.brokenJars || 1 : 1));
  }
}
var gifts = { cook: "relic-1-2", guard: "relic-3-7", coach: "relic-3-0", cook2: "relic-0-1", guard2: "relic-2-2", coach2: "relic-5-2" };
QUESTS.forEach((q) => q.gift = gifts[q.id]);
QUESTS.push({ id: "scribe", npc: "书吏温简", title: "记下三次神射", story: "让我把三次正中靶心写进军中手记。", kind: "perfect", goal: 3, reward: "笔下有名", gift: "relic-5-2" });

// camp-growth.mjs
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
  const best2 = {};
  for (const source of [...(p.runs || []).map((r) => r.records || {}), p.records || {}]) for (const [key2, r] of Object.entries(source)) {
    const old = best2[key2] || {};
    best2[key2] = { finished: old.finished || r.finished, hits: Math.max(old.hits || 0, r.hits || 0), perfect: Math.max(old.perfect || 0, r.perfect || 0) };
  }
  const records = Object.values(best2);
  const xp = records.reduce((n, r) => n + (r.finished ? 30 : 0) + Math.min(20, r.hits || 0) * 2 + Math.min(10, r.perfect || 0) * 5, 0);
  let level2 = 0;
  while (level2 < THRESHOLDS.length - 1 && xp >= THRESHOLDS[level2 + 1]) level2++;
  return { xp, level: level2, name: RANKS2[level2], next: THRESHOLDS[level2 + 1] || null };
}
function sets(p) {
  return SET_TITLES.map((title, g2) => {
    const items2 = TRINKETS.filter((i) => i.id.startsWith(`relic-${g2}-`));
    return { id: g2, name: items2[0].group, title, count: items2.filter((i) => p.loot?.[i.id] > 0).length, items: items2 };
  });
}
function growthTitles(p) {
  return [growth(p).name, ...sets(p).filter((s) => s.count === 8).map((s) => s.title), ...SECRETS.filter((s) => p.secrets?.[s.id]).map((s) => s.name)];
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
function discoverCascade(p, result) {
  return grantSecrets(p, { cascade: result.hit && result.brokenJars === 3 });
}
function discover(p, result, bow) {
  p.secrets ?? (p.secrets = {});
  p.discoveryRun ?? (p.discoveryRun = { streak: 0, missed: false });
  const run2 = p.discoveryRun;
  const comeback = run2.missed && result.kind === "perfect";
  run2.streak = result.kind === "perfect" ? run2.streak + 1 : 0;
  run2.missed = !result.hit;
  const checks = { cascade: result.hit && result.brokenJars === 3, comeback, triple: run2.streak >= 3, rider: bow.mounted && result.kind === "perfect", knot: ["rope", "flagcord", "latch"].includes(bow.kind) && result.kind === "perfect" };
  return grantSecrets(p, checks);
}

// camp-honors.mjs
var HONORS = [["陪戎校尉", "从九品上"], ["仁勇校尉", "正九品上"], ["御侮校尉", "从八品上"], ["宣节校尉", "正八品上"], ["翊麾校尉", "从七品上"], ["致果校尉", "正七品上"], ["振威校尉", "从六品上"], ["昭武校尉", "正六品上"], ["游击将军", "从五品下"], ["宁远将军", "正五品下"], ["定远将军", "正五品上"], ["云麾将军", "从三品上"]];
var MERITS = ["初习弓矢，勤于肄业，进退有节，始见可嘉。", "谨守营门，明辨先后，临事不苟，职守有成。", "迎风试射，审势调弦，心手渐一，技艺日进。", "驰马引弓，动中持正，弦发有准，足见精勤。", "披坚执锐，屡试不怠，能以定志，成其良技。", "远戍边营，备历险阻，持弓愈稳，临事愈明。", "当风守望，不失其节，警备有方，堪任所寄。", "穿杨校艺，审机应变，锐而能静，勇而有谋。", "踏雪巡边，寒苦不辞，马步虽疾，弓心不移。", "校场较艺，诸试有成，所习既精，足为军中之劝。", "巡护粮道，清障启关，勤于所职，军行赖之。", "自习射以至巡边，备经诸试，志不稍懈；能守其职，能济其事，宜加褒进，以劝来者。"];
function awardHonors(p, c) {
  if (!Number.isInteger(c) || !HONORS[c]) return null;
  p.honors ?? (p.honors = {});
  if (p.honors[c]) return null;
  const h = { chapter: c, rank: HONORS[c][0], grade: HONORS[c][1], at: Date.now() };
  p.honors[c] = h;
  return h;
}
function earnedChapter(p, c) {
  return [p.records, ...(p.runs || []).map((r) => r.records)].some((rows) => Array.from({ length: 5 }, (_, i) => rows?.[c * 5 + i]?.finished).every(Boolean));
}
function restoreHonors(p) {
  for (let c = 0; c < 12; c++) if (earnedChapter(p, c)) awardHonors(p, c);
}
function playerName(p) {
  const name = String(p.name || "").trim();
  return name && name !== "无名弓手" ? name : "——";
}
function decree(p, c) {
  const [rank3, grade] = HONORS[c];
  return { rank: rank3, grade, title: `授${playerName(p)}${rank3}制`, body: `门下：
${playerName(p)}，${MERITS[c]}
可授${rank3}。勉修武备，毋怠厥职。
主者施行。` };
}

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
var labels = { disc: "草靶", jar: "酒坛", rope: "朱灯", latch: "门闩", gate: "营门", flag: "旗靶", shield: "木盾", flagcord: "绳扣", gold: "金灯", ink: "墨灯" };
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
  const chapter = Math.floor(index / 5), row2 = chapters[chapter];
  const [form2, angle, types, title] = row2[5][index % 5];
  const change = variant ? [0.069, -0.055, 0.094][(variant + chapter) % 3] * (index % 2 ? -1 : 1) : 0;
  return {
    index,
    chapter,
    chapterName: row2[0],
    art: row2[1],
    weather: row2[2],
    intro: row2[3],
    outro: row2[4],
    form: form2,
    variant,
    title,
    kinds: [...types].map((k) => kinds[k]),
    angle: Math.max(0.25, Math.min(0.61, angle + change)),
    hint: help[form2],
    wind: [5, 6, 9, 11].includes(chapter),
    precision: [4, 7, 9].includes(chapter),
    mounted: chapter === 3 || chapter === 8 || [23, 48, 56].includes(index),
    limit: form2 === "duet" ? 2 : 1,
    burst: index >= 2 && !["lock", "seal", "high", "flag", "wall", "cord"].includes(form2)
  };
}

// v8/edict.mjs
var hasEdict = (p, c) => !!p.honors?.[c] || chapterUnlocked(p, c);
var satin;
function artwork() {
  if (!satin) {
    const img = new Image();
    img.src = window.kaigongPortable?.images["assets/edict.webp"] || "assets/edict.webp";
    satin = img.decode().then(() => img).catch((error) => {
      satin = null;
      throw error;
    });
  }
  return satin;
}
function textOf(p, c) {
  const d = decree({ name: "弓手" }, c);
  const name = p.name && p.name !== "无名弓手" ? Array.from(p.name.trim()).slice(0, 16).join("") : "";
  const merit = d.body.split("\n")[1].slice(3).replace(/[，。；、]/g, "");
  return { recipient: name ? "今有弓手" + name : "今有营中弓手", merit, rank: "特授" + d.rank, grade: "秩" + d.grade };
}
async function paint(canvas, p, c) {
  const d = textOf(p, c);
  const [image, faces] = await Promise.all([artwork(), document.fonts.load("48px KG", "圣旨奉天承运皇帝诏曰" + Object.values(d).join("") + "钦此")]);
  if (!faces.length) throw Error("字帖尚未载入");
  canvas.width = 2172;
  canvas.height = 2896;
  const ctx = canvas.getContext("2d");
  ctx.scale(2, 2);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, 1086, 1448);
  const ink5 = "#28180c", red2 = "#a1260d";
  function column(text, x, y, size, step2, color = ink5) {
    ctx.fillStyle = color;
    ctx.font = size + "px KG";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    for (const ch of text) {
      const m = ctx.measureText(ch);
      ctx.fillText(ch, x, y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
      y += step2;
    }
  }
  function frame2(x, y, w, h2, line2, col = red2) {
    ctx.strokeStyle = col;
    ctx.lineWidth = line2;
    ctx.strokeRect(x, y, w, h2);
  }
  column("圣旨", 913, 340, 140, 166);
  const index = "第" + chinese[c] + "卷";
  const h = index.length * 45 + 29;
  frame2(882, 678, 62, h, 3);
  frame2(888, 684, 50, h - 12, 1.6);
  column(index, 913, 716, 41, 45, red2);
  column("奉天承运", 766, 315, 68, 78);
  column("皇帝诏曰", 766, 675, 68, 78);
  const names = Array.from(d.recipient);
  const lines = names.length > 14 ? [names.splice(0, Math.ceil(names.length / 2)).join(""), names.join("")] : [d.recipient];
  const body2 = Array.from(d.merit);
  const cut2 = body2.length > 22 ? 12 : 8;
  while (body2.length) lines.push(body2.splice(0, cut2).join(""));
  const dx2 = Math.min(100, 287 / (lines.length - 1));
  const x0 = 495 + (lines.length - 1) * dx2 / 2 + 45;
  lines.forEach((s, i) => {
    const step2 = Math.min(76, 806 / Array.from(s).length);
    column(s, x0 - i * dx2, 364, Math.min(dx2 * 0.89, step2 * 0.91, 63), step2);
  });
  column(d.rank, 303, 328, 74, 85);
  column(d.grade, 207, 383, 52, 65);
  column("钦此", 128, 334, 65, 83);
  ctx.save();
  ctx.translate(197, 1029);
  ctx.rotate(-0.055);
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = 0.91;
  frame2(-94, -94, 188, 188, 9);
  frame2(-82, -82, 164, 164, 3);
  column("开弓", 40, -39, 77, 78, red2);
  column("之宝", -40, -39, 77, 78, red2);
  ctx.restore();
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "圣旨。奉天承运，皇帝诏曰。" + Object.values(d).join("，") + "。钦此。");
  canvas.dataset.ready = "true";
}
function make(tag2, cls, text = "") {
  const el4 = document.createElement(tag2);
  el4.className = cls;
  el4.textContent = text;
  if (tag2 === "button") el4.type = "button";
  return el4;
}
function writeImage(canvas, c) {
  return new Promise((resolve, reject) => canvas.toBlob((blob) => {
    if (!blob) return reject(Error("导出未完成"));
    const a = make("a", "");
    a.download = "开弓·第" + chinese[c] + "卷·" + HONORS[c][0] + ".png";
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3e4);
    resolve();
  }, "image/png"));
}
function openEdict(p, c) {
  if (!HONORS[c]) return;
  const received = hasEdict(p, c);
  if (!received && c !== 0) return;
  const dialog2 = make("dialog", "kg-edict");
  dialog2.setAttribute("aria-label", "第" + chinese[c] + "卷封赏圣旨");
  const stage = make("div", "kg-scroll-stage"), sheet2 = make("canvas", "kg-manuscript");
  const label = make("p", "kg-scroll-label", received ? "第" + chinese[c] + "卷　·　" + HONORS[c].join("　") : "圣旨预览　·　通关第一回后受封");
  const loading = make("button", "kg-edict-retry", "正在展卷…");
  const actions = make("div", "kg-edict-actions");
  const close = make("button", "kg-edict-close", "收卷返回");
  const save = make("button", "kg-edict-save", "保存圣旨");
  save.disabled = true;
  close.onclick = () => dialog2.close();
  save.onclick = async () => {
    save.disabled = true;
    try {
      await writeImage(sheet2, c);
      save.textContent = "再次保存";
    } catch {
      save.textContent = "重试保存";
    } finally {
      save.disabled = false;
    }
  };
  actions.append(close);
  if (received) actions.append(save);
  stage.append(sheet2, loading);
  dialog2.append(label, stage, actions);
  const prev = document.activeElement;
  dialog2.addEventListener("close", () => {
    dialog2.remove();
    prev?.focus?.({ preventScroll: true });
  }, { once: true });
  dialog2.addEventListener("keydown", (e) => e.stopPropagation());
  document.body.append(dialog2);
  dialog2.showModal();
  async function show() {
    loading.disabled = true;
    try {
      await paint(sheet2, p, c);
      loading.remove();
      save.disabled = false;
    } catch {
      loading.disabled = false;
      loading.textContent = "未能展卷，点此重试";
    }
  }
  loading.onclick = show;
  show();
}

// v8/rules.mjs
var clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
var distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var FLIGHT = 1.36;
var BLOOM = 2.84;
var CHAIN = 3.82;
var sweep = (t, gain = 1) => 1 - Math.abs(1 - t * gain / 1.81 % 2);
function layout(w, h) {
  const portrait2 = w <= h, unit = Math.min(w, h), small = h < 515 && !portrait2;
  const foot2 = h * (small ? 0.745 : portrait2 ? 0.793 : 0.79);
  const size = Math.min(w * 0.419, h * 0.388);
  const heroX = portrait2 ? w * 0.187 : Math.max(w * 0.145, (w - 1.75 * h) * 0.5);
  const x = heroX + size * 0.34, y = foot2 - size * 0.582;
  const length = Math.min(w * (portrait2 ? 0.932 : 0.905) - x, 1.49 * h);
  return { w, h, unit, foot: foot2, size, heroX, x, y, length, portrait: portrait2, radius: Math.min(unit * (portrait2 ? 0.055 : 0.045), length * 0.092) };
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
function snapshot(s) {
  return { done: [...s.done], shots: s.shots, variant: s.variant, high: s.high };
}
function trajectory(g2, s) {
  const t = s.time;
  const delta = s.mounted ? Math.sin(t * 4.3) * g2.radius * 0.49 * (s.gear.rideAmplitude ?? 1) : 0;
  const wind2 = s.wind ? Math.sin(t * 1.77) * 0.055 * (s.gear.windScale ?? 1) : 0;
  const launch2 = s.projectile;
  return { ...g2, delta: launch2 ? launch2.dy * g2.h : delta, wind: launch2 ? launch2.wind : wind2, arc: s.high ? 0.735 : 0.238 };
}
function path(g2, a, u) {
  const base = g2.y + (g2.delta || 0);
  return { x: g2.x + g2.length * u, y: base * (1 - u) + g2.h * ((0.747 - 0.696 * a) * u - (g2.arc ?? 0.238) * u * (1 - u) + (g2.wind || 0) * u * u) };
}
function aimAt(g2, x, y) {
  const u = clamp((x - g2.x) / g2.length, 0.065, 1.26);
  return clamp((path(g2, 0, u).y - y) / (0.696 * u * g2.h));
}
function targets(g2, s) {
  const t = s.time + s.variant * 0.66, r = g2.radius, lamps = [], flowers = [];
  const { form: f, angle: a, kinds: kinds2 } = s;
  let index = 0;
  const lit = s.done;
  const neutral = { ...g2, arc: 0.238, delta: 0, wind: 0 };
  const point = (u, ang = a) => path(neutral, ang, u);
  const put = (p, kind = kinds2[index], scale = 1, open2 = true) => {
    const optional = ["ink", "gold", "flagcord"].includes(kind);
    const id = optional ? kind : index++;
    const size = scale * r * (s.precision && !optional ? 0.84 : 1);
    lamps.push({ ...p, kind, id, r: size, open: open2, optional });
  };
  const triangle = (u, ang, rotate2 = 0, small = false) => {
    const center = point(u, ang);
    const tip = point(u + 0.01, ang), start = Math.atan2(tip.y - center.y, tip.x - center.x);
    const ids = [];
    for (let i = 0; i < 3; i++) {
      const phi = start + 2 * Math.PI * i / 3 + rotate2 + (f === "ink" ? 0 : s.variant * 0.66);
      const d = (small ? 1.61 : s.limited ? 2.08 : 1.94) * r;
      ids.push(index);
      put({ x: center.x + Math.cos(phi) * d, y: center.y + Math.sin(phi) * d }, kinds2[index], small ? 0.8 : 1);
    }
    if (ids.some((id) => !lit.has(id))) flowers.push({ ...center, ids, u });
  };
  const slide = (u, k, amplitude = 1.84) => {
    const p = point(u);
    p.y += k * r * amplitude;
    return p;
  };
  const spread = (lo, hi, i, n) => lo + (hi - lo) * i / (n - 1);
  const speed = 1.64 + s.chapter * 0.065;
  switch (f) {
    case "solo":
      put(point([0.725, 0.565, 0.835, 0.65][s.variant]), kinds2[0], 1.24);
      break;
    case "pair":
      put(point([0.31, 0.41, 0.24, 0.32][s.variant]));
      put(point([0.835, 0.861, 0.715, 0.691][s.variant]));
      break;
    case "moving":
      put(point(0.34));
      put(slide(0.81, Math.sin(t * speed), 2.28));
      break;
    case "switch":
      put(slide(0.35, Math.sin(t * speed), 1.46));
      put(slide(0.8, -Math.sin(t * speed), 1.74));
      break;
    case "lock":
    case "seal":
      for (let i = 0; i < kinds2.length; i++) put(point(spread(0.294, 0.864, i, kinds2.length)), kinds2[i], i === 0 ? 0.88 : 1, i !== 1 || lit.has(0));
      break;
    case "flag":
      for (let i = 0; i < kinds2.length; i++) {
        const u = kinds2.length === 1 ? 0.68 : spread(0.295, 0.842, i, kinds2.length);
        put(point(u), kinds2[i], 1, kinds2[i] !== "flag" || Math.cos((t + (0.48 - u) * FLIGHT) * 1.94) > 0.02);
      }
      break;
    case "cord":
    case "wall": {
      const pair = kinds2.length === 2;
      for (let i = 0; i < kinds2.length; i++) put(point(spread(pair ? 0.46 : 0.285, 0.852, i, kinds2.length), a + (i % 2 ? pair ? 0.25 : 0.18 : 0)), kinds2[i], 0.92);
      const pin = point(0.621, a + 0.29);
      pin.y = Math.min(pin.y, Math.min(...lamps.map((v) => v.y)) - r * 2.08);
      pin.y = Math.max(path(neutral, 1, 0.621).y + 2, pin.y);
      put(pin, "flagcord", 0.75);
      break;
    }
    case "high":
      put(point(0.887), kinds2[0], 1.04);
      put(point(0.475), "ink", 1.27);
      break;
    case "bloom":
      triangle(0.61, a);
      break;
    case "wheel":
      triangle(0.634, a, t * 0.91);
      break;
    case "fan":
    case "ink":
      put(point(0.221));
      triangle(0.722, a);
      if (f === "ink") put(slide(0.397, Math.cos(t * 1.93), 3.23), "ink", 0.94);
      break;
    case "safe":
    case "highFan":
      triangle(0.74, a);
      put(slide(0.326, f === "safe" ? Math.cos(t * 2) : 0, 2.9), "ink", 1.03);
      break;
    case "gold": {
      const anchor2 = point(0.68);
      put(point(0.212));
      put({ x: anchor2.x - 2.09 * r, y: anchor2.y - 2.27 * r });
      put({ x: anchor2.x + 2.09 * r, y: anchor2.y + 2.27 * r });
      put(slide(0.68, Math.sin(t * 1.52), 2.83), "gold", 0.91);
      break;
    }
    case "duet":
      triangle(0.398, 0.213 + s.variant * 0.029, 0, true);
      triangle(0.78, 0.625 - s.variant * 0.022, t * 0.38, true);
      break;
  }
  return { lamps, flowers };
}
function launch(g2, s, aim) {
  if (s.finished || s.projectile || s.limited && s.shots >= s.limit) return false;
  const track = trajectory(g2, s);
  s.shots++;
  s.projectile = { aim, dy: track.delta / g2.h, wind: track.wind, u: 0, hits: [], perfect: false, blocked: false };
  return true;
}
function advance(g2, s, dt, burst = false) {
  const events = [];
  if (s.finished) return events;
  if (!s.projectile) {
    s.time += dt;
    return events;
  }
  const shot = s.projectile, track = trajectory(g2, s), n = Math.max(1, Math.ceil(dt * 120));
  const dynamic = ["flag", "ink", "safe", "wheel", "duet", "switch", "moving"].includes(s.form);
  const initial = targets(g2, s);
  for (let j = 0; j < n; j++) {
    let ignite = function(a, linked = false) {
      if (s.done.has(a.id) || a.kind === "ink") return;
      if (a.kind === "gate" && !s.done.has(0) && ["lock", "seal"].includes(s.form)) return;
      if (!a.open && a.kind === "flag") return;
      if (!a.optional) {
        if (a.kind === "shield" && !linked && !explode) shot.ricochet = a;
        s.done.add(a.id);
        shot.hits.push(a.kind);
        if (!linked) shot.contacts ?? (shot.contacts = /* @__PURE__ */ new Set());
        if (!linked) shot.contacts.add(a.id);
      } else if (a.kind === "gold") {
        s.done.add("gold");
      }
      events.push({ type: "lit", a, hits: shot.hits.length });
      if (a.kind === "gold" || a.kind === "flagcord") {
        shot.trick = a.kind === "gold" ? "借火传灯" : s.index === 1 ? "一箭三响" : "一箭断索";
        shot.perfect = true;
        for (const b of lamps) if (!b.optional && !s.done.has(b.id) && (a.kind === "flagcord" || distance(a, b) <= g2.radius * CHAIN)) {
          events.push({ type: "link", a, b });
          ignite(b, true);
        }
      }
    };
    if (s.form !== "gold") s.time += dt / n;
    let speed = 1;
    for (const center of initial.flowers) {
      const u = center.u, d = distance(path(track, shot.aim, shot.u), center) / g2.radius;
      const v = distance(path(track, shot.aim, u + 0.01), path(track, shot.aim, u - 0.01)) / 0.02 / FLIGHT;
      const focus = clamp(g2.radius / (v * (s.limited ? 0.16 : 0.22)), 0.128, 0.77);
      speed = Math.min(speed, focus + (1 - focus) * clamp((d - 1.22) / 0.7));
    }
    shot.u += dt / n / FLIGHT * speed;
    const arrow = path(track, shot.aim, shot.u);
    const { lamps } = dynamic ? targets(g2, s) : initial;
    const explode = burst && s.burst;
    const blocked = lamps.find((a) => !s.done.has(a.id) && distance(arrow, a) < a.r && (a.kind === "ink" || a.kind === "flag" && !a.open || a.kind === "gate" && !a.open && !s.done.has(0)));
    if (!blocked) {
      if (explode) events.push({ type: "bloom", a: arrow });
      for (const a of lamps) {
        const gap = distance(arrow, a);
        if ((!s.done.has(a.id) || shot.contacts?.has(a.id)) && gap < a.r * 0.32 && a.kind !== "ink") shot.perfect = true;
        if (gap <= (explode ? BLOOM * g2.radius : a.r * (s.gear.radius ?? 1))) ignite(a);
      }
    }
    const won2 = s.kinds.every((_, i) => s.done.has(i));
    if (won2 || blocked || explode || shot.u >= 1.165 || arrow.x > g2.w + 4 || arrow.y < 0) {
      const hits = shot.hits.length;
      s.finished = won2 || s.limited && s.shots >= s.limit;
      s.projectile = null;
      const trick = shot.trick || (hits >= 2 ? explode ? "箭上开花" : s.high ? "越障连穿" : "一箭连穿" : "");
      const perfect = hits > 0 && (hits >= 2 || shot.perfect || lamps.some((a) => shot.contacts?.has(a.id) && Math.abs(path(track, shot.aim, (a.x - g2.x) / g2.length).y - a.y) < a.r * 0.38));
      events.push({ type: "stop", ricochet: shot.ricochet, won: won2, hits, kinds: shot.hits, perfect, blocked: blocked?.kind || "", explode, trick, a: arrow });
      break;
    }
  }
  return events;
}
function forecast(g2, s, aim) {
  const copy = { ...s, done: new Set(s.done) };
  launch(g2, copy, aim);
  const stop2 = advance(g2, copy, 4).at(-1);
  return { on: copy.done, blocked: stop2?.blocked };
}
function bloomReady(g2, s) {
  if (!s.projectile || !s.burst) return false;
  const { lamps, flowers } = targets(g2, s);
  const p = path(trajectory(g2, s), s.projectile.aim, s.projectile.u);
  return flowers.some((f) => f.ids.every((id) => s.done.has(id) || distance(lamps[id], p) <= BLOOM * g2.radius));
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
var belt = (s) => s.mounted ? 188 : 264;
var riderScale = (s) => s.mounted ? 0.79 : 1;
function inWorld(s, x, y, size) {
  const scale = size / 512;
  return { x, y: y + (belt(s) - 512) * scale, k: scale * riderScale(s) };
}
var opened = 194;
var wristRest = 52;
var rest = [113, 35];
var anchor = (angle) => [-13, -86 + Math.max(0, -angle - 0.17) * 45];
function bearing(g2, s, aim) {
  const { x, y, k } = inWorld(s, g2.heroX, g2.foot + g2.delta, g2.size);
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
function flightOrigin(g2, s, angle) {
  const { x, y, k } = inWorld(s, g2.heroX, g2.foot + g2.delta, g2.size);
  const [tx, ty] = along(anchor(angle), angle, opened + 21);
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
function form(s, { time: time2 = 0, aim = -0.105, age = null, after = null, held: held2 = 0.7, cancel: cancel2 = false, reduce = false } = {}) {
  const lead = after != null && !cancel2 && !reduce ? 0.12 * clamp(1 - held2 / 0.6) : 0;
  const early = after != null && after < lead;
  const shooting = after != null && !cancel2 && !early;
  const t = Math.max(0, (after ?? 0) - lead);
  const at = early ? lerp(held2, 0.6, after / lead) : after != null && !cancel2 ? Math.max(0.6, held2) : after != null ? held2 : age ?? 0;
  const drawing = age != null || after != null;
  const idle = reduce ? 0 : Math.sin(time2 * 2.65);
  const recover = after == null ? 0 : cancel2 ? ease(t, 0, 0.32) : ease(t, 0.22, 0.74 - lead);
  const retain = 1 - recover;
  const lift = drawing ? (reduce ? 1 : ease(at, 0.025, 0.32)) * retain : 0;
  const draw3 = drawing ? (reduce ? 1 : ease(at, 0.174, 0.6)) * retain : 0;
  const set2 = drawing ? (reduce ? 0 : Math.sin(Math.PI * ease(at, 0, 0.21))) * retain : 0;
  const snap = shooting && !reduce ? Math.sin(Math.PI * ease(t, 0, 0.155)) : 0;
  const follow = shooting ? ease(t, 0, 0.112) * retain : 0;
  const tug = shooting && !reduce ? Math.sin(Math.PI * ease(t, 0.04, 0.44)) : 0;
  const tension = shooting ? draw3 * (1 - ease(t, 0, 0.058)) : draw3;
  const shiver = shooting && !reduce ? Math.sin((t - 0.058) * 109) * Math.exp(-Math.max(0, t - 0.058) * 17) * ease(t, 0.048, 0.066) * draw3 : 0;
  const flex = clamp(tension - 0.065 * shiver, -0.09, 1);
  const angle = lerp(s.mounted ? 0.42 : 0.71, aim, lift) + set2 * 0.055 + snap * 0.048 + follow * 0.038;
  const opening = lerp(wristRest, opened, tension) - shiver * 13;
  const spine = 0.063 + 0.055 * set2 - 0.143 * draw3 - 0.044 * follow + 0.076 * snap + 9e-3 * idle * (1 - lift);
  const shiftY = 6 * set2 + 3 * snap + (1 - lift) * idle * 1.45;
  const axis = (pt) => shift(rotate(pt, spine), 0, shiftY);
  const heldGrip = along(anchor(aim), aim, opened, 11);
  const half = along([129, -75], aim, 0, 6);
  const grip = tween([rest[0] + idle * 1.8, rest[1] + idle * 1.1 + set2 * 8], tween(half, heldGrip, draw3), lift);
  grip[0] += 8 * snap + 2 * follow;
  grip[1] += 6 * tug;
  const shoulder = axis([35 + draw3 * 6, -72 + draw3 * 2]);
  const wrist = along(grip, lerp(0.96, angle, lift), -16);
  const elbow = solve(shoulder, wrist, 76, 73, 1, 0.49 - 0.22 * draw3);
  elbow[0] += 12 * (1 - lift);
  const bowArm = { shoulder, elbow, wrist, hand: grip, angle, near: false, release: 0 };
  const grab = reduce ? lift : ease(at, 0.025, 0.245) * retain;
  const handRest = [-66 + 2 * idle, 36 + 2 * set2];
  const hook = along(grip, angle, -lerp(wristRest, opened, draw3), -11);
  const hand = shooting ? tween(handRest, shift(anchor(aim), -53 * ease(t, 0, 0.11), -13 * ease(t, 0, 0.12) + 4 * tug), retain) : tween(handRest, hook, grab);
  const pivot = axis([-33 - 10 * draw3, -71]);
  const wristAngle = lerp(1.56, angle * 0.39, grab);
  const drawWrist = along(hand, wristAngle, -17, 2);
  const cocked = [lerp(-9, -112, draw3) - follow * 19, lerp(-22, -80, draw3) - follow * 8];
  const relaxed = solve(pivot, drawWrist, 61, 62, 1, 0.71);
  const rearElbow = shooting ? tween(relaxed, [-112 - 19 * ease(t, 0, 0.12), -80 - 9 * ease(t, 0, 0.12)], retain) : tween(relaxed, cocked, grab);
  if (!shooting) {
    rearElbow[0] -= 13 * Math.sin(grab * Math.PI);
    rearElbow[1] += 12 * Math.sin(draw3 * Math.PI);
  }
  const stringArm = { shoulder: pivot, elbow: rearElbow, wrist: drawWrist, hand, near: true, angle, release: follow };
  const sway = reduce ? 0 : clamp(0.23 * Math.sin(time2 * 3.4) + 0.54 * draw3 + 0.86 * tug - 0.2 * set2, -1, 1);
  return {
    spine,
    shiftY,
    turn: draw3,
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

// v8/regalia.mjs
var tau = 2 * Math.PI;
var sat = (x) => Math.min(1, Math.max(0, x));
var ramp = (t, a, b) => sat((t - a) / (b - a));
var open = (x) => 1 - (1 - sat(x)) ** 3;
var smooth2 = (x) => sat(x) ** 2 * (3 - 2 * sat(x));
var sides = [-1, 1];
var silver = { fire: "#177bff", mid: "#49d7ff", rim: "#a8f6ff", hot: "#f6ffff", dark: "#074281" };
var gold = { fire: "#e92c0b", mid: "#ff8c1a", rim: "#ffda75", hot: "#fffad3", dark: "#89270c" };
var dust = Array.from({ length: 108 }, (_, i) => ({
  a: tau * (i * 0.61803399 % 1),
  u: (0.38 + i * 0.75487767) % 1,
  v: (0.17 + i * 0.56984029) % 1,
  w: (0.49 + i * 0.32819) % 1
}));
function tint(g2, ...colors2) {
  colors2.forEach((s, i) => g2.addColorStop(i / (colors2.length - 1), s));
  return g2;
}
function glow(c, x, y, w, h, color, opacity) {
  if (opacity <= 0 || w <= 0 || h <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  c.globalAlpha *= sat(opacity);
  const g2 = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g2.addColorStop(0, color);
  g2.addColorStop(0.33, color + "85");
  g2.addColorStop(0.68, color + "25");
  g2.addColorStop(1, color + "00");
  c.fillStyle = g2;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}
function arc(c, r, color, width, a = 0, b = tau) {
  c.beginPath();
  c.lineWidth = width;
  c.strokeStyle = color;
  c.arc(0, 0, r, a, b);
  c.stroke();
}
function star(c, x, y, r, color, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(r, r);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, -1);
  for (let i = 0; i < 4; i++) {
    c.quadraticCurveTo(0.065, -0.065, 1, 0);
    c.rotate(tau / 4);
  }
  c.fill();
  c.restore();
}
function lamp(c, p, t, impact, legend) {
  const u = open(t / 0.55), age = t - impact, burst = Math.exp(-Math.abs(age) * 5);
  c.save();
  c.translate(220, 230);
  c.globalCompositeOperation = "lighter";
  glow(c, 0, 0, 235, 220, p.fire, u * (0.56 + burst * 0.4));
  glow(c, 0, 0, 164, 158, p.mid, u * (0.68 + Math.sin(t * 2) * 0.06));
  glow(c, 0, 0, 120, 115, p.hot, u * (0.58 + burst * 0.4));
  c.rotate(0.06 * t + open(age / 0.83) * 0.28);
  const beam = tint(c.createLinearGradient(0, 0, 0, -228), p.hot, p.rim + "da", p.mid + "78", p.mid + "00");
  c.fillStyle = beam;
  for (let i = 0; i < 18; i++) {
    c.rotate(tau / 18);
    const w = i % 5 === 0 ? 31 : i % 2 ? 2 : 11;
    c.globalAlpha = u * (0.107 + 0.02 * Math.cos(i * 17 + t * 1.2) + burst * 0.13) * (legend ? 1.4 : 1);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(-w, -228);
    c.lineTo(w * 0.75, -228);
    c.fill();
  }
  c.restore();
}
function mantle(c, p, t, d) {
  const u = open(d / 0.51), impact = Math.exp(-Math.max(0, d) * 2.4);
  if (!u) return;
  const ice2 = p === silver;
  c.save();
  c.translate(220, 235);
  c.globalCompositeOperation = "lighter";
  for (const dir of sides) {
    c.save();
    c.scale(dir, 1);
    for (let i = 0; i < 10; i++) {
      const q = i / 9, a = 0.77 - q * 1.43;
      const sway = Math.sin(3.5 * t + 2 * i + dir * q);
      c.save();
      c.rotate(a);
      c.translate(124, 0);
      const height = (0.94 + 0.1 * sway + 0.23 * impact) * u * (i % 2 ? 0.66 : 1);
      c.scale(height, height);
      c.globalAlpha = ice2 ? 0.61 : 0.79;
      const g2 = tint(c.createLinearGradient(-15, 0, 76, -25), p.mid + "00", p.mid + "7b", p.rim);
      c.fillStyle = g2;
      if (ice2) {
        c.beginPath();
        c.moveTo(-18, -13);
        c.lineTo(31, -16);
        c.lineTo(76, -22);
        c.lineTo(26, 6);
        c.lineTo(-18, 9);
        c.fill();
        c.beginPath();
        c.moveTo(-2, -6);
        c.lineTo(76, -22);
        c.lineTo(28, -8);
        c.fillStyle = p.rim;
        c.fill();
        c.beginPath();
        c.moveTo(19, 1);
        c.lineTo(47, -7);
        c.lineTo(26, 6);
        c.fillStyle = p.mid;
        c.fill();
      } else {
        const tip = 58 + 9 * sway;
        c.beginPath();
        c.moveTo(-19, -11);
        c.bezierCurveTo(20, -14, 24, -47, tip, -59);
        c.bezierCurveTo(41, -41, 62 + sway * 9, -24, 34, -5);
        c.quadraticCurveTo(49, -8, 57, -26);
        c.quadraticCurveTo(53, 18, -19, 22);
        c.fill();
        c.beginPath();
        c.moveTo(7, 2);
        c.bezierCurveTo(36, -3, 25, -21, 46, -36);
        c.bezierCurveTo(36, -19, 46, -7, 7, 2);
        c.fillStyle = p.rim;
        c.fill();
      }
      c.restore();
    }
    c.restore();
  }
  c.restore();
}
function medallion(c, p, t, d, royal, legend) {
  const rise2 = open(t / 0.6), latch = smooth2(ramp(d, -0.22, 0)) * (1 - open(d / 0.26));
  const size = (0.48 + 0.52 * rise2 - 0.22 * latch + 0.14 * Math.sin(Math.PI * ramp(d, 0, 0.57))) * (legend ? 1.06 : 1);
  c.save();
  c.translate(220, 233);
  c.scale(size, size);
  c.globalAlpha = rise2 * (royal ? 0.87 : 0.95);
  const foil = tint(c.createLinearGradient(-128, -132, 120, 145), p.mid, p.hot, p.rim, p.mid, p.hot, p.rim);
  c.rotate((rise2 - 1) * 0.9 + 0 + 0.46 * open(d / 0.62));
  arc(c, 133, foil, 1.45);
  arc(c, 129, p.rim + "b4", 0.65);
  arc(c, 112, p.rim + "8f", 0.78);
  arc(c, 151, p.rim + "77", 0.6);
  for (let i = 0; i < 32; i++) {
    c.rotate(tau / 32);
    c.beginPath();
    c.moveTo(-12, -130);
    c.quadraticCurveTo(-10, -120, 0, -115);
    c.quadraticCurveTo(10, -120, 12, -130);
    c.fillStyle = i % 2 ? p.mid + "43" : p.dark + "77";
    c.fill();
    c.strokeStyle = foil;
    c.lineWidth = 0.85;
    c.stroke();
    c.beginPath();
    c.moveTo(-6, -129);
    c.lineTo(0, -122);
    c.lineTo(6, -129);
    c.stroke();
    c.fillStyle = p.rim;
    c.fillRect(-0.95, -128, 1.9, 1.9);
  }
  c.rotate(-0.42 * open(d / 0.72));
  for (let i = 0; i < 8; i++) {
    c.rotate(tau / 8);
    arc(c, 141, foil, 1.35, -0.31, 0.31);
    arc(c, 145, p.rim + "c7", 0.85, -0.25, 0.25);
    c.save();
    c.rotate(tau / 16);
    c.translate(0, -141);
    c.beginPath();
    c.moveTo(0, -14);
    c.lineTo(8, 0);
    c.lineTo(0, 9);
    c.lineTo(-8, 0);
    c.closePath();
    c.fillStyle = p.dark;
    c.fill();
    c.strokeStyle = foil;
    c.lineWidth = 1.2;
    c.stroke();
    star(c, 0, 0, 6, p.hot);
    if (!royal) {
      const gleam2 = 0.48 * Math.max(0, Math.cos(i * 2.356 + t * 1.4)) ** 10;
      glow(c, 0, 0, 18, 18, p.rim, gleam2);
      star(c, 0, 0, 2 + gleam2 * 13, p.hot, -t * 0.38);
    }
    c.restore();
  }
  c.restore();
}
function cut(c, p, d, side) {
  if (d < 0 || d > 0.42) return;
  const u = smooth2(d / 0.145), tail = open((d - 0.085) / 0.335);
  c.save();
  c.translate(220, 245);
  c.scale(side, 1);
  c.rotate(-0.57);
  c.globalCompositeOperation = "lighter";
  c.globalAlpha = 1 - smooth2((d - 0.11) / 0.31);
  const x = -307 + 614 * u;
  const path4 = (s, w) => {
    const a = tail + (u - tail) * s;
    return [-307 + a * 614, 32 - 43 * Math.sin(Math.PI * a) + w * Math.sin(Math.PI * s)];
  };
  for (const [color, width] of [[p.mid + "39", 23], [p.rim + "9e", 9], [p.hot, 3.3]]) {
    c.beginPath();
    c.moveTo(...path4(0, 0));
    for (let i = 1; i <= 20; i++) c.lineTo(...path4(i / 20, width));
    for (let i = 19; i >= 0; i--) c.lineTo(...path4(i / 20, -width * 0.15));
    c.fillStyle = color;
    c.fill();
  }
  const y = 32 - 43 * Math.sin(Math.PI * u);
  glow(c, x, y, 90, 26, p.rim, 0.5);
  star(c, x, y, 33, p.hot);
  c.restore();
}
function dais(c, f, p, t, d) {
  const u = open(d / 0.68);
  if (!u) return;
  const attack = Math.exp(-d * 4.5);
  c.save();
  c.translate(220, 395);
  c.globalCompositeOperation = "lighter";
  glow(c, 0, 0, 192, 44, p.mid, 0.53 + attack * 0.45);
  glow(c, 0, 0, 176, 9, p.hot, 0.36 + attack * 0.63);
  c.scale(1, 0.16);
  c.globalAlpha = u * 0.69;
  arc(c, 126 * u, p.rim, 3);
  arc(c, 132 * u, p.mid, 1.8);
  for (let i = 0; i < 12; i++) {
    c.rotate(tau / 12);
    arc(c, 143 * u, p.rim, 2.9, 0, 0.37);
  }
  c.restore();
  for (let i = 0; i < 2; i++) {
    const v = ramp(d, i * 0.17, 0.82 + i * 0.17);
    if (v <= 0 || v >= 1) continue;
    f.save();
    f.translate(220, 395);
    f.scale(1, 0.17);
    f.globalAlpha = (1 - v) ** 1.6;
    f.globalCompositeOperation = "lighter";
    arc(f, 217 * open(v), p.mid + "70", 24, 0, Math.PI);
    arc(f, 217 * open(v), p.hot, 6, 0, Math.PI);
    f.restore();
  }
}
function gleam(c, p, t, x, y) {
  if (t < 0 || t > 0.68) return;
  const k = Math.sin(t * Math.PI / 0.68) ** 2;
  c.save();
  c.globalCompositeOperation = "lighter";
  glow(c, x, y, 20, 20, p.rim, k * 0.75);
  star(c, x, y, 16 * k, p.hot, t * 1.7);
  star(c, x, y, 8 * k, p.rim, t * 1.7 + tau / 8);
  c.restore();
}
function shards(c, p, d, x, y, stamp3) {
  if (d < 0 || d > 1.65) return;
  c.save();
  c.translate(x, y);
  c.globalCompositeOperation = "lighter";
  const flash = Math.exp(-d * 9), r = open(d / 0.52);
  glow(c, 0, 0, 158, stamp3 ? 61 : 112, p.mid, flash * 0.4);
  glow(c, 0, 0, 238, 22, p.hot, flash * 0.36);
  if (d < 0.52) {
    c.save();
    c.globalAlpha = 0.58 * (1 - d / 0.52) ** 2;
    arc(c, 8 + (stamp3 ? 126 : 221) * r, p.rim, 6 - 5 * r);
    arc(c, 8 + (stamp3 ? 115 : 193) * r, p.hot, 1.2);
    star(c, 0, 0, stamp3 ? 36 : 51, p.hot);
    c.restore();
  }
  for (let i = 0; i < (stamp3 ? 34 : 49); i++) {
    const { a, u, v, w } = dust[i], q = (d - 0.1 * w) / (0.65 + v * 0.85);
    if (q < 0 || q >= 1) continue;
    const dist = (stamp3 ? 69 + 151 * u : 88 + 200 * u) * open(q);
    c.save();
    c.translate(Math.cos(a) * dist, Math.sin(a) * dist * 0.82 + 122 * q * q);
    c.rotate(a + q * q * 11 * (w - 0.5));
    c.globalAlpha = (1 - q) ** 1.25;
    c.scale(1 + w * 1.6, 1 + w * 1.6);
    const len = 1.6 + (stamp3 ? 2.7 : 13) * (1 - q) ** 5;
    c.fillStyle = u > 0.7 ? p.hot : v > 0.43 ? p.rim : p.mid;
    c.beginPath();
    c.moveTo(len, 0);
    c.lineTo(-len * 0.51, 1.05);
    c.lineTo(-len, 0);
    c.lineTo(-len * 0.82, -1.05);
    c.fill();
    if (i % 7 === 0) star(c, 0, 0, 5 * (1 - q), p.hot, a + tumble(q));
    c.restore();
  }
  c.restore();
}
var tumble = (x) => 3 * x + 8 * x * x;
function motes(c, p, t, d, royal) {
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < 25; i++) {
    const { a, u, v, w } = dust[i];
    const q = (u + t * (0.118 + 0.16 * v)) % 1;
    const edge = Math.cos(a) > 0 ? 1 : -1;
    let x = 220 + edge * (62 + w * 136 + 19 * Math.cos(q * 5 + a)), y = 411 - q * 314;
    if (!royal && d < 0) {
      const gather = smooth2(ramp(d, -0.74, -0.01));
      x = 220 + (x - 220) * (1 - 0.59 * gather);
      y = 237 + (y - 237) * (1 - 0.54 * gather);
    }
    c.globalAlpha = Math.sin(q * Math.PI) * (0.64 + 0.34 * Math.cos(t * 4 + a)) * open(t / 0.35);
    if (i % 4 === 0) star(c, x, y, 2 + w * 5, p.hot, 0.25 * Math.sin(a + t));
    else {
      c.save();
      c.translate(x, y);
      c.rotate(0.5 * Math.sin(q * 5 + a));
      c.fillStyle = i % 3 ? p.rim : p.mid;
      c.fillRect(-0.8, -1, 1.6, 2.2 + v * 3.5);
      c.restore();
    }
  }
  c.restore();
}
function masks(c, front) {
  const edge = c.createLinearGradient(0, 0, 0, 550);
  for (const [y, s] of [[70, "#000"], [108, "#0000"], [410, "#0000"], [440, "#000"]]) edge.addColorStop(y / 550, s);
  const face2 = tint(c.createRadialGradient(220, 161, 43, 220, 161, 78), "#000", "#000a", "#0000");
  return () => {
    c.save();
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = edge;
    c.fillRect(0, 0, 440, 108);
    c.fillRect(0, 410, 440, 140);
    if (front) {
      c.fillStyle = face2;
      c.fillRect(142, 83, 156, 156);
    }
    c.restore();
  };
}
function regalia({ canvas, front, kind, reduce }) {
  const setup = (surface) => {
    surface.width = 880;
    surface.height = 1100;
    const c2 = surface.getContext("2d");
    c2.scale(2, 2);
    c2.lineJoin = "round";
    c2.lineCap = "round";
    return c2;
  };
  const c = setup(canvas), f = setup(front), crop = masks(c, false), cropFront = masks(f, true);
  const p = kind === "silver" ? silver : gold;
  const hit = 0.88;
  let previous = -1;
  return (time2) => {
    const t = reduce ? 2.72 : Math.max(0, Math.min(12, time2));
    if (t === previous) return;
    previous = t;
    const d = t - hit;
    c.clearRect(0, 0, 440, 550);
    f.clearRect(0, 0, 440, 550);
    lamp(c, p, t, hit, false);
    mantle(c, p, t, d);
    medallion(c, p, t, d, false, false);
    gleam(f, p, t - 0.06, 282, 202);
    cut(f, p, d + 0.086, 1);
    cut(f, p, d - 0.032, -1);
    dais(c, f, p, t, d);
    shards(f, p, d, 220, 248, false);
    motes(f, p, t, d, false);
    gleam(f, p, (t - 1.97) % 4.26, 176, 215);
    gleam(f, p, (t - 3.04) % 4.26, 263, 281);
    crop();
    cropFront();
  };
}

// camp-wardrobe.mjs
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

// loadout-summary.mjs
var PRESETS = [{ id: "steady", name: "稳射", note: "放慢蓄力，留出调整时间。", items: ["steady", "broad", "guard"], arrow: "heavy" }, { id: "swift", name: "追风", note: "更快出箭，也更考验松手时机。", items: ["swift", "wind"], arrow: "light" }, { id: "rider", name: "骑射", note: "收住马步起伏，稳住手腕。", items: ["steady", "wind", "guard", "saddle"], arrow: "heavy" }];
function equipPreset(p, id) {
  const preset = PRESETS.find((x) => x.id === id);
  if (!preset) return false;
  const a = account(p);
  a.equipped = {};
  for (const item of preset.items) {
    const g2 = GOODS.find((g3) => g3.id === item);
    if (a.items[item]) a.equipped[g2.slot] = item;
  }
  p.arrow = unlockArrows(p).includes(preset.arrow) ? preset.arrow : "standard";
  return true;
}
function fittingState(p) {
  return { loadout: loadout(p), tool: activeEquipment(p), arrow: unlockArrows(p).includes(p.arrow) ? p.arrow : "standard" };
}
function applyFitting(b, state2) {
  const arrow = state2.arrow || "standard";
  b.windScale = arrow === "light" ? 1.45 : arrow === "heavy" ? 0.55 : 1;
  b.gain *= arrow === "light" ? 1.2 : arrow === "heavy" ? 0.85 : 1;
  return applyLoadout(applyEquipment(b, state2), state2);
}
function loadoutSummary(p) {
  const b = applyFitting({ gain: 100, radius: 100, rideAmplitude: 100, mounted: true }, fittingState(p));
  const signed = (n) => (n > 0 ? "+" : "") + Math.round(n) + "%";
  return [`蓄力速度 ${signed(b.gain - 100)}`, `命中范围 ${signed(b.radius - 100)}`, `受风偏移 ${signed(b.windScale * 100 - 100)}`, `骑射起伏 ${signed(b.rideAmplitude - 100)}`];
}

// v8/gear.mjs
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
var rates = {
  steady: ["蓄力放慢", 6, 9, 12],
  swift: ["蓄力加快", 6, 9, 12],
  wind: ["受风减轻", 10, 15, 20],
  broad: ["命中范围增大", 3, 5, 7],
  guard: ["蓄力放慢", 3, 4, 5],
  saddle: ["骑射起伏减轻", 8, 12, 16]
};
function effectText(id, lv = 1) {
  if (!catalog.has(id)) return "";
  const n = rank(lv) || 1;
  if (rates[id]) return rates[id][0] + " " + rates[id][n] + "%";
  switch (id) {
    case "scale":
      return "反弹格挡延长 " + windowBonus[n].toFixed(2) + " 秒";
    case "cloud":
      return "骑射起伏减轻 " + cloudRide[n] + "% · 受风减轻 " + cloudWind[n] + "%";
    case "mail":
      return "每关抵挡反弹 " + n + " 点";
    case "plate":
      return "每关抵挡爆炸 " + n + " 点";
    case "helm":
      return "每关生命增加 " + n + " 点";
    case "plume":
      return "爆炸格挡延长 " + windowBonus[n].toFixed(2) + " 秒";
  }
}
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
  const out3 = {};
  if (competitive) return out3;
  const a = p.armory;
  for (const g2 of GOODS2) {
    const level2 = rank(a?.items?.[g2.id]);
    if (level2 && a.equipped?.[g2.slot] === g2.id) out3[g2.id] = level2;
  }
  return out3;
}
function cloudEffect(b, n) {
  if (n) {
    if (b.mounted) b.rideAmplitude *= 1 - cloudRide[n] / 100;
    b.windScale *= 1 - cloudWind[n] / 100;
  }
  return b;
}
function applyLoadout2(b, s) {
  if (s.competitive || s.trialSeed) return b;
  applyLoadout(b, s);
  return cloudEffect(b, rank(s.loadout?.cloud));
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
function presetItems(p, id) {
  const preset = PRESETS2.find((f) => f.id === id);
  if (!preset) return [];
  const own = (item) => rank(p.armory?.items?.[item]);
  return preset.items.map((item) => {
    if (own(item)) return item;
    const slot = catalog.get(item).slot;
    if (!PRESETS.includes(preset) && ["guard", "armor", "helmet"].includes(slot)) {
      return GOODS2.find((g2) => g2.slot === slot && own(g2.id))?.id;
    }
  }).filter(Boolean);
}
function equipPreset2(p, id) {
  const preset = PRESETS2.find((f) => f.id === id);
  if (!preset) return false;
  if (PRESETS.includes(preset)) return equipPreset(p, id);
  const selected = presetItems(p, id);
  if (!selected.length && !unlockArrows(p).includes(preset.arrow)) return false;
  const a = account(p);
  a.equipped = Object.fromEntries(selected.map((item) => [catalog.get(item).slot, item]));
  p.arrow = unlockArrows(p).includes(preset.arrow) ? preset.arrow : "standard";
  return true;
}
function loadoutSummary2(p) {
  const copy = { ...p, armory: { ...p.armory } };
  const lines = loadoutSummary(copy);
  const n = loadout2(p).cloud;
  if (!n) return lines;
  const b = applyFitting({ gain: 100, radius: 100, rideAmplitude: 100, mounted: true }, fittingState(copy));
  cloudEffect(b, n);
  const signed = (n2) => (n2 > 0 ? "+" : "") + Math.round(n2) + "%";
  lines[2] = "受风偏移 " + signed(b.windScale * 100 - 100);
  lines[3] = "骑射起伏 " + signed(b.rideAmplitude - 100);
  return lines;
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
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 362;
  slot.append(canvas);
  if (!sheet) {
    sheet = new Image();
    sheet.src = window.kaigongPortable?.images["assets/armory.webp"] || "assets/armory.webp";
  }
  const show = () => canvas.getContext("2d").drawImage(sheet, item % 4 * 362, [0, 362, 716][Math.floor(item / 4)], 362, 362, 0, 0, 362, 362);
  if (sheet.naturalWidth) show();
  else sheet.addEventListener("load", show, { once: true });
  return slot;
}

// v8/finds.mjs
var marks = [
  ["连珠玉", "一箭命中三个目标"],
  ["天际羽", "精准命中，目标在画面最右两成"],
  ["回锋印", "在反击最后四分之一时间内格挡"]
];
var completeShelf = (p) => TRINKETS.every((t) => p.loot?.[t.id] > 0);
function discover2(p, shot) {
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
function paintSleeve(c, s) {
  const set2 = officer[s.gear.armor];
  if (set2) c.drawImage(s.regalia, ...set2.shoulder, -25, -29, 112, 58);
  else c.drawImage(s.campaign, ...sleeves[s.character][s.tier], -25, -30, 113, 60);
}
function paintCuff(c, s) {
  const id = s.gear.guard;
  if (id === "guard" || id === "scale") {
    const set2 = id === "guard" ? officer.mail : officer.plate;
    c.drawImage(s.regalia, ...set2.bracer, -20, -24, 100, 48);
  } else c.drawImage(s.campaign, ...leather, -20, -23, 101, 46);
}
function paintSkirt(c, s, sway) {
  const set2 = officer[s.gear.armor];
  if (!set2) return;
  const swing = Math.max(-1, Math.min(1, sway));
  for (const d of s.mounted ? [-1] : [-1, 1]) {
    c.save();
    c.translate(d * 24, 2);
    c.rotate(s.mounted ? 0.973 - 0.08 * swing : -d * (d < 0 ? 0.588 : 0.483) + swing * 0.125);
    c.scale(d < 0 ? -1 : 1, s.mounted ? 0.73 : 1);
    c.drawImage(s.regalia, ...set2.hip, -30, -10, 60, 122);
    c.restore();
  }
  if (!s.mounted) {
    c.save();
    c.translate(7, 0);
    c.rotate(0.02 + swing * 0.166);
    c.drawImage(s.regalia, ...set2.cloth, -29, -7, 59, 126);
    c.restore();
  }
}
function paintTorso(c, s, turn) {
  const set2 = officer[s.gear.armor];
  c.save();
  c.scale(1 + 0.045 * turn, 1);
  if (set2) c.drawImage(s.regalia, ...set2.chest, -63, -112, 119, 133);
  else c.drawImage(s.campaign, ...coats[s.character][s.tier], -63, -113, 125, 135);
  c.restore();
}
var lip;
function paintCollar(c, s, turn) {
  lip ?? (lip = new Path2D("M-26 -102L-20 -108Q-10 -104 9 -86L22 -98L31 -97L28 -78L3 -71L-24 -86Z"));
  c.save();
  c.clip(lip);
  paintTorso(c, s, turn);
  c.restore();
}

// v8/arms.mjs
function paintSegment(c, s, from, to, thickness, paint5) {
  const x = to[0] - from[0], y = to[1] - from[1];
  c.save();
  c.translate(...from);
  c.rotate(Math.atan2(y, x));
  c.scale(Math.max(0.22, Math.hypot(x, y) / 73), thickness);
  paint5(c, s);
  c.restore();
}
var poses = [
  [840, 24, 248, 232, -19, -19, 39, 37],
  [840, 294, 250, 200, -20, -17, 44, 35],
  [840, 516, 255, 208, -20, -22, 45, 37],
  [840, 725, 294, 258, -20, -28, 52, 46]
];
function paintFingers(c, s, { wrist, hand, near, release: release3 = 0, angle = 0 }) {
  const male2 = s.character === "male", size = male2 ? 1.09 : 1;
  const dx2 = hand[0] - wrist[0], dy = hand[1] - wrist[1];
  const direction = Math.atan2(dy, dx2);
  const t = Math.max(0, Math.min(1, release3));
  const row2 = !near ? 0 : t < 0.32 ? 1 : t < 0.74 ? 2 : 3;
  const [x, y, w, h, u, v, width, height] = poses[row2];
  c.save();
  c.translate(...hand);
  c.rotate(direction);
  const reach = Math.hypot(dx2, dy);
  const cuff = c.createLinearGradient(0, -10 * size, 0, 10 * size);
  for (const [n, col] of [[0, "#382021"], [0.18, "#d8a56a"], [0.32, "#825137"], [0.62, "#573021"], [1, "#28191c"]]) cuff.addColorStop(n, col);
  c.fillStyle = cuff;
  c.beginPath();
  c.ellipse(-reach, 0, 5, 10 * size, 0, 0, 2 * Math.PI);
  c.fill();
  if (!near) c.rotate(angle - direction);
  c.scale(size, size);
  if (near) {
    const extension = row2 === 1 ? t : row2 === 2 ? t - 0.55 : t - 1;
    c.translate(-17, 0);
    c.rotate(-0.12 * t);
    c.scale(1 + 0.32 * extension, 1 + 0.22 * extension);
    c.translate(17, 0);
  }
  c.drawImage(s.archery, x + (male2 ? 362 : 0), y, w, h, u, v, width, height);
  c.restore();
}
function paintArm(c, s, pose) {
  const { shoulder, elbow, wrist, near } = pose;
  const width = (s.character === "male" ? 1.09 : 1) * (near ? 1 : 0.95);
  paintSegment(c, s, shoulder, elbow, near ? -width : width, paintSleeve);
  paintSegment(c, s, elbow, wrist, width, paintCuff);
  if (near) paintFingers(c, s, pose);
}

// v8/torso.mjs
var ink = "#22171e";
var ochre = ["#5d321f", "#aa6429", "#eeb459", "#fff4b4", "#ba752d", "#ffe4a1"];
var silver2 = ["#1b374d", "#477493", "#aed4e0", "#f3ffff", "#6b9cb8", "#ebfaff"];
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
  const trim = fire ? ochre : water ? silver2 : [brass, f ? ochre : brass, f ? ochre : brass, brass, grey][t];
  const fabric = fire ? red : water ? indigo : [azure, f ? red : umber, f ? ivory : indigo, amber, indigo][t];
  return { f, t, water, suit, trim, fabric };
}
var curves = /* @__PURE__ */ new Map();
function path2(c, d, paint5, line2, width = 1) {
  let p = curves.get(d);
  if (!p) {
    p = new Path2D(d);
    curves.set(d, p);
  }
  if (paint5) {
    c.fillStyle = paint5;
    c.fill(p);
  }
  if (line2) {
    c.lineWidth = width;
    c.strokeStyle = line2;
    c.stroke(p);
  }
  return p;
}
function ramp2(c, x, y, xx, yy, stops) {
  const v = c.createLinearGradient(x, y, xx, yy);
  stops.forEach((a, i) => v.addColorStop(i / (stops.length - 1), a));
  return v;
}
var flecks;
function pigment(c) {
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
    flecks = c.createPattern(patch, "repeat");
  }
  return flecks;
}
function paintCape(c, s, sway = 0) {
  const a = style(s), { fabric: p, f, t, suit, water } = a;
  if (!suit && t === 0 && f) return;
  const [black, dark2, base, light5, warm, shine] = p;
  const u = Math.max(-1, Math.min(1, sway));
  const aft = 18 * u, up = 37 * u;
  if (!flecks && typeof document !== "undefined") pigment(c);
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  c.translate(-8, -85);
  c.scale(s.mounted ? 0.98 : f ? 0.94 : 0.96, s.mounted ? 0.54 : !suit && t === 0 ? 0.57 : 0.96);
  c.translate(8, 85);
  const top = [-26, -87];
  const A = [-74, -3, -176 - aft, 3 - up, -180 - 0.57 * aft, 92 - up];
  const B = [-174 - aft, 75 - up, -117 - aft, 125 - up, -47, 106];
  const P = [-76, -8, -202 + aft * 0.38, 55 - up, -145 - 0.65 * aft, 146 - up * 0.77];
  const Q = [-115 - aft, 94 - up, -87 - aft, 165 - up, -39, 127];
  const tails = [-65, 19, -153 - aft, 114 - up, -86 - aft, 177 - up * 0.62];
  const fold = (start, lines, fill3, stroke, w = 1) => {
    c.beginPath();
    c.moveTo(...start);
    for (const points of lines) {
      if (points.length === 2) c.lineTo(...points);
      else c.bezierCurveTo(...points);
    }
    if (fill3) {
      c.closePath();
      c.fillStyle = fill3;
      c.fill();
      if (flecks && typeof fill3 !== "string") {
        c.fillStyle = flecks;
        c.fill();
      }
    }
    if (stroke) {
      c.lineWidth = w;
      c.strokeStyle = stroke;
      c.stroke();
    }
  };
  fold(top, [tails, [-58, 141, -38, 154, -10, 103], [9, 52, -11, -37, ...top]], ramp2(c, -132, 71, -45, 134, [light5, base, warm, black, dark2]), ink, 2);
  fold([-86 - aft, 177 - up * 0.62], [[-100 - aft, 126 - up, -68, 114, -34, 81], [-71, 104, -77, 144, -86 - aft, 177 - up * 0.62]], light5 + "4f");
  fold(top, [P, Q, [-16, 71, 9, -22, ...top]], ramp2(c, -147, 54, -72, 107, [black, dark2, warm, base, dark2]), ink, 2.5);
  fold(top, [A, B, [-12, 74, 6, -58, ...top]], ramp2(c, -123, -37, -79, 90, [black, base, light5, warm, dark2, black]), ink, 2.3);
  c.save();
  c.clip();
  fold([-35, -70], [[-69, -1, -173 - aft, 11 - up, -178 - 0.57 * aft, 85 - up], [-148 - aft, 30 - up, -73, -1, -35, -70]], shine + "83");
  fold([-180 - 0.57 * aft, 92 - up], [[-123 - aft, 21 - up, -77, 80, -25, -65], [-55, 28, -95, 19, -137 - aft, 32 - up]], black + "6d");
  fold([-33, -47], [[-58, 1, -91 - aft, 15 - up, -129 - aft, 45 - up], [-94 - aft, 21 - up, -77, 38, -33, -47]], light5 + "8b");
  fold([-137 - aft, 62 - up], [[-96 - aft, 31 - up, -70, 63, -39, -2], [-64, 39, -60, 65, -88, 68 - up]], black + "62");
  fold([-43, -29], [[-82, 12, -112 - aft, 34 - up, -139 - aft, 36 - up]], null, shine + "76", 1.6);
  fold([-107 - aft, 44 - up], [[-75 - aft, 14 - up, -51, 18, -40, -23]], null, shine + "51", 2.8);
  c.restore();
  fold([-145 - 0.65 * aft, 146 - up * 0.77], [[-126 - aft, 64 - up, -80, 105, -36, 8], [-62, 71, -118 - aft, 72 - up, -145 - 0.65 * aft, 146 - up * 0.77]], light5 + "63");
  fold([-130 - 0.65 * aft, 128 - up * 0.77], [[-102 - aft, 89 - up, -62, 137, -31, 43]], null, shine + "5e", 2);
  fold([-170 - 0.57 * aft, 86 - up], [[-149 - aft, 83 - up, -101, 130 - up, -37, 99]], null, black + "92", 3);
  if (suit || t >= 2) {
    const line2 = water ? "#99dce8" : a.trim[2];
    fold([-171 - 0.57 * aft, 82 - up], [[-162 - aft, 17 - up, -73, -3, -39, -64]], null, line2 + "c2", 2.4);
    fold([-167 - 0.57 * aft, 80 - up], [[-154 - aft, 22 - up, -71, -1, -40, -61]], null, shine + "ab", 1);
    fold([-145 - 0.65 * aft, 138 - up * 0.77], [[-124 - aft, 94 - up, -76, 158 - up, -38, 115]], null, line2 + "ac", 2.6);
  }
  c.restore();
}
function paintNeck(c, s) {
  const neck = s.character === "female" ? ["#ae503a", "#f1a371", "#ffce9e", "#ffe3be"] : ["#873e2e", "#c17b55", "#e6ac82", "#ffce9e"];
  path2(c, "M-13 -122L13 -119Q10 -101 18 -92L9 -78L-15 -97Z", ramp2(c, 2, -114, -4, -88, neck), "#4f2822", 1.6);
}
var fletching = [
  [225, 176, 1, "M188 160L196 152L201 153L204 143L210 146L210 141L215 144L215 137L220 139L221 134L226 136Q231 123 240 164L246 163L249 168L229 201L215 204L204 177Z"],
  [247, 207, 1.1, "M218 185L221 180L225 180L227 174L232 177L234 173L239 174L239 170L245 169L246 165L250 166L251 163L256 168L258 165L261 165L266 182L264 186L271 196L245 225L235 228L227 204Z"],
  [240, 185, 0.97, "M200 164L208 161L210 154L215 155L218 149L221 151L223 148L228 147L231 144L236 144L238 140L244 140L247 136L252 140L256 139L262 158L263 165L242 197L225 198Z"],
  [246, 207, 1.06, "M211 184L216 183L216 175L222 178L224 171L230 172L232 166L238 167L238 163L244 166L247 162L252 165L255 162L260 164L264 181L262 185L265 190L230 224L224 214L226 203Z"],
  [223, 185, 1.04, "M192 163L196 162L198 151L203 154L205 149L210 151L214 144L219 146L221 142L227 146L228 141L233 145L235 142L241 159L238 163L242 177L210 200L201 180Z"]
];
function paintQuiver(c, s) {
  if (s.character !== "female") return;
  const [x, y, k, d] = fletching[s.tier];
  c.save();
  c.translate(-52, -72);
  c.scale(k, k);
  c.translate(-x, -y);
  c.clip(path2(c, d));
  c.drawImage(s.sheet, 180, 125, 97, 110, 180, 125, 97, 110);
  c.restore();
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
var gold2 = "#f9c573";
var tau2 = Math.PI * 2;
function metal(c, x, y, X, Y, stops = bronze) {
  const g2 = c.createLinearGradient(x, y, X, Y);
  stops.forEach((color, i) => g2.addColorStop(i / (stops.length - 1), color));
  return g2;
}
function shape(c, d, fill3, stroke, w = 1) {
  const curve = new Path2D(d);
  if (fill3) {
    c.fillStyle = fill3;
    c.fill(curve);
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = w;
    c.stroke(curve);
  }
}
function dot(c, x, y, r, fill3, ry = r) {
  c.fillStyle = fill3;
  c.beginPath();
  c.ellipse(x, y, r, ry, 0, 0, tau2);
  c.fill();
}
function nail(c, x, y, r = 1.8) {
  dot(c, x + 0.4, y + 0.6, r + 0.7, dark);
  dot(c, x, y, r, "#d4863c");
  dot(c, x - 0.22 * r, y - 0.28 * r, r * 0.62, pale);
}
function boss(c, p, x, y, r, aspect = 1) {
  c.save();
  c.translate(x, y);
  c.scale(r / 12, r * aspect / 12);
  dot(c, 0, 1, 13, p.edge);
  dot(c, 0, 0, 12, metal(c, -8, -12, 7, 11));
  dot(c, 0, 0, 9.3, "#743616");
  for (let i = 0; i < 10; i++) {
    c.rotate(tau2 / 10);
    dot(c, 0, 8.8, 1.45, gold2, 2.1);
  }
  dot(c, 0, 0, 7.8, dark);
  dot(c, 0, 0, 7.1, metal(c, 2, 7, 0, -6));
  dot(c, 0, 0, 5.9, metal(c, -4, -6, 3, 7, p.gem));
  dot(c, -2.5, -2.4, 2, "#fffbd4", 1.25);
  dot(c, 2.8, 2.6, 0.84, pale);
  c.restore();
}
function fringe(c, p, x, y, k, angle) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(k, k);
  const cord2 = metal(c, -9, 0, 10, 0, [p.deep, p.body, p.light, p.cloth, p.shade, p.deep]);
  shape(c, "M0 -5 L0 8", null, dark, 3.4);
  shape(c, "M0 -5 L0 8", null, gold2, 1.3);
  shape(c, "M-3 6 Q-8 14 -10 34 Q-7 33 -6 32 L-7 36 Q-2 38 2 37 L4 34 L4 37 L10 34 Q7 14 3 6Z", cord2, p.edge, 1.4);
  for (const n of [-7, -4, -1, 3, 7]) shape(c, "M" + n * 0.3 + " 9 Q" + n * 0.72 + " 22 " + n + " 34", null, n % 2 ? p.light : p.deep, 0.8);
  shape(c, "M-4 9 L-3 4 L0 1 L3 4 L4 9 Q0 12 -4 9Z", metal(c, -4, 5, 4, 6), dark);
  nail(c, 0, 0, 2.7);
  c.restore();
}
var scroll = "M9 34 C13 25 26 32 26 22 C26 16 18 16 18 21 C18 24 23 24 22 21 M10 28 C6 15 20 7 29 15 C39 22 29 35 20 34 Q13 34 13 39 M19 40 C29 41 33 33 43 35 C53 38 47 44 43 40 M33 29 C36 23 48 30 49 21 C49 12 38 12 39 18 C40 21 44 20 44 18 M33 14 Q40 6 49 11";
function crane(c) {
  const g2 = metal(c, 14, 9, 32, 45, ["#fff4bb", "#e9a73d", "#fff0a8", "#cd7f32", "#ffe3a5"]);
  shape(c, "M16 31 Q32 28 33 23 C35 18 30 16 35 12 Q40 8 42 13 L49 16 L41 15 Q38 14 38 18 C42 28 31 36 16 31Z", g2, dark, 1.35);
  shape(c, "M30 29 Q15 25 11 9 Q18 14 24 15 L18 8 Q32 14 33 26 Z", g2, dark, 1);
  shape(c, "M31 28 Q21 23 16 16 M31 26 L24 17 M27 29 Q14 27 11 22", null, "#84461c", 1.15);
  shape(c, "M22 31 Q12 33 10 41 Q17 34 26 33 Q23 38 17 41 Q26 41 32 33", g2);
  shape(c, "M33 31 L40 35 L40 40 M36 29 L44 33 L46 37", null, g2, 1.3);
  dot(c, 39, 12.4, 1, dark);
  dot(c, 36, 10.6, 1.5, "#da4c1f");
  shape(c, "M5 11 Q7 5 13 7 M39 42 C45 42 51 40 51 35 C51 30 46 30 46 32", null, g2, 1.6);
}
function skirt(c, p, a) {
  const [x, y, X, Y, u, v] = a;
  c.save();
  c.transform((X - x) / 58, (Y - y) / 58, (u - x) / 52, (v - y) / 52, x, y);
  const cloth = metal(c, 6, -2, 10, 52, [p.deep, p.shade, p.body, p.shade, p.deep]);
  const hem = metal(c, 0, 8, 52, 35);
  shape(c, "M0 0 Q27 4 57 0 L58 48 Q56 54 4 53 Q-1 52 0 45Z", "#1e0f0e9c", p.edge, 3.4);
  shape(c, "M0 0 Q26 5 57 0 L56 45 Q54 52 4 50 Q0 50 0 45Z", cloth, hem, 2.6);
  shape(c, "M4 3 L4 44 Q6 49 52 44 L53 3", null, p.light, 1.3);
  for (let i = 7; i < 54; i += 6) nail(c, i, 48 - 0.04 * i, 1.12);
  if (p === jade) crane(c);
  else {
    shape(c, scroll, null, p.deep, 3.5);
    c.translate(0, -1.3);
    shape(c, scroll, null, "#f39b57", 1.6);
  }
  nail(c, 5, 6, 2);
  nail(c, 51, 6, 2);
  c.restore();
  fringe(c, p, u + 7, v - 1, 0.68, 0.2);
}
function strap(c, p, x, y, X, Y, h, bend, fancy = false) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(Y - y, X - x));
  const l = Math.hypot(X - x, Y - y);
  const d = "M0 0 Q" + l * 0.5 + " " + bend + " " + l + " 0";
  const leather2 = metal(c, 0, -h * 0.5, 0, h * 0.73, [p.deep, p.body, p.light, p.body, p.shade, p.deep]);
  c.lineCap = "butt";
  shape(c, d, null, p.edge, h + 3.5);
  shape(c, d, null, metal(c, 0, 0, l, 0), h + 1.1);
  shape(c, d, null, leather2, h - 2.8);
  if (fancy) {
    for (let i = 14; i < l - 8; i += 17) {
      const f = i / l;
      nail(c, i, 2 * f * (1 - f) * bend, h * 0.135);
    }
    c.translate(l * 0.52, bend * 0.47);
    c.scale(h / 22, h / 22);
    const curl = "M-23 1 Q-12 -5 -9 0 Q-6 6 0 6 Q7 6 10 1 C15 -7 4 -8 3 -3 C3 0 6 1 7 -2 M-11 -4 Q-5 -7 -2 -3 Q3 4 -3 3 M12 3 Q17 -1 23 0";
    shape(c, curl, null, p.deep, 3);
    c.translate(0, -1);
    shape(c, curl, null, gold2, 1.45);
  }
  c.restore();
}
function frontRoll(c, p, wing, a) {
  const [x, y, u, v, l, b, r, t] = wing;
  const [sx, sy] = a.slice(6, 8);
  strap(c, p, x + 1, y + 5, sx, sy, 10, 2);
  const flap = `M${x - 2} ${y + 5} Q${u} ${v} ${l} ${b} Q${(l + r) * 0.5} ${Math.max(b, t) + 5} ${r} ${t} Q${r + 3} ${v - 6} ${x + 4} ${y + 4}Z`;
  const edge = metal(c, x, y, r, t);
  shape(c, flap, metal(c, l, b - 4, r, t, [p.deep, p.shade, p.body, p.light, p.body, p.deep]), dark, 4.5);
  shape(c, flap, null, edge, 2.2);
  const mid = (l + r) * 0.5;
  c.save();
  c.clip(new Path2D(flap));
  shape(c, "M" + (x + 2) + " " + (y + 7) + " Q" + (u + 2) + " " + v + " " + (l + 4) + " " + (b - 3) + " Q" + mid + " " + (b - 1) + " " + (r - 2) + " " + (t - 3), null, pale, 1);
  const size = Math.min(7, (r - l) * 0.24);
  const cy = (t + b) * 0.5 - 13;
  nail(c, x + 1, y + 10, 2.6);
  boss(c, p, mid + 2, cy, size, 1.15);
  for (let i = 0; i < 3; i++) nail(c, mid + (i - 1) * 6, cy + 10, 1.2);
  c.restore();
}
function collar(c, p, a, longFringe) {
  const [x, y, X, Y] = a.slice(6, 10);
  const h = x > 340 ? 21 : 16;
  strap(c, p, X, Y, X + 12, Y - 18, 9, 1);
  strap(c, p, x, y, X, Y, h, 4, true);
  fringe(c, p, x - 2, y + 9, 0.87, 0.14);
  boss(c, p, x, y, 9, 1.15);
  c.save();
  c.translate(X, Y);
  fringe(c, p, -3, 16, longFringe ? 1.31 : 0.89, 0.22);
  const glint = metal(c, -11, -15, 12, 18);
  shape(c, "M0 -22 Q5 -16 13 -11 Q12 3 15 7 Q4 10 0 21 Q-6 11 -14 8 L-13 -10 Q-6 -13 0 -22Z", glint, dark, 1.7);
  shape(c, "M0 -18 Q17 -6 9 7 L0 15 L-10 7 Q-15 -5 0 -18Z", p.shade, dark, 1.6);
  boss(c, p, 0, -1, 11, 1.19);
  nail(c, 0, -17, 1.4);
  nail(c, 0, 15, 1.66);
  c.restore();
}
function bridle(c, p, a) {
  const [x, y, X, Y, bx, by] = a.slice(10);
  strap(c, p, x, y, bx, by, 6, -2);
  strap(c, p, x, y, X - 2, Y - 6, 7, 1);
  strap(c, p, X - 2, Y - 6, Math.min(X + 26, 507), Y - 16, 6, -4);
  nail(c, X - 3, Y - 8, 3.4);
  nail(c, x + (X - x) * 0.52, y + (Y - y) * 0.47, 2.3);
  c.save();
  c.translate(x, y);
  if (p === jade) {
    shape(c, "M-1 -2 Q-12 -6 -29 4 Q-19 3 -13 6 Q-22 8 -26 15 Q-8 10 -4 5Z", metal(c, -20, -4, -12, 12, [p.light, p.body, p.deep]), dark, 1.6);
    shape(c, "M-5 0 Q-15 0 -23 3 M-6 4 L-19 11", null, gold2, 1);
  }
  fringe(c, p, -5, 6, 0.56, 0.32);
  boss(c, p, 0, 0, 8.5, 1.13);
  c.restore();
}
function draw(c, a, p, gender, tier, pose) {
  c.lineJoin = c.lineCap = "round";
  const [x, y] = a;
  const end = Math.max(112, x - 59);
  const offset = gender === 0 && tier === 4 ? -19 : gender && tier ? -9 : 0;
  strap(c, p, end, y + 28 + offset, x + 5, y + 7, 12, 4, true);
  fringe(c, p, end + 6, y + 29 + offset, 0.77, 0.27);
  boss(c, p, end + 6, y + 25 + offset, 7);
  skirt(c, p, a);
  frontRoll(c, p, wings[gender][tier][pose], a);
  collar(c, p, a, !gender && tier === 3);
  bridle(c, p, a);
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = metal(c, 0, 664, 0, 866, ["#fff3cb10", "#30211b17", "#080f171e", "#2e1c0b4b"]);
  c.fillRect(100, 636, 412, 280);
  c.globalCompositeOperation = "destination-over";
  c.shadowColor = "#210c09ad";
  c.shadowBlur = 7;
  c.shadowOffsetY = 4;
  c.drawImage(c.canvas, 100, 636, 412, 280);
}
function paintTack(c, s, pose) {
  const mount2 = s.gear?.mount;
  if (!s.mounted || mount2 !== "saddle" && mount2 !== "cloud") return;
  const rider = s.character === "female";
  const anchors = (rider ? female : male)[s.tier]?.[pose];
  if (!anchors) return;
  const canvas = document.createElement("canvas");
  canvas.width = 824;
  canvas.height = 560;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(2, 0, 0, 2, -200, -1272);
  draw(ctx, anchors, mount2 === "cloud" ? jade : oxblood, Number(rider), s.tier, pose);
  c.drawImage(canvas, 512 * pose + 100, 636, 412, 280);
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
function mane(c, s) {
  const { tier: t, character, sheet: sheet2 } = s;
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
  m.drawImage(sheet2, x, y, w, h, dx2, dy, dw, dh);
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
  c.drawImage(lock, dx2, dy, dw, dh);
  c.save();
  const head = f ? [[436, 664], [417, 653], [452, 662], [423, 656], [424, 656]][t] : [426, 671];
  c.translate(...head);
  const glint = f ? t === 0 ? "#86614a" : "#ddc1a7" : "#fff4d9";
  const shade = f ? t === 0 ? "#312120" : "#70635e" : "#c4af9d";
  for (let j = 0; j < 5; j++) {
    c.save();
    c.rotate(-0.025 * j);
    c.translate(-j * 10, Math.max(-5, j * (j - 3) * 1.7) + (j % 2 ? 3 : 0));
    c.fillStyle = shade;
    c.globalAlpha = 0.67;
    c.fill(new Path2D("M-2 3Q-18 -17 -43 -4Q-32 -7 -26 -2Q-12 4 -2 3Z"));
    c.fillStyle = glint;
    c.globalAlpha = 0.5;
    c.fill(new Path2D("M-4 0Q-20 -15 -43 -4Q-25 -11 -4 0Z"));
    c.restore();
  }
  c.restore();
  if (f && t !== 0 && t !== 2) {
    c.save();
    const line2 = new Path2D(t === 4 ? "M306 702Q340 746 431 754" : t === 1 ? "M309 707Q343 757 432 755" : "M322 708Q353 755 438 752");
    c.lineCap = "round";
    c.lineWidth = 5;
    c.strokeStyle = "#2b1a17";
    c.stroke(line2);
    c.lineWidth = 2.5;
    c.strokeStyle = t === 4 ? "#59566a" : "#7b4d33";
    c.stroke(line2);
    c.restore();
  }
}
var cache = /* @__PURE__ */ new WeakMap();
function compose(s) {
  const { mounted, character, tier, sheet: sheet2 } = s;
  const [x, y, base, sx] = mounted ? ride[character][tier] : foot[character][tier];
  const [col, edge] = mounted ? ride[character][tier].slice(4) : [2, foot[character][tier][4]];
  const belt2 = mounted ? 188 : 264;
  const layer = document.createElement("canvas");
  layer.width = 1024;
  layer.height = 800;
  const c = layer.getContext("2d");
  c.scale(2, 2);
  c.translate(256, belt2 - 112);
  c.scale(sx, (506 - belt2) / (base - y));
  c.translate(-x, -y);
  c.imageSmoothingQuality = "high";
  c.save();
  c.clip(new Path2D(edge));
  c.drawImage(sheet2, -col * 512, 0, 1536, 1024);
  c.restore();
  if (mounted) {
    mane(c, s);
    c.translate(-col * 512, 0);
    paintTack(c, s, col);
  }
  return layer;
}
function drawRoots(c, s) {
  const token = [s.character, s.tier, s.mounted, s.gear?.mount].join("|");
  let item = cache.get(s);
  if (item?.token !== token) {
    item = { token, layer: compose(s) };
    cache.set(s, item);
  }
  c.drawImage(item.layer, 0, 112, 512, 400);
}

// v8/headgear.mjs
var sizes = { female: [99, 88, 109, 94, 93], male: [100, 100, 100, 112, 107] };
var pitches = { female: [0, 1, 0, 1, 0], male: [0, 0, 0, 2, 1] };
var dx = { female: [13, 16, 13, 12, 12], male: [9, 9, 9, 10, 8] };
var fitted = (s) => s.gear.helmet === "plume" || s.gear.helmet === "helm";
function mount(c, s, eyeX, eyeY) {
  const scale = sizes[s.character][s.tier] / 100;
  c.translate(eyeX + dx[s.character][s.tier], eyeY - 2);
  c.rotate(pitches[s.character][s.tier] * Math.PI / 180);
  c.scale(1.13 * scale, 1.055 * scale);
  c.translate(-175, -128);
  c.scale(212 / 435, 173 / 355);
}
var inner;
function clipHelmet(c, s, eyeX, eyeY) {
  if (!fitted(s)) return;
  const t = c.getTransform();
  mount(c, s, eyeX, eyeY);
  inner ?? (inner = new Path2D("M213 228 Q223 145 295 142 Q355 149 384 195 C410 211 432 236 425 262 Q424 251 417 244 Q424 265 411 278 Q416 273 416 266 Q415 283 408 291 Q409 280 406 279 Q403 297 393 313 L444 453 H230 Z"));
  c.clip(inner);
  c.setTransform(t);
}
function paintHeadgear(c, s, eyeX, eyeY) {
  if (!fitted(s)) return;
  c.save();
  mount(c, s, eyeX, eyeY);
  c.drawImage(s.regalia, 0, s.gear.helmet === "plume" ? 60 : 572, 435, 355, 0, 0, 435, 355);
  c.restore();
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
function hair(c, x, y, sway, t, col) {
  const red2 = col === "plume", blue = col === "helm";
  const fabric = blue ? "#345aa1" : red2 ? "#bc2221" : "#763128";
  const shine = blue ? "#a9d8ff" : red2 ? "#ffae58" : "#efb781";
  const dark2 = blue ? "#131c50" : red2 ? "#471320" : "#36181a";
  c.save();
  c.translate(x, y);
  for (let i = 0; i < 5; i++) {
    const drift = 13 * Math.sin(t * 2.6 + i * 0.61);
    const tip = -107 - 9 * i - 5 * sway;
    const end = 66 + 17 * i + drift - 47 * sway;
    c.beginPath();
    c.moveTo(0, 2);
    c.bezierCurveTo(-65, 8, -47, end - 36, tip, end);
    c.bezierCurveTo(tip + 59, end - 3, -45, 24, 1, 8);
    c.fillStyle = ["#291e22d9", "#4a3330de", "#21191de3", "#2d2023d6", "#3c2b29e4"][i];
    c.fill();
    c.strokeStyle = "#21181dbd";
    c.lineWidth = 1;
    c.stroke();
    for (let j = 0; j < 4; j++) {
      c.beginPath();
      c.moveTo(-4, 7);
      c.bezierCurveTo(-64, 5 + j * 4, -55 - j * 9, end - 35 + j * 6, tip - 6 + j * 4, end - 4 + j * 2.5);
      c.lineWidth = 0.65 + j * 0.13;
      c.strokeStyle = ["#402729a3", "#27151ab6", "#352421bc", "#a96637aa"][j];
      c.stroke();
    }
    c.beginPath();
    c.moveTo(-9, 9);
    c.bezierCurveTo(-47, 16, -67, end - 28, tip + 9, end - 4);
    c.strokeStyle = i === 1 ? "#bc8465a6" : "#906550a0";
    c.lineWidth = i % 2 + 1;
    c.stroke();
  }
  c.restore();
  stream(c, x, y, 146, 80 - 50 * sway, 2.3, 4, t, 10, fabric, dark2, shine);
  stream(c, x, y + 4, 133, 126 - 60 * sway, 0.5, 9, t, 6, fabric, dark2, shine);
}
function stream(c, x, y, span, rise2, a, b, t, w, fg, shadow, glint) {
  c.save();
  c.translate(x, y);
  const at = (i, h) => {
    const u = i / 16, wind2 = u * Math.sin(t * 3.1 - 5 * u + a);
    return [-u * span, Math.sin(u * 2.7) * b + wind2 * 11 + u * rise2 + u * u * 10 * Math.sin(8 * u - t * 3.6) + h * w * (0.55 + u * 0.47)];
  };
  c.beginPath();
  c.moveTo(0, 0);
  for (let i = 0; i <= 16; i++) c.lineTo(...at(i, -0.55));
  c.lineTo(...at(14.5, 0.06));
  for (let i = 16; i >= 0; i--) c.lineTo(...at(i, 0.48));
  const color = c.createLinearGradient(0, 0, -span, 0);
  color.addColorStop(0, shadow);
  color.addColorStop(0.37, fg);
  color.addColorStop(0.66, shadow);
  color.addColorStop(0.94, fg);
  c.closePath();
  c.fillStyle = color;
  c.fill();
  c.strokeStyle = shadow;
  c.lineWidth = 1.1;
  c.stroke();
  c.beginPath();
  for (let i = 0; i <= 16; i++) c.lineTo(...at(i, -0.37));
  c.strokeStyle = glint;
  c.lineWidth = 1.1;
  c.stroke();
  c.restore();
}
function poseHead(c, s, p) {
  const def = heads[s.character][s.tier];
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
  c.translate(...p.head);
  c.rotate(p.spine + p.tilt);
  c.scale(scale, scale);
  c.translate(-nx, -ny);
  return edge;
}
function paintHair(c, s, p, t) {
  const [, , ex, ey, hx, hy] = heads[s.character][s.tier];
  c.save();
  const edge = poseHead(c, s, p);
  if (fitted(s)) clipHelmet(c, s, ex, ey);
  else if (s.character === "female" || s.tier >= 3) hair(c, hx, hy, p.sway, t, s.gear.helmet);
  else stream(c, hx, hy, 146, 63 - p.sway * 37, 0, 14, t, 7, "#5b7597", "#222439", "#d9e8ff");
  c.clip(edge.outline);
  c.clip(edge.behind);
  c.drawImage(s.sheet, 80, 0, 320, 240, 0, 0, 320, 240);
  c.restore();
}
function paintFace(c, s, p) {
  const [, , ex, ey, , , scale] = heads[s.character][s.tier];
  const female2 = s.character === "female";
  c.save();
  const edge = poseHead(c, s, p);
  c.save();
  clipHelmet(c, s, ex, ey);
  c.clip(edge.outline);
  c.clip(edge.front);
  c.drawImage(s.sheet, 80, 0, 320, 240, 0, 0, 320, 240);
  c.save();
  c.translate(ex, ey);
  const unit = 1 / scale;
  c.scale(unit, unit);
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(-11, -2.4);
  c.quadraticCurveTo(-4, -10.4, 6, -3.3);
  c.strokeStyle = "#35141cac";
  c.lineWidth = 1.45;
  c.stroke();
  c.beginPath();
  c.arc(-1.7, -1.8, 1.14, 0, Math.PI * 2);
  c.fillStyle = "#fff9d9";
  c.fill();
  c.beginPath();
  c.arc(1.4, 2.75, 0.75, 0, Math.PI * 2);
  c.fillStyle = "#ffdb8f";
  c.fill();
  if (female2) {
    c.beginPath();
    c.moveTo(-3, -14);
    c.quadraticCurveTo(-1, -4.8, 6, -1.2);
    c.strokeStyle = "#fff1bc42";
    c.lineWidth = 0.8;
    c.stroke();
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(21 + 3 * i, -44 + 3 * i);
      c.quadraticCurveTo(41 + 6 * i, -33 + i, 34 + 5 * i, -11 + i);
      c.strokeStyle = ["#edd295b8", "#c8926eb3", "#ffde9fb5"][i];
      c.lineWidth = 1.15 - i * 0.23;
      c.stroke();
    }
  }
  c.restore();
  c.restore();
  c.translate(-80, 0);
  paintHeadgear(c, s, ex + 80, ey);
  c.restore();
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
function paintStave(c, s, limbs) {
  const parts = staveParts(s.gear.bow, limbs);
  for (const part of parts) {
    c.save();
    c.transform(...part.matrix);
    c.drawImage(s.archery, ...part.src, ...part.dest);
    c.restore();
  }
  const x = parts[0].src[0] - parts[0].dest[0];
  c.drawImage(s.archery, x - 28, 431, 56, 162, -11.2, -32.4, 22.4, 64.8);
}

// v8/figure.mjs
var gilded = /* @__PURE__ */ new WeakMap();
function goldAtlas(sheet2) {
  if (!gilded.has(sheet2)) {
    const canvas = document.createElement("canvas");
    canvas.width = sheet2.width;
    canvas.height = sheet2.height;
    const c = canvas.getContext("2d");
    c.drawImage(sheet2, 0, 0);
    const im = c.getImageData(0, 0, canvas.width, canvas.height), d = im.data;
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
    c.putImageData(im, 0, 0);
    gilded.set(sheet2, canvas);
  }
  return gilded.get(sheet2);
}
function wardrobe(p) {
  const valid3 = loadout2(p), look = {};
  for (const g2 of GOODS2) if (valid3[g2.id]) look[g2.slot] = g2.id;
  if (p.v8?.sun && completeShelf(p)) look.sun = true;
  return look;
}
function sheetFor(s) {
  const key2 = ["recruit", "general", "silver", "ranger", "winter"][s.tier];
  const version = s.character === "male" || s.tier >= 3 ? 5 : s.tier === 1 ? 2 : 1;
  return "art/" + key2 + "-" + s.character + "-v" + version + ".webp";
}
async function dress(s, imageFor2) {
  const [sheet2, campaign, regalia2, archery] = await Promise.all([
    imageFor2(sheetFor(s)),
    imageFor2("assets/armour-campaign-v1.webp"),
    imageFor2("assets/armour-regalia-v1.webp"),
    imageFor2("assets/bow-hands-v1.webp")
  ]);
  Object.assign(s, { sheet: sheet2, campaign, regalia: regalia2, archery });
  return s;
}
function paintString(c, p) {
  const { grip, angle, opening, limbs } = p;
  c.save();
  c.translate(...grip);
  c.rotate(angle);
  c.beginPath();
  c.moveTo(...limbs[0].slice(-2));
  c.lineTo(-opening, -11);
  c.lineTo(...limbs[1].slice(-2));
  c.strokeStyle = "#331e19ce";
  c.lineWidth = 2.5;
  c.stroke();
  c.strokeStyle = "#efcda3";
  c.lineWidth = 1.12;
  c.stroke();
  c.restore();
}
function paintBow(c, s, p) {
  const { grip, angle, opening, limbs, shaft } = p;
  c.save();
  c.translate(...grip);
  c.rotate(angle);
  paintStave(c, s, limbs);
  c.restore();
  paintFingers(c, s, p.bowArm);
  if (shaft <= 0) return;
  c.save();
  c.globalAlpha *= shaft;
  c.translate(...grip);
  c.rotate(angle);
  c.translate(-opening, -11);
  const head = s.gear.arrow === "broad" ? 10 : 6;
  const trim = s.gear.arrow === "wind" ? "#a9edff" : s.gear.arrow === "broad" ? "#ffc156" : "#ffedc1";
  c.fillStyle = "#281b19";
  c.fillRect(0, -2.6, 204, 5.2);
  c.fillStyle = "#c7a273";
  c.fillRect(5, -1.8, 199, 1.9);
  for (const side of [1, -1]) {
    c.save();
    c.scale(1, side);
    c.beginPath();
    c.moveTo(2, 0);
    c.lineTo(9, 7);
    c.lineTo(32, 7);
    c.lineTo(46, 0);
    const vanes = c.createLinearGradient(3, 0, 41, 6);
    vanes.addColorStop(0, "#5a3124");
    vanes.addColorStop(0.46, side === 1 ? "#a33c2a" : trim);
    vanes.addColorStop(1, side === 1 ? "#511c18" : "#88533a");
    c.fillStyle = vanes;
    c.fill();
    c.strokeStyle = "#341711";
    c.lineWidth = 1.1;
    c.stroke();
    c.beginPath();
    for (let x = 13; x <= 33; x += 4) {
      c.moveTo(x, 1);
      c.lineTo(x - 6, 6);
    }
    c.strokeStyle = "#fff2cf80";
    c.lineWidth = 0.9;
    c.stroke();
    c.beginPath();
    c.moveTo(195, 0);
    c.lineTo(191, head);
    c.lineTo(215, 0);
    c.fillStyle = side === 1 ? "#685257" : trim;
    c.fill();
    c.strokeStyle = "#301925";
    c.stroke();
    c.restore();
  }
  c.restore();
}
function drawFigure(c, s, p, x, y, height, time2 = 0) {
  if (s.gear?.sun && s.regalia) s = { ...s, regalia: goldAtlas(s.regalia), gear: { ...s.gear, armor: "plate", guard: "scale", helmet: "plume" } };
  const { x: bx, y: by, k } = inWorld(s, x, y, height);
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  c.save();
  c.translate(bx, by);
  c.scale(k, k);
  paintCape(c, s, p.sway);
  c.restore();
  c.save();
  c.translate(x - height / 2, y - height);
  c.scale(height / 512, height / 512);
  drawRoots(c, s);
  c.restore();
  c.translate(bx, by);
  c.scale(k, k);
  paintSkirt(c, s, p.sway);
  paintHair(c, s, p, time2);
  c.save();
  c.translate(0, p.shiftY);
  c.rotate(p.spine);
  paintQuiver(c, s);
  c.restore();
  paintArm(c, s, p.bowArm);
  c.save();
  c.translate(0, p.shiftY);
  c.rotate(p.spine);
  paintTorso(c, s, p.turn);
  c.restore();
  paintString(c, p);
  c.save();
  c.translate(0, p.shiftY);
  c.rotate(p.spine);
  paintNeck(c, s);
  c.restore();
  paintFace(c, s, p);
  c.save();
  c.translate(0, p.shiftY);
  c.rotate(p.spine);
  paintCollar(c, s, p.turn);
  c.restore();
  paintBow(c, s, p);
  paintArm(c, s, p.stringArm);
  c.restore();
}

// v8/frontier.mjs
var clamp2 = (x) => Math.min(1, Math.max(0, x));
var sweep2 = (t) => clamp2(t) ** 2 * (3 - 2 * clamp2(t));
function ground(c) {
  const g2 = c.createLinearGradient(0, 400, 0, 514);
  g2.addColorStop(0, "#05121800");
  g2.addColorStop(0.68, "#05121858");
  g2.addColorStop(1, "#05121800");
  c.fillStyle = g2;
  c.fillRect(0, 400, 440, 114);
}
function wind(c, t, seed, spine, span, width, tint2) {
  c.save();
  const n = 50;
  function at(i, edge) {
    const u = i / n, x = span * u;
    const move2 = 8 * u - 3.8 * t + seed;
    return [x, spine + u * (Math.sin(move2) * 8 + Math.sin(move2 * 1.7) * 2.1) + width * edge * (1 - u ** 2) * (0.84 + 0.23 * Math.cos(move2)) - 0.26 * x];
  }
  c.beginPath();
  for (let i = 0; i <= n; i++) c.lineTo(...at(i, -0.4));
  for (let i = n; i >= 0; i--) c.lineTo(...at(i, 0.6));
  c.fillStyle = tint2;
  c.fill();
  c.restore();
}
function pennon(c, t) {
  c.save();
  c.translate(447, 415);
  c.rotate(0.09);
  c.scale(-1, 1);
  wind(c, t, 2, 0, 92, 23, "#340d0c");
  wind(c, t, 2, 1, 102, 16, "#892015");
  wind(c, t, 1, 0, 138, 7, "#b92916");
  wind(c, t, 0.6, 8, 106, 2, "#e85122");
  c.restore();
}
function flock(c, t) {
  c.save();
  c.fillStyle = "#14212a";
  for (let i = 0; i < 7; i++) {
    const x = 331 - i * 15 - t * 10, y = 205 - i * 4 + Math.abs(i - 3) * 9 - 1.4 * t + Math.sin(t + i) * 2;
    c.save();
    c.translate(x, y);
    c.scale(0.72 + i % 3 * 0.24, 0.7);
    c.rotate(-0.14);
    const tip = 1.8 * Math.sin(3 * t + i) - 1.1;
    c.beginPath();
    c.moveTo(-6, tip);
    c.quadraticCurveTo(-2.8, tip - 1.1, 0, 1);
    c.quadraticCurveTo(3, tip - 1.2, 7, tip - 0.45);
    c.quadraticCurveTo(3.7, tip + 0.24, 0, 2.8);
    c.quadraticCurveTo(-2.5, tip + 0.13, -6, tip);
    c.fill();
    c.restore();
  }
  c.restore();
}
function debris(c, t, legend) {
  c.save();
  for (let i = 0; i < (legend ? 29 : 18); i++) {
    const u = (t * (0.14 + 0.017 * (i % 4)) + i * 0.618034) % 1;
    const x = 490 - u * 560, y = 448 - i * 113 % 295 + Math.sin(u * 5 + i) * 14 - u * 98;
    if (x > 106 && x < 332 && y < 352) continue;
    c.save();
    c.globalAlpha = 0.82 * sweep2(u * 8) * sweep2((1 - u) * 8);
    c.translate(x, y);
    c.rotate(Math.sin(t * 2 + i) * 0.58 + 0.36);
    const k = (i % 5 === 1 ? 1.3 : 0.75) * (1 + 0.45 * Math.sin(t * 2 + i));
    c.scale(k, k);
    c.fillStyle = i % 4 ? "#9e2713" : "#e4bc72";
    c.beginPath();
    c.moveTo(-6, -1);
    c.lineTo(7, 0);
    c.lineTo(0, 1.2);
    c.fill();
    c.restore();
  }
  c.restore();
}
function ink2(c, t) {
  const p = sweep2(t / 0.81);
  if (p >= 1) return;
  c.save();
  c.translate(-240 + p * 870, 280);
  c.rotate(0.34);
  c.fillStyle = "#091820";
  c.fillRect(15, -500, 850, 1e3);
  for (let i = 0; i < 209; i++) {
    const k = i * 137.50776 % 147;
    const x = 36 - k, y = i * 4 - 418;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(66, y - 12);
    c.lineTo(79, y + 12);
    c.lineTo(x + k * 0.45, y + 1.6);
    c.fill();
    c.fillRect(x - 43, y, k * 0.53, 1.6);
    if (i % 6 === 0) c.fillRect(x - 26, y + 1.7, 3.5, 1.9);
  }
  c.restore();
}
function frontier({ canvas, front, kind, reduce }) {
  const [back, over] = [canvas, front].map((el4) => {
    el4.width = 880;
    el4.height = 1100;
    const c = el4.getContext("2d");
    c.scale(2, 2);
    return c;
  });
  return (time2) => {
    const t = reduce ? 3 : time2;
    back.clearRect(0, 0, 440, 550);
    over.clearRect(0, 0, 440, 550);
    flock(back, t);
    ground(over);
    pennon(over, t);
    debris(over, t, kind === "legend");
    ink2(over, t);
  };
}

// v8/pageant.mjs
var labels2 = { plate: "镇岳", mail: "玄鳞", own: "我的配装" };
var make2 = (tag2, cls, text = "") => {
  const n = document.createElement(tag2);
  n.className = "parade-" + cls;
  n.textContent = text;
  if (tag2 === "button") n.type = "button";
  return n;
};
var block = (cls, t) => make2("div", cls, t);
var button = (cls, t, fn) => {
  const n = make2("button", cls, t);
  n.onclick = fn;
  return n;
};
var nameOf = (id) => GOODS2.find((g2) => g2.id === id)?.name;
var clamp3 = (n) => Math.min(1, Math.max(0, n));
var out = (n) => 1 - (1 - clamp3(n)) ** 3;
var pick = (n, values) => values.includes(n);
function fittingLook(kit, p) {
  const look = { ...samples[kit.suit] || wardrobe(p) };
  if (!kit.showHelm) delete look.helmet;
  return look;
}
function createPageant({ read, imageFor: imageFor2, chime, playKit: playKit2 }) {
  const modal = make2("dialog", "show");
  modal.setAttribute("aria-label", "披甲与受封");
  document.body.append(modal);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0, revision = 0, finish2, source;
  function close() {
    if (!modal.open) return;
    const after = finish2;
    finish2 = null;
    revision++;
    cancelAnimationFrame(raf);
    modal.close();
    modal.replaceChildren();
    source?.focus?.({ preventScroll: true });
    source = null;
    after?.();
  }
  modal.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });
  modal.addEventListener("keydown", (e) => e.stopPropagation());
  function open2(event, done) {
    if (modal.open) return;
    source = document.activeElement;
    finish2 = done;
    const book = read(), p = book.profile, owned2 = wardrobe(p);
    const royal = event.mode === "honor", fitting2 = event.mode === "fit";
    const chapter = event.chapter ?? 0;
    const good = GOODS2.find((x) => x.id === event.id);
    const actual = good && owned2[good.slot] === good.id;
    let suit = event.suit || "plate";
    let mounted = event.mounted ?? good?.slot === "mount";
    let gender = p.character === "male" ? "male" : "female";
    let showHelm = event.showHelm !== false;
    if (fitting2 && suit !== "own") gender = "female";
    const preview = fitting2 || event.preview;
    modal.dataset.mode = event.mode;
    modal.showModal();
    function render() {
      const token = ++revision;
      cancelAnimationFrame(raf);
      const sample = fitting2 ? samples[suit] : null;
      const gear = { ...sample || owned2 };
      if (good) gear[good.slot] = good.id;
      if (!showHelm) delete gear.helmet;
      const tier = sample ? 1 : outfitTier(p, royal ? (chapter + 1) * 5 : book.index);
      const s = { character: gender, tier, mounted, gear };
      const kind = royal ? chapter >= 10 ? "legend" : "promotion" : pick(good?.id || gear.armor || gear.bow, ["mail", "helm", "guard", "cloud", "steady", "wind"]) ? "silver" : "gold";
      modal.dataset.kind = kind;
      modal.dataset.stance = mounted ? "mounted" : "foot";
      const panel = block("panel"), stage = block("stage");
      const img = make2("img", "sky");
      const file = "assets/" + (royal ? "frontier-sun" : "reveal") + ".webp";
      img.src = window.kaigongPortable?.images[file] || file;
      img.alt = "";
      const canvas = make2("canvas", "fx"), front = make2("canvas", "front"), hero = make2("canvas", "hero");
      hero.width = 880;
      hero.height = 1100;
      const surface = hero.getContext("2d");
      surface.scale(2, 2);
      surface.imageSmoothingQuality = "high";
      const loot = block("offer");
      if (good) loot.append(gearIcon(good.id, 244));
      const label = royal ? chapter ? "奉旨晋封" : "奉旨授衔" : fitting2 ? suit === "own" ? "我的配装" : "全套试穿" : event.mode === "preset" ? "整装出阵" : event.mode === "upgrade" ? "淬炼有成" : event.mode === "buy" ? "新获珍品" : preview ? "军需试装" : "披挂上阵";
      const top = block("call", label);
      const status2 = block("status", preview ? "预览 · 不存档" : event.repeat ? "重温" : "");
      const exit = button("close", "关闭", close);
      stage.append(img, canvas);
      if (good) stage.append(loot);
      stage.append(hero, front, top);
      const copy = block("copy");
      let title, description, eyebrow;
      if (royal) {
        const [rank3, grade] = HONORS[chapter];
        eyebrow = "第" + chinese[chapter] + "回 · " + chapters[chapter][0];
        title = rank3;
        description = grade + "　·　" + (chapter ? "由" + HONORS[chapter - 1][0] + "晋升" : "初受封赏");
      } else if (good) {
        const lv = p.armory?.items?.[good.id] || 1;
        eyebrow = chinese[lv - 1] + "阶　·　" + (preview ? "试穿预览" : actual ? "已装备" : "未装备");
        title = good.name;
        description = effectText(good.id, lv);
      } else {
        eyebrow = [mounted ? "骑射" : "步射", suitLabel(gear)].filter(Boolean).join("　");
        title = event.name || (suit === "own" ? "我的配装" : nameOf(gear.armor));
        description = [gear.bow, gear.guard, gear.helmet, mounted ? gear.mount : null].map(nameOf).filter(Boolean).join(" · ") || "轻装上阵";
      }
      const head = make2("h2", "title", title);
      const desc = block("description", description);
      if (royal) {
        head.replaceChildren(...Array.from(title, (char, i) => {
          const glyph = make2("span", "glyph", char);
          glyph.style.setProperty("--delay", 610 + i * 125 + "ms");
          return glyph;
        }), make2("span", "seal", "敕授"));
      }
      copy.append(block("eyebrow", eyebrow), head, desc);
      if (fitting2) {
        const toggles = block("choices");
        for (const [id, text] of Object.entries(labels2)) {
          const chosen = button("style", text, () => {
            suit = id;
            showHelm = true;
            gender = id === "own" && p.character === "male" ? "male" : "female";
            render();
          });
          chosen.setAttribute("aria-pressed", String(suit === id));
          toggles.append(chosen);
        }
        if ((sample || owned2).helmet) toggles.append(button("style", showHelm ? "摘盔" : "戴盔", () => {
          showHelm = !showHelm;
          render();
        }));
        copy.append(toggles);
      }
      const actions = block("actions");
      const restart = button("again", "重播", () => begin());
      const main = button("next", royal && !preview && !event.repeat ? "查看战报" : fitting2 ? "上场试射" : preview || event.repeat ? "返回" : "完成", () => {
        close();
        if (fitting2) playKit2({ suit, showHelm, mounted });
      });
      let save;
      if (royal) {
        save = button("save", "保存图片", () => {
          try {
            let ink5 = function(text, x, y, size, color) {
              c.font = size + "px KG,serif";
              c.fillStyle = color;
              c.fillText(text, x, y);
            };
            const sheet2 = document.createElement("canvas");
            sheet2.width = 1080;
            sheet2.height = 1620;
            const c = sheet2.getContext("2d");
            c.scale(1.08, 1.08);
            c.drawImage(img, 0, 0, 1e3, 1500);
            for (const layer of [canvas, hero, front]) c.drawImage(layer, 0, 0, 1e3, 1250);
            const shade = c.createLinearGradient(0, 920, 0, 1430);
            shade.addColorStop(0, "#07141800");
            shade.addColorStop(0.43, "#071418cd");
            shade.addColorStop(1, "#071418");
            c.fillStyle = shade;
            c.fillRect(0, 920, 1e3, 580);
            c.textAlign = "center";
            c.textBaseline = "middle";
            c.fillStyle = "#842b21";
            for (const y of [85, 525]) c.fillRect(850, y, 2, 87);
            Array.from(label).forEach((v, i) => ink5(v, 850, 228 + i * 79, 65, "#162429"));
            for (const x of [135, 735]) c.fillRect(x, 1110, 130, 1);
            ink5(eyebrow, 500, 1110, 44, "#e4b982");
            ink5(title, 461, 1247, 143, "#ffe8bb");
            c.save();
            c.translate(796, 1242);
            c.rotate(-0.087);
            c.fillStyle = "#a12a1a";
            c.fillRect(-33, -58, 66, 116);
            c.strokeStyle = "#f2c895";
            c.lineWidth = 2;
            c.strokeRect(-28, -53, 56, 106);
            ink5("敕", 0, -23, 43, "#ffdaae");
            ink5("授", 0, 23, 43, "#ffdaae");
            c.restore();
            ink5(description, 500, 1378, 43, "#eadabe");
            const a = document.createElement("a");
            a.download = "开弓·" + label + "·" + title + ".png";
            a.href = sheet2.toDataURL("image/png");
            a.click();
            save.textContent = "再次保存";
          } catch {
            save.textContent = "重试保存";
          }
        });
        save.disabled = true;
        actions.append(restart, save);
      } else {
        const swap = button("swap", mounted ? "看步射" : "看骑射", () => {
          mounted = !mounted;
          render();
        });
        actions.append(restart, swap, button("shoot", "拉弓", () => manual()));
      }
      actions.append(main);
      copy.append(actions);
      panel.append(stage, copy, status2, exit);
      const swapPanel = () => {
        modal.replaceChildren(panel);
        modal.scrollTop = 0;
      };
      const replacing = !!modal.firstChild;
      if (!replacing) swapPanel();
      const fx = (royal ? frontier : regalia)({ canvas, front, kind, reduce: reduced.matches });
      let loaded = false, previous = -1, start = 0, manualAt = null, manualPose = 0, phase = 0;
      let manualHeld = 0.65;
      function pose(i, t, elapsed) {
        const glint = !royal && !reduced.matches && t > 1.01 && t < 1.64;
        const revealInk = royal && !reduced.matches && t < 1.26;
        if (!loaded || reduced.matches && i === previous) return;
        surface.clearRect(0, 0, 440, 550);
        const y = (royal ? 425 : 394) + 4;
        const shadow = surface.createRadialGradient(0, 0, 3, 0, 0, 111);
        shadow.addColorStop(0, "#130d0cce");
        shadow.addColorStop(1, "#130d0c00");
        surface.save();
        surface.translate(220, royal ? 425 : 393);
        surface.scale(1, 0.12);
        surface.fillStyle = shadow;
        surface.fillRect(-115, -115, 230, 230);
        surface.restore();
        const clock = reduced.matches ? 0 : t;
        const p2 = form(s, {
          time: clock,
          age: i === 1 ? elapsed : null,
          after: i === 2 ? elapsed : null,
          held: manualAt === null ? 0.86 : manualHeld,
          reduce: reduced.matches,
          aim: -0.105
        });
        drawFigure(surface, s, p2, royal ? 209 : 220, y, royal ? 346 : mounted ? 320 : 321, clock);
        if (revealInk) {
          const x = -85 + 660 * clamp3((t - 0.4) / 0.86);
          const coat = surface.createLinearGradient(x - 56, 252, x + 45, 274);
          coat.addColorStop(0, "#07121700");
          coat.addColorStop(0.56, "#2717124a");
          coat.addColorStop(1, "#071217fa");
          surface.save();
          surface.globalCompositeOperation = "source-atop";
          surface.fillStyle = coat;
          surface.fillRect(0, 0, 440, 550);
          surface.restore();
        }
        if (glint) {
          const x = -20 + 500 * (t - 1.01) / 0.63;
          const stripe = surface.createLinearGradient(x - 80, 180, x + 46, 236);
          stripe.addColorStop(0, "#fff8df00");
          stripe.addColorStop(0.47, "#fff9d527");
          stripe.addColorStop(0.6, kind === "silver" ? "#c9fbff9b" : "#fff2bc9b");
          stripe.addColorStop(0.73, "#ffda911e");
          stripe.addColorStop(1, "#ffda9100");
          surface.save();
          surface.globalCompositeOperation = "source-atop";
          surface.fillStyle = stripe;
          surface.fillRect(0, 0, 440, 400);
          surface.restore();
        }
        const shot = actions.querySelector(".parade-shoot");
        if (shot && i !== previous) shot.textContent = i === 1 ? "松弦" : "拉弓";
        if (i !== previous) hero.dataset.pose = i;
        previous = i;
      }
      function animate(now) {
        if (token !== revision || !modal.open) return;
        const elapsed = Math.max(0, (now - start) / 1e3);
        const t = reduced.matches ? 3.5 : good ? elapsed - 0.56 * clamp3((elapsed - 0.38) / 0.83) : elapsed;
        const impact = royal ? 0.66 : 0.88;
        const a = t - impact;
        const enter2 = royal || replacing ? 1 : good ? out((a + 0.14) / 0.4) : out(t / 0.57);
        if (phase === 0 && t >= impact) {
          phase = 1;
          if (!reduced.matches) chime(royal ? "herald" : "crash");
        }
        if (royal && phase === 1 && t >= 1.45) {
          phase = 2;
          if (!reduced.matches) chime("stamp");
        }
        if (!royal && !reduced.matches && manualAt === null) {
          if (phase === 1 && t >= 1.67) {
            phase = 2;
            if (t < 2.53) chime("draw");
          }
          if (phase === 2 && t >= 2.53) {
            phase = 3;
            if (t < 3.08) chime("shot");
          }
        }
        fx(t);
        const v = out(t / 0.4);
        loot.style.opacity = String(v * clamp3(-a / 0.17));
        loot.style.transform = "translate(-50%,-50%) scale(" + v * (1 + Math.max(0, a + 0.27) * 0.63) + ") rotate(" + -12 * (1 - v) + "deg)";
        hero.style.opacity = String(enter2);
        hero.style.transform = royal || replacing ? "none" : "translateY(" + -7 * (1 - enter2) + "%) scale(" + (0.76 + 0.24 * enter2 + 0.045 * Math.sin(clamp3(a / 0.47) * Math.PI)) + ")";
        let i = 0;
        if (manualAt !== null) {
          i = manualPose;
          if (i === 2 && now - manualAt > 740) i = manualPose = 0;
        } else if (!royal && t >= 1.67 && t < 3.27) i = t < 2.53 ? 1 : 2;
        const stageAge = manualAt === null ? t - (i === 1 ? 1.67 : 2.53) : (now - manualAt) / 1e3;
        pose(i, t, stageAge);
        if (save) save.disabled = t < 1.7;
        if (!reduced.matches && (t < 12 || i === 1 && stageAge < 0.8) || i === 2) raf = requestAnimationFrame(animate);
      }
      function manual() {
        if (!loaded) return;
        cancelAnimationFrame(raf);
        const next = performance.now();
        if (previous === 1) {
          const elapsed = (next - start) / 1e3;
          manualHeld = manualAt === null ? elapsed - (good ? 0.56 : 0) - 1.67 : (next - manualAt) / 1e3;
        }
        manualAt = next;
        start = Math.min(start, manualAt - (good ? 2060 : 1500));
        manualPose = previous === 1 ? 2 : 1;
        chime(manualPose === 1 ? "draw" : "shot");
        animate(manualAt);
      }
      function begin() {
        if (!loaded || token !== revision) return;
        cancelAnimationFrame(raf);
        start = performance.now();
        manualAt = null;
        phase = 0;
        panel.classList.remove("on");
        void panel.offsetWidth;
        panel.classList.add("on");
        if (!reduced.matches) chime(royal ? kind === "legend" ? "coronation" : "honor" : kind === "silver" ? "steel" : "forge");
        animate(start);
      }
      Promise.all([dress(s, imageFor2), img.decode(), document.fonts.ready]).then(() => {
        if (token !== revision) return;
        if (replacing) swapPanel();
        loaded = true;
        begin();
      }).catch(() => {
        if (token === revision) {
          swapPanel();
          desc.textContent = "画面载入失败，可关闭后重试。";
        }
      });
    }
    render();
  }
  return { open: open2, get busy() {
    return modal.open;
  } };
}

// v8/prizes.mjs
var TRAIL_NAMES = Object.freeze(["灶火流萤", "鸣弦破风", "朱灯照夜", "踏雪飞星", "竹叶听风", "赤羽凌霄", "星河归雁"]);
var SET_PAY = 180;
var groups2 = sets({});
var valid = (id) => Number.isInteger(id) && id >= 0 && id < groups2.length;
var owns = (p, item) => Number.isSafeInteger(p?.loot?.[item.id]) && p.loot[item.id] > 0;
var key = (id) => "set-" + id;
var isRecord = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
var isComplete = (p, id) => valid(id) && groups2[id].items.every((item) => owns(p, item));
var isClaimed = (p, id) => valid(id) && p?.armory?.receipts?.[key(id)] === true;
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
  const balance = a?.balance ?? 0, earned2 = a?.earned ?? 0;
  if (![balance, earned2].every((n) => Number.isSafeInteger(n) && n >= 0 && Number.isSafeInteger(n + SET_PAY))) return false;
  const wallet = account(p);
  wallet.receipts[key(id)] = true;
  wallet.balance = balance + SET_PAY;
  wallet.earned = earned2 + SET_PAY;
  wallet.ledger.unshift({ id: key(id), label: "集齐赏赐 · " + groups2[id].name, amount: SET_PAY, at: Date.now() });
  wallet.ledger.length = Math.min(60, wallet.ledger.length);
  return equipTrail(p, id);
}
function lootSnapshot(p) {
  const prior = { ...p, loot: { ...p?.loot } };
  migrateQuestTools(prior);
  return new Set(Object.keys(prior.loot).filter((id) => Number.isSafeInteger(prior.loot[id]) && prior.loot[id] > 0));
}
function prizeEvents(before, p) {
  if (!(before instanceof Set)) return [];
  const rare = [], completed = [];
  for (const group of groups2) {
    let changed = false;
    for (const item of group.items) {
      if (before.has(item.id) || !owns(p, item)) continue;
      changed = true;
      if (item.rarity === "稀有" || item.rarity === "珍藏") rare.push({ type: "rare", id: item.id });
    }
    if (changed && isComplete(p, group.id) && !isClaimed(p, group.id)) completed.push({ type: "set", id: group.id });
  }
  return rare.concat(completed);
}

// v8/trails.mjs
var palettes = [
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
var clamp4 = (x) => Math.max(0, Math.min(1, x));
var shimmer = (i, t) => 0.5 + 0.5 * Math.sin(i * 15.27 + t * 6);
function ink3(c, color, w) {
  c.lineWidth = w;
  c.strokeStyle = color;
  c.stroke();
}
function fill(c, color) {
  c.fillStyle = color;
  c.fill();
}
function oval(c, x, y, rx, ry, color) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  fill(c, color);
}
function aura(c, x, y, r, color) {
  const grad2 = c.createRadialGradient(x, y, 0, x, y, r);
  grad2.addColorStop(0, color + "ec");
  grad2.addColorStop(0.38, color + "66");
  grad2.addColorStop(1, color + "00");
  c.fillStyle = grad2;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function twinkle(c, x, y, r, col) {
  c.beginPath();
  for (let j = 0; j < 8; j++) {
    const a = j * Math.PI / 4, w = j % 2 ? r * 0.23 : r;
    c.lineTo(x + w * Math.cos(a), y + w * Math.sin(a) * 1.37);
  }
  c.closePath();
  fill(c, col);
}
function ornament(c, id, angle, t, i, colors2) {
  const [shade, hot, light5] = colors2;
  const phase = t + i * 2.79;
  switch (id) {
    case 0: {
      c.rotate(angle + Math.sin(phase * 3) * 0.6);
      aura(c, 0, 0, 15, hot);
      for (const sign of [-1, 1]) {
        c.save();
        c.rotate(sign * (0.83 + 0.36 * Math.cos(phase * 15)));
        oval(c, -3.7, 0, 4.2, 1.6, "#fffbcaa8");
        ink3(c, "#ffe785", 0.5);
        c.restore();
      }
      oval(c, 1, 0, 2.1, 1.6, shade);
      oval(c, -2.5, 0, 3, 2.5, "#fff42c");
      oval(c, -2.5, 0, 1.9, 1.9, "#fffef0");
      break;
    }
    case 1: {
      c.rotate(angle);
      c.scale(1, i % 2 ? 1 : -1);
      for (const side of [0, 1]) {
        c.beginPath();
        c.moveTo(15, 0);
        c.quadraticCurveTo(8, -10, -18, -2);
        c.quadraticCurveTo(3, -6, 15, 0);
        fill(c, side ? hot : light5);
        ink3(c, shade, 0.65);
        c.translate(-6, 4);
        c.scale(0.68, 0.6);
      }
      break;
    }
    case 2: {
      c.rotate(Math.sin(phase * 4) * 0.26 + 0.22);
      aura(c, 0, 0, 13, hot);
      c.fillStyle = "#ffc341";
      c.fillRect(-0.7, 4, 1.4, 7);
      c.fillStyle = shade;
      c.fillRect(-3.4, 9, 1.6, 4);
      oval(c, 0, 0, 6.5, 6.9, "#e43019");
      ink3(c, shade, 1);
      oval(c, 0, 0, 4, 6.4, hot);
      ink3(c, "#ffb14c", 0.7);
      oval(c, 0, 0, 1.65, 5.7, light5);
      for (const y of [-7, 5]) {
        c.fillStyle = shade;
        c.fillRect(-3.3, y - 0.4, 6.6, 2.8);
        c.fillStyle = "#ffd05e";
        c.fillRect(-3, y, 6, 1.7);
      }
      break;
    }
    case 3: {
      c.rotate(phase * 1.7);
      c.beginPath();
      for (let n = 0; n < 6; n++) {
        c.moveTo(0, 0);
        c.lineTo(0, -9);
        c.moveTo(-2.7, -6.7);
        c.lineTo(0, -4.1);
        c.lineTo(2.7, -6.7);
        c.rotate(TAU / 6);
      }
      ink3(c, "#347fc8", 2.6);
      ink3(c, light5, 1.3);
      twinkle(c, 0, 0, 3, "#fff");
      break;
    }
    case 4: {
      c.rotate(angle + Math.sin(phase * 3) * 0.86);
      c.beginPath();
      c.moveTo(-11, 4);
      c.bezierCurveTo(-4, 1, -2, -11, 12, -4);
      c.quadraticCurveTo(7, 3, -11, 4);
      fill(c, "#199c61");
      ink3(c, shade, 0.9);
      c.beginPath();
      c.moveTo(-11, 4);
      c.quadraticCurveTo(1, -4, 12, -4);
      c.quadraticCurveTo(8, 2, -11, 4);
      fill(c, hot);
      c.beginPath();
      c.moveTo(-8, 2.7);
      c.quadraticCurveTo(0, -2, 13, -4);
      ink3(c, light5, 0.9);
      break;
    }
    case 5: {
      c.rotate(angle + 0.57 * Math.cos(phase * 3));
      aura(c, 0, 0, 12, "#ff503c");
      c.beginPath();
      c.moveTo(-15, -5);
      c.quadraticCurveTo(-2, -10, 9, 2);
      c.lineTo(5, 2);
      c.quadraticCurveTo(-2, 7, -15, -5);
      fill(c, hot);
      ink3(c, shade, 0.9);
      c.beginPath();
      c.moveTo(-14, -5);
      c.quadraticCurveTo(0, -1, 11, 2);
      ink3(c, light5, 1.5);
      for (let x = -6; x < 6; x += 4) {
        c.beginPath();
        c.moveTo(x - 3, -4 + (x + 6) * 0.21);
        c.lineTo(x + 1, x * 0.27 - 0.45);
        c.lineTo(x - 3, 1.1);
        ink3(c, "#ffd96b", 0.7);
      }
      break;
    }
    case 6: {
      c.rotate(Math.max(-0.5, angle * 0.4));
      const lift = 2.6 * Math.sin(phase * 7.1) + 1.8;
      aura(c, 0, 0, 13, hot);
      c.beginPath();
      c.moveTo(-8, -3 - lift);
      c.quadraticCurveTo(-3, -7 - lift, 1, -0.6);
      c.quadraticCurveTo(8, -2, 9, -0.55);
      c.lineTo(1, 1);
      c.quadraticCurveTo(-4, 7 + lift, -10, 5 + lift);
      c.quadraticCurveTo(-3, 4 + lift, -3, 1);
      c.lineTo(-6, 1);
      c.lineTo(-3, -0.4);
      c.quadraticCurveTo(-5, -3 - lift, -8, -3 - lift);
      fill(c, light5);
      ink3(c, shade, 0.82);
      break;
    }
  }
}
function previewArrow(c, point, t, k) {
  const p = point(t), a = point(Math.max(0, t - 0.01));
  c.translate(p.x, p.y);
  c.rotate(Math.atan2(p.y - a.y, p.x - a.x));
  c.scale(k, k);
  c.beginPath();
  c.moveTo(-40, 0);
  c.lineTo(1, 0);
  ink3(c, "#894321", 4);
  ink3(c, "#fff4b5", 2);
  c.beginPath();
  c.moveTo(6, 0);
  c.lineTo(-11, 5);
  c.lineTo(-8, 0);
  c.lineTo(-11, -5);
  c.closePath();
  fill(c, "#fff1ad");
  ink3(c, "#ffa845", 0.9);
  for (const s of [-1, 1]) for (let j = 0; j < 4; j++) {
    c.beginPath();
    c.moveTo(-30 - j * 3, 0);
    c.lineTo(-34 - j * 3, 4 * s);
    ink3(c, "#ffdf81", 1.7);
  }
}
function drawTrail(c, id, point, t, time2 = 0, scale = 1, reduced = false, withArrow = true) {
  if (!Number.isInteger(id) || !palettes[id] || t <= 0 || !Number.isFinite(t) || !(scale > 0)) return;
  const colors2 = palettes[id], [shade, hot, light5] = colors2;
  const span = reduced ? 0.29 : 0.615;
  const first = Math.max(0, t - span), a = point(first), b = point(t);
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  c.setLineDash([]);
  const opacity = c.globalAlpha;
  const ramp3 = (color) => {
    const g2 = c.createLinearGradient(a.x, a.y, b.x, b.y);
    g2.addColorStop(0, color + "00");
    g2.addColorStop(0.4, color + "aa");
    g2.addColorStop(1, color);
    return g2;
  };
  const line2 = [], steps = 24;
  for (let i = 0; i <= steps; i++) {
    const u = first + (t - first) * i / steps;
    line2.push(point(u));
  }
  c.beginPath();
  for (const p of line2) c.lineTo(p.x, p.y);
  c.globalAlpha = opacity * 0.25;
  ink3(c, ramp3(shade), scale * 13);
  c.globalAlpha = opacity * 0.58;
  ink3(c, ramp3(hot), scale * 8);
  c.globalAlpha = opacity;
  ink3(c, ramp3(hot), scale * 4);
  ink3(c, ramp3(light5), scale * 1.8);
  if (!reduced) {
    const accent = ramp3(light5);
    for (const sign of [-1, 1]) {
      c.beginPath();
      for (let i = 0; i <= steps; i++) {
        const p = line2[i], q = line2[Math.max(0, i - 1)], u = i / steps;
        const dx2 = p.x - q.x, dy = p.y - q.y, len = Math.hypot(dx2, dy) || 1;
        const d = scale * sign * (4 + 7 * Math.sin((t - first) * 11 * u + time2 * 4.1)) * Math.sin(u * Math.PI);
        c.lineTo(p.x - dy * d / len, p.y + dx2 * d / len);
      }
      c.globalAlpha = opacity * 0.88;
      ink3(c, accent, scale * 1.14);
    }
    const step2 = id === 2 || id === 6 ? 0.113 : 0.087;
    for (let i = 0; i < 19; i++) {
      const u = 0.018 + i * step2;
      if (u >= t) break;
      const age = (t - u) / span;
      if (age >= 1) continue;
      const emit = u + (t - u) * 0.13;
      const p = point(emit), q = point(emit - 4e-3);
      const angle = Math.atan2(p.y - q.y, p.x - q.x);
      const r = scale * (i % 2 ? -1 : 1) * (7 + age * 20 + 4 * Math.sin(time2 * 3 + i * 11)) * clamp4(age * 7);
      const x = p.x - Math.sin(angle) * r, y = p.y + Math.cos(angle) * r;
      const power = clamp4(age * 5) * clamp4((1 - age) * 2);
      c.globalAlpha = opacity * power;
      const k = scale * (0.65 + 0.32 * power) * (0.79 + 0.23 * shimmer(i, time2 * 0.32));
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      ornament(c, id, angle, time2, i, colors2);
      c.restore();
    }
    for (let i = 0; i < 58; i++) {
      const birth = 0.015 + i * 0.022;
      if (birth >= t) break;
      const elapsed = t - birth, age = elapsed / span;
      if (age > 1) continue;
      const p = point(birth + elapsed * 0.11);
      const r = scale * clamp4(age * 4);
      const x = p.x + r * 10 * Math.cos(i * 53.57 + age * 2);
      const y = p.y + r * (9 + age * 21) * Math.sin(i * 25.86 + age * 3.4);
      c.globalAlpha = opacity * clamp4((1 - age) * 2) * clamp4(age * 10) * (0.44 + 0.56 * shimmer(i, time2));
      if (i % (id === 6 ? 2 : 4) === 0) twinkle(c, x, y, scale * (1.8 + shimmer(i, time2) * 1.3), light5);
      else oval(c, x, y, r * 1.28, r * 1.28, i % 3 ? hot : "#fff7be");
    }
  }
  c.globalAlpha = opacity;
  if (withArrow) previewArrow(c, point, t, scale);
  c.restore();
}

// v8/aureole.mjs
var tau3 = Math.PI * 2;
var fade = (x) => Math.max(0, Math.min(1, x));
var out2 = (t) => 1 - Math.pow(1 - fade(t), 3);
var star2 = new Path2D("M0 -1Q.04 -.04 .76 0Q.04 .04 0 1Q-.04 .04 -.76 0Q-.04 -.04 0 -1");
var cloud = new Path2D("M-35 -5Q-35 1 -25 0H-7C-16 -1 -16 -11 -8 -11C-3 -11 -4 -5 -8 -6M-4 0C-2 -20 20 -14 14 -5C10 1 5 -6 10 -6M4 0H28Q37 0 37 -8");
var corner = new Path2D("M-9 0L0 -11L9 0L0 11ZM-3 0L0 -4L3 0L0 4Z");
var palettes2 = {
  rare: ["#88fff5", "#32d1ff", "#f1fffb"],
  gold: ["#ffdc82", "#ff9134", "#fffbd4"],
  set: ["#ffdfa4", "#ff8847", "#fff9cb"]
};
var sparks = Array.from({ length: 113 }, (_, i) => ({
  a: i * 0.618034 % 1 * tau3,
  b: (i * 0.42448 + 0.17) % 1,
  r: (i * 0.24745 + 0.4) % 1
}));
function gradient(c, r, color) {
  const g2 = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g2.addColorStop(0, color);
  g2.addColorStop(0.4, color + "80");
  g2.addColorStop(1, color + "00");
  return g2;
}
function light(c, r, color, alpha) {
  c.save();
  c.globalAlpha = fade(alpha);
  c.fillStyle = gradient(c, r, color);
  c.fillRect(-r, -r, 2 * r, 2 * r);
  c.restore();
}
function jewel(c, x, y, size, angle) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  c.fill(star2);
  c.restore();
}
function ornament2(c, t, grade, colors2) {
  const [edge, flame2, white] = colors2;
  const isSet = grade === "set", gold5 = grade === "gold";
  const spin = out2((t - 0.03) * 1.32);
  const expand = out2((t - 0.12) * 1.85);
  const r = isSet ? 124 : gold5 ? 123 : 108;
  c.save();
  c.globalCompositeOperation = "lighter";
  light(c, r * 1.8, flame2, 0.3 * expand);
  light(c, r * 0.98, edge, 0.38 * expand + 0.04 * Math.sin(t * 3));
  c.save();
  c.scale(expand, expand);
  c.rotate(0.055 * t);
  const beam = c.createLinearGradient(0, 0, 0, -242);
  beam.addColorStop(0, edge);
  beam.addColorStop(0.42, flame2 + "62");
  beam.addColorStop(1, flame2 + "00");
  c.fillStyle = beam;
  for (let k = 0; k < 34; k++) {
    c.rotate(tau3 / 34);
    const w = (k % 3 === 0 ? 38 : 9) + 10 * Math.cos(k * 4420 + t * 0.6);
    c.globalAlpha = fade((0.095 + 0.045 * Math.sin(k + t * 2)) * (gold5 ? 1.25 : 1));
    c.beginPath();
    c.moveTo(0, -5);
    c.lineTo(w, -242);
    c.lineTo(-w, -242);
    c.closePath();
    c.fill();
  }
  c.restore();
  c.save();
  c.rotate((1 - spin) * 1.61 + 0.078 * t);
  c.scale(0.42 + spin * 0.58, 0.42 + spin * 0.58);
  c.strokeStyle = edge;
  c.fillStyle = white;
  for (const [offset, w, alpha] of [[-10, 0.8, 0.38], [0, 1.4, 0.88], [4, 0.65, 0.72], [20, 0.7, 0.24]]) {
    c.globalAlpha = alpha * expand;
    c.lineWidth = w;
    c.beginPath();
    c.arc(0, 0, r + offset, 0, tau3);
    c.stroke();
  }
  c.globalAlpha = expand * 0.76;
  for (let i = 0; i < 96; i++) {
    c.rotate(tau3 / 96);
    const long = i % 12 === 0;
    if (long) {
      c.save();
      c.translate(0, -r - 6);
      c.lineWidth = 1.2;
      c.stroke(corner);
      jewel(c, 0, 0, 4, 0);
      c.restore();
    } else {
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(0, -r - 7);
      c.lineTo(0, -r - (i % 3 === 0 ? 14 : 9));
      c.stroke();
    }
  }
  c.rotate(-0.16 * t);
  if (!isSet) {
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      c.save();
      c.rotate(0.4);
      c.translate(0, -r - 18);
      c.scale(0.83, 0.83);
      c.lineWidth = 1.2;
      c.stroke(cloud);
      c.restore();
    }
  }
  c.restore();
  for (const p of sparks) {
    const launch2 = 0.38 + p.b * 0.13;
    const age = fade((t - launch2) / 1.47);
    if (age >= 1) continue;
    const dist = t < launch2 ? 19 + (1 - fade(t / launch2)) ** 2 * (108 + p.r * 113) : 15 + out2(age) * (60 + p.r * 237);
    const theta = p.a + (1 - spin) * 1.5 + p.b * 0.3;
    const x = Math.cos(theta) * dist, y = Math.sin(theta) * dist + age * age * 85;
    c.globalAlpha = fade(t * 6) * (1 - age) ** 1.8;
    c.fillStyle = p.b > 0.65 ? white : edge;
    jewel(c, x, y, (1 + p.r * 6) * (1 - age), theta + Math.PI / 2);
  }
  for (const p of sparks.slice(0, 46)) {
    const age = (p.b + t * (0.09 + 0.07 * p.r)) % 1;
    c.globalAlpha = Math.sin(age * Math.PI) * (0.56 + 0.38 * Math.sin(t * 3 + p.a)) * expand;
    c.fillStyle = p.r > 0.5 ? white : edge;
    const x = 180 * Math.sin(p.a + age * 0.33), y = 187 - age * 354;
    if (p.r > 0.67) jewel(c, x, y, 2.4 + p.r * 3.4, 0);
    else {
      c.beginPath();
      c.arc(x, y, 1 + p.r, 0, tau3);
      c.fill();
    }
  }
  c.restore();
}
function timeline({ canvas, front, subject, coins, grade, id, reduce }) {
  const set2 = grade === "set";
  const paint5 = canvas.getContext("2d"), top = front.getContext("2d");
  for (const [surface, ctx] of [[canvas, paint5], [front, top]]) {
    surface.width = 880;
    surface.height = 1100;
    ctx.scale(2, 2);
  }
  const colors2 = palettes2[grade];
  const cy = set2 ? 241 : 229;
  return (t) => {
    if (reduce) t = 2.32;
    paint5.clearRect(0, 0, 440, 550);
    top.clearRect(0, 0, 440, 550);
    paint5.save();
    paint5.translate(220, cy);
    ornament2(paint5, t, grade, colors2);
    paint5.restore();
    const f = out2((t - 0.34) * 1.92);
    if (subject) {
      const spring = 1 + 0.18 * Math.exp(-6 * Math.max(0, t - 0.53)) * Math.sin((t - 0.53) * 13);
      subject.style.opacity = String(f);
      subject.style.transform = "translate(-50%,-50%) translateY(" + ((1 - f) * 38 + Math.sin(t * 2) * 3) + "%) scale(" + (0.24 + f * 0.76) * spring + ") rotate(" + -13 * (1 - f) + "deg)";
    }
    for (const [i, item] of coins.entries()) {
      const q = out2((t - 0.08 - i * 0.074) / 0.68);
      const a = tau3 * i / 8 - Math.PI / 2 - 0.9 * (1 - q);
      const r = 123 * q;
      item.style.opacity = String(q);
      item.style.transform = "translate(-50%,-50%) translate(" + r * Math.cos(a) / 0.56 + "%," + r * Math.sin(a) / 0.56 + "%) scale(" + (0.21 + q * 0.79) + ")";
    }
    top.save();
    top.translate(220, cy);
    const impact = set2 ? 1.12 : 0.48;
    const age = fade((t - impact) / 0.58);
    if (age > 0 && age < 1) {
      top.globalCompositeOperation = "lighter";
      light(top, 95 + 115 * age, colors2[1], 0.64 * (1 - age) ** 3);
      top.globalAlpha = 0.88 * (1 - age) ** 2;
      top.strokeStyle = colors2[2];
      top.lineWidth = 3 - 2 * age;
      top.beginPath();
      top.arc(0, 0, 186 * out2(age), 0, tau3);
      top.stroke();
    }
    if (!set2 && t > 0.68) {
      const u = (t - 0.68) % 3.3;
      if (u < 0.82) {
        top.globalAlpha = Math.sin(u / 0.82 * Math.PI);
        top.fillStyle = colors2[2];
        jewel(top, 54, -43, 21, Math.PI * u * 0.8);
      }
    }
    top.restore();
    if (set2 && t >= 1.03) {
      const z = (t - 1.03) % 2.95;
      const v = reduce ? 0.88 : Math.min(1, z / 1.33);
      const point = (u) => ({ x: 32 + 376 * u, y: cy + 49 - 40 * u - 53 * Math.sin(u * Math.PI * 0.83) });
      top.save();
      top.globalAlpha = reduce ? 1 : Math.min(1, z * 7, fade((2.8 - z) * 3));
      drawTrail(top, id, point, v, t, 1.18, reduce);
      top.restore();
    }
  };
}

// v8/reveal.mjs
var items = new Map(TRINKETS.map((x) => [x.id, x]));
var groups3 = sets({});
var make3 = (tag2, cls, text = "") => {
  const n = document.createElement(tag2);
  n.className = "prize-" + cls;
  n.textContent = text;
  if (tag2 === "button") n.type = "button";
  return n;
};
var block2 = (cls, t) => make3("div", cls, t);
function demonstration(group = 3) {
  const list = groups3[group].items;
  return [{ type: "rare", id: list[6].id }, { type: "rare", id: list[7].id }, { type: "set", id: group }];
}
function createReveal({ icon: icon2, read, update: update2, chime }) {
  const modal = make3("dialog", "show");
  modal.setAttribute("aria-label", "收藏赏鉴");
  document.body.append(modal);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let raf = null, queue = [], pos = 0, options = {}, source = null;
  function dismiss() {
    if (!modal.open) return;
    const finish2 = options.done;
    cancelAnimationFrame(raf);
    modal.close();
    modal.replaceChildren();
    source?.focus?.({ preventScroll: true });
    source = null;
    options = {};
    queue = [];
    finish2?.();
  }
  modal.addEventListener("cancel", (e) => {
    e.preventDefault();
    dismiss();
  });
  modal.addEventListener("keydown", (e) => {
    modal.classList.add("keyboard");
    e.stopPropagation();
  });
  modal.addEventListener("pointerdown", () => modal.classList.remove("keyboard"));
  function open2(events, opts = {}) {
    if (!events?.length || modal.open) return;
    source = document.activeElement;
    options = opts;
    queue = events;
    pos = 0;
    modal.showModal();
    render();
  }
  function render() {
    cancelAnimationFrame(raf);
    modal.replaceChildren();
    const event = queue[pos], set2 = event.type === "set";
    const item = set2 ? null : items.get(event.id);
    const group = set2 ? groups3[event.id] : groups3.find((x) => x.name === item.group);
    const grade = set2 ? "set" : item.rarity === "珍藏" ? "gold" : "rare";
    const preview = !!options.preview, p = read();
    const received = set2 && isClaimed(p, event.id);
    const claimable = set2 && !preview && !received && isComplete(p, event.id);
    const more = pos < queue.length - 1;
    modal.dataset.grade = grade;
    modal.dataset.preview = String(preview);
    modal.dataset.id = String(event.id);
    const panel = block2("panel");
    const stage = block2("stage");
    const sky = make3("img", "backdrop");
    sky.src = window.kaigongPortable?.images["assets/reveal.webp"] || "assets/reveal.webp";
    sky.alt = "";
    const canvas = make3("canvas", "fx"), front = make3("canvas", "front");
    const label = block2("kicker", set2 ? preview ? "集齐预览" : received ? "全套珍藏" : "八件集齐" : item.rarity + (preview ? "预览" : options.repeat ? "赏鉴" : "入藏"));
    const close = make3("button", "close", claimable ? "稍后领" : "关闭");
    close.onclick = dismiss;
    const status2 = block2("status", preview ? "演示 · 不计入存档" : options.repeat ? "收藏回放" : more || queue.length > 1 ? pos + 1 + " / " + queue.length : "");
    const coins = [], subject = set2 ? null : block2("relic");
    stage.append(sky, canvas);
    if (subject) subject.append(icon2(item.id, 188)), stage.append(subject);
    if (set2) {
      for (const it of group.items) {
        const slot = block2("coin");
        slot.append(icon2(it.id, 70));
        stage.append(slot);
        coins.push(slot);
      }
    }
    stage.append(front, label);
    const body2 = block2("copy");
    const secondary = block2("group", set2 ? group.name + "　◆　" + group.title : group.name);
    const title = make3("h2", "title", set2 ? TRAIL_NAMES[group.id] : item.name);
    const line2 = block2("line", set2 ? received ? "已领取 · 专属箭迹已解锁" : "专属箭迹　·　军饷 " + SET_PAY + " 文" : item.story);
    line2.setAttribute("aria-live", "polite");
    const buttons = block2("actions");
    const repeat = make3("button", "repeat", "重播");
    const next = make3("button", "next");
    const go = () => {
      if (more) {
        pos++;
        render();
      } else dismiss();
    };
    const continueText = more ? queue[pos + 1].type === "set" ? preview ? "看集齐奖励" : "查看套礼" : "下一件" : preview || options.repeat ? "返回" : "继续";
    next.textContent = claimable ? "领取并装备" : continueText;
    next.onclick = () => {
      if (!claimable) {
        go();
        return;
      }
      const result = update2((q) => claimPrize(q, event.id));
      if (!result.stored) {
        line2.textContent = result.error || "未能领取，请返回收藏查看";
        return;
      }
      line2.textContent = "军饷 +" + SET_PAY + " 文　·　主线箭迹已装备";
      title.classList.add("claimed");
      next.textContent = more ? "下一套" : "完成";
      next.onclick = go;
      close.textContent = "关闭";
      chime("claim");
    };
    buttons.append(repeat, next);
    body2.append(secondary, title, line2, buttons);
    panel.append(stage, body2, status2, close);
    modal.append(panel);
    const frame2 = timeline({ canvas, front, subject, coins, grade, id: event.id, reduce: reduced.matches });
    function restart() {
      cancelAnimationFrame(raf);
      const start = performance.now();
      panel.classList.remove("playing");
      void panel.offsetWidth;
      panel.classList.add("playing");
      chime(grade);
      function animate(now) {
        if (!modal.open || !stage.isConnected) return;
        const t = Math.max(0, (now - start) / 1e3);
        frame2(t);
        if (!reduced.matches && t < 12) raf = requestAnimationFrame(animate);
      }
      animate(start);
    }
    repeat.onclick = restart;
    next.focus({ preventScroll: true });
    restart();
  }
  return { open: open2, get busy() {
    return modal.open;
  } };
}

// v8/hazards.mjs
var BLOCK_TIME = 1.36;
var number = (n) => Number.isSafeInteger(n) && n > 0 ? Math.min(n, 6) : 0;
function condition(saved) {
  const c = saved?.condition;
  return { wounds: number(c?.wounds), blast: number(c?.blast), bounce: number(c?.bounce) };
}
function reserves(c, d) {
  return { health: Math.max(1, d.health - c.wounds), blast: Math.max(0, d.blast - c.blast), bounce: Math.max(0, d.bounce - c.bounce) };
}
function incoming(s, e, d) {
  if (s.index < 7) return null;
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
function shotWarning(canvas) {
  const c = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return function draw3(g2, alert, t) {
    if (!alert) {
      canvas.hidden = true;
      return;
    }
    canvas.hidden = false;
    const k = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(k * g2.w) || canvas.height !== Math.round(k * g2.h)) {
      canvas.width = Math.round(k * g2.w);
      canvas.height = Math.round(k * g2.h);
    }
    c.setTransform(k, 0, 0, k, 0, 0);
    c.clearRect(0, 0, g2.w, g2.h);
    const { kind, x, y } = alert;
    const blast = kind === "blast", r = g2.radius;
    const sx = x * g2.w, sy = y * g2.h;
    const px = g2.heroX + 0.17 * g2.size, py = g2.y - 0.025 * g2.size;
    const point = (u) => ({ x: sx + (px - sx) * u, y: sy + (py - sy) * u - r * 2.15 * Math.sin(Math.PI * u) });
    const p = point(reduced ? 0 : t);
    const edge = c.createRadialGradient(g2.w / 2, g2.h / 2, g2.unit * 0.27, g2.w / 2, g2.h / 2, Math.max(g2.w, g2.h) * 0.6);
    edge.addColorStop(0, "#400a0511");
    edge.addColorStop(1, "#af1909aa");
    c.fillStyle = edge;
    c.fillRect(0, 0, g2.w, g2.h);
    c.lineWidth = 2;
    c.strokeStyle = "#ffdead";
    c.setLineDash([3, 6]);
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = point(i / 40);
      c.lineTo(a.x, a.y);
    }
    c.stroke();
    c.setLineDash([]);
    if (!reduced) {
      c.beginPath();
      for (let i = 0; i <= 14; i++) {
        const a = point(Math.max(0, t - 0.18 + 0.18 * i / 14));
        c.lineTo(a.x, a.y);
      }
      c.lineWidth = 0.36 * r;
      c.lineCap = "round";
      c.strokeStyle = blast ? "#ff6414aa" : "#ffdaa498";
      c.stroke();
    }
    c.save();
    c.translate(p.x, p.y);
    const halo = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.8);
    halo.addColorStop(0, "#ffffbf");
    halo.addColorStop(0.27, "#ff9d24ef");
    halo.addColorStop(1, "#ff170000");
    c.fillStyle = halo;
    c.fillRect(-r * 2, -r * 2, r * 4, r * 4);
    c.fillStyle = "#fffad1";
    c.strokeStyle = "#8c2710";
    c.lineWidth = 1.4;
    c.beginPath();
    if (blast) {
      for (let i = 0; i < 24; i++) {
        const a = i * Math.PI / 12 + (reduced ? 0 : t * 4), l = r * (i % 2 ? 0.37 : i % 4 ? 1.32 : 0.79);
        c.lineTo(l * Math.cos(a), l * Math.sin(a));
      }
    } else {
      const a = point(t + 0.01);
      if (!reduced) c.rotate(Math.atan2(p.y - a.y, p.x - a.x));
      for (const [x2, y2] of [[-1, 0], [0.13, -0.48], [-0.05, -0.1], [1.36, -0.1], [1.36, 0.1], [-0.05, 0.1], [0.13, 0.48]]) c.lineTo(r * x2, r * y2);
    }
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  };
}

// release/lantern-701/public/lantern-art.mjs
var stamps = /* @__PURE__ */ new Map();
var palettes3 = {
  red: ["#ff6934", "#ffe575", "#ff5b17", "#d6190b", "#760e18", "#ffbc45", "#ffc561", "#ff4f19"],
  gold: ["#ffd245", "#ffffce", "#fff983", "#ffba22", "#ba3a0c", "#fff9a5", "#fffce1", "#f28c1a"],
  ink: ["#68baff", "#295277", "#203953", "#102338", "#050d1a", "#5095bf", "#99ddfb", "#4687ba"],
  king: ["#ff8c24", "#fff49a", "#ff6815", "#ae102a", "#360c25", "#ffca44", "#fff0ad", "#e1410f"]
};
var PI = Math.PI;
var tau4 = PI * 2;
function paint2(c, fill3, edge, w = 1) {
  if (fill3) {
    c.fillStyle = fill3;
    c.fill();
  }
  if (edge) {
    c.lineWidth = w;
    c.strokeStyle = edge;
    c.stroke();
  }
}
function poly(c, path4, fill3, edge, w) {
  c.beginPath();
  c.moveTo(path4[0], path4[1]);
  for (let i = 2; i < path4.length; i += 2) c.lineTo(path4[i], path4[i + 1]);
  if (fill3) c.closePath();
  paint2(c, fill3, edge, w);
}
function oval2(c, x, y, rx, ry, fill3, edge, w) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, tau4);
  paint2(c, fill3, edge, w);
}
function star3(c, x, y, long, short, fill3, points = 4, start = 0) {
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = start + PI * i / points, r = i % 2 ? short : long;
    c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
  }
  c.closePath();
  paint2(c, fill3);
}
function colors(gradient2, list) {
  list.forEach((color, i) => gradient2.addColorStop(i / (list.length - 1), color));
  return gradient2;
}
function brass2(c, wide, blue = false) {
  return colors(c.createLinearGradient(-wide, 0, wide, 0), blue ? ["#162448", "#5798bc", "#bedfe6", "#477a99", "#193250", "#71a8bd", "#183550"] : ["#783312", "#f2a835", "#fff3a1", "#eaa045", "#9a4010", "#ffc860", "#8e380e"]);
}
function silhouette(c) {
  c.beginPath();
  c.moveTo(0, -87);
  c.bezierCurveTo(66, -87, 99, -54, 99, -2);
  c.bezierCurveTo(99, 48, 65, 86, 0, 86);
  c.bezierCurveTo(-66, 86, -99, 48, -99, -2);
  c.bezierCurveTo(-99, -54, -66, -87, 0, -87);
  c.closePath();
}
function paper(c, kind, p, metal3) {
  const blue = kind === "ink", royal = kind === "king", gold5 = kind === "gold";
  const shadow = blue ? "#071525" : "#5a1910";
  silhouette(c);
  paint2(c, shadow, "#180f22", 8);
  const radial = colors(c.createRadialGradient(-9, 18, 4, 0, 3, 108), p.slice(1, 5));
  c.save();
  c.clip();
  paint2(c, radial);
  for (let i = -3; i <= 3; i++) {
    const q = Math.sin(i * 0.395), x = q * 105;
    c.beginPath();
    c.moveTo(q * 32, -89);
    c.bezierCurveTo(x * 1.19, -75, x * 1.19, 75, q * 32, 91);
    paint2(c, null, blue ? "#020e2288" : "#80230b88", royal ? 8 : 4);
    c.save();
    c.translate(-2, 0);
    c.beginPath();
    c.moveTo(q * 32, -89);
    c.bezierCurveTo(x * 1.19, -75, x * 1.19, 75, q * 32, 91);
    paint2(c, null, royal ? metal3 : blue ? "#84c3ed66" : gold5 ? "#fffed99c" : "#ffc0469c", royal ? 4.5 : 2);
    c.restore();
  }
  for (let j = -17; j <= 17; j++) {
    const y = j * 5;
    c.beginPath();
    c.moveTo(-105, y);
    c.quadraticCurveTo(0, y + 7, 105, y);
    paint2(c, null, j % 2 ? "#60151926" : "#ffffe223", 1);
  }
  for (const s of [-1, 1]) {
    c.save();
    c.scale(1, s);
    c.beginPath();
    c.moveTo(-102, 27);
    c.quadraticCurveTo(0, 92, 102, 27);
    c.lineTo(102, 105);
    c.lineTo(-102, 105);
    c.closePath();
    paint2(c, blue ? "#08122075" : royal ? "#500d28a8" : "#83140d38", p[5], royal ? 5 : 2.4);
    c.beginPath();
    c.moveTo(-102, 36);
    c.quadraticCurveTo(0, 103, 102, 36);
    paint2(c, null, metal3, 2.5);
    for (let i = -3; i <= 3; i++) {
      const x = i * 19, y = 72 - x * x * 44e-4;
      poly(c, [x - 5, y, x, y - 6, x + 5, y, x, y + 5], p[6]);
    }
    c.restore();
  }
  const gleam2 = c.createRadialGradient(-62, -39, 0, -62, -39, 54);
  gleam2.addColorStop(0, "#fffcce55");
  gleam2.addColorStop(1, "#ffffeb00");
  c.fillStyle = gleam2;
  c.fillRect(-100, -88, 200, 176);
  c.restore();
  silhouette(c);
  paint2(c, null, p[5], 3.8);
  c.beginPath();
  c.moveTo(-98, 2);
  c.bezierCurveTo(-101, -40, -68, -76, -33, -79);
  paint2(c, null, blue ? "#c7eeff" : "#fff6ae", 5);
  c.beginPath();
  c.moveTo(95, 14);
  c.quadraticCurveTo(89, 54, 55, 69);
  paint2(c, null, p[6], 3);
}
function rim(c, kind, metal3) {
  const blue = kind === "ink", king = kind === "king";
  const dark2 = blue ? "#0e1b33" : "#52201b";
  for (const s of [-1, 1]) {
    c.save();
    c.scale(1, s);
    const w = king ? 53 : 36;
    poly(c, [-w, 82, -w * 0.78, 98, w * 0.78, 98, w, 82], metal3, dark2, 4);
    poly(c, [-w, 80, -w - 6, 84, 0, 89, w + 6, 84, w, 80, 0, 83], metal3, dark2, 2);
    poly(c, [-w * 0.79, 97, 0, 100, w * 0.79, 97], null, palettes3[kind][6], 3);
    c.restore();
  }
  if (!king) {
    oval2(c, 0, -101, 8, 8, null, dark2, 6);
    oval2(c, 0, -101, 8, 8, null, metal3, 3);
  }
}
function pagoda(c, metal3) {
  oval2(c, 0, -128, 7, 8, "#ffdf73", "#633115", 3);
  for (const [y, w, h] of [[-96, 63, 28], [-70, 108, 31]]) {
    c.beginPath();
    c.moveTo(-w, y - 13);
    c.quadraticCurveTo(-w * 0.62, y + 2, -14, y - h);
    c.lineTo(14, y - h);
    c.quadraticCurveTo(w * 0.62, y + 2, w, y - 13);
    c.lineTo(w - 13, y + 7);
    c.quadraticCurveTo(0, y + 20, -w + 13, y + 7);
    c.closePath();
    paint2(c, "#34203b", "#3b131b", 8);
    paint2(c, null, "#e9ab45", 3);
    for (let i = -3; i <= 3; i++) {
      poly(c, [i * 6, y - h + 6, i * w * 0.231, y + 3], null, metal3, i === 0 ? 5 : 3);
    }
    c.beginPath();
    c.moveTo(-w, y - 13);
    c.quadraticCurveTo(-w + 10, y + 4, -w * 0.66, y + 3);
    c.quadraticCurveTo(0, y + 9, w * 0.66, y + 3);
    c.quadraticCurveTo(w - 10, y + 4, w, y - 13);
    paint2(c, null, "#ffdb70", 5);
    for (const s of [-1, 1]) oval2(c, s * w, y - 14, 4, 5, "#fffac3", "#d28515", 2);
  }
  for (const s of [-1, 1]) {
    const x = s * 95;
    poly(c, [x, -64, x, -27], null, "#ffc35a", 3);
    oval2(c, x, -27, 6, 8, "#ffdb63", "#5c230e", 2);
    poly(c, [x, -24, x - 5, -6, x + 5, -6], "#efa333", "#73301c", 1);
  }
}
function face(c, kind, p, metal3) {
  if (kind === "ink") {
    oval2(c, 0, 0, 58, 57, "#08172de6", "#799ab9", 3);
    for (const color of ["#061424", "#ebfbff"]) {
      for (const s of [-1, 1]) {
        poly(c, [-42, -42 * s, 42, 42 * s], null, color, color === "#061424" ? 33 : 21);
      }
    }
    return;
  }
  if (kind === "gold") {
    star3(c, 0, 0, 78, 41, "#a43b0c", 8);
    star3(c, 0, 0, 72, 37, "#ff8220", 8);
    oval2(c, 0, 0, 36, 36, "#c64f09", "#ffe886", 5);
    star3(c, 0, 0, 50, 17, "#fffddd");
    oval2(c, 0, 0, 12, 12, "#ffffff");
    return;
  }
  if (kind === "king") {
    oval2(c, 0, 1, 57, 57, "#6b1127", "#ffc559", 6);
    oval2(c, 0, 1, 49, 49, "#411837", "#b97531", 2);
    poly(c, [-42, -18, -19, -5, 0, -35, 19, -5, 42, -18, 30, 18, -30, 18], metal3, "#fff1a6", 4);
    poly(c, [-27, 29, 27, 29], null, "#ffce5d", 7);
    poly(c, [0, -12, 7, 0, 0, 11, -7, 0], "#ba1029");
    for (const s of [-1, 1]) oval2(c, s * 42, -20, 4, 4, "#fffbc2");
    return;
  }
  oval2(c, 0, 0, 45, 45, "#c5190bcc", "#ffcf56", 4.4);
  for (let j = 0; j < 4; j++) {
    c.save();
    c.rotate(j * PI / 2);
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(24, -16, 15, -32, 0, -37);
    c.bezierCurveTo(-15, -32, -24, -16, 0, 0);
    paint2(c, null, "#ffda63", 5.7);
    c.restore();
  }
  star3(c, 0, 0, 14, 10, "#fff8c7");
  for (const s of [-1, 1]) {
    poly(c, [s * 50, 0, s * 64, -10, s * 79, 0, s * 64, 10], p[5], "#a7380c", 2);
    oval2(c, s * 65, 0, 4, 4, "#fff3b6");
  }
}
function tassel(c, kind) {
  const blue = kind === "ink", p = palettes3[kind];
  const metal3 = brass2(c, 18, blue), dark2 = blue ? "#0f1e35" : "#68201b";
  poly(c, [0, 0, 0, 23], null, dark2, 8);
  poly(c, [0, 0, 0, 23], null, p[6], 4);
  poly(c, [0, 4, 9, 13, 0, 22, -9, 13], metal3, dark2, 2.5);
  c.beginPath();
  c.moveTo(-8, 26);
  c.quadraticCurveTo(-9, 44, -15, 62);
  c.quadraticCurveTo(0, 71, 15, 62);
  c.quadraticCurveTo(9, 44, 8, 26);
  c.closePath();
  paint2(c, kind === "gold" ? "#ffaa20" : blue ? "#1d4567" : "#b31318", dark2, 3);
  for (let j = -2; j <= 2; j++) poly(c, [j * 3, 31, j * 5.7, 63 - Math.abs(j)], null, j < 0 ? p[6] : p[7], 2);
  oval2(c, 0, 26, 10, 6, metal3, dark2, 2);
}
function body(c, kind) {
  const p = palettes3[kind], metal3 = brass2(c, 77, kind === "ink");
  c.lineJoin = c.lineCap = "round";
  const halo = c.createRadialGradient(0, 0, 64, 0, 0, 225);
  halo.addColorStop(0, p[0] + (kind === "ink" ? "67" : "aa"));
  halo.addColorStop(0.36, p[0] + (kind === "gold" ? "70" : "32"));
  halo.addColorStop(1, p[0] + "00");
  oval2(c, 0, 0, 225, 225, halo);
  paper(c, kind, p, metal3);
  rim(c, kind, metal3);
  if (kind === "king") pagoda(c, metal3);
  face(c, kind, p, metal3);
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
    const c = canvas.getContext("2d");
    if (!c) return null;
    c.translate(x, y);
    fn(c, kind);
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
function plume(c, stamp3, kind, x, y, size, sway) {
  c.save();
  c.translate(x, y);
  c.rotate(sway);
  c.scale(size, size);
  if (stamp3) c.drawImage(stamp3, -20, -2);
  else tassel(c, kind);
  c.restore();
}
function paintLantern(ctx, { x, y, r, kind = "red", t = 0, phase = 0, lit = false, hp = 1, maxHp = 1 }) {
  if (!(r > 0)) return;
  if (!Object.prototype.hasOwnProperty.call(palettes3, kind)) kind = "red";
  const s = getStamp(kind), c = ctx, gold5 = kind === "gold", king = kind === "king", blue = kind === "ink";
  const a = t * 3.4 + phase, sway = Math.sin(a) * 0.155 + Math.sin(0.49 * a) * 0.085;
  c.save();
  c.translate(x, y);
  c.scale(r / 100, r / 100);
  c.lineJoin = c.lineCap = "round";
  if (lit) {
    c.save();
    c.rotate(a * 0.5);
    const color = blue ? "#b4ebff" : "#fff3ab";
    for (let i = 0; i < 4; i++) {
      c.rotate(PI / 2);
      c.beginPath();
      c.arc(0, 0, 119 + 3 * Math.sin(a * 2), -0.32, 0.32);
      paint2(c, null, color, 5);
    }
    c.restore();
  }
  if (king) for (const sign of [-1, 1]) plume(c, s.tail, kind, sign * 69, 54, 0.84, sway + sign * 0.18);
  plume(c, s.tail, kind, 0, 96, king ? 1.2 : 1, sway);
  if (s.body) c.drawImage(s.body, -226, -226);
  else body(c, kind);
  if (king && hp < maxHp) {
    c.save();
    c.globalAlpha *= 0.75 + 0.24 * Math.sin(a * 2);
    poly(c, [-64, -61, -54, -33, -68, -15, -62, 10], null, "#fff6b2", 4.3);
    if (hp <= 1) poly(c, [81, -39, 61, -3, 74, 11, 58, 37, 68, 55], null, "#fff6b2", 5);
    c.restore();
  }
  if (gold5 || king) {
    for (let i = 0; i < (gold5 ? 5 : 3); i++) {
      const theta = t * 0.7 + phase + tau4 * i / (gold5 ? 5 : 3), radius = 119 + Math.sin(a + i) * 11;
      const size = 10 + 7 * Math.cos(a * 1.6 + i * 2);
      star3(c, Math.cos(theta) * radius, Math.sin(theta) * radius, size, size * 0.27, "#fff9b7");
    }
  }
  c.restore();
}

// v8/props.mjs
var stamps2 = /* @__PURE__ */ new Map();
var tau5 = Math.PI * 2;
var ink4 = "#251420";
var light2 = "#fff2ab";
var gold3 = "#ffcb61";
var brass3 = ["#75321b", "#f4a139", "#fff5b8", "#f9b149", "#a85016", "#ffd880", "#713920"];
var silk = ["#63112a", "#c81323", "#ff5634", "#a6091b", "#690e22", "#df2121", "#760d26"];
var teal = ["#0c2233", "#1e525f", "#85ced2", "#28596a", "#0d2633", "#2a777b", "#102333"];
function grad(c, x, y, u, v, colors2) {
  const g2 = c.createLinearGradient(x, y, u, v);
  colors2.forEach((k, i) => g2.addColorStop(i / (colors2.length - 1), k));
  return g2;
}
function band(c, w, colors2 = brass3) {
  return grad(c, -w, 0, w, 0, colors2);
}
function metal2(c, r) {
  return grad(c, -r, -r, r, r, brass3);
}
function paint3(c, p, fill3, edge, width = 2) {
  if (fill3) {
    c.fillStyle = fill3;
    c.fill(p);
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = width;
    c.stroke(p);
  }
}
function path3(c, d, f, s, w) {
  paint3(c, new Path2D(d), f, s, w);
}
function oval3(c, x, y, a, b, f, s, w) {
  const p = new Path2D();
  p.ellipse(x, y, a, b, 0, 0, tau5);
  paint3(c, p, f, s, w);
}
function disc(c, x, y, r, f, s, w) {
  oval3(c, x, y, r, r, f, s, w);
}
function rim2(c, d, f) {
  path3(c, d, f, ink4, 10);
  path3(c, d, null, metal2(c, 83), 4);
}
function button2(c, x, y, r) {
  disc(c, x, y, r, grad(c, x - r, y - r, x + r * 0.46, y + r, [light2, gold3, "#9e5120", "#602814"]), ink4, 2.6);
  disc(c, x - r * 0.29, y - r * 0.34, r * 0.31, "#fff9ce");
}
function mirror(c, fn) {
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    fn();
    c.restore();
  }
}
function target(c, small = false) {
  const straw = grad(c, -55, -92, 49, 82, ["#fff5b4", "#f7d681", "#c1883f", "#864222"]);
  disc(c, 0, 0, 96, "#592816", ink4, 8);
  disc(c, 0, 0, 92, straw, metal2(c, 88), 8);
  if (!small) {
    c.save();
    for (let k = 0; k < 72; k++) {
      c.rotate(tau5 / 72);
      path3(c, "M67 -7 Q79 -6 89 0", null, k % 2 ? "#82512a90" : "#fff0a9", 3);
      path3(c, "M60 1 Q70 3 80 8", null, k % 2 ? "#ffedb080" : "#75411a99", 2);
      if (k % 9 === 0) {
        path3(c, "M61 -5L94 -8 94 7 61 4Z", "#683020", ink4, 2);
        path3(c, "M67 -4H86 M67 3H86", null, gold3, 2.7);
      }
    }
    c.restore();
  }
  disc(c, 0, 0, 65, "#fff0bc", "#5c2c18", 4);
  const red2 = grad(c, -21, -61, 19, 52, ["#f84924", "#c50815", "#850e20"]);
  disc(c, 0, 0, 58, red2);
  disc(c, 0, 0, 42, grad(c, 0, -43, 0, 42, ["#ffffdd", "#fada8f"]));
  disc(c, 0, 0, 26, red2, "#8c241a", 3);
  disc(c, 0, 0, 7, "#ffde67");
  path3(c, "M-89 -23 A91 91 0 0 1 -20 -89", null, light2, 5);
}
function jar(c) {
  const body2 = "M-36 -69Q-34 -54 -56 -49C-97 -39 -98 -4 -81 34Q-65 70 -50 85L-47 96Q-2 107 47 96L50 85Q67 68 81 34C98 -4 97 -39 56 -49Q34 -54 36 -69Z";
  rim2(c, body2, band(c, 88, ["#421722", "#96351f", "#d97935", "#b84a22", "#773020", "#451626", "#76271a"]));
  c.save();
  c.clip(new Path2D(body2));
  const lightPool = c.createRadialGradient(-43, -29, 3, -38, -17, 75);
  lightPool.addColorStop(0, "#fffaccbd");
  lightPool.addColorStop(0.42, "#ffbf6260");
  lightPool.addColorStop(1, "#f6b44d00");
  c.fillStyle = lightPool;
  c.fillRect(-90, -65, 180, 160);
  for (let i = 0; i < 12; i++) {
    c.save();
    c.translate(0, -35 + i * 11);
    path3(c, "M-84 -6Q0 13 84 -6", null, i % 2 ? "#feb97524" : "#53192430", 2);
    c.restore();
  }
  for (const y of [-33, 59]) {
    c.save();
    c.translate(0, y);
    path3(c, "M-82 -8Q0 11 82 -8L85 4Q0 25 -85 4Z", "#632213", "#fecc70", 3);
    c.restore();
  }
  path3(c, "M-84 43 Q0 105 84 43V110H-84Z", "#3a0b1a6e");
  path3(c, "M-51 85Q0 96 51 85", null, band(c, 51), 6);
  c.restore();
  path3(c, "M-69 -3Q-72 4 -65 19", null, "#ffeeb1ad", 7);
  path3(c, "M-62 -14L-61 -14", null, light2, 6);
  path3(c, "M0 -46L58 12 0 71 -58 12Z", "#580d1a", ink4, 9);
  path3(c, "M0 -46L58 12 0 71 -58 12Z", grad(c, 0, -40, 0, 67, ["#e83216", "#9d0618"]), gold3, 4.5);
  path3(c, "M-24 -10l6 5 M-29 4l7 5 M-27 30l9 -11 M-10 -11H26 M-1 -11V3L-5 13 M15 -11V11H23 M-10 0H25V34H-10Z M-9 21H23", null, "#ffedaa", 5.6);
  oval3(c, 0, -74, 50, 14, "#6a1a1a", ink4, 6);
  const lid = "M-50 -80L-38 -97Q-3 -107 37 -98L50 -80L55 -67L39 -50 17 -62 -6 -45 -29 -60 -51 -49 -62 -69Z";
  rim2(c, lid, band(c, 55, silk));
  path3(c, "M-37 -91Q0 -103 35 -91", null, "#ff8e48", 6);
  path3(c, "M-52 -76Q0 -66 52 -76", null, "#471513", 13);
  path3(c, "M-52 -76Q0 -66 52 -76", null, gold3, 7);
  path3(c, "M22 -74Q61 -101 69 -73 Q68 -60 35 -70L51 -42 37 -34 32 -67", null, ink4, 10);
  path3(c, "M22 -74Q61 -101 69 -73 Q68 -60 35 -70L51 -42 37 -34 32 -67", null, gold3, 5);
  button2(c, 29, -71, 8);
}
function shield(c) {
  const shape2 = "M0 -101L85 -69L82 4Q79 63 0 105Q-79 63 -82 4L-85 -69Z";
  rim2(c, shape2, metal2(c, 90));
  const inset = "M0 -83L69 -58L65 11Q60 55 0 86Q-60 55 -65 11L-69 -58Z";
  path3(c, inset, band(c, 70, ["#72301b", "#d28541", "#ad592a", "#5a281b"]), ink4, 5);
  c.save();
  c.clip(new Path2D(inset));
  for (let i = -3; i < 3; i++) {
    c.save();
    c.translate(i * 29 + 14, 0);
    path3(c, "M0 -83V81", null, "#42251c", 5);
    path3(c, "M3 -83V77", null, "#f9ae63", 2);
    path3(c, "M12 -72Q5 -52 11 -21T11 51M19 -61Q22 -33 15 8T18 57", null, "#5a25196e", 2);
    c.restore();
  }
  path3(c, "M-70 -45L0 -18 70 -45 70 -28 0 -1 -70 -28Z M0 -95L15 -86 10 77 0 88 -10 77 -15 -86Z", band(c, 70, teal), ink4, 3);
  c.restore();
  mirror(c, () => {
    path3(c, "M0 -94L76 -64 74 -20 53 -27 55 -51 0 -72Z", band(c, 72, teal), "#efc573", 3);
    path3(c, "M74 4Q73 52 0 96L0 73Q49 48 54 10Z", band(c, 85, teal), gold3, 3);
    for (const [x, y] of [[62, -52], [66, -34], [61, 19], [42, 51], [17, 73]]) button2(c, x, y, 6);
  });
  path3(c, "M0 -59L21 -20 55 0 22 21 0 56 -22 21 -55 0 -21 -20Z", metal2(c, 53), ink4, 5);
  disc(c, 0, 0, 35, "#142536", gold3, 4);
  const boss2 = c.createRadialGradient(-9, -14, 1, -4, -4, 31);
  ["#f4ffff", "#8accce", "#427783", "#14293b", "#609daa"].forEach((k, i) => boss2.addColorStop(i / 4, k));
  disc(c, 0, 0, 26, boss2, ink4, 3);
  path3(c, "M-17 -12Q-11 -23 2 -20", null, "#f4ffed", 4);
}
function clasp(c) {
  disc(c, 0, 0, 82, metal2(c, 88), ink4, 9);
  disc(c, 0, 0, 61, "#1f2d34", ink4, 5);
  disc(c, 0, 0, 53, "#6a3218", gold3, 3);
  for (let i = 0; i < 8; i++) button2(c, Math.cos(i * tau5 / 8) * 72, Math.sin(i * tau5 / 8) * 72, 6);
  const bolt = "M-103 -19L-95 -27H95L103 -19V19L95 27H-95L-103 19Z";
  rim2(c, bolt, grad(c, 0, -28, 0, 28, ["#f4ab51", "#ac5d30", "#592315", "#361d22"]));
  mirror(c, () => {
    path3(c, "M99 -23L88 -28 80 -28 80 26 88 28 99 22Z", metal2(c, 64), ink4, 3);
    path3(c, "M54 -26V26M62 -26V26", null, light2, 4);
    path3(c, "M34 -41C55 -111 92 -66 51 -38L28 -23", null, ink4, 17);
    path3(c, "M34 -41C55 -111 92 -66 51 -38L28 -23", null, "#cf161d", 11);
    path3(c, "M34 -41C55 -111 92 -66 51 -38L28 -23", null, "#ff8351", 3);
    path3(c, "M20 30Q23 67 57 88L48 88 46 99Q8 71 11 42Z", "#d51323", ink4, 4);
    path3(c, "M17 42Q27 75 49 89", null, gold3, 3);
  });
  woven(c, false);
}
function woven(c, jade2) {
  const rope = jade2 ? "#22a5a3" : "#ef2323";
  const knot = "M0 -65L30 -36Q71 -36 59 0L30 30Q32 66 0 62L-30 34Q-68 31 -59 0L-31 -30Q-28 -66 0 -65Z";
  path3(c, knot, jade2 ? "#125969" : "#8d1319", ink4, 8);
  path3(c, knot, null, gold3, 4);
  for (const a of [0, Math.PI / 2]) {
    c.save();
    c.rotate(a);
    const weave = "M-43 -8L-8 -43Q3 -54 16 -41L41 -16Q54 -3 43 8L8 43Q-4 55 -16 41L-41 16Q-53 3 -43 -8Z";
    if (a) {
      c.beginPath();
      c.rect(-44, -44, 44, 44);
      c.rect(0, 0, 44, 44);
      c.clip();
    }
    for (const [k, w] of [[ink4, 22], [rope, 16], [jade2 ? "#aefff2" : "#ffb45d", 4]]) path3(c, weave, null, k, w);
    c.restore();
  }
  path3(c, "M0 -27L27 0 0 27 -27 0Z", metal2(c, 27), ink4, 5);
  path3(c, "M0 -17L17 0 0 17 -17 0Z", jade2 ? "#0a4c59" : "#870f18", light2, 2.5);
  disc(c, 0, 0, 6, "#fff6c9");
}
function cord(c) {
  mirror(c, () => {
    const loop = "M0 -106C-7 -72 76 -81 76 -31Q96 -20 86 11 Q78 37 40 23";
    const lower = "M39 4 C101 19 69 97 17 42";
    for (const d of [loop, lower]) {
      path3(c, d, null, ink4, 24);
      path3(c, d, null, "#ab5c22", 17);
      path3(c, d, null, "#ffd36b", 11);
      c.save();
      c.setLineDash([3, 9]);
      path3(c, d, null, "#fff8c4", 8);
      c.restore();
    }
    path3(c, "M6 37L31 62 44 108 27 100 17 115 -5 47Z", band(c, 37, silk), ink4, 4);
    path3(c, "M9 51L26 99", null, gold3, 4);
  });
  path3(c, "M-15 -94V-55H15V-94Z", band(c, 15), ink4, 4);
  path3(c, "M-15 -87H15M-15 -77H15M-15 -67H15", null, "#6a371d", 3);
  woven(c, true);
}
function innerTarget(c) {
  c.save();
  c.scale(0.61, 0.61);
  target(c, true);
  c.restore();
}
function gate(c, open2) {
  const bronze2 = metal2(c, 80);
  path3(c, "M-85 -63H85V82H-85Z", "#121d29", ink4, 6);
  if (open2) innerTarget(c);
  else {
    for (let i = 0; i < 6; i++) {
      const x = -66 + i * 22;
      path3(c, "M" + x + " -59h22V78h-22Z", grad(c, x, 0, x + 22, 0, ["#622a20", "#ae4832", "#79301c"]), ink4, 2);
    }
    for (const y of [-37, 39]) {
      c.save();
      c.translate(0, y);
      path3(c, "M-67 -9H67V9H-67Z", "#283848", gold3, 2);
      for (const x of [-50, -24, 0, 24, 50]) button2(c, x, 0, 4.5);
      c.restore();
    }
    path3(c, "M-56 -16H56V16H-56Z", band(c, 56), ink4, 5);
    path3(c, "M-44 -9H44V9H-44Z", "#40272b", gold3, 2);
    disc(c, 0, 0, 21, bronze2, ink4, 4);
    path3(c, "M-6 -7H6V8H-6Z", ink4);
  }
  mirror(c, () => {
    path3(c, "M62 -61H87V79H62Z", band(c, 87, silk), ink4, 6);
    path3(c, "M69 -61V70", null, "#fc7743", 4);
    path3(c, "M58 55H90V73L96 77V86H53V77L58 73Z", bronze2, ink4, 5);
    path3(c, "M57 -54H90V-32H57Z", bronze2, ink4, 3);
  });
  const eaves = "M-96 -79Q-53 -68 -25 -99L-23 -105H23L25 -99Q54 -68 96 -79L85 -58Q0 -43 -85 -58Z";
  rim2(c, eaves, grad(c, 0, -99, 0, -52, ["#122133", "#427882", "#173341", "#0d1324"]));
  for (let i = -4; i <= 4; i++) path3(c, "M" + i * 7 + " -95Q" + i * 12 + " -74 " + i * 19 + " -61", null, "#82acab", 2.6);
  path3(c, "M-88 -65Q0 -47 88 -65", null, gold3, 4);
  path3(c, "M0 -95L20 -76 0 -57 -20 -76Z", "#bc2918", light2, 4);
  button2(c, 0, -77, 6);
}
function flag(c, open2) {
  if (open2) innerTarget(c);
  mirror(c, () => {
    const curtain = open2 ? "M-3 -73Q19 -5 64 12L56 68 82 93 90 63 80 8 86 -73Z" : "M0 -74V54L41 93 80 56 84 -74Z";
    rim2(c, curtain, band(c, 85, silk));
    if (open2) {
      path3(c, "M24 -65Q38 -21 74 7L72 70M56 -68Q54 -32 74 7", null, "#ff8459", 5);
      path3(c, "M57 -1L85 -9 88 7 62 17Z", metal2(c, 77), ink4, 4);
    } else {
      path3(c, "M71 -64L68 49 42 74 11 47V-64", null, gold3, 4);
      path3(c, "M56 -54Q17 -42 21 -3Q37 -10 43 16L58 30Q57 -16 44 -27Z", "#f4ac47");
      path3(c, "M44 42L30 26 43 5 56 26Z", "#ffc665");
    }
  });
  path3(c, "M-87 -85H87V-69H-87Z", grad(c, 0, -85, 0, -69, [light2, "#d59735", "#734023"]), ink4, 5);
  for (const x of [-94, 94]) button2(c, x, -77, 9);
  for (const x of [-64, -32, 32, 64]) path3(c, "M" + x + " -85v20", null, "#f7c865", 7);
}
var art = { disc: (c) => target(c), jar, shield, latch: clasp, flagcord: cord, flag, gate };
function stamp2(kind, open2) {
  const key2 = kind + (open2 ? "1" : "0");
  if (stamps2.has(key2)) return stamps2.get(key2);
  let layer;
  if (typeof OffscreenCanvas === "function") layer = new OffscreenCanvas(272, 272);
  else if (typeof document !== "undefined") {
    layer = document.createElement("canvas");
    layer.width = layer.height = 272;
  }
  const c = layer?.getContext("2d");
  if (c) {
    c.translate(136, 136);
    c.lineJoin = c.lineCap = "round";
    art[kind](c, open2);
  }
  stamps2.set(key2, c ? layer : null);
  return stamps2.get(key2);
}
function drawProp(c, { x, y, r, kind, t = 0, open: open2 = true, phase = 0 }) {
  if (!(r > 0) || !Object.prototype.hasOwnProperty.call(art, kind)) return;
  const exposed = (kind === "gate" || kind === "flag") && !!open2;
  const img = stamp2(kind, exposed);
  c.save();
  c.translate(x, y);
  c.scale(r / 100, r / 100);
  if (kind === "flagcord" || kind === "latch") c.rotate(0.047 * Math.sin(t * 2.8 + phase));
  if (img) {
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    c.drawImage(img, -136, -136);
  } else {
    c.lineJoin = c.lineCap = "round";
    art[kind](c, exposed);
  }
  c.restore();
}

// v8/volley.mjs
var rock = { ink: "#5e130a", body: "#bd2912", edge: "#ff7825", foil: "#ffca4f", tip: "#fff4be" };
var tide = { ink: "#062d52", body: "#1265a6", edge: "#1bbdd5", foil: "#79f4fb", tip: "#ecfffc" };
var smooth3 = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
var line = (c, tint2, w) => {
  c.strokeStyle = tint2;
  c.lineWidth = w;
  c.stroke();
};
var fill2 = (c, tint2) => {
  c.fillStyle = tint2;
  c.fill();
};
var lerp2 = (a, b, t) => a + (b - a) * t;
function light3(c, x, y, r, p) {
  const g2 = c.createRadialGradient(x, y, 0, x, y, r);
  g2.addColorStop(0, p.tip);
  g2.addColorStop(0.26, p.foil + "bc");
  g2.addColorStop(0.62, p.edge + "58");
  g2.addColorStop(1, p.edge + "00");
  c.fillStyle = g2;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function drawnLimbs(g2, round2) {
  const { x, y, k } = inWorld(round2, g2.heroX, g2.foot + g2.delta, g2.size);
  const { grip, angle, limbs } = g2.actor;
  return limbs.map((points) => {
    const out3 = [];
    for (let i = 0; i < points.length; i += 2) {
      const [px, py] = along(grip, angle, points[i], points[i + 1]);
      out3.push(x + px * k, y + py * k);
    }
    return out3;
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
function limb2(c, point, p, full, age, reduced, power, side) {
  const warm = p === rock;
  const spread = (full ? 1.04 : 0.64) * (0.44 + 0.56 * power);
  const gap = (reduced ? 0 : 3 * Math.sin(age * 2.25 + side)) + 3;
  const at = (t, j) => point(t, 12 + (j + gap) * spread);
  const glow3 = c.createLinearGradient(...at(0.02, 0), ...at(1, 0));
  for (const [u, col] of [[0, p.edge + "00"], [0.24, p.body + "55"], [0.53, p.edge + "a0"], [0.8, p.foil + "78"], [1, p.edge + "00"]]) glow3.addColorStop(u, col);
  c.beginPath();
  c.moveTo(...at(0.02, -4));
  if (warm) {
    c.lineTo(...at(0.32, 26));
    c.lineTo(...at(0.28, 12));
    c.lineTo(...at(0.46, 24));
    c.lineTo(...at(0.76, 43));
    c.lineTo(...at(0.63, 20));
    c.lineTo(...at(0.99, 7));
  } else {
    c.bezierCurveTo(...at(0.3, 39), ...at(0.53, 26), ...at(0.63, 27));
    c.quadraticCurveTo(...at(0.52, 16), ...at(0.51, 12));
    c.bezierCurveTo(...at(0.73, 35), ...at(0.83, 19), ...at(1, 2));
  }
  for (let i = 12; i >= 1; i--) c.lineTo(...at(i / 13, 0));
  c.closePath();
  fill2(c, glow3);
  line(c, p.edge + "a8", 1.1);
  c.beginPath();
  c.moveTo(...at(0.05, 0));
  if (warm) {
    c.lineTo(...at(0.36, 14));
    c.lineTo(...at(0.46, 10));
    c.lineTo(...at(0.75, 42));
    c.lineTo(...at(0.54, 6));
    c.lineTo(...at(0.76, 1));
  } else {
    c.bezierCurveTo(...at(0.22, 26), ...at(0.42, 20), ...at(0.6, 25));
    c.quadraticCurveTo(...at(0.47, 12), ...at(0.35, 6));
  }
  c.closePath();
  fill2(c, p.edge + "55");
  c.beginPath();
  c.moveTo(...at(0.1, 0));
  for (let i = 2; i <= 16; i++) c.lineTo(...at(i / 16, 0));
  line(c, p.edge + "55", 6);
  line(c, p.foil, 1.9);
  c.beginPath();
  c.moveTo(...at(0.17, 6));
  if (warm) {
    c.lineTo(...at(0.42, 16));
    c.lineTo(...at(0.38, 6));
    c.lineTo(...at(0.74, 40));
  } else {
    c.quadraticCurveTo(...at(0.39, 19), ...at(0.6, 24));
    c.moveTo(...at(0.53, 11));
    c.quadraticCurveTo(...at(0.79, 31), ...at(0.97, 4));
  }
  line(c, p.tip, 1.6);
  if (!full || reduced) return;
  const alpha = c.globalAlpha;
  for (let i = 0; i < 4; i++) {
    const t = (i * 0.25 + age * 0.78 + side * 0.12) % 1;
    const q = 1 - t;
    c.globalAlpha = alpha * Math.sin(t * Math.PI) ** 1.2;
    const offset = 9 + q * (i === 1 ? 65 : 41);
    const [x, y] = at(q, offset);
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(...at(q + 0.05, offset + 7), ...at(q + 0.1, offset + 11));
    line(c, p.ink + "77", 6);
    line(c, p.foil, 4);
    light3(c, x, y, 9, p);
  }
  c.globalAlpha = alpha;
}
function drawCharge(c, g2, round2, fx, age, aim, reduced) {
  if (!fx || aim == null) return;
  const limbs = g2.actor.limbs;
  if (limbs.length !== 2) return;
  const { x, y, k } = inWorld(round2, g2.heroX, g2.foot + g2.delta, g2.size);
  const p = fx.kind === "plate" ? rock : tide;
  const t = Math.max(0, age), power = reduced ? 1 : smooth3(t / 0.64);
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.translate(...g2.actor.grip);
  c.rotate(g2.actor.angle);
  c.lineJoin = "round";
  c.lineCap = "round";
  c.globalAlpha *= (fx.full ? 1 : 0.79) * (reduced ? 1 : smooth3(t / 0.15));
  limbs.forEach((points, i) => limb2(c, limbTrack(points), p, fx.full, t, reduced, power, i));
  const mid = -11;
  const grip = (limbs[0][0] + limbs[1][0]) / 2;
  const length = fx.full ? 74 : 46;
  c.globalAlpha *= 0.42 + 0.55 * power;
  const edge = c.createLinearGradient(grip - length, mid, grip + 25, mid);
  edge.addColorStop(0, p.edge + "00");
  edge.addColorStop(0.48, p.foil);
  edge.addColorStop(0.93, p.tip);
  edge.addColorStop(1, p.foil + "00");
  c.beginPath();
  c.moveTo(grip - length, mid);
  c.lineTo(grip + 25, mid);
  line(c, edge, 4.6);
  light3(c, grip + 17, mid, fx.full ? 26 : 16, p);
  c.restore();
}
function release(c, g2, round2, p, tip, u, scale) {
  const t = u / 0.23, alpha = c.globalAlpha;
  c.globalAlpha = alpha * smooth3(t * 5) * smooth3((1 - t) * 1.55);
  drawnLimbs(g2, round2).forEach((points, i) => {
    const [a, b] = limbTrack(points)(0.94 - 0.72 * t, 8);
    const sx = a, sy = b;
    const dx2 = tip.x - sx, dy = tip.y - sy;
    const start = Math.max(0, (t - 0.23) * 1.15);
    const at = (v, j) => [
      sx + v * dx2 + (g2.size * 0.17 + j) * v * (1 - v) * 3,
      sy + dy * v * v + (i ? 1 : -1) * j * v * (1 - v) * 2
    ];
    const grad2 = c.createLinearGradient(sx, sy, tip.x, tip.y);
    grad2.addColorStop(0, p.edge + "00");
    grad2.addColorStop(0.42, p.edge);
    grad2.addColorStop(0.88, p.foil);
    grad2.addColorStop(1, p.tip);
    c.beginPath();
    for (let j = 0; j <= 10; j++) c.lineTo(...at(lerp2(start, 1, j / 10), 0));
    for (let j = 9; j >= 0; j--) {
      const w = p === rock ? j === 4 ? 13 : 5 : 7;
      c.lineTo(...at(lerp2(start, 1, j / 10), w * scale * Math.sin(j * Math.PI / 10)));
    }
    c.closePath();
    fill2(c, grad2);
    line(c, p.foil, scale);
  });
  c.globalAlpha = alpha;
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
function plume2(c, p, at, side, alpha) {
  const a = (q, y) => at(q, y * side);
  c.globalAlpha = alpha;
  c.beginPath();
  c.moveTo(...a(0.03, 1));
  if (p === rock) {
    c.lineTo(...a(0.32, 10));
    c.lineTo(...a(0.26, 6));
    c.lineTo(...a(0.62, 15));
    c.lineTo(...a(0.52, 8));
    c.lineTo(...a(0.97, 12));
    c.lineTo(...a(0.64, 4));
  } else {
    c.bezierCurveTo(...a(0.21, 12), ...a(0.36, 14), ...a(0.54, 14));
    c.quadraticCurveTo(...a(0.44, 11), ...a(0.38, 7));
    c.quadraticCurveTo(...a(0.68, 14), ...a(0.94, 8));
  }
  c.quadraticCurveTo(...a(0.31, 2), ...a(0.03, 1));
  c.closePath();
  fill2(c, p.body + "ac");
  line(c, p.ink + "9a", 1.3);
  c.beginPath();
  c.moveTo(...a(0.05, 2));
  if (p === rock) {
    c.lineTo(...a(0.38, 8));
    c.lineTo(...a(0.31, 4));
    c.lineTo(...a(0.61, 14));
    c.lineTo(...a(0.4, 4));
    c.lineTo(...a(0.79, 9));
  } else {
    c.quadraticCurveTo(...a(0.27, 11), ...a(0.5, 13));
    c.moveTo(...a(0.37, 6));
    c.quadraticCurveTo(...a(0.6, 13), ...a(0.78, 9));
  }
  line(c, p.foil, 1.7);
}
function drawFlight(c, g2, round2, fx, reduced) {
  if (!fx || !round2.projectile) return;
  const { u, aim } = round2.projectile;
  if (u <= 0) return;
  const p = fx.kind === "plate" ? rock : tide;
  const hasTrail = round2.gear?.trail != null;
  const scale = clamp(g2.unit / 420, 0.8, 1.7);
  const length = (hasTrail ? 85 : fx.full ? 150 : 112) * scale;
  const q = arrowPath(g2, aim, u), r = arrowPath(g2, aim, u - 0.01);
  const span = Math.min(u, (reduced ? 0.64 : 1) * length * 0.01 / Math.hypot(q.x - r.x, q.y - r.y), 0.56);
  const stretch = smooth3(u * g2.length / (0.53 * length));
  const width = scale * (fx.full ? 1.24 : 0.63) * (reduced ? 0.45 : 1) * (0.35 + 0.65 * stretch);
  const at = wake(g2, aim, u, span, width);
  const [x, y] = at(1);
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  if (fx.full && !reduced && u < 0.23) release(c, g2, round2, p, q, u, scale);
  const alpha = c.globalAlpha * (hasTrail ? 0.72 : 1) * smooth3(u / 0.07);
  if (!reduced && fx.full) {
    plume2(c, p, at, 1, alpha * stretch);
    plume2(c, p, at, -1, alpha * 0.91 * stretch);
  }
  const ink5 = c.createLinearGradient(x, y, q.x, q.y);
  ink5.addColorStop(0, p.body + "00");
  ink5.addColorStop(0.42, p.body + "bd");
  ink5.addColorStop(0.83, p.edge);
  ink5.addColorStop(1, p.foil);
  c.globalAlpha = alpha;
  c.beginPath();
  c.moveTo(x, y);
  for (let i = 19; i >= 0; i--) c.lineTo(...at(i / 20));
  line(c, ink5, 10 * width);
  line(c, ink5, 7 * width);
  const ridge2 = c.createLinearGradient(x, y, q.x, q.y);
  ridge2.addColorStop(0, p.edge + "00");
  ridge2.addColorStop(0.45, p.foil);
  ridge2.addColorStop(1, p.tip);
  line(c, ridge2, 2.6 * scale);
  if (!reduced) light3(c, q.x, q.y, (fx.full ? 14 : 9) * scale, p);
  c.restore();
}
function drawDraft(c, g2, s, fx, age, reduced) {
  if (!fx?.full || reduced || age <= 0) return;
  const limbs = drawnLimbs(g2, s);
  if (limbs.length !== 2) return;
  const k = g2.size / 512;
  const p = fx.kind === "plate" ? rock : tide;
  const rise2 = smooth3(age / 0.55) * g2.actor.lift;
  c.save();
  for (const side of [0, 1]) {
    const [nx, ny] = limbs[side].slice(-2);
    const dir = side ? 1 : -1;
    const size = k * (s.mounted ? 0.81 : 1);
    c.save();
    c.translate(nx, ny);
    c.scale(size, dir * size);
    c.lineJoin = "round";
    c.lineCap = "round";
    const drift = Math.sin(age * 2.7 + side) * 5;
    const wind2 = c.createLinearGradient(-382, 0, 4, 0);
    wind2.addColorStop(0, p.edge + "00");
    wind2.addColorStop(0.4, p.edge + "a4");
    wind2.addColorStop(0.92, p.foil);
    wind2.addColorStop(1, p.tip);
    c.globalAlpha = rise2 * 0.91;
    c.beginPath();
    c.moveTo(-432, -91 + drift);
    if (p === rock) {
      c.lineTo(-239, -8 + drift);
      c.lineTo(-275, -33 + drift);
      c.lineTo(-154, 5);
      c.lineTo(-174, -7);
      c.lineTo(-73, 9);
      c.lineTo(0, 0);
      c.lineTo(-148, -3);
      c.lineTo(-245, -24);
      c.lineTo(-212, -6);
    } else {
      c.bezierCurveTo(-255, -56 + drift, -185, 43 + drift, 0, 0);
      c.bezierCurveTo(-159, 17, -191, -22 + drift, -284, -42 + drift);
      c.quadraticCurveTo(-227, -19, -246, -19);
    }
    c.closePath();
    fill2(c, wind2);
    c.beginPath();
    c.moveTo(-395, -80 + drift);
    c.bezierCurveTo(-240, -30 + drift, -119, 23 + drift, 0, 0);
    line(c, wind2, 4);
    c.beginPath();
    c.moveTo(-263, -2);
    c.quadraticCurveTo(-158, 38 + drift, -62, 14);
    c.globalAlpha = rise2 * 0.7;
    line(c, wind2, 2.5);
    for (let i = 0; i < 6; i++) {
      const u = (i * 0.16667 + age * (0.53 + i * 0.019)) % 1;
      c.globalAlpha = rise2 * Math.sin(u * Math.PI) ** 1.4;
      const ax = -400 * (1 - u), ay = -86 * (1 - u) ** 2 + 18 + 14 * Math.sin(i * 2 + u * 3);
      c.beginPath();
      c.moveTo(ax, ay);
      c.lineTo(ax + 18, ay + 3 * (1 - u));
      c.lineTo(ax + 5, ay + 4);
      c.closePath();
      fill2(c, p.foil);
    }
    c.restore();
  }
  c.restore();
}

// v8/bulwark.mjs
var sat2 = (x) => Math.min(1, Math.max(0, x));
var rise = (x) => 1 - (1 - sat2(x)) ** 3;
var ease2 = (x) => sat2(x) ** 2 * (3 - 2 * sat2(x));
var cuts = /* @__PURE__ */ new Map();
function carve(c, d, fill3, edge, width = 1) {
  let path4 = cuts.get(d);
  if (!path4) {
    path4 = new Path2D(d);
    cuts.set(d, path4);
  }
  if (fill3) {
    c.fillStyle = fill3;
    c.fill(path4);
  }
  if (edge) {
    c.lineWidth = width;
    c.strokeStyle = edge;
    c.stroke(path4);
  }
}
function wash(c, x1, y1, x2, y2, ...inks) {
  const g2 = c.createLinearGradient(x1, y1, x2, y2);
  inks.forEach((ink5, i) => g2.addColorStop(i / (inks.length - 1), ink5));
  return g2;
}
function haze(c, x, y, w, h, color) {
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  const g2 = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g2.addColorStop(0, color);
  g2.addColorStop(1, color.slice(0, 7) + "00");
  c.fillStyle = g2;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}
function ridge(c, x, wide, tall, t, delay) {
  const k = rise((t - delay) / 0.21);
  if (k === 0) return;
  c.save();
  c.translate(x, -5);
  c.scale(wide, k * tall);
  const edge = wash(c, 0, -204, 0, -2, "#fff8cc", "#ffc151", "#f49930", "#98411a66");
  const clay = wash(c, 0, -207, 0, 0, "#ff9d28", "#be3814", "#741e17", "#381d21bc", "#461f19a0");
  carve(c, "M-23 0L-20 -61L-13 -78L-15 -92L-9 -119L-4 -122L0 -161L18 -206L21 -165L30 -147L28 -124L34 -112L30 -81L35 -57L27 -22L22 0Z", clay, edge, 2);
  carve(c, "M-22 -2L-19 -61L-12 -78L-14 -92L-8 -118L-3 -121L1 -161L17 -202L6 -146L5 -99L-3 -91L1 -86L-12 -36Z", "#39111ac9");
  carve(c, "M18 -204L19 -164L28 -147L26 -125L17 -114L21 -144L12 -152Z", "#ffe177");
  carve(c, "M-5 -97L3 -159L16 -197L6 -147L7 -124Z", "#e56b22");
  carve(c, "M30 -81L33 -111L28 -122L16 -97L19 -83L9 -38Z", "#ffac39");
  carve(c, "M6 -102L17 -143L14 -111L18 -106L13 -84L4 -54L3 -69L-6 -35Z", "#671417");
  carve(c, "M30 -78L24 -45L30 -58L22 -10M-20 -10L-14 -58L-5 -70L1 -90M0 -130L2 -157L17 -202M-7 -48L3 -88L14 -110L16 -135", null, edge, 1.4);
  carve(c, "M17 -203L21 -165L30 -147L28 -124L34 -112L31 -94L28 -113L25 -119L26 -143L17 -162Z", "#fff0a1");
  const y = -208 + rise((t - delay - 0.06) / 0.54) * 278;
  carve(
    c,
    "M-18 -18L-7 -115L16 -197L12 -125L25 -145L13 -61L-2 -28Z",
    wash(c, 0, y - 54, 0, y + 32, "#ffda6000", "#ffe5989a", "#ec540000")
  );
  c.restore();
}
function mountains(c, t, full) {
  haze(c, 81, -105, 64, 123, "#ff800090");
  if (full) ridge(c, 54, 0.68, 0.74, t, 0.012);
  ridge(c, 84, 1, full ? 1 : 0.88, t, 0);
  if (full) ridge(c, 112, 0.64, 0.65, t, 0.045);
  const k = rise((t - 0.05) / 0.37);
  if (!k) return;
  c.save();
  c.scale(k, 1);
  const fog = wash(c, 0, 0, 0, -62, "#92241400", "#c73916ce", "#ffbe47cc");
  carve(c, "M-35 -9Q-11 -13 42 -17L62 -33L71 -27L89 -56L99 -42L113 -49L146 -17L113 -21L87 -10L123 -6Q60 5 -35 -9Z", fog);
  carve(c, "M-35 -9Q-3 -15 42 -17L62 -33L71 -27L89 -56L99 -42L113 -49L147 -16L113 -46L99 -39L90 -51L69 -18L62 -29L44 -14Z", "#ffe98b");
  carve(c, "M22 -27C54 -24 64 -47 99 -36Q148 -15 168 -32C160 -23 143 -20 114 -27S80 -43 51 -30Q40 -25 22 -27Z", "#ffed9a");
  carve(c, "M-31 -2C32 -19 51 -5 99 -13S155 -19 176 -5C137 -21 111 -5 76 -6S22 -13 -31 -2Z", "#f8b133");
  c.restore();
}
function tide2(c, t, full) {
  const k = rise(t / 0.24);
  if (k === 0) return;
  c.save();
  c.translate(96, -109);
  c.scale(k, k);
  c.translate(-96, 109);
  haze(c, 92, -111, 68, 118, "#17bcdf99");
  const pool = wash(c, 0, 0, 0, -218, "#048aa355", "#015174dd", "#102f51ef", "#47d6f5a2");
  carve(c, "M-13 -6C136 -25 110 -147 40 -212C158 -176 155 -17 28 -4Z", pool);
  const rows = 10;
  for (let j = rows - 1; j >= 0; j--) {
    for (let i = full ? -1 : 0; i <= 1; i++) {
      const u = (j + 0.6 + (i === 0 ? 0 : 0.42)) / rows;
      if (u > 1) continue;
      const v = Math.PI * u;
      const x = 48 + Math.sin(v) * 53 + i * 15;
      const y = -197 + u * 174;
      const shine = Math.exp(-(((u - t * 1.8 + 0.11) / 0.24) ** 2));
      c.save();
      c.translate(x, y);
      c.rotate(-Math.atan(0.96 * Math.cos(v)));
      const width = 0.72 + 0.28 * Math.sin(v);
      c.scale(width, i === 0 ? 1.12 : 1);
      const cell = wash(c, -9, -9, 10, 12, "#05213e", "#026b91", i === 1 ? "#a6f9ff" : "#34b4ce");
      carve(c, "M-11 -8Q0 -17 11 -8Q10 6 0 16Q-10 6 -11 -8Z", cell, "#053651", 1.55);
      carve(c, "M-10 -6Q-6 5 0 10Q7 3 11 -8Q10 7 0 15Q-9 6 -10 -6Z", i === 1 ? "#e1ffff" : "#90f4f2");
      carve(c, "M0 -8L3 0L0 7L-2 1Z", "#63e1f4");
      if (shine > 0.01) {
        c.globalAlpha *= shine * 0.55;
        carve(c, "M0 14Q-9 7 -10 -9L0 -12L10 -8Q10 3 0 14Z", "#e2ffff");
      }
      c.restore();
    }
  }
  const foam = wash(c, 0, 0, 0, -218, "#68edff22", "#6fe6fc", "#ffffff", "#b6fffda9");
  carve(c, "M25 -206C165 -172 121 -21 26 -14C130 -34 149 -164 25 -206Z", foam);
  carve(c, "M11 -227C119 -212 174 -97 91 -28C163 -106 114 -196 11 -227Z", foam);
  carve(c, "M-40 -14Q87 2 123 -95Q104 1 -40 -14Z", foam);
  if (full) {
    carve(c, "M-65 -1C-11 -17 26 -3 72 -19S123 -38 160 -21C95 -41 109 -4 36 -7Q-24 -10 -65 -1Z", foam);
    carve(c, "M45 -201Q84 -197 93 -174Q79 -202 29 -212L5 -221Z", "#abf7fd");
  }
  c.restore();
}
var chips = Array.from({ length: 18 }, (_, i) => ({
  delay: i * 29 % 17 * 5e-3,
  tilt: (i * 13 % 19 / 18 - 0.5) * 2.34,
  speed: 52 + i * 47 % 79,
  spin: (i % 2 ? -1 : 1) * (1.7 + i % 5),
  size: 2 + i * 3 % 7 * 0.68
}));
function scatter(c, t, rock2, full, parry, blast) {
  const ink5 = rock2 ? "#71231f" : "#037093", rim3 = rock2 ? "#ffd265" : "#dcffff";
  for (let i = 0; i < (full ? 18 : 9); i++) {
    const { delay, tilt, speed, spin, size } = chips[i];
    const f = (t - delay - 0.054) / 0.79;
    if (f <= 0 || f >= 1) continue;
    const r = (1 - Math.exp(-2.7 * f)) * speed * (parry ? 1 : 0.83);
    const x = Math.cos(tilt) * r, y = Math.sin(tilt) * r + (rock2 ? 72 : 42) * f * f - (parry ? 32 : 8) * f;
    c.save();
    c.translate(x, y);
    c.globalAlpha *= rise(f / 0.1) * (1 - ease2((f - 0.36) / 0.64));
    c.rotate(tilt + spin * f);
    if (blast && i % 3 === 0) {
      c.scale(size, size);
      carve(c, "M-3 0L0 -.27L1 0L0 .29Z", rim3);
    } else if (rock2) {
      c.scale(size, size);
      carve(c, "M-1 -.38L.44 -.74L1 .3L.19 .93L-.62 .52Z", ink5, rim3, 0.19);
      carve(c, "M-1 -.38L.44 -.74L-.25 .21Z", rim3);
    } else {
      c.scale(size, size);
      carve(c, "M-1.6 0Q.65 -1.2 1 0Q.42 .89 -1.6 0Z", "#5ee5fa", rim3, 0.16);
    }
    c.restore();
  }
}
function drawWard(c, g2, round2, fx, age, kind, result, reduced) {
  if (!fx || age < 0 || age >= 1.15 || result !== "absorb" && result !== "parry") return;
  const rock2 = fx.kind === "plate", parry = result === "parry";
  const t = reduced ? 0.34 : age;
  const size = g2.size / 200, offset = round2.mounted ? 16 : 0;
  c.save();
  c.globalAlpha *= rise(age / 0.085) * (1 - ease2((age - 0.47) / 0.68)) * (fx.full ? 0.98 : 0.87);
  c.translate(g2.heroX + (offset + (parry ? 11 * rise(t / 0.29) : 0)) * size, g2.foot + (g2.delta || 0));
  c.scale(size, size);
  c.lineJoin = "bevel";
  c.lineCap = "round";
  if (rock2) mountains(c, t, fx.full);
  else tide2(c, t, fx.full);
  c.translate(rock2 ? 114 : 121, -117);
  if (!reduced) {
    scatter(c, t, rock2, fx.full, parry, kind === "blast");
    const reach = rise((t - 0.035) / 0.32) * (parry ? 1 : 0.6);
    c.globalAlpha *= 1 - ease2((t - 0.2) / 0.46);
    c.scale(reach, reach);
    const rim3 = rock2 ? "#fff1a8" : "#e1ffff";
    if (parry) carve(c, "M-2 6Q26 -55 123 -93Q33 -48 4 14Z", rim3);
    carve(c, "M2 -8Q32 14 40 68Q20 6 -1 2Z", rim3);
    haze(c, 1, 0, 34, 40, rock2 ? "#ffb820a9" : "#66fbff9a");
  }
  c.restore();
}

// v8/paint.mjs
var TAU2 = Math.PI * 2;
var flame = "#ffb24f";
var gold4 = "#ffed9b";
var ice = "#a5ecec";
var ellipse = (ctx, x, y, rx, ry, fill3) => {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU2);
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
function ring(c, x, y, r, col, width = 1, dash = []) {
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, TAU2);
  c.lineWidth = width;
  c.strokeStyle = col;
  c.setLineDash(dash);
  c.stroke();
  c.restore();
}
function ray(c, a, b, color, width) {
  c.strokeStyle = color;
  c.beginPath();
  c.moveTo(a.x, a.y);
  c.lineTo(b.x, b.y);
  c.lineWidth = width;
  c.stroke();
}
function diamond(c, x, y, r, tint2) {
  c.fillStyle = tint2;
  c.beginPath();
  c.moveTo(x, y - r * 1.4);
  c.lineTo(x + r * 0.25, y - r * 0.22);
  c.lineTo(x + r, y);
  c.lineTo(x + r * 0.25, y + r * 0.22);
  c.lineTo(x, y + r * 1.4);
  c.lineTo(x - r * 0.25, y + r * 0.22);
  c.lineTo(x - r, y);
  c.lineTo(x - r * 0.25, y - r * 0.22);
  c.fill();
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
function createPainter(canvas, city, reduced) {
  const c = canvas.getContext("2d", { alpha: false });
  const base = document.createElement("canvas");
  const nightMap = document.createElement("canvas");
  const field2 = document.createElement("canvas");
  const petals = [];
  const sparks2 = [];
  let backdrop;
  function resize2(g2, home2, round2) {
    const { w, h, portrait: portrait2 } = g2;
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
    const baseY = portrait2 && home2 ? Math.min(h * 0.812, document.getElementById("start").getBoundingClientRect().top - 11) : g2.foot;
    const k = portrait2 ? (baseY - 9) / 848 : Math.max(w / 1536, h / 1024);
    const dx2 = portrait2 ? w * 0.25 - 592 * k : (w - 1536 * k) * 0.5;
    const y = portrait2 ? 0 : Math.min(0, (h - k * 1024) * 0.23);
    b.fillStyle = "#051424";
    b.fillRect(0, 0, w, h);
    b.drawImage(city, dx2, y, 1536 * k, 1024 * k);
    if (!portrait2) {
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
      b.drawImage(city, 0, 0, 1536, 1024);
      b.restore();
    }
    backdrop = { x: dx2, y, k, sy: k, baseY };
    const shade = (x1, y1, x2, y2, stops) => {
      const gr = b.createLinearGradient(x1, y1, x2, y2);
      for (const [pos, col] of stops) gr.addColorStop(pos, col);
      b.fillStyle = gr;
      b.fillRect(0, 0, w, h);
    };
    if (home2 && !portrait2) shade(0, 0, w, 0, [[0, "#01111fd4"], [0.325, "#07182968"], [0.58, "#01152300"], [1, "#01152315"]]);
    if (home2 && portrait2) shade(w, 0.15 * h, 0.5 * w, 0.39 * h, [[0, "#06122478"], [1, "#0d324000"]]);
    shade(0, 0, 0, h, [[0, "#041422c5"], [0.18, "#0521350c"], [0.53, "#09162600"], [0.8, "#030d1c32"], [1, "#020915c1"]]);
    if (!home2 && round2.weather !== "night") {
      const { image, tile = 0, cols = 1, rows = 1 } = portrait2 && w / h < 0.78 && round2.scenery.vertical || round2.scenery;
      const sw = image.naturalWidth / cols, sh = image.naturalHeight / rows;
      const scale = Math.max(w / (sw - 5), h / (sh - 5));
      const bw = (sw - 5) * scale, bh = (sh - 5) * scale;
      const focus = [0.35, 0.52, 0.52, 0.39, 0.33, 0.55, 0.64, 0.64, 0.52, 0.51, 0.5, 0.5][round2.chapter];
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
    const v = f.createLinearGradient(0, h * (portrait2 ? 0.78 : 0.72), 0, h);
    v.addColorStop(0, "#04132200");
    v.addColorStop(0.57, "#051422bf");
    v.addColorStop(1, "#020e1bf7");
    f.fillStyle = v;
    f.fillRect(0, 0, w, h);
    c.drawImage(base, 0, 0, w, h);
    sparks2.length = petals.length = 0;
  }
  function cityLights(g2, light5, time2, home2) {
    const { x, y, k, sy } = backdrop;
    const { w, h, unit } = g2;
    c.drawImage(base, 0, 0, w, h);
    if (!home2) {
      c.globalAlpha = 1 - light5 * 0.98;
      c.drawImage(nightMap, 0, 0, w, h);
      c.globalAlpha = 1;
    }
    c.save();
    c.globalCompositeOperation = "lighter";
    windows.forEach(([ax, ay], i) => {
      const intensity = clamp((light5 - i * 23 % 47 / 60) * 5);
      const px = x + ax * k, py = y + ay * sy;
      if (!intensity || px < -25 || px > w + 25) return;
      const r = (i % 3 + 4) * unit * 4e-3;
      glow2(c, px, py, r * 1.58, flame, intensity * (0.31 + 0.08 * Math.sin(time2 * 3.3 + i)));
      ellipse(c, px, py, r * 0.22, r * 0.06, "rgba(255,204,105," + intensity * 0.83 + ")");
    });
    c.restore();
    for (let i = 0; i < (home2 ? 48 : 12) + 42 * light5; i++) {
      const u = i * 217 % 983 / 983 + Math.sin(time2 * 0.38 + i * 54) * 0.011;
      const abs = (i * 0.7632 + time2 * (9e-3 + i % 5 * 1e-3)) % 1;
      const py = h * (0.69 - abs * 0.68);
      const px = u * w;
      const size = (1 + i * 19 % 8 * 0.65) * unit / 610;
      const lamp3 = i % 4 === 0 || i % 7 === 0;
      c.globalAlpha = clamp((1 - abs) * 5) * clamp(abs * 12) * (home2 ? 0.94 : 0.53);
      if (lamp3) {
        c.save();
        c.translate(px, py);
        c.rotate(Math.sin(i + time2) * 0.15);
        glow2(c, 0, 0, size * 5, "#ff9638", 0.62);
        c.fillStyle = "#ff914c";
        c.fillRect(-size * 0.68, -size, size * 1.36, size * 1.75);
        ellipse(c, 0, size * 0.49, size * 0.55, size * 0.36, "#ffec91");
        c.restore();
      } else {
        ellipse(c, px, py, size * 0.24, size * 0.32, "#ffd591");
        if (i % 3 === 0) glow2(c, px, py, size * 2.8, flame, 0.64);
      }
    }
    c.globalAlpha = 1;
  }
  function archer(g2, home2, time2, s) {
    const { w, h, heroX, foot: foot2, size, portrait: portrait2 } = g2;
    const scale = home2 ? Math.min(portrait2 ? 0.91 * w : 0.55 * w, (portrait2 ? 0.407 : 0.71) * h) : size;
    const x = home2 ? w * (portrait2 ? 0.445 : 0.716) : heroX;
    const y = home2 ? portrait2 ? backdrop.baseY : h * 0.867 : foot2;
    c.save();
    const ground2 = s?.mounted && !home2 ? y + g2.delta - scale * 0.038 : y;
    c.save();
    c.translate(x, ground2);
    c.scale(1, 0.122);
    const shadow = c.createRadialGradient(0, 0, 0, 0, 0, scale * 0.48);
    shadow.addColorStop(0, "#020815b5");
    shadow.addColorStop(0.69, "#02081588");
    shadow.addColorStop(1, "#02081500");
    c.fillStyle = shadow;
    c.fillRect(-scale * 0.5, -scale * 0.5, scale, scale);
    c.restore();
    if (home2) {
      c.translate(x, y);
      if (!portrait2) c.scale(-1, 1);
      glow2(c, 0, -scale * 0.42, scale * 0.55, "#ffa552", 0.27);
      drawFigure(c, s, form(s, { age: 1, time: time2, aim: -0.12, reduce: reduced }), 0, 0, scale, time2);
    } else drawFigure(c, s, g2.actor, x, y + g2.delta, scale, time2);
    c.restore();
  }
  function glint(a, r, shade, kind) {
    petals.push({ x: a.x, y: a.y, r, shade, kind, age: 0 });
  }
  function burst(a, r, shade, large = false) {
    const amount = reduced ? 5 : large ? 62 : 24;
    glint(a, r, shade, "pulse");
    for (let i = 0; i < amount; i++) {
      const angle = (i + Math.random() * 0.58) / amount * TAU2;
      const speed = (0.44 + 0.69 * Math.random()) * r * (large ? 2.3 : 3.4);
      sparks2.push({
        x: a.x,
        y: a.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - r * 0.3,
        ay: r * 1.93,
        r: Math.max(1, r * 0.034),
        age: 0,
        life: (large ? 0.98 : 0.53) * (0.56 + 0.66 * Math.random()),
        shade: i % 3 ? shade : gold4
      });
    }
  }
  function effects(dt) {
    c.save();
    c.globalCompositeOperation = "lighter";
    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      p.age += dt;
      const t = p.age / 0.56;
      if (t >= 1) {
        petals.splice(i, 1);
        continue;
      }
      c.globalAlpha = 1 - t;
      if (p.kind === "pulse") {
        const radius = p.r * (1 - Math.pow(1 - t, 3));
        glow2(c, p.x, p.y, radius, p.shade, 0.39);
        ring(c, p.x, p.y, radius, p.shade, 1.8);
        ring(c, p.x, p.y, radius * 0.82, p.shade, 1, [3, 5]);
      } else {
        ray(c, p, p.kind, p.shade, 1.8);
        const f = clamp(t * 3);
        glow2(c, p.x + f * (p.kind.x - p.x), p.y + f * (p.kind.y - p.y), p.r, p.shade);
      }
    }
    for (let i = sparks2.length - 1; i >= 0; i--) {
      const a = sparks2[i];
      a.age += dt;
      if (a.age > a.life) {
        sparks2.splice(i, 1);
        continue;
      }
      const alpha = 1 - a.age / a.life;
      a.vx *= Math.exp(-2.2 * dt);
      a.vy = (a.vy + a.ay * dt) * Math.exp(-1.55 * dt);
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      c.globalAlpha = alpha;
      ray(c, a, { x: a.x - a.vx * 0.04, y: a.y - a.vy * 0.04 }, a.shade, a.r * 0.73);
      diamond(c, a.x, a.y, a.r * 1.38, a.shade);
    }
    c.restore();
  }
  function sigil(p, r, t) {
    c.save();
    c.translate(p.x, p.y);
    c.rotate(t * 0.55);
    glow2(c, 0, 0, r * 1.33, flame, 0.57);
    c.beginPath();
    for (let i = 0; i < 80; i++) {
      const a = i * TAU2 / 80, l = r * (0.55 + 0.32 * Math.cos(5 * a));
      c.lineTo(Math.cos(a) * l, Math.sin(a) * l);
    }
    c.closePath();
    c.strokeStyle = "#ffedb1";
    c.lineWidth = 1.6;
    c.stroke();
    diamond(c, 0, 0, r * 0.35, gold4);
    c.restore();
  }
  function festival(g2, round2, t, aim, time2) {
    const projected = aim === null ? null : forecast(g2, round2, aim);
    const { lamps, flowers } = targets(g2, round2);
    const red2 = lamps.filter((a) => !a.optional && !round2.done.has(a.id));
    const active = round2.projectile;
    if (aim !== null && round2.gear.tool === "relic-5-2") {
      const ref = flowers[0] || red2.at(-1);
      if (ref) {
        const pt = arrowPath(g2, aim, (ref.x - g2.x) / g2.length);
        const n = g2.radius * 0.77;
        c.save();
        ring(c, pt.x, pt.y, n, "#16323e", 3.8);
        ring(c, pt.x, pt.y, n, "#abfff4", 2.2);
        for (let k = 0; k < 4; k++) {
          const dx2 = Math.cos(k * Math.PI / 2), dy = Math.sin(k * Math.PI / 2);
          ray(c, { x: pt.x + n * 0.63 * dx2, y: pt.y + n * 0.63 * dy }, { x: pt.x + n * 1.48 * dx2, y: pt.y + n * 1.48 * dy }, "#b5fff7", 2.5);
        }
        c.restore();
      }
    }
    const special = lamps.find((a) => a.kind === "gold" && !round2.done.has(a.id));
    const knot = lamps.find((a) => a.kind === "flagcord");
    if (knot && red2.length) {
      for (const a of red2) {
        ray(c, knot, a, "#4d1e18", 4);
        ray(c, knot, a, "#f15d38", 1.75);
      }
    }
    if (special && red2.length) {
      ring(c, special.x, special.y, g2.radius * CHAIN, "#ffdf8e99", 1.3, [6, 6]);
      for (const a of red2) if (distance(a, special) <= g2.radius * CHAIN) {
        ray(c, special, a, "#fddd86b3", 2);
        const u = t * 1.25 % 1;
        diamond(c, special.x + u * (a.x - special.x), special.y + u * (a.y - special.y), 4, gold4);
      }
    }
    for (const flower of flowers) if (red2.length > 1) {
      const near = aim !== null && distance(arrowPath(g2, aim, flower.u), flower) < g2.radius * 0.86;
      ring(c, flower.x, flower.y, g2.radius * BLOOM, "#582d1882", 2.8, [3, 6]);
      ring(c, flower.x, flower.y, g2.radius * BLOOM, near ? "#fff9af" : "#ffdc8bcb", near ? 2.3 : 1.2, [3, 6]);
      if (near) glow2(c, flower.x, flower.y, g2.radius * 1.61, flame, 0.72);
      sigil(flower, g2.radius * 0.74, t);
    }
    for (const a of lamps) {
      const lit = round2.done.has(a.id);
      const blue = a.kind === "ink";
      if (lit || !red2.length) continue;
      if (blue) {
        ring(c, a.x, a.y, a.r * 1.13, ice, 1.8);
      }
      const onLine = projected?.on.has(a.id);
      const lamp3 = ["gold", "ink", "rope"].includes(a.kind);
      if (lamp3) paintLantern(c, { ...a, kind: a.kind === "rope" ? "red" : a.kind, t, phase: Number(a.id) || 0, lit: !!onLine });
      else {
        c.save();
        c.shadowColor = "#130b08aa";
        c.shadowBlur = 8;
        c.shadowOffsetY = 3;
        drawProp(c, { ...a, t, phase: Number(a.id) || 0 });
        c.restore();
      }
      if (!blue) {
        const m = a.r * 1.18;
        ring(c, a.x, a.y, m, "#3a1d1399", 2.75, [m * 1.04, m * 0.53]);
        ring(c, a.x, a.y, m, onLine ? "#fffeca" : "#ffe6aa", onLine ? 2.4 : 1.15, [m * 1.04, m * 0.53]);
        if (onLine) {
          glow2(c, a.x, a.y, m * 1.66, "#ffc535", 0.42);
          diamond(c, a.x, a.y - 1.32 * m, 5, "#fff496");
        }
      }
    }
    for (const [id, hit] of round2.litAt) {
      if (!["gold", "rope"].includes(hit.kind)) continue;
      const elapsed = clamp((time2 - hit.time) / 1.47);
      if (elapsed >= 1) continue;
      const x = g2.w * hit.x + Math.sin((Number(id) || 0) * 1.6 + elapsed * 3) * g2.radius * 0.64 * elapsed;
      const y = g2.h * hit.y - (reduced ? 0 : elapsed ** 1.55 * g2.h * 0.25);
      const r = g2.radius * (1 - 0.87 * elapsed);
      c.save();
      c.globalAlpha = (1 - elapsed ** 2) * 0.97;
      glow2(c, x, y, r * 3.25, flame, 0.79);
      paintLantern(c, { x, y, r, kind: "gold", t, phase: Number(id) || 0 });
      c.globalCompositeOperation = "lighter";
      glow2(c, x, y, r * 1.34, gold4, 0.71);
      c.restore();
    }
    if (active && round2.burst) {
      const a = arrowPath(g2, active.aim, active.u);
      const radius = BLOOM * g2.radius;
      const count2 = red2.filter((b) => distance(b, a) <= radius).length;
      if (count2 > 1) {
        ring(c, a.x, a.y, radius + 3, "#255854a8", 3.5);
        ring(c, a.x, a.y, radius + 3, "#c4ffe9", 1.8);
      }
      ring(c, a.x, a.y, radius, count2 ? "#fffabe" : "#fff4c677", count2 ? 2.1 : 1, [6, 5]);
      glow2(c, a.x, a.y, radius, flame, count2 ? 0.21 : 0.1);
    }
  }
  function line2(g2, aim, which, phase = 0, arrow = null, fx = null) {
    const factor = clamp(g2.unit / 520, 0.82, 1.55);
    if (which === "ghost") {
      c.save();
      c.globalAlpha = 0.3;
      for (let j = 1; j < 32; j++) {
        const p = arrowPath(g2, aim, j / 31);
        ellipse(c, p.x, p.y, factor, factor, "#fff3c0");
      }
      c.restore();
      return;
    }
    c.save();
    if (which === "aim") {
      c.shadowColor = "#211205";
      c.shadowBlur = 4;
      const steps = Math.max(12, Math.round(g2.length / (10 * factor)));
      for (let j = 0; j <= steps; j++) {
        const u = j / steps;
        const p = arrowPath(g2, aim, u);
        const w = (j % 4 ? 1.65 : 2.3) * factor;
        ellipse(c, p.x, p.y, w + 1, w + 1, "#653409c0");
        ellipse(c, p.x, p.y, w, w, fx?.kind === "mail" ? "#c5ffff" : "#fff5a4");
      }
      c.restore();
      return;
    }
    const q = arrowPath(g2, aim, phase), prev = arrowPath(g2, aim, phase - 0.012);
    const flight = arrow === "wind" ? "#50bcff" : arrow === "broad" ? "#ff4b27" : flame;
    if (!fx) {
      c.globalCompositeOperation = "lighter";
      let old = q;
      for (let j = 1; j <= 20; j++) {
        const p = arrowPath(g2, aim, Math.max(0, phase - j * 0.012));
        c.globalAlpha = (1 - j / 21) * 0.88;
        ray(c, old, p, flight, (5 - j * 0.21) * factor);
        old = p;
      }
      c.globalAlpha = 1;
      glow2(c, q.x, q.y, 20 * factor, flight, 0.78);
    }
    c.translate(q.x, q.y);
    c.rotate(Math.atan2(q.y - prev.y, q.x - prev.x));
    c.scale(factor, factor);
    if (fx) ray(c, { x: -42, y: 0 }, { x: 0, y: 0 }, fx.kind === "mail" ? "#16405c" : "#58240c", 4.2);
    ray(c, { x: -42, y: 0 }, { x: 0, y: 0 }, fx?.kind === "mail" ? "#dbffff" : "#fff1ab", 2.3);
    c.fillStyle = arrow === "wind" ? "#88eaff" : gold4;
    if (arrow === "broad") c.scale(1, 1.4);
    c.beginPath();
    c.moveTo(5, 0);
    c.lineTo(-11, 4);
    c.lineTo(-8, 0);
    c.lineTo(-11, -4);
    c.fill();
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) ray(c, { x: -31 - 3 * i, y: 0 }, { x: -35 - 3 * i, y: 4 * s }, gold4, 1.7);
    c.restore();
  }
  function draw3(g2, { home: home2, round: round2, aim, chargeAge, ghost: ghost2, time: time2, dt, light: light5, after, held: held2, cancel: cancel2, shotAim: shotAim2, won: won2 }) {
    const t = reduced ? 0 : time2;
    let s = round2;
    if (home2 || s.weather === "night") cityLights(g2, light5, t, home2);
    else {
      c.drawImage(base, 0, 0, g2.w, g2.h);
      if (!reduced) weather(c, g2, s.weather, t);
    }
    const fx = home2 ? null : suitFX(s.gear);
    if (!home2) {
      g2 = trajectory(g2, s);
      const angle = bearing(g2, s, aim ?? s.projectile?.aim ?? shotAim2);
      g2.actor = form(s, { time: t, age: aim === null ? null : chargeAge, aim: angle, after, held: held2, cancel: cancel2, reduce: reduced });
      g2.nocked = flightOrigin(g2, s, angle);
      if (s.projectile && g2.actor.lead > 0 && s.projectile.u < 0.16) {
        const delay = g2.actor.lead / FLIGHT;
        const u = Math.max(0, (s.projectile.u - delay) * 0.16 / (0.16 - delay));
        s = { ...s, projectile: u > 0 ? { ...s.projectile, u } : null };
      }
      if (aim !== null) line2(g2, aim, "aim", 0, null, fx);
      else if (ghost2 !== null && !s.projectile) line2(g2, ghost2, "ghost");
      if (fx && s.projectile) drawFlight(c, g2, s, fx, reduced);
      if (s.projectile && s.gear.trail != null) {
        const { aim: angle2, u } = s.projectile;
        drawTrail(c, s.gear.trail, (f) => arrowPath(g2, angle2, f), u, t, clamp(g2.unit / 390, 0.8, 1.65), reduced, false);
      }
      festival(g2, s, t, aim, time2);
    }
    if (fx && aim !== null) drawDraft(c, g2, s, fx, chargeAge, reduced);
    archer(g2, home2, t, s);
    if (fx && aim !== null) drawCharge(c, g2, s, fx, chargeAge, aim, reduced);
    if (!home2 && s.projectile) line2(g2, s.projectile.aim, "shot", s.projectile.u, s.gear.arrow, fx);
    if (!home2 && s.ward && time2 - s.ward.at < 1.15) {
      const w = s.ward;
      drawWard(c, g2, s, w.fx, time2 - w.at, w.kind, w.result, reduced);
    }
    if (!reduced && won2 && !fx && Math.floor(time2 * 1.5) !== Math.floor((time2 - dt) * 1.5)) {
      burst({ x: g2.w * (0.16 + 0.68 * Math.random()), y: g2.h * (0.19 + 0.32 * Math.random()) }, g2.unit * 0.14, [gold4, "#f9643c", "#55cded"][Math.floor(Math.random() * 3)], true);
    }
    effects(dt);
    c.drawImage(field2, 0, 0, g2.w, g2.h);
  }
  return { draw: draw3, resize: resize2, burst, link: (a, b) => glint(a, a.r, gold4, b) };
}
function weather(c, g2, kind, t) {
  const { w, h, unit } = g2;
  const snow = kind === "snow", rain = kind === "rain";
  const drifting = ["wind", "sand", "grass", "water"].includes(kind);
  const count2 = snow ? 107 : rain ? 146 : drifting ? 52 : 25;
  const dx2 = kind === "water" ? 0.016 : rain ? -0.21 : snow ? 0.04 : drifting ? 0.24 : 0.056;
  const dy = rain ? 0.87 : snow ? 0.092 : drifting ? 0 : 0.08;
  const size = unit / 610;
  c.save();
  for (let i = 1; i <= count2; i++) {
    const k = 0.53 + i * 177 % 31 / 32;
    const x = ((i * 0.431 + t * dx2 * k + Math.sin(i + t * 0.6) * 0.014) % 1 + 1) % 1 * w;
    const y = (i * 0.8953 + t * dy * k + Math.cos(i + t * 0.43) * 0.016) % 1 * h;
    c.globalAlpha = (0.29 + Math.cos(i) * 0.15) * clamp((h - y) / (h * 0.25));
    if (snow) ellipse(c, x, y, k * 2.36 * size, k * 2.36 * size, "#fff");
    else if (rain) ray(c, { x, y }, { x: x - 5 * size, y: y + 17 * size }, "#c7ecfc", 0.9);
    else if (drifting) {
      if (y > h * 0.21 && y < h * 0.81) ray(c, { x, y }, { x: x + size * 16 * k, y: y + (kind === "water" ? 0 : Math.sin(i) * 3) }, kind === "sand" ? "#ffc577" : "#fff2be", 1.2);
    } else {
      c.save();
      c.translate(x, y);
      c.rotate(i + t * k);
      ellipse(c, 0, 0, 6 * size * k, 2.88 * size, k > 1 && kind === "confetti" ? "#ee3713" : kind === "bamboo" ? "#c6ee63" : "#ffca39");
      c.restore();
    }
  }
  c.restore();
}

// atlas-art.mjs
var RELIC_RECTS = [
  [20, 12, 165, 161],
  [200, 22, 177, 144],
  [388, 20, 180, 146],
  [592, 20, 170, 146],
  [784, 0, 174, 178],
  [982, 20, 146, 145],
  [1155, 8, 185, 172],
  [1360, 20, 160, 146],
  [32, 180, 128, 159],
  [196, 180, 172, 160],
  [387, 188, 178, 150],
  [596, 180, 155, 158],
  [778, 184, 165, 155],
  [968, 178, 170, 163],
  [1170, 187, 163, 151],
  [1355, 178, 160, 164],
  [28, 344, 139, 166],
  [222, 346, 153, 166],
  [418, 340, 148, 181],
  [607, 340, 147, 181],
  [786, 352, 152, 162],
  [971, 342, 173, 179],
  [1170, 346, 135, 174],
  [1353, 340, 167, 181],
  [17, 528, 155, 156],
  [192, 528, 190, 165],
  [399, 528, 178, 159],
  [592, 530, 164, 160],
  [770, 526, 190, 166],
  [968, 532, 184, 156],
  [1170, 523, 147, 169],
  [1353, 520, 172, 178],
  [10, 698, 186, 155],
  [208, 703, 164, 137],
  [410, 694, 151, 150],
  [588, 700, 170, 140],
  [777, 695, 168, 151],
  [976, 700, 164, 143],
  [1169, 694, 144, 155],
  [1357, 700, 157, 141],
  [12, 853, 166, 156],
  [193, 850, 180, 157],
  [384, 850, 184, 166],
  [588, 850, 170, 168],
  [764, 845, 198, 171],
  [969, 845, 184, 165],
  [1180, 835, 123, 178],
  [1343, 845, 185, 167]
];

// camp-story.mjs
var STORY_ID = "warm-return";
var STORY_CHOICES = {
  supper: { label: "先备热饭", task: "击碎一只旧空坛", kind: "jar", gift: "relic-0-4", giftName: "红绳葫芦", ending: "老周把一只红绳葫芦挂到饭棚前。往后晚归的人，远远就知道这里还有热饭。" },
  lantern: { label: "先留归灯", task: "射断一处旧灯绳", kind: "rope", gift: "relic-2-2", giftName: "灯穗结", ending: "老周把灯穗系在饭棚的新灯下。往后暮色落下，这盏灯总替归人留着。" }
};
function storyState(p) {
  return p.stories?.[STORY_ID] || { stage: "new", choice: null, count: 0 };
}
function chooseStory(p, choice) {
  if (!STORY_CHOICES[choice] || storyState(p).stage !== "new") return false;
  p.stories ?? (p.stories = {});
  p.stories[STORY_ID] = { stage: "first", choice, count: 0, startedAt: Date.now() };
  return true;
}
function storyShot(p, result, kind) {
  const state2 = storyState(p);
  if (!result.hit || !["first", "second"].includes(state2.stage)) return false;
  const expected = state2.stage === "first" ? STORY_CHOICES[state2.choice]?.kind : "disc";
  if (kind !== expected && !(expected === "jar" && result.brokenJars > 0) && !(state2.stage === "second" && kind === "gate")) return false;
  state2.count++;
  const goal = state2.stage === "first" ? 1 : 2;
  if (state2.count >= goal) {
    state2.stage = state2.stage === "first" ? "first-ready" : "reward";
    state2.count = 0;
  }
  return true;
}
function advanceStory(p) {
  const state2 = storyState(p);
  if (state2.stage !== "first-ready") return false;
  state2.stage = "second";
  state2.count = 0;
  return true;
}
function claimStory(p) {
  const state2 = storyState(p);
  if (state2.stage !== "reward") return false;
  const choice = STORY_CHOICES[state2.choice], a = account(p), receipt = "story-" + STORY_ID;
  if (a.receipts[receipt]) {
    state2.stage = "complete";
    return false;
  }
  a.receipts[receipt] = true;
  a.balance += 100;
  a.earned += 100;
  a.ledger.unshift({ id: receipt, label: "归营热饭 · 老周谢礼", amount: 100, at: Date.now() });
  a.ledger = a.ledger.slice(0, 60);
  p.loot ?? (p.loot = {});
  p.loot[choice.gift] = (p.loot[choice.gift] || 0) + 1;
  state2.stage = "complete";
  state2.completedAt = Date.now();
  return true;
}

// v8/supply.mjs
function node(tag2, cls = "", text = "") {
  const e = document.createElement(tag2);
  if (cls) e.className = cls.split(" ").map((c) => "ks-" + c).join(" ");
  if (text !== "") e.textContent = text;
  return e;
}
var box = (cls, text) => node("div", cls, text);
var tag = (cls, text) => node("span", cls, text);
function action(text, fn, primary = false) {
  const b = node("button", primary ? "act buy" : "act", text);
  b.type = "button";
  b.disabled = !fn;
  if (fn) b.onclick = fn;
  return b;
}
function tabs(ctx, section, items2) {
  const t = box("tabs");
  const active = items2.find(([id]) => id === ctx.sub)?.[0] || items2[0][0];
  for (const [id, name] of items2) {
    const b = node("button", "tab", name);
    b.type = "button";
    b.setAttribute("aria-pressed", String(id === active));
    b.onclick = () => ctx.open(section, id);
    t.append(b);
  }
  return t;
}
function write(ctx, apply, notice, show) {
  const ok = ctx.change((profile) => {
    migratePay(profile);
    migrateQuestTools(profile);
    return apply(profile);
  });
  if (ok) {
    if (show) ctx.pageant.open(show);
    else ctx.toast(notice);
  }
}
var emblems = {
  health: "M12 21C9 18 2 13 2 8A5.5 5.5 0 0 1 12 5A5.5 5.5 0 0 1 22 8C22 13 15 18 12 21Z",
  bounce: "M12 2L21 5L20 13Q19 18 12 22Q5 18 4 13L3 5ZM12 5L6 7L7 13Q7 16 12 19Z",
  blast: "M13 1Q13 6 17 10L19 7Q24 16 16 21Q19 16 13 12Q13 15 10 17Q8 19 10 22Q1 19 4 9L7 12Q7 8 10 6Z"
};
function defenses(copy) {
  const values = defense(copy), root = box("defenses");
  for (const [key2, label, sub] of [["health", "生命", "每关恢复"], ["bounce", "防反弹"], ["blast", "防爆炸"]]) {
    const m = box("stat " + key2), line2 = box("statline");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path4 = document.createElementNS(svg.namespaceURI, "path");
    path4.setAttribute("d", emblems[key2]);
    svg.append(path4);
    line2.append(svg, tag("statname", label), tag("value", values[key2]));
    m.append(line2, tag("timing", sub || "格挡 " + (BLOCK_TIME + values[key2 + "Time"]).toFixed(2) + " 秒"));
    root.append(m);
  }
  return root;
}
function rack(ctx, copy, slot) {
  const grid = box("rack"), active = loadout2(copy);
  grid.setAttribute("role", "group");
  grid.setAttribute("aria-label", "选择装备部位");
  for (const [key2, label] of Object.entries(SLOT_NAMES2)) {
    const goods = GOODS2.filter((g2) => g2.slot === key2);
    const worn = goods.find((g2) => active[g2.id]);
    const b = node("button", worn ? "slot occupied" : "slot");
    b.type = "button";
    b.dataset.slot = key2;
    b.setAttribute("aria-pressed", String(slot === key2));
    b.title = label + " · " + (worn ? worn.name + " " + chinese[active[worn.id] - 1] + "阶" : "未装备");
    b.setAttribute("aria-label", b.title);
    b.onclick = () => ctx.open("supply", key2, ctx.host.scrollTop);
    b.append(gearIcon((worn || goods[0]).id, 68), tag("slotlabel", label));
    grid.append(b);
  }
  return grid;
}
var markings = {
  steady: "青玉裹金，弓弦慢收，留一息瞄准。",
  swift: "朱漆为骨，凤羽护梢，利在快发。",
  wind: "蓝翎压尾，逆风不易偏出靶心。",
  broad: "阔刃镶金，贴着靶边也能得分。",
  guard: "铜云压腕，稳住拉弓的手。",
  scale: "鳞片层叠，箭回头时，抬臂相迎。",
  saddle: "厚革贴鞍，纵马时仍能稳住准头。",
  cloud: "金鹤衔玉，平地御风，马上减震。",
  mail: "双兽衔肩，飞来的断箭难穿连鳞。",
  plate: "狮首镇胸，铁叶挡住墨灯的碎片。",
  helm: "银盔覆颈，多挨一下也能再开弓。",
  plume: "赤翎先动，早一瞬察觉爆炸。"
};
function inspect(ctx, id) {
  const modal = node("dialog", "inspect");
  const top = box("inspectbar"), index = tag("folio");
  const close = node("button", "dismiss", "关闭");
  const hero = box("museum"), prev = node("button", "prev", "‹"), next = node("button", "next", "›");
  const desc = box("details"), heading = node("h2", "weapon"), legend = box("inscription");
  const stats = box("ranks"), go = node("button", "jump"), wear = node("button", "wear");
  let i = GOODS2.findIndex((g2) => g2.id === id);
  function render() {
    const g2 = GOODS2[i], a = ctx.p.armory, lv = a?.items?.[g2.id] || 0;
    const name = SLOT_NAMES2[g2.slot];
    modal.setAttribute("aria-label", g2.name + " · 军需图录");
    index.textContent = "军需图录　" + name + "　" + (i + 1) + " / " + GOODS2.length;
    hero.replaceChildren(gearIcon(g2.id, 330), prev, next);
    heading.textContent = g2.name;
    legend.textContent = markings[g2.id];
    stats.replaceChildren();
    for (let n = 1; n <= 3; n++) {
      const row2 = box("line" + (n === lv ? " owned" : ""));
      row2.append(tag("level", chinese[n - 1] + "阶"), tag("effecttext", effectText(g2.id, n)));
      stats.append(row2);
    }
    wear.textContent = lv ? "重看亮相" : "试穿预览";
    wear.onclick = () => ctx.pageant.open({ mode: "equip", id: g2.id, repeat: !!lv, preview: !lv });
    go.textContent = (lv ? "查看配装" : "前往军需") + " · " + (lv ? a.equipped?.[g2.slot] === g2.id ? "已装备" : chinese[lv - 1] + "阶" : g2.price + " 文");
    go.onclick = () => {
      modal.close();
      ctx.open("supply", g2.slot);
      ctx.host.querySelector('[data-good="' + g2.id + '"]').scrollIntoView({ block: "nearest" });
    };
  }
  function turn(step2) {
    i = (i + step2 + GOODS2.length) % GOODS2.length;
    render();
    (step2 < 0 ? prev : next).focus({ preventScroll: true });
  }
  close.onclick = () => modal.close();
  prev.onclick = () => turn(-1);
  next.onclick = () => turn(1);
  prev.setAttribute("aria-label", "上一件装备");
  next.setAttribute("aria-label", "下一件装备");
  top.append(index, close);
  const controls = box("inspectactions");
  controls.append(wear, go);
  desc.append(heading, legend, stats, controls);
  modal.append(top, hero, desc);
  modal.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      turn(e.key === "ArrowLeft" ? -1 : 1);
    }
  });
  modal.addEventListener("close", () => modal.remove(), { once: true });
  let x;
  hero.addEventListener("touchstart", (e) => {
    x = e.touches[0]?.clientX;
  }, { passive: true });
  hero.addEventListener("touchend", (e) => {
    const dx2 = e.changedTouches[0]?.clientX - x;
    if (Math.abs(dx2) > 45) turn(dx2 < 0 ? 1 : -1);
  }, { passive: true });
  document.body.append(modal);
  render();
  modal.showModal();
}
function showcase(ctx, id, lv, on) {
  const stage = box("display"), image = node("img", "dais");
  image.src = ctx.art("assets/treasury.webp");
  image.alt = "";
  image.draggable = false;
  stage.tabIndex = 0;
  stage.setAttribute("role", "button");
  stage.setAttribute("aria-label", "放大查看" + GOODS2.find((g2) => g2.id === id).name);
  stage.onclick = () => inspect(ctx, id);
  stage.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      inspect(ctx, id);
    }
  };
  stage.append(image, gearIcon(id, 200), tag("look", "＋"));
  if (lv) stage.append(tag("rank", chinese[lv - 1] + "阶"));
  if (on) stage.append(tag("wearing", "已装备"));
  return stage;
}
function attribute(id, lv) {
  const pane = box("attributes");
  for (const line2 of effectText(id, lv || 1).split(" · ")) {
    const effect = box("effect"), space = line2.indexOf(" ");
    effect.append(tag("property", line2.slice(0, space)), tag("boost", line2.slice(space + 1)));
    pane.append(effect);
  }
  if (lv && lv < 3) {
    const next = effectText(id, lv + 1).split(" · ").map((x) => x.slice(x.indexOf(" ") + 1));
    pane.append(box("next", "强化后 " + next.join(" / ")));
  }
  return pane;
}
function stock(ctx, copy) {
  const a = copy.armory, slot = Object.keys(SLOT_NAMES2).includes(ctx.sub) ? ctx.sub : "bow";
  const root = box("armory"), grid = box("goods"), caption = box("caption");
  const equipped = Object.keys(loadout2(copy)).length;
  const tryOn = node("button", "tryon", "全套试穿 ›");
  tryOn.onclick = () => ctx.pageant.open({ mode: "fit" });
  caption.append(tag("captiontitle", "已装备 " + equipped + " / " + Object.keys(SLOT_NAMES2).length), tryOn);
  root.append(defenses(copy), caption, rack(ctx, copy, slot), grid);
  for (const g2 of GOODS2.filter((g3) => g3.slot === slot)) {
    const id = g2.id, lv = a.items[id] || 0, on = a.equipped[slot] === id && lv > 0;
    const row2 = box(on ? "item worn" : "item"), info = box("iteminfo");
    row2.dataset.good = id;
    info.append(tag("name", g2.name), attribute(id, lv));
    row2.append(showcase(ctx, id, lv, on), info);
    const controls = box("controls");
    if (lv) controls.append(action(on ? "卸下" : "装备", () => write(ctx, (x) => equip(x, id), g2.name + (on ? "已卸下" : "已装备"), on ? null : { mode: "equip", id })));
    const cost = lv ? upgradePrice(lv) : g2.price;
    if (cost) {
      const verb = lv ? "强化" : "购入", enough = a.balance >= cost;
      const apply = (x) => lv ? x.armory.items[id] === lv && upgrade2(x, id) : buy2(x, id);
      const b = action(verb + " " + cost + "文", enough ? () => write(ctx, apply, lv ? g2.name + "升至" + chinese[lv] + "阶" : "已购入并装备" + g2.name, { mode: lv ? "upgrade" : "buy", id }) : null, true);
      b.setAttribute("aria-label", verb + g2.name + "，" + cost + " 文");
      if (!enough) b.title = "还差 " + (cost - a.balance) + " 文";
      controls.append(b);
    } else controls.append(tag("max", "已满阶"));
    row2.append(controls);
    grid.append(row2);
  }
  const drills = box("drills");
  drills.append(box("drill", "身甲自带弓光、箭迹与格挡特效。镇岳配赤翎盔，玄鳞配明光盔，再穿任一护腕即可显现完整特效。"));
  drills.append(box("drill", "主线第八关起，墨灯爆炸，木盾反弹。点画面格挡，没挡住时护甲替你承伤。"));
  for (const [practice, label] of [[7, "试挡爆炸"], [13, "试挡反弹"]]) {
    const b = action(label, () => ctx.play({ practice, drill: true }));
    b.dataset.drill = practice;
    drills.append(b);
  }
  root.append(drills);
  return root;
}
function fitting(ctx, copy) {
  const root = box("fit");
  const metrics = box("metrics");
  for (const line2 of loadoutSummary2(copy)) {
    const [key2, n] = line2.split(" ");
    const m = box("metric");
    m.append(tag("sub", key2), tag("number", n));
    metrics.append(m);
  }
  root.append(defenses(copy), metrics, box("explain", "数值为主线当前配装合计，负值表示减慢或减轻。"));
  const can = unlockArrows(copy);
  const active = can.includes(copy.arrow) ? copy.arrow : "standard";
  const choices = box("arrows");
  for (const [key2, arr] of Object.entries(ARROWS)) {
    const use = active === key2;
    const ready2 = can.includes(key2);
    const b = action(arr.name, ready2 && !use ? () => write(ctx, (x) => {
      if (!unlockArrows(x).includes(key2)) return false;
      x.arrow = key2;
      return true;
    }, "已换用" + arr.name) : null);
    b.classList.toggle("ks-picked", use);
    b.append(node("small", "sub", !ready2 ? key2 === "light" ? "首回后解锁" : "第三回后解锁" : use ? "已装备" : "换用"));
    b.title = arr.note;
    choices.append(b);
  }
  root.append(choices, box("explain", ARROWS[active].name + " · " + ARROWS[active].note));
  const list = box("presets");
  for (const preset of PRESETS2) {
    const row2 = box("preset");
    const text = box("iteminfo");
    const selected = presetItems(copy, preset.id);
    const owned2 = GOODS2.filter((g2) => selected.includes(g2.id));
    const arrow = can.includes(preset.arrow) ? preset.arrow : "standard";
    const names = owned2.map((g2) => g2.name).concat(ARROWS[arrow].name);
    const ready2 = owned2.length > 0 || can.includes(preset.arrow);
    text.append(tag("name", preset.name), box("desc", preset.note), box("desc", ready2 ? names.join(" · ") : "先购入" + GOODS2.find((g2) => g2.id === preset.items[0]).name));
    row2.append(text, action("换装", ready2 ? () => write(ctx, (x) => equipPreset2(x, preset.id), "已换用" + preset.name + "配装", { mode: "preset", name: preset.name + "配装", mounted: owned2.some((g2) => g2.slot === "mount") }) : null, true));
    list.append(row2);
  }
  root.append(box("subtitle", "一键换装"), box("explain", "按下方清单更换全套器材，未列出的装备将卸下。"), list);
  return root;
}
function ledger(a) {
  const root = box("ledger");
  root.append(box("desc", "主线首过每关 40 文，首次通章另得 80 文，首次三星再得 60 文。每份委托赏 60 文。集齐一套可领 180 文。"));
  if (!a.ledger.length) root.append(box("blank", "尚无收支，完成第一关可得 40 文。"));
  for (const row2 of a.ledger) {
    const item = box("entry");
    item.append(tag("line", row2.label), tag(row2.amount > 0 ? "plus" : "minus", (row2.amount > 0 ? "+" : "") + row2.amount + " 文"));
    root.append(item);
  }
  return root;
}
function renderSupply(ctx) {
  const { host, p, sub } = ctx;
  const copy = JSON.parse(JSON.stringify(p));
  migratePay(copy);
  migrateQuestTools(copy);
  const a = copy.armory;
  const root = box("page");
  const head = box("funds");
  const amount = box("amount");
  amount.append(tag("coin"), tag("sub", "军饷"), tag("number", a.balance), tag("sub", "文"));
  head.append(amount, tag("sub", "累计所得 " + a.earned + " 文"));
  root.append(head, tabs(ctx, "supply", [["goods", "军需装备"], ["fit", "搭配方案"], ["ledger", "收支账簿"]]));
  if (sub === "ledger") root.append(ledger(a));
  else if (sub === "fit") root.append(fitting(ctx, copy));
  else root.append(stock(ctx, copy));
  host.append(root);
}
var npcRow = { cook: 0, coach: 1, guard: 2, scribe: 3 };
function portrait(art3, q, pose) {
  const row2 = npcRow[q.id.replace(/2$/, "")];
  const y = [0, 300, 620, 925][row2], h = [300, 320, 305, 329][row2];
  const face2 = box("portrait"), image = node("img", "npc");
  image.alt = "";
  image.src = art3("art/npc-actions-v5.webp");
  face2.style.aspectRatio = "313.5 / " + h;
  image.style.top = -y / h * 100 + "%";
  image.style.left = -pose * 100 + "%";
  face2.append(image);
  return face2;
}
var missions = Array.from({ length: 60 }, (_, i) => level(i));
function matches(m, q) {
  if (q.kind === "mounted") return +m.mounted;
  if (q.kind === "perfect") return 1;
  return m.kinds.filter((k) => k === q.kind).length;
}
function destination(p, q, need) {
  const start = p.progress?.complete ? 60 : p.progress?.mission || 0;
  const current = Math.floor(start / 5), replay = p.v8?.replay;
  const next = missions.find((m) => m.index >= start && matches(m, q));
  const candidates = [];
  for (let c = 0; c < 12; c++) {
    if (!chapterUnlocked(p, c)) continue;
    const from = replay?.chapter === c ? replay.index : c * 5;
    const rows = missions.slice(from, c * 5 + 5).filter((m) => matches(m, q));
    if (!rows.length) continue;
    const capacity = rows.reduce((n, m) => n + matches(m, q), 0);
    candidates.push({ chapter: c, target: rows[0], count: Math.min(need, capacity) });
  }
  candidates.sort((a, b) => b.count - a.count || a.chapter - b.chapter);
  const best2 = candidates.find((c) => c.chapter === replay?.chapter) || candidates[0];
  const mainCount = missions.slice(start, (current + 1) * 5).reduce((n, m) => n + matches(m, q), 0);
  if (next && (!best2 || mainCount >= best2.count)) {
    return { text: "继续主线", opts: {}, target: next };
  }
  if (best2) return { text: (replay?.chapter === best2.chapter ? "续战" : "再战") + "第" + chinese[best2.chapter] + "回", opts: { chapter: best2.chapter }, target: best2.target };
  if (replay && chapterUnlocked(p, replay.chapter)) {
    const first = missions.find((m) => m.chapter === replay.chapter && matches(m, q));
    if (first) return { text: "重开第" + chinese[replay.chapter] + "回", opts: { chapter: replay.chapter, fresh: true }, target: first };
  }
  return null;
}
function questCard(ctx, q) {
  const { p, play: play2, icon: icon2, art: art3, scenery: scenery2 } = ctx;
  const key2 = q.id, s = p.quests?.[key2], count2 = s?.count || 0;
  const done = s?.claimed, ready2 = !done && count2 >= q.goal, unlocked = questAvailable(p, q);
  const item = TRINKETS.find((i) => i.id === q.gift);
  const row2 = box("task" + (ready2 ? " ready" : ""));
  row2.dataset.quest = key2;
  const scene = box("taskhead");
  const chapter = { cook: 0, guard: 1, coach: 3, scribe: 2 }[key2.replace(/2$/, "")];
  const who = box("who");
  who.append(tag("by", q.npc), tag("name", q.title));
  scene.append(scenery2(chapter), box("shade"), portrait(art3, q, done || ready2 ? 3 : s ? 2 : 0), who);
  const status2 = !unlocked ? "待解锁" : done ? "已领取" : ready2 ? "可领取" : s ? "进行中" : "可接取";
  scene.append(tag("state", status2));
  const body2 = box("taskbody");
  const story = key2 === "guard" ? "替晚归的弟兄点亮两盏朱灯。" : q.story;
  body2.append(box("story", story));
  const gift = box("gift");
  gift.append(icon2(item.id, 38));
  const details = box("iteminfo");
  details.append(box("desc", "军饷 60 文 · " + item.name), box("sub", "称号「" + q.reward + "」"));
  gift.append(details);
  body2.append(gift);
  const bottom = box("footer");
  const progress = box("progress");
  const meter = node("progress", "meter");
  meter.max = q.goal;
  meter.value = count2;
  meter.setAttribute("aria-label", q.title);
  progress.append(tag("sub", count2 + " / " + q.goal), meter);
  bottom.append(progress);
  if (!unlocked) {
    const required = QUESTS.find((x) => x.id === q.requires);
    bottom.append(tag("sub", "完成「" + required.title + "」后开启"));
  } else if (done) {
    const worn = p.equipped === q.reward;
    bottom.append(action(worn ? "称号已佩戴" : "佩戴称号", worn ? null : () => write(ctx, (x) => {
      if (!x.quests?.[key2]?.claimed) return false;
      x.equipped = q.reward;
      return true;
    }, "已佩戴「" + q.reward + "」")));
  } else if (!s) {
    bottom.append(action("接下委托", () => write(ctx, (x) => {
      if (!questAvailable(x, q) || x.quests?.[key2]) return false;
      x.quests ?? (x.quests = {});
      x.quests[key2] = { count: 0, claimed: false };
      return true;
    }, "已接下「" + q.title + "」"), true));
  } else if (ready2) {
    bottom.append(action("领取谢礼", () => write(ctx, (x) => {
      const task = x.quests?.[key2];
      if (!questAvailable(x, q) || !task || task.claimed || !(task.count >= q.goal)) return false;
      if (!questPay(x, key2)) return false;
      task.claimed = true;
      x.loot ?? (x.loot = {});
      x.loot[q.gift] = (x.loot[q.gift] || 0) + 1;
      return true;
    }, "军饷 +60 文 · " + item.name + " · " + q.reward), true));
  } else {
    const dest = destination(p, q, q.goal - count2);
    if (dest) {
      const b = action(dest.text, () => play2(dest.opts), true);
      b.title = "目标在第 " + (dest.target.index + 1) + " 关";
      bottom.append(b);
      progress.firstChild.textContent += "　·　第" + (dest.target.index + 1) + "关";
    } else bottom.append(tag("sub", "继续历练"));
  }
  body2.append(bottom);
  row2.append(scene, body2);
  return row2;
}
function renderInvitation(ctx) {
  const letter = box("page");
  letter.append(questCard(ctx, QUESTS.find((q) => q.id === "cook")));
  ctx.host.append(letter);
}
function renderQuests(ctx) {
  const { host, p, sub } = ctx;
  const root = box("page");
  const done = QUESTS.filter((q) => p.quests?.[q.id]?.claimed);
  const active = QUESTS.filter((q) => p.quests?.[q.id] && !p.quests[q.id].claimed);
  const list = sub === "active" ? active : sub === "done" ? done : QUESTS;
  root.append(tabs(ctx, "quests", [["all", "全部 " + QUESTS.length], ["active", "已接 " + active.length], ["done", "已领 " + done.length]]));
  const grid = box("tasks");
  for (const q of list) grid.append(questCard(ctx, q));
  root.append(box("explain", "接下后，主线和再战都计进度。练习和限箭不计。"), grid);
  if (!list.length) root.append(box("blank", sub === "active" ? "尚未接下委托" : "尚未领取谢礼"), action("查看全部", () => ctx.open("quests", "all")));
  host.append(root);
}

// v8/village.mjs
var byId = new Map(TRINKETS.map((it) => [it.id, it]));
var state = /* @__PURE__ */ new WeakMap();
var scenes = ["杏叶炊烟", "秋日营门", "竹林听泉", "草原牧歌", "飞鸿山口", "大漠残阳", "烽烟夜雨", "连山古堡", "雪满边城", "将坛春旗", "江岸归帆", "万家灯火"];
var labels3 = ["随身佩物", "帐中左座", "帐中右座"];
function el(tag2, cls, text) {
  const n = document.createElement(tag2);
  n.className = "village-" + cls;
  if (text != null) n.textContent = text;
  return n;
}
function button3(cls, label, fn, text) {
  const b = el("button", cls, text);
  b.type = "button";
  b.setAttribute("aria-label", label);
  b.onclick = fn;
  return b;
}
var litScene = (p, i) => i === 0 || chapterUnlocked(p, i - 1) || p.bestChapters?.[i - 1]?.stars > 0;
function display(p) {
  const ids = [p.keepsake, p.v8?.village?.extras?.[0], p.v8?.village?.extras?.[1]];
  return ids.map((id, i) => byId.has(id) && p.loot?.[id] > 0 && ids.indexOf(id) === i ? id : null);
}
var curtains = `<svg class="village-wing" viewBox="0 0 240 250" preserveAspectRatio="none" aria-hidden="true">
 <path fill="#200f17" d="M0 0H240Q94 41 66 116L61 133Q91 183 86 250H0Z"/>
 <path fill="#9d3422" d="M0 0H238Q91 36 57 118L57 138Q94 205 76 250H0Z"/>
 <path fill="#67201c" d="M176 0Q90 32 52 125Q85 177 55 250H36Q60 183 44 126Q56 51 122 0Z"/>
 <path fill="#471821" d="M0 0H67Q38 94 42 124Q18 196 23 250H0Z"/>
 <path fill="#c0492b" d="M91 0H111Q63 27 46 115Q53 34 91 0M55 134Q84 196 62 250H70Q91 206 55 134"/>
 <path fill="none" stroke="#d89149" stroke-width="2" d="M231 0Q87 38 58 119M209 0Q83 41 54 119M54 129Q91 187 75 250"/>
 <g stroke="#ac772f" stroke-width="2" fill="#ecb965"><path d="M6 112L65 120V130L6 126Z"/><path d="M6 118L59 124L86 147" fill="none"/><path d="M85 145L95 151L88 158L79 151Z"/><path d="M87 159L76 184L96 183Z"/></g>
</svg>`;
var lamp2 = `<svg class="village-lamp" viewBox="0 0 46 120" aria-hidden="true">
 <path stroke="#482213" stroke-width="2" d="M23 0V37"/>
 <path fill="#413026" d="M16 32H30L36 40H10Z"/>
 <ellipse cx="23" cy="60" rx="21" ry="24" fill="#ad2b10" stroke="#752307" stroke-width="2"/>
 <ellipse cx="23" cy="59" rx="16" ry="22" fill="#ec5513"/>
 <ellipse cx="23" cy="59" rx="9" ry="22" fill="#ffa628"/>
 <path fill="#fff1a7" d="M23 47L31 59L23 70L15 59Z"/>
 <path stroke="#882a18" stroke-width="2" fill="none" d="M15 36Q-1 60 15 82M31 36Q47 60 31 82"/>
 <path fill="#b6391a" d="M21 84H25L28 114L23 111L17 114Z"/>
 <path stroke="#5c3417" stroke-width="1.2" fill="#ffcb6c" d="M10 36H36V41H10ZM11 79H35V84H11ZM23 85L28 90L23 95L18 90Z"/>
</svg>`;
function renderVillage({ host, p, change, icon: icon2, open: open2, toast, chapters: chapters3, scenery: scenery2 }) {
  const unlocked = scenes.map((_, i) => i).filter((i) => litScene(p, i));
  const bg = unlocked.includes(p.v8?.village?.scene) ? p.v8.village.scene : unlocked.at(-1);
  const ids = display(p), owned2 = TRINKETS.filter((t) => p.loot?.[t.id] > 0);
  const selection = state.get(host) || { slot: 0 };
  state.set(host, selection);
  const root = el("div", "room"), stage = el("div", "stage"), tray = el("div", "tray");
  host.append(root);
  root.append(stage, tray);
  const windowView = el("div", "view");
  windowView.append(scenery2(bg));
  const cloth = el("div", "cloth");
  cloth.setAttribute("aria-hidden", "true");
  cloth.innerHTML = curtains + curtains + lamp2 + lamp2;
  stage.append(windowView, cloth);
  const name = button3("name", "更换营地风景", () => choose2(-1), scenes[bg]);
  name.append(el("span", "swap", "换景"));
  stage.append(name);
  const row2 = el("div", "rack");
  const slots = ids.map((id, i) => {
    const item = byId.get(id);
    const cell = button3("slot", labels3[i] + " · " + (item?.name || "空位"), () => choose2(i));
    const spot = el("span", "spot");
    if (item) spot.append(icon2(id, 84));
    else spot.append(el("span", "add", "＋"));
    cell.append(spot, el("span", "stand"), el("span", "label", item?.name || ["随身佩物", "左座", "右座"][i]));
    if (i === 0 && item) cell.append(el("span", "seal", "佩"));
    row2.append(cell);
    return cell;
  });
  stage.append(row2);
  function update2(slot, id) {
    const before = ids[slot], other = ids.indexOf(id);
    const next = ids.slice();
    if (id && other >= 0) next[other] = before;
    next[slot] = id;
    const ok = change((profile) => {
      if (next.some((v) => v && !(profile.loot?.[v] > 0))) return false;
      profile.v8 ?? (profile.v8 = {});
      profile.v8.village = { ...profile.v8.village, extras: next.slice(1) };
      profile.keepsake = next[0];
    });
    if (ok) {
      host.scrollTop = 0;
      toast(!id ? "已收回收藏" : (other >= 0 ? "已换位 · " : slot === 0 ? "佩上了" : "已陈列 · ") + byId.get(id).name);
    }
  }
  function choose2(slot) {
    selection.slot = slot;
    const sceneryMode = slot < 0;
    slots.forEach((b, i) => b.setAttribute("aria-pressed", String(slot === i)));
    name.setAttribute("aria-pressed", String(sceneryMode));
    const title = el("div", "head");
    tray.replaceChildren(title);
    if (sceneryMode) {
      title.append(el("div", "title", "营外风景 · " + unlocked.length + " / 12"), button3("small", "返回陈列", () => choose2(0), "布置陈列"));
      const upcoming = unlocked.at(-1) + 1;
      if (upcoming < scenes.length) tray.append(el("p", "tip", "通关「" + chapters3[upcoming - 1][0] + "」，解锁「" + scenes[upcoming] + "」。"));
      const places = el("div", "places");
      for (const i of unlocked) {
        const b = button3("place", scenes[i], () => {
          if (i === bg) return;
          if (change((profile) => {
            if (!litScene(profile, i)) return false;
            profile.v8 ?? (profile.v8 = {});
            profile.v8.village = { ...profile.v8.village, scene: i };
          })) {
            host.scrollTop = 0;
            toast("移营 · " + scenes[i]);
          }
        });
        b.setAttribute("aria-pressed", String(i === bg));
        b.append(scenery2(i), el("span", "place-name", scenes[i]));
        places.append(b);
      }
      tray.append(places);
      return;
    }
    const current = byId.get(ids[slot]);
    title.append(el("div", "title", labels3[slot] + (current ? " · " + current.name : "")));
    if (current) title.append(button3("small", "收回" + current.name, () => update2(slot, null), "收回"));
    title.append(button3("small", "打开收藏", () => open2("loot"), "我的收藏"));
    const tip = !owned2.length ? "主线过一关，带回第一件藏品。" : current ? current.story : "点选下方藏品，摆进亮起的位置。";
    tray.append(el("p", "tip", tip));
    const list = el("div", "items");
    for (const item of owned2) {
      const i = ids.indexOf(item.id);
      const b = button3("item", item.name + (i < 0 ? "" : " · " + labels3[i]), () => i === slot ? choose2(slot) : update2(slot, item.id));
      b.setAttribute("aria-pressed", String(i === slot));
      b.append(icon2(item.id, 48), el("span", "caption", item.name));
      if (i >= 0) b.append(el("span", "seal", ["佩", "左", "右"][i]));
      list.append(b);
    }
    if (owned2.length) tray.append(list);
  }
  choose2(selection.slot);
}

// v8/quarters.mjs
var available = (p, id) => isComplete(p, id) && !isClaimed(p, id);
var hasGifts = (p) => TRAIL_NAMES.some((_, id) => available(p, id));
var portable = window.kaigongPortable;
var art2 = (file) => portable ? portable.images[file] : file;
var byId2 = new Map(TRINKETS.map((i) => [i.id, i]));
var el2 = (name, cls = "", text = "") => {
  const o = document.createElement(name);
  o.className = cls;
  o.textContent = text;
  return o;
};
var div = (c, t) => el2("div", c, t);
var button4 = (label, fn, c = "q-button") => {
  const b = el2("button", c, label);
  b.type = "button";
  b.onclick = fn;
  return b;
};
var stars = (n) => "★".repeat(n) + "☆".repeat(3 - n);
var best = (p, c) => p.bestChapters?.[c] || chapterScore(p.records || {}, c);
var earned = (p) => chapters.reduce((sum, _, i) => sum + (best(p, i)?.stars || 0), 0);
var owned = (p) => TRINKETS.filter((it) => p.loot?.[it.id] > 0);
var rank2 = (p) => Object.values(p.honors || {}).at(-1)?.rank || "新兵";
var secretNames = (ids) => ids?.map((id) => SECRETS.find((s) => s.id === id)?.name).filter(Boolean) || [];
var strips = /* @__PURE__ */ new Map();
function sprite(file) {
  if (!strips.has(file)) {
    const im = new Image();
    im.src = art2(file);
    strips.set(file, im);
  }
  return strips.get(file);
}
var masks2 = {
  19: "M607 348H650V340H754V521H607Z",
  23: "M1353 355H1425V340H1520V521H1353Z",
  38: "M1169 694H1313V832H1220V849H1169Z",
  46: "M1180 850H1220V835H1303V1013H1180Z"
};
function icon(id, size = 64) {
  const it = byId2.get(id);
  const wrap = el2("span", "q-icon");
  wrap.style.setProperty("--sz", size + "px");
  if (!it) {
    wrap.textContent = "藏";
    return wrap;
  }
  wrap.title = it.name;
  const i = TRINKETS.indexOf(it), image = sprite(it.art || "art/relics-v1.webp");
  const canvas = el2("canvas", "q-crop");
  canvas.width = canvas.height = Math.max(160, size * 2);
  wrap.append(canvas);
  const [x, y, w, h] = it.rect || RELIC_RECTS[i];
  const paint5 = () => {
    const ctx = canvas.getContext("2d"), k = canvas.width / Math.max(w, h);
    ctx.imageSmoothingQuality = "high";
    ctx.setTransform(k, 0, 0, k, (canvas.width - k * w) / 2 - k * x, (canvas.height - k * h) / 2 - k * y);
    if (masks2[i]) ctx.clip(new Path2D(masks2[i]));
    ctx.drawImage(image, x, y, w, h, x, y, w, h);
  };
  if (image.naturalWidth) paint5();
  else image.addEventListener("load", paint5, { once: true });
  return wrap;
}
function scenery(c) {
  const [sheet2, cell] = chapters[c][1].split(":");
  const file = cell != null ? "assets/" + sheet2 + ".webp" : sheet2 === "night" ? "assets/river-night.webp" : "art/camp-" + sheet2 + ".webp";
  const node2 = div("q-land"), img = el2("img");
  img.src = art2(file);
  img.alt = "";
  img.draggable = false;
  const cols = sheet2 === "land" ? 2 : 1, rows = cell == null ? 1 : 2, n = Number(cell || 0);
  img.style.cssText = "position:absolute;width:" + cols * 100 + "%;height:" + rows * 100 + "%;left:" + -n % cols * 100 + "%;top:" + -Math.floor(n / cols) * 100 + "%;max-width:none;object-fit:fill";
  const crop = div("q-cropper");
  crop.append(img);
  node2.append(crop);
  return node2;
}
function ribbon(text, cls = "") {
  return div("q-ribbon " + cls, text);
}
function row(...items2) {
  const n = div("q-row");
  n.append(...items2);
  return n;
}
function intro(title, detail) {
  const header = div("q-intro");
  header.append(el2("strong", "", title), el2("small", "", detail));
  return header;
}
function balances(node2, p, open2) {
  node2.replaceChildren();
  for (const [id, label, n] of [["stars", "星级", earned(p) + "/36"], ["supply", "军饷", (p.armory?.balance || 0) + " 文"], ["loot", "藏品", owned(p).length + "/56"]]) {
    const a = button4("", () => open2(id), "q-balance");
    if (id === "loot" && hasGifts(p)) a.classList.add("has-gift");
    a.title = label;
    a.setAttribute("aria-label", label + " " + n);
    a.dataset.to = id;
    a.innerHTML = '<i aria-hidden="true">' + (id === "stars" ? "★" : id === "loot" ? "藏" : "") + "</i>";
    a.append(el2("span", "", n));
    node2.append(a);
  }
}
function rewardRow(root, receipt, onLoot) {
  root.replaceChildren();
  if (!receipt) return;
  const names = secretNames(receipt.secrets), items2 = receipt.items || [];
  if (items2.length) {
    const strip = button4("", onLoot, "q-payout");
    strip.setAttribute("aria-label", "查看本回收获，共 " + items2.length + " 件");
    for (const id of items2.slice(0, 4)) strip.append(icon(id, 42));
    strip.append(el2("span", "", "收藏 · " + items2.length + " 件 ›"));
    root.append(strip);
  }
  if (names.length) root.append(div("q-achieved", "解锁 · " + names.join("　")));
}
function tally(p, c) {
  const score2 = best(p, c), limit = p.v8?.limitBest?.[c];
  return [score2 ? stars(score2.stars) + "　最佳 " + score2.shots + " 箭" : "☆☆☆", limit ? "限箭 " + stars(limit.stars) : ""].filter(Boolean).join("　");
}
function starMap({ host, p, play: play2, open: open2, sub, b }) {
  const c = Number.isInteger(sub) ? sub : Math.floor(b.index / 5);
  const active = chapterUnlocked(p, c);
  const info = best(p, c), h = HONORS[c];
  const r = p.v8?.receipts?.[c];
  host.append(intro("山河星图", earned(p) + " / 36 星 · 每五关评一次星"));
  const panel = div("q-map");
  const hero = div("q-landmark");
  hero.append(scenery(c), ribbon("第" + chinese[c] + "回"), div("q-map-title", chapters[c][0]), div("q-grade", tally(p, c)), div("q-caption", active ? h.join(" · ") : "通关授衔 · " + h[0]));
  const stats = div("q-stats");
  for (const [i, goal] of STAR_GOALS[c].entries()) {
    const pass = info?.checks?.[i];
    stats.append(div(pass ? "q-good" : "q-next", (pass ? "★  " : "☆  ") + goal));
  }
  const controls = row();
  if (active) {
    controls.append(button4("再战补星", () => play2({ chapter: c }), "q-button q-cta"));
  } else if (!b.complete && Math.floor(b.index / 5) === c) controls.append(button4("继续主线", () => play2({}), "q-button q-cta"));
  else controls.append(button4("试练本回", () => play2({ practice: c * 5 })));
  if (hasEdict(p, c)) controls.append(button4("重阅圣旨", () => openEdict(p, c), "q-link kg-reopen"));
  if (active || c === 0) controls.append(button4("限箭试炼", () => play2({ chapter: c, limit: true })));
  stats.append(controls);
  if (r) stats.append(button4("本回收获　" + r.pay + " 文 · " + r.items.length + " 件 ›", () => open2("loot", { receipt: c }), "q-link"));
  panel.append(hero, stats);
  host.append(panel);
  const list = div("q-chapters");
  for (const [i, [name]] of chapters.entries()) {
    const cell = button4("", () => open2("stars", i), "q-chapter" + (i === c ? " chosen" : ""));
    cell.dataset.chapterMap = i;
    cell.setAttribute("aria-label", "第" + chinese[i] + "回 · " + name + " " + (best(p, i)?.stars || 0) + " 星");
    cell.append(scenery(i), el2("span", "", name), el2("small", "", stars(best(p, i)?.stars || 0)));
    list.append(cell);
  }
  host.append(list);
}
var vistas = [0, 2, 1, 3, 8, 9, 11];
var specimens = [0, 6, 0, 7, 4, 2, 6];
function exhibit(item, p, large = false) {
  const vitrine = div("treasure-light" + (large ? " closeup" : ""));
  vitrine.dataset.rarity = item.rarity;
  const backdrop = el2("img", "treasure-hall");
  backdrop.src = art2("assets/treasury.webp");
  backdrop.alt = "";
  const orb = div("treasure-orb");
  orb.append(icon(item.id, large ? 200 : 146));
  vitrine.append(backdrop, orb);
  for (let i = 0; i < 7; i++) {
    const dust2 = el2("i", "treasure-spark");
    dust2.style.cssText = "--i:" + i + ";left:" + (8 + i * 17 % 37) + "%;top:" + (23 + i * 23 % 55) + "%";
    vitrine.append(dust2);
  }
  return vitrine;
}
function museum(ctx, groups4, openList) {
  const { host, p } = ctx, all = owned(p);
  const pinned = p.v8?.favorite;
  const latest = Object.keys(p.loot || {}).reverse().find((id2) => p.loot[id2] && byId2.has(id2));
  const id = (p.loot?.[pinned] && byId2.has(pinned) ? pinned : latest) || "relic-0-0";
  const featured = byId2.get(id);
  const showcase2 = button4("", () => openList({ id }), "museum-show");
  const info = div("museum-caption");
  info.append(
    el2("small", "", all.length ? pinned === id ? "镇阁之宝" : featured.group : "藏品预览"),
    el2("strong", "", featured.name),
    el2("span", "", all.length ? featured.rarity + " · 赏玩 ›" : "如何入藏 ›")
  );
  showcase2.append(exhibit(featured, p), info);
  host.append(showcase2);
  const nav = div("museum-sets");
  for (const g2 of groups4) {
    const a = button4("", () => openList({ group: g2.id }), "museum-case");
    a.dataset.set = g2.id;
    const img = g2.items[specimens[g2.id]];
    const track = div("museum-dots");
    for (let i = 0; i < 8; i++) track.append(el2("i", i < g2.count ? "filled" : ""));
    const caption = div("museum-name");
    caption.append(el2("strong", "", g2.name), el2("small", "", available(p, g2.id) ? "可领奖" : p.lootFocus === g2.id ? "下关寻宝" : g2.count === 8 ? "已集齐" : g2.count + " / 8"), track);
    a.append(scenery(vistas[g2.id]), caption, icon(img.id, 68));
    if (g2.count === 8) a.classList.add("museum-full");
    nav.append(a);
  }
  const cabinet = button4("", () => ctx.open("village"), "museum-case cabinet-link");
  const shown = [p.keepsake, ...p.v8?.village?.extras || []].filter((k) => p.loot?.[k]);
  const copy = div("museum-name");
  copy.append(el2("strong", "", "营地陈列"), el2("small", "", shown.length + " / 3　布置 ›"));
  const still = div("show-shelf");
  const items2 = shown.length ? shown : [featured.id];
  for (const id2 of items2.slice(0, 3)) still.append(icon(id2, 48));
  cabinet.append(scenery(0), copy, still);
  nav.append(cabinet);
  host.append(nav);
}
function decreeShelf({ host, p, pageant: pageant2 }) {
  const grid = div("decree-shelf");
  for (const [c, [rank3, grade]] of HONORS.entries()) {
    const won2 = hasEdict(p, c);
    const a = button4("", () => openEdict(p, c), "decree-volume");
    a.dataset.edict = c;
    a.disabled = !won2 && c !== 0;
    const copy = div("decree-rank");
    copy.append(el2("small", "", "第" + chinese[c] + "回 · " + grade), el2("strong", "", rank3));
    a.append(scenery(c), copy, el2("span", "", won2 ? "展卷 ›" : c === 0 ? "预览 ›" : "未受封"));
    const entry = div("decree-entry");
    entry.append(a);
    if (won2 || c === 0) {
      const replay = button4(won2 ? "重温晋封" : "预览授衔", () => pageant2.open({ mode: "honor", chapter: c, preview: !won2, repeat: won2 }), "decree-replay");
      replay.dataset.honor = c;
      entry.append(replay);
    }
    grid.append(entry);
  }
  host.append(grid);
}
function showTrail(ctx, g2) {
  const id = g2.id;
  ctx.show([{ type: "set", id }], { preview: !isComplete(ctx.p, id), repeat: isClaimed(ctx.p, id) });
}
function trailShelf(ctx, groups4) {
  const { host, p, show, change, toast } = ctx;
  const intro2 = div("trail-intro");
  intro2.append(el2("span", "", "每套集齐八件，得专属箭迹和 " + SET_PAY + " 文。"), button4("试看亮相", () => show(demonstration(), { preview: true }), "q-button"));
  const grid = div("trail-grid");
  for (const g2 of groups4) {
    const id = g2.id, unlocked = isClaimed(p, id), wearing = activeTrail(p) === id;
    const card = div("trail-card" + (wearing ? " on" : ""));
    card.dataset.trail = id;
    const title = button4(TRAIL_NAMES[id], () => ctx.open("loot", { group: id }), "trail-title");
    title.prepend(el2("small", "", g2.name + "　" + g2.count + "/8 ›"));
    title.append(el2("span", "", wearing ? "主线已装备" : unlocked ? "已领取 · " + g2.title : g2.count === 8 ? "可领 · " + SET_PAY + " 文" : "还差 " + (8 - g2.count) + " 件"));
    const area = div("trail-tools");
    area.append(button4(available(p, id) ? "领取套礼" : unlocked ? "重看" : "预览箭迹", () => showTrail(ctx, g2), "q-button" + (available(p, id) ? " q-cta" : "")));
    if (unlocked) area.append(button4(wearing ? "卸下" : "装备", () => {
      if (change((q) => equipTrail(q, wearing ? null : id))) toast(wearing ? "已恢复原有箭迹" : "已装备 · " + TRAIL_NAMES[id]);
    }, "q-button trail-toggle" + (wearing ? "" : " q-cta")));
    card.append(scenery(vistas[id]), title, area);
    grid.append(card);
  }
  host.append(intro2, grid);
}
function collection(ctx) {
  const { host, p, change, open: open2, toast, sub, b, play: play2 } = ctx;
  const state2 = sub && typeof sub === "object" ? sub : {};
  const { id, filter = "all", group, receipt } = state2;
  const it = byId2.get(id), n = p.loot?.[id] || 0;
  const dup = duplicateCount(p), groups4 = sets(p);
  const openList = (next) => open2("loot", next);
  const back = () => open2("loot", { ...state2, id: null }, state2.offset || 0);
  const focus = (g2) => {
    const active = g2.id === p.lootFocus;
    const btn2 = button4(active ? "取消寻宝" : "下关寻这套", () => {
      if (change((q) => {
        if (active) delete q.lootFocus;
        else q.lootFocus = g2.id;
      })) toast(active ? "已取消寻宝" : "下一关留意「" + g2.name + "」");
    }, "q-button seek-set");
    btn2.setAttribute("aria-pressed", String(active));
    return btn2;
  };
  if (it) {
    const tools = row(button4("‹ 返回收藏", back, "q-link"), el2("small", "", it.group + " · " + it.rarity));
    tools.classList.add("q-between");
    host.append(tools);
    const panel = div("q-item-detail");
    const relic = exhibit(it, p, true);
    const drawer = groups4.find((g2) => g2.name === it.group);
    const move2 = (dir) => openList({ ...state2, id: drawer.items[(drawer.items.indexOf(it) + dir + 8) % 8].id });
    for (const [dir, sign] of [[-1, "‹"], [1, "›"]]) {
      const turn = button4(sign, () => move2(dir), "museum-turn");
      turn.setAttribute("aria-label", dir === 1 ? "下一件" : "上一件");
      relic.append(turn);
    }
    const info = div("q-item-copy");
    info.append(ribbon(n ? "已得 " + n + " 件" : "预览 · 未入藏"), div("q-map-title", it.name), el2("p", "", n ? it.story : lootHint(it)));
    if (n) {
      if (EQUIPMENT[id]) {
        info.append(el2("p", "q-note", EQUIPMENT[id].note), button4(p.tool === id ? "卸下随身工具" : "装备此工具", () => {
          if (change((q) => {
            q.tool = q.tool === id ? null : id;
          })) toast(p.tool === id ? "工具已卸下" : "已装备 · " + it.name);
        }, "q-button q-cta"));
      }
      const a = row(button4(p.keepsake === id ? "收回佩物" : "设为佩物", () => {
        if (change((q) => {
          const old = q.keepsake || null;
          q.keepsake = old === id ? null : id;
          const slots = q.v8?.village?.extras;
          if (slots?.includes(id)) slots[slots.indexOf(id)] = old;
        })) toast(p.keepsake === id ? "佩物已收回" : "已佩上 · " + it.name);
      }), button4("布置营地", () => open2("village")));
      const pinned = p.v8?.favorite === id;
      const favorite = button4(pinned ? "撤下镇阁之宝" : "设为镇阁之宝", () => {
        if (change((q) => {
          q.v8 ?? (q.v8 = {});
          if (pinned) delete q.v8.favorite;
          else q.v8.favorite = id;
        })) toast(pinned ? "已撤下" : "已在收藏首页展出");
      }, "q-button favorite");
      favorite.setAttribute("aria-pressed", String(pinned));
      a.append(favorite);
      info.append(a);
    } else {
      if (!b.complete) {
        info.append(row(focus(drawer), button4("去历练", () => play2({}))), div("q-note", "下一关主线从这套中随机获得一件。"));
      }
      const swap = button4("用 3 件重复藏品换取", () => {
        if (change((q) => exchangeLoot(q, id, TRINKETS))) toast("新入藏 · " + it.name);
      }, "q-button q-cta");
      swap.disabled = dup < 3;
      info.append(el2("p", "q-note", "现有 " + dup + " 件重复藏品。兑换时每种保留一件。"), swap);
    }
    if (["稀有", "珍藏"].includes(it.rarity)) info.append(button4(n ? "重看亮相" : "预览亮相", () => ctx.show([{ type: "rare", id }], { preview: !n, repeat: !!n }), "q-link"));
    panel.append(relic, info);
    host.append(panel);
    return;
  }
  const records = p.v8?.receipts || {};
  const groupData = groups4[group];
  const head = intro("百宝收藏", owned(p).length + " / 56 件");
  head.classList.add("museum-head");
  const scrolls = HONORS.filter((_, i) => hasEdict(p, i)).length;
  const honors = button4("封赏圣旨 " + scrolls + "/12", () => openList({ filter: "edicts" }), "museum-edicts");
  head.append(honors);
  host.append(head);
  const tabs3 = div("q-filters");
  for (const [which, label] of [["all", "七套藏品"], ["owned", "已收藏"], ["missing", "待寻"], ["prizes", "套组礼"], ["marks", "秘藏"]]) {
    const item = button4(label, () => openList({ filter: which }), "q-filter" + (filter === which && receipt == null ? " chosen" : ""));
    item.dataset.filter = which;
    if (which === "prizes" && hasGifts(p)) item.classList.add("has-gift");
    tabs3.append(item);
  }
  const last2 = Object.keys(records).at(-1);
  if (last2 != null) tabs3.append(button4("战利品", () => openList({ receipt: +last2 }), "q-filter" + (receipt != null ? " chosen" : "")));
  if (filter === "edicts") {
    honors.classList.add("chosen");
    const bar = row(button4("‹ 返回收藏", () => openList({}), "q-link"), el2("small", "", "主线每过一回，受封一卷"));
    bar.classList.add("q-between");
    host.append(bar);
    return decreeShelf(ctx);
  }
  host.append(tabs3);
  if (filter === "marks") {
    const full = completeShelf(p), on = full && p.v8?.sun;
    const total = groups4.reduce((n2, g2) => n2 + g2.count, 0);
    host.append(div("q-map-title", "七套大赏 · 曜日金甲"), row(div("q-note", total + " / 56 · 限定外观与称号「七境无双」"), button4(on ? "卸下金甲" : full ? "披甲受封" : "去寻宝", () => {
      if (!full) return openList({ filter: "missing" });
      if (change((q) => {
        q.v8 ?? (q.v8 = {});
        q.v8.sun = !on;
        if (!on) {
          q.v8.oldTitle = q.equipped;
          q.equipped = "七境无双";
        } else if (q.equipped === "七境无双") q.equipped = q.v8.oldTitle || "初入军营";
      })) {
        openList({ filter: "marks" });
        window.chime.play(on ? "steel" : "gold");
      }
    }, "q-button q-cta")));
    host.append(div("q-note", "金甲保留原有装备属性。以下秘藏仅在主线获得，不计入七套。"));
    marks.forEach(([name, hint2], i) => host.append(row(ribbon(p.v8?.marks?.[i] ? name : "未解锁"), div("q-note", hint2))));
    return;
  }
  if (filter === "prizes") return trailShelf(ctx, groups4);
  if (filter === "all" && receipt == null && !groupData) return museum(ctx, groups4, openList);
  let showing;
  if (receipt != null) {
    const rec = records[receipt];
    if (!rec) return;
    const select = el2("select", "q-select");
    select.setAttribute("aria-label", "查看其他回收获");
    for (const key2 of Object.keys(records).reverse()) select.add(new Option("第" + chinese[key2] + "回 · " + chapters[key2][0], key2));
    select.value = receipt;
    select.onchange = () => openList({ receipt: +select.value });
    host.append(row(select, el2("span", "q-grade", "军饷 +" + rec.pay + " 文")));
    const achievements = secretNames(rec.secrets);
    if (achievements.length) host.append(div("q-good", "解锁 · " + achievements.join("　")));
    if (p.memories?.[receipt]) host.append(div("q-memory", p.memories[receipt].npc + "「" + p.memories[receipt].text + "」"));
    showing = rec.items.map((k) => byId2.get(k)).filter(Boolean);
  } else if (filter === "all") {
    const select = el2("select", "q-select");
    select.setAttribute("aria-label", "选择藏品套组");
    for (const s of groups4) select.add(new Option(s.name + "　" + s.count + "/8", s.id));
    select.value = group;
    select.onchange = () => openList({ group: +select.value });
    host.append(row(select, el2("span", "q-note", (groupData.count === 8 ? "获得称号 · " : "集齐得 · ") + groupData.title)));
    if (!b.complete) {
      const seek = row(focus(groupData), div("q-note", p.lootFocus === group ? "下关从本套随机获得一件" : "仅下一关主线生效"));
      seek.classList.add("seek-line");
      host.append(seek);
    }
    const prize = div("trail-claim"), ready2 = available(p, group);
    prize.append(el2("span", "", "箭迹 · " + TRAIL_NAMES[group]), button4(ready2 ? "领取套礼" : isClaimed(p, group) ? "管理箭迹" : "预览套礼", () => isClaimed(p, group) ? openList({ filter: "prizes" }) : showTrail(ctx, groupData), "q-button" + (ready2 ? " q-cta" : "")));
    host.append(prize);
    showing = groupData.items;
  } else showing = TRINKETS.filter((i) => Boolean(p.loot?.[i.id]) === (filter === "owned"));
  if (filter === "missing" && showing.length) host.append(div("q-note", "有 " + dup + " 件重复藏品，每三件可换一件缺藏。"));
  const grid = div("q-grid");
  for (const v of showing) {
    const have = p.loot?.[v.id] || 0, cell = button4("", () => openList({ ...state2, id: v.id, offset: host.scrollTop }), "q-relic " + (have ? "q-owned" : "q-locked"));
    cell.dataset.relic = v.id;
    const picture = div("q-picture");
    picture.append(icon(v.id, 92));
    cell.dataset.rarity = v.rarity;
    if (!have) picture.append(el2("span", "museum-lock", "未得"));
    cell.append(picture, el2("strong", "", v.name), el2("small", "", receipt != null ? v.group : have ? v.rarity + " · ×" + have : v.rarity));
    if (have && (p.keepsake === v.id || p.tool === v.id)) cell.append(ribbon(p.tool === v.id ? "装备" : "佩物"));
    grid.append(cell);
  }
  host.append(grid);
  if (!showing.length) host.append(div("q-memory", filter === "owned" ? "从第一关开始历练，过关就能拾得第一件藏品。" : "七套藏品已经集齐。"));
}
var targetTips = { disc: "金线穿过靶心时松手", jar: "取高处绳扣可一箭三响", rope: "朱灯入圈，点按开花", latch: "先击门闩，再取远靶", gate: "门闩开启后可以贯穿", flag: "趁旗帘掀起时穿心", shield: "打掉上方绳扣", flagcord: "瞄准绳扣，整排击落", gold: "连线时射中金灯传火", ink: "切换高抛或等它移开" };
function journal({ host, p, open: open2, change, play: play2, b, toast }) {
  const s = storyState(p), choice = STORY_CHOICES[s.choice];
  const g2 = growth(p);
  host.append(intro(p.name + " · " + rank2(p), g2.name + "　" + g2.xp + (g2.next ? " / " + g2.next : " 达成") + " 修习"));
  const titles = el2("select", "q-select");
  titles.setAttribute("aria-label", "佩戴称号");
  const choices = new Set([...titlesFor(p), ...growthTitles(p), completeShelf(p) ? "七境无双" : "", p.equipped].filter(Boolean));
  for (const title of choices) titles.add(new Option(title, title));
  titles.value = p.equipped || "初入军营";
  titles.onchange = () => {
    const title = titles.value;
    if (change((q) => {
      q.equipped = title;
    })) toast("已佩戴「" + title + "」");
    else titles.value = p.equipped || "初入军营";
  };
  host.append(row(el2("span", "q-note", "佩戴称号"), titles));
  const story = div("q-story");
  story.append(scenery(0), ribbon("营中故事"), div("q-map-title", "老周的归营热饭"));
  const start = s.stage === "new";
  const line2 = start ? "人还在路上。你说，先烧饭，还是先把归路照亮？" : s.stage === "first" ? s.choice === "lantern" ? "射中一盏朱灯。" : "击碎一只旧空坛。" : s.stage === "first-ready" ? (s.choice === "supper" ? "饭已经焖上了。" : "前头已有灯火。") + "再帮我往路口捎两声响。" : s.stage === "second" ? "再射中两处草靶或营门。　" + s.count + " / 2" : s.stage === "reward" ? "人到齐了！老周留了 100 文和一件" + choice.giftName + "。" : choice?.ending;
  story.append(el2("p", "", line2));
  if (start) story.append(row(...Object.entries(STORY_CHOICES).map(([id, v]) => button4(v.label, () => change((q) => chooseStory(q, id))))));
  else if (s.stage === "first-ready") story.append(button4("接下嘱托", () => change(advanceStory)));
  else if (s.stage === "reward") story.append(button4("收下谢礼", () => {
    if (change(claimStory)) open2("loot", { id: choice.gift, filter: "owned" });
  }, "q-button q-cta"));
  else if (s.stage !== "complete") story.append(button4(b.unlocked ? "再战伙房" : "继续主线", () => play2(b.unlocked ? { chapter: 0, fresh: true } : {})));
  host.append(story);
  host.append(intro("营中传闻", Object.keys(p.secrets || {}).length + " / " + SECRETS.length + " 成就"));
  const rows = div("q-journal");
  for (const a of SECRETS) {
    const saved = p.secrets?.[a.id];
    const cell = div("q-finding");
    cell.append(saved ? icon(a.gift, 50) : div("q-unknown", "秘"), div("q-note", a.name + "\n" + (saved ? "已获 · " + byId2.get(a.gift).name : a.hint)));
    rows.append(cell);
  }
  host.append(rows, intro("机关图鉴", "历练和再战中遇见的目标"));
  const ledger2 = div("q-journal");
  for (const [key2, name] of Object.entries(labels)) {
    const met = p.seen?.includes(key2);
    ledger2.append(div("q-note", met ? name + " · " + targetTips[key2] : "◇　尚未发现"));
  }
  host.append(ledger2);
}
function village(ctx) {
  renderVillage(ctx);
  if (!owned(ctx.p).length && !ctx.p.quests?.cook?.claimed) {
    ctx.host.append(intro("伙房来信", "主线、再战均可完成"));
    renderInvitation(ctx);
  }
}
var tabs2 = [
  ["village", "营地", village],
  ["stars", "星图", starMap],
  ["loot", "收藏", collection],
  ["supply", "军需", renderSupply],
  ["quests", "委托", renderQuests],
  ["journal", "手记", journal]
];
function createQuarters({ read, update: update2, resume, launch: launch2, archive, reveal: reveal2, pageant: pageant2 }) {
  const panel = el2("dialog", "q-panel");
  panel.id = "quarters";
  panel.setAttribute("aria-label", "营务");
  const top = div("q-top");
  const host = div("q-host");
  const wallet = div("q-wallet");
  const close = button4("‹ 返回", () => panel.close(), "q-close");
  const book = button4("档案", () => {
    panel.close();
    archive();
  }, "q-close");
  top.append(close, wallet, book);
  const bar = div("q-tabs"), msg = div("q-toast");
  msg.setAttribute("role", "status");
  msg.hidden = true;
  panel.append(top, bar, host, msg);
  document.body.append(panel);
  let timer;
  function toast(text) {
    clearTimeout(timer);
    msg.hidden = false;
    msg.textContent = text;
    timer = setTimeout(() => msg.hidden = true, 2300);
  }
  function play2(opts) {
    panel.close();
    launch2(opts);
  }
  function open2(key2 = "village", sub, scroll2 = 0) {
    msg.hidden = true;
    const b = read(), p = b.profile;
    balances(wallet, p, open2);
    const show = (events, opts = {}) => reveal2.open(events, { ...opts, done: () => open2(key2, sub, host.scrollTop) });
    const change = (fn) => {
      const before = lootSnapshot(p);
      const result = update2(fn);
      if (!result.stored) {
        toast(result.error || "本次操作未完成");
        return false;
      }
      open2(key2, sub, host.scrollTop);
      const events = prizeEvents(before, read().profile);
      if (events.length) show(events);
      return true;
    };
    bar.replaceChildren();
    for (const [id, label] of tabs2) {
      const a = button4(label, () => open2(id), "q-tab");
      a.dataset.section = id;
      a.setAttribute("aria-pressed", String(key2 === id));
      if (id === "loot" && hasGifts(p)) a.classList.add("notice");
      if (id === "quests" && QUESTS.some((q) => !p.quests?.[q.id]?.claimed && p.quests?.[q.id]?.count >= q.goal)) a.classList.add("notice");
      bar.append(a);
    }
    if (!panel.open) panel.showModal();
    host.replaceChildren();
    host.dataset.section = key2;
    const render = tabs2.find((t) => t[0] === key2)[2];
    render({ host, p, b, change, open: open2, toast, art: art2, scenery, icon, chapters, play: play2, sub, show, pageant: pageant2 });
    host.scrollTop = scroll2;
    if (b.error) toast(b.error);
  }
  panel.addEventListener("close", () => {
    msg.hidden = true;
    resume();
  });
  return { panel, open: open2 };
}

// camp-profile.mjs
var PROFILE_KEY = "kg-profiles-v1";
function cleanName(value) {
  return [...String(value || "").trim()].slice(0, 16).join("") || "无名弓手";
}
function loadProfiles(storage2) {
  let book;
  try {
    book = JSON.parse(storage2.getItem(PROFILE_KEY));
  } catch {
  }
  if (!book || !Array.isArray(book.slots) || book.slots.length !== 3) book = { active: 0, slots: [null, null, null] };
  if (!Number.isInteger(book.active) || book.active < 0 || book.active > 2) book.active = 0;
  for (let i = 0; i < 3; i++) if (book.slots[i]) book.slots[i] = { ...book.slots[i], name: cleanName(book.slots[i].name), records: book.slots[i].records || {}, seen: Array.isArray(book.slots[i].seen) ? book.slots[i].seen : [] };
  if (!book.slots[book.active]) {
    let progress = null;
    try {
      progress = JSON.parse(storage2.getItem("kg-camp-v1"));
    } catch {
    }
    book.slots[book.active] = { name: "无名弓手", character: "female", progress, records: {}, seen: [], created: Date.now() };
  }
  return book;
}
function persistProfiles(storage2, book) {
  storage2.setItem(PROFILE_KEY, JSON.stringify(book));
}
function recordShot(profile, state2, result, kind, mission, bow = {}) {
  profile.seen = [.../* @__PURE__ */ new Set([...profile.seen || [], kind])];
  const key2 = state2.mission;
  const r = profile.records[key2] || { shots: 0, hits: 0, perfect: 0, title: mission.title };
  r.shots++;
  r.version = 4;
  if (result.hit && result.brokenJars === 2) r.trick = "一箭双响";
  else if (bow.intro?.clever && result.hit && result.brokenJars) r.trick = result.brokenJars === 3 ? "一箭三响" : "落灯破坛";
  if (result.blocked) r.blocked = (r.blocked || 0) + 1;
  if (kind === "latch") r[result.hit ? "latchHits" : "latchMisses"] = (r[result.hit ? "latchHits" : "latchMisses"] || 0) + 1;
  if (kind === "flag" && result.hit) r.flagHits = (r.flagHits || 0) + 1;
  if (bow.mounted && result.kind === "perfect") r.mountedPerfect = (r.mountedPerfect || 0) + 1;
  if (state2.precision && result.hit) r.precisionHits = (r.precisionHits || 0) + 1;
  if (result.hit) r.hits++;
  if (result.kind === "perfect") r.perfect++;
  if (state2.awaitingNext && !r.finished) {
    r.finished = Date.now();
    r.review = r.hits === r.shots ? "箭箭有着落，心稳胜过弓强。" : r.hits / r.shots >= 0.65 ? "准头渐成，再把松弦的时机磨细些。" : "肯收弓重来，也是弓手的本事。稳住，再进一程。";
    if (r.precisionHits) r.review = "肯选小靶，也敢稳稳松弦。这一箭，赢在胆识与准头。";
    else if (r.mountedPerfect) r.review = "马步未停，弓心不乱。骑射已经有了你的节奏。";
    else if (r.latchHits && !r.latchMisses) r.review = "一箭开门，一箭取心。懂得先后，才是好弓手。";
    else if (r.shots > r.hits && result.kind === "perfect") r.review = "前面的失手没扰乱你，最后这一箭正中靶心。";
    if (r.trick === "一箭双响") r.review = "正中金芯，一箭穿过两坛。老周听见了两声响。";
    else if (r.trick) r.review = r.trick === "一箭三响" ? "一箭三响。老周说，下次可别碰那坛好酒。" : "落灯破坛，省下一箭。老周把旧弓交给了你。";
    r.story = mission.win;
  }
  profile.records[key2] = r;
}

// camp-later.mjs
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

// engine.mjs?v=camp-impact2
var GOAL2 = RANKS.length;
var RECIPES2 = ["soft", "soft", "soft", "stubborn", "volley", "soft", "stubborn", "wind", "shaky", "volley", "soft", "soft", "willow", "willow", "volley", "moving", "moving", "moving", "wind", "volley", "mounted", "mounted", "mounted", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"].concat(["wind", "moving", "wind", "moving", "volley", "willow", "shaky", "willow", "moving", "volley", "mounted", "mounted", "wind", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"]);

// camp-engine.mjs
var MISSIONS = [
  { title: "先稳住这一箭", story: "伙头兵：想借弓？先让我看看你手稳不稳。", targets: ["disc"], win: "行，手不抖。来帮我清几个破坛子。" },
  { title: "旧坛换新酒", story: "老周：两只大坛排成一线，正中金芯就能一箭穿两坛。小坛连着绳，一碰三响。", targets: ["jar", "jar"], win: "好！坛子都清了。营门那盏灯也交给你了。" },
  { title: "风中摘灯", story: "阿雀：灯火忽明忽暗，亮时取下绳结。", targets: ["rope"], win: "知道往哪里射，比使蛮力重要。" },
  { title: "一箭开营门", story: "哨长：先断门闩绳，等门升起再取后靶。", targets: ["latch", "gate"], win: "绳断门开，归营的路也亮了。" },
  { title: "伙房小考", story: "伙头兵：坛子、灯笼、草靶。能省一箭吗？", targets: ["jar", "rope", "disc"], win: "伙头兵把旧弓递过来：拿去吧。明日操练，别迟到。" }
];
var CHAPTER_NAMES = ["伙房借弓", "营门当值", "追风练场", "马上试锋", "飞鸿初试", ...LATER_CHAPTERS.map((c) => c[0])];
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

// v8/progress.mjs
var valid2 = (n, max) => Number.isInteger(n) && n >= 0 && n < max;
var clone = (x) => x == null ? null : JSON.parse(JSON.stringify(x));
var obj = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
var chapters2 = MISSIONS.length / 5;
function session(storage2) {
  let stamp3 = null, book, raw, error = "";
  try {
    stamp3 = storage2.getItem(PROFILE_KEY);
    if (stamp3 != null) {
      raw = JSON.parse(stamp3);
      if (!valid2(raw?.active, 3) || !Array.isArray(raw.slots) || raw.slots.length !== 3 || raw.slots.some((slot) => slot !== null && !obj(slot))) throw Error();
      const active = raw.slots[raw.active];
      if (active) {
        for (const key2 of ["progress", "records", "armory", "loot", "quests", "v8", "bestChapters", "honors", "stories"]) {
          if (active[key2] != null && !obj(active[key2])) throw Error();
        }
        if (active.runs != null && !Array.isArray(active.runs)) throw Error();
        if (active.progress != null && !valid2(active.progress.mission, MISSIONS.length + 1)) throw Error();
      }
    }
    book = loadProfiles(storage2);
    if (raw) {
      raw.slots[book.active] = book.slots[book.active];
      book = raw;
    }
  } catch {
    book = loadProfiles({ getItem: () => null });
    error = "存档读取失败，本局仅在内存中进行，原档案未改动。";
  }
  const profile = book.slots[book.active];
  function save(next = profile) {
    if (error) return { stored: false, error };
    try {
      if (storage2.getItem(PROFILE_KEY) !== stamp3) {
        error = "另一页已更新档案。请刷新后继续，以免覆盖进度。";
        return { stored: false, error };
      }
      next.savedAt = Date.now();
      const candidate = next === profile ? book : { ...book, slots: book.slots.map((p, i) => i === book.active ? next : p) };
      const serialized = JSON.stringify(candidate);
      persistProfiles(storage2, candidate);
      stamp3 = serialized;
      return { stored: true, error: "" };
    } catch {
      return { stored: false, error: "浏览器未能写入进度，请腾出存储空间再试。" };
    }
  }
  function change(fn) {
    if (error) return { stored: false, error };
    try {
      const draft = clone(profile);
      migrateQuestTools(draft);
      migratePay(draft);
      restoreHonors(draft);
      if (fn(draft) === false) return { stored: false, error: "" };
      const result = save(draft);
      if (result.stored) {
        for (const key2 of Object.keys(profile)) if (!(key2 in draft)) delete profile[key2];
        Object.assign(profile, draft);
      }
      return result;
    } catch (e) {
      return { stored: false, error: e?.message || "档案未能更新。" };
    }
  }
  return { profile, active: book.active, error, save, change };
}
function status(profile) {
  const p = profile.progress || {};
  let index = valid2(p.mission, MISSIONS.length + 1) ? p.mission : 0;
  if (p.complete && (index === 24 || index === 49)) index++;
  while (index < MISSIONS.length && profile.records[index]?.finished) index++;
  const complete = index === MISSIONS.length || !!p.complete && index === MISSIONS.length - 1;
  index = Math.min(MISSIONS.length - 1, index);
  let unlocked = complete ? chapters2 : Math.floor(index / 5);
  while (unlocked < chapters2 && chapterUnlocked(profile, unlocked)) unlocked++;
  return { index, complete, unlocked };
}
function inspectBook(storage2) {
  const { profile, active, error } = session(storage2);
  return { profile, active, error, ...status(profile) };
}
function changeProfile(storage2, fn) {
  return session(storage2).change(fn);
}
function countShot(record, profile, index, shot, mode, out3) {
  const hit = !!shot.hit;
  const kinds2 = hit && Array.isArray(shot.kinds) ? shot.kinds.filter((k) => typeof k === "string") : [];
  const perfect = hit && !!shot.perfect;
  const jars = kinds2.filter((k) => k === "jar").length;
  const kind = kinds2.includes("latch") ? "latch" : kinds2.includes("flag") ? "flag" : kinds2[0] || shot.attemptedKind || MISSIONS[index].targets[0];
  const result = { hit, kind: perfect ? "perfect" : hit ? "good" : shot.blocked ? "blocked" : "short", blocked: !!shot.blocked, brokenJars: jars };
  const bow = { kind, mounted: !!shot.mounted, intro: { clever: jars >= 3 } };
  const mission = { ...MISSIONS[index], title: shot.title || MISSIONS[index].title };
  recordShot(record, { mission: index, precision: !!shot.precision, awaitingNext: !!shot.won }, result, kind, mission, bow);
  const row2 = record.records[index];
  if (shot.title) row2.title = shot.title;
  if (kind !== "flag" && kinds2.includes("flag")) row2.flagHits = (row2.flagHits || 0) + 1;
  if (hit) record.seen = [.../* @__PURE__ */ new Set([...record.seen, ...kinds2])];
  if (hit && typeof shot.trick === "string" && shot.trick) row2.trick = shot.trick;
  if (shot.won && row2.trick && !["一箭三响", "落灯破坛", "一箭双响"].includes(row2.trick)) row2.review = row2.trick + " · " + row2.shots + " 箭过关";
  if (mode === "main" || mode === "replay") {
    const special = Array.isArray(shot.special) ? shot.special.filter((k) => k === "flagcord" || k === "gold" || k === "ink") : [];
    if (special.length) profile.seen = [.../* @__PURE__ */ new Set([...profile.seen, ...special])];
    for (const [i, k] of kinds2.entries()) {
      const single = { hit, kind: i === 0 ? result.kind : "good", brokenJars: k === "jar" ? 1 : 0 };
      questHit(profile, single, k, i === 0 && bow.mounted);
      storyShot(profile, single, k);
    }
    let found = [];
    if (mode === "main") {
      profile.lastArrow = { hit, perfect, blocked: result.blocked, kind: result.kind };
      const knot = [...kinds2, ...special].find((k) => ["rope", "flagcord", "latch"].includes(k));
      found = discover(profile, result, { ...bow, kind: knot || kind });
    } else if (jars === 3) found = discoverCascade(profile, result);
    for (const secret of found) {
      out3.secrets.push(secret.id);
      out3.gifts.push(secret.gift);
    }
  }
  return row2;
}
function limitScore(attempt, c) {
  const score2 = chapterScore(attempt.records, c);
  if (!score2) return null;
  const shots = score2.shots + (attempt.spent || 0), hits = score2.hits + (attempt.spentHits || 0);
  const perfect = score2.perfect + (attempt.spentPerfect || 0);
  const checks = [true, (attempt.retries || attempt.spent || 0) <= 1, !attempt.spent && hits === shots];
  return { ...score2, shots, hits, perfect, checks, stars: checks.filter(Boolean).length, accuracy: Math.round(hits / shots * 100) };
}
function better(a, b) {
  return !b || a.stars > b.stars || a.stars === b.stars && (a.shots < b.shots || a.shots === b.shots && (a.perfect > b.perfect || a.perfect === b.perfect && a.accuracy > b.accuracy));
}
function finish(profile, attempt, c, mode, out3) {
  const v = profile.v8;
  if (mode === "limit") {
    const score2 = limitScore(attempt, c);
    if (!score2) return;
    v.limitBest ?? (v.limitBest = {});
    out3.improved = better(score2, v.limitBest[c]);
    if (out3.improved) v.limitBest[c] = score2;
    out3.score = score2;
    out3.best = v.limitBest[c].stars;
    out3.bestRecord = v.limitBest[c];
  } else {
    const main = mode === "main";
    const target2 = main ? profile : { records: profile.records, bestChapters: { ...profile.bestChapters } };
    const id = main ? "main-" + (profile.runs?.length || 0) + "-" + c : "v8-replay-" + c;
    const score2 = finishChapter(target2, c, attempt.records, id);
    if (!score2) return;
    if (!main) profile.bestChapters = target2.bestChapters;
    out3.score = score2;
    out3.bestRecord = profile.bestChapters[c];
    out3.best = out3.bestRecord?.stars || score2.stars;
    out3.improved = score2.improved;
    if (main || score2.previous?.stars !== 3) out3.pay += starPay(profile, c, score2.stars);
    if (main) {
      awardHonors(profile, c);
      const memory = rememberMilestone(profile, c * 5 + 4);
      if (memory) out3.gifts.push(memory.gift);
    }
  }
  out3.stars = out3.score.stars;
}
var emptyReceipt = () => ({ pay: 0, items: [], secrets: [] });
function earlierMissions(profile, index, lap) {
  const receipt = emptyReceipt(), credits = profile.armory?.receipts;
  for (let i = index - index % 5; i < index; i++) {
    const key2 = "run-" + lap + "-mission-" + i;
    const item = profile.lootEvents?.[key2];
    if (typeof item === "string") receipt.items.push(item);
    if (credits?.["finish-" + key2]) receipt.pay += credits["repeat-" + key2] ? 5 : 40;
  }
  return receipt;
}
function collect(profile, attempt, mode, index, lap, out3) {
  if (mode !== "main" && mode !== "replay") return;
  const chapter = Math.floor(index / 5), main = mode === "main", v = profile.v8;
  const pending2 = v.mainLoot;
  const prior = main ? pending2?.chapter === chapter && pending2.lap === lap ? pending2 : earlierMissions(profile, index, lap) : attempt.chapterLoot;
  const receipt = out3.chapterLoot;
  receipt.pay = (Number.isSafeInteger(prior?.pay) ? prior.pay : 0) + out3.pay;
  receipt.items = [...Array.isArray(prior?.items) ? prior.items : [], ...out3.gifts];
  receipt.secrets = [...Array.isArray(prior?.secrets) ? prior.secrets : [], ...out3.secrets];
  if (!main) attempt.chapterLoot = clone(receipt);
  else if (!out3.chapter) v.mainLoot = { chapter, lap, ...clone(receipt) };
  else {
    if (!obj(v.receipts)) v.receipts = {};
    v.receipts[chapter] = clone(receipt);
    delete v.mainLoot;
  }
}
function openRun(storage2, options = {}) {
  const { profile, active, error, save, change } = session(storage2);
  const main = status(profile);
  const mode = options.practice != null ? "practice" : options.limit ? "limit" : options.chapter != null ? "replay" : "main";
  const c = options.chapter ?? 0;
  if (mode === "practice" && !valid2(options.practice, MISSIONS.length)) throw RangeError("该关卡不存在。");
  const chapterMode = mode === "replay" || mode === "limit";
  if (chapterMode && (!valid2(c, chapters2) || c >= main.unlocked && !(mode === "limit" && c === 0))) throw RangeError("该章节尚未解锁。");
  const previous = chapterMode ? profile.v8?.[mode] : null;
  const resume = !options.fresh && previous?.chapter === c && valid2(previous.index - c * 5, 5) && obj(previous.records);
  const first = mode === "practice" ? options.practice : mode === "main" ? main.index : resume ? previous.index : c * 5;
  const attempt = mode === "main" ? profile : resume ? clone(previous) : { chapter: c, index: first, records: {}, seen: [], spent: 0 };
  const lap = profile.runs?.length || 0;
  const old = profile.progress;
  const state2 = { ...createCamp(), ...old, mission: first, awaitingNext: false, complete: main.complete };
  if (old?.mission !== first) {
    state2.phase = 0;
    state2.precision = state2.routeOpen = false;
    delete state2.clever;
  }
  for (const k of ["shots", "hits", "misses", "phase"]) if (!Number.isSafeInteger(state2[k]) || state2[k] < 0) state2[k] = 0;
  const mainSave = profile.v8?.main;
  const mainSnapshot = mainSave?.index === first && mainSave.lap === lap && mainSave.shots === state2.shots ? mainSave.snapshot : null;
  const run2 = {
    profile,
    active,
    mode,
    error,
    index: first,
    complete: mode === "main" && main.complete,
    variant: chapterMode ? attempt.variant ?? (attempt.variant = options.variant || 0) : 0,
    saved: clone(mode === "main" ? mainSnapshot : attempt.snapshot),
    legacyPhase: mode === "main" ? state2.phase : 0,
    retry,
    commit,
    changeProfile(fn) {
      const result = change(fn);
      if (result.stored || result.error) run2.error = result.error;
      return result;
    }
  };
  function persist() {
    var _a;
    if (mode === "practice") return { stored: false, error: "" };
    const v = profile.v8 ?? (profile.v8 = {});
    if (chapterMode) {
      v.rotations ?? (v.rotations = {});
      (_a = v.rotations)[mode] ?? (_a[mode] = {});
      v.rotations[mode][c] = run2.variant;
    }
    if (mode === "main") {
      profile.progress = { ...state2 };
      if (run2.saved == null) delete v.main;
      else v.main = { index: run2.index, lap, shots: state2.shots, snapshot: clone(run2.saved) };
    } else if (run2.complete) delete v[mode];
    else v[mode] = { ...attempt, index: run2.index, snapshot: clone(run2.saved) };
    const saved = save();
    run2.error = saved.error;
    return saved;
  }
  function retry() {
    if (mode !== "limit" && mode !== "practice" || run2.complete) return false;
    const row2 = attempt.records[run2.index];
    if (row2?.shots) attempt.retries = (attempt.retries || 0) + 1;
    attempt.spent = (attempt.spent || 0) + (row2?.shots || 0);
    attempt.spentHits = (attempt.spentHits || 0) + (row2?.hits || 0);
    attempt.spentPerfect = (attempt.spentPerfect || 0) + (row2?.perfect || 0);
    delete attempt.records[run2.index];
    run2.saved = null;
    persist();
    return true;
  }
  function commit(shot) {
    const index = run2.index, chapter = Math.floor(index / 5);
    const out3 = { pay: 0, item: "", gifts: [], secrets: [], chapterLoot: emptyReceipt(), chapter: false, stars: 0, best: 0, rank: "", score: null, improved: false, stored: false, error: "" };
    if (run2.complete) return { ...out3, complete: true };
    const won2 = !!shot.won;
    const snapshot2 = won2 ? null : clone(shot.snapshot);
    if (mode === "main") {
      migrateQuestTools(profile);
      migratePay(profile);
      restoreHonors(profile);
      state2.shots++;
      if (shot.hit) state2.hits++;
      else state2.misses++;
    }
    if (mode !== "practice") profile.v8 ?? (profile.v8 = {});
    if (mode === "main") out3.discovered = discover2(profile, shot);
    const row2 = countShot(attempt, profile, index, shot, mode, out3);
    out3.shots = row2.shots;
    run2.saved = snapshot2;
    if (won2) {
      if (mode === "main") {
        const event = "run-" + lap + "-mission-" + index;
        out3.pay = missionPay(profile, index, event).amount;
        const item = firstLoot(profile, event, index, lap);
        if (item) {
          out3.item = item.name;
          out3.itemId = item.id;
          out3.gifts.push(item.id);
        }
      }
      if (index % 5 === 4 && mode !== "practice") {
        out3.chapter = true;
        finish(profile, attempt, chapter, mode, out3);
      }
      run2.complete = mode === "practice" || (chapterMode ? out3.chapter : index === MISSIONS.length - 1);
      if (!run2.complete) run2.index++;
      if (mode === "main") {
        Object.assign(state2, { mission: run2.index, complete: run2.complete, phase: 0, routeOpen: false, precision: false });
        delete state2.clever;
        run2.legacyPhase = 0;
      }
    }
    collect(profile, attempt, mode, index, lap, out3);
    out3.rank = profile.honors?.[chapter]?.rank || growth(profile).name;
    return { ...out3, ...persist(), complete: run2.complete };
  }
  return run2;
}

// v8/game.mjs
var portable2 = window.kaigongPortable;
var el3 = (id) => document.getElementById(id);
var set = (id, text) => {
  if (el3(id).textContent !== text) el3(id).textContent = text;
};
var field = el3("world");
var btn = el3("fire");
var menu = el3("menu");
var sound = window.chime;
var paint4 = createPainter(field, el3("city"), matchMedia("(prefers-reduced-motion: reduce)").matches);
var imgs = /* @__PURE__ */ new Map();
var storage;
try {
  storage = window.localStorage;
} catch {
}
var g;
var view = "home";
var round;
var run;
var music = true;
var ready = false;
var won = false;
var busy = false;
var held = 0.6;
var shotAim = 0;
var stowed = false;
var homeArcher;
var time = 0;
var last = 0;
var ghost = null;
var draw2 = null;
var until = 0;
var releaseAt = -10;
var light4 = 0.88;
var pending = null;
var update = (fn) => view !== "home" && run ? run.changeProfile(fn) : changeProfile(storage, fn);
var reveal = createReveal({ icon, read: () => inspectBook(storage).profile, update, chime: (name) => {
  wake2();
  sound.play(name);
} });
var pageant = createPageant({ read: () => inspectBook(storage), imageFor, playKit, chime: (name) => {
  wake2();
  sound.play(name);
} });
var celebrating = () => reveal.busy || pageant.busy;
var threat = null;
var warning = shotWarning(el3("danger"));
var quarters = createQuarters({
  read: () => inspectBook(storage),
  update,
  reveal,
  pageant,
  launch: (opts) => {
    if (menu.open) menu.close();
    play(opts);
  },
  archive: archives,
  resume: () => {
    if (view === "home") updateWallet();
    if (view === "end" && run.mode === "main") showEarnings(run.profile.v8?.receipts?.[round.chapter]);
    if (view === "game" && round && !busy) applyOutfit();
    last = performance.now();
  }
});
function playKit(kit) {
  if (quarters.panel.open) quarters.panel.close();
  play({ practice: kit.mounted ? 17 : 1, kit });
}
function kitDrill(kit) {
  play({ practice: kit.suit === "plate" ? 7 : 13, drill: true, kit });
}
function refit() {
  const kit = run.kit;
  home();
  quarters.open("supply", "armor");
  pageant.open({ mode: "fit", ...kit });
}
function updateWallet() {
  const p = inspectBook(storage).profile;
  balances(el3("balances"), p, quarters.open);
  if (homeArcher) homeArcher.gear = wardrobe(p);
}
function applyOutfit() {
  const profile = run.profile;
  const badge = el3("badge");
  const active = run.mode === "main";
  const id = profile.keepsake;
  badge.replaceChildren();
  badge.hidden = !(id && active && profile.loot?.[id]);
  if (!badge.hidden) badge.append(icon(id, 35));
  if (!round.projectile && !threat) round.gear = equipment(profile, round, !active && (!run.drill || !!run.kit));
  healthBar();
  updateMap();
}
function updateMap() {
  if (round.gear.tool !== "relic-3-7") return set("guideMap", "");
  const targets2 = remaining().map((k) => labels[k]);
  const plan = {
    cord: "取绳扣 › 三处齐落",
    wall: "取绳扣 › 盾架倒下",
    high: "高抛 › 越过墨灯",
    highFan: "高抛 › 花心开花",
    safe: "等墨灯移开 › 花心开花",
    fan: targets2[0] + " › 花心开花",
    ink: targets2[0] + " › 避墨灯 › 花心开花",
    gold: "等连线 › 射金灯",
    duet: "两处花心 › 分两箭开花",
    wheel: "跟住花心 › 开花",
    bloom: "花心开花 › 点亮三灯"
  };
  const order = !count() && !round.done.has("gold") && plan[round.form] || targets2.join(" › ");
  set("guideMap", targets2.length ? "行军地图 · " + order : "");
}
var count = () => round.kinds.reduce((n, k, i) => n + Number(round.done.has(i)), 0);
var remaining = () => round.kinds.filter((k, i) => !round.done.has(i));
var nameOf2 = (l) => l.title || MISSIONS[l.index].title;
var stars2 = (n) => "★".repeat(n) + "☆".repeat(3 - n);
var modeText = { main: "历练", practice: "练习", limit: "限箭", replay: "再战" };
function warn(t) {
  el3("error").hidden = !t;
  set("error", t || "");
}
function imageFor(url) {
  if (!imgs.has(url)) {
    const image = new Image();
    image.src = portable2 ? portable2.images[url] : url;
    imgs.set(url, image.decode().then(() => image).catch((e) => {
      imgs.delete(url);
      throw e;
    }));
  }
  return imgs.get(url);
}
var portraits = {
  "land:0": ["training", 0],
  "frontier:0": ["training", 1],
  "autumn-v2": ["drill", 0],
  "land:1": ["drill", 1],
  "land:2": ["pass", 0],
  "land:3": ["pass", 1]
};
async function sceneFor(art3) {
  if (art3 === "night") return { image: el3("city") };
  const [sheet2, n] = art3.split(":"), v = portraits[art3];
  const [image, hd] = await Promise.all([
    imageFor(n === void 0 ? "art/camp-" + sheet2 + ".webp" : "assets/" + sheet2 + ".webp"),
    v ? imageFor("assets/" + v[0] + "-diptych.webp") : null
  ]);
  return {
    image,
    tile: +n || 0,
    cols: sheet2 === "land" ? 2 : 1,
    rows: n === void 0 ? 1 : 2,
    vertical: hd && { image: hd, tile: v[1], cols: 2, rows: 1 }
  };
}
function resize() {
  g = layout(field.clientWidth, field.clientHeight);
  paint4.resize(g, view === "home", round);
}
function urlFor(opts) {
  if (opts.practice != null) return "camp.html?practice=" + opts.practice + (opts.drill ? "&drill=1" : "") + (opts.kit ? "&kit=" + opts.kit.suit + (opts.kit.showHelm ? "" : "&bare=1") : "");
  if (opts.chapter != null) return "camp.html?chapter=" + opts.chapter + (opts.limit ? "&limit=1" : "");
  return "camp.html";
}
function route(path4) {
  if (!portable2) {
    history.replaceState(null, "", path4);
    return;
  }
  const hash = path4 === "./" ? "#home" : "#" + path4;
  try {
    history.replaceState(null, "", hash);
  } catch {
    location.hash = hash;
  }
}
function changeView(which) {
  if (menu.open) menu.close();
  document.activeElement?.blur();
  view = document.body.dataset.view = which;
  clearThreat();
  el3("impact").classList.remove("flash");
  draw2 = null;
  ghost = null;
  pending = null;
  until = 0;
  won = false;
  last = performance.now();
  set("receipt", "");
  if (which === "home") {
    light4 = 0.85;
    updateWallet();
  }
  resize();
}
function home() {
  if (busy) return;
  const status2 = inspectBook(storage);
  const played = status2.index || status2.profile.progress?.shots;
  set("startLabel", status2.complete ? "重温山河" : played ? "继续历练" : "开始历练");
  field.setAttribute("aria-label", "月下江城，弓手立于屋脊。开始历练或选章练习。");
  route("./");
  warn(status2.error);
  changeView("home");
}
function updateStock() {
  set("stock", round.limited ? "余箭" : "目标");
  set("count", round.limited ? round.limit - round.shots + " / " + round.limit : count() + " / " + round.kinds.length);
  el3("arc").setAttribute("aria-pressed", String(round.high));
  el3("arc").setAttribute("aria-label", run.kit ? "返回试穿" : run.drill ? "返回军需" : "切换箭路");
  el3("arc").classList.toggle("back", !!(run.drill || run.kit));
  if (run.drill || run.kit) {
    set("style", run.kit ? "换装" : "军需");
    el3("arc").classList.remove("unlock");
    el3("arc").disabled = !!threat || !!round.projectile || !!pending || !!draw2;
    return;
  }
  set("style", round.high ? "高抛" : "平射");
  el3("arc").classList.toggle("unlock", round.index === 7 && !round.high && !pending && !round.projectile && !draw2);
  const switchable = round.index >= 7 || round.form === "high";
  el3("arc").disabled = !!(threat || run.drill || pending || round.projectile || draw2) || !switchable;
  if (!switchable) set("style", round.burst ? "花箭" : "贯穿");
}
function cue(t) {
  set("cue", t);
}
function hint() {
  const s = round;
  if (run.drill && run.kit) return cue("松手试射，预警时点按格挡或让护甲承伤");
  if (run.drill) return cue("试甲不存档 · 预警时点画面格挡");
  if (s.done.has("gold")) return cue("金灯已燃，直接射剩下的目标");
  if (["high", "highFan"].includes(s.form)) return cue(s.high ? s.burst ? "瞄准花心，箭到时再点一下" : "越过墨灯，瞄准远靶松手" : s.hint);
  if (s.form === "duet" && remaining().length > 1 && [0, 3].some((i) => [i, i + 1, i + 2].every((id) => s.done.has(id)))) return cue("还剩一处花心，再开一箭");
  if (count() === 0) return cue(s.hint);
  if (s.form === "duet" && remaining().length > 1) return cue("瞄准剩下的灯，或再试一次开花");
  if (s.form === "lock" || s.form === "seal") return cue(s.done.has(0) ? "门开了，取门后剩下的目标" : "先射门闩，再取营门");
  cue("还剩 " + remaining().length + " 个目标，拖动箭路瞄准");
}
function normalButton() {
  btn.classList.remove("live", "ripe");
  el3("tension").style.transform = "scaleX(0)";
  set("action", run.drill && !run.kit ? round.index === 7 ? "试射墨灯" : "试射木盾" : "按住拉弓");
}
function equipment(profile, l, competitive) {
  const look = run.kit ? fittingLook(run.kit, profile) : wardrobe(profile);
  const data = { ...look, gain: 1, radius: 1, rideAmplitude: 1, windScale: 1, mounted: l.mounted };
  if (competitive) return data;
  data.tool = activeEquipment(profile);
  const spec = { loadout: loadout2(profile), tool: activeEquipment(profile) };
  data.trail = activeTrail(profile);
  if (unlockArrows(profile).includes(profile.arrow)) {
    if (profile.arrow === "light") {
      data.gain = 1.2;
      data.windScale = 1.45;
    }
    if (profile.arrow === "heavy") {
      data.gain = 0.85;
      data.windScale = 0.55;
    }
  }
  return applyLoadout2(applyEquipment(data, spec), spec);
}
async function enter() {
  if (busy) return;
  busy = true;
  if (menu.open) menu.close();
  el3("loading").hidden = false;
  try {
    const i = run.index, profile = run.profile, l = level(i);
    const next = createRound(i, { limited: run.mode === "limit", variant: run.variant, saved: run.saved, legacy: run.legacyPhase, gear: equipment(profile, l, run.mode !== "main") });
    next.condition = condition(run.saved);
    next.tier = outfitTier(profile, run.kit?.suit === "own" ? inspectBook(storage).index : i);
    next.character = profile.character === "male" ? "male" : "female";
    if (run.kit && run.kit.suit !== "own") {
      next.character = "female";
      next.tier = 1;
    }
    const [scenery2] = await Promise.all([sceneFor(l.art), dress(next, imageFor)]);
    next.scenery = scenery2;
    round = next;
    light4 = i % 5 / 5;
    releaseAt = -10;
    changeView("game");
    set("numeral", "第" + chinese[i % 5] + "关");
    set("name", nameOf2(next));
    set("chapter", "第" + chinese[next.chapter] + "回 · " + next.chapterName);
    el3("steps").innerHTML = [0, 1, 2, 3, 4].map((k) => '<i class="' + (k < i % 5 ? "past" : k === i % 5 ? "now" : "") + '"></i>').join("") + (run.mode === "main" ? i + 1 + " / 60" : run.kit ? "试穿 · 不存档" : modeText[run.mode]);
    field.setAttribute("aria-label", nameOf2(next) + "，" + next.hint);
    normalButton();
    applyOutfit();
    hint();
    updateStock();
    warn(run.error);
    if (next.limited && next.shots >= next.limit) summary(false, {});
  } catch (e) {
    console.error(e);
    busy = false;
    home();
    warn("场景没有加载完成，请刷新后重试。已保存的进度仍在。");
  } finally {
    el3("loading").hidden = true;
    busy = false;
  }
}
function play(options = {}) {
  if (!ready || busy) return;
  wake2();
  try {
    const id = options.limit ? "limit" : "replay", v = inspectBook(storage).profile.v8;
    options.variant = ((v?.rotations?.[id]?.[options.chapter] ?? (options.limit ? -1 : 0)) + 1) % 4;
    run = openRun(storage, options);
    run.drill = !!options.drill && run.mode === "practice" && [7, 13].includes(run.index);
    if (options.kit && run.mode === "practice") {
      const suit = options.kit.suit;
      if ([1, 17].includes(run.index) && ["plate", "mail", "own"].includes(suit) || run.drill && suit === (run.index === 7 ? "plate" : "mail")) run.kit = options.kit;
    }
    if (run.complete) {
      home();
      choose();
      return;
    }
    route(urlFor(options));
    enter();
  } catch (e) {
    home();
    warn(e.message);
  }
}
function report(msg, duration = 1.15, small = "") {
  set("receipt", msg);
  if (small) {
    const line2 = document.createElement("small");
    line2.textContent = small;
    el3("receipt").append(line2);
  }
  until = time + duration;
}
function showEarnings(receipt) {
  if (receipt) set("review", round.outro + "\n本回军饷 +" + receipt.pay + " 文　·　余额 " + (run.profile.armory?.balance || 0) + " 文");
}
function summary(ok, result) {
  const s = round, c = s.chapter, practice = run.mode === "practice", limit = run.mode === "limit";
  changeView("end");
  won = ok;
  if (ok) sound.play("win");
  set("outcome", !ok ? "限箭试炼 · 余箭用尽" : practice ? "练习完成 · 不计入主线" : limit ? "限箭试炼 · " + s.chapterName : "第" + chinese[c] + "回 · " + s.chapterName);
  set("honour", !ok ? "再试一箭" : practice ? nameOf2(s) : limit ? "破阵成功" : run.mode === "replay" ? "再战告捷" : result.rank || "凯旋归营");
  const edict = el3("readEdict");
  edict.hidden = !ok || practice || limit || !run.profile.honors?.[c];
  edict.onclick = () => openEdict(run.profile, c);
  const best2 = limit && result.bestRecord ? "　最佳 " + result.bestRecord.shots + " 箭" : "";
  set("record", ok ? practice ? s.shots + " 箭 · " + s.kinds.length + " 个目标" : result.score ? stars2(result.stars) + "　" + result.score.shots + " 箭 · 神射 " + result.score.perfect + " 次" + best2 : "本回已完成" : "击中 " + count() + " / " + s.kinds.length + " 个目标");
  set("review", !ok ? s.feedback || s.hint : limit ? "一口气过五关得三星。重试一次得两星，多次得一星。" : practice ? "这次练习不会更改存档。" : s.outro + (result.pay ? "\n本关军饷 +" + result.pay + " 文" : ""));
  const panel = el3("checklist");
  panel.replaceChildren();
  if (ok && !practice && !limit && result.score) {
    STAR_GOALS[c].forEach((goal, i) => {
      const badge = document.createElement("span");
      badge.className = result.score.checks[i] ? "met" : "miss";
      badge.textContent = (result.score.checks[i] ? "✓ " : "○ ") + goal;
      panel.append(badge);
    });
  }
  const receipt = ok && run.mode === "main" ? result.chapterLoot : null;
  const replay = ok && run.mode === "replay" ? result.chapterLoot : null;
  rewardRow(el3("payout"), receipt || replay, () => quarters.open("loot", replay ? { id: replay.items[0], filter: "owned" } : { receipt: c }));
  if (replay) set("review", "本回最佳 " + stars2(result.best) + (result.improved ? "　·　刷新纪录" : "") + (replay.pay ? "\n三星赏赐 +" + replay.pay + " 文" : ""));
  el3("returnCamp").hidden = !ok || practice || limit;
  showEarnings(receipt);
  el3("award").scrollTop = 0;
  const next = el3("again"), extra2 = el3("bonus");
  extra2.hidden = false;
  const retry = () => {
    if (run.retry()) enter();
  };
  const fresh = () => play({ chapter: c, limit, fresh: true });
  if (!ok) {
    next.textContent = "重试本关";
    next.onclick = retry;
    extra2.textContent = "换阵重来";
    extra2.onclick = fresh;
  } else if (run.kit) {
    next.textContent = "再试一次";
    next.onclick = () => playKit(run.kit);
    extra2.textContent = "返回试穿";
    extra2.onclick = refit;
  } else if (practice) {
    next.textContent = s.index < 59 ? "试下一关" : "再试本关";
    next.onclick = () => play({ practice: s.index < 59 ? s.index + 1 : s.index });
    extra2.textContent = "选章";
    extra2.onclick = () => choose();
  } else if (run.mode === "main" && !run.complete) {
    next.textContent = "继续历练";
    next.onclick = enter;
    extra2.textContent = "限箭挑战";
    extra2.onclick = () => play({ chapter: c, limit: true });
  } else {
    next.textContent = run.mode === "main" ? "看凯旋战报" : "换阵再战";
    next.onclick = run.mode === "main" ? portable2 ? archives : () => location.href = "classic.html" : fresh;
    extra2.textContent = "选章";
    extra2.onclick = () => choose(limit);
  }
}
function combat() {
  return round.index >= 7 && (run.mode === "main" || run.drill);
}
var drillType = () => round.index === 7 ? "blast" : "bounce";
function protection() {
  if (run.drill && run.kit) return { ...defense({}, true), [drillType()]: 1 };
  const stats = defense(run.profile);
  if (run.drill) {
    const k = drillType();
    if (run.loan === true) stats[k] = Math.max(1, stats[k]);
    if (run.loan === false) stats[k] = 0;
  }
  return stats;
}
function healthBar() {
  const bar = el3("health"), loan = el3("loan");
  loan.hidden = !(run.drill || run.kit);
  const test = el3("testGuard");
  test.hidden = !(run.kit && run.kit.suit !== "own" && !run.drill);
  test.textContent = run.kit?.suit === "plate" ? "试挡爆炸" : "试挡反弹";
  if (run.kit) {
    loan.textContent = run.drill ? "回试射" : round.mounted ? "换步射" : "换骑射";
    loan.removeAttribute("aria-pressed");
  }
  set("suitName", suitLabel(round.gear));
  bar.hidden = !combat();
  if (bar.hidden) return;
  const d = protection(), left = reserves(round.condition, d);
  bar.replaceChildren("生命");
  bar.setAttribute("aria-label", "生命 " + left.health + " / " + d.health);
  for (let i = 0; i < d.health; i++) {
    const dot2 = document.createElement("i");
    if (i >= left.health) dot2.className = "lost";
    bar.append(dot2);
  }
  for (const [kind, label] of [["bounce", "防反"], ["blast", "防爆"]]) {
    if (!d[kind]) continue;
    const n = document.createElement("span");
    n.textContent = label + " " + left[kind] + "/" + d[kind];
    bar.append(n);
  }
  if (run.drill && !run.kit) {
    const on = !!d[drillType()];
    if (run.loan != null) round.gear.armor = on ? round.index === 7 ? "plate" : "mail" : null;
    set("suitName", suitLabel(round.gear));
    loan.setAttribute("aria-pressed", String(on));
    loan.textContent = (on ? "卸下" : "试穿") + (round.index === 7 ? "镇岳铠" : "玄鳞甲");
  }
}
el3("testGuard").onclick = () => {
  if (run.kit && !run.drill && run.kit.suit !== "own" && !busy && !draw2 && !pending && !round.projectile) kitDrill(run.kit);
};
el3("loan").onclick = () => {
  if (run.kit && run.drill) {
    if (!busy && !draw2 && !threat && !round.projectile) playKit(run.kit);
    return;
  }
  if (run.kit) {
    if (!busy && !draw2 && !pending && !round.projectile) playKit({ ...run.kit, mounted: !round.mounted });
    return;
  }
  if (!run.drill || threat || round.projectile) return;
  round.ward = null;
  run.loan = !protection()[drillType()];
  round.condition = condition();
  healthBar();
  hint();
  set("receipt", "");
};
function clearThreat() {
  threat = null;
  warning(g, null);
  el3("game").classList.remove("engage");
}
function stop(e, aim) {
  const d = combat() ? protection() : null;
  const risk = d && incoming(round, e, d);
  if (!risk) return settle(e, aim);
  threat = { ...risk, x: risk.source.x / g.w, y: risk.source.y / g.h, e, aim, d, at: time };
  el3("game").classList.add("engage");
  warning(g, threat, 0);
  normalButton();
  sound.play("danger");
  report(risk.kind === "blast" ? "墨灯爆炸" : "木盾反弹", risk.duration + 0.5);
  cue("快格挡！点画面或按空格");
  set("action", "点按格挡");
  el3("tension").style.transform = "scaleX(1)";
  updateStock();
}
function guard(tapped) {
  const { e, aim, d, kind } = threat;
  e.lateBlock = tapped && (time - threat.at) / threat.duration >= 0.75;
  const result = defend(round.condition, d, kind, tapped);
  clearThreat();
  const rest2 = result === "rest";
  const effect = el3("impact");
  effect.setAttribute("data-result", result);
  effect.style.left = g.heroX + "px";
  effect.style.top = g.foot - g.size * 0.49 + "px";
  effect.style.width = g.size * 0.85 + "px";
  effect.classList.remove("flash");
  const fx = suitFX(round.gear);
  const blocked = result === "parry" || result === "absorb";
  if (blocked && fx) round.ward = { at: time, kind, result, fx };
  else {
    void effect.offsetWidth;
    effect.classList.add("flash");
  }
  if (rest2 || run.drill) {
    round.done.clear();
    round.litAt.clear();
    round.finished = false;
    e.won = false;
  }
  sound.play(blocked ? fx ? fx.kind === "plate" ? "rockGuard" : "tideGuard" : "parry" : "hurt");
  const text = { parry: "格挡成功", absorb: kind === "blast" ? "镇岳铠挡下爆炸" : "玄鳞甲挡下反弹", hurt: "受伤 · 生命 −1", rest: "重整本关" }[result];
  if (run.drill) {
    normalButton();
    hint();
    healthBar();
    updateStock();
    report(text, 1.45, rest2 ? "生命和护甲已恢复" : run.kit ? "下次试射恢复护甲" : "可再次试射");
    return;
  }
  settle(e, aim, text, rest2);
}
function settle(e, aim, feedback = "", rest2 = false) {
  normalButton();
  const s = round;
  const before = lootSnapshot(run.profile), alreadyHonored = !!run.profile.honors?.[s.chapter];
  if (e.blocked === "ink") s.special.push("ink");
  const data = run.commit({
    hits: e.hits,
    far: s.far,
    lateBlock: e.lateBlock,
    special: s.special,
    hit: e.hits > 0,
    perfect: e.perfect,
    kinds: e.kinds,
    blocked: !!e.blocked,
    mounted: s.mounted,
    precision: s.precision,
    won: e.won,
    snapshot: combat() ? { ...snapshot(s), condition: s.condition } : snapshot(s),
    trick: rest2 ? "" : e.trick,
    title: nameOf2(s),
    attemptedKind: remaining()[0]
  });
  warn(data.error);
  if (data.stored && data.discovered?.length) {
    sound.play("rare");
    feedback = "秘藏 · " + data.discovered.join(" · ");
  }
  const prizes = data.stored ? prizeEvents(before, run.profile) : [];
  updateMap();
  healthBar();
  if (e.won) {
    const honor = run.mode === "main" && data.stored && data.chapter && !alreadyHonored && !!run.profile.honors?.[s.chapter];
    const finish2 = run.complete || data.chapter;
    report(
      feedback || e.trick || (e.perfect ? "正中金芯" : "破阵"),
      finish2 ? 1.75 : 1.2,
      data.item ? data.item + " · +" + data.pay + " 文" : s.shots + " 箭过关"
    );
    if (data.gifts?.length) el3("receipt").prepend(icon(data.itemId || data.gifts[0], 38));
    if (data.secrets?.length) {
      const tip = document.createElement("small");
      tip.className = "q-secret";
      tip.textContent = "解锁 · " + secretNames(data.secrets).join("　");
      el3("receipt").append(tip);
    }
    sound.play("clear");
    cue(finish2 ? run.mode === "practice" ? "练习完成" : s.chapterName + " · 全回告捷" : "下一关 · " + nameOf2(level(run.index)));
    pending = { time: time + (prizes.length || honor ? 0.86 : finish2 ? 1.85 : 1.26), finish: finish2, ok: true, data, prizes, honor };
    set("action", honor ? "领受封赏" : finish2 ? "查看战报" : "下一关");
    won = finish2;
  } else {
    const blocked = { ink: "墨灯挡箭，试试高抛或等它移开", gate: "先击中门闩再取后靶", flag: "帘子合上了，稍等再射" };
    const message = blocked[e.blocked] || (!s.burst ? "在画面上拖动，让金线穿过目标" : e.explode ? "开花时，让光圈罩住更多目标" : "瞄准花心，等箭到时再点一下");
    s.feedback = e.hits ? s.hint : message;
    if (feedback) {
      report(feedback, 1.4, rest2 ? "生命和护甲恢复，重试本关" : e.hits ? "命中 " + e.hits + " 个" : "");
      if (e.blocked === "ink") cue("切换高抛或避开墨灯");
      else hint();
    } else if (!e.hits) {
      sound.play("miss");
      ghost = aim;
      report(e.blocked ? "被挡住了" : "差一点", 0.77);
      cue(s.done.has("gold") ? "金灯已用，直接射剩余目标" : message);
    } else {
      report(e.trick || "命中 " + e.hits + " 个", 0.73);
      hint();
    }
    if (s.finished) {
      pending = { time: time + 1.06, finish: true, ok: false, data };
      set("action", "再试一次");
    }
  }
  updateStock();
  if (!s.finished) applyOutfit();
  if (!e.won && prizes.length) reveal.open(prizes);
}
function step(dt, bloom = false) {
  const a = round.projectile?.aim;
  const events = advance(g, round, dt, bloom);
  for (const e of events) {
    if (e.type === "lit") {
      if (e.a.x >= g.w * 0.8) round.far = true;
      if (e.a.kind === "jar") sound.play("jar");
      if (e.a.optional) round.special.push(e.a.kind);
      round.litAt.set(e.a.id, { time, x: e.a.x / g.w, y: e.a.y / g.h, kind: e.a.kind });
      paint4.burst(e.a, e.a.r * 1.8, "#ffb735");
      sound.play("hit", e.hits);
      if (e.a.kind === "gold") paint4.burst(e.a, g.radius * CHAIN, "#ffe687", true);
      updateStock();
    } else if (e.type === "bloom") {
      sound.play("bloom");
      paint4.burst(e.a, g.radius * BLOOM, "#ff9648", true);
    } else if (e.type === "link") paint4.link(e.a, e.b);
    else if (e.type === "stop") stop(e, a);
  }
}
function cancel() {
  if (!draw2) return;
  held = time - draw2.started;
  shotAim = draw2.aim;
  stowed = true;
  releaseAt = time;
  draw2 = null;
  normalButton();
  hint();
  updateStock();
}
function shoot() {
  if (!draw2) return;
  const aim = draw2.aim;
  held = draw2.started == null ? 0.6 : time - draw2.started;
  shotAim = aim;
  stowed = false;
  draw2 = null;
  ghost = null;
  if (!launch(g, round, aim)) return;
  round.far = false;
  round.special = [];
  const fx = suitFX(round.gear);
  sound.play("shot");
  if (fx) sound.play(fx.kind === "plate" ? "rockShot" : "tideShot", fx.full ? 1 : 0.55);
  releaseAt = time;
  updateStock();
  normalButton();
  if (round.burst) {
    set("action", "点按开花");
    btn.classList.add("live");
    cue(round.form === "gold" && !round.done.has("gold") ? "金灯已定住，命中就能传火" : "光圈罩住目标，再点一下");
  } else {
    set("action", "箭已出弦");
    cue(run.drill ? "留意反击，预警时点按格挡" : round.hint);
  }
}
function press(source, e) {
  if (!ready || busy || view !== "game" || menu.open || quarters.panel.open || celebrating()) return;
  if (threat) {
    guard(true);
    return;
  }
  if (pending) {
    if (source !== "field") proceed();
    return;
  }
  if (round.projectile) {
    if (round.burst) step(0, true);
    return;
  }
  round.ward = null;
  if (run.drill && !run.kit) {
    wake2();
    const a = targets(g, round).lamps.find((v) => v.kind === (round.index === 7 ? "ink" : "shield"));
    draw2 = { aim: aimAt(trajectory(g, round), a.x, a.y) };
    shoot();
    return;
  }
  if (draw2?.latched) {
    shoot();
    return;
  }
  if (draw2) return;
  const target2 = source === "field";
  if (target2 && (e.clientX < g.x * 0.96 || e.clientY > g.h * 0.82)) return;
  wake2();
  releaseAt = -10;
  draw2 = { source, id: e?.pointerId, started: time, aim: target2 ? aimAt(trajectory(g, round), e.clientX, e.clientY) : 0 };
  if (e) e.currentTarget.setPointerCapture(e.pointerId);
  if (run.drill && run.kit) {
    round.condition = condition();
    healthBar();
    draw2.aim = drillAim();
  }
  sound.play("draw");
  const fx = suitFX(round.gear);
  if (fx?.full) sound.play(fx.kind === "plate" ? "rockDraw" : "tideDraw");
  set("receipt", "");
  until = 0;
  set("action", "松手出箭");
  updateStock();
  if (run.drill) cue("已瞄准机关，松手试射");
  else if (target2) cue("拖动瞄准，松手出箭");
  else hint();
}
function drillAim() {
  const a = targets(g, round).lamps.find((v) => v.kind === (round.index === 7 ? "ink" : "shield"));
  return aimAt(trajectory(g, round), a.x, a.y);
}
function move(e) {
  if (!draw2 || draw2.id !== e.pointerId || draw2.latched) return;
  if (draw2.source === "field") {
    draw2.stow = e.clientX < g.x * 0.89 || e.clientY > g.h * 0.86;
    draw2.aim = run.drill ? drillAim() : aimAt(trajectory(g, round), e.clientX, e.clientY);
  } else {
    const b = btn.getBoundingClientRect();
    draw2.stow = e.clientX < b.left - 14 || e.clientX > b.right + 14 || e.clientY < b.top - 32 || e.clientY > b.bottom + 20;
  }
  set("action", draw2.stow ? "松手收弓" : "松手出箭");
}
function release2(e) {
  if (!draw2 || draw2.latched || draw2.id !== e?.pointerId) return;
  if (e) move(e);
  if (draw2.stow) {
    cancel();
    return;
  }
  if (!run.drill && draw2.source !== "field" && time - draw2.started < 0.15) {
    draw2.latched = true;
    set("action", "点按出箭");
    cue("金线经过目标时，再点一下");
  } else shoot();
}
var handledNavigation = false;
document.addEventListener("pointerdown", () => {
  handledNavigation = false;
}, true);
document.addEventListener("click", (e) => {
  if (handledNavigation && e.detail > 0) {
    handledNavigation = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  }
}, true);
for (const [elem, src] of [[field, "field"], [btn, "button"]]) {
  elem.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || !e.isPrimary || view !== "game") return;
    if (pending && src === "button") handledNavigation = true;
    e.preventDefault();
    press(src, e);
  });
  elem.addEventListener("pointermove", move);
  elem.addEventListener("pointerup", release2);
  elem.addEventListener("lostpointercapture", (e) => {
    if (draw2?.id === e.pointerId && !draw2.latched) cancel();
  });
  elem.addEventListener("pointercancel", cancel);
  elem.addEventListener("contextmenu", (e) => e.preventDefault());
}
window.addEventListener("keydown", (e) => {
  if (celebrating() || menu.open || quarters.panel.open || document.querySelector(".kg-edict[open]")) return;
  if (e.key === "Escape" && view === "game") {
    e.preventDefault();
    draw2 ? cancel() : showMenu();
    return;
  }
  if (e.code === "KeyQ" && view === "game" && !e.repeat) {
    el3("arc").click();
    return;
  }
  if (e.code !== "Space" || e.altKey || e.metaKey || e.ctrlKey) return;
  if (view !== "game" && document.activeElement?.tagName === "BUTTON") return;
  e.preventDefault();
  if (!e.repeat) view === "home" ? play() : press("key");
});
window.addEventListener("keyup", (e) => {
  if (e.code === "Space" && draw2?.source === "key") release2();
});
btn.onclick = (e) => {
  if (e.detail === 0) {
    press("key");
    release2();
  }
};
var score = true;
var ambient = true;
var started = false;
function wake2() {
  started = true;
  sound.mix(music, score, ambient);
  el3("sound").setAttribute("aria-pressed", String(music || score || ambient));
}
for (const event of ["pointerdown", "keydown"]) document.addEventListener(event, wake2, { once: true, capture: true });
setInterval(() => {
  if (started && !document.hidden) sound.tick(view === "game" ? round?.chapter ?? -1 : -1, view === "game" && round?.mounted && !menu.open);
}, 80);
function silence() {
  if (started) sound.mix(false, false, false);
}
window.addEventListener("pagehide", silence);
window.addEventListener("pageshow", () => {
  if (started) wake2();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) silence();
  else if (started) wake2();
});
el3("sound").onclick = () => {
  dialog("声音", "各项可单独开关");
  function render() {
    el3("options").replaceChildren();
    ["乐曲", "环境声", "射箭与装备"].forEach((name, i) => {
      const values = [score, ambient, music];
      option(name + " · " + (values[i] ? "开" : "关"), () => {
        values[i] = !values[i];
        [score, ambient, music] = values;
        try {
          storage.setItem("kg89-audio", JSON.stringify(values));
          storage.setItem("kg-v3-muted", JSON.stringify(!music));
        } catch {
        }
        wake2();
        render();
        if (i === 2 && music) sound.play("shot");
      }).setAttribute("aria-pressed", String(values[i]));
    });
  }
  render();
};
function proceed() {
  if (!pending || busy) return;
  const next = pending;
  pending = null;
  const finish2 = () => {
    if (next.finish) summary(next.ok, next.data);
    else enter();
  };
  const invest = () => {
    if (next.honor) pageant.open({ mode: "honor", chapter: round.chapter }, finish2);
    else finish2();
  };
  if (next.prizes?.length) reveal.open(next.prizes, { done: invest });
  else invest();
}
function option(text, action2, extra2 = "") {
  const node2 = document.createElement(typeof action2 === "string" ? "a" : "button");
  node2.textContent = text;
  if (typeof action2 === "string") node2.href = action2;
  else if (action2) node2.onclick = action2;
  else node2.disabled = true;
  if (extra2) {
    const line2 = document.createElement("small");
    line2.textContent = extra2;
    node2.append(line2);
  }
  el3("options").append(node2);
  return node2;
}
function dialog(title, subtitle = "", type = "") {
  cancel();
  menu.classList.toggle("wide", type === "wide");
  set("heading", title);
  set("brief", subtitle);
  el3("rules").hidden = type !== "help";
  el3("options").replaceChildren();
  el3("leave").hidden = true;
  set("resume", view === "game" ? "继续游戏" : "返回");
  el3("resume").onclick = () => menu.close();
  if (!menu.open) menu.showModal();
  menu.scrollTop = 0;
}
function showMenu(help2 = false) {
  if (celebrating() || menu.open || quarters.panel.open || view === "end" || busy) return;
  if (help2) {
    dialog("开弓要诀", "", "help");
    set("stars", view === "game" ? round.limited ? "限箭三星 · 本回五关不重试" : "本回三星 · " + STAR_GOALS[round.chapter].join(" / ") : "");
    return;
  }
  dialog(round.chapterName, round.intro + "\n" + (run.mode === "practice" ? "自由练习 · 不写入存档" : run.error || "箭落后自动存档 · 第 " + (round.index + 1) + " 关"));
  option("箭法与星级", () => {
    menu.close();
    showMenu(true);
  });
  option("营务", camp);
  option("收藏", () => quarters.open("loot"));
  option("选章练习", () => choose());
  if (["practice", "limit"].includes(run.mode)) option("重试此关", () => {
    if (run.retry()) enter();
  });
  else option(portable2 ? "档案与存档" : "档案与旧营", archives);
  el3("leave").hidden = false;
}
function camp() {
  quarters.open("village");
}
function archives() {
  const b = inspectBook(storage);
  if (portable2) return portable2.archive({ storage, b, dialog, option, set, view, home });
  dialog("营中去处", b.profile.name + " · 档案 " + (b.active + 1) + " · 军饷 " + (b.profile.armory?.balance || 0) + " 文");
  for (const [name, href] of [
    ["档案与存档", "archive.html#person"],
    ["历代封赏", "archive.html#journal"],
    ["收藏", "./?camp=loot"],
    ["军需配装", "./?camp=supply"],
    ["同伴委托", "archive.html#quests"],
    ["营中故事", "classic.html?story=warm-return"],
    ["飞灯擂", "lantern.html"],
    ["三分钟试射", "trial.html"],
    ["夜护粮车", "expedition.html"],
    ["机关训练", "field.html"],
    ["经典校场", "classic.html"],
    ["万家灯火", "festival.html"]
  ]) option(name, href);
}
function choose(limit = false) {
  const b = inspectBook(storage);
  dialog(limit ? "限箭试炼" : "十二回 · 六十关", limit ? "每关一箭，双花阵两箭。独立记录，不改变主线。" : "点选章节，自由练习任一关。", "wide");
  chapters.forEach(([name, art3], i) => {
    const cleared = i < b.unlocked;
    const locked = limit && !cleared && i !== 0;
    const best2 = (limit ? b.profile.v8?.limitBest : b.profile.bestChapters)?.[i];
    const current = !b.complete && Math.floor(b.index / 5) === i;
    const tag2 = locked ? "本回通关后解锁" : best2 ? stars2(best2.stars) + " · " + best2.shots + " 箭" : limit ? "开始试炼" : current ? "进度 " + (b.index % 5 + 1) + " / 5" : cleared ? "可再战" : "练习";
    const item = option(chinese[i] + "　" + name, locked ? null : () => selectChapter(i, limit), tag2);
    item.className = "place" + (current && !limit ? " current" : "");
    item.dataset.chapter = i;
    const small = document.createElement("canvas");
    small.width = 320;
    small.height = 110;
    item.append(small);
    sceneFor(art3).then(({ image, tile = 0, cols = 1, rows = 1 }) => {
      const w = image.naturalWidth / cols, h = image.naturalHeight / rows;
      small.getContext("2d").drawImage(image, tile % cols * w, Math.floor(tile / cols) * h + h * 0.19, w, h * 0.52, 0, 0, 320, 110);
    }).catch(() => {
    });
  });
}
function selectChapter(i, limit) {
  const b = inspectBook(storage);
  const retry = b.profile.v8?.[limit ? "limit" : "replay"];
  const ongoing = retry?.chapter === i;
  const current = !b.complete && Math.floor(b.index / 5) === i;
  dialog("第" + chinese[i] + "回 · " + chapters[i][0], chapters[i][3]);
  if (limit || i < b.unlocked) {
    const text = limit ? "限箭试炼" : "换阵再战";
    const opts = { chapter: i, limit };
    const first = option(ongoing ? "续玩 · 第 " + (retry.index % 5 + 1) + " 关" : text, () => play(opts));
    if (ongoing) option("从头换阵", () => play({ ...opts, fresh: true }));
    else first.className = "full";
  }
  if (!limit) {
    if (current) option("继续主线 · 第 " + (b.index + 1) + " 关", () => play()).className = "full";
    for (let k = 0; k < 5; k++) {
      const j = i * 5 + k;
      const node2 = option(chinese[k] + " · " + nameOf2(level(j)), () => play({ practice: j }));
      node2.dataset.practice = j;
    }
    const label = document.createElement("div");
    label.className = "full";
    label.textContent = "单关练习不改变进度，不发放奖励。";
    el3("options").append(label);
  }
  set("resume", "返回选章");
  el3("resume").onclick = () => choose(limit);
}
el3("arc").onclick = () => {
  if (draw2 || round.projectile || pending || menu.open || threat) return;
  if (run.kit) {
    refit();
    return;
  }
  if (run.drill) {
    home();
    quarters.open("supply", "armor");
    return;
  }
  round.high = !round.high;
  ghost = null;
  updateStock();
  hint();
  if (!["high", "highFan"].includes(round.form)) cue(round.high ? "高抛 · 箭路抬高，越过近处障碍" : "平射 · 适合穿过多个目标");
};
el3("guide").onclick = () => showMenu(true);
el3("pause").onclick = () => showMenu();
el3("leave").onclick = el3("exit").onclick = home;
el3("start").onclick = () => play();
el3("hard").onclick = () => choose(true);
el3("choose").onclick = () => choose(false);
el3("gallery").onclick = () => quarters.open("loot");
el3("camp").onclick = el3("returnCamp").onclick = el3("badge").onclick = camp;
document.addEventListener("visibilitychange", () => {
  if (document.hidden && view === "game") showMenu();
});
window.addEventListener("blur", () => {
  if (view === "game") showMenu();
});
window.addEventListener("resize", () => {
  if (ready) {
    cancel();
    resize();
  }
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
function frame(now) {
  const dt = Math.min(0.066, Math.max(0, (now - last) / 1e3));
  last = now;
  if (!menu.open && !quarters.panel.open && !celebrating() && !busy) {
    time += dt;
    if (view === "game") {
      if (until && time >= until) {
        set("receipt", "");
        until = 0;
      }
      if (draw2) {
        if (run.drill) draw2.aim = drillAim();
        else if (draw2.source !== "field") draw2.aim = sweep(time - draw2.started, round.gear.gain);
        el3("tension").style.transform = "scaleX(" + draw2.aim + ")";
      }
      if (threat) {
        const amount = (time - threat.at) / threat.duration;
        if (amount >= 1) guard(false);
        else {
          warning(g, threat, amount);
          el3("tension").style.transform = "scaleX(" + (1 - amount) + ")";
        }
      } else if (pending) {
        if (time >= pending.time) proceed();
      } else {
        step(dt);
        if (round.projectile && round.burst) {
          const ripe = bloomReady(g, round);
          if (ripe !== btn.classList.contains("ripe")) {
            btn.classList.toggle("ripe", ripe);
            set("action", ripe ? "现在开花" : "点按开花");
            if (ripe) sound.play("focus");
          }
        }
      }
      const target2 = (round.index % 5 + count() / round.kinds.length) / 5;
      light4 += (target2 - light4) * (1 - Math.exp(-dt * 5));
    }
    paint4.draw(g, { home: view === "home", round: view === "home" ? homeArcher : round, aim: draw2?.aim ?? null, chargeAge: draw2 ? time - draw2.started : 0, ghost, time, dt, light: light4, after: time - releaseAt < 0.74 ? time - releaseAt : null, held, shotAim, cancel: stowed, won });
  }
  requestAnimationFrame(frame);
}
async function init() {
  const book = inspectBook(storage), p = book.profile;
  homeArcher = { tier: Math.max(1, outfitTier(p, book.index)), character: p.character === "male" ? "male" : "female", mounted: false, gear: wardrobe(p) };
  await Promise.all([el3("city").decode(), dress(homeArcher, imageFor), document.fonts.load("24px KG", "开弓大漠残阳"), document.fonts.ready]);
  try {
    music = !JSON.parse(storage.getItem("kg-v3-muted"));
  } catch {
  }
  score = ambient = music;
  try {
    const saved = JSON.parse(storage.getItem("kg89-audio"));
    if (Array.isArray(saved) && saved.length === 3 && saved.every((v) => typeof v === "boolean")) [score, ambient, music] = saved;
  } catch {
  }
  el3("sound").setAttribute("aria-pressed", String(music || score || ambient));
  const [part, args] = location.hash.slice(1).split("?");
  const query = new URLSearchParams(portable2 ? args : location.search);
  const start = portable2 ? part === "camp.html" : /\/camp(?:\.html)?$/.test(location.pathname);
  ready = true;
  el3("loading").hidden = true;
  changeView("home");
  if (start) {
    const opts = query.has("practice") ? { practice: +query.get("practice") } : query.has("chapter") ? { chapter: +query.get("chapter"), limit: query.get("limit") === "1" } : {};
    opts.drill = query.get("drill") === "1";
    if (query.has("kit")) opts.kit = { suit: query.get("kit"), showHelm: !query.has("bare"), mounted: opts.practice === 17 };
    play(opts);
  } else {
    home();
    const tab = query.get("camp");
    if (tab === "supply") quarters.open(tab, query.get("slot"));
    if (tab === "fit" || tab === "gear") {
      quarters.open("supply", "armor");
      const id = query.get("item");
      pageant.open(tab === "fit" ? { mode: "fit", suit: query.get("suit") === "mail" ? "mail" : "plate", mounted: query.has("ride") } : { mode: "buy", preview: true, id: id === "mail" ? "mail" : "plate" });
    }
    if (tab === "promotion") {
      quarters.open("loot", { filter: "edicts" });
      const c = Number(query.get("chapter"));
      pageant.open({ mode: "honor", chapter: c >= 1 && c <= 12 && Number.isInteger(c) ? c - 1 : 11, preview: true });
    }
    if (["loot", "stars", "journal", "village", "quests"].includes(tab)) quarters.open(tab, query.get("filter") === "missing" ? { filter: "missing" } : void 0);
    if (tab === "prizes" || tab === "reveal") quarters.open("loot", { filter: "prizes" });
    if (tab === "reveal") reveal.open(demonstration(), { preview: true });
    if (tab === "edict") {
      const p2 = inspectBook(storage).profile;
      quarters.open("loot", { filter: "edicts" });
      openEdict(p2, Math.max(0, ...Array.from({ length: 12 }, (_, i) => hasEdict(p2, i) ? i : 0)));
    }
  }
  requestAnimationFrame(frame);
}
init().catch((e) => {
  console.error(e);
  el3("loading").hidden = true;
  warn("场景加载失败，请重新打开《开弓》。");
});
