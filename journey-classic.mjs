// release/lantern-701/public/camp-menu.mjs
function installCampMenu(beforeOpen = () => {
}) {
  const header = document.querySelector("header"), links = [...header.querySelectorAll("a")].slice(1);
  const dialog = document.createElement("dialog");
  dialog.className = "journey-dialog camp-menu";
  dialog.setAttribute("aria-label", "营务导航");
  const top = document.createElement("div");
  top.className = "journey-heading";
  const title = document.createElement("h2");
  title.textContent = "营中去处";
  const close = document.createElement("button");
  close.textContent = "×";
  close.setAttribute("aria-label", "关闭营务");
  close.onclick = () => dialog.close();
  top.append(title, close);
  const grid = document.createElement("nav");
  grid.className = "camp-menu-grid";
  for (const a of links) {
    a.textContent = { "archive.html": "人物与收藏", "archive.html#journey": "章节与补星", "trial.html": "同题试射", "field.html": "机关训练" }[a.getAttribute("href")] || a.textContent;
    grid.append(a);
  }
  const precision = document.createElement("a");
  precision.href = "expedition.html";
  precision.textContent = "出征 · 夜护粮车";
  const armory = document.createElement("a");
  armory.href = "archive.html#armory";
  armory.textContent = "军需与配装";
  grid.append(precision, armory);
  dialog.append(top, grid);
  document.body.append(dialog);
  const open = document.createElement("button");
  open.id = "camp-menu-open";
  open.textContent = "营务";
  open.onclick = () => {
    beforeOpen();
    dialog.showModal();
  };
  header.append(open);
}

