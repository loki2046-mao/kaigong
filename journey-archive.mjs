// release/lantern-701/public/archive.mjs
import { openHistoricalDecree } from "./journey-ceremony.mjs";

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

// release/lantern-701/public/camp-economy.mjs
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
function questPay(p, id) {
  return credit(p, "quest-" + id, 60, "委托赏赐");
}
function buy(p, id) {
  const a = account(p), g = GOODS.find((g2) => g2.id === id);
  if (!g || a.items[id] || a.balance < g.price) return false;
  a.balance -= g.price;
  a.items[id] = 1;
  a.equipped[g.slot] = id;
  a.ledger.unshift({ label: "购入 · " + g.name, amount: -g.price, at: Date.now() });
  a.ledger = a.ledger.slice(0, 60);
  return true;
}
function upgradePrice(level) {
  return level === 1 ? 90 : level === 2 ? 150 : null;
}
function upgrade(p, id) {
  const a = account(p), g = GOODS.find((g2) => g2.id === id), cost = upgradePrice(a.items[id]);
  if (!g || cost === null || a.balance < cost) return false;
  a.balance -= cost;
  a.items[id]++;
  a.ledger.unshift({ label: "强化 · " + g.name + " " + a.items[id] + "阶", amount: -cost, at: Date.now() });
  a.ledger = a.ledger.slice(0, 60);
  return true;
}
function equip(p, id) {
  const a = account(p), g = GOODS.find((g2) => g2.id === id);
  if (!g || !a.items[id]) return false;
  if (a.equipped[g.slot] === id) delete a.equipped[g.slot];
  else a.equipped[g.slot] = id;
  return true;
}
function loadout(p, competitive = false) {
  if (competitive) return {};
  const a = account(p), out = {};
  for (const g of GOODS) if (a.equipped[g.slot] === g.id && a.items[g.id] >= 1) out[g.id] = Math.min(3, a.items[g.id]);
  return out;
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

// release/lantern-701/public/expedition-engine.mjs
var STYLES = { steady: { name: "稳射", note: "显示落点预判，蓄力更从容。" }, swift: { name: "连珠", note: "连中两箭后，下一箭推进两步；失手清空连势。" }, pierce: { name: "破机关", note: "穿透关闭的旗帘与营门，普通靶判定更窄。" } };
var COMPANIONS = { cook: { name: "老周", note: "粮车受损时，自动抢救一袋粮。" }, coach: { name: "沈砺", note: "第一次失手后，再给一次不推进危险的机会。" }, scout: { name: "阿雀", note: "过帘时自动延长开口，出箭更从容。" }, scribe: { name: "温简", note: "每个遭遇多一次行动余量。" } };
var CHARMS = { cord: { name: "随行护绳", note: "蓄力慢一点，更好细调。" }, bell: { name: "识风铃", note: "风偏减半，利于夜路。" }, token: { name: "护粮木符", note: "首次危险触发时，抵挡一次粮损。" } };
var ORDERS = { calm: { name: "屏息令", note: "后半程弱点判定更宽。" }, rush: { name: "疾行令", note: "后半程神射推进两步。" }, shelter: { name: "护粮令", note: "补回一袋粮，并延后一轮危险。" } };
var defaults = { route: "safe", style: "steady", companion: "cook", charm: "cord" };
function createExpedition(config = {}, id = "escort-" + Date.now()) {
  const c = { ...defaults, ...config };
  return { version: 1, id, route: c.route === "risk" ? "risk" : "safe", style: STYLES[c.style] ? c.style : "steady", companion: COMPANIONS[c.companion] ? c.companion : "cook", charm: CHARMS[c.charm] ? c.charm : "cord", stage: 0, counts: {}, shots: 0, hits: 0, perfect: 0, streak: 0, cargo: 3, elapsed: 0, pressure: 0, order: null, status: "play", used: {}, paths: [], selected: "latch", events: [] };
}
function restoreExpedition(raw) {
  if (!raw || raw.version !== 1 || !["play", "cleared", "order", "won", "lost"].includes(raw.status) || !Number.isInteger(raw.stage) || raw.stage < 0 || raw.stage > 3) return null;
  const s = createExpedition(raw, typeof raw.id === "string" ? raw.id : "restored");
  for (const key of ["shots", "hits", "perfect", "streak", "cargo", "elapsed", "pressure"]) if (!Number.isFinite(raw[key]) || raw[key] < 0 || raw[key] > 1e7) return null;
  if (raw.cargo > 3 || raw.status === "play" && raw.cargo === 0) return null;
  Object.assign(s, raw);
  s.style = STYLES[raw.style] ? raw.style : "steady";
  s.companion = COMPANIONS[raw.companion] ? raw.companion : "cook";
  s.charm = CHARMS[raw.charm] ? raw.charm : "cord";
  s.route = raw.route === "risk" ? "risk" : "safe";
  s.counts = Object.fromEntries(Object.entries(raw.counts || {}).filter(([k, v]) => ["latch", "disc", "flag", "cord", "gate", "jar"].includes(k) && Number.isInteger(v) && v >= 0 && v <= 10));
  s.order = ORDERS[raw.order] ? raw.order : null;
  s.used = Object.fromEntries(["cook", "coach", "token"].map((k) => [k, raw.used?.[k] === true]));
  s.paths = Array.isArray(raw.paths) ? raw.paths.filter((x) => typeof x === "string").slice(0, 4) : [];
  s.events = [];
  if (raw.reward) {
    if (!Number.isFinite(raw.reward.amount) || !Array.isArray(raw.reward.gifts)) return null;
    s.reward = { amount: Math.max(0, raw.reward.amount), gifts: raw.reward.gifts.filter((x) => x && ["relic-6-0", "relic-6-1", "relic-6-2", "relic-6-3"].includes(x.id) && typeof x.label === "string").slice(0, 4) };
  }
  if (s.status === "won" && s.stage !== 3 || s.status === "order" && s.stage !== 1) return null;
  return s;
}

// release/lantern-701/public/camp-profile.mjs
var PROFILE_KEY = "kg-profiles-v1";
function cleanName(value) {
  return [...String(value || "").trim()].slice(0, 16).join("") || "无名弓手";
}
function loadProfiles(storage) {
  let book2;
  try {
    book2 = JSON.parse(storage.getItem(PROFILE_KEY));
  } catch {
  }
  if (!book2 || !Array.isArray(book2.slots) || book2.slots.length !== 3) book2 = { active: 0, slots: [null, null, null] };
  if (!Number.isInteger(book2.active) || book2.active < 0 || book2.active > 2) book2.active = 0;
  for (let i = 0; i < 3; i++) if (book2.slots[i]) book2.slots[i] = { ...book2.slots[i], name: cleanName(book2.slots[i].name), records: book2.slots[i].records || {}, seen: Array.isArray(book2.slots[i].seen) ? book2.slots[i].seen : [] };
  if (!book2.slots[book2.active]) {
    let progress = null;
    try {
      progress = JSON.parse(storage.getItem("kg-camp-v1"));
    } catch {
    }
    book2.slots[book2.active] = { name: "无名弓手", character: "female", progress, records: {}, seen: [], created: Date.now() };
  }
  return book2;
}
function persistProfiles(storage, book2) {
  storage.setItem(PROFILE_KEY, JSON.stringify(book2));
}

// release/lantern-701/public/profile-backup.mjs
var RECOVERY_KEY = "kg-profiles-before-restore-v1";
var object = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
function parseBackup(text) {
  if (typeof text !== "string" || text.length > 5e6) throw Error("请选择 5 MB 以内的开弓存档文件。");
  let book2;
  try {
    book2 = JSON.parse(text);
  } catch {
    throw Error("文件不是有效的存档，请重新选择。");
  }
  if (!object(book2) || !Array.isArray(book2.slots) || book2.slots.length !== 3 || !Number.isInteger(book2.active) || book2.active < 0 || book2.active > 2) throw Error("这不是开弓的三个档案备份。");
  const forbidden = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
  function inspect(value, depth = 0) {
    if (depth > 40) throw Error("存档结构异常。");
    if (value && typeof value === "object") for (const [key, child] of Object.entries(value)) {
      if (forbidden.has(key)) throw Error("存档含有不支持的字段。");
      inspect(child, depth + 1);
    }
  }
  inspect(book2);
  for (const p of book2.slots) {
    if (p === null) continue;
    if (!object(p) || typeof p.name !== "string" || [...p.name].length > 64 || !["female", "male"].includes(p.character)) throw Error("档案姓名或人物格式不正确。");
    if (p.progress != null && (!object(p.progress) || !Number.isInteger(p.progress.mission) || p.progress.mission < 0 || p.progress.mission > 60)) throw Error("档案关卡记录不正确。");
    p.name = cleanName(p.name);
    for (const key of ["records", "loot", "quests", "honors", "bestChapters", "armory", "stories", "precisionRecords", "expedition"]) if (p[key] != null && !object(p[key])) throw Error("档案内容不完整：" + key);
    for (const [id, n] of Object.entries(p.loot || {})) if (!Number.isSafeInteger(n) || n < 0) throw Error("藏品数量不正确。");
    for (const key of ["records", "quests", "honors", "bestChapters", "precisionRecords"]) for (const row of Object.values(p[key] || {})) if (!object(row)) throw Error("战绩记录格式不正确。");
    if (p.armory) {
      for (const key of ["balance", "earned"]) if (p.armory[key] != null && (!Number.isFinite(p.armory[key]) || p.armory[key] < 0)) throw Error("军饷记录不正确。");
      for (const key of ["items", "equipped", "receipts"]) if (p.armory[key] != null && !object(p.armory[key])) throw Error("装备记录不正确。");
      if (p.armory.ledger != null && !Array.isArray(p.armory.ledger)) throw Error("军饷账簿格式不正确。");
    }
    const story = p.stories?.["warm-return"];
    if (story && (!object(story) || !["new", "first", "first-ready", "second", "reward", "complete"].includes(story.stage) || story.stage !== "new" && !["supper", "lantern"].includes(story.choice))) throw Error("营中故事记录不正确。");
    if (p.expedition?.run && !restoreExpedition(p.expedition.run)) throw Error("行军存档格式不正确。");
    if (p.runs != null && !Array.isArray(p.runs)) throw Error("历练记录格式不正确。");
  }
  if (!book2.slots.some(Boolean)) throw Error("备份中没有弓手档案。");
  return book2;
}
function restoreBackup(storage, book2) {
  const verified = parseBackup(JSON.stringify(book2)), previous = storage.getItem(PROFILE_KEY);
  if (previous !== null) storage.setItem(RECOVERY_KEY, previous);
  storage.setItem(PROFILE_KEY, JSON.stringify(verified));
  return verified;
}

// release/lantern-701/public/backup-ui.mjs
function installBackupUI() {
  const anchor = document.getElementById("backup"), message = document.getElementById("message");
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json,application/json";
  input.hidden = true;
  const open = document.createElement("button");
  open.textContent = "从备份恢复";
  open.type = "button";
  open.onclick = () => input.click();
  const undo = document.createElement("button");
  undo.textContent = "恢复导入前的档案";
  undo.type = "button";
  undo.hidden = !localStorage.getItem(RECOVERY_KEY);
  const group = document.createElement("section");
  group.id = "backup-controls";
  anchor.before(group);
  const intro = document.createElement("p");
  intro.textContent = "三个档案，一份备份。换设备前下载；恢复时可预览姓名与关卡。";
  group.append(intro, anchor, open, undo, input);
  const dialog = document.createElement("dialog");
  dialog.className = "backup-dialog";
  dialog.setAttribute("aria-label", "恢复档案预览");
  document.body.append(dialog);
  function preview(book2) {
    dialog.replaceChildren();
    const heading = document.createElement("h2");
    heading.textContent = "恢复这份军籍";
    const desc = document.createElement("p");
    desc.textContent = "将替换当前三个档案。现有进度会先留一份恢复副本。";
    dialog.append(heading, desc);
    for (const [i, p] of book2.slots.entries()) {
      const row = document.createElement("p");
      row.textContent = `${i + 1} · ${p ? p.name + " · " + (p.progress?.complete ? "已通关" : "第 " + ((p.progress?.mission || 0) + 1) + " 关") : "空档案"}`;
      dialog.append(row);
    }
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    const actions = document.createElement("div");
    actions.className = "backup-actions";
    const cancel = document.createElement("button");
    cancel.textContent = "保留当前档案";
    cancel.onclick = () => dialog.close();
    const apply = document.createElement("button");
    apply.textContent = "确认恢复";
    apply.onclick = () => {
      try {
        restoreBackup(localStorage, book2);
        location.reload();
      } catch {
        status.textContent = "恢复未完成，当前档案未被替换。请先下载备份并检查浏览器存储空间。";
      }
    };
    actions.append(cancel, apply);
    dialog.append(status, actions);
    dialog.showModal();
  }
  input.onchange = async () => {
    const file = input.files?.[0];
    if (!file) return;
    try {
      if (file.size > 5e6) throw Error("请选择 5 MB 以内的存档文件。");
      preview(parseBackup(await file.text()));
    } catch (e) {
      message.textContent = e.message;
    } finally {
      input.value = "";
    }
  };
  undo.onclick = () => {
    try {
      preview(parseBackup(localStorage.getItem(RECOVERY_KEY)));
    } catch {
      message.textContent = "恢复副本不可读取；现有档案仍然保留。";
    }
  };
}

// release/lantern-701/public/archive-pages.mjs
function installArchivePages() {
  document.body.classList.add("archive-paged");
  const main = document.querySelector("main"), nav = document.createElement("nav");
  nav.className = "archive-subnav";
  nav.setAttribute("aria-label", "当前分类页面");
  const choose = document.createElement("select");
  choose.setAttribute("aria-label", "选择分册");
  nav.append(choose);
  document.getElementById("archive-tabs").after(nav);
  const controls = document.createElement("nav");
  controls.className = "archive-pagination";
  controls.setAttribute("aria-label", "翻页");
  const prev = document.createElement("button"), label = document.createElement("span"), next = document.createElement("button");
  prev.textContent = "← 上一页";
  next.textContent = "下一页 →";
  label.setAttribute("aria-live", "polite");
  controls.append(prev, label, next);
  main.append(controls);
  let tab = location.hash.slice(1) || "person", book2 = 0, page = 0, screens = [];
  const q = (s) => document.querySelector(s), small = () => innerWidth < 700 || innerHeight < 460, sections = () => [...main.querySelectorAll(":scope > [data-page]")];
  const screen = (label2, section, keep, list = null, size = 1, items = null) => ({ label: label2, section, keep, list, size, items });
  function inventory() {
    const person = sections().filter((e) => e.dataset.page === "person"), journey = sections().filter((e) => e.dataset.page === "journey"), loot = q("[data-page=loot]"), titles = q("#titles"), groups2 = titles.querySelectorAll(".gear-list"), armory = q("#armory");
    return {
      person: [screen("三个存档", person[0], null, person[0], small() ? 1 : 3), screen("姓名与人物", person[1], [q("#profile-title"), q("#name-form"), q("#message"), person[1].querySelector("a")]), screen("射术熟练度", person[2], [person[2].firstElementChild, q("#growth-panel")]), screen("衣柜", person[2], [titles], groups2[0], small() ? 1 : 3), screen("随身箭具", person[2], [titles], groups2[1], 1, [...groups2[1].children].filter((e) => e.tagName === "BUTTON")), screen("称号", person[2], [titles], titles, small() ? 4 : 8, [...titles.children].filter((e) => e.tagName === "BUTTON")), screen("存档备份", person[1], [q("#profile-title"), q("#backup-controls")])],
      journey: [screen("章节挑战", journey[0], [journey[0].firstElementChild, q("#stars")], q("#stars"), small() ? 1 : 2), screen("目标图鉴", journey[1], [journey[1].firstElementChild, q("#collection")], q("#collection"), small() ? 1 : 2)],
      quests: [screen("营中委托", q("[data-page=quests]"), null, q("#quests"), small() ? 1 : 2)],
      loot: [screen("百宝藏阁", loot, [loot.firstElementChild, q("#loot-count"), q("#loot-filter").parentElement, q(".inventory")], q("#loot-gallery"), small() ? innerHeight < 700 ? 2 : 4 : 8), screen("套组进度", loot, [q(".collection-goals")], q("#set-gallery"), small() ? 1 : 2)],
      armory: [screen("当前配装", armory, [armory.querySelector("h2"), armory.querySelector("p"), q(".loadout-overview"), q(".armory-goal")]), screen("搭配方案", armory, [q(".loadout-presets")], q(".loadout-presets"), 1, [...q(".loadout-presets").querySelectorAll("article")]), screen("军需装备", armory, [armory.querySelector("h2"), armory.querySelector("p"), q(".armory-grid")], q(".armory-grid"), small() ? 1 : 2), screen("军饷规则", armory, [armory.querySelector("h2"), q(".armory-note")]), screen("收支账簿", armory, [armory.querySelector("details")], armory.querySelector("details"), small() ? 5 : 8, [...armory.querySelector("details").children].filter((e) => e.tagName === "P"))],
      journal: [screen("历练手记", q("[data-page=journal]"), [q("[data-page=journal]").firstElementChild, q("#records")], q("#records"), 1), screen("营中传闻", q("[data-page=journal]"), [q("#secret-gallery").parentElement], q("#secret-gallery"), small() ? 1 : 2)]
    };
  }
  function paint() {
    document.querySelectorAll(".page-suppressed").forEach((e) => e.classList.remove("page-suppressed"));
    screens = inventory()[tab] || inventory().person;
    book2 = Math.min(book2, screens.length - 1);
    choose.replaceChildren(...screens.map((s2, i) => {
      const o = document.createElement("option");
      o.value = i;
      o.textContent = s2.label;
      return o;
    }));
    choose.value = book2;
    const s = screens[book2];
    s.section.dataset.sheet = s.label;
    sections().forEach((e) => e.hidden = e !== s.section);
    if (s.keep) [...s.section.children].forEach((e) => e.classList.toggle("page-suppressed", !s.keep.includes(e)));
    if (tab === "person" && book2 >= 3 && book2 <= 5) {
      const t = q("#titles");
      [...t.children].forEach((e) => e.classList.toggle("page-suppressed", book2 === 5 ? e.tagName !== "BUTTON" : e !== s.list));
      if (book2 === 3) s.items = [...s.list.children].filter((e) => e.tagName === "BUTTON");
      if (book2 === 4) {
        [...s.list.children].forEach((e) => e.classList.add("page-suppressed"));
      }
    }
    const items = s.items || [...s.list?.children || []];
    const pages = Math.max(1, Math.ceil(items.length / s.size));
    page = Math.min(page, pages - 1);
    items.forEach((e, i) => {
      const visible = i >= page * s.size && i < (page + 1) * s.size;
      e.classList.toggle("page-suppressed", !visible);
      if (visible && e.tagName === "DETAILS") e.open = true;
      if (tab === "person" && book2 === 4 && visible && e.nextElementSibling?.tagName === "SMALL") e.nextElementSibling.classList.remove("page-suppressed");
    });
    if (s.list?.parentElement?.tagName === "DETAILS") s.list.parentElement.open = true;
    if (s.list?.tagName === "DETAILS") s.list.open = true;
    label.textContent = page + 1 + " / " + pages;
    prev.disabled = page === 0;
    next.disabled = page === pages - 1;
    document.querySelectorAll("[data-tab]").forEach((e) => e.setAttribute("aria-pressed", String(e.dataset.tab === tab)));
  }
  choose.onchange = () => {
    book2 = +choose.value;
    page = 0;
    paint();
  };
  prev.onclick = () => {
    page--;
    paint();
  };
  next.onclick = () => {
    page++;
    paint();
  };
  const go = (value) => {
    if (value !== tab) {
      tab = value;
      book2 = 0;
      page = 0;
    }
    paint();
  };
  window.addEventListener("resize", paint);
  let pending = false;
  const observer = new MutationObserver(() => {
    if (pending) return;
    pending = true;
    queueMicrotask(() => {
      pending = false;
      paint();
    });
  });
  for (const id of ["slots", "titles", "quests", "stars", "loot-gallery", "records", "armory"]) observer.observe(q("#" + id), { childList: true, subtree: true });
  paint();
  return go;
}

// release/lantern-701/public/archive.mjs
import { saveDecree } from "./journey-ceremony.mjs";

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

// release/lantern-701/public/camp-experience.mjs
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
function lootHint(item) {
  const sources = { "relic-0-1": "完成第一回 · 伙房借弓", "relic-2-0": "完成第二回 · 营门当值", "relic-1-6": "完成第三回 · 追风练场", "relic-3-0": "完成第四回 · 马上试锋", "relic-5-1": "完成第五回 · 飞鸿初试", "relic-3-7": "完成第六回 · 边营远射", "relic-2-6": "完成第七回 · 风口守望", "relic-1-5": "完成第八回 · 穿杨试炼", "relic-4-3": "完成第九回 · 踏雪骑射", "relic-5-7": "完成第十回 · 封帅大比" };
  return sources[item.id] || "关卡或委托谢礼；也可用 3 件重复藏品换取。";
}
function duplicateCount(p) {
  return Object.values(p.loot || {}).reduce((n, v) => n + Math.max(0, v - 1), 0);
}
function exchangeLoot(p, id, items) {
  if (!items.some((i) => i.id === id) || p.loot?.[id] || duplicateCount(p) < 3) return false;
  let left = 3;
  for (const key of Object.keys(p.loot).sort()) {
    const take = Math.min(left, Math.max(0, p.loot[key] - 1));
    p.loot[key] -= take;
    left -= take;
    if (!left) break;
  }
  p.loot[id] = 1;
  return true;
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

// release/lantern-701/public/camp-loot.mjs
var groups = [["伙房旧物", "封签酒坛,竹饭牌,木汤匙,小盐罐,红绳葫芦,灶火石,麦穗结,小蒸笼"], ["校场拾遗", "旧箭镞,断羽箭,护弓绳,鹿皮指套,磨弦蜡,靶心木片,铜护指,试弓竹尺"], ["营门信物", "哨长铜铃,旧门牌,灯穗结,巡夜木筹,半枚铜钱,旗角布片,传令竹筒,绳轮铁环"], ["马背行囊", "小马蹄铁,鬃毛绳结,皮革水囊,马鞍铜扣,草料香包,磨旧缰绳,银色铃铛,行军地图"], ["山野纪念", "秋叶书签,河滩白石,松果,雪纹石,山雀羽毛,月牙木雕,野花压片,风干松脂"], ["将军藏匣", "飞鸿绣片,银甲小扣,教头手札,封帅印拓,旧弓铭牌,胜场红绸,同袍木像,归营信笺"]];
var TRINKETS = groups.flatMap(([group, names], g) => names.split(",").map((name, i) => ({ id: `relic-${g}-${i}`, name, group, rarity: i === 7 ? "珍藏" : i >= 5 ? "稀有" : "常见", story: `${group}里留下的${name}。${["伙头兵说，吃饱才有力气把弓拉稳。", "教头没有丢掉它：每一道磨痕，都是练过的证据。", "哨长把它交给你，算是一起守过营门的记号。", "马倌笑着说，跑远了也别忘了回来。", "行军路上偶然拾得，收起来就成了一段记忆。", "没有金银贵重，却有人认真为你留下。"][g]}` })));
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

// release/lantern-701/public/camp-rewards.mjs
var QUESTS = [{ id: "cook", npc: "伙头兵老周", title: "新酒待客", story: "帮我击碎三只旧空坛，新酒就有地方放了。", kind: "jar", goal: 3, reward: "伙房贵客" }, { id: "guard", npc: "斥候阿雀", title: "灯火归营", story: "替晚归的弟兄卸下两盏旧灯。主线射中朱灯，经典校场射绳结。", kind: "rope", goal: 2, reward: "灯火守望" }, { id: "coach", npc: "教头沈砺", title: "马上见真章", story: "在马背上命中五箭，让大家看看你的稳劲。", kind: "mounted", goal: 5, reward: "马上神射" }];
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
var gifts = { cook: "relic-1-2", guard: "relic-3-7", coach: "relic-3-0", cook2: "relic-0-1", guard2: "relic-2-2", coach2: "relic-5-2" };
QUESTS.forEach((q) => q.gift = gifts[q.id]);
QUESTS.push({ id: "scribe", npc: "书吏温简", title: "记下三次神射", story: "让我把三次正中靶心写进军中手记。", kind: "perfect", goal: 3, reward: "笔下有名", gift: "relic-5-2" });

// release/lantern-701/public/camp-growth.mjs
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
function sets(p) {
  return SET_TITLES.map((title, g) => {
    const items = TRINKETS.filter((i) => i.id.startsWith(`relic-${g}-`));
    return { id: g, name: items[0].group, title, count: items.filter((i) => p.loot?.[i.id] > 0).length, items };
  });
}
function growthTitles(p) {
  return [growth(p).name, ...sets(p).filter((s) => s.count === 8).map((s) => s.title), ...SECRETS.filter((s) => p.secrets?.[s.id]).map((s) => s.name)];
}

// release/lantern-701/public/camp-honors.mjs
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
  const [rank, grade] = HONORS[c];
  return { rank, grade, title: `授${playerName(p)}${rank}制`, body: `门下：
${playerName(p)}，${MERITS[c]}
可授${rank}。勉修武备，毋怠厥职。
主者施行。` };
}

// release/lantern-701/public/loadout-summary.mjs
var PRESETS = [{ id: "steady", name: "稳射", note: "放慢蓄力，留出调整时间。", items: ["steady", "broad", "guard"], arrow: "heavy" }, { id: "swift", name: "追风", note: "更快出箭，也更考验松手时机。", items: ["swift", "wind"], arrow: "light" }, { id: "rider", name: "骑射", note: "收住马步起伏，稳住手腕。", items: ["steady", "wind", "guard", "saddle"], arrow: "heavy" }];
function equipPreset(p, id) {
  const preset = PRESETS.find((x) => x.id === id);
  if (!preset) return false;
  const a = account(p);
  a.equipped = {};
  for (const item of preset.items) {
    const g = GOODS.find((g2) => g2.id === item);
    if (a.items[item]) a.equipped[g.slot] = item;
  }
  p.arrow = unlockArrows(p).includes(preset.arrow) ? preset.arrow : "standard";
  return true;
}
function fittingState(p) {
  return { loadout: loadout(p), tool: activeEquipment(p), arrow: unlockArrows(p).includes(p.arrow) ? p.arrow : "standard" };
}
function applyFitting(b, state) {
  const arrow = state.arrow || "standard";
  b.windScale = arrow === "light" ? 1.45 : arrow === "heavy" ? 0.55 : 1;
  b.gain *= arrow === "light" ? 1.2 : arrow === "heavy" ? 0.85 : 1;
  return applyLoadout(applyEquipment(b, state), state);
}
function loadoutSummary(p) {
  const b = applyFitting({ gain: 100, radius: 100, rideAmplitude: 100, mounted: true }, fittingState(p));
  const signed = (n) => (n > 0 ? "+" : "") + Math.round(n) + "%";
  return [`蓄力速度 ${signed(b.gain - 100)}`, `命中范围 ${signed(b.radius - 100)}`, `受风偏移 ${signed(b.windScale * 100 - 100)}`, `骑射起伏 ${signed(b.rideAmplitude - 100)}`];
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
var RECIPES2 = ["soft", "soft", "soft", "stubborn", "volley", "soft", "stubborn", "wind", "shaky", "volley", "soft", "soft", "willow", "willow", "volley", "moving", "moving", "moving", "wind", "volley", "mounted", "mounted", "mounted", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"].concat(["wind", "moving", "wind", "moving", "volley", "willow", "shaky", "willow", "moving", "volley", "mounted", "mounted", "wind", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"]);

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
var TARGETS = { flagcord: { name: "旗帘绳结", hint: "先断帘绳，再射无遮拦的靶心。", radius: 18, y: 390 }, latch: { name: "门闩绳结", hint: "射断绳结，拉起营门。", radius: 19, y: 410 }, gate: { name: "门后圆靶", hint: "营门已升起，取门后的靶心。", radius: 29, y: 442 }, flag: { name: "开合旗靶", hint: "旗帘会遮挡箭；看“到箭时”提示，再决定何时松手。", radius: 32, y: 442 }, disc: { name: "草靶", hint: "射中圆靶，先练稳松手。", radius: 34, y: 442 }, jar: { name: "空酒坛", hint: "射中坛身，把旧坛打碎。", radius: 32, y: 460 }, rope: { name: "吊灯绳结", hint: "主线射朱灯、断索或传火均可。经典校场瞄准灯上方的绳结。", radius: 16, y: 410 }, shield: { name: "训练木盾", hint: "第一箭破盾，第二箭取露出的靶心。", radius: 38, y: 442 } };
function createCamp() {
  return { mission: 0, phase: 0, shots: 0, misses: 0, hits: 0, complete: false, awaitingNext: false };
}

// release/lantern-701/public/camp-objectives.mjs
function nextPurchase(p) {
  const a = account(p), g = GOODS.find((g2) => !a.items[g2.id]);
  return g ? { ...g, missing: Math.max(0, g.price - a.balance) } : null;
}

// release/lantern-701/public/armory-ui.mjs
function renderArmory(p, save2) {
  migratePay(p);
  save2();
  const host = document.getElementById("armory");
  host.replaceChildren();
  const a = account(p), el2 = (tag, text) => {
    const e = document.createElement(tag);
    e.textContent = text;
    return e;
  };
  host.append(el2("h2", "军需处"), el2("p", `军饷 ${a.balance} 文 · 累计所得 ${a.earned} 文`));
  const tip = el2("p", "首次通关40文，重练5文；首次通章另赏80文，首次三星另赏60文。每份委托赏60文。装备仅主线生效，重挑战与同题试射统一器材。");
  tip.className = "armory-note";
  host.append(tip);
  const overview = el2("section", "");
  overview.className = "loadout-overview";
  overview.append(el2("h3", "当前配装"), el2("p", loadoutSummary(p).join(" · ")), el2("small", "负值代表放慢或减轻；仅主线与配装试射生效。"));
  const tryLink = el2("a", "试射当前配装 →");
  tryLink.href = "field.html?mode=fitting";
  overview.append(tryLink);
  host.append(overview);
  const presets = el2("section", "");
  presets.className = "loadout-presets";
  presets.append(el2("h3", "搭配方案"));
  for (const preset of PRESETS) {
    const row = el2("article", "");
    row.append(el2("strong", preset.name), el2("p", preset.note));
    const apply = el2("button", "使用已拥有的器材");
    apply.onclick = () => {
      equipPreset(p, preset.id);
      save2();
      renderArmory(p, save2);
    };
    row.append(apply);
    presets.append(row);
  }
  host.append(presets);
  const wish = nextPurchase(p);
  const goal = el2("p", wish ? `下一件可添置：${wish.name} · ${wish.missing ? "还差 " + wish.missing + " 文" : "军饷已足够"}。` : "六件器材已齐备，可以强化或尝试不同搭配。");
  goal.className = "armory-goal";
  host.append(goal);
  const grid = el2("div", "");
  grid.className = "armory-grid";
  for (const g of GOODS) {
    const card = el2("article", "");
    card.className = "armory-item";
    const level = a.items[g.id] || 0;
    card.append(el2("small", SLOT_NAMES[g.slot]), el2("h3", g.name), el2("p", g.note), el2("strong", level ? `${level}阶${a.equipped[g.slot] === g.id ? " · 已装备" : ""}` : g.price + "文"));
    const action = (text, enabled, fn) => {
      const b = el2("button", text);
      b.disabled = !enabled;
      b.onclick = () => {
        if (fn()) {
          save2();
          renderArmory(p, save2);
        }
      };
      card.append(b);
    };
    if (!level) action("购入并装备", a.balance >= g.price, () => buy(p, g.id));
    else {
      action(a.equipped[g.slot] === g.id ? "卸下" : "装备", true, () => equip(p, g.id));
      if (level < 3) action("强化 · " + upgradePrice(level) + "文", a.balance >= upgradePrice(level), () => upgrade(p, g.id));
    }
    grid.append(card);
  }
  host.append(grid);
  const ledger = el2("details", "");
  ledger.append(el2("summary", "军饷收支"));
  for (const r of a.ledger) ledger.append(el2("p", `${r.label}　${r.amount > 0 ? "+" : ""}${r.amount}文`));
  host.append(ledger);
}

// release/lantern-701/public/camp-wardrobe.mjs?v=stage62
var OUTFITS = [{ id: "recruit", name: "初入军营", tier: 0, at: 0 }, { id: "ranger", name: "游骑轻甲", tier: 3, at: 10 }, { id: "general", name: "赤甲将军", tier: 1, at: 15 }, { id: "silver", name: "银甲飞鸿", tier: 2, at: 20 }, { id: "winter", name: "雪境行军", tier: 4, at: 30 }];
function wardrobeProgress(p) {
  return Math.max(p.progress?.complete ? 50 : p.progress?.mission || 0, ...(p.runs || []).map((r) => r.progress?.complete ? 50 : r.progress?.mission || 0));
}
function unlockedOutfits(p) {
  return OUTFITS.filter((o) => wardrobeProgress(p) >= o.at);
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

// release/lantern-701/public/archive.mjs
var $ = (id) => document.getElementById(id);
var book = loadProfiles(localStorage);
function save() {
  try {
    persistProfiles(localStorage, book);
    return true;
  } catch {
    $("message").textContent = "浏览器未能保存，请先下载备份。";
    return false;
  }
}
function el(tag, text, cls) {
  const e = document.createElement(tag);
  e.textContent = text;
  if (cls) e.className = cls;
  return e;
}
function render() {
  const p = book.slots[book.active];
  migrateQuestTools(p);
  restoreHonors(p);
  save();
  $("slots").replaceChildren();
  book.slots.forEach((slot, i) => {
    const c = el("article", "", `slot ${i === book.active ? "active" : ""}`);
    c.append(el("h2", `档案 ${i + 1} · ${slot ? slot.name : "尚未启程"}`));
    c.append(el("p", slot ? slot.progress?.complete ? "已完成六十关" : `第 ${(slot.progress?.mission || 0) + 1} / 60 关` : "开启另一位弓手的故事"));
    const b = el("button", i === book.active ? "正在使用" : slot ? "切换此档案" : "建立新档案");
    b.disabled = i === book.active;
    b.onclick = () => {
      if (!book.slots[i]) book.slots[i] = { name: "无名弓手", character: "female", progress: createCamp(), records: {}, seen: [], created: Date.now() };
      book.active = i;
      if (save()) render();
    };
    c.append(b);
    $("slots").append(c);
  });
  $("profile-title").textContent = p.name + " · 人物档案";
  $("name").value = p.name === "无名弓手" ? "" : p.name;
  $("character").value = p.character || "female";
  const complete = Object.values(p.records).filter((r) => r.finished);
  const progress = p.progress || createCamp();
  $("milestones").textContent = `已留存 ${complete.length} 关成绩 · 命中 ${progress.hits || 0} 箭 · ${progress.complete ? "封帅归来" : CHAPTER_NAMES[Math.floor((progress.mission || 0) / 5)]}`;
  $("collection").replaceChildren();
  const seen = new Set(p.seen);
  for (let m = 0; m < (progress.mission || 0); m++) MISSIONS[m]?.targets.forEach((k) => seen.add(k));
  for (const [kind, spec] of Object.entries(TARGETS)) {
    const unlocked = seen.has(kind), c = el("article", "", `entry ${unlocked ? "" : "locked"}`);
    if (unlocked) {
      const art = el("div", "", `specimen ${kind}`);
      if (PROP_RECTS[kind]) atlasIcon(art, "art/camp-props-v1.webp", PROP_RECTS[kind], spec.name);
      else if (["gate", "latch", "flag", "flagcord"].includes(kind)) atlasIcon(art, "art/mechanisms-v1.webp", [0, 0, 645, 1005], spec.name);
      art.setAttribute("role", "img");
      art.setAttribute("aria-label", spec.name);
      c.append(art);
    }
    c.append(el("h3", unlocked ? spec.name : "未解锁"), el("p", unlocked ? spec.hint : "继续历练，发现新的目标。"));
    $("collection").append(c);
  }
  for (const [level, name] of [[0, "初入军营"], [15, "披甲骑射"], [20, "银甲飞鸿"], [50, "封帅归来"]]) {
    const unlocked = level === 50 ? progress.complete : (progress.mission || 0) >= level, c = el("article", "", `entry ${unlocked ? "" : "locked"}`);
    c.append(el("h3", unlocked ? name : "未解锁身份"), el("p", unlocked ? "已收入人物图鉴" : `完成第 ${level} 关后解锁`));
    $("collection").append(c);
  }
  $("stars").replaceChildren();
  CHAPTER_NAMES.forEach((name, i) => {
    const stars = chapterStars(p, i);
    const tile = el("article", "", "chapter-tile");
    tile.append(el("small", `第 ${String(i + 1).padStart(2, "0")} 回`), el("h3", name), el("div", `${"★".repeat(stars)}${"☆".repeat(3 - stars)}`, "star-score"), el("p", stars ? "已留下星级战绩" : "五关历练 · 等你点亮"));
    const best = p.bestChapters?.[i] || chapterScore(p.records, i);
    tile.append(el("p", STAR_GOALS[i].join(" · ")));
    if (best) tile.append(el("p", `最佳 ${best.stars} 星 · ${best.accuracy}% · 神射 ${best.perfect}`));
    if (chapterUnlocked(p, i)) {
      const play = el("a", p.replay?.chapter === i ? "继续重挑战 →" : "重挑战本回 →", "primary");
      play.href = `camp.html?chapter=${i}`;
      tile.append(play);
    } else tile.append(el("small", "主线完成本回后开放"));
    $("stars").append(tile);
  });
  $("titles").replaceChildren();
  {
    const wardrobe = el("div", "", "gear-list");
    wardrobe.append(el("h3", "衣柜 · 已解锁造型"));
    for (const o of [{ id: null, name: "随关卡自动换装" }, ...unlockedOutfits(p)]) {
      const btn = el("button", o.name + ((p.outfit || null) === o.id ? " · 已选用" : ""));
      btn.title = o.id ? "第 " + (Math.floor(o.at / 5) + 1) + " 回起可穿；重访更早章节时使用该阶段衣装。" : "造型随当前关卡阶段变化。";
      btn.onclick = () => {
        p.outfit = o.id;
        if (save()) render();
      };
      if (o.id) {
        const preview = el("span", "", "wardrobe-preview");
        const files = { recruit: "recruit", general: "general", silver: "silver", ranger: "ranger", winter: "winter" };
        const file = p.character === "male" ? files[o.id] + "-male-v5.webp" : o.id === "general" ? "general-female-v2.webp" : o.id === "recruit" || o.id === "silver" ? files[o.id] + "-female-v1.webp" : files[o.id] + "-female-v5.webp";
        atlasIcon(preview, "art/" + file, p.character === "male" ? [8, 0, 496, 470] : [0, 0, 512, 490], o.name);
        btn.prepend(preview);
      }
      wardrobe.append(btn);
    }
    $("titles").append(wardrobe);
  }
  const gear = el("div", "", "gear-list");
  gear.append(el("h3", "随身箭具"));
  for (const key of unlockArrows(p)) {
    const b = el("button", (p.arrow || "standard") === key ? ARROWS[key].name + " · 已装备" : ARROWS[key].name);
    b.title = ARROWS[key].note;
    b.disabled = (p.arrow || "standard") === key;
    b.onclick = () => {
      p.arrow = key;
      if (save()) render();
    };
    gear.append(b, el("small", ARROWS[key].note));
  }
  $("titles").append(gear);
  for (const title of /* @__PURE__ */ new Set([...titlesFor(p), ...growthTitles(p), ...Object.values(p.honors || {}).map((h) => h.rank)])) {
    const b = el("button", p.equipped === title ? title + " · 已装备" : "装备 · " + title);
    b.disabled = p.equipped === title;
    b.onclick = () => {
      p.equipped = title;
      if (save()) render();
    };
    $("titles").append(b);
  }
  $("quests").replaceChildren();
  for (const q of QUESTS) {
    const available = questAvailable(p, q), state = p.quests?.[q.id], c = el("article", "", "record");
    c.append(el("h3", q.npc + " · " + q.title), el("p", q.story), el("p", `奖励军饷60文 · 称号：${q.reward} · ${state?.count || 0}/${q.goal}`));
    const b = el("button", !available ? "完成前置委托后解锁" : state?.claimed ? "已领取" : !state ? "接下委托" : state.count >= q.goal ? "领取称号" : "进行中");
    b.disabled = !available || !!state && (state.claimed || state.count < q.goal);
    b.onclick = () => {
      if (!available) return;
      p.quests ?? (p.quests = {});
      if (!state) p.quests[q.id] = { count: 0, claimed: false };
      else if (state.count >= q.goal) {
        state.claimed = true;
        questPay(p, q.id);
        p.loot ?? (p.loot = {});
        if (q.gift) p.loot[q.gift] = (p.loot[q.gift] || 0) + 1;
        const item = q.gift ? TRINKETS.find((i) => i.id === q.gift) : grantLoot(p, "quest-" + q.id);
        if (item) $("message").textContent = `军饷 +60文，获得「${item.name}」，已收入百宝图鉴。`;
      }
      if (save()) render();
    };
    c.append(b);
    $("quests").append(c);
  }
  renderLoot(p);
  renderArmory(p, save);
  $("records").replaceChildren();
  for (const c of Object.keys(p.honors || {}).map(Number).sort((a, b) => b - a)) {
    const d = decree(p, c), entry = el("details", "", "record");
    entry.append(el("summary", "第 " + (c + 1) + " 回 · " + d.rank), el("p", d.grade + " · 游戏拟制"), el("p", "授阶制书已留卷，姓名、正文与朱印均可重阅。"));
    const download = el("button", "保存圣旨");
    download.onclick = async () => {
      download.disabled = true;
      try {
        await saveDecree(p, c);
        download.textContent = "再次保存图片";
      } catch (error) {
        download.textContent = error.message;
      } finally {
        download.disabled = false;
      }
    };
    const view = el("button", "展开圣旨");
    view.onclick = () => openHistoricalDecree(p, c);
    entry.append(view, download);
    $("records").append(entry);
  }
  for (const m of Object.values(p.memories || {}).reverse()) {
    const c = el("article", "", "record");
    c.append(el("h3", m.npc + "的叮嘱"), el("blockquote", m.text));
    $("records").append(c);
  }
  for (const [key, r] of [...Object.entries(p.records), ...(p.runs || []).flatMap((run) => Object.entries(run.records || {}))].filter(([, r2]) => r2.finished).reverse()) {
    const c = el("article", "", "record");
    c.append(el("h3", `第 ${+key + 1} 关 · ${r.title}`), el("p", `${r.shots} 箭 · 命中 ${r.hits} · 神射 ${r.perfect}`), el("blockquote", r.review), el("p", r.story));
    $("records").append(c);
  }
  if (!complete.length) $("records").append(el("p", "下一关完成后，第一份批语就会收进这里。"));
}
$("name-form").onsubmit = (e) => {
  e.preventDefault();
  const p = book.slots[book.active];
  p.name = cleanName($("name").value);
  p.character = $("character").value;
  if (save()) {
    $("message").textContent = "姓名和人物已保存。";
    render();
  }
};
$("backup").onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(book, null, 2)], { type: "application/json" })), a = document.createElement("a");
  a.href = url;
  a.download = "开弓-三个档案备份.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
};
save();
render();
function renderLoot(p) {
  renderGrowth(p);
  const count = TRINKETS.filter((i) => p.loot?.[i.id]).length;
  $("loot-count").textContent = `已收藏 ${count} / ${TRINKETS.length} 件 · 可兑换重复物 ${duplicateCount(p)} 件 · ${p.keepsake ? "佩物：" + (TRINKETS.find((i) => i.id === p.keepsake)?.name || "未选择") : "可以挑一件已获得的小物，作为随身佩物。"}`;
  $("loot-gallery").replaceChildren();
  for (const item of TRINKETS) {
    const n = p.loot?.[item.id] || 0, filter = $("loot-filter").value;
    if (filter === "owned" && !n || filter === "missing" && n) continue;
    const c = el("button", "", `relic ${n ? "" : "locked"}`);
    c.dataset.item = item.id;
    c.setAttribute("aria-label", n ? item.name + "，数量 " + n : "未发现的小物");
    const icon = el("div", "", n ? "relic-icon" : "relic-mystery");
    if (n) {
      const i = TRINKETS.indexOf(item);
      atlasIcon(icon, item.art || "art/relics-v1.webp", item.rect || RELIC_RECTS[i], item.name);
    } else icon.textContent = "？";
    c.append(icon, el("span", n ? item.name : "未发现"), el("small", n ? item.rarity + " · ×" + n : item.group));
    c.onclick = () => {
      document.querySelectorAll("#loot-gallery .relic").forEach((e) => e.classList.remove("selected"));
      c.classList.add("selected");
      const detail = $("loot-detail");
      detail.replaceChildren();
      const big = el("div", "", n ? "relic-icon" : "relic-mystery");
      if (n) atlasIcon(big, item.art || "art/relics-v1.webp", item.rect || RELIC_RECTS[TRINKETS.indexOf(item)], item.name);
      else big.textContent = "？";
      detail.append(big, el("small", item.group), el("h3", n ? item.name : "尚未发现"), el("p", n ? item.story : lootHint(item)));
      if (!n) {
        const swap = el("button", "用 3 件重复藏品换取");
        swap.disabled = duplicateCount(p) < 3;
        swap.onclick = () => {
          if (exchangeLoot(p, item.id, TRINKETS) && save()) {
            renderLoot(p);
            const acquired = el("div", "", "relic-icon");
            atlasIcon(acquired, item.art || "art/relics-v1.webp", item.rect || RELIC_RECTS[TRINKETS.indexOf(item)], item.name);
            detail.replaceChildren(acquired, el("h3", "已换得 · " + item.name), el("p", item.story));
          }
        };
        detail.append(swap);
      }
      if (n && EQUIPMENT[item.id]) {
        detail.append(el("p", EQUIPMENT[item.id].note));
        const equip2 = el("button", p.tool === item.id ? "卸下工具" : "装备工具");
        equip2.onclick = () => {
          p.tool = p.tool === item.id ? null : item.id;
          if (save()) {
            equip2.textContent = p.tool === item.id ? "卸下工具" : "装备工具";
            $("message").textContent = p.tool ? "工具已装备，主线下一箭准备时生效。" : "工具已卸下。";
          }
        };
        detail.append(equip2);
      }
      if (n) {
        detail.append(el("p", `${item.rarity} · 收藏 ${n} 件`));
        const wear = el("button", p.keepsake === item.id ? "已在营地展示" : "陈设到营地");
        wear.disabled = p.keepsake === item.id;
        wear.onclick = () => {
          p.keepsake = item.id;
          if (save()) {
            render();
            const updated = el("div", "", "relic-icon");
            atlasIcon(updated, item.art || "art/relics-v1.webp", item.rect || RELIC_RECTS[TRINKETS.indexOf(item)], item.name);
            $("loot-detail").replaceChildren(updated, el("h3", "已佩戴 · " + item.name), el("p", item.story));
          }
        };
        detail.append(wear);
      }
      if (true) {
        $("loot-dialog-body").append(detail);
        $("loot-dialog").showModal();
      }
    };
    $("loot-gallery").append(c);
  }
}
if (new URLSearchParams(location.search).get("filter") === "missing") {
  $("loot-filter").value = "missing";
  renderLoot(book.slots[book.active]);
}
$("loot-filter").onchange = () => renderLoot(book.slots[book.active]);
var archivePageController;
function showTab(tab) {
  if (archivePageController) {
    archivePageController(tab);
    return;
  }
  if (!["person", "journey", "quests", "loot", "journal", "armory"].includes(tab)) tab = "person";
  document.querySelectorAll("[data-page]").forEach((e) => e.hidden = e.dataset.page !== tab);
  document.querySelectorAll("[data-tab]").forEach((e) => e.setAttribute("aria-pressed", String(e.dataset.tab === tab)));
}
document.querySelectorAll("[data-tab]").forEach((b) => b.onclick = () => {
  location.hash = b.dataset.tab;
  showTab(b.dataset.tab);
});
window.addEventListener("hashchange", () => showTab(location.hash.slice(1)));
showTab(location.hash.slice(1) || "person");
$("loot-close").onclick = () => $("loot-dialog").close();
$("loot-dialog").addEventListener("close", () => document.querySelector(".inventory").append($("loot-detail")));
function renderGrowth(p) {
  const rank = growth(p), host = $("growth-panel");
  host.replaceChildren(el("small", "射术熟练度"), el("h2", rank.name));
  const meter = el("progress");
  meter.max = rank.next || rank.xp || 1;
  meter.value = rank.xp;
  meter.setAttribute("aria-label", "历练经验");
  host.append(meter, el("p", rank.next ? `${rank.xp} / ${rank.next} 历练 · 下一阶 ${["初试弓弦", "校场新锐", "百步好手", "破阵先锋", "飞鸿名将", "弓道宗师"][rank.level + 1]}` : "宗师已成，弓心仍可精进"));
  const rules = el("p", "每关完成 +30；命中 +2（至多20箭）；神射 +5（至多10箭）。按历次最佳计入技艺，重玩不重复刷经验。", "growth-rules");
  host.append(rules);
  $("set-gallery").replaceChildren();
  for (const set of sets(p)) {
    const c = el("article", "", `set-card ${set.count === 8 ? "complete" : ""}`), icon = el("div", "", "relic-icon");
    atlasIcon(icon, set.items[7].art || "art/relics-v1.webp", set.items[7].rect || RELIC_RECTS[set.id * 8 + 7], set.name);
    c.append(icon, el("h3", set.name), el("strong", `${set.count} / 8`));
    const bar = el("progress");
    bar.max = 8;
    bar.value = set.count;
    c.append(bar, el("small", set.count === 8 ? "已解锁称号 · " + set.title : "集齐解锁 · " + set.title));
    $("set-gallery").append(c);
  }
  $("secret-gallery").replaceChildren();
  for (const secret of SECRETS) {
    const known = p.secrets?.[secret.id], c = el("article", "", "secret-card");
    c.append(el("h3", known ? secret.name : "未解的营中传闻"), el("p", known ? "获赠 " + TRINKETS.find((i) => i.id === secret.gift).name + " · 同名称号已解锁" : secret.hint));
    $("secret-gallery").append(c);
  }
}
installBackupUI();
archivePageController = installArchivePages();
var requestedItem = new URLSearchParams(location.search).get("item");
if (requestedItem && TRINKETS.some((i) => i.id === requestedItem)) {
  $("loot-filter").value = "all";
  renderLoot(book.slots[book.active]);
  document.querySelector(`[data-item="${requestedItem}"]`)?.click();
}