// release/lantern-701/public/camp-economy.mjs
var GOODS = [
  { id: "steady", slot: "bow", name: "定弦弓", price: 90, note: "蓄力放慢 6% / 9% / 12%，便于细调。" },
  { id: "swift", slot: "bow", name: "游骑弓", price: 120, note: "蓄力加快 6% / 9% / 12%，适合熟练弓手。" },
  { id: "wind", slot: "arrow", name: "沉羽箭", price: 110, note: "风偏减少 10% / 15% / 20%。" },
  { id: "broad", slot: "arrow", name: "校场箭", price: 100, note: "命中范围增加 3% / 5% / 7%。" },
  { id: "guard", slot: "guard", name: "稳腕护具", price: 80, note: "蓄力放慢 3% / 4% / 5%。" },
  { id: "saddle", slot: "mount", name: "合身马鞍", price: 130, note: "骑射起伏减少 8% / 12% / 16%。" }
];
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
function starPay(p, chapter, stars) {
  return stars === 3 ? credit(p, "stars-" + chapter, 60, "三星赏赐 · 第" + (chapter + 1) + "回") : 0;
}
function loadout(p, competitive = false) {
  if (competitive) return {};
  const a = account(p), out = {};
  for (const g2 of GOODS) if (a.equipped[g2.slot] === g2.id && a.items[g2.id] >= 1) out[g2.id] = Math.min(3, a.items[g2.id]);
  return out;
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

// release/lantern-701/public/camp-equipment.mjs
var EQUIPMENT = {
  "relic-3-7": { name: "行军地图", note: "主线关卡详情显示当前机关的行动顺序。" },
  "relic-5-2": { name: "教头手札", note: "主线拉弓时显示练习落点提示。" },
  "relic-1-2": { name: "护弓绳", note: "主线蓄力放慢 8%，留出细调时间。" },
  "relic-3-0": { name: "小马蹄铁", note: "主线骑射起伏减少 10%；站射不生效。" }
};
function activeEquipment(p, competitive = false) {
  return !competitive && EQUIPMENT[p.tool] && p.loot?.[p.tool] > 0 ? p.tool : null;
}
function applyEquipment(b, s2) {
  if (s2.trialSeed || s2.competitive) return b;
  if (s2.tool === "relic-1-2") b.gain *= 0.92;
  if (s2.tool === "relic-3-0" && b.mounted) b.rideAmplitude *= 0.9;
  return b;
}
function migrateQuestTools(p) {
  if (p.questToolsV5) return;
  const gifts2 = { cook: "relic-1-2", guard: "relic-3-7", coach: "relic-3-0", coach2: "relic-5-2" };
  p.loot ?? (p.loot = {});
  for (const [id, gift] of Object.entries(gifts2)) if (p.quests?.[id]?.claimed) p.loot[gift] = Math.max(1, p.loot[gift] || 0);
  p.questToolsV5 = true;
}

// release/lantern-701/public/content.mjs?v=oct25-arrow1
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

// release/lantern-701/public/engine.mjs
var GOAL = RANKS.length;
var RECIPES = ["soft", "soft", "soft", "stubborn", "volley", "soft", "stubborn", "wind", "shaky", "volley", "soft", "soft", "willow", "willow", "volley", "moving", "moving", "moving", "wind", "volley", "mounted", "mounted", "mounted", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"].concat(["wind", "moving", "wind", "moving", "volley", "willow", "shaky", "willow", "moving", "volley", "mounted", "mounted", "wind", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"]);
function seedNumber(text2) {
  let h = 2166136261;
  for (const c of String(text2)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

// release/lantern-701/public/camp-experience.mjs
var ARROWS = { standard: { name: "练习箭", note: "稳稳当当，适合每一关。" }, light: { name: "燕羽箭", note: "蓄力快 20%，受风偏移增加 45%。" }, heavy: { name: "铁羽箭", note: "蓄力慢 15%，受风偏移减少 45%。" } };
function tuneBow(b, s2) {
  const gear = s2.trialSeed ? "standard" : s2.arrow || "standard";
  b.arrow = gear;
  b.windScale = gear === "light" ? 1.45 : gear === "heavy" ? 0.55 : 1;
  b.gain *= gear === "light" ? 1.2 : gear === "heavy" ? 0.85 : 1;
  if (s2.precision) b.radius *= 0.62;
  if (s2.mission === 2) {
    b.moving = true;
    b.speed = 0.7;
    b.targetAmplitude = 10;
  }
  if (s2.trialSeed) {
    const n = seedNumber(s2.trialSeed + ":" + s2.mission + ":" + s2.phase);
    b.phase = n % 628 / 100;
    b.distance = 45 + n % 56;
    b.wind = 5;
    b.moving = true;
    b.targetAmplitude = 12 + n % 12;
    b.speed = 0.65;
    b.radius = Math.max(19, b.radius);
  }
  return applyLoadout(applyEquipment(b, s2), s2);
}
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
function sceneTheme(m) {
  return m >= 55 ? "outpost" : m >= 50 ? "fort" : m >= 45 ? "ceremony" : m >= 30 ? "winter" : m >= 20 ? "fort" : m >= 10 ? "outpost" : "autumn";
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
function trialSeed(value, date = new Date(Date.now() + 8 * 36e5)) {
  const clean = String(value || "").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 32);
  return clean || "daily-" + date.toISOString().slice(0, 10);
}
function trialReview(r) {
  if (!r.shots) return "先开一箭，下次就有你的故事。";
  if (r.bestStreak >= 5) return `最长连中 ${r.bestStreak} 箭，松弦之间已有章法。`;
  if (r.perfect >= 3) return `留下 ${r.perfect} 次神射，稳心便是好弓。`;
  return r.hits / r.shots >= 0.6 ? "箭路渐稳，再试一回，或许就是新纪录。" : "失手也是练习。记住落点，再拉一弓。";
}
STAR_GOALS.push(["五关走完", "命中率 ≥ 80%", "神射 ≥ 3 次"], ["五关走完", "命中率 ≥ 85%", "神射 ≥ 5 次"]);

// release/lantern-701/public/camp-challenge.mjs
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
  const score = chapterScore(records, c);
  if (!score) return null;
  p.chapterResults ?? (p.chapterResults = {});
  if (p.chapterResults[eventId]) return p.chapterResults[eventId];
  p.bestChapters ?? (p.bestChapters = {});
  const previous = p.bestChapters[c] || (eventId.startsWith("main-") ? null : chapterScore(p.records, c));
  const better = !previous || score.stars > previous.stars || score.stars === previous.stars && (score.accuracy > previous.accuracy || score.accuracy === previous.accuracy && score.perfect > previous.perfect);
  if (better || !p.bestChapters[c]) p.bestChapters[c] = better ? score : previous;
  return p.chapterResults[eventId] = { ...score, previous, improved: better };
}

// release/lantern-701/public/camp-story.mjs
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
function storyShot(p, result2, kind) {
  const state = storyState(p);
  if (!result2.hit || !["first", "second"].includes(state.stage)) return false;
  const expected = state.stage === "first" ? STORY_CHOICES[state.choice]?.kind : "disc";
  if (kind !== expected && !(expected === "jar" && result2.brokenJars > 0) && !(state.stage === "second" && kind === "gate")) return false;
  state.count++;
  const goal = state.stage === "first" ? 1 : 2;
  if (state.count >= goal) {
    state.stage = state.stage === "first" ? "first-ready" : "reward";
    state.count = 0;
  }
  return true;
}
function advanceStory(p) {
  const state = storyState(p);
  if (state.stage !== "first-ready") return false;
  state.stage = "second";
  state.count = 0;
  return true;
}
function claimStory(p) {
  const state = storyState(p);
  if (state.stage !== "reward") return false;
  const choice = STORY_CHOICES[state.choice], a = account(p), receipt = "story-" + STORY_ID;
  if (a.receipts[receipt]) {
    state.stage = "complete";
    return false;
  }
  a.receipts[receipt] = true;
  a.balance += 100;
  a.earned += 100;
  a.ledger.unshift({ id: receipt, label: "归营热饭 · 老周谢礼", amount: 100, at: Date.now() });
  a.ledger = a.ledger.slice(0, 60);
  p.loot ?? (p.loot = {});
  p.loot[choice.gift] = (p.loot[choice.gift] || 0) + 1;
  state.stage = "complete";
  state.completedAt = Date.now();
  return true;
}
function storyChapter(p) {
  const stage = storyState(p).stage;
  return (stage === "first" || stage === "second") && chapterUnlocked(p, 0) ? "camp.html?chapter=0" : "camp.html";
}

// release/lantern-701/public/atlas-art.mjs?v=reward60
var PROP_RECTS = { jar: [20, 25, 490, 490], rope: [560, 10, 420, 560], shield: [1030, 20, 490, 500], jarBroken: [10, 535, 515, 465], ropeBroken: [550, 580, 450, 410], shieldBroken: [1015, 530, 515, 475] };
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
var RELIC_MASKS = {
  19: "607,348 650,348 650,340 754,340 754,521 607,521",
  23: "1353,355 1425,355 1425,340 1520,340 1520,521 1353,521",
  38: "1169,694 1313,694 1313,832 1220,832 1220,849 1169,849",
  46: "1180,850 1220,850 1220,835 1303,835 1303,1013 1180,1013"
};
var iconSerial = 0;
function atlasIcon(element, file, rect, label = "", size = [1536, 1024]) {
  const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg"), image = document.createElementNS(ns, "image");
  file = new URL(file, import.meta.url).href;
  svg.setAttribute("viewBox", rect.join(" "));
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", label);
  svg.style.cssText = "display:block;width:100%;height:100%;overflow:hidden";
  const mask = RELIC_MASKS[RELIC_RECTS.indexOf(rect)];
  if (mask) {
    const defs2 = document.createElementNS(ns, "defs"), clip = document.createElementNS(ns, "clipPath"), polygon = document.createElementNS(ns, "polygon"), id = "atlas-crop-" + ++iconSerial;
    clip.setAttribute("id", id);
    clip.setAttribute("clipPathUnits", "userSpaceOnUse");
    polygon.setAttribute("points", mask);
    clip.append(polygon);
    defs2.append(clip);
    svg.append(defs2);
    image.setAttribute("clip-path", `url(#${id})`);
  }
  image.setAttribute("href", file);
  image.setAttributeNS("http://www.w3.org/1999/xlink", "href", file);
  image.setAttribute("width", String(size[0]));
  image.setAttribute("height", String(size[1]));
  svg.append(image);
  element.replaceChildren(svg);
  element.style.background = "none";
  const cropId = "atlas-bounds-" + ++iconSerial, bounds = document.createElementNS(ns, "clipPath"), box = document.createElementNS(ns, "rect"), defs = document.createElementNS(ns, "defs"), group = document.createElementNS(ns, "g");
  bounds.setAttribute("id", cropId);
  bounds.setAttribute("clipPathUnits", "userSpaceOnUse");
  ["x", "y", "width", "height"].forEach((key, i) => box.setAttribute(key, rect[i]));
  bounds.append(box);
  defs.append(bounds);
  svg.append(defs);
  group.setAttribute("clip-path", `url(#${cropId})`);
  group.append(image);
  svg.append(group);
  const status = document.createElement("button");
  status.type = "button";
  status.textContent = "载入藏品…";
  status.disabled = true;
  status.style.cssText = "font:inherit;font-size:12px;line-height:1.4;padding:4px;max-width:100%;color:inherit;background:transparent;border:0";
  element.append(status);
  svg.style.display = "none";
  let attempt = 0;
  const load = () => {
    const probe = new Image();
    status.disabled = true;
    status.textContent = "载入藏品…";
    const timer = setTimeout(() => probe.onerror(), 12e3);
    probe.onload = () => {
      clearTimeout(timer);
      if (!svg.isConnected) return;
      image.setAttribute("href", probe.src);
      image.setAttributeNS("http://www.w3.org/1999/xlink", "href", probe.src);
      svg.style.display = "block";
      status.remove();
    };
    probe.onerror = () => {
      clearTimeout(timer);
      if (!svg.isConnected) return;
      status.textContent = "图片未载入 · 点击重试";
      status.disabled = false;
    };
    probe.src = attempt++ ? file + (file.includes("?") ? "&" : "?") + "retry=" + Date.now() : file;
  };
  status.onclick = load;
  load();
}

// release/lantern-701/public/story-ui.mjs
function installStory({ profile: profile2, save, beforeOpen = () => {
} }) {
  const dialog = document.createElement("dialog");
  dialog.className = "journey-dialog story-dialog";
  dialog.setAttribute("aria-label", "老周的故事：归营热饭");
  document.body.append(dialog);
  let history = 0;
  const make = (tag, text2) => {
    const e = document.createElement(tag);
    e.textContent = text2;
    return e;
  };
  const chapters = (choice) => [
    ["一 · 夜饭未凉", "暮色将至，巡营的弟兄还没回来。老周守着灶火：“饭能热，人也得找得着路。你替我拿个主意？”"],
    ["二 · 留一张席", "“多亏你。空位我也留好了。”老周把两块练弓木牌摆到远处：“替我试试新兵明日用的靶，等他们回来，也有本事可学。”"],
    ["三 · 总有人等你", choice.ending]
  ];
  function paint() {
    const state = storyState(profile2), choice = STORY_CHOICES[state.choice] || STORY_CHOICES.supper;
    dialog.replaceChildren();
    const top = make("div", "");
    top.className = "journey-heading";
    const close = make("button", "×");
    close.setAttribute("aria-label", "关闭故事");
    close.onclick = () => dialog.close();
    top.append(make("h2", "归营热饭"), close);
    dialog.append(top);
    const portrait = make("div", "");
    portrait.className = "story-portrait";
    atlasIcon(portrait, "art/npc-actions-v5.webp", [627, 0, 313.5, 300], "伙头兵老周", [1254, 1254]);
    dialog.append(portrait);
    const stage = state.stage === "new" || state.stage === "first" ? 0 : state.stage === "first-ready" || state.stage === "second" ? 1 : 2;
    const [title, body] = chapters(choice)[state.stage === "complete" ? history : stage];
    dialog.append(make("small", "伙头兵老周 · 营中往事"), make("h3", title), make("p", body));
    const actions = make("div", "");
    actions.className = "story-actions";
    const button = (label, fn) => {
      const b = make("button", label);
      b.onclick = () => {
        const before = structuredClone(profile2);
        fn();
        if (save() === false) {
          for (const key of Object.keys(profile2)) delete profile2[key];
          Object.assign(profile2, before);
          paint();
          const error = make("p", "保存未成功，当前步骤已保留，请稍后再试。");
          error.setAttribute("role", "alert");
          dialog.append(error);
          return;
        }
        paint();
      };
      actions.append(b);
    };
    if (state.stage === "new") {
      for (const [id, c] of Object.entries(STORY_CHOICES)) button(c.label, () => chooseStory(profile2, id));
      dialog.append(make("small", "选择会改变谢礼与饭棚陈设，均可完整走完故事。"));
    } else if (state.stage === "first" || state.stage === "second") {
      dialog.append(make("p", state.stage === "first" ? choice.task + " · 0 / 1" : `替新兵试中两次靶心 · ${state.count} / 2`));
      const a = make("a", "去校场办差 →");
      a.href = storyChapter(profile2);
      a.onclick = () => save();
      actions.append(a);
      dialog.append(make("small", "圆靶与门后靶均可试。主线和重练计入，训练与同题试射不计入。"));
    } else if (state.stage === "first-ready") button("接下试靶的事", () => advanceStory(profile2));
    else if (state.stage === "reward") {
      dialog.append(make("p", `老周的谢礼：${choice.giftName} · 军饷 100 文`));
      button("收下谢礼 · 归营落座", () => {
        if (claimStory(profile2)) history = 2;
      });
    } else {
      dialog.append(make("small", `谢礼已收入行囊 · ${choice.giftName} · 饭棚陈设已点亮`));
      const pager = make("div", "");
      pager.className = "journey-pager";
      for (const [delta, label] of [[-1, "← 上一页"], [1, "下一页 →"]]) {
        const b = make("button", label);
        b.disabled = delta < 0 ? history === 0 : history === 2;
        b.onclick = () => {
          history += delta;
          paint();
        };
        pager.append(b);
        if (delta < 0) pager.append(make("span", `${history + 1} / 3`));
      }
      dialog.append(pager);
    }
    dialog.append(actions);
  }
  return () => {
    beforeOpen();
    history = 0;
    paint();
    dialog.showModal();
  };
}

// release/lantern-701/public/camp-later.mjs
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

// release/lantern-701/public/engine.mjs?v=camp-impact2
var GOAL2 = RANKS.length;
var CHAPTERS = ["伙房练手", "强弓远射", "小靶考核", "追风试炼", "马上开弓", "沙场初试", "百步追风", "穿杨试炼", "踏雪骑射", "封帅大比"];
var RECIPES2 = ["soft", "soft", "soft", "stubborn", "volley", "soft", "stubborn", "wind", "shaky", "volley", "soft", "soft", "willow", "willow", "volley", "moving", "moving", "moving", "wind", "volley", "mounted", "mounted", "mounted", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"].concat(["wind", "moving", "wind", "moving", "volley", "willow", "shaky", "willow", "moving", "volley", "mounted", "mounted", "wind", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"]);
function seedNumber2(text2) {
  let h = 2166136261;
  for (const c of String(text2)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
function makeBow(index, seed) {
  const i = Math.max(0, Math.min(GOAL2 - 1, index)), r = seedNumber2(`${seed}:${i}`), type = RECIPES2[i];
  const chapter = Math.floor(i / 5), step = i % 5, strength = 1 + chapter * 0.12, distance = chapter === 0 ? 20 + step * 3 : chapter === 1 ? 40 + step * 8 : chapter === 2 ? 36 + step * 4 : chapter === 3 ? 48 + step * 5 : chapter === 4 ? 42 + step * 6 : chapter === 5 ? 70 + step * 6 : 85 + (chapter - 6) * 10 + step * 5;
  const radius = chapter === 0 ? 44 - step * 3 : chapter === 1 ? 29 - step : chapter === 2 ? 22 - step * 3 : chapter === 3 ? 18 - step : chapter === 4 ? 22 - step * 2 : chapter === 5 ? 16 - step * 0.6 : Math.max(10, 17 - (chapter - 6) * 1.5 - step * 0.5);
  const mounted = chapter === 4 || i === 28 || i === 29 || chapter === 8 || chapter === 9 && step >= 3, moving = chapter === 3 || i >= 26 && i !== 28;
  const speed = moving ? 0.65 + step * 0.16 + (chapter >= 5 ? 0.5 + (chapter - 5) * 0.08 : 0) : type === "willow" ? 0.5 : 0;
  const targetAmplitude = moving ? chapter === 3 ? 16 + step * 5.5 : 38 : type === "willow" ? 12 : 0;
  const rideAmplitude = mounted ? chapter === 4 ? 10 + step * 2 : 18 : 0;
  const b = {
    index: i,
    type,
    chapter,
    chapterName: CHAPTERS[chapter],
    distance,
    strength,
    radius,
    mounted,
    moving,
    speed,
    targetAmplitude,
    rideAmplitude,
    gain: i < 3 ? 31 + r % 3 : Math.max(21, 31 - chapter * 1.4) + r % 2,
    wobble: type === "shaky" ? 3 : 0,
    wind: type === "wind" ? 5 + chapter : 0,
    phase: r % 628 / 100,
    required: step === 4 ? i === 49 ? 3 : 2 : 1,
    bowName: RANKS[i].bowName.split(" · ")[0],
    rank: RANKS[i].title
  };
  Object.assign(b, zoneAt(b, makeDraw()));
  return b;
}
function makeDraw() {
  return { raw: 0, power: 0, elapsed: 0, rebound: false, arrow: 0 };
}
function flightTime(bow2) {
  return 0.15 + bow2.distance * 19e-4;
}
function riderOffset(bow2, t2) {
  return bow2?.mounted ? Math.sin(t2 * 4.2 + bow2.phase) * (bow2.rideAmplitude ?? 18) : 0;
}
function targetState(bow2, draw2, timeOffset = 0) {
  if (!bow2) return { x: 848, y: 442, shotY: 442 };
  const t2 = (draw2?.elapsed || 0) + timeOffset, amp = bow2.targetAmplitude ?? (bow2.moving ? 38 : bow2.type === "willow" ? 12 : 0);
  return { x: 500 + (Math.min(135, bow2.distance) - 20) * 3.2 + Math.sin(t2 * (bow2.horizontalSpeed || 0) + bow2.phase) * (bow2.horizontalAmplitude || 0), y: (bow2.targetY ?? 442) + Math.sin(t2 * bow2.speed + bow2.phase) * amp, shotY: landingY(bow2, draw2?.power || 0, draw2?.elapsed || 0) };
}
function landingY(bow2, power, t2) {
  const drop = bow2.distance * 0.62 / bow2.strength, wind = bow2.wind ? Math.sin(t2 * 1.5 + bow2.phase) * 7 * (bow2.windScale ?? 1) : 0;
  return 580 + drop - power * 2.5 * bow2.strength + riderOffset(bow2, t2) + wind;
}
function zoneAt(bow2, draw2 = makeDraw()) {
  const future = targetState(bow2, draw2, flightTime(bow2)), t2 = draw2.elapsed || 0;
  const zero = landingY(bow2, 0, t2), scale = 2.5 * bow2.strength, c = (zero - future.y) / scale;
  const width = bow2.radius * 2 / scale, perfect = bow2.radius * 0.28 / scale;
  return { min: c - width / 2, max: c + width / 2, perfectMin: c - perfect / 2, perfectMax: c + perfect / 2 };
}
function judge(bow2, power, draw2 = makeDraw()) {
  const zone = zoneAt(bow2, draw2), impact = targetState(bow2, draw2, flightTime(bow2)), shotY = landingY(bow2, power, draw2.elapsed || 0);
  const kind = power < zone.min ? "short" : power > zone.max ? "over" : power >= zone.perfectMin && power <= zone.perfectMax ? "perfect" : "good";
  return { kind, gap: kind === "short" ? zone.min - power : kind === "over" ? power - zone.max : 0, impact: { x: impact.x, y: impact.y, shotY, flight: flightTime(bow2), offset: shotY - impact.y } };
}

// release/lantern-701/public/first-chapter.mjs
var routes = {
  1: { labels: ["大坛 · 金芯穿双坛", "小坛连锁 · 一箭"], quick: ["jar"] },
  4: { labels: ["逐个击破 · 三箭", "落灯破坛 · 两箭"], quick: ["rope", "disc"] }
};
function introChoice(s2) {
  if (s2.trialSeed || s2.phase !== 0 || s2.awaitingNext || s2.complete) return null;
  return routes[s2.mission]?.labels ?? null;
}
function selectIntro(s2, clever) {
  if (!introChoice(s2) || typeof clever !== "boolean") return false;
  s2.clever = clever;
  return true;
}
function introTargets(s2) {
  if (s2.trialSeed) return s2.mission === 1 ? ["jar"] : null;
  return s2.clever === true ? routes[s2.mission]?.quick : null;
}
function setupIntro(b, s2) {
  if (s2.mission > 4 || s2.trialSeed) return;
  const { mission, phase } = s2;
  const clever = s2.clever === true && !!routes[mission];
  b.intro = { mission, phase, clever };
  if (mission === 1) {
    if (clever) b.radius = 21;
    if (phase === 1) b.distance = 65;
  }
  if (mission === 4 && clever && phase === 0) {
    b.targetY = 367;
    b.radius = 14;
  }
  if (mission === 2 || mission === 3 && b.kind === "gate") b.rhythm = true;
}
function wave(t2, period, high, fade) {
  const phase = ((t2 + 0.58) % period + period) % period;
  return Math.max(0, Math.min(1, phase / fade, (high - phase) / fade));
}
function light(t2) {
  return wave(t2, 3.2, 2.45, 0.24);
}
function lift(t2) {
  return wave(t2, 3.45, 2.85, 0.46);
}
function introOpen(bow2, time) {
  if (!bow2.rhythm) return true;
  return bow2.kind === "rope" ? light(time) >= 0.5 : lift(time) >= 0.8;
}
function introArt(bow2, draw2, result2, age2 = 0) {
  if (!bow2.intro) return {};
  const flight = result2?.impact.flight ?? 0;
  const t2 = draw2.elapsed + Math.min(age2, flight);
  return { intro: {
    ...bow2.intro,
    pierced: result2?.brokenJars === 2,
    pierceDelay: result2?.pierceDelay,
    light: light(t2),
    lift: lift(t2),
    blocked: !!result2?.blocked && age2 >= flight
  } };
}
function introCue(bow2, draw2, result2) {
  if (!bow2.intro) return "";
  const { mission, phase, clever } = bow2.intro;
  if (result2) {
    if (result2.blocked) return mission === 2 ? "灯暗了，等下一次亮起。" : "门落下了，等下一次升起。";
    if (result2.bodyHit) return "碰到了灯身，留意上方的绳结。";
    if (!result2.hit) return result2.kind === "short" ? "落点偏低，再晚一点松手。" : "落点偏高，早点松手。";
    if (result2.brokenJars === 2) return "一箭双响，两坛都碎了！";
    if (mission === 1) return clever ? "一箭三响，老周叫好！" : phase ? "两坛都碎了！" : "还剩右边一坛。";
    if (mission === 2) return "灯落了，营门那边有动静！";
    if (mission === 3) return phase ? "门后正中！" : "门开了，看准后面的靶。";
    if (mission === 4 && clever && !phase) return "灯落坛碎，还剩最后一靶。";
    return result2.kind === "perfect" ? "正中金芯 · 神射！" : "命中了！";
  }
  if (mission === 0) return "按住拉弓，青区松手，金芯神射。";
  if (mission === 1) return phase ? "再破右边这一坛。" : clever ? "小坛较难中，命中后三坛连碎。" : "青区破一坛，正中金芯一箭穿两坛。";
  if (mission === 2) return "灯亮时取绳结。错过可按住等下一轮。";
  if (mission === 3) return phase ? "门升起时取后靶，按住可等下一轮。" : "先解门闩，再看营门开合。";
  if (phase === 0) return clever ? "绳结较小，灯落能打碎下方的坛。" : "先破坛，再摘灯，最后取圆靶。";
  return bow2.kind === "disc" ? "最后一靶，老周在等你。" : "接着取下灯笼，留意上方的绳结。";
}

// release/lantern-701/public/camp-engine.mjs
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
for (const [chapter, rows] of [...later, ...LATER_CHAPTERS]) for (const [title, story, targets] of rows) MISSIONS.push({ chapter, title, story, targets, win: title === "飞鸿初试" ? "教头点头：此后，你可以独当一面了。" : "办得漂亮。歇口气，再接下一项。" });
MISSIONS.forEach((m, i) => {
  if (i % 5 === 4) m.win = CHAPTER_ENDINGS[Math.floor(i / 5)];
});
var TARGETS = { flagcord: { name: "旗帘绳结", hint: "先断帘绳，再射无遮拦的靶心。", radius: 18, y: 390 }, latch: { name: "门闩绳结", hint: "射断绳结，拉起营门。", radius: 19, y: 410 }, gate: { name: "门后圆靶", hint: "营门已升起，取门后的靶心。", radius: 29, y: 442 }, flag: { name: "开合旗靶", hint: "旗帘会遮挡箭；看“到箭时”提示，再决定何时松手。", radius: 32, y: 442 }, disc: { name: "草靶", hint: "射中圆靶，先练稳松手。", radius: 34, y: 442 }, jar: { name: "空酒坛", hint: "射中坛身，把旧坛打碎。", radius: 32, y: 460 }, rope: { name: "吊灯绳结", hint: "瞄准灯上方发亮的绳结；射灯身不算。", radius: 16, y: 410 }, shield: { name: "训练木盾", hint: "第一箭破盾，第二箭取露出的靶心。", radius: 38, y: 442 } };
function createCamp() {
  return { mission: 0, phase: 0, shots: 0, misses: 0, hits: 0, complete: false, awaitingNext: false };
}
function campTargets(s2) {
  const targets = introTargets(s2) ?? MISSIONS[s2.mission].targets;
  return s2.routeOpen && targets[0] === "flag" ? ["flagcord", ...targets] : targets;
}
function campTarget(s2) {
  return campTargets(s2)[s2.phase];
}
function campBow(s2) {
  const kind = campTarget(s2), spec = TARGETS[kind], bow2 = { ...makeBow(0, "camp-story"), index: 0, chapter: 0, mounted: false, moving: false, speed: 0, targetAmplitude: 0, distance: 35, strength: 1, gain: 29, required: 1, radius: spec.radius, targetY: spec.y, kind };
  const chapter = Math.floor(s2.mission / 5), step = s2.mission % 5;
  if (chapter) {
    Object.assign(bow2, { index: chapter === 4 ? 40 : chapter === 3 ? 20 : chapter * 5, chapter: chapter === 4 ? 8 : chapter, distance: 40 + chapter * 8 + step * 3, mounted: chapter === 3 || chapter === 4 && step >= 3, rideAmplitude: chapter === 3 ? 10 : 15, moving: chapter === 2 || chapter === 4, speed: chapter === 2 ? 0.6 + step * 0.12 : chapter === 4 ? 0.9 : 0, targetAmplitude: chapter === 2 ? 12 + step * 3 : chapter === 4 ? 20 : 0, wind: chapter === 4 ? 5 : 0, radius: spec.radius * (chapter === 4 ? 0.85 : 1) });
  }
  if (chapter >= 5) {
    const moving = [6, 7, 8, 9].includes(chapter), mounted = chapter === 8 || chapter === 9 && step >= 3;
    Object.assign(bow2, { index: s2.mission, chapter, distance: Math.min(125, 78 + (chapter - 5) * 8 + step * 3), strength: 1.2, wind: chapter === 6 || chapter === 9 ? 6 : 0, moving, mounted, speed: moving ? 0.65 + step * 0.1 : 0, targetAmplitude: moving ? chapter === 7 ? 12 : 20 : 0, rideAmplitude: mounted ? 12 : 0, radius: spec.radius * (chapter === 7 ? 0.7 : chapter === 9 ? 0.8 : 0.9) });
  }
  if (chapter >= 10) {
    bow2.moving = true;
    bow2.wind = chapter === 10 ? 4 : 6;
    bow2.speed = 0.65 + step * 0.08;
    bow2.targetAmplitude = kind === "rope" || kind === "latch" ? 9 : 18;
    bow2.mounted = chapter === 11 && [1, 4].includes(step);
    bow2.rideAmplitude = bow2.mounted ? 12 : 0;
  }
  bow2.flagPinned = !!s2.routeOpen && s2.phase > 0;
  setupIntro(bow2, s2);
  tuneBow(bow2, s2);
  Object.assign(bow2, zoneAt(bow2, makeDraw()));
  return bow2;
}
function flagOpen2(bow2, draw2, offset = 0) {
  return bow2.kind !== "flag" || bow2.flagPinned || Math.cos(((draw2?.elapsed || 0) + offset) * 2 * Math.PI / 3.6) > -0.25;
}
function fieldOpen(bow2, draw2, offset = 0) {
  return flagOpen2(bow2, draw2, offset) && introOpen(bow2, (draw2?.elapsed || 0) + offset);
}
function campJudge(s2, power, draw2, bow2 = campBow(s2)) {
  const r = judge(bow2, power, draw2);
  const aligned = ["good", "perfect"].includes(r.kind), blocked = aligned && !fieldOpen(bow2, draw2, flightTime(bow2)), hit = aligned && !blocked;
  const intro = bow2.intro;
  let brokenJars = 0;
  if (hit && intro?.phase === 0) {
    if (intro.mission === 1) brokenJars = intro.clever ? 3 : r.kind === "perfect" ? 2 : 1;
    else if (intro.mission === 4 && intro.clever) brokenJars = 1;
  }
  const pierceDelay = brokenJars === 2 ? 0.24 : 0;
  return { ...r, brokenJars, pierceDelay, kind: blocked ? "blocked" : r.kind, blocked, hit, bodyHit: bow2.kind === "rope" && !hit && r.impact.shotY > bow2.targetY + 18 && r.impact.shotY < bow2.targetY + 90 };
}
function settleCamp(s2, result2) {
  if (s2.complete || s2.awaitingNext) return false;
  s2.shots++;
  if (!result2.hit) {
    s2.misses++;
    return false;
  }
  s2.hits++;
  const solved = result2.brokenJars === 2 && s2.mission === 1 && s2.phase === 0 && !s2.clever && !s2.trialSeed ? 2 : 1;
  if (s2.phase + solved < campTargets(s2).length) s2.phase += solved;
  else s2.awaitingNext = true;
  return true;
}
function nextMission(s2) {
  if (!s2.awaitingNext) return false;
  if (s2.mission === MISSIONS.length - 1) {
    s2.complete = true;
    return true;
  }
  s2.mission++;
  s2.phase = 0;
  delete s2.clever;
  s2.routeOpen = false;
  s2.precision = false;
  s2.awaitingNext = false;
  return true;
}

// release/lantern-701/public/camp-loot.mjs
var groups = [["伙房旧物", "封签酒坛,竹饭牌,木汤匙,小盐罐,红绳葫芦,灶火石,麦穗结,小蒸笼"], ["校场拾遗", "旧箭镞,断羽箭,护弓绳,鹿皮指套,磨弦蜡,靶心木片,铜护指,试弓竹尺"], ["营门信物", "哨长铜铃,旧门牌,灯穗结,巡夜木筹,半枚铜钱,旗角布片,传令竹筒,绳轮铁环"], ["马背行囊", "小马蹄铁,鬃毛绳结,皮革水囊,马鞍铜扣,草料香包,磨旧缰绳,银色铃铛,行军地图"], ["山野纪念", "秋叶书签,河滩白石,松果,雪纹石,山雀羽毛,月牙木雕,野花压片,风干松脂"], ["将军藏匣", "飞鸿绣片,银甲小扣,教头手札,封帅印拓,旧弓铭牌,胜场红绸,同袍木像,归营信笺"]];
var TRINKETS = groups.flatMap(([group, names], g2) => names.split(",").map((name, i) => ({ id: `relic-${g2}-${i}`, name, group, rarity: i === 7 ? "珍藏" : i >= 5 ? "稀有" : "常见", story: `${group}里留下的${name}。${["伙头兵说，吃饱才有力气把弓拉稳。", "教头没有丢掉它：每一道磨痕，都是练过的证据。", "哨长把它交给你，算是一起守过营门的记号。", "马倌笑着说，跑远了也别忘了回来。", "行军路上偶然拾得，收起来就成了一段记忆。", "没有金银贵重，却有人认真为你留下。"][g2]}` })));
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

// release/lantern-701/public/camp-rewards.mjs
var QUESTS = [{ id: "cook", npc: "伙头兵老周", title: "新酒待客", story: "帮我击碎三只旧空坛，新酒就有地方放了。", kind: "jar", goal: 3, reward: "伙房贵客" }, { id: "guard", npc: "斥候阿雀", title: "灯火归营", story: "替晚归的弟兄卸下两盏旧灯，只射绳结。", kind: "rope", goal: 2, reward: "灯火守望" }, { id: "coach", npc: "教头沈砺", title: "马上见真章", story: "在马背上命中五箭，让大家看看你的稳劲。", kind: "mounted", goal: 5, reward: "马上神射" }];
QUESTS.push(
  { id: "cook2", requires: "cook", npc: "伙头兵老周", title: "席前试弓", story: "酒坛收拾好了。再替我打中四次圆靶，给开席助助兴。", kind: "disc", goal: 4, reward: "席间神箭" },
  { id: "guard2", requires: "guard", npc: "斥候阿雀", title: "开门迎归人", story: "旧灯卸下来了。再替我射断两次门闩绳，迎弟兄归营。", kind: "latch", goal: 2, reward: "归营引路人" },
  { id: "coach2", requires: "coach", npc: "教头沈砺", title: "穿旗定心", story: "马步稳了，再穿过三次开合旗靶，练一练眼力与耐心。", kind: "flag", goal: 3, reward: "穿旗定心" }
);
function questAvailable(p, q) {
  return !q.requires || !!p.quests?.[q.requires]?.claimed;
}
function chapterStars(profile2, index) {
  return Math.max(profile2.bestChapters?.[index]?.stars || 0, chapterScore(profile2.records, index)?.stars || 0);
}
function titlesFor(p) {
  return ["初入军营", ...Object.values(p.honors || {}).map((h) => h.rank), ...QUESTS.filter((q) => p.quests?.[q.id]?.claimed).map((q) => q.reward), ...Array.from({ length: 12 }, (_, i) => chapterStars(p, i)).some((n) => n === 3) ? ["三星彩弓"] : [], ...p.progress?.complete ? ["封帅归来"] : []];
}
function questHit(p, result2, kind, mounted) {
  if (!result2.hit) return;
  for (const q of QUESTS) {
    const state = p.quests?.[q.id];
    if (state && !state.claimed && (q.kind === kind || q.kind === "jar" && result2.brokenJars > 0 || q.kind === "perfect" && result2.kind === "perfect" || q.kind === "mounted" && mounted)) state.count = Math.min(q.goal, (state.count || 0) + (q.kind === "jar" ? result2.brokenJars || 1 : 1));
  }
}
var gifts = { cook: "relic-1-2", guard: "relic-3-7", coach: "relic-3-0", cook2: "relic-0-1", guard2: "relic-2-2", coach2: "relic-5-2" };
QUESTS.forEach((q) => q.gift = gifts[q.id]);
QUESTS.push({ id: "scribe", npc: "书吏温简", title: "记下三次神射", story: "让我把三次正中靶心写进军中手记。", kind: "perfect", goal: 3, reward: "笔下有名", gift: "relic-5-2" });

// release/lantern-701/public/camp-objectives.mjs
function objectiveOptions(p) {
  const mission = Math.min(MISSIONS.length - 1, p.progress?.mission || 0);
  const options = [{ id: "main", label: p.progress?.complete ? "主线已通关" : "继续军营历练", detail: p.progress?.complete ? "六十关已完成，可追踪补星或收藏。" : `${CHAPTER_NAMES[Math.floor(mission / 5)]} · ${MISSIONS[mission].title}`, href: "camp.html", done: !!p.progress?.complete }];
  const story = storyState(p);
  options.push({ id: "story", label: "老周 · 归营热饭", detail: story.stage === "complete" ? "故事已完成，可回看营中往事。" : ["first-ready", "reward"].includes(story.stage) ? "老周有新的话要对你说。" : "留一顿热饭，也为归人留一盏灯。", done: story.stage === "complete", href: "camp.html?story=warm-return" });
  options.push({ id: "precision", label: "精进三试", detail: "时机、顺序、路线 · 独立战绩与首胜纪念", href: "field.html?mode=challenge" });
  for (let c = 0; c < CHAPTER_NAMES.length; c++) if (chapterUnlocked(p, c) && chapterStars(p, c) < 3) options.push({ id: "stars:" + c, label: "补星 · " + CHAPTER_NAMES[c], detail: `${chapterStars(p, c)} / 3 星 · 重挑战保留最佳纪录`, href: "camp.html?chapter=" + c, kind: "stars" });
  for (const item of TRINKETS) if (!p.loot?.[item.id]) options.push({ id: "loot:" + item.id, label: "寻找 · " + item.name, detail: item.group + " · 可用 3 件重复藏品定向换取", href: "archive.html?item=" + item.id + "#loot", kind: "loot" });
  return options;
}
function currentObjective(p) {
  const options = objectiveOptions(p);
  return options.find((o) => o.id === (p.objective || "main")) || { id: p.objective || "main", label: "目标已完成", detail: "这一项已收入军功录，选一个新目标吧。", done: true, href: "archive.html#journey" };
}
function rewardUse(item) {
  if (EQUIPMENT[item.id]) return { text: EQUIPMENT[item.id].note, action: "查看并装备", href: "archive.html?item=" + item.id + "#loot" };
  return { text: `收录于「${item.group}」，集齐套组可获称号；重复藏品可兑换缺项。`, action: "查看藏品与套组", href: "archive.html?item=" + item.id + "#loot" };
}

// release/lantern-701/public/objective-ui.mjs
function installObjectives({ profile: profile2, save, beforeOpen = () => {
} }) {
  const button = document.createElement("button");
  button.id = "objective-open";
  button.textContent = "目标";
  document.querySelector("header").append(button);
  const dialog = document.createElement("dialog");
  dialog.className = "journey-dialog";
  dialog.setAttribute("aria-label", "当前目标");
  document.body.append(dialog);
  let type = "main", index = 0;
  function paint() {
    dialog.replaceChildren();
    const top = document.createElement("div");
    top.className = "journey-heading";
    const title = document.createElement("h2");
    title.textContent = "此行所向";
    const close = document.createElement("button");
    close.textContent = "×";
    close.setAttribute("aria-label", "关闭目标");
    close.onclick = () => dialog.close();
    top.append(title, close);
    dialog.append(top);
    const active = currentObjective(profile2), current = document.createElement("p");
    current.className = "journey-current";
    current.textContent = "正在追踪 · " + active.label;
    dialog.append(current);
    const tabs = document.createElement("div");
    tabs.className = "journey-tabs";
    for (const [key, label] of [["main", "主线"], ["stars", "补星"], ["loot", "收藏"]]) {
      const b = document.createElement("button");
      b.textContent = label;
      b.setAttribute("aria-pressed", String(key === type));
      b.onclick = () => {
        type = key;
        index = 0;
        paint();
      };
      tabs.append(b);
    }
    dialog.append(tabs);
    const rows = objectiveOptions(profile2).filter((o2) => (o2.kind || "main") === type);
    index = Math.min(index, Math.max(0, rows.length - 1));
    const o = rows[index];
    const card = document.createElement("section");
    card.className = "journey-card";
    const h = document.createElement("h3"), text2 = document.createElement("p");
    h.textContent = o?.label || "这一册已圆满";
    text2.textContent = o?.detail || "所有目标均已完成，去看看其他经历吧。";
    card.append(h, text2);
    dialog.append(card);
    const actions = document.createElement("div");
    actions.className = "journey-actions";
    if (o) {
      const track = document.createElement("button");
      track.textContent = profile2.objective === o.id ? "正在追踪" : "设为当前目标";
      track.disabled = !!o.done || profile2.objective === o.id;
      track.onclick = () => {
        profile2.objective = o.id;
        save();
        paint();
      };
      const go = document.createElement("a");
      go.href = o.href;
      go.textContent = o.done ? "回到校场" : "现在前往 →";
      go.onclick = () => save();
      actions.append(track, go);
    }
    dialog.append(actions);
    const pager = document.createElement("div");
    pager.className = "journey-pager";
    for (const [delta, label] of [[-1, "←"], [1, "→"]]) {
      const b = document.createElement("button");
      b.textContent = label;
      b.setAttribute("aria-label", delta < 0 ? "上一个目标" : "下一个目标");
      b.disabled = delta < 0 ? index === 0 : index >= rows.length - 1;
      b.onclick = () => {
        index += delta;
        paint();
      };
      pager.append(b);
      if (delta < 0) {
        const count = document.createElement("span");
        count.textContent = rows.length ? `${index + 1} / ${rows.length}` : "已完成";
        pager.append(count);
      }
    }
    dialog.append(pager);
  }
  button.onclick = () => {
    beforeOpen();
    paint();
    dialog.showModal();
  };
  return () => {
    const o = currentObjective(profile2);
    button.title = o.label;
    button.textContent = profile2.objective && profile2.objective !== "main" ? "目标·" + (o.kind === "loot" ? "收藏" : o.kind === "stars" ? "补星" : o.id === "story" ? "老周" : "精进") : "目标";
    button.dataset.complete = String(!!o.done);
  };
}

// release/lantern-701/public/report-pages.mjs
var page = 0;
var hasDecree = false;
var $ = (id) => document.getElementById(id);
function reportPage(value) {
  page = value;
  const dialog = $("result-dialog");
  dialog.dataset.reportPage = page;
  const groups2 = { 0: ["chapter-decree"], 1: ["chapter-result", "reward-card", "pay-receipt"], 2: ["memory-line", "record-review", "report-links", "report-extras-page"] };
  for (const el of dialog.querySelector(".report-body").children) el.classList.toggle("report-suppressed", !(groups2[page] || []).includes(el.id));
  $("result-next").textContent = hasDecree && page === 0 ? "查看赏赐 →" : $("next").textContent;
  $("result-stay").textContent = hasDecree && page > 0 ? "← 返回制书" : "返回校场";
  $("report-page-label").textContent = page === 0 ? "封赏 · 1 / 2" : page === 1 ? "赏赐" + (hasDecree ? " · 2 / 2" : "") : "批语与留存";
  $("report-more").hidden = page !== 1;
  $("report-back").hidden = page !== 2;
  $("result-heading").textContent = page === 0 ? "本回封赏" : page === 1 ? "此行所得" : "军中战笺";
  if (page === 2) $("report-extras-page").open = true;
  dialog.scrollTop = 0;
  dialog.querySelector(".report-body").scrollTop = 0;
}
function prepareReport() {
  const dialog = $("result-dialog");
  dialog.classList.add("report-paged");
  hasDecree = !$("chapter-decree").hidden;
  if (!$("report-page-label")) {
    const nav = document.createElement("div");
    nav.className = "report-page-nav";
    nav.innerHTML = '<span id="report-page-label"></span><button id="report-more">批语与留存</button><button id="report-back">返回赏赐</button>';
    dialog.querySelector(".dialog-heading").after(nav);
    $("report-more").onclick = () => reportPage(2);
    $("report-back").onclick = () => reportPage(1);
    const links = document.createElement("div");
    links.className = "report-links";
    links.innerHTML = '<a href="archive.html#journal">历练手记 →</a><a href="archive.html#armory">军需处 →</a>';
    $("record-review").after(links);
    links.id = "report-links";
  }
  reportPage(hasDecree ? 0 : 1);
  if (page === 2) $("report-links").classList.remove("report-suppressed");
}
function advanceReport() {
  if (hasDecree && page === 0) {
    reportPage(1);
    return true;
  }
  return false;
}
function backReport() {
  if (hasDecree && page > 0) {
    reportPage(0);
    return true;
  }
  return false;
}

// release/lantern-701/public/camp-growth.mjs
var RANKS2 = ["初试弓弦", "校场新锐", "百步好手", "破阵先锋", "飞鸿名将", "弓道宗师"];
var THRESHOLDS = [0, 120, 360, 750, 1300, 2100];
var SECRETS = [
  { id: "cascade", name: "一箭三响", hint: "在伙房试试小坛连锁。", gift: "relic-0-0" },
  { id: "comeback", name: "失之东隅", hint: "失手之后，仍有漂亮的下一箭。", gift: "relic-1-5" },
  { id: "triple", name: "三箭惊营", hint: "让靶心接连响起三次。", gift: "relic-2-0" },
  { id: "rider", name: "马背听风", hint: "马不停步，心却可以停稳。", gift: "relic-3-6" },
  { id: "knot", name: "解铃人", hint: "细小的绳结，也值得认真瞄准。", gift: "relic-2-2" }
];
function growth(p) {
  const best = {};
  for (const source of [...(p.runs || []).map((r) => r.records || {}), p.records || {}]) for (const [key, r] of Object.entries(source)) {
    const old = best[key] || {};
    best[key] = { finished: old.finished || r.finished, hits: Math.max(old.hits || 0, r.hits || 0), perfect: Math.max(old.perfect || 0, r.perfect || 0) };
  }
  const records = Object.values(best);
  const xp = records.reduce((n, r) => n + (r.finished ? 30 : 0) + Math.min(20, r.hits || 0) * 2 + Math.min(10, r.perfect || 0) * 5, 0);
  let level = 0;
  while (level < THRESHOLDS.length - 1 && xp >= THRESHOLDS[level + 1]) level++;
  return { xp, level, name: RANKS2[level], next: THRESHOLDS[level + 1] || null };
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
function discoverCascade(p, result2) {
  return grantSecrets(p, { cascade: result2.hit && result2.brokenJars === 3 });
}
function discover(p, result2, bow2) {
  p.secrets ?? (p.secrets = {});
  p.discoveryRun ?? (p.discoveryRun = { streak: 0, missed: false });
  const run = p.discoveryRun;
  const comeback = run.missed && result2.kind === "perfect";
  run.streak = result2.kind === "perfect" ? run.streak + 1 : 0;
  run.missed = !result2.hit;
  const checks = { cascade: result2.hit && result2.brokenJars === 3, comeback, triple: run.streak >= 3, rider: bow2.mounted && result2.kind === "perfect", knot: ["rope", "flagcord", "latch"].includes(bow2.kind) && result2.kind === "perfect" };
  return grantSecrets(p, checks);
}

// release/lantern-701/public/camp-honors.mjs
var HONORS = [["陪戎校尉", "从九品上"], ["仁勇校尉", "正九品上"], ["御侮校尉", "从八品上"], ["宣节校尉", "正八品上"], ["翊麾校尉", "从七品上"], ["致果校尉", "正七品上"], ["振威校尉", "从六品上"], ["昭武校尉", "正六品上"], ["游击将军", "从五品下"], ["宁远将军", "正五品下"], ["定远将军", "正五品上"], ["云麾将军", "从三品上"]];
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

// release/lantern-701/public/camp.mjs
import { renderDecree, showFinale } from "./journey-ceremony.mjs";

// release/lantern-701/public/camp-companions.mjs
var COMPANIONS = [{ id: "cook", name: "老周", role: "伙头兵", line: "别空着肚子拉弓。想找哪一类小物，我替你留意。", rect: [0, 512, 384, 512] }, { id: "coach", name: "沈砺", role: "骑射教头", line: "先看上一箭。准头不是急出来的。", rect: [384, 512, 384, 512] }, { id: "scout", name: "阿雀", role: "斥候", line: "我盯着机关，你把弓拿稳。", rect: [768, 520, 384, 504] }, { id: "scribe", name: "温简", role: "随军书吏", line: "物件的来路，比价钱更值得记。", rect: [1152, 520, 384, 504] }];
function installCompanions({ profile: profile2, save, state, mission, competitive, openQuest, openStory }) {
  const host = document.createElement("nav");
  host.id = "companions";
  host.setAttribute("aria-label", "营中同伴");
  document.querySelector(".arena").append(host);
  const dialog = document.createElement("dialog");
  dialog.id = "companion-dialog";
  dialog.innerHTML = '<button class="companion-close" aria-label="关闭">×</button><div id="companion-content"></div>';
  document.body.append(dialog);
  dialog.querySelector("button").onclick = () => dialog.close();
  const make = (tag, text2) => {
    const e = document.createElement(tag);
    e.textContent = text2;
    return e;
  };
  for (const [npcIndex, npc] of COMPANIONS.entries()) {
    const b = make("button", "");
    const icon = make("span", "");
    atlasIcon(icon, "art/npc-actions-v5.webp", [0, [0, 300, 620, 925][npcIndex], 313.5, [300, 320, 305, 329][npcIndex]], npc.name, [1254, 1254]);
    b.append(icon, make("span", npc.name));
    b.dataset.npc = npc.id;
    b.setAttribute("aria-label", npc.role + " " + npc.name);
    host.append(b);
    b.onclick = () => {
      if (competitive()) return;
      const body = dialog.querySelector("#companion-content");
      body.replaceChildren();
      const portrait = icon.cloneNode(true);
      portrait.className = "companion-portrait";
      atlasIcon(portrait, "art/npc-actions-v5.webp", [627, [0, 300, 620, 925][npcIndex], 313.5, [300, 320, 305, 329][npcIndex]], npc.name, [1254, 1254]);
      body.append(portrait, make("small", npc.role), make("h2", npc.name), make("p", npc.line));
      if (npc.id === "cook" && openStory) {
        const story = make("button", profile2.stories?.["warm-return"]?.stage === "complete" ? "重看 · 归营热饭" : "营中往事 · 归营热饭");
        story.onclick = () => {
          dialog.close();
          openStory();
        };
        body.append(story);
      }
      if (npc.id === "cook") {
        const label = make("label", "下一份关卡谢礼偏好");
        const select = document.createElement("select");
        for (const [i, name] of [...new Set(TRINKETS.map((t2) => t2.group))].entries()) {
          const o = make("option", name);
          o.value = i;
          select.append(o);
        }
        select.value = profile2.lootFocus ?? 0;
        label.append(select);
        const btn = make("button", "请帮我留意");
        btn.onclick = () => {
          profile2.lootFocus = +select.value;
          save();
          btn.textContent = "已记下 · 下份关卡谢礼生效";
        };
        body.append(label, btn);
      }
      if (npc.id === "coach") {
        const r = profile2.lastArrow;
        body.append(make("blockquote", r ? r.hit ? r.perfect ? "正中靶心。记住刚才松弦的节奏。" : "中了。下一箭试着靠近金芯。" : r.blocked ? "旗帘挡住了，先看箭到时的开合。" : r.kind === "short" ? "上一箭偏低，下次多拉一点。" : "上一箭偏高，下次早一点松弦。" : "先射一箭，我会替你看落点。"));
        const btn = make("button", profile2.practiceGuide ? "关闭练习落点提示" : "开启练习落点提示");
        btn.onclick = () => {
          profile2.practiceGuide = !profile2.practiceGuide;
          save();
          btn.textContent = profile2.practiceGuide ? "关闭练习落点提示" : "开启练习落点提示";
        };
        body.append(btn, make("small", "仅主线使用；正式重挑战与同题试射保持统一规则。"));
      }
      if (npc.id === "scout") {
        body.append(make("h3", mission().title), make("p", mission().story));
        const sequence = make("ol", "");
        const names = { disc: "取圆靶", jar: "破空坛", rope: "射绳结", shield: "破盾", latch: "断门闩", gate: "取门后靶", flag: "等旗开再射", flagcord: "断旗绳" };
        mission().targets.forEach((k) => sequence.append(make("li", names[k] || k)));
        body.append(sequence, make("p", "旗帘关可选先断绳；移动靶要看箭飞到时的位置。"));
      }
      if (npc.id === "scribe") {
        const missing = TRINKETS.find((t2) => !profile2.loot?.[t2.id]);
        body.append(make("p", missing ? "还缺「" + missing.name + "」。可以请老周留意" + missing.group + "，或去藏阁用三件重复物定向换取。" : "五十六件已齐，你把军营的故事都留下了。"));
        const a = make("a", "去百宝藏阁 →");
        a.href = "archive.html#loot";
        body.append(a);
      }
      const ids = { cook: ["cook", "cook2"], coach: ["coach", "coach2"], scout: ["guard", "guard2"], scribe: ["scribe"] }[npc.id], bond = ids.filter((id) => profile2.quests?.[id]?.claimed).length;
      const relation = bond === 0 ? "初识" : bond < ids.length ? "熟识" : "知己";
      body.append(make("small", npc.name + " · " + relation));
      if (bond === ids.length) body.append(make("blockquote", { cook: "归营时给你留个座。饭不凉，人也不散。", coach: "下一回，让新兵看看你怎样稳住这一箭。", scout: "这边的风我替你看着，你放心拉弓。", scribe: "先前我只记成绩，如今也想记下你。" }[npc.id]));
      const quest = make("button", "查看" + npc.name + "的委托");
      quest.onclick = () => {
        dialog.close();
        openQuest(npc.id);
      };
      body.append(quest);
      dialog.showModal();
    };
  }
  return () => {
    const cook = host.querySelector("[data-npc=cook] > span:last-child"), stage = profile2.stories?.["warm-return"]?.stage, label = ["first-ready", "reward"].includes(stage) ? "老周·有回音" : "老周";
    if (cook && cook.textContent !== label) cook.textContent = label;
    host.hidden = competitive();
    host.inert = document.body.dataset.playState === "drawing";
  };
}

// release/lantern-701/public/camp-wardrobe.mjs?v=stage62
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

// release/lantern-701/public/experience-stats.mjs
var allowed = /* @__PURE__ */ new Set(["ready", "first_input", "first_hit", "first_three", "chapter", "trial_complete", "retry"]);
var sent = /* @__PURE__ */ new Set();
function experienceEvent(name) {
  if (!allowed.has(name) || sent.has(name)) return;
  sent.add(name);
  try {
    const key = "kg-experience-v4", data = JSON.parse(localStorage.getItem(key) || "{}");
    data[name] = (data[name] || 0) + 1;
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
  }
  if (typeof location === "undefined" || !["kaigong-loki.pages.dev", "kaigong.hiloki.cn"].includes(location.hostname)) return;
  try {
    fetch("/api/visits/experience", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, id: crypto.randomUUID() }), keepalive: true }).catch(() => {
    });
  } catch {
  }
}

// release/lantern-701/public/aim-ui.mjs
function aimCue(power, z, { holding: holding2 = false, open = true, inFlight = false, tap: tap2 = false } = {}) {
  if (inFlight) return { state: "flight", label: "箭已离弦", detail: "等待落点" };
  if (!holding2) return { state: "idle", label: "按住拉弓", detail: "青区可中 · 金芯神射" };
  if (!open) return { state: "blocked", label: "等旗帘打开", detail: "可以收弓，等待下一次空隙" };
  if (power < z.min) return { state: "drawing", label: "再拉一点", detail: "指针还未进入命中区" };
  if (power > z.max) return { state: "over", label: "过了，收弓", detail: "这次收弓不算失手" };
  if (power >= z.perfectMin && power <= z.perfectMax) return { state: "perfect", label: tap2 ? "神射 · 再点" : "神射 · 松手", detail: "金芯内，预计神射" };
  return { state: "good", label: tap2 ? "再点出箭" : "松手", detail: "继续观察金芯，别拉过头" };
}

// release/lantern-701/public/camp-profile.mjs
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
function recordShot(profile2, state, result2, kind, mission, bow2 = {}) {
  profile2.seen = [.../* @__PURE__ */ new Set([...profile2.seen || [], kind])];
  const key = state.mission;
  const r = profile2.records[key] || { shots: 0, hits: 0, perfect: 0, title: mission.title };
  r.shots++;
  r.version = 4;
  if (result2.hit && result2.brokenJars === 2) r.trick = "一箭双响";
  else if (bow2.intro?.clever && result2.hit && result2.brokenJars) r.trick = result2.brokenJars === 3 ? "一箭三响" : "落灯破坛";
  if (result2.blocked) r.blocked = (r.blocked || 0) + 1;
  if (kind === "latch") r[result2.hit ? "latchHits" : "latchMisses"] = (r[result2.hit ? "latchHits" : "latchMisses"] || 0) + 1;
  if (kind === "flag" && result2.hit) r.flagHits = (r.flagHits || 0) + 1;
  if (bow2.mounted && result2.kind === "perfect") r.mountedPerfect = (r.mountedPerfect || 0) + 1;
  if (state.precision && result2.hit) r.precisionHits = (r.precisionHits || 0) + 1;
  if (result2.hit) r.hits++;
  if (result2.kind === "perfect") r.perfect++;
  if (state.awaitingNext && !r.finished) {
    r.finished = Date.now();
    r.review = r.hits === r.shots ? "箭箭有着落，心稳胜过弓强。" : r.hits / r.shots >= 0.65 ? "准头渐成，再把松弦的时机磨细些。" : "肯收弓重来，也是弓手的本事。稳住，再进一程。";
    if (r.precisionHits) r.review = "肯选小靶，也敢稳稳松弦。这一箭，赢在胆识与准头。";
    else if (r.mountedPerfect) r.review = "马步未停，弓心不乱。骑射已经有了你的节奏。";
    else if (r.latchHits && !r.latchMisses) r.review = "一箭开门，一箭取心。懂得先后，才是好弓手。";
    else if (r.shots > r.hits && result2.kind === "perfect") r.review = "前面的失手没扰乱你，最后这一箭正中靶心。";
    if (r.trick === "一箭双响") r.review = "正中金芯，一箭穿过两坛。老周听见了两声响。";
    else if (r.trick) r.review = r.trick === "一箭三响" ? "一箭三响。老周说，下次可别碰那坛好酒。" : "落灯破坛，省下一箭。老周把旧弓交给了你。";
    r.story = mission.win;
  }
  profile2.records[key] = r;
}

// release/lantern-701/public/camp-effects.mjs
function lanternFall(targetY, age2, reduced = false) {
  const start = 385 + (targetY - 442) * 1.05 + 58, floor = 500, distance = Math.max(0, floor - start), duration = Math.sqrt(2 * distance / 900), t2 = Math.max(0, age2);
  const landed = t2 >= duration;
  const bounce = landed && !reduced ? Math.sin(Math.min(0.25, t2 - duration) * Math.PI / 0.25) * 5 * Math.exp(-(t2 - duration) * 9) : 0;
  return { duration, landed, y: reduced ? floor : Math.min(floor, start + 450 * t2 * t2) - bounce };
}
function projectileFor(kind, hit) {
  return hit ? kind === "jar" || kind === "rope" || kind === "latch" || kind === "flagcord" ? "through" : kind === "shield" ? "fall" : "embed" : "normal";
}

// release/lantern-701/public/engine.mjs?v=camp-profile10
var GOAL3 = RANKS.length;
var RECIPES3 = ["soft", "soft", "soft", "stubborn", "volley", "soft", "stubborn", "wind", "shaky", "volley", "soft", "soft", "willow", "willow", "volley", "moving", "moving", "moving", "wind", "volley", "mounted", "mounted", "mounted", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"].concat(["wind", "moving", "wind", "moving", "volley", "willow", "shaky", "willow", "moving", "volley", "mounted", "mounted", "wind", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"]);
function makeDraw2() {
  return { raw: 0, power: 0, elapsed: 0, rebound: false, arrow: 0 };
}
function flightTime2(bow2) {
  return 0.15 + bow2.distance * 19e-4;
}
function riderOffset2(bow2, t2) {
  return bow2?.mounted ? Math.sin(t2 * 4.2 + bow2.phase) * (bow2.rideAmplitude ?? 18) : 0;
}
function targetState2(bow2, draw2, timeOffset = 0) {
  if (!bow2) return { x: 848, y: 442, shotY: 442 };
  const t2 = (draw2?.elapsed || 0) + timeOffset, amp = bow2.targetAmplitude ?? (bow2.moving ? 38 : bow2.type === "willow" ? 12 : 0);
  return { x: 500 + (Math.min(135, bow2.distance) - 20) * 3.2 + Math.sin(t2 * (bow2.horizontalSpeed || 0) + bow2.phase) * (bow2.horizontalAmplitude || 0), y: (bow2.targetY ?? 442) + Math.sin(t2 * bow2.speed + bow2.phase) * amp, shotY: landingY2(bow2, draw2?.power || 0, draw2?.elapsed || 0) };
}
function landingY2(bow2, power, t2) {
  const drop = bow2.distance * 0.62 / bow2.strength, wind = bow2.wind ? Math.sin(t2 * 1.5 + bow2.phase) * 7 * (bow2.windScale ?? 1) : 0;
  return 580 + drop - power * 2.5 * bow2.strength + riderOffset2(bow2, t2) + wind;
}
function zoneAt2(bow2, draw2 = makeDraw2()) {
  const future = targetState2(bow2, draw2, flightTime2(bow2)), t2 = draw2.elapsed || 0;
  const zero = landingY2(bow2, 0, t2), scale = 2.5 * bow2.strength, c = (zero - future.y) / scale;
  const width = bow2.radius * 2 / scale, perfect = bow2.radius * 0.28 / scale;
  return { min: c - width / 2, max: c + width / 2, perfectMin: c - perfect / 2, perfectMax: c + perfect / 2 };
}
function advanceDraw(draw2, bow2, dt, holding2 = true) {
  draw2.elapsed += dt;
  if (!holding2) return false;
  let gain = bow2.gain;
  if (bow2.wind) gain -= bow2.wind * (0.55 + 0.45 * Math.sin(draw2.elapsed * 2.6 + bow2.phase));
  if (bow2.rhythm) {
    const z = zoneAt2(bow2, draw2);
    const lo = Math.max(0, z.min - 4), hi = Math.min(100, z.max + 4);
    const movingBack = !!draw2.returning;
    const rate = draw2.raw < lo ? gain : Math.min(gain, (hi - lo) / 1.24);
    draw2.raw += rate * dt * (movingBack ? -1 : 1);
    if (draw2.raw >= hi) {
      draw2.raw = 2 * hi - draw2.raw;
      draw2.returning = true;
    } else if (movingBack && draw2.raw <= lo) {
      draw2.raw = 2 * lo - draw2.raw;
      draw2.returning = false;
    }
    draw2.power = draw2.raw;
    return draw2.returning && !movingBack;
  }
  draw2.raw += gain * dt;
  let rebounded = false;
  if (bow2.type === "stubborn" && !draw2.rebound && draw2.raw >= 57) {
    draw2.raw -= 11;
    draw2.rebound = true;
    rebounded = true;
  }
  draw2.power = Math.max(0, draw2.raw + bow2.wobble * Math.sin(draw2.elapsed * 9));
  return rebounded;
}

// release/lantern-701/public/engine.mjs?v=oct25-polish3
var GOAL4 = RANKS.length;
var RECIPES4 = ["soft", "soft", "soft", "stubborn", "volley", "soft", "stubborn", "wind", "shaky", "volley", "soft", "soft", "willow", "willow", "volley", "moving", "moving", "moving", "wind", "volley", "mounted", "mounted", "mounted", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"].concat(["wind", "moving", "wind", "moving", "volley", "willow", "shaky", "willow", "moving", "volley", "mounted", "mounted", "wind", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"]);
function riderOffset3(bow2, t2) {
  return bow2?.mounted ? Math.sin(t2 * 4.2 + bow2.phase) * (bow2.rideAmplitude ?? 18) : 0;
}
function targetState3(bow2, draw2, timeOffset = 0) {
  if (!bow2) return { x: 848, y: 442, shotY: 442 };
  const t2 = (draw2?.elapsed || 0) + timeOffset, amp = bow2.targetAmplitude ?? (bow2.moving ? 38 : bow2.type === "willow" ? 12 : 0);
  return { x: 500 + (Math.min(135, bow2.distance) - 20) * 3.2 + Math.sin(t2 * (bow2.horizontalSpeed || 0) + bow2.phase) * (bow2.horizontalAmplitude || 0), y: (bow2.targetY ?? 442) + Math.sin(t2 * bow2.speed + bow2.phase) * amp, shotY: landingY3(bow2, draw2?.power || 0, draw2?.elapsed || 0) };
}
function landingY3(bow2, power, t2) {
  const drop = bow2.distance * 0.62 / bow2.strength, wind = bow2.wind ? Math.sin(t2 * 1.5 + bow2.phase) * 7 * (bow2.windScale ?? 1) : 0;
  return 580 + drop - power * 2.5 * bow2.strength + riderOffset3(bow2, t2) + wind;
}
function femaleTierFor(cleared = 0) {
  return cleared >= 40 ? 2 : cleared >= 20 ? 1 : 0;
}

// release/lantern-701/public/scene.mjs?v=atlas31
var INK = "#654a35";
var RED = "#bd6952";
var GOLD = "#edc460";
var assetRoot = typeof location !== "undefined" && location.pathname.includes("/tools/") ? "../" : "./";
function loadAsset(name) {
  if (typeof Image === "undefined") return null;
  const im = new Image();
  im.src = assetRoot + "art/" + name;
  return im;
}
var characterAssets = /* @__PURE__ */ new Map();
function characterAsset(name) {
  if (!characterAssets.has(name)) characterAssets.set(name, loadAsset(name));
  return characterAssets.get(name);
}
var backgrounds = /* @__PURE__ */ new Map();
function fieldAsset(theme) {
  if (!theme || theme === "autumn") return backdrop;
  const name = "camp-" + theme + "-v4.webp";
  if (!backgrounds.has(name)) backgrounds.set(name, loadAsset(name));
  return backgrounds.get(name);
}
var npcAtlas = loadAsset("npc-actions-v5.webp");
var relicArt = loadAsset("relics-v1.webp");
var borderRelicArt = loadAsset("relics-border-v6.webp");
var atlas = loadAsset("archer-cast-v2.webp");
var backdrop = loadAsset("camp-autumn-v2.webp");
var targetArt = loadAsset("target-straw-v2.webp");
var sprites = [[0, 0, 384, 508], [384, 0, 392, 508], [776, 0, 380, 516], [1156, 0, 380, 516], [0, 512, 384, 512], [384, 512, 384, 512], [768, 520, 384, 504], [1152, 520, 384, 504]];
function line(g2, x, y, a, b, c = INK, w = 3) {
  g2.beginPath();
  g2.moveTo(x, y);
  g2.lineTo(a, b);
  g2.strokeStyle = c;
  g2.lineWidth = w;
  g2.lineCap = "round";
  g2.stroke();
}
function text(g2, s2, x, y, size = 20, c = INK) {
  g2.fillStyle = c;
  g2.font = `400 ${size}px KaigongDisplay, serif`;
  g2.fillText(s2, x, y);
}
function oval(g2, x, y, rx, ry, c) {
  g2.beginPath();
  g2.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g2.fillStyle = c;
  g2.fill();
}
function sprite(g2, n, x, y, h, tilt = 0, character2 = "male", released = false, tier = 1) {
  if (character2 === "male" && n < 4) {
    const ids = ["recruit", "general", "silver", "ranger", "winter"], im = characterAsset(ids[tier] + "-male-v5.webp");
    if (!im?.complete || !im.naturalWidth) return;
    const cell = (n >= 2 ? 3 : 0) + (released ? 2 : n % 2), cw = im.naturalWidth / 3, ch = im.naturalHeight / 2;
    g2.save();
    g2.translate(x, y);
    g2.rotate(tilt);
    const top = n < 2, sy2 = top ? 0 : (tier >= 3 ? 470 : 480) * ch / 512, sh2 = top ? (tier >= 3 ? 470 : 480) * ch / 512 : im.naturalHeight - sy2, sw2 = cw - 16;
    g2.drawImage(im, cell % 3 * cw + 8, sy2, sw2, sh2, -h * sw2 / sh2 / 2, -h, h * sw2 / sh2, h);
    g2.restore();
    return;
  }
  const staged = character2 === "female" && n < 4;
  const recruitAtlas = staged && tier === 0 ? characterAsset("recruit-female-v1.webp") : null, silverAtlas = staged && tier === 2 ? characterAsset("silver-female-v1.webp") : null, femaleAtlas = staged && tier === 1 ? characterAsset("general-female-v2.webp") : null, releaseAtlas = released && !staged ? characterAsset("archer-release-v1.webp") : null;
  const sheet2 = staged ? tier === 3 ? characterAsset("ranger-female-v5.webp") : tier === 4 ? characterAsset("winter-female-v5.webp") : tier === 2 ? silverAtlas : tier === 1 ? femaleAtlas : recruitAtlas : released && releaseAtlas?.complete && releaseAtlas.naturalWidth ? releaseAtlas : character2 === "female" && n < 4 ? femaleAtlas : atlas;
  if (!sheet2?.complete || !sheet2.naturalWidth) return;
  let rect = sprites[n];
  if (staged) {
    const cell = (n >= 2 ? 3 : 0) + (released ? 2 : n % 2), w2 = sheet2.naturalWidth / 3, h2 = sheet2.naturalHeight / 2;
    rect = [cell % 3 * w2, Math.floor(cell / 3) * h2, w2, h2];
  }
  if (!staged && sheet2 === releaseAtlas) {
    const halfW = sheet2.naturalWidth / 2, halfH = sheet2.naturalHeight / 2;
    const cell = sheet2 === releaseAtlas ? (n >= 2 ? 2 : 0) + (character2 === "female" ? 1 : 0) : n;
    rect = [cell % 2 * halfW, Math.floor(cell / 2) * halfH, halfW, halfH];
  }
  if (staged && tier === 0 && n < 2) rect[3] = 490;
  if (staged && tier >= 3) {
    const cell = (n >= 2 ? 3 : 0) + (released ? 2 : n % 2);
    rect = [cell % 3 * 512 + 6, n >= 2 ? 500 : 0, 500, n >= 2 ? 524 : 490];
  }
  if (!staged && !released && n === 2) rect = [748, 0, 404, 520];
  if (staged && tier === 0 && n >= 2) {
    const col = released ? 2 : n % 2;
    rect = [col * 512, 498, col === 2 ? 512 : 548, 526];
  }
  if (staged && tier === 2 && n < 2 && released) rect = [1004, 0, 532, 512];
  if (staged && tier === 2 && n === 2 && !released) rect[2] *= 540 / 512;
  const [sx, sy, sw, sh] = rect, w = h * (sheet2 === releaseAtlas && character2 !== "female" ? n >= 2 ? 380 / 516 : 392 / 508 : sw / sh);
  g2.save();
  g2.translate(x, y);
  g2.rotate(tilt);
  if (staged && tier === 2 && n >= 2 && !released) {
    const idle = n === 2;
    const outline = idle ? [[0, 0], [512, 0], [512, 120], [540, 120], [540, 280], [512, 290], [512, 512], [0, 512]] : [[0, 0], [512, 0], [512, 280], [495, 300], [495, 512], [0, 512], [0, 290], [28, 280], [28, 120], [0, 120]];
    g2.beginPath();
    outline.forEach(([px, py], i) => g2[i ? "lineTo" : "moveTo"](-w / 2 + px / (idle ? 540 : 512) * w, -h + py / 512 * h));
    g2.closePath();
    g2.clip();
  }
  if (staged && tier === 0 && n >= 2) {
    const col = released ? 2 : n % 2;
    const points = col === 0 ? [[0, 0], [512, 0], [512, 120], [548, 120], [548, 292], [512, 302], [512, 526], [0, 526]] : col === 1 ? [[0, 0], [512, 0], [512, 135], [548, 135], [548, 292], [512, 302], [512, 526], [0, 526], [0, 302], [44, 292], [44, 120], [0, 120]] : [[0, 0], [512, 0], [512, 526], [34, 526], [34, 440], [0, 435], [0, 305], [36, 292], [36, 135], [0, 135]];
    g2.beginPath();
    points.forEach(([px, py], i) => g2[i ? "lineTo" : "moveTo"](-w / 2 + px / sw * w, -h + py / sh * h));
    g2.closePath();
    g2.clip();
  }
  if (staged && tier === 2 && n < 2) {
    const points = released ? [[20, 0], [532, 0], [532, 512], [0, 512], [0, 280], [20, 270]] : n === 0 ? [[0, 0], [512, 0], [512, 330], [504, 340], [504, 512], [0, 512]] : [[0, 0], [512, 0], [512, 275], [492, 290], [492, 430], [512, 440], [512, 512], [0, 512]];
    g2.beginPath();
    points.forEach(([px, py], i) => g2[i ? "lineTo" : "moveTo"](-w / 2 + px / sw * w, -h + py / sh * h));
    g2.closePath();
    g2.clip();
  }
  if (!staged && !released && n < 3) {
    const points = n === 0 ? [[0, 0], [384, 0], [384, 155], [334, 155], [334, 230], [384, 230], [384, 508], [0, 508]] : n === 1 ? [[0, 0], [392, 0], [392, 250], [360, 250], [360, 508], [0, 508]] : [[0, 0], [404, 0], [404, 520], [0, 520], [0, 235], [32, 230], [32, 180], [0, 175]];
    g2.beginPath();
    points.forEach(([px, py], i) => g2[i ? "lineTo" : "moveTo"](-w / 2 + px / sw * w, -h + py / sh * h));
    g2.closePath();
    g2.clip();
  }
  if (staged && tier === 2 && n === 1 && !released) {
    g2.beginPath();
    [[0, 0], [512, 0], [512, 512], [390, 512], [390, 493], [330, 493], [330, 512], [0, 512]].forEach(([px, py], i) => g2[i ? "lineTo" : "moveTo"](-w / 2 + px / sw * w, -h + py / sh * h));
    g2.closePath();
    g2.clip();
  }
  if (!staged && sheet2 === releaseAtlas && n < 2) {
    g2.beginPath();
    [[0, 0], [1, 0], [1, 1], [0.78, 1], [0.78, 0.96], [0.66, 0.96], [0.66, 1], [0, 1]].forEach(([px, py], i) => g2[i ? "lineTo" : "moveTo"](-w / 2 + px * w, -h + py * h));
    g2.closePath();
    g2.clip();
  }
  if (!staged && sheet2 === releaseAtlas && n >= 2) {
    g2.beginPath();
    [[0, 0], [1, 0], [1, 0.46], [0.97, 0.46], [0.97, 1], [0, 1]].forEach(([px, py], i) => g2[i ? "lineTo" : "moveTo"](-w / 2 + px * w, -h + py * h));
    g2.closePath();
    g2.clip();
  }
  g2.drawImage(sheet2, sx, sy, sw, sh, -w / 2, -h, w, h);
  g2.restore();
}
function arrowPose(from, shot, age2, hit, floor = Infinity) {
  const duration = Math.max(0.01, shot.flight), k = Math.max(0, age2 / duration), dx = shot.x - from.x, dy = shot.y - from.y;
  const bend = Math.max(8, Math.min(32, Math.abs(dx) * 0.045));
  let q = hit ? Math.min(1, k) : k;
  let grounded = false;
  if (!hit && Number.isFinite(floor)) {
    const root = (-(dy - bend) + Math.sqrt((dy - bend) ** 2 + 4 * bend * Math.max(0, floor - from.y))) / (2 * bend);
    if (q >= root) {
      q = root;
      grounded = true;
    }
  }
  const x = from.x + dx * q, y = from.y + dy * q + bend * (q * q - q);
  return { x, y, angle: Math.atan2(dy + bend * (2 * q - 1), dx), arrived: k >= 1, grounded };
}
function paintArrow(g2, x, y, angle, { embedded = false, age: age2 = 0, reduced = false, trail = false } = {}) {
  g2.save();
  g2.translate(x, y);
  g2.rotate(angle);
  if (embedded && !reduced) g2.rotate(Math.sin(age2 * 82) * 0.055 * Math.exp(-age2 * 13));
  if (trail) {
    g2.save();
    g2.globalAlpha = 0.19;
    line(g2, -100, 0, -34, 0, "#fff2cc", 3);
    g2.restore();
  }
  line(g2, -61, 0, embedded ? -5 : -7, 0, "#5d3923", 2.8);
  line(g2, -59, -0.8, -8, -0.8, "#c7a06b", 0.8);
  if (!embedded) {
    g2.beginPath();
    g2.moveTo(0, 0);
    g2.lineTo(-10, -3);
    g2.lineTo(-8, 0);
    g2.lineTo(-10, 3);
    g2.closePath();
    g2.fillStyle = "#c5ccca";
    g2.fill();
  }
  for (const side of [-1, 1]) {
    g2.beginPath();
    g2.moveTo(-59, 0);
    g2.lineTo(-66, side * 5);
    g2.lineTo(-48, side * 4);
    g2.lineTo(-43, 0);
    g2.closePath();
    g2.fillStyle = "#a34834";
    g2.fill();
  }
  g2.restore();
}
function hill(g2, y, color, phase) {
  g2.beginPath();
  g2.moveTo(0, 720);
  g2.lineTo(0, y);
  g2.bezierCurveTo(240, y - 65 + phase, 380, y + 32, 550, y - 15);
  g2.bezierCurveTo(760, y - 65, 870, y + 20, 1e3, y - 25);
  g2.lineTo(1e3, 720);
  g2.closePath();
  g2.fillStyle = color;
  g2.fill();
}
var FIELD_PALETTES = [
  ["#eaf3ee", "#d6e4ce", "#bfd3b5", "#e4e5c6", "#f3ead4"],
  ["#eef0e5", "#d9dfbd", "#bbcba7", "#dfddbb", "#efe4c9"],
  ["#e8f2e9", "#c8dfcd", "#a9c6ae", "#dce2bd", "#efe8ce"],
  ["#e9eff2", "#ccdce0", "#adc7c9", "#d6dfca", "#eee6d2"],
  ["#f5eddd", "#e1d7b8", "#c9c69f", "#ded9b3", "#f0e3c7"],
  ["#f3e5d5", "#dfceb2", "#c5b99b", "#ddd0b3", "#ebdcc2"],
  ["#e6edf1", "#c7d7dd", "#a8bec5", "#d4dbce", "#ebe2cf"],
  ["#e8eee2", "#cad8bf", "#a4bd9d", "#d6dcbb", "#ece6cc"],
  ["#edf3f4", "#d9e4e4", "#c0d4d7", "#e4e9df", "#f4f1e7"],
  ["#f4e8d9", "#dfd3b6", "#c8bd9c", "#e0d7b6", "#f1e4c9"]
];
function fieldTransform(ratio, fit = false) {
  const zoom = fit ? Math.min(1, 1.22 / ratio) : 1, sy = ratio * zoom;
  return { x: 500 * (1 - zoom), y: Math.min(535 * (1 - sy), 704 - 690 * sy), sx: zoom, sy };
}
function drawScene(g2, f) {
  const { power = 0, outcome = null, age: age2 = 0, home = false } = f;
  const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t2 = reduced ? 0 : f.t || 0, s2 = f.shapeScale || 1, base = 535;
  const palette = FIELD_PALETTES[(f.bow?.chapter || 0) % FIELD_PALETTES.length];
  g2.save();
  g2.clearRect(0, 0, 1e3, 720);
  g2.fillStyle = palette[0];
  g2.fillRect(0, 0, 1e3, 720);
  oval(g2, 775, 95, 28, 28, "#f8edbd");
  for (let i = 0; i < 3; i++) {
    const x2 = 100 + i * 355 + Math.sin(t2 * 0.06 + i) * 25, y2 = 95 + i % 2 * 90;
    oval(g2, x2, y2, 58, 9, "#fbfcf5");
    oval(g2, x2 - 15, y2 - 7, 26, 12, "#fbfcf5");
  }
  hill(g2, 340, palette[1], 0);
  hill(g2, 375, palette[2], 30);
  hill(g2, 423, palette[3], 0);
  hill(g2, 480, palette[4], 15);
  const sceneBackdrop = fieldAsset(f.theme), bg = sceneBackdrop?.complete && sceneBackdrop.naturalWidth ? sceneBackdrop : backdrop;
  if (bg?.complete && bg.naturalWidth) {
    const iw = bg.naturalWidth, ih = bg.naturalHeight || iw / 1.5, ratio = 1e3 / 720 * s2;
    let sw = iw, sh = ih;
    if (iw / ih > ratio) sw = ih * ratio;
    else sh = iw / ratio;
    g2.drawImage(bg, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, 1e3, 720);
    if (!f.theme && f.bow?.chapter >= 5) {
      g2.save();
      g2.fillStyle = f.bow.chapter === 8 ? "rgba(51,81,105,.22)" : "rgba(124,49,17,.09)";
      g2.fillRect(0, 0, 1e3, 720);
      g2.restore();
    }
  }
  if (f.night) {
    g2.fillStyle = "rgba(10,24,47,.42)";
    g2.fillRect(0, 0, 1e3, 720);
  }
  if (!reduced && (!f.theme || f.theme === "autumn") && f.bow?.chapter !== 8) for (let i = 0; i < 9; i++) {
    const lx = (i * 143 + t2 * (12 + i % 3 * 3)) % 1040 - 20, ly = (i * 67 + t2 * (8 + i % 4)) % 390;
    g2.save();
    g2.translate(lx, ly);
    g2.rotate(t2 * 0.6 + i);
    g2.globalAlpha = 0.65;
    oval(g2, 0, 0, 3, 7, i % 2 ? "#d69937" : "#e2b156");
    g2.restore();
  }
  if (f.bow?.chapter === 8) for (let i = 0; i < 18; i++) {
    const sx = (i * 137 + Math.sin(t2 * 0.25 + i) * 12) % 1e3, sy = 40 + (i * 53 + (reduced ? 0 : t2 * 12)) % 260;
    oval(g2, sx, sy, 2, 2, "#ffffff");
  }
  if (f.bow?.wind) {
    const gust = Math.sin((f.draw?.elapsed || 0) * 1.5 + f.bow.phase);
    line(g2, 910, 170, 910, 270, "#5b4938", 5);
    g2.save();
    g2.fillStyle = "#b6533c";
    g2.beginPath();
    g2.moveTo(910, 175);
    g2.quadraticCurveTo(910 + gust * 35, 185, 910 + gust * 76, 188);
    g2.lineTo(910 + gust * 62, 209);
    g2.quadraticCurveTo(910 + gust * 25, 204, 910, 198);
    g2.fill();
    g2.restore();
  }
  const transform = fieldTransform(s2, f.fitWorld), worldShift = transform.y;
  g2.translate(transform.x, worldShift);
  g2.scale(transform.sx, transform.sy);
  const b = f.bow, target = targetState3(b, f.draw, outcome ? Math.min(age2, f.shot?.flight || 0) : 0);
  const mapY = (y2) => base - 150 + (y2 - 442) * 1.05, tx = target.x, ty = mapY(target.y), radius = (b?.radius || 44) * 1.05;
  const impactAge = age2 - (f.shot?.flight || 0.2), arrived = !!outcome && impactAge >= 0, mood = outcome ? arrived ? outcome : null : f.crowdMood, cheer = mood === "perfect" || mood === "good", miss = mood && !cheer;
  const crowd = [[75, 666, 125], [340, 682, 139], [725, 681, 136], [935, 669, 132]];
  crowd.forEach(([x2, y2, h2], i) => {
    if (Number.isInteger(f.onlyCompanion) && i !== f.onlyCompanion) return;
    const hop = reduced ? 0 : cheer ? Math.abs(Math.sin(Math.max(0, impactAge) * 10 + i)) * (outcome === "perfect" ? 12 : 5) : Math.sin(t2 * 1.4 + i) * 1.2;
    const tilt = reduced ? 0 : miss ? Math.sin(t2 * 5 + i) * 0.035 : cheer ? Math.sin(t2 * 7 + i) * 0.025 : Math.sin(t2 * 1.2 + i) * 8e-3;
    oval(g2, x2, y2 + 2, h2 * 0.26, 5, "#65412733");
    if (npcAtlas?.complete && npcAtlas.naturalWidth) {
      const cell = npcAtlas.naturalWidth / 4, pose = cheer ? 3 : f.holding ? 2 : !reduced && Math.floor(t2 / 4 + i) % 4 === 0 ? 1 : 0;
      const [ry, rh] = [[0, 300], [300, 320], [620, 305], [925, 329]][i], w = h2 * cell / rh;
      g2.drawImage(npcAtlas, pose * cell, ry, cell, rh, x2 - w / 2, y2 - hop - h2, w, h2);
    } else sprite(g2, 4 + i, x2, y2 - hop, h2, tilt);
    if (cheer && impactAge < 0.65 && !reduced) {
      text(g2, i === 2 ? "♪" : "✦", x2 + 32, y2 - h2 - 6 - hop, 22, "#fff3bb");
    }
  });
  const targetKick = arrived && cheer && !reduced ? Math.sin(impactAge * 48) * 3 * Math.exp(-impactAge * 14) : 0;
  g2.save();
  g2.translate(targetKick, 0);
  let continuation;
  if (f.paintTarget) {
    continuation = f.paintTarget(g2, { x: tx, y: ty, radius, base, arrived, hit: cheer, impactAge, reduced, shotY: mapY(f.shot?.shotY ?? target.y) });
  } else {
    oval(g2, tx, base + 6, 30, 5, "#65412744");
    line(g2, tx, ty + radius * 0.7, tx + radius * 0.55, base + 4, "#8c603b", 5);
    line(g2, tx - radius * 0.35, ty + radius * 0.65, tx - radius * 0.85, base + 4, "#6e452b", 7);
    line(g2, tx + radius * 0.35, ty + radius * 0.65, tx + radius * 0.85, base + 4, "#6e452b", 7);
    line(g2, tx - radius * 0.7, base - 30, tx + radius * 0.7, base - 30, "#795133", 5);
    if (b?.type === "willow") {
      line(g2, tx, ty + radius, tx, ty - radius * 2, "#65784a", 3);
      oval(g2, tx, ty, radius * 0.44, radius, "#668244");
    } else if (targetArt?.complete && targetArt.naturalWidth) {
      const size = radius * 2 / 0.94;
      g2.drawImage(targetArt, tx - size / 2, ty - size / 2, size, size);
    } else {
      oval(g2, tx, ty, radius * 1.12, radius * 1.12, "#c7b18b");
      oval(g2, tx, ty, radius, radius, RED);
    }
    g2.save();
    g2.globalAlpha = 0.4;
    g2.strokeStyle = "#fff0c0";
    g2.lineWidth = 1.2;
    g2.beginPath();
    g2.arc(tx, ty, radius, 0, Math.PI * 2);
    g2.stroke();
    g2.restore();
    oval(g2, tx, ty, radius * 0.14, radius * 0.14, GOLD);
    if (arrived && cheer && age2 - (f.shot?.flight || 0.2) < 0.32 && !reduced) {
      const pulse = (age2 - (f.shot?.flight || 0.2)) / 0.32;
      g2.save();
      g2.globalAlpha = (1 - pulse) * 0.65;
      g2.strokeStyle = outcome === "perfect" ? GOLD : outcome === "good" ? RED : "#b6a487";
      g2.lineWidth = 3 * (1 - pulse) + 1;
      g2.beginPath();
      g2.ellipse(tx, mapY(f.shot?.shotY ?? target.y), radius + 8 + pulse * 26, radius + 8 + pulse * 26, 0, 0, Math.PI * 2);
      g2.stroke();
      g2.restore();
    }
  }
  g2.restore();
  const ride = b?.mounted && !home, bob = ride ? riderOffset3(b, f.draw?.elapsed || 0) * 0.8 : 0, h = ride ? 260 : 245, x = 215, y = base + bob;
  oval(g2, x, base + 5, ride ? 69 : 29, 5, "#42302144");
  const squeeze = !reduced && !outcome ? Math.min(1, power / 100) * 0.035 : 0;
  g2.save();
  g2.translate(x - (outcome && !reduced ? Math.sin(Math.min(1, age2 / 0.14) * Math.PI) * 3 : 0), y);
  g2.scale(1 + squeeze * 0.5, 1 - squeeze);
  sprite(g2, ride ? !outcome && power > 5 ? 3 : 2 : !outcome && power > 5 ? 1 : 0, 0, 0, h, power > 70 && !reduced ? Math.sin(t2 * 22) * 0.012 : 0, f.character, !!outcome, f.outfitTier ?? femaleTierFor(f.bow?.index ?? 0));
  g2.restore();
  if (ride) for (let i = 0; i < 3; i++) {
    const k = (t2 * 1.5 + i / 3) % 1;
    g2.globalAlpha = (1 - k) * 0.25;
    oval(g2, x - 58 - k * 45, base - 2 - k * 8, 5 + k * 8, 3 + k * 3, "#c3b795");
  }
  g2.globalAlpha = 1;
  g2.save();
  g2.fillStyle = "#f8e9cbdd";
  g2.beginPath();
  g2.roundRect(tx - 36, base + 16, 72, 27, 6);
  g2.fill();
  text(g2, `${b?.distance || 20} 步`, tx - 23, base + 35, 17, "#664a2d");
  g2.restore();
  if (!home && !outcome && power > 1) {
    g2.setLineDash([3, 9]);
    g2.globalAlpha = 0.35;
    line(g2, tx - 58, mapY(target.shotY), tx + 25, mapY(target.shotY), "#897e65", 2);
    g2.setLineDash([]);
    g2.globalAlpha = 1;
  }
  if (!home && !outcome && f.holding && power > 1 && f.practiceGuide) {
    const ly = mapY(target.shotY), aligned = Math.abs(target.shotY - target.y) <= b.radius;
    g2.save();
    g2.strokeStyle = aligned ? "#ffe4a2" : "#f7eee0";
    g2.globalAlpha = 0.8;
    g2.lineWidth = 2;
    g2.beginPath();
    g2.arc(tx, Math.max(230, Math.min(560, ly)), 7, 0, Math.PI * 2);
    g2.stroke();
    g2.restore();
  }
  if (arrived && !cheer && f.shot && impactAge < 0.8) {
    g2.save();
    g2.strokeStyle = "#f0be8a";
    g2.globalAlpha = Math.max(0, 1 - impactAge / 0.8);
    const my = mapY(f.shot.shotY);
    line(g2, tx - 7, my - 7, tx + 7, my + 7, "#f0be8a", 2);
    line(g2, tx + 7, my - 7, tx - 7, my + 7, "#f0be8a", 2);
    g2.restore();
  }
  if (f.storyDecoration && relicArt?.complete && relicArt.naturalWidth) {
    g2.save();
    const x2 = 176, y2 = base + 5;
    g2.fillStyle = "#594130";
    g2.fillRect(x2 - 32, y2, 64, 7);
    g2.fillRect(x2 - 27, y2 + 7, 5, 23);
    g2.fillRect(x2 + 22, y2 + 7, 5, 23);
    const rect = RELIC_RECTS[f.storyDecoration === "lantern" ? 18 : 4];
    if (rect) {
      const [rx, ry, rw, rh] = rect;
      g2.drawImage(relicArt, rx, ry, rw, rh, x2 - 22, y2 - 44, 44, 44);
    }
    g2.restore();
  }
  if (f.decoration && relicArt?.complete && relicArt.naturalWidth) {
    const parts = f.decoration.split("-"), index = Number(parts[1]) * 8 + Number(parts[2]), rect = index >= 48 ? [(index - 48) % 4 * 384, Math.floor((index - 48) / 4) * 512, 384, 512] : RELIC_RECTS[index];
    if (rect && (index < 48 || borderRelicArt?.complete && borderRelicArt.naturalWidth)) {
      g2.save();
      g2.fillStyle = "#504331";
      g2.fillRect(450, base + 98, 70, 9);
      g2.fillRect(456, base + 104, 5, 28);
      g2.fillRect(510, base + 104, 5, 28);
      const [rx, ry, rw, rh] = rect;
      g2.drawImage(index >= 48 ? borderRelicArt : relicArt, rx, ry, rw, rh, 456, base + 44, 58, 54);
      g2.restore();
    }
  }
  if (f.campMemories >= 1) {
    g2.save();
    g2.globalAlpha = 0.85;
    line(g2, 17, base + 38, 17, base + 94, "#71563c", 3);
    g2.fillStyle = "#a34e3d";
    g2.beginPath();
    g2.moveTo(17, base + 38);
    g2.lineTo(55, base + 42);
    g2.lineTo(43, base + 53);
    g2.lineTo(17, base + 55);
    g2.fill();
    g2.restore();
  }
  if (outcome && f.shot) {
    const from = { x: x + (f.character === "female" ? 108 : ride ? 90 : 92), y: y - h * (f.character === "female" ? ride ? 0.8 : 0.67 : ride ? 0.72 : 0.58) };
    const hit = outcome === "good" || outcome === "perfect" || !!f.obstacleHit;
    const fall = f.projectileMode === "fall" || continuation?.fall, pass = hit && f.projectileMode === "through" && !fall;
    const contact = { x: f.shot.x, y: mapY(f.shot.shotY), flight: f.shot.flight };
    let pose = arrowPose(from, contact, age2, hit && !pass, base + 12);
    const crossing = pass && pose.arrived && continuation?.gap > 0;
    if (crossing) {
      pose = arrowPose(contact, { x: contact.x + continuation.gap, y: contact.y, flight: continuation.flight }, impactAge, false, base + 12);
      pose.arrived = true;
    } else if (hit && fall && pose.arrived) {
      const fallAge = Math.max(0, impactAge);
      pose.x += Math.min(70, fallAge * 80);
      pose.y = Math.min(base + 10, pose.y + fallAge * fallAge * 420);
      pose.angle += Math.min(1.1, fallAge * 2);
      pose.grounded = pose.y >= base + 10;
    }
    if ((hit && !pass || pose.x < 1050) && !(crossing && reduced)) paintArrow(g2, pose.x + (hit && pose.arrived ? targetKick : 0), pose.y, pose.angle, { embedded: hit && !pass && !fall && pose.arrived || pose.grounded, age: impactAge, reduced: reduced || pose.grounded, trail: !reduced && (!pose.arrived || crossing) && !pose.grounded });
    if (hit && pose.arrived && impactAge < 0.24 && !reduced) {
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * 0.8 + i * 0.37, r = impactAge * (45 + i * 12);
        g2.globalAlpha = Math.max(0, 1 - impactAge / 0.24);
        line(g2, tx + Math.cos(a) * r, pose.y + Math.sin(a) * r, tx + Math.cos(a) * r + 3, pose.y + Math.sin(a) * r + 2, "#d6b17c", 1.5);
      }
      g2.globalAlpha = 1;
    }
    if (hit && pose.arrived && outcome === "perfect" && !reduced) for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, r = 12 + impactAge * 42;
      g2.globalAlpha = Math.max(0, 1 - impactAge / 0.35);
      line(g2, tx + Math.cos(a) * r, ty + Math.sin(a) * r, tx + Math.cos(a) * (r + 5), ty + Math.sin(a) * (r + 5), GOLD, 3);
    }
    g2.globalAlpha = 1;
  }
  if (!f.hideChatter && (f.heckle || arrived) && (outcome ? arrived : power < 1)) {
    const speaker = (f.speaker ?? 0) % crowd.length, [cx, cy, ch] = crowd[speaker], words = (f.heckle || (cheer ? "好箭！再来！" : "差一点，再试试！")).replace(/^[^：]+：/, ""), rows = words.match(/.{1,11}/gu) || [], bw = 350, bh = 28 + rows.length * 33, bx = Math.max(18, Math.min(982 - bw, cx - bw / 2)), by = Math.max(255 - bh, -worldShift / s2 + 14);
    g2.save();
    g2.fillStyle = "#fffaf0";
    g2.strokeStyle = "#c1ac87";
    g2.lineWidth = 2;
    g2.beginPath();
    g2.roundRect(bx, by, bw, bh, 18);
    g2.fill();
    g2.stroke();
    g2.beginPath();
    g2.moveTo(Math.max(bx + 20, Math.min(bx + bw - 20, cx)) - 9, by + bh - 1);
    g2.lineTo(Math.max(bx + 20, Math.min(bx + bw - 20, cx)), by + bh + 12);
    g2.lineTo(Math.max(bx + 20, Math.min(bx + bw - 20, cx)) + 9, by + bh - 1);
    g2.fill();
    rows.forEach((row, i) => text(g2, row, bx + 18, by + 35 + i * 33, 26));
    oval(g2, cx, cy + 4, 22, 3, "#b9a47c");
    g2.restore();
  }
  g2.restore();
}

// release/lantern-701/public/mechanism-art.mjs?v=art7
var sheet = typeof Image !== "undefined" ? new Image() : null;
if (sheet) sheet.src = new URL("./art/mechanisms-v1.webp", import.meta.url).href;
function paintMechanism(g2, { kind, x, y, radius: r, base, broken, age: age2, open, reduced, straw: straw2, intro }) {
  const cy = kind === "latch" ? y + 33.6 : y, top = cy - 130, bottom = base + 4, height = bottom - top;
  const ready2 = sheet?.complete && sheet.naturalWidth;
  const layer = (rect, dx, dy, w, h) => {
    if (ready2) g2.drawImage(sheet, ...rect, dx, dy, w, h);
  };
  const timed = kind === "gate" && intro?.mission === 3;
  const locked = timed && (intro.blocked || intro.lift < 0.8);
  const position = timed ? reduced ? locked ? 0 : 1 : intro.lift * (bottom - y + r * 1.2) / (0.8 * (height - 35)) : 1;
  const lift2 = kind === "gate" ? position : kind === "latch" && broken ? reduced ? 1 : Math.min(1, age2 / 0.7) : 0;
  g2.save();
  g2.fillStyle = "#30271b30";
  g2.beginPath();
  g2.ellipse(x, bottom, 91, 7, 0, 0, Math.PI * 2);
  g2.fill();
  if (kind !== "latch" && straw2?.complete && straw2.naturalWidth) g2.drawImage(straw2, x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4);
  g2.save();
  g2.beginPath();
  g2.rect(x - 57, top + 63, 114, height - 65);
  g2.clip();
  if (kind === "flag") {
    const width = open ? 12 : 58;
    layer([1120, 215, 400, 700], x - 57, top + 63, width, height - 65);
    g2.save();
    g2.translate(x + 57, 0);
    g2.scale(-1, 1);
    layer([1120, 215, 400, 700], 0, top + 63, width, height - 65);
    g2.restore();
  } else layer([650, 215, 405, 680], x - 58, top + 63 - lift2 * (height - 35), 116, height - 63);
  g2.restore();
  layer([0, 0, 640, 1005], x - 118, top, 236, height);
  if (timed && !broken) {
    if (locked) {
      const bar = bottom - lift2 * (height - 35) - 11;
      g2.fillStyle = "#963f26";
      g2.fillRect(x - 56, bar - 4, 112, 10);
      g2.fillStyle = "#f0bd73";
      g2.fillRect(x - 56, bar - 4, 112, 2);
    } else {
      for (const [ink, width] of [["#532c19", 7], ["#ffec9b", 4]]) {
        g2.strokeStyle = ink;
        g2.lineWidth = width;
        for (let i = 0; i < 4; i++) {
          const a = Math.PI * (i * 0.5 + 0.25);
          g2.beginPath();
          g2.arc(x, y, r + 9, a - 0.34, a + 0.34);
          g2.stroke();
        }
      }
    }
  }
  if (kind === "latch") {
    g2.strokeStyle = "#d7bd84";
    g2.lineWidth = 2;
    g2.beginPath();
    g2.moveTo(x, top + 32);
    g2.lineTo(x, broken ? top + 65 : y);
    g2.stroke();
    if (!broken) {
      g2.strokeStyle = "#ffe4a2";
      g2.lineWidth = 3;
      g2.beginPath();
      g2.arc(x, y, r, 0, Math.PI * 2);
      g2.stroke();
      g2.lineWidth = 5;
      g2.beginPath();
      g2.moveTo(x - 6, y - 7);
      g2.lineTo(x + 6, y + 7);
      g2.moveTo(x + 6, y - 7);
      g2.lineTo(x - 6, y + 7);
      g2.stroke();
    }
  }
  g2.restore();
}

// release/lantern-701/public/camp-art.mjs?v=atlas31
var atlas2 = typeof Image !== "undefined" ? new Image() : null;
var straw = typeof Image !== "undefined" ? new Image() : null;
if (atlas2) atlas2.src = new URL("./art/camp-props-v1.webp", import.meta.url).href;
if (straw) straw.src = new URL("./art/target-straw-v2.webp", import.meta.url).href;
var rects = PROP_RECTS;
function sprite2(g2, key, x, y, w, h) {
  if (!atlas2?.complete || !atlas2.naturalWidth) return false;
  g2.drawImage(atlas2, ...rects[key], x - w / 2, y - h / 2, w, h);
  return true;
}
var line2 = (g2, x, y, a, b, w = 3) => {
  g2.lineWidth = w;
  g2.beginPath();
  g2.moveTo(x, y);
  g2.lineTo(a, b);
  g2.stroke();
};
function mark(g2, x, y, r) {
  g2.save();
  for (const [color, width] of [["#532c19", 7], ["#fff2ad", 4]]) {
    g2.strokeStyle = color;
    g2.lineWidth = width;
    for (let i = 0; i < 4; i++) {
      const a = Math.PI * (i * 0.5 + 0.25);
      g2.beginPath();
      g2.arc(x, y, r, a - 0.34, a + 0.34);
      g2.stroke();
    }
  }
  g2.restore();
}
function shardBurst(g2, x, y, t2) {
  if (t2 < 0 || t2 > 0.31) return;
  g2.save();
  g2.globalAlpha = 1 - t2 / 0.31;
  for (let i = 0; i < 8; i++) {
    const a = -2.92 + i * 0.37, d = (110 + i % 3 * 60) * t2;
    const u = x + Math.cos(a) * d, v = y + Math.sin(a) * d + 380 * t2 * t2;
    g2.strokeStyle = i % 2 ? "#8e4021" : "#ffe497";
    line2(g2, u, v, u + Math.cos(a) * 8, v + Math.sin(a) * 8, 4);
  }
  g2.restore();
}
function yardJar(g2, x, y, r, base, age2, reduced) {
  const leg = r * 0.69, board = y + r * 1.1;
  g2.strokeStyle = "#613b23";
  line2(g2, x - leg - 7, base, x - leg, board, 7);
  line2(g2, x + leg + 7, base, x + leg, board, 7);
  line2(g2, x - r - 7, board, x + r + 7, board, 10);
  g2.strokeStyle = "#c4975c";
  line2(g2, x - r - 7, board - 4, x + r + 7, board - 4, 3);
  if (age2 < 0) {
    sprite2(g2, "jar", x, y, r * 2.35, r * 2.35);
  } else {
    const drop = reduced ? 1 : Math.min(1, age2 / 0.29);
    sprite2(g2, "jarBroken", x, y + (base - 14 - y) * drop * drop, r * (2.4 + 0.65 * drop), r * (2.15 - 1.12 * drop));
    if (!reduced) shardBurst(g2, x, y, age2);
  }
}
function jars(g2, x, y, r, base, broken, t2, reduced, intro) {
  const { clever, phase, pierced, pierceDelay } = intro;
  let continuation;
  if (clever) {
    for (let i = 1; i <= 2; i++) {
      const left = x + (i - 1) * 96, right = left + 96, sy = y + (i - 1) * 12;
      if (broken && (reduced || t2 >= i * 0.15)) continue;
      const lit = broken && t2 >= (i - 0.5) * 0.15;
      g2.strokeStyle = "#542817";
      line2(g2, left, sy, right, sy + 12, 9);
      g2.strokeStyle = lit ? "#ffef9b" : "#bd3b22";
      line2(g2, left, sy, right, sy + 12, 5);
      g2.fillStyle = lit ? "#fff4b5" : "#ce8a36";
      g2.beginPath();
      g2.arc(left + 48, sy + 6, 6, 0, Math.PI * 2);
      g2.fill();
    }
    for (let i = 2; i >= 1; i--) yardJar(g2, x + 96 * i, y + i * 12, 31, base, broken ? reduced ? 1 : t2 - 0.15 * i : -1, reduced);
  } else if (phase === 0) {
    const gap = 96;
    const secondAge = broken && pierced ? reduced ? 1 : t2 - pierceDelay : -1;
    yardJar(g2, x + gap, y, r, base, secondAge, reduced);
    if (!broken) {
      for (const [ink, width] of [["#603217", 6], ["#ffec9c", 3]]) {
        g2.strokeStyle = ink;
        for (let d = r + 3; d < gap - r - 3; d += 14) line2(g2, x + d, y, x + d + 6, y, width);
        g2.lineWidth = width;
        g2.beginPath();
        g2.arc(x + gap, y, 10, 0, Math.PI * 2);
        g2.stroke();
      }
    } else continuation = pierced ? { gap, flight: pierceDelay } : { fall: true };
  } else yardJar(g2, x - 96, y, r, base, 1, reduced);
  yardJar(g2, x, y, r, base, broken ? t2 : -1, reduced);
  if (!broken) mark(g2, x, y, r + 9);
  return continuation;
}
function glow(g2, x, y, light2) {
  g2.save();
  for (const [radius, alpha] of [[69, 0.18], [54, 0.25], [40, 0.38]]) {
    g2.globalAlpha = light2 * alpha;
    g2.fillStyle = "#ffde74";
    g2.beginPath();
    g2.arc(x, y, radius, 0, Math.PI * 2);
    g2.fill();
  }
  g2.restore();
}
function lantern(g2, x, y, r, base, targetY, t2, broken, bodyHit, reduced, intro) {
  const timed = intro.mission === 2, lit = !timed || intro.light >= 0.5;
  const trick = intro.mission === 4 && intro.clever;
  const fall = lanternFall(targetY, t2, reduced);
  g2.strokeStyle = "#5a3720";
  line2(g2, x - 70, base, x - 70, y - 76, 12);
  line2(g2, x - 79, y - 72, x + 21, y - 72, 10);
  line2(g2, x - 70, y - 30, x - 31, y - 72, 6);
  g2.strokeStyle = "#d0a365";
  line2(g2, x - 79, y - 76, x + 21, y - 76, 3);
  g2.strokeStyle = "#913f2a";
  line2(g2, x - 69, y - 78, x - 69, y - 66, 9);
  g2.strokeStyle = "#633b1a";
  line2(g2, x, y - 68, x, broken ? y - 19 : y + 16, 6);
  g2.strokeStyle = "#f7d281";
  line2(g2, x, y - 68, x, broken ? y - 19 : y + 16, 3);
  if (trick) {
    if (!broken) {
      for (let j = 0; j < 2; j++) {
        const sy = base - 105 + j * 15;
        for (const [ink, width] of [["#713e20", 7], ["#ffeb9a", 3]]) {
          g2.strokeStyle = ink;
          line2(g2, x - 10, sy, x, sy + 7, width);
          line2(g2, x, sy + 7, x + 10, sy, width);
        }
      }
    }
    const contact = Math.sqrt(2 * Math.max(0, base - 91 - (385 + (targetY - 442) * 1.05 + 58)) / 900);
    const smashed = broken && (reduced || t2 >= contact);
    sprite2(g2, smashed ? "jarBroken" : "jar", x, base - (smashed ? 17 : 32), smashed ? 98 : 67, smashed ? 39 : 67);
    if (smashed && !reduced) shardBurst(g2, x, base - 45, t2 - contact);
  }
  const cy = broken ? fall.y : y + 58;
  if (lit && !broken) glow(g2, x, cy - 9, timed ? intro.light : 1);
  g2.save();
  g2.translate(x, cy);
  if (bodyHit && !reduced) g2.rotate(Math.sin(t2 * 25) * 0.15 * Math.exp(-t2 * 4));
  if (!lit && !broken) g2.globalAlpha = 0.86;
  if (broken && (fall.landed || reduced)) sprite2(g2, "ropeBroken", trick ? -21 : 0, 0, 85, 62);
  else sprite2(g2, "rope", 0, 0, 66, 88);
  if (!broken) {
    g2.globalAlpha = 1;
    g2.fillStyle = lit ? "rgba(255,203,58,.34)" : "rgba(17,30,47,.65)";
    g2.beginPath();
    g2.ellipse(0, -11, 29, 23, 0, 0, Math.PI * 2);
    g2.fill();
  }
  g2.restore();
  if (!broken) {
    if (lit) mark(g2, x, y, r + 7);
    g2.strokeStyle = lit ? "#fff4a9" : "#342d29";
    g2.lineWidth = lit ? 4 : 3;
    g2.beginPath();
    g2.arc(x, y, r, 0, Math.PI * 2);
    g2.stroke();
    line2(g2, x - 6, y - 7, x + 6, y + 7, 4);
    line2(g2, x + 6, y - 7, x - 6, y + 7, 4);
  }
}
function paintCampTarget(kind, bodyHit = false, targetY = 442, mechanism = {}) {
  return (g2, { x, y, radius: r, base, arrived, hit, impactAge, reduced }) => {
    const broken = arrived && hit, t2 = Math.max(0, impactAge);
    g2.save();
    g2.strokeStyle = "#806044";
    const { intro } = mechanism;
    let continuation;
    const shut = intro && (intro.blocked || intro.mission === 2 && intro.light < 0.5 || intro.mission === 3 && kind === "gate" && intro.lift < 0.8);
    if (intro?.mission === 1 && kind === "jar") {
      continuation = jars(g2, x, y, r, base, broken, t2, reduced, intro);
    } else if (intro && kind === "rope" && (intro.mission === 2 || intro.mission === 4 && intro.clever)) {
      lantern(g2, x, y, r, base, targetY, t2, broken, bodyHit && arrived, reduced, intro);
    } else if (kind === "flagcord") {
      paintMechanism(g2, { kind: "flag", x, y: y + 55, radius: 30, base, broken, age: t2, open: broken, reduced, straw });
      if (!broken) {
        g2.strokeStyle = "#ffe3a0";
        line2(g2, x, y - 35, x, y + 10, 3);
        g2.beginPath();
        g2.arc(x, y, r, 0, Math.PI * 2);
        g2.stroke();
        line2(g2, x - 5, y - 5, x + 5, y + 5, 4);
        line2(g2, x + 5, y - 5, x - 5, y + 5, 4);
      }
    } else if (["latch", "gate", "flag"].includes(kind)) {
      paintMechanism(g2, { kind, x, y, radius: r, base, broken, age: t2, open: mechanism.open, reduced, straw, intro });
    } else if (kind === "rope") {
      line2(g2, x - 65, base, x - 65, y - 80, 9);
      line2(g2, x - 65, y - 80, x + 18, y - 80, 7);
      g2.strokeStyle = "#d1ba8c";
      line2(g2, x, y - 80, x, y - 8);
      const fall = lanternFall(targetY, t2, reduced);
      g2.save();
      g2.translate(x, broken ? fall.y : y + 58);
      if (bodyHit && arrived && !reduced) g2.rotate(Math.sin(t2 * 25) * 0.15 * Math.exp(-t2 * 4));
      if (broken && fall.landed) sprite2(g2, "ropeBroken", 0, 0, 85, 62);
      else sprite2(g2, "rope", 0, 0, 66, 88);
      g2.restore();
      if (!broken) {
        g2.strokeStyle = "#fff0a2";
        g2.lineWidth = 2;
        g2.beginPath();
        g2.arc(x, y, r, 0, Math.PI * 2);
        g2.stroke();
        line2(g2, x - 6, y - 7, x + 6, y + 7, 4);
        line2(g2, x + 6, y - 7, x - 6, y + 7, 4);
      }
    } else {
      line2(g2, x - 26, base, x - 16, y + r, 6);
      line2(g2, x + 26, base, x + 16, y + r, 6);
      line2(g2, x - 38, y + r + 4, x + 38, y + r + 4, 7);
      if (kind === "disc") {
        if (straw?.complete && straw.naturalWidth) g2.drawImage(straw, x - r * 1.25, y - r * 1.25, r * 2.5, r * 2.5);
        else {
          g2.fillStyle = "#b88e57";
          g2.beginPath();
          g2.arc(x, y, r, 0, Math.PI * 2);
          g2.fill();
        }
      } else if (!broken) sprite2(g2, kind, x, y, r * 2.3, r * 2.3);
      else {
        const fall = reduced ? 1 : Math.min(1, t2 / 0.48);
        sprite2(g2, kind + "Broken", x, y + (base - y - 15) * fall, r * (2.3 + fall * 0.7), r * 2.1);
      }
    }
    if (!broken && intro?.mission === 0 && kind === "disc") mark(g2, x, y, r + 11);
    if (!broken && !shut) {
      g2.strokeStyle = "#fff1b6";
      line2(g2, x - 5, y, x + 5, y, 1);
      line2(g2, x, y - 5, x, y + 5, 1);
    }
    g2.restore();
    return continuation;
  };
}

// release/lantern-701/public/audio.mjs?v=camp-profile10
function createSoundscape(isMuted, Context, assets = {}) {
  let ctx = null, master = null, music = null, fx = null, nextBeat = 0, step = 0, pull = null, noise = null, wasPlaying = false, zoneAt3 = -99, musicLevel = 0.65, effectsLevel = 0.8, duckUntil = 0;
  let hooves = null, horseSource = null, horseBuffer = assets.horseBuffer || null, horseLoading = null, horseError = null, hoofStep = 0, wasMounted = false;
  let jarBuffer = assets.jarBuffer || null, jarLoading = null, jarError = null, wasCelebrating = false;
  const plucks = /* @__PURE__ */ new Map(), foleyBuffers = /* @__PURE__ */ new Map();
  let shotVariant = 0;
  const phrases = [
    [74, null, 78, 81, null, 78, 76, null, 74, null, 71, 74, 76, null, 74, null, 69, null, 71, 74, 78, null, 76, 74, 71, null, 69, 71, 74, null, null, null],
    [78, null, 81, 86, null, 83, 81, null, 78, 76, 74, null, 76, null, 78, null, 81, null, 78, 76, 74, null, 71, 69, 71, 74, 76, null, 74, null, null, null],
    [81, 78, 81, null, 86, null, 83, 81, 78, null, 76, 74, 76, 78, 81, null, 83, null, 81, 78, 76, null, 74, 71, 69, 71, 74, 76, 74, null, null, null],
    [78, null, 76, 74, 71, null, 69, null, 74, null, 78, 81, 78, null, 76, null, 74, 71, 69, null, 66, null, 69, 71, 74, null, 78, 76, 74, null, null, null]
  ];
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
  function ensure() {
    if (isMuted()) return false;
    try {
      if (!ctx) {
        const C = Context || window.AudioContext || window.webkitAudioContext;
        if (!C) return false;
        ctx = new C();
        master = ctx.createGain();
        master.gain.value = 0.85;
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -18;
        limiter.ratio.value = 5;
        master.connect(limiter);
        limiter.connect(ctx.destination);
        music = ctx.createGain();
        music.gain.value = 0.48 * musicLevel;
        music.connect(master);
        fx = ctx.createGain();
        fx.gain.value = 0.62 * effectsLevel;
        fx.connect(master);
        hooves = ctx.createGain();
        hooves.gain.value = 0;
        hooves.connect(fx);
        if (ctx.createDelay) {
          const delay = ctx.createDelay(0.5), feedback = ctx.createGain(), returnGain = ctx.createGain();
          delay.delayTime.value = 0.145;
          feedback.gain.value = 0.21;
          returnGain.gain.value = 0.16;
          music.connect(delay);
          delay.connect(feedback);
          feedback.connect(delay);
          delay.connect(returnGain);
          returnGain.connect(master);
        }
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const a = noise.getChannelData(0);
        let x = 0, seed = 9281;
        for (let i = 0; i < a.length; i++) {
          seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
          x = (x + (seed / 4294967296 * 2 - 1) * 0.1) / 1.04;
          a[i] = x * 2;
        }
        nextBeat = ctx.currentTime + 0.06;
        prepareHorse();
        prepareProps();
      }
      if (ctx.state === "suspended") ctx.resume().catch(() => {
      });
      return true;
    } catch {
      return false;
    }
  }
  function note(midi, time, dur = 0.18, gain = 0.13, bus = fx, type = "triangle", slide = null) {
    if (!ctx || isMuted()) return;
    const o = ctx.createOscillator(), env = ctx.createGain(), filter = ctx.createBiquadFilter();
    o.type = type;
    o.frequency.setValueAtTime(hz(midi), time);
    if (slide !== null) o.frequency.exponentialRampToValueAtTime(hz(slide), time + dur);
    filter.type = "lowpass";
    filter.frequency.value = type === "triangle" ? 2100 : 3100;
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(gain, time + 6e-3);
    env.gain.exponentialRampToValueAtTime(1e-4, time + dur);
    o.connect(filter);
    filter.connect(env);
    env.connect(bus);
    o.start(time);
    o.stop(time + dur + 0.02);
  }
  function pluck(midi, time, gain = 0.2, duration = 1.45, bus = music) {
    if (!ctx || isMuted()) return;
    const key = midi + ":" + duration;
    let buffer = plucks.get(key);
    if (!buffer) {
      const length = Math.ceil(ctx.sampleRate * duration), period = Math.max(2, Math.round(ctx.sampleRate / hz(midi)));
      buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0), ring = new Float32Array(period);
      let seed = 9281 + midi;
      for (let i = 0; i < period; i++) {
        seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
        const phase = i / period * Math.PI * 2;
        ring[i] = 0.56 * Math.sin(phase) + 0.22 * Math.sin(phase * 2) + 0.1 * Math.sin(phase * 3) + (seed / 4294967296 * 2 - 1) * 0.1;
      }
      for (let i = 0; i < data.length; i++) {
        const j = i % period, value = ring[j];
        ring[j] = 0.497 * (value + ring[(j + 1) % period]);
        data[i] = value * Math.min(1, i / (ctx.sampleRate * 3e-3)) * Math.exp(-i / (ctx.sampleRate * 1.3));
      }
      plucks.set(key, buffer);
    }
    const source = ctx.createBufferSource(), env = ctx.createGain();
    source.buffer = buffer;
    env.gain.setValueAtTime(gain, time);
    source.connect(env);
    env.connect(bus);
    source.start(time);
    source.stop(time + duration);
  }
  function flute(midi, time, duration = 0.55, gain = 0.08) {
    if (!ctx || isMuted()) return;
    for (const [harmonic, weight] of [[1, 1], [2, 0.16], [3, 0.06]]) {
      const o = ctx.createOscillator(), env = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(hz(midi) * harmonic, time);
      o.frequency.linearRampToValueAtTime(hz(midi) * harmonic * 1.003, time + duration * 0.6);
      env.gain.setValueAtTime(1e-4, time);
      env.gain.linearRampToValueAtTime(gain * weight, time + 0.045);
      env.gain.setTargetAtTime(gain * weight * 0.7, time + 0.09, 0.12);
      env.gain.exponentialRampToValueAtTime(1e-4, time + duration);
      o.connect(env);
      env.connect(music);
      o.start(time);
      o.stop(time + duration + 0.02);
    }
  }
  function drum(time, strong = false) {
    note(strong ? 43 : 48, time, strong ? 0.28 : 0.14, strong ? 0.48 : 0.24, music, "sine", strong ? 26 : 33);
    note(62, time, 0.04, strong ? 0.09 : 0.055, music, "triangle", 43);
    rustle(time, 0.055, strong ? 0.13 : 0.075, 1100, music);
  }
  function horn(midi, time) {
    note(midi, time, 0.24, 0.075, music, "sawtooth");
    note(midi - 12, time, 0.28, 0.09, music, "triangle");
  }
  function setLevels(m, e) {
    musicLevel = Math.max(0, Math.min(1, Number(m) || 0));
    effectsLevel = Math.max(0, Math.min(1, Number(e) || 0));
    if (ctx) {
      fx.gain.setTargetAtTime(0.62 * effectsLevel, ctx.currentTime, 0.04);
      music.gain.setTargetAtTime(0.48 * musicLevel, ctx.currentTime, 0.04);
    }
  }
  function rustle(time, dur = 0.08, gain = 0.15, frequency = 1500, bus = fx) {
    if (!ctx || isMuted()) return;
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), env = ctx.createGain();
    src.buffer = noise;
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    filter.Q.value = 0.8;
    env.gain.setValueAtTime(gain, time);
    env.gain.exponentialRampToValueAtTime(1e-4, time + dur);
    src.connect(filter);
    filter.connect(env);
    env.connect(bus);
    src.start(time);
    src.stop(time + dur + 0.01);
  }
  function foley(kind, time, gain = 1, pan = 0, bus = fx) {
    const variant = shotVariant % 4, key = kind + variant;
    let buffer = foleyBuffers.get(key);
    const duration = { string: 0.19, air: 0.22, straw: 0.23, dirt: 0.15, pass: 0.28, woodbreak: 0.36, paperfall: 0.28, snap: 0.09, creak: 1.7 }[kind];
    if (!buffer) {
      buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let seed = 317 + variant * 811, low = 0, prev = 0;
      for (let i = 0; i < data.length; i++) {
        const t2 = i / ctx.sampleRate;
        seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
        const white = seed / 2147483648 - 1;
        low += 0.16 * (white - low);
        const high = white - prev;
        prev = white;
        const attack = Math.min(1, t2 / 2e-3);
        let v = 0;
        if (kind === "string") {
          const f = 147 + variant * 9;
          v = (Math.sin(2 * Math.PI * f * t2) * 0.38 + Math.sin(2 * Math.PI * f * 2.73 * t2) * 0.22 + Math.sin(2 * Math.PI * f * 5.19 * t2) * 0.09) * Math.exp(-t2 * 38) + high * 0.26 * Math.exp(-t2 * 170);
        }
        if (kind === "air" || kind === "pass") {
          const x = t2 / duration;
          v = (high * 0.16 + low * 0.7) * Math.pow(Math.sin(Math.PI * x), kind === "air" ? 1.4 : 2) * (kind === "air" ? 0.7 : 0.4);
        }
        if (kind === "straw") {
          v = low * 1.8 * Math.exp(-t2 * 42) + white * 0.31 * Math.exp(-t2 * 76) + Math.sin(2 * Math.PI * (143 * t2 - 110 * t2 * t2)) * 0.36 * Math.exp(-t2 * 55);
          v += high * 0.045 * Math.exp(-t2 * 15);
        }
        if (kind === "dirt") {
          v = low * 0.95 * Math.exp(-t2 * 60) + white * 0.19 * Math.exp(-t2 * 100);
        }
        if (kind === "woodbreak") {
          v = low * 2 * Math.exp(-t2 * 28) + white * 0.48 * Math.exp(-t2 * 50) + Math.sin(t2 * 2 * Math.PI * 187) * 0.25 * Math.exp(-t2 * 38);
          if (t2 > 0.07) v += white * 0.24 * Math.exp(-(t2 - 0.07) * 30);
        }
        if (kind === "paperfall") {
          v = low * 1.3 * Math.exp(-t2 * 32) + white * 0.32 * Math.exp(-t2 * 17) + Math.sin(t2 * 2 * Math.PI * 126) * 0.2 * Math.exp(-t2 * 40);
        }
        if (kind === "snap") {
          v = high * 0.45 * Math.exp(-t2 * 95) + Math.sin(t2 * 2 * Math.PI * 320) * 0.2 * Math.exp(-t2 * 65);
        }
        if (kind === "creak") {
          const swell = Math.sin(Math.PI * t2 / duration) ** 2;
          v = low * 0.17 * swell * (0.8 + 0.2 * Math.sin(t2 * 3.1));
        }
        data[i] = Math.max(-0.95, Math.min(0.95, v * attack));
      }
      foleyBuffers.set(key, buffer);
    }
    const src = ctx.createBufferSource(), env = ctx.createGain();
    src.buffer = buffer;
    env.gain.value = gain;
    src.connect(env);
    if (ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      env.connect(p);
      p.connect(bus);
    } else env.connect(bus);
    src.start(time);
    src.stop(time + duration + 0.01);
    return src;
  }
  function stopHorse() {
    if (horseSource) {
      horseSource.stop(ctx.currentTime);
      horseSource = null;
    }
  }
  function prepareHorse() {
    if (horseBuffer) return Promise.resolve(true);
    if (horseLoading) return horseLoading;
    if (!ctx?.decodeAudioData || typeof location === "undefined") return Promise.resolve(false);
    const owner = ctx, root = location.pathname.includes("/tools/") ? "../" : "./";
    horseLoading = fetch(root + "audio/horse-path-loop.mp3").then((r) => {
      if (!r.ok) throw Error("horse audio " + r.status);
      return r.arrayBuffer();
    }).then((b) => owner.decodeAudioData(b)).then((b) => {
      if (ctx === owner) horseBuffer = b;
      return true;
    }).catch((e) => {
      horseError = String(e);
      horseLoading = null;
      return false;
    });
    return horseLoading;
  }
  function prepareProps() {
    if (jarBuffer) return Promise.resolve(true);
    if (jarLoading) return jarLoading;
    if (!ctx?.decodeAudioData || typeof location === "undefined") return Promise.resolve(false);
    const owner = ctx, root = location.pathname.includes("/tools/") ? "../" : "./";
    jarLoading = fetch(root + "audio/pot-break.mp3").then((r) => {
      if (!r.ok) throw Error("pot audio " + r.status);
      return r.arrayBuffer();
    }).then((b) => owner.decodeAudioData(b)).then((b) => {
      if (ctx === owner) jarBuffer = b;
      return true;
    }).catch((e) => {
      jarError = String(e);
      jarLoading = null;
      return false;
    });
    return jarLoading;
  }
  function stopPull() {
    if (!pull) return;
    const t2 = ctx.currentTime;
    pull.env.gain.cancelScheduledValues(t2);
    pull.env.gain.setTargetAtTime(1e-4, t2, 0.018);
    pull.creak?.stop(t2 + 0.02);
    pull.osc.stop(t2 + 0.1);
    pull.wobble.stop(t2 + 0.1);
    pull.src.stop(t2 + 0.1);
    pull = null;
  }
  function beginPull() {
    if (!ensure()) return;
    stopPull();
    const t2 = ctx.currentTime, o = ctx.createOscillator(), env = ctx.createGain(), w = ctx.createOscillator(), wg = ctx.createGain(), src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), ng = ctx.createGain();
    o.type = "triangle";
    o.frequency.value = 83;
    env.gain.value = 1e-3;
    env.gain.setTargetAtTime(8e-3, t2, 0.08);
    const creak = foley("creak", t2, 0.4, -0.25);
    w.frequency.value = 5;
    wg.gain.value = 3;
    w.connect(wg);
    wg.connect(o.frequency);
    o.connect(env);
    env.connect(fx);
    src.buffer = noise;
    src.loop = true;
    filter.type = "bandpass";
    filter.frequency.value = 950;
    ng.gain.value = 0.5;
    src.connect(filter);
    filter.connect(ng);
    ng.connect(env);
    o.start(t2);
    w.start(t2);
    src.start(t2);
    pull = { creak, osc: o, env, wobble: w, vibrato: wg, src, noiseGain: ng };
  }
  function event(kind, streak = 0, details = {}) {
    if (!ensure()) return;
    const t2 = ctx.currentTime;
    stopPull();
    music.gain.cancelScheduledValues(t2);
    duckUntil = t2 + 0.55;
    music.gain.setValueAtTime(0.12 * musicLevel, t2);
    music.gain.linearRampToValueAtTime(0.48 * musicLevel, t2 + 0.6);
    if (kind === "release") {
      shotVariant++;
      const force = 0.65 + Math.max(0, Math.min(100, details.power ?? 60)) * 5e-3;
      foley("string", t2, force, -0.3);
      foley("air", t2 + 0.018, force, 0.15);
    } else if (kind === "jar") {
      if (jarBuffer) {
        const src = ctx.createBufferSource(), env = ctx.createGain();
        src.buffer = jarBuffer;
        env.gain.value = 0.95;
        src.connect(env);
        env.connect(fx);
        src.start(t2);
        src.stop(t2 + (jarBuffer.duration || 1.4));
      }
    } else if (kind === "rope") {
      foley("snap", t2, 0.95, 0.3);
    } else if (kind === "lantern_land") {
      foley("paperfall", t2, 1.2, 0.3);
    } else if (kind === "shield") {
      foley("woodbreak", t2, 1.2, 0.3);
    } else if (kind === "start") {
      [74, 78, 81].forEach((n, i) => note(n, t2 + i * 0.085, 0.16, 0.12));
    } else if (kind === "rebound") {
      foley("creak", t2, 0.45, -0.25);
    } else if (kind === "good" || kind === "perfect") {
      const distance = Math.max(20, details.distance || 20), gain = Math.max(0.55, 1 - distance / 330);
      foley("straw", t2, gain * (kind === "perfect" ? 1.12 : 1), 0.35);
      foley("string", t2 + 0.018, 0.13, 0.35);
    } else if (kind === "short") {
      foley("dirt", t2, 0.65, 0.3);
    } else if (kind === "over") {
      foley("pass", t2, 0.8, 0.6);
    } else if (kind === "clear") {
      [74, 78, 81, 86, 83, 86].forEach((n, i) => note(n, t2 + i * 0.11, 0.3, 0.15));
    } else if (kind === "end") {
      [74, 71, 69].forEach((n, i) => note(n, t2 + i * 0.14, 0.24, 0.1));
    }
  }
  function update({ state, holding: holding2 = false, power = 0, bow: bow2 = null, aimZone = bow2 }) {
    if (!ctx) return;
    const t2 = ctx.currentTime;
    const celebrating = state === "finale", playing = (state === "play" || celebrating) && !isMuted();
    master.gain.setTargetAtTime(isMuted() ? 0 : 0.85, t2, 0.03);
    if (playing && celebrating && !wasCelebrating) {
      stopPull();
      stopHorse();
      nextBeat = t2 + 0.04;
      step = 0;
      [50, 57, 62, 66, 69, 74].forEach((m, i) => note(m, t2 + i * 0.09, 0.45, 0.1, fx, "triangle"));
      rustle(t2, 0.18, 0.09, 1800, fx);
    }
    wasCelebrating = playing && celebrating;
    if (playing && !wasPlaying) {
      nextBeat = t2 + 0.04;
      step = 0;
    }
    if (!playing) {
      nextBeat = t2 + 0.04;
      if (pull) stopPull();
    }
    wasPlaying = playing;
    music.gain.setTargetAtTime(playing ? (t2 < duckUntil ? 0.12 : 0.48) * musicLevel : 0, t2, 0.08);
    const mounted = playing && !celebrating && !!bow2?.mounted;
    hooves.gain.setTargetAtTime(mounted ? 0.85 : 0, t2, 0.025);
    if (mounted && horseBuffer && !horseSource) {
      horseSource = ctx.createBufferSource();
      horseSource.buffer = horseBuffer;
      horseSource.loop = true;
      horseSource.connect(hooves);
      horseSource.start(t2);
      hoofStep++;
    }
    if (!mounted) stopHorse();
    wasMounted = mounted;
    if (playing) {
      if (nextBeat < t2 - 0.15) {
        nextBeat = t2 + 0.04;
        step = Math.ceil(step / 32) * 32;
      }
      let count = 0;
      while (nextBeat < t2 + 0.12 && count++ < 8) {
        if (celebrating) {
          const melody = [62, 66, 69, 74, 73, 69, 66, 69, 74, 78, 76, 74, 69, 66, 62, 69], i2 = step % 32;
          pluck(50 + (i2 % 8 === 4 ? 7 : 0), nextBeat, 0.24, 0.9);
          if (i2 % 2 === 0) {
            flute(melody[Math.floor(i2 / 2)], nextBeat, 0.7, 0.12);
          }
          if (i2 % 8 === 0) {
            drum(nextBeat, true);
            horn(62, nextBeat);
          }
          if (i2 % 8 === 4) drum(nextBeat);
          nextBeat += 60 / 108 / 2;
          step++;
          continue;
        }
        const i = step % 32, phrase = Math.floor(step / 32) % 4, n = phrases[phrase][i], bar = Math.floor(i / 8), roots = [50, 45, 47, 50], root = roots[bar];
        const intensity = bow2?.chapter >= 8 ? 1.2 : 1;
        pluck(root + (i % 4 === 2 ? 7 : 12), nextBeat, 0.18 * intensity, 0.38);
        if (n !== null && i % 2 === 0) pluck(n - 12, nextBeat, 0.23, 0.65);
        if (i % 8 === 0) {
          pluck(root - 12, nextBeat, 0.38, 0.7);
          drum(nextBeat, true);
        }
        if (i % 8 === 4) drum(nextBeat, true);
        if (phrase % 2 === 1 && i % 8 === 0) horn(root + 24, nextBeat);
        nextBeat += 60 / (bow2?.mounted ? 136 : bow2?.chapter >= 8 ? 140 : 128) / 2;
        step++;
      }
    }
    if (pull && holding2) {
      pull.osc.frequency.setTargetAtTime(83 + power * 0.4, t2, 0.035);
      pull.vibrato.gain.setTargetAtTime(1 + power * 0.018, t2, 0.03);
      pull.noiseGain.gain.setTargetAtTime(0.4 + power * 3e-3, t2, 0.03);
      if (aimZone && power >= aimZone.perfectMin && power <= aimZone.perfectMax && t2 - zoneAt3 > 0.65) {
        note(86, t2, 0.11, 0.08);
        zoneAt3 = t2;
      }
    } else if (pull) stopPull();
  }
  function mute() {
    if (!ctx) return;
    stopPull();
    if (isMuted()) stopHorse();
    master.gain.setTargetAtTime(isMuted() ? 0 : 0.85, ctx.currentTime, 0.02);
  }
  function dispose() {
    stopPull();
    stopHorse();
    if (ctx) ctx.close();
    ctx = null;
  }
  return { prepareProps, prepareHorse, setLevels, ensure, beginPull, stopPull, event, update, mute, dispose, info: () => ({ ready: !!ctx, state: ctx?.state || "unavailable", scheduledSteps: step, pulling: !!pull, mounted: wasMounted, hoofSteps: hoofStep, jarReady: !!jarBuffer, jarError, horseReady: !!horseBuffer, horseError }) };
}

// release/lantern-701/public/camp.mjs
var nodes = /* @__PURE__ */ new Map();
var $2 = (id) => nodes.get(id) || (nodes.set(id, document.getElementById(id)), nodes.get(id));
var canvas = $2("scene");
var g = canvas.getContext("2d");
var s = createCamp();
var bow = campBow(s);
var draw = makeDraw2();
var result = null;
var age = 0;
var settled = false;
var groundPlayed = false;
var resultPresented = false;
var holding = false;
var tap = false;
var paused = false;
var pointer = null;
var last = performance.now();
var t = 0;
var sceneScale = 1;
var pointerBounds = null;
function measureScene() {
  if (!canvas.clientHeight) return;
  sceneScale = canvas.clientWidth * 720 / (canvas.clientHeight * 1e3);
  const dpr = Math.min(2, window.devicePixelRatio || 1), width = Math.round(canvas.clientWidth * dpr), height = Math.round(canvas.clientHeight * dpr);
  if (width > 0 && (canvas.width !== width || canvas.height !== height)) {
    canvas.width = width;
    canvas.height = height;
    g.setTransform?.(width / 1e3, 0, 0, height / 720, 0, 0);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
  }
}
measureScene();
if (typeof ResizeObserver !== "undefined") new ResizeObserver(measureScene).observe(canvas);
else window.addEventListener("resize", measureScene);
window.addEventListener("resize", () => {
  if (holding) cancel();
});
function setText(id, value) {
  const node = $2(id);
  if (node.textContent !== String(value)) node.textContent = value;
}
function setStyle(id, key, value) {
  const node = $2(id);
  if (node.style[key] !== value) node.style[key] = value;
}
function setAttr(id, key, value) {
  const node = $2(id);
  value = String(value);
  if (node.getAttribute(key) !== value) node.setAttribute(key, value);
}
function setData(node, key, value) {
  if (node.dataset[key] !== value) node.dataset[key] = value;
}
function targetHint() {
  return introCue(bow, draw, null) || TARGETS[campTarget(s)].hint;
}
function fieldMessage(cue, open) {
  if (!settled && result?.pierceDelay && age >= result.impact.flight) return "穿过第一坛！";
  if (result) return settled ? introCue(bow, draw, result) || (result.hit ? result.kind === "perfect" ? "神射！" : "命中" : result.blocked ? "旗帘挡箭" : result.bodyHit ? "碰到灯身了" : "再试一次") : "";
  if (!holding && performance.now() < stowUntil) return "已收弓 · 不计失误";
  if (!holding && performance.now() < retryUntil) return retryHint;
  if (!bow.intro) return holding ? cue.label : trial?.finished ? "试射结束" : trial ? "三分钟 · 练习箭 · 暂停不计时" : s.precision ? "小靶挑战" : "";
  if (bow.rhythm) return bow.kind === "rope" ? open ? "灯亮 · 取绳结" : "灯暗 · 等一等" : open ? "营门已开" : "门将挡住 · 等一等";
  if (holding) return cue.label;
  if (s.mission === 1) return s.phase ? "还有一坛" : s.clever ? "小坛难中，三坛连碎" : "青区破一坛，金芯穿两坛";
  if (s.mission === 4) return !s.phase ? s.clever ? "绳结更小，灯落坛碎" : "先破坛，再摘灯，最后取靶" : bow.kind === "rope" ? "取下灯笼" : "最后一靶";
  return s.mission === 0 ? tap ? "青区再点 · 金芯神射" : "青区松手 · 金芯神射" : "先断门闩，留意门后的靶";
}
function fieldControls() {
  const labels = introChoice(s);
  const route = MISSIONS[s.mission].targets[0] === "flag";
  const risk = labels ? s.clever === true : route ? !s.routeOpen : !!s.precision;
  const show = labels || !bow.intro && (route ? s.phase === 0 : s.mission % 5 === 4);
  $2("route-choice").hidden = !!trial || !show || s.awaitingNext;
  $2("route-safe").textContent = labels?.[0] || (route ? "先断绳 · 稳妥开旗" : "稳妥大靶");
  $2("route-risk").textContent = labels?.[1] || (route ? "直接穿旗 · 省一箭" : "挑战小靶 · 争星");
  $2("route-risk").setAttribute("aria-pressed", String(risk));
  $2("route-safe").setAttribute("aria-pressed", String(!risk));
  setData(document.body, "lesson", bow.intro ? String(s.mission + 1) : "");
  $2("first-precision").hidden = !(bow.intro && s.mission === 4 && !s.awaitingNext);
  $2("first-precision").setAttribute("aria-pressed", String(!!s.precision));
  $2("first-precision").textContent = s.precision ? "小靶挑战 · 已开" : "小靶挑战 · 已关";
}
function showQuickReward(item, pay) {
  if (!item) return;
  const toast = $2("loot-toast");
  toast.textContent = item.name + " · 军饷 +" + pay + " 文";
  toast.hidden = false;
  toastUntil = performance.now() + 3e3;
}
var helpSeen = false;
var toastUntil = 0;
var stowUntil = 0;
var retryUntil = 0;
var retryHint = "";
var trialRecords = { records: {}, seen: [] };
var refreshObjective = () => {
};
var profileBook = loadProfiles(localStorage);
var profile = profileBook.slots[profileBook.active];
try {
  const saved = profile.progress;
  if (saved && Number.isInteger(saved.mission) && saved.mission >= 0 && saved.mission < MISSIONS.length && Number.isInteger(saved.phase) && saved.phase >= 0 && saved.phase < campTargets(saved).length && ["shots", "misses", "hits"].every((k) => Number.isInteger(saved[k]) && saved[k] >= 0)) {
    s = { ...createCamp(), mission: saved.mission, phase: saved.phase, clever: saved.clever === true && (saved.mission === 1 || saved.mission === 4), routeOpen: !!saved.routeOpen, precision: !!saved.precision, shots: saved.shots, misses: saved.misses, hits: saved.hits, complete: saved.complete === true && saved.mission === MISSIONS.length - 1, awaitingNext: false };
    if (saved.complete && saved.mission === 49) {
      s.mission = 50;
      s.phase = 0;
      s.complete = false;
    }
    if (saved.complete && saved.mission === 24) {
      s.mission = 25;
      s.phase = 0;
    }
    bow = campBow(s);
  }
} catch {
}
var replay = null;
var query = typeof location !== "undefined" ? new URLSearchParams(location.search) : new URLSearchParams();
var trial = query.get("mode") === "trial" ? { seed: trialSeed(query.get("seed")), remaining: 180, shots: 0, hits: 0, perfect: 0, score: 0, streak: 0, bestStreak: 0, finished: false } : null;
if (trial) {
  s = { ...createCamp(), trialSeed: trial.seed };
  bow = campBow(s);
}
experienceEvent("ready");
var requested = typeof location !== "undefined" ? new URLSearchParams(location.search).get("chapter") : null;
if (!trial && requested !== null && chapterUnlocked(profile, Number(requested))) {
  const chapter = Number(requested);
  replay = profile.replay?.chapter === chapter ? profile.replay : { chapter, id: "challenge-" + Date.now(), records: {}, progress: { ...createCamp(), mission: chapter * 5 } };
  profile.replay = replay;
  s = { ...replay.progress };
  bow = campBow(s);
}
function chapterReceipt() {
  const c = Math.floor(s.mission / 5), id = replay ? replay.id : `main-${profile.runs?.length || 0}-${c}`, score = finishChapter(profile, c, replay ? replay.records : profile.records, id);
  if (!score) return;
  awardHonors(profile, c);
  renderDecree($2("chapter-decree"), profile, c);
  const starBonus = starPay(profile, c, score.stars);
  if (starBonus) $2("pay-receipt").textContent = $2("pay-receipt").textContent.replace(/ · 结余 .*$/, "") + " · 三星赏赐 +" + starBonus + "文 · 结余 " + account(profile).balance + "文";
  $2("chapter-result").hidden = false;
  $2("chapter-result-title").textContent = CHAPTER_NAMES[c] + " · 本回结算";
  $2("chapter-result-score").textContent = `${"★".repeat(score.stars)}${"☆".repeat(3 - score.stars)} · ${score.shots} 箭 · 命中率 ${score.accuracy}% · 神射 ${score.perfect} 次`;
  $2("chapter-result-best").textContent = score.previous ? `此前最佳：${score.previous.stars} 星 / ${score.previous.accuracy}% / 神射 ${score.previous.perfect} 次${score.improved ? " · 刷新纪录！" : " · 最佳纪录已保留"}` : "首次留下本回成绩";
  $2("challenge-retry").hidden = false;
  const memory = rememberMilestone(profile, s.mission);
  $2("memory-line").hidden = false;
  const known = memory || profile.memories?.[c];
  $2("memory-line").textContent = known ? known.npc + "：" + known.text + "〔收到 " + (TRINKETS.find((i) => i.id === known.gift)?.name || "纪念品") + "〕" : "";
  $2("record-review").textContent = (replay ? replay.records : profile.records)[s.mission]?.review || "";
  saveProgress();
  experienceEvent("chapter");
}
function startRetry() {
  experienceEvent("retry");
  const c = Math.floor(s.mission / 5);
  replay = { chapter: c, id: "challenge-" + Date.now(), records: {}, progress: { ...createCamp(), mission: c * 5 } };
  profile.replay = replay;
  s = { ...replay.progress };
  paused = false;
  $2("chapter-result").hidden = true;
  $2("next").hidden = true;
  $2("restart").hidden = true;
  $2("aim").hidden = false;
  ready();
  saveProgress();
}
$2("challenge-retry").onclick = startRetry;
$2("challenge-return").onclick = () => {
  $2("result-dialog").close();
  cancel();
  replay = null;
  delete profile.replay;
  s = { ...profile.progress };
  $2("chapter-result").hidden = true;
  $2("next").hidden = true;
  $2("aim").hidden = false;
  paused = false;
  ready();
  if (s.complete) showEnding();
  saveProgress();
};
$2("replay-exit").onclick = () => {
  saveProgress();
  $2("challenge-return").onclick();
};
function saveProgress() {
  if (trial) return true;
  try {
    const next = { ...s };
    if (next.awaitingNext && next.mission < MISSIONS.length - 1) {
      nextMission(next);
    } else if (next.awaitingNext) next.complete = true;
    next.awaitingNext = false;
    if (replay) {
      if (s.awaitingNext && s.mission === replay.chapter * 5 + 4) {
        Object.assign(next, s, { awaitingNext: true, complete: false });
      }
      replay.progress = next;
      profile.replay = replay;
    } else profile.progress = next;
    const latest = loadProfiles(localStorage), current = latest.slots[profileBook.active];
    latest.slots[profileBook.active] = { ...profile, name: current?.name || profile.name, character: current?.character || profile.character };
    latest.slots[profileBook.active].savedAt = Date.now();
    persistProfiles(localStorage, latest);
    refreshObjective();
    return true;
  } catch {
    $2("stats").textContent = "进度保存失败，请在人物档案下载备份。";
    return false;
  }
}
function showEnding() {
  $2("aim").hidden = true;
  $2("next").hidden = true;
  $2("title").textContent = "凯旋归营 · 云麾将军";
  $2("story").textContent = MISSIONS.at(-1).win;
  $2("receipt").textContent = "十二回六十关主线完成 · 可重挑战补星，继续收藏与委托";
  $2("task").textContent = "所获官阶与藏品均已保留。";
  $2("restart").hidden = false;
  $2("report-open").hidden = false;
  $2("report-open").textContent = "重看凯旋战报";
  restoreHonors(profile);
  saveProgress();
  openFinale();
}
var character = "female";
var muted = false;
try {
  character = JSON.parse(localStorage.getItem("kg-character")) === "male" ? "male" : "female";
  muted = JSON.parse(localStorage.getItem("kg-v3-muted")) ?? false;
} catch {
}
character = profile.character || character;
var band = createSoundscape(() => muted);
var questIndex = Math.max(0, QUESTS.findIndex((q) => !profile.quests?.[q.id]?.claimed));
function showReward(item, heading = "关卡奖励") {
  if (!item) return;
  $2("report-open").hidden = false;
  $2("reward-card").hidden = false;
  $2("reward-name").textContent = heading + " · " + item.name;
  $2("reward-description").textContent = item.story;
  const use = rewardUse(item), rewardLink = $2("reward-card").querySelector("a");
  rewardLink.textContent = use.action + " →";
  rewardLink.href = use.href;
  let purpose = $2("reward-card").querySelector(".reward-purpose");
  if (!purpose) {
    purpose = document.createElement("p");
    purpose.className = "reward-purpose";
    rewardLink.before(purpose);
  }
  purpose.textContent = use.text;
  const i = TRINKETS.indexOf(item);
  atlasIcon($2("reward-icon"), item.art || "art/relics-v1.webp", item.rect || RELIC_RECTS[i], item.name);
  $2("loot-toast").textContent = "收入行囊 · " + item.name;
  $2("loot-toast").hidden = false;
  toastUntil = performance.now() + 3500;
  if (!result) {
    $2("detail-dialog").close();
    openResult();
  }
}
function updateQuest(preferred = false) {
  const ready2 = QUESTS.findIndex((q2) => questAvailable(profile, q2) && profile.quests?.[q2.id]?.count >= q2.goal && !profile.quests[q2.id].claimed);
  if (ready2 >= 0 && !preferred) questIndex = ready2;
  if (!preferred && (!questAvailable(profile, QUESTS[questIndex]) || profile.quests?.[QUESTS[questIndex].id]?.claimed)) {
    const next = QUESTS.findIndex((q2) => questAvailable(profile, q2) && !profile.quests?.[q2.id]);
    if (next >= 0) questIndex = next;
  }
  const q = QUESTS[questIndex], state = profile.quests?.[q.id];
  $2("npc-name").textContent = q.npc + " · " + q.title;
  $2("npc-story").textContent = state?.claimed ? "这份人情我记下了。称号已经交给你，继续练弓吧。" : state?.count >= q.goal ? "办得漂亮！来，把谢礼带上。" : q.story + (q.gift ? " 完成必得：" + TRINKETS.find((i) => i.id === q.gift).name : "");
  $2("npc-action").textContent = state?.claimed ? "已领取谢礼" : !state ? "接下委托" : state.count >= q.goal ? "领取谢礼" : "委托进行中";
  const active = QUESTS.filter((q2) => profile.quests?.[q2.id] && !profile.quests[q2.id].claimed);
  const claimable = active.filter((q2) => profile.quests[q2.id].count >= q2.goal);
  $2("npc-summary").textContent = claimable.length ? `委托完成 · ${claimable.length} 份谢礼待领取` : active.length ? `委托 ${active.length} · ${active.map((q2) => profile.quests[q2.id].count + "/" + q2.goal).join(" ｜ ")}` : "新委托 · NPC 有事找你";
  $2("npc-action").disabled = !!state && (state.claimed || state.count < q.goal);
  $2("quest-track").textContent = QUESTS.filter((q2) => profile.quests?.[q2.id] && !profile.quests[q2.id].claimed).map((q2) => `${q2.npc}：${q2.title} ${profile.quests[q2.id].count}/${q2.goal}${profile.quests[q2.id].count >= q2.goal ? " · 可领取" : ""}`).join(" ｜ ") || "营中委托：与场景下方的 NPC 对话即可接取";
}
$2("npc-other").onclick = () => {
  for (let n = 1; n <= QUESTS.length; n++) {
    const i = (questIndex + n) % QUESTS.length;
    if (questAvailable(profile, QUESTS[i]) && !profile.quests?.[QUESTS[i].id]?.claimed) {
      questIndex = i;
      break;
    }
  }
  updateQuest();
};
$2("npc-action").onclick = () => {
  const q = QUESTS[questIndex];
  profile.quests ?? (profile.quests = {});
  const state = profile.quests[q.id];
  if (!questAvailable(profile, q)) return;
  if (!state) {
    profile.quests[q.id] = { count: 0, claimed: false };
    $2("receipt").textContent = `已接下${q.npc}的「${q.title}」，目标已加入追踪。`;
  } else if (state.count >= q.goal && !state.claimed) {
    state.claimed = true;
    questPay(profile, q.id);
    profile.loot ?? (profile.loot = {});
    if (q.gift) profile.loot[q.gift] = (profile.loot[q.gift] || 0) + 1;
    const item = q.gift ? TRINKETS.find((i) => i.id === q.gift) : grantLoot(profile, "quest-" + q.id);
    showReward(item, q.npc + "的委托谢礼");
    const follow = QUESTS.findIndex((next) => next.requires === q.id);
    if (follow >= 0) questIndex = follow;
    $2("receipt").textContent = `${q.npc}的委托完成！军饷 +60文，获得称号「${q.reward}」。`;
  }
  saveProgress();
  updateQuest();
};
function openFinale() {
  return showFinale(profile, { active: () => !muted && band.info().state === "running", toggle: () => {
    muted = band.info().state === "running" ? !muted : false;
    if (!muted) band.ensure();
    band.mute();
    soundLabel();
  } });
}
function soundLabel() {
  $2("sound").textContent = muted ? "开启声音" : "声音已开";
  $2("sound").setAttribute("aria-pressed", String(!muted));
}
soundLabel();
$2("sound").onclick = () => {
  muted = !muted;
  if (!muted) band.ensure();
  band.mute();
  soundLabel();
};
function layout() {
  refreshArrowOptions();
  const m = MISSIONS[s.mission];
  document.body.dataset.theme = sceneTheme(s.mission);
  $2("star-goals").textContent = "本回三星：" + STAR_GOALS[Math.floor(s.mission / 5)].join(" · ");
  $2("arrow-note").textContent = ARROWS[s.arrow || "standard"].note + (s.tool ? " · " + EQUIPMENT[s.tool].note : trial || replay ? " · 本模式不使用藏品加成" : "");
  if (Object.keys(s.loadout || {}).length) $2("arrow-note").textContent += " · " + GOODS.filter((g2) => s.loadout[g2.id]).map((g2) => g2.name + s.loadout[g2.id] + "阶").join("、");
  document.querySelector(".heading h1").textContent = CHAPTER_NAMES[Math.floor(s.mission / 5)];
  document.querySelector(".heading p").textContent = `军营历练 · 第 ${Math.floor(s.mission / 5) + 1} 回 / 十二回`;
  $2("progress").textContent = `${s.mission + 1} / ${MISSIONS.length}`;
  $2("stage").textContent = `${replay ? "重挑战 · " : ""}${profile.name}${profile.equipped && titlesFor(profile).includes(profile.equipped) ? "〔" + profile.equipped + "〕" : ""} · ${CHAPTER_NAMES[Math.floor(s.mission / 5)]} · 第 ${s.mission % 5 + 1} 关`;
  $2("title").textContent = m.title;
  $2("story").textContent = trial && s.mission === 1 ? "试射 · 击碎空坛。" : m.story;
  $2("task").textContent = targetHint() + (profile.keepsake ? " · 营地陈设：" + (TRINKETS.find((i) => i.id === profile.keepsake)?.name || "") : "");
  if (s.tool === "relic-3-7") $2("task").textContent += " · 行动顺序：" + campTargets(s).map((k) => TARGETS[k].name).join(" → ");
  canvas.setAttribute("aria-label", `${m.title}：${targetHint()}`);
  $2("steps").innerHTML = campTargets(s).map((kind, i) => `<span class="${i < s.phase ? "done" : i === s.phase ? "current" : ""}">${i < s.phase ? "✓ " : ""}${TARGETS[kind].name}</span>`).join("");
  $2("stats").textContent = `已中 ${s.hits} 箭 · 失手 ${s.misses} 次 · 不影响六十关进度`;
  if (trial) {
    document.querySelector(".heading h1").textContent = "三分钟试射";
    document.querySelector(".heading p").textContent = "同题 " + trial.seed;
    $2("title").textContent = "风起校场 · " + m.title;
    $2("npc-invite").hidden = true;
    $2("save-open").hidden = true;
    $2("route-choice").hidden = true;
  }
}
function refreshArrowOptions() {
  $2("arrow-select").replaceChildren();
  for (const key of unlockArrows(profile)) {
    const option = document.createElement("option");
    option.value = key;
    option.textContent = ARROWS[key].name;
    $2("arrow-select").append(option);
  }
  $2("arrow-select").value = profile.arrow || "standard";
  $2("arrow-select").disabled = !!trial;
}
$2("first-precision").onclick = () => {
  if (s.mission !== 4 || trial || result || holding || s.awaitingNext) return;
  s.precision = !s.precision;
  ready();
  saveProgress();
};
$2("arrow-select").onchange = () => {
  if (result || holding) return;
  profile.arrow = $2("arrow-select").value;
  saveProgress();
  ready();
};
for (const [id, risk] of [["route-safe", false], ["route-risk", true]]) $2(id).onclick = () => {
  if (result || holding || trial || s.awaitingNext) return;
  if (selectIntro(s, risk)) {
    ready();
    saveProgress();
    return;
  }
  if (MISSIONS[s.mission].targets[0] === "flag") {
    s.routeOpen = !risk;
    s.phase = 0;
    s.precision = false;
  } else s.precision = risk;
  ready();
};
function ready() {
  retryUntil = stowUntil = 0;
  $2("result-dialog").close();
  $2("chapter-decree").hidden = true;
  $2("memory-line").hidden = true;
  $2("record-review").textContent = "";
  $2("share-status").textContent = "";
  $2("pay-receipt").textContent = "";
  s.competitive = !!replay;
  s.loadout = loadout(profile, !!trial || !!replay);
  s.tool = activeEquipment(profile, !!trial || !!replay);
  s.arrow = trial ? "standard" : unlockArrows(profile).includes(profile.arrow) ? profile.arrow : "standard";
  $2("report-open").hidden = true;
  $2("replay-exit").hidden = !replay;
  bow = campBow(s);
  draw = makeDraw2();
  result = null;
  age = 0;
  settled = false;
  groundPlayed = false;
  resultPresented = false;
  holding = false;
  $2("reward-card").hidden = true;
  $2("chapter-result").hidden = true;
  updateQuest();
  $2("draw").disabled = false;
  $2("route-safe").disabled = $2("route-risk").disabled = false;
  $2("draw").textContent = tap ? "轻点拉弓" : "按住拉弓";
  fieldControls();
  $2("receipt").textContent = targetHint();
  layout();
}
function cancel() {
  holding = false;
  pointer = null;
  pointerBounds = null;
  band.stopPull();
  if (!result && !s.awaitingNext && !s.complete) {
    draw = { ...makeDraw2(), elapsed: draw.elapsed };
    $2("draw").textContent = tap ? "轻点拉弓" : "按住拉弓";
  }
}
function hold() {
  if (document.querySelector("dialog[open]") || trial?.finished || paused || result || s.awaitingNext || s.complete) return;
  band.ensure();
  holding = true;
  stowUntil = retryUntil = 0;
  experienceEvent("first_input");
  if (!helpSeen) {
    helpSeen = true;
    try {
      localStorage.setItem("kg-aim-help-seen", "1");
    } catch {
    }
  }
  band.beginPull();
  $2("draw").textContent = tap ? "再点出箭" : "松手出箭";
  setData(document.body, "playState", "drawing");
}
function release() {
  if (!holding) return;
  holding = false;
  band.stopPull();
  result = campJudge(s, draw.power, draw, bow);
  age = 0;
  settled = false;
  groundPlayed = false;
  band.event("release", 0, { power: draw.power });
  $2("draw").disabled = true;
  $2("draw").textContent = "看箭落点…";
  $2("route-safe").disabled = $2("route-risk").disabled = true;
  $2("receipt").textContent = "箭在途中…";
}
for (const type of ["contextmenu", "selectstart", "dragstart"]) $2("draw").addEventListener(type, (e) => e.preventDefault());
$2("draw").onpointerdown = (e) => {
  if (e.button !== 0 || e.isPrimary === false || pointer !== null) return;
  e.preventDefault();
  pointer = e.pointerId;
  pointerBounds = $2("draw").getBoundingClientRect();
  $2("draw").setPointerCapture(pointer);
  if (tap && holding) release();
  else hold();
};
function stowOutside(e) {
  const r = pointerBounds;
  if (!holding || !r) return false;
  if (e.clientX < r.left - 10 || e.clientX > r.right + 10 || e.clientY < r.top - 12 || e.clientY > r.bottom + 12) {
    cancel();
    stowUntil = performance.now() + 1200;
    $2("receipt").textContent = "已收弓，这次不算失手。";
    return true;
  }
  return false;
}
$2("draw").onpointermove = (e) => {
  if (pointer === e.pointerId) stowOutside(e);
};
$2("draw").onpointerup = (e) => {
  if (pointer !== e.pointerId || stowOutside(e)) return;
  pointer = null;
  pointerBounds = null;
  if (!tap) release();
};
$2("draw").onpointercancel = (e) => {
  if (pointer === e.pointerId) cancel();
};
$2("draw").onlostpointercapture = (e) => {
  if (pointer === e.pointerId) cancel();
};
$2("cancel").onclick = () => {
  cancel();
  if (!result) {
    stowUntil = performance.now() + 1200;
    $2("receipt").textContent = "已收弓，重新找准力道。";
  }
};
$2("tap").onclick = () => {
  cancel();
  tap = !tap;
  $2("tap").setAttribute("aria-pressed", String(tap));
  $2("tap").textContent = tap ? "切换按住操作" : "切换轻点操作";
  $2("draw").textContent = tap ? "轻点拉弓" : "按住拉弓";
};
window.addEventListener("keydown", (e) => {
  if (e.code === "Escape") {
    cancel();
    return;
  }
  if (e.target.closest("input,select,textarea") || e.code !== "Space" || e.target.closest("button") && e.target !== $2("draw")) return;
  e.preventDefault();
  if (!e.repeat) {
    if (tap && holding) release();
    else hold();
  }
});
window.addEventListener("keyup", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    if (!tap) release();
  }
});
function pause() {
  if (s.complete) return;
  cancel();
  paused = true;
  $2("pause").hidden = false;
  band.update({ state: "paused" });
}
window.addEventListener("blur", pause);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
$2("resume").onclick = () => {
  paused = false;
  $2("pause").hidden = true;
  last = performance.now();
};
$2("next").onclick = () => {
  $2("result-dialog").close();
  if (trial) {
    if (trial.finished) {
      location.href = "trial.html";
      return;
    }
    s.mission = (s.mission + 1) % MISSIONS.length;
    s.phase = 0;
    s.awaitingNext = false;
    $2("next").hidden = true;
    ready();
    return;
  }
  s.precision = false;
  s.routeOpen = false;
  if (replay && s.awaitingNext && s.mission === replay.chapter * 5 + 4) {
    $2("challenge-return").onclick();
    return;
  }
  if (!nextMission(s)) return;
  $2("next").hidden = true;
  if (s.complete) {
    saveProgress();
    showEnding();
    band.event("clear");
  } else {
    $2("aim").hidden = false;
    ready();
  }
};
$2("save-open").onclick = () => {
  cancel();
  paused = true;
  band.update({ state: "paused" });
  $2("pause").hidden = true;
  $2("save-panel").hidden = false;
  const book = loadProfiles(localStorage);
  $2("save-slots").replaceChildren();
  book.slots.forEach((slot, i) => {
    const row = document.createElement("p");
    row.textContent = `档案 ${i + 1}${i === profileBook.active ? " · 当前" : ""}：${slot ? slot.name + " · 第 " + ((slot.progress?.mission || 0) + 1) + " 关" : "空档案"}`;
    $2("save-slots").append(row);
    if (!slot) {
      const copy = document.createElement("button");
      copy.textContent = `另存到空档案 ${i + 1}`;
      copy.onclick = () => {
        if (!saveProgress()) return;
        const latest = loadProfiles(localStorage);
        if (latest.slots[i]) {
          $2("save-status").textContent = "这个档案已经有进度，请重新打开存档窗口。";
          return;
        }
        latest.slots[i] = JSON.parse(JSON.stringify(latest.slots[profileBook.active]));
        latest.slots[i].name = profile.name + "·副本";
        try {
          persistProfiles(localStorage, latest);
          copy.disabled = true;
          $2("save-status").textContent = `已另存到档案 ${i + 1}，当前仍使用档案 ${profileBook.active + 1}。`;
        } catch {
          $2("save-status").textContent = "另存失败，请下载备份。";
        }
      };
      $2("save-slots").append(copy);
    }
  });
  $2("save-status").textContent = `当前：第 ${s.mission + 1} 关 · 第 ${s.phase + 1} 个目标`;
};
$2("save-now").onclick = () => {
  $2("save-status").textContent = saveProgress() ? `已保存到档案 ${profileBook.active + 1} · ${profile.name} · ${(/* @__PURE__ */ new Date()).toLocaleTimeString()}` : "保存失败，请下载档案备份。";
};
$2("save-close").onclick = () => {
  $2("save-panel").hidden = true;
  $2("pause").hidden = true;
  paused = false;
  last = performance.now();
};
$2("restart").onclick = () => {
  cancel();
  profile.runs = [...profile.runs || [], { finished: Date.now(), records: profile.records, progress: { ...s } }];
  profile.records = {};
  s = createCamp();
  saveProgress();
  paused = false;
  $2("pause").hidden = true;
  $2("restart").hidden = true;
  $2("aim").hidden = false;
  ready();
};
function loop(now) {
  if (now - last < 1e3 / 60 - 0.5) {
    requestAnimationFrame(loop);
    return;
  }
  if (document.hidden || paused || document.querySelector("dialog[open]")) {
    band.update({ state: !document.hidden && document.getElementById("finale-dialog")?.open ? "finale" : "paused" });
    last = now;
    requestAnimationFrame(loop);
    return;
  }
  const elapsed = Math.max(0, (now - last) / 1e3), dt = Math.min(0.05, elapsed);
  last = now;
  if (now > toastUntil) $2("loot-toast").hidden = true;
  if (trial && !trial.finished) {
    trial.remaining = Math.max(0, trial.remaining - elapsed);
    setText("progress", Math.ceil(trial.remaining) + " 秒 · " + trial.score + " 分");
    if (trial.remaining === 0 && !result) finishTrial();
  }
  if (!paused && !s.complete && !trial?.finished) {
    t += dt;
    if (result) {
      age += dt;
      if (result.pierceDelay && !groundPlayed && age >= result.impact.flight) {
        groundPlayed = true;
        band.event("jar", 0, { distance: bow.distance });
      }
      if (!settled && age >= result.impact.flight + result.pierceDelay) {
        settled = true;
        if (!trial && !replay) profile.lastArrow = { hit: result.hit, perfect: result.kind === "perfect", blocked: result.blocked, kind: result.kind };
        const previousRank = growth(profile).level;
        settleCamp(s, result);
        recordShot(trial ? trialRecords : replay || profile, s, result, bow.kind, MISSIONS[s.mission], bow);
        if (!trial) {
          questHit(profile, result, bow.kind, bow.mounted);
          storyShot(profile, result, bow.kind);
        }
        if (result.hit) experienceEvent("first_hit");
        if (s.awaitingNext && s.mission === 2) experienceEvent("first_three");
        if (trial) {
          trial.shots++;
          if (result.hit) {
            trial.hits++;
            trial.streak++;
            trial.bestStreak = Math.max(trial.bestStreak, trial.streak);
            if (result.kind === "perfect") trial.perfect++;
            trial.score += (result.kind === "perfect" ? 250 : 100) + Math.min(5, trial.streak - 1) * 25;
          } else trial.streak = 0;
        }
        if (!trial && s.awaitingNext) {
          const eventId = `${replay ? replay.id : "run-" + (profile.runs?.length || 0)}-mission-${s.mission}`;
          const pay = missionPay(profile, s.mission, eventId);
          const item = grantLoot(profile, eventId);
          if (s.mission < 4) showQuickReward(item, pay.amount);
          else showReward(item);
          $2("pay-receipt").textContent = pay.amount ? "本关军饷 +" + pay.amount + "文" + (pay.bonus ? " · 含通章赏赐" : "") + " · 结余 " + account(profile).balance + "文" : "";
        }
        if (!trial && s.awaitingNext && s.mission % 5 === 4) chapterReceipt();
        if (!trial && (!replay || result.brokenJars === 3)) {
          const discoveries = replay ? discoverCascade(profile, result) : discover(profile, result, bow), rank = growth(profile);
          const notices = discoveries.map((d) => d.name + " · 获赠" + TRINKETS.find((i) => i.id === d.gift).name);
          if (rank.level > previousRank) notices.push("晋升 · " + rank.name);
          if (notices.length) {
            $2("loot-toast").textContent = [s.awaitingNext ? $2("loot-toast").textContent : "", ...notices].filter(Boolean).join("\n");
            $2("loot-toast").hidden = false;
            toastUntil = performance.now() + 6500;
          }
        }
        saveProgress();
        updateQuest();
        $2("steps").innerHTML = campTargets(s).map((kind, i) => `<span class="${s.awaitingNext || i < s.phase ? "done" : i === s.phase ? "current" : ""}">${s.awaitingNext || i < s.phase ? "✓ " : ""}${TARGETS[kind].name}</span>`).join("");
        band.event(result.hit ? ["disc", "gate", "flag"].includes(bow.kind) ? result.kind : ["latch", "flagcord"].includes(bow.kind) ? "rope" : bow.kind : result.blocked ? "shield" : result.kind, 0, { distance: bow.distance });
        $2("receipt").textContent = introCue(bow, draw, result) || (result.hit ? { flagcord: "帘绳断了，旗帘收起，下一箭直取靶心！", latch: "门闩绳断了，营门正在升起！", gate: "穿过营门，正中后靶！", flag: "抓住空隙，穿旗中靶！", jar: "坛碎了！这一箭干净利落。", rope: "绳结断了，灯落下来了！", shield: "外盾已破，下一箭取靶心。", disc: result.kind === "perfect" ? "神射！正中靶心。" : "中了！手越来越稳了。" }[bow.kind] : result.blocked ? "旗帘挡住了箭。等到箭时能穿过，再松手。" : result.bodyHit ? "碰到灯身了。下一箭多拉一点，瞄上方绳结。" : result.kind === "short" ? "箭低了，下一箭再多拉一点。" : "箭高了，下一箭早点松手。");
        if (s.awaitingNext && !trial) $2("receipt").textContent += " " + $2("pay-receipt").textContent;
        $2("stats").textContent = `已中 ${s.hits} 箭 · 失手 ${s.misses} 次`;
      }
      if (settled && result.hit && bow.kind === "rope" && !groundPlayed && lanternFall(result.impact.y, age - result.impact.flight).landed) {
        groundPlayed = true;
        band.event("lantern_land");
        if (result.brokenJars) band.event("jar", 0, { distance: bow.distance });
        $2("receipt").textContent = "绳断，灯落地！这次射对了位置。";
      }
      const recovery = result.brokenJars > 1 || result.brokenJars && bow.kind === "rope" ? 0.88 : result.hit && bow.kind === "rope" ? Math.max(0.35, lanternFall(result.impact.y, 0).duration + 0.2) : result.hit && ["latch", "flagcord"].includes(bow.kind) ? 0.65 : 0.35;
      if (trial && trial.remaining === 0 && settled && !trial.finished) {
        finishTrial();
      }
      if (!trial?.finished && settled && !resultPresented && age > result.impact.flight + recovery) {
        if (s.awaitingNext) {
          resultPresented = true;
          $2("aim").hidden = false;
          $2("next").hidden = false;
          $2("next").textContent = replay && s.mission % 5 === 4 ? "回到主线 →" : s.mission === MISSIONS.length - 1 ? "完成历练" : s.mission % 5 === 4 ? "进入下一回 →" : "下一件差事 →";
          if (!trial && s.mission % 5 === 4 && $2("chapter-result").hidden) chapterReceipt();
          $2("story").textContent = MISSIONS[s.mission].win;
          const item = TRINKETS.find((i) => i.id === profile.lastLoot);
          if (item && !trial) $2("receipt").textContent = "已收好 · " + item.name;
          if (!trial && s.mission % 5 === 4) openResult();
          if (trial || s.mission < 4) {
            $2("next").onclick();
          } else {
            $2("record-review").textContent = (replay ? replay.records : profile.records)[s.mission]?.review || "";
          }
        } else {
          const message = $2("receipt").textContent;
          const resume = !result.hit && bow.rhythm ? draw.elapsed + age : 0;
          const hint = !result.hit && bow.intro ? introCue(bow, draw, result) : "";
          ready();
          if (resume) draw.elapsed = resume;
          if (hint) {
            retryHint = hint;
            retryUntil = now + 1700;
          }
          $2("receipt").textContent = message;
        }
      }
    } else {
      advanceDraw(draw, bow, dt, holding);
      if (holding && !bow.rhythm && draw.power >= 100) release();
    }
  }
  if (typeof updateCompanions === "function") updateCompanions();
  const z = zoneAt2(bow, draw), open = fieldOpen(bow, draw, flightTime2(bow));
  if (bow.kind === "flag" && !result) setText("receipt", open ? "到箭时：旗开，可穿过。" : "到箭时：旗合，会挡箭；可先收弓。");
  setData(document.body, "playState", holding ? "drawing" : result ? "result" : "idle");
  const cue = aimCue(draw.power, z, { holding, open, inFlight: !!result, tap });
  if (bow.rhythm && !result) {
    if (!holding) cue.label = bow.kind === "rope" ? "看灯色 · 按住可等" : "看营门 · 按住可等";
    else if (!open || cue.state === "over") cue.label = "按住等下一轮";
    else if (cue.state === "drawing" && draw.returning) cue.label = "按住等指针回来";
    if (tap) cue.label = cue.label.replace("按住", "");
    cue.detail = targetHint();
  }
  setText("field-cue", fieldMessage(cue, open));
  setData($2("aim"), "state", cue.state);
  setText("aim-cue", cue.label);
  setText("aim-detail", cue.detail);
  setStyle("power-fill", "width", Math.max(0, Math.min(100, draw.power)) + "%");
  setStyle("zone", "opacity", open ? "1" : ".25");
  setStyle("gold", "opacity", open ? "1" : ".25");
  setStyle("zone", "left", z.min + "%");
  setStyle("zone", "width", z.max - z.min + "%");
  setStyle("gold", "left", z.perfectMin + "%");
  setStyle("gold", "width", z.perfectMax - z.perfectMin + "%");
  setStyle("needle", "left", Math.min(100, draw.power) + "%");
  setText("power", Math.round(draw.power) + "%");
  setAttr("meter", "aria-valuenow", Math.round(draw.power));
  setAttr("meter", "aria-valuetext", `${Math.round(draw.power)}% · ${cue.label}`);
  band.update({ state: document.getElementById("finale-dialog")?.open && !document.hidden ? "finale" : paused || s.complete || trial?.finished ? "paused" : "play", holding, power: draw.power, bow, aimZone: z });
  drawScene(g, { fitWorld: true, hideChatter: true, practiceGuide: !trial && !replay && (profile.practiceGuide || s.tool === "relic-5-2"), storyDecoration: storyState(profile).stage === "complete" ? storyState(profile).choice : null, decoration: profile.keepsake, theme: sceneTheme(s.mission), campMemories: Object.keys(profile.memories || {}).length, holding, character, outfitTier: outfitTier(profile, s.mission), bow, draw, power: draw.power, t, outcome: result?.kind || null, shot: result?.impact, age, shapeScale: sceneScale, projectileMode: result?.blocked ? "fall" : projectileFor(bow.kind, !!result?.hit), obstacleHit: !!result?.bodyHit || !!result?.blocked, paintTarget: paintCampTarget(bow.kind, result?.bodyHit, result?.impact.y ?? bow.targetY, { open: fieldOpen(bow, draw, result ? Math.min(age, result.impact.flight) : 0), ...introArt(bow, draw, result, age) }), heckle: null });
  requestAnimationFrame(loop);
}
migrateQuestTools(profile);
migratePay(profile);
restoreHonors(profile);
saveProgress();
ready();
if (replay && s.awaitingNext) {
  $2("aim").hidden = false;
  $2("next").hidden = false;
  setText("next", "回到主线 →");
  chapterReceipt();
} else if (s.complete) showEnding();
requestAnimationFrame(loop);
function openResult() {
  $2("record-review").textContent = trial ? trialReview(trial) : (replay ? replay.records : profile.records)[s.mission]?.review || "";
  if ($2("chapter-result").hidden) $2("memory-line").hidden = true;
  const dialog = $2("result-dialog");
  $2("result-next").hidden = $2("next").hidden;
  $2("result-next").textContent = $2("next").textContent;
  $2("result-heading").textContent = $2("chapter-result").hidden ? "此行所得" : "制书 · 本回封赏";
  $2("pay-receipt").hidden = !!trial;
  document.querySelector(".armory-link").hidden = !!trial;
  if (!$2("pay-receipt").textContent) $2("pay-receipt").textContent = "军饷结余 " + account(profile).balance + "文";
  prepareReport();
  if (!dialog.open) {
    band.update({ state: "paused" });
    dialog.showModal();
  }
}
$2("result-next").onclick = () => {
  if (!advanceReport()) $2("next").click();
};
$2("result-close").onclick = () => $2("result-dialog").close();
$2("result-stay").onclick = () => {
  if (!backReport()) $2("result-dialog").close();
};
$2("report-open").onclick = () => s.complete && !replay ? openFinale() : openResult();
var activeDetail = null;
var detailSlot = null;
for (const id of ["npc-invite", "mission-details", "aim-help"]) {
  const detail = $2(id);
  detail.addEventListener("toggle", () => {
    if (!detail.open || activeDetail) return;
    cancel();
    detailSlot = document.createElement("div");
    detailSlot.setAttribute("aria-hidden", "true");
    detailSlot.style.cssText = "flex:none;height:" + Math.ceil(detail.querySelector("summary").getBoundingClientRect().height + 2) + "px";
    detail.before(detailSlot);
    activeDetail = detail;
    $2("detail-body").append(detail);
    band.update({ state: "paused" });
    $2("detail-dialog").showModal();
  });
}
function restoreDetail() {
  if (!activeDetail) return;
  activeDetail.open = false;
  detailSlot.replaceWith(activeDetail);
  activeDetail = null;
  detailSlot = null;
}
$2("detail-close").onclick = () => $2("detail-dialog").close();
$2("detail-dialog").addEventListener("close", restoreDetail);
function finishTrial() {
  if (!trial || trial.finished) return;
  trial.finished = true;
  cancel();
  $2("next").hidden = false;
  $2("next").textContent = "回到试射榜 →";
  $2("aim").hidden = true;
  $2("reward-card").hidden = true;
  $2("chapter-result").hidden = true;
  $2("memory-line").hidden = true;
  $2("record-review").textContent = trialReview(trial);
  $2("result-heading").textContent = trial.score + " 分 · " + trial.hits + "/" + trial.shots + " 箭";
  $2("share-status").textContent = "同题 " + trial.seed + " · 最长连中 " + trial.bestStreak + " 箭";
  profile.trials ?? (profile.trials = {});
  const best = profile.trials[trial.seed];
  if (!best || trial.score > best.score) profile.trials[trial.seed] = { score: trial.score, hits: trial.hits, shots: trial.shots, perfect: trial.perfect, bestStreak: trial.bestStreak, at: Date.now() };
  const latest = loadProfiles(localStorage);
  latest.slots[latest.active].trials = profile.trials;
  persistProfiles(localStorage, latest);
  openResult();
  $2("result-heading").textContent = trial.score + " 分 · 三分钟试射";
  experienceEvent("trial_complete");
}
$2("share-result").onclick = async () => {
  const url = new URL(trial ? "camp.html" : "trial.html", location.href);
  if (trial) {
    url.searchParams.set("mode", "trial");
    url.searchParams.set("seed", trial.seed);
  }
  const title = trial ? "开弓 · 同题试射" : "开弓 · " + CHAPTER_NAMES[Math.floor(s.mission / 5)], text2 = trial ? `${profile.name}射得 ${trial.score} 分，最长连中 ${trial.bestStreak} 箭。${trialReview(trial)}` : `${profile.name}完成「${MISSIONS[s.mission].title}」。${$2("record-review").textContent}`;
  try {
    if (navigator.share) await navigator.share({ title, text: text2, url: url.href });
    else {
      await navigator.clipboard.writeText(text2 + "\n" + url.href);
      $2("share-status").textContent = "战报和链接已复制。";
    }
  } catch {
    $2("share-status").textContent = "可复制：" + text2 + " " + url.href;
  }
};
$2("share-image").onclick = () => {
  const card = document.createElement("canvas");
  card.width = 800;
  card.height = 1e3;
  const ctx = card.getContext("2d");
  ctx.fillStyle = "#19232e";
  ctx.fillRect(0, 0, 800, 1e3);
  ctx.strokeStyle = "#c6a46b";
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 752, 952);
  ctx.fillStyle = "#f4dfb7";
  ctx.font = "54px KaigongDisplay";
  ctx.fillText("开弓 · 一箭有回响", 64, 110);
  const picture = document.createElement("canvas");
  picture.width = 1440;
  picture.height = 840;
  const pg = picture.getContext("2d");
  pg.setTransform(1.44, 0, 0, 840 / 720, 0, 0);
  drawScene(pg, { fitWorld: true, hideChatter: true, theme: sceneTheme(s.mission), character, outfitTier: outfitTier(profile, s.mission), bow, draw, power: draw.power, t, outcome: result?.kind || null, shot: result?.impact, age, shapeScale: 1440 * 720 / (840 * 1e3), projectileMode: result?.blocked ? "fall" : projectileFor(bow.kind, !!result?.hit), obstacleHit: !!result?.bodyHit || !!result?.blocked, paintTarget: paintCampTarget(bow.kind, result?.bodyHit, result?.impact.y ?? bow.targetY, { open: flagOpen(bow, draw), ...introArt(bow, draw, result, age) }) });
  ctx.drawImage(picture, 40, 155, 720, 420);
  ctx.font = "38px KaigongDisplay";
  ctx.fillText(trial ? trial.score + " 分 · 三分钟试射" : CHAPTER_NAMES[Math.floor(s.mission / 5)] + " · 战报", 64, 650);
  ctx.font = "24px KaigongDisplay";
  ctx.fillText(profile.name, 64, 700);
  const words = trial ? trialReview(trial) : $2("record-review").textContent;
  const rows = words.match(/.{1,23}/gu) || [];
  rows.slice(0, 3).forEach((r, i) => ctx.fillText(r, 64, 752 + i * 36));
  ctx.fillStyle = "#b9c4cb";
  ctx.font = "18px sans-serif";
  ctx.fillText(trial ? "同题：" + trial.seed + " · 连中 " + trial.bestStreak + " 箭" : "从伙房借弓，到封帅校场。", 64, 900);
  ctx.fillText("赛博小熊猫 Loki · " + location.host, 64, 937);
  card.toBlob((blob) => {
    if (!blob) return;
    const href = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = href;
    a.download = "开弓-" + (trial ? trial.seed : "战报") + ".png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1e3);
    $2("share-status").textContent = "战报图片已生成。";
  });
};
var openCampStory = installStory({ profile, save: saveProgress, beforeOpen: cancel });
var updateCompanions = installCompanions({ openStory: openCampStory, profile, save: saveProgress, state: () => s, mission: () => MISSIONS[s.mission], competitive: () => !!trial || !!replay, openQuest: (id) => {
  const ids = { cook: ["cook", "cook2"], coach: ["coach", "coach2"], scout: ["guard", "guard2"], scribe: ["scribe"] }[id];
  questIndex = QUESTS.findIndex((q) => ids.includes(q.id) && questAvailable(profile, q) && !profile.quests?.[q.id]?.claimed);
  if (questIndex < 0) questIndex = QUESTS.findIndex((q) => q.id === ids.at(-1));
  updateQuest(true);
  $2("npc-invite").open = true;
} });
updateCompanions();
refreshObjective = installObjectives({ profile, save: saveProgress, beforeOpen: cancel });
refreshObjective();
if (query.get("story") === "warm-return") {
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
  openCampStory();
}
installCampMenu(cancel);
