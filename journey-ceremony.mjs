// release/lantern-701/public/camp-economy.mjs
var GOODS = [
  { id: "steady", slot: "bow", name: "定弦弓", price: 90, note: "蓄力放慢 6% / 9% / 12%，便于细调。" },
  { id: "swift", slot: "bow", name: "游骑弓", price: 120, note: "蓄力加快 6% / 9% / 12%，适合熟练弓手。" },
  { id: "wind", slot: "arrow", name: "沉羽箭", price: 110, note: "风偏减少 10% / 15% / 20%。" },
  { id: "broad", slot: "arrow", name: "校场箭", price: 100, note: "命中范围增加 3% / 5% / 7%。" },
  { id: "guard", slot: "guard", name: "稳腕护具", price: 80, note: "蓄力放慢 3% / 4% / 5%。" },
  { id: "saddle", slot: "mount", name: "合身马鞍", price: 130, note: "骑射起伏减少 8% / 12% / 16%。" }
];

// release/lantern-701/public/camp-equipment.mjs
var EQUIPMENT = {
  "relic-3-7": { name: "行军地图", note: "主线关卡详情显示当前机关的行动顺序。" },
  "relic-5-2": { name: "教头手札", note: "主线拉弓时显示练习落点提示。" },
  "relic-1-2": { name: "护弓绳", note: "主线蓄力放慢 8%，留出细调时间。" },
  "relic-3-0": { name: "小马蹄铁", note: "主线骑射起伏减少 10%；站射不生效。" }
};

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
STAR_GOALS.push(["五关走完", "命中率 ≥ 80%", "神射 ≥ 3 次"], ["五关走完", "命中率 ≥ 85%", "神射 ≥ 5 次"]);

// release/lantern-701/public/camp-challenge.mjs
function chapterScore(records, c) {
  const rows = Array.from({ length: 5 }, (_, i) => records?.[c * 5 + i]);
  if (rows.some((r) => !r?.finished)) return null;
  const shots = rows.reduce((n, r) => n + r.shots, 0), hits = rows.reduce((n, r) => n + r.hits, 0), perfect = rows.reduce((n, r) => n + r.perfect, 0);
  const checks = rows.every((r) => r.version === 4) ? starChecks(rows, c) : [true, hits / shots >= 0.8, hits / shots >= 0.8 && perfect >= 3];
  return { checks, shots, hits, perfect, accuracy: Math.round(hits / shots * 100), stars: checks.filter(Boolean).length };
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

// release/lantern-701/public/precision-challenges.mjs
var PRECISION = [
  { index: 3, title: "听风穿帘", skill: "时机", rule: "两轮旗帘节奏不同，看箭到时的空隙。", gift: "relic-2-5", reward: "旗角布片" },
  { index: 0, title: "启门取印", skill: "顺序", rule: "先断门索，再穿门取靶，最后收下印靶。", gift: "relic-5-3", reward: "封帅印拓" },
  { index: 1, title: "巧箭清坛", skill: "路线", rule: "选稳妥双靶，或用一箭触发三坛连锁。", gift: "relic-0-0", reward: "封签酒坛" }
];

// release/lantern-701/public/camp-loot.mjs
var groups = [["伙房旧物", "封签酒坛,竹饭牌,木汤匙,小盐罐,红绳葫芦,灶火石,麦穗结,小蒸笼"], ["校场拾遗", "旧箭镞,断羽箭,护弓绳,鹿皮指套,磨弦蜡,靶心木片,铜护指,试弓竹尺"], ["营门信物", "哨长铜铃,旧门牌,灯穗结,巡夜木筹,半枚铜钱,旗角布片,传令竹筒,绳轮铁环"], ["马背行囊", "小马蹄铁,鬃毛绳结,皮革水囊,马鞍铜扣,草料香包,磨旧缰绳,银色铃铛,行军地图"], ["山野纪念", "秋叶书签,河滩白石,松果,雪纹石,山雀羽毛,月牙木雕,野花压片,风干松脂"], ["将军藏匣", "飞鸿绣片,银甲小扣,教头手札,封帅印拓,旧弓铭牌,胜场红绸,同袍木像,归营信笺"]];
var TRINKETS = groups.flatMap(([group, names], g) => names.split(",").map((name, i) => ({ id: `relic-${g}-${i}`, name, group, rarity: i === 7 ? "珍藏" : i >= 5 ? "稀有" : "常见", story: `${group}里留下的${name}。${["伙头兵说，吃饱才有力气把弓拉稳。", "教头没有丢掉它：每一道磨痕，都是练过的证据。", "哨长把它交给你，算是一起守过营门的记号。", "马倌笑着说，跑远了也别忘了回来。", "行军路上偶然拾得，收起来就成了一段记忆。", "没有金银贵重，却有人认真为你留下。"][g]}` })));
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
function earnedChapter(p, c) {
  return [p.records, ...(p.runs || []).map((r) => r.records)].some((rows) => Array.from({ length: 5 }, (_, i) => rows?.[c * 5 + i]?.finished).every(Boolean));
}
function playerName(p) {
  const name = String(p.name || "").trim();
  return name && name !== "无名弓手" ? name : "——";
}
function completion(p) {
  const sources = [p.records, ...(p.runs || []).map((r) => r.records)], chapters = HONORS.map((_, c) => {
    const scores = [p.bestChapters?.[c], ...sources.map((r) => chapterScore(r, c))].filter(Boolean);
    const score = scores.sort((a, b) => b.stars - a.stars || b.accuracy - a.accuracy)[0];
    return { chapter: c, stars: score?.stars || 0, checks: score?.checks || [false, false, false], finished: earnedChapter(p, c) };
  });
  const missing = TRINKETS.filter((t) => !p.loot?.[t.id]);
  const quests = QUESTS.filter((q) => !p.quests?.[q.id]?.claimed);
  const secrets = SECRETS.filter((s) => !p.secrets?.[s.id]);
  return { chapters, stars: chapters.reduce((n, c) => n + c.stars, 0), missing, quests, secrets, complete: chapters.every((c) => c.finished), collected: TRINKETS.length - missing.length, total: TRINKETS.length };
}

// release/lantern-701/public/camp-wardrobe.mjs
var OUTFITS = [{ id: "recruit", name: "初入军营", tier: 0, at: 0 }, { id: "ranger", name: "游骑轻甲", tier: 3, at: 10 }, { id: "general", name: "赤甲将军", tier: 1, at: 15 }, { id: "silver", name: "银甲飞鸿", tier: 2, at: 20 }, { id: "winter", name: "雪境行军", tier: 4, at: 30 }];
function wardrobeProgress(p) {
  return Math.max(p.progress?.complete ? 50 : p.progress?.mission || 0, ...(p.runs || []).map((r) => r.progress?.complete ? 50 : r.progress?.mission || 0));
}
function unlockedOutfits(p) {
  return OUTFITS.filter((o) => wardrobeProgress(p) >= o.at);
}

// release/lantern-701/public/atlas-art.mjs?v=reward60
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

// release/lantern-701/public/finale-earned.mjs
function appendEarned(body, p) {
  const overview = body.querySelector(".finale-lead");
  const shortcuts = document.createElement("span");
  shortcuts.className = "finale-shortcuts";
  for (const [label, href] of [["历练星图", "archive.html#journey"], ["营中委托", "archive.html#quests"], ["百宝藏阁", "archive.html#loot"], ["军需装备", "archive.html#armory"], ["精进三试", "field.html?mode=challenge"]]) {
    const a = document.createElement("a");
    a.textContent = label + " ↗";
    a.href = href;
    shortcuts.append(a);
  }
  overview.append(shortcuts);
  const groups3 = [["军功封赏", [
    `累计军饷 ${p.armory?.earned || 0} 文 · 当前结余 ${p.armory?.balance || 0} 文`,
    ...HONORS.flatMap(([rank, grade], c) => p.honors?.[c] ? [`第${c + 1}回封赏 · ${rank} · ${grade}`] : [])
  ]], ["同袍与奇遇", [
    ...QUESTS.filter((q) => p.quests?.[q.id]?.claimed).map((q) => `${q.npc} · ${q.title}｜谢礼：${TRINKETS.find((t) => t.id === q.gift)?.name || q.reward} · 称号「${q.reward}」`),
    ...storyState(p).stage === "complete" ? [`老周 · 归营热饭｜${STORY_CHOICES[storyState(p).choice].ending}`] : [],
    ...PRECISION.filter((x) => p.precisionRecords?.[x.index]).map((x) => `精进 · ${x.title}｜最佳 ${p.precisionRecords[x.index].shots} 箭 · 纪念：${x.reward}`),
    ...SECRETS.filter((s) => p.secrets?.[s.id]).map((s) => `营中奇遇 · ${s.name}｜纪念：${TRINKETS.find((t) => t.id === s.gift)?.name || s.name}`)
  ]], ["所得称号", [
    ...[.../* @__PURE__ */ new Set([...titlesFor(p), ...growthTitles(p)])].map((title) => `获得称号 · ${title}`)
  ]], ["随身装备", [
    ...GOODS.filter((g) => p.armory?.items?.[g.id]).map((g) => `${g.name} · ${p.armory.items[g.id]}阶${p.armory.equipped?.[g.slot] === g.id ? " · 已装备" : ""}｜${g.note}`),
    ...Object.entries(EQUIPMENT).filter(([id]) => p.loot?.[id]).map(([id, g]) => `${g.name}${p.tool === id ? " · 随身携带" : ""}｜${g.note}`)
  ]], ["衣冠与箭具", [
    ...unlockedOutfits(p).map((o) => `${o.name} · 衣装已解锁${p.outfit === o.id ? " · 正在穿戴" : ""}`),
    ...unlockArrows(p).map((id) => `${ARROWS[id].name}${(p.arrow || "standard") === id ? " · 已选用" : ""}｜${ARROWS[id].note}`)
  ]], ...[...new Set(TRINKETS.map((t) => t.group))].map((group) => ["收藏 · " + group, TRINKETS.filter((t) => t.group === group && p.loot?.[t.id]).map((t) => `${t.name} ×${p.loot[t.id]} · ${t.rarity}`)])];
  const fragment = document.createDocumentFragment();
  for (const [label, rows] of groups3) {
    if (!rows.length) continue;
    const section = document.createElement("section");
    section.className = "finale-todo finale-earned";
    section.dataset.finaleGroup = label.startsWith("收藏") ? "所得藏品" : "军功所得";
    if (label.startsWith("收藏")) section.classList.add("finale-collection");
    const title = document.createElement("h3");
    title.textContent = label;
    section.append(title);
    const list = document.createElement("div");
    list.className = "finale-item-list";
    for (const text of rows.length ? rows : ["尚未获得，归营后仍可继续寻访。"]) {
      const row = document.createElement("p");
      const [name, note] = text.split("｜");
      const caption = document.createElement("span");
      caption.className = "finale-item-caption";
      caption.textContent = name;
      row.append(caption);
      if (note) {
        const small = document.createElement("small");
        small.textContent = note;
        caption.append(small);
      }
      if (label.startsWith("收藏 · ")) {
        const item = TRINKETS.find((t) => text.startsWith(t.name + " ×"));
        if (item) {
          const icon = document.createElement("span");
          icon.className = "finale-relic-icon";
          atlasIcon(icon, item.art || "art/relics-v1.webp", item.rect || RELIC_RECTS[TRINKETS.indexOf(item)], item.name);
          row.prepend(icon);
          row.className = "finale-relic-row";
        }
      }
      list.append(row);
    }
    section.append(list);
    fragment.append(section);
  }
  body.prepend(fragment);
  const onward = document.createElement("section");
  onward.className = "finale-todo";
  onward.dataset.finaleGroup = "再启一程";
  const heading = document.createElement("h3");
  heading.textContent = "凯旋之后 · 再启一程";
  onward.append(heading);
  for (const [label, description, href] of [
    ["补齐三星", "重访各回，完成尚未达成的挑战条件。", "archive.html#journey"],
    ["赴同袍之约", "查看可接委托、任务进展与待领谢礼。", "archive.html#quests"],
    ["补全百宝藏阁", "查看未得藏品线索，整理重复藏品。", "archive.html?filter=missing#loot"],
    ["精进弓术", "进入演武场练习机关节奏。", "field.html"]
  ]) {
    const row = document.createElement("article");
    row.className = "finale-chapter";
    const a = document.createElement("a");
    a.className = "finale-action";
    a.href = href;
    a.textContent = label + " →";
    const detail = document.createElement("p");
    detail.textContent = description;
    row.append(a, detail);
    onward.append(row);
  }
  body.append(onward);
}

// content.mjs?v=oct25-arrow1
var RANKS3 = [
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
RANKS3.push(...["游击将军", "游击将军", "游击将军", "游击将军", "昭武将军", "昭武将军", "昭武将军", "昭武将军", "昭武将军", "镇军将军", "镇军将军", "镇军将军", "镇军将军", "镇军将军", "骠骑将军", "骠骑将军", "骠骑将军", "骠骑将军", "骠骑将军", "大将军"].map((title, i) => ({ title, bowName: ["追风弓", "穿杨弓", "踏雪弓", "定军弓"][Math.floor(i / 5)], win: ["前排小声点，他真会。", "这手稳得像开了挂。", "刚才谁说不行？", "给将军递茶！"][i % 4] })));
RANKS3[29].title = "游击将军";

// engine.mjs
var GOAL2 = RANKS3.length;
var RECIPES2 = ["soft", "soft", "soft", "stubborn", "volley", "soft", "stubborn", "wind", "shaky", "volley", "soft", "soft", "willow", "willow", "volley", "moving", "moving", "moving", "wind", "volley", "mounted", "mounted", "mounted", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"].concat(["wind", "moving", "wind", "moving", "volley", "willow", "shaky", "willow", "moving", "volley", "mounted", "mounted", "wind", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"]);

// camp-experience.mjs
var STAR_GOALS2 = [["五关走完", "命中率 ≥ 80%", "神射 ≥ 3 次"], ["五关走完", "门闩一箭即开", "全程最多失手 1 箭"], ["五关走完", "旗靶未被挡箭", "神射 ≥ 3 次"], ["五关走完", "骑射命中率 ≥ 80%", "骑射神射 ≥ 3 次"], ["五关走完", "小靶挑战命中 ≥ 1", "神射 ≥ 3 次"], ["五关走完", "命中率 ≥ 85%", "全程最多失手 1 箭"], ["五关走完", "旗靶未被挡箭", "神射 ≥ 3 次"], ["五关走完", "命中率 ≥ 80%", "小靶挑战命中 ≥ 1"], ["五关走完", "骑射命中率 ≥ 80%", "全程最多失手 1 箭"], ["五关走完", "小靶挑战命中 ≥ 1", "神射 ≥ 5 次"]];
STAR_GOALS2.push(["五关走完", "命中率 ≥ 80%", "神射 ≥ 3 次"], ["五关走完", "命中率 ≥ 85%", "神射 ≥ 5 次"]);

// camp-challenge.mjs
function chapterUnlocked2(p, c) {
  return Number.isInteger(c) && c >= 0 && c < 12 && (p.progress?.mission >= (c + 1) * 5 || p.progress?.complete && p.progress?.mission >= c * 5 + 4 || [p.records, ...(p.runs || []).map((r) => r.records)].some((rows) => Array.from({ length: 5 }, (_, i) => rows?.[c * 5 + i]?.finished).every(Boolean)));
}

// camp-loot.mjs
var groups2 = [["伙房旧物", "封签酒坛,竹饭牌,木汤匙,小盐罐,红绳葫芦,灶火石,麦穗结,小蒸笼"], ["校场拾遗", "旧箭镞,断羽箭,护弓绳,鹿皮指套,磨弦蜡,靶心木片,铜护指,试弓竹尺"], ["营门信物", "哨长铜铃,旧门牌,灯穗结,巡夜木筹,半枚铜钱,旗角布片,传令竹筒,绳轮铁环"], ["马背行囊", "小马蹄铁,鬃毛绳结,皮革水囊,马鞍铜扣,草料香包,磨旧缰绳,银色铃铛,行军地图"], ["山野纪念", "秋叶书签,河滩白石,松果,雪纹石,山雀羽毛,月牙木雕,野花压片,风干松脂"], ["将军藏匣", "飞鸿绣片,银甲小扣,教头手札,封帅印拓,旧弓铭牌,胜场红绸,同袍木像,归营信笺"]];
var TRINKETS2 = groups2.flatMap(([group, names], g) => names.split(",").map((name, i) => ({ id: `relic-${g}-${i}`, name, group, rarity: i === 7 ? "珍藏" : i >= 5 ? "稀有" : "常见", story: `${group}里留下的${name}。${["伙头兵说，吃饱才有力气把弓拉稳。", "教头没有丢掉它：每一道磨痕，都是练过的证据。", "哨长把它交给你，算是一起守过营门的记号。", "马倌笑着说，跑远了也别忘了回来。", "行军路上偶然拾得，收起来就成了一段记忆。", "没有金银贵重，却有人认真为你留下。"][g]}` })));
var notes2 = ["坛口还封着。伙头兵坚持说，等你封帅那天才许开。", "饭牌背面多刻了一横，据说能多领半个馒头。", "柄上有两道牙印。伙头兵拒绝解释。", "盖子总是拧不紧，好在里面装的是盐。", "摇一摇有声音。马倌说不是酒，是他的秘密。", "看着不起眼，雨夜全营都来借它。", "第一年丰收时编的结，绳子比麦穗还新。", "小得只蒸得下一只包子，正好藏私房点心。", "箭尖磨钝了，教头却说这支最值得留。", "只剩半片尾羽，仍倔强地指着远方。", "旧弓上的结，解开后就再也系不出原样。", "比拇指大一圈。前主人说，长大些就合适了。", "闻起来像蜂蜜，千万别拿给伙头兵。", "红漆正中间留着箭孔，算是一份无声的夸奖。", "内侧刻着三道线：稳、准、再稳一点。", "长度不算准，教头用它量的是你有没有偷懒。", "铃声很轻，哨长说足够叫醒一个想家的人。", "门牌换过三次，这块被留下垫过茶杯。", "从旧灯上解下，晒过一天的太阳。", "有一根特别短，因为守夜的人把它当筷子用了。", "另一半在谁手里？营里至少有三种说法。", "边角烧焦了一点，金线却还在发亮。", "信早送到了，竹筒还留着奔跑的声音。", "转起来吱呀响，听久了像有人在哼歌。", "比你的掌心小，是小马第一次换下来的。", "打结的人手很笨，马却一直耐心等着。", "只准装水。至少马倌交给你时是这么说的。", "擦亮之后，居然能照见一只眼睛。", "马闻见就凑过来，你还没想好算不算宝物。", "磨旧的地方恰好贴合手掌。", "铃舌不见了，安静得很有将军气派。", "地图上有个饭碗标记，那是伙头兵添的。", "夹进书里后，整页都像秋天。", "摸起来温凉，适合握在手里等风停。", "鳞片里藏着一颗很努力也没掉出来的松子。", "纹路像雪花，却怎么捂都不会化。", "羽毛很轻，留下它的人说可以当书签。", "教头刻到一半觉得不像月亮，于是送给了你。", "颜色淡了，采花那天的好天气还记得。", "透着光看，里面像藏着一小片夕阳。", "针脚歪了一处。绣的人说那是飞鸿转弯。", "铠甲修补过，这枚扣子终于能歇一歇。", "第一行只有两个字：别急。后面全是画歪的靶。", "印泥还很鲜红，摸的时候要小心。", "名字留白，等你亲手写上去。", "系在弓上会飘，教头说练习时先解下来。", "木像眉毛画得太粗，大家却都说像你。", "信封里没写大道理，只有一句：记得回来吃饭。"];
TRINKETS2.forEach((item, i) => item.story = notes2[i]);
var borderNames2 = ["运粮铜符", "巡边卷图", "传令皮囊", "粮车木模", "霜纹箭镞", "守关绣章", "边关赏功章", "封口家书"];
var borderStories2 = ["铜符碰在车辕上叮当响，是粮车归营的声音。", "每折一道，都记着巡过的一段路。", "皮面磨白了，送过的消息却从未耽搁。", "老周刻的，车上永远有吃不完的粮。", "在风口捡回，箭尖还带着晨霜。", "针脚整齐，阿雀说她拆了三回才满意。", "不必戴给别人看，你自己知道这一程的分量。", "信里只问饭够不够吃，并没有问你立了多少功。"];
borderNames2.forEach((name, i) => TRINKETS2.push({ id: "relic-6-" + i, name, group: "边关行记", rarity: i === 7 ? "珍藏" : i >= 5 ? "稀有" : "常见", story: borderStories2[i], art: "art/relics-border-v6.webp", rect: [i % 4 * 384, Math.floor(i / 4) * 512, 384, 512] }));

// camp-rewards.mjs
var QUESTS2 = [{ id: "cook", npc: "伙头兵老周", title: "新酒待客", story: "帮我击碎三只旧空坛，新酒就有地方放了。", kind: "jar", goal: 3, reward: "伙房贵客" }, { id: "guard", npc: "斥候阿雀", title: "灯火归营", story: "替晚归的弟兄卸下两盏旧灯，只射绳结。", kind: "rope", goal: 2, reward: "灯火守望" }, { id: "coach", npc: "教头沈砺", title: "马上见真章", story: "在马背上命中五箭，让大家看看你的稳劲。", kind: "mounted", goal: 5, reward: "马上神射" }];
QUESTS2.push(
  { id: "cook2", requires: "cook", npc: "伙头兵老周", title: "席前试弓", story: "酒坛收拾好了。再替我打中四次圆靶，给开席助助兴。", kind: "disc", goal: 4, reward: "席间神箭" },
  { id: "guard2", requires: "guard", npc: "斥候阿雀", title: "开门迎归人", story: "旧灯卸下来了。再替我射断两次门闩绳，迎弟兄归营。", kind: "latch", goal: 2, reward: "归营引路人" },
  { id: "coach2", requires: "coach", npc: "教头沈砺", title: "穿旗定心", story: "马步稳了，再穿过三次开合旗靶，练一练眼力与耐心。", kind: "flag", goal: 3, reward: "穿旗定心" }
);
var gifts2 = { cook: "relic-1-2", guard: "relic-3-7", coach: "relic-3-0", cook2: "relic-0-1", guard2: "relic-2-2", coach2: "relic-5-2" };
QUESTS2.forEach((q) => q.gift = gifts2[q.id]);
QUESTS2.push({ id: "scribe", npc: "书吏温简", title: "记下三次神射", story: "让我把三次正中靶心写进军中手记。", kind: "perfect", goal: 3, reward: "笔下有名", gift: "relic-5-2" });

// camp-honors.mjs
var HONORS2 = [["陪戎校尉", "从九品上"], ["仁勇校尉", "正九品上"], ["御侮校尉", "从八品上"], ["宣节校尉", "正八品上"], ["翊麾校尉", "从七品上"], ["致果校尉", "正七品上"], ["振威校尉", "从六品上"], ["昭武校尉", "正六品上"], ["游击将军", "从五品下"], ["宁远将军", "正五品下"], ["定远将军", "正五品上"], ["云麾将军", "从三品上"]];
var MERITS = ["初习弓矢，勤于肄业，进退有节，始见可嘉。", "谨守营门，明辨先后，临事不苟，职守有成。", "迎风试射，审势调弦，心手渐一，技艺日进。", "驰马引弓，动中持正，弦发有准，足见精勤。", "披坚执锐，屡试不怠，能以定志，成其良技。", "远戍边营，备历险阻，持弓愈稳，临事愈明。", "当风守望，不失其节，警备有方，堪任所寄。", "穿杨校艺，审机应变，锐而能静，勇而有谋。", "踏雪巡边，寒苦不辞，马步虽疾，弓心不移。", "校场较艺，诸试有成，所习既精，足为军中之劝。", "巡护粮道，清障启关，勤于所职，军行赖之。", "自习射以至巡边，备经诸试，志不稍懈；能守其职，能济其事，宜加褒进，以劝来者。"];
function playerName2(p) {
  const name = String(p.name || "").trim();
  return name && name !== "无名弓手" ? name : "——";
}
function decree(p, c) {
  const [rank, grade] = HONORS2[c];
  return { rank, grade, title: `授${playerName2(p)}${rank}制`, body: `门下：
${playerName2(p)}，${MERITS[c]}
可授${rank}。勉修武备，毋怠厥职。
主者施行。` };
}

// v8/levels.mjs
var chinese = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"];

// v8/edict.mjs
var hasEdict = (p, c) => !!p.honors?.[c] || chapterUnlocked2(p, c);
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
  const ink = "#28180c", red = "#a1260d";
  function column(text, x, y, size, step, color = ink) {
    ctx.fillStyle = color;
    ctx.font = size + "px KG";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    for (const ch of text) {
      const m = ctx.measureText(ch);
      ctx.fillText(ch, x, y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
      y += step;
    }
  }
  function frame(x, y, w, h2, line, col = red) {
    ctx.strokeStyle = col;
    ctx.lineWidth = line;
    ctx.strokeRect(x, y, w, h2);
  }
  column("圣旨", 913, 340, 140, 166);
  const index = "第" + chinese[c] + "卷";
  const h = index.length * 45 + 29;
  frame(882, 678, 62, h, 3);
  frame(888, 684, 50, h - 12, 1.6);
  column(index, 913, 716, 41, 45, red);
  column("奉天承运", 766, 315, 68, 78);
  column("皇帝诏曰", 766, 675, 68, 78);
  const names = Array.from(d.recipient);
  const lines = names.length > 14 ? [names.splice(0, Math.ceil(names.length / 2)).join(""), names.join("")] : [d.recipient];
  const body = Array.from(d.merit);
  const cut = body.length > 22 ? 12 : 8;
  while (body.length) lines.push(body.splice(0, cut).join(""));
  const dx = Math.min(100, 287 / (lines.length - 1));
  const x0 = 495 + (lines.length - 1) * dx / 2 + 45;
  lines.forEach((s, i) => {
    const step = Math.min(76, 806 / Array.from(s).length);
    column(s, x0 - i * dx, 364, Math.min(dx * 0.89, step * 0.91, 63), step);
  });
  column(d.rank, 303, 328, 74, 85);
  column(d.grade, 207, 383, 52, 65);
  column("钦此", 128, 334, 65, 83);
  ctx.save();
  ctx.translate(197, 1029);
  ctx.rotate(-0.055);
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = 0.91;
  frame(-94, -94, 188, 188, 9);
  frame(-82, -82, 164, 164, 3);
  column("开弓", 40, -39, 77, 78, red);
  column("之宝", -40, -39, 77, 78, red);
  ctx.restore();
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "圣旨。奉天承运，皇帝诏曰。" + Object.values(d).join("，") + "。钦此。");
  canvas.dataset.ready = "true";
}
function make(tag, cls, text = "") {
  const el = document.createElement(tag);
  el.className = cls;
  el.textContent = text;
  if (tag === "button") el.type = "button";
  return el;
}
function writeImage(canvas, c) {
  return new Promise((resolve, reject) => canvas.toBlob((blob) => {
    if (!blob) return reject(Error("导出未完成"));
    const a = make("a", "");
    a.download = "开弓·第" + chinese[c] + "卷·" + HONORS2[c][0] + ".png";
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3e4);
    resolve();
  }, "image/png"));
}
async function saveDecree(p, c) {
  if (!hasEdict(p, c)) throw Error("尚未受封");
  const sheet = make("canvas", "kg-manuscript");
  await paint(sheet, p, c);
  await writeImage(sheet, c);
}
function openEdict(p, c) {
  if (!HONORS2[c]) return;
  const received = hasEdict(p, c);
  if (!received && c !== 0) return;
  const dialog = make("dialog", "kg-edict");
  dialog.setAttribute("aria-label", "第" + chinese[c] + "卷封赏圣旨");
  const stage = make("div", "kg-scroll-stage"), sheet = make("canvas", "kg-manuscript");
  const label = make("p", "kg-scroll-label", received ? "第" + chinese[c] + "卷　·　" + HONORS2[c].join("　") : "圣旨预览　·　通关第一回后受封");
  const loading = make("button", "kg-edict-retry", "正在展卷…");
  const actions = make("div", "kg-edict-actions");
  const close = make("button", "kg-edict-close", "收卷返回");
  const save = make("button", "kg-edict-save", "保存圣旨");
  save.disabled = true;
  close.onclick = () => dialog.close();
  save.onclick = async () => {
    save.disabled = true;
    try {
      await writeImage(sheet, c);
      save.textContent = "再次保存";
    } catch {
      save.textContent = "重试保存";
    } finally {
      save.disabled = false;
    }
  };
  actions.append(close);
  if (received) actions.append(save);
  stage.append(sheet, loading);
  dialog.append(label, stage, actions);
  const prev = document.activeElement;
  dialog.addEventListener("close", () => {
    dialog.remove();
    prev?.focus?.({ preventScroll: true });
  }, { once: true });
  dialog.addEventListener("keydown", (e) => e.stopPropagation());
  document.body.append(dialog);
  dialog.showModal();
  async function show() {
    loading.disabled = true;
    try {
      await paint(sheet, p, c);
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
function renderDecree(host, p, c) {
  host.replaceChildren();
  host.hidden = false;
  host.className = "imperial-decree kg-document";
  const button = make("button", "kg-edict-thumb");
  button.setAttribute("aria-label", "展开封赏圣旨");
  const page = make("canvas", "kg-manuscript");
  button.onclick = () => openEdict(p, c);
  button.append(page);
  host.append(button);
  paint(page, p, c).catch(() => button.textContent = "点此重新展卷");
}

// release/lantern-701/public/finale-pages.mjs
function paginateFinale(dialog) {
  dialog.classList.add("finale-paged");
  const hero = dialog.querySelector(".finale-hero"), body = dialog.querySelector(".finale-body");
  const children = [...body.children], metrics = body.querySelector(".finale-metrics"), lead = body.querySelector(".finale-lead"), scroll = body.querySelector(".finale-scroll");
  let page = 0;
  const pages = [{ nodes: [hero, metrics, lead], label: "凯旋战报", group: "凯旋战报" }, { nodes: [scroll], label: "最后一道制书", group: "封赏制书" }];
  scroll.open = true;
  for (const section of body.querySelectorAll(".finale-todo")) {
    const rows = [...section.querySelectorAll(":scope > .finale-chapter")], details = section.querySelector("details,.finale-item-list");
    const items = rows.length ? rows : details ? [...details.querySelectorAll(":scope > p")] : [];
    if (details) details.open = true;
    const collection = section.classList.contains("finale-collection");
    const size = collection ? innerWidth < 700 && innerHeight < 700 ? 4 : 8 : rows.length ? innerWidth < 700 ? 1 : 2 : 4;
    const label = section.querySelector("h3").textContent;
    const group = section.dataset.finaleGroup || "待完成";
    for (let i = 0; i < Math.max(1, items.length); i += size) pages.push({ nodes: [section], section, items, visible: items.slice(i, i + size), label, group });
  }
  const nav = document.createElement("nav");
  nav.className = "finale-pagination";
  const prev = document.createElement("button"), next = document.createElement("button"), jump = document.createElement("select");
  prev.textContent = "← 上一页";
  next.textContent = "下一页 →";
  jump.setAttribute("aria-label", "选择战报分类");
  const groups3 = [...new Set(pages.map((p) => p.group))];
  for (const group of groups3) {
    const option = document.createElement("option");
    option.value = group;
    option.textContent = group;
    jump.append(option);
  }
  const counter = document.createElement("span");
  counter.className = "finale-page-count";
  counter.setAttribute("aria-live", "polite");
  const middle = document.createElement("div");
  middle.className = "finale-page-picker";
  middle.append(jump, counter);
  nav.append(prev, middle, next);
  dialog.append(nav);
  dialog.dataset.pageCount = pages.length;
  const paint2 = () => {
    const current = pages[page], siblings = pages.filter((p) => p.group === current.group);
    hero.hidden = !current.nodes.includes(hero);
    for (const el of children) el.hidden = !current.nodes.includes(el);
    for (const el of current.items || []) el.hidden = !current.visible.includes(el);
    dialog.dataset.finalePage = page;
    jump.value = current.group;
    prev.disabled = page === 0;
    next.disabled = page === pages.length - 1;
    counter.textContent = current.label + " · " + (siblings.indexOf(current) + 1) + " / " + siblings.length;
    nav.setAttribute("aria-label", current.label);
    dialog.scrollTop = 0;
  };
  jump.onchange = () => {
    page = pages.findIndex((p) => p.group === jump.value);
    paint2();
  };
  prev.onclick = () => {
    if (page > 0) page--;
    paint2();
  };
  next.onclick = () => {
    if (page < pages.length - 1) page++;
    paint2();
  };
  paint2();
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
var GOAL3 = RANKS.length;
var RECIPES3 = ["soft", "soft", "soft", "stubborn", "volley", "soft", "stubborn", "wind", "shaky", "volley", "soft", "soft", "willow", "willow", "volley", "moving", "moving", "moving", "wind", "volley", "mounted", "mounted", "mounted", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"].concat(["wind", "moving", "wind", "moving", "volley", "willow", "shaky", "willow", "moving", "volley", "mounted", "mounted", "wind", "mounted", "volley", "wind", "willow", "moving", "mounted", "volley"]);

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

// release/lantern-701/public/journey-ceremony.mjs
var make2 = (tag, text, cls) => {
  const e = document.createElement(tag);
  e.textContent = text;
  if (cls) e.className = cls;
  return e;
};
function showFinale(p, audio = null) {
  let dialog = document.getElementById("finale-dialog");
  if (!dialog) {
    dialog = make2("dialog", "", "finale-dialog");
    dialog.id = "finale-dialog";
    dialog.setAttribute("aria-labelledby", "finale-title");
    document.body.append(dialog);
  }
  dialog.replaceChildren();
  const close = make2("button", "返回营地", "finale-close");
  close.onclick = () => dialog.close();
  dialog.append(close);
  if (audio) {
    const sound = make2("button", "", "finale-sound");
    const sync = () => {
      const active = audio.active();
      sound.textContent = active ? "庆典声音已开" : "播放庆典音乐";
      sound.setAttribute("aria-pressed", String(active));
    };
    sound.onclick = () => {
      audio.toggle();
      sync();
    };
    sync();
    dialog.append(sound);
  }
  const hero = make2("header", "", "finale-hero");
  hero.append(make2("p", "凯 旋 · 礼 成", "finale-eyebrow"));
  const title = make2("h2", "一箭入营，今朝成名");
  title.id = "finale-title";
  hero.append(title, make2("p", playerName(p) + " · 云麾将军", "finale-rank"), make2("p", "十二回 · 六十关主线完成", "finale-subtitle"));
  const ribbons = make2("div", "", "finale-ribbons");
  ribbons.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 18; i++) {
    const r = make2("i", "");
    r.style.setProperty("--i", i);
    ribbons.append(r);
  }
  hero.append(ribbons);
  dialog.append(hero);
  const data = completion(p), body = make2("div", "", "finale-body");
  const metrics = make2("div", "", "finale-metrics");
  for (const [n, label] of [[data.stars + "/36", "历练星级"], [data.collected + "/" + data.total, "百宝收藏"], [7 - data.quests.length + "/7", "委托已领奖"], [SECRETS.length - data.secrets.length + "/" + SECRETS.length, "营中奇遇"]]) {
    const e = make2("div", "");
    e.append(make2("strong", n), make2("span", label));
    metrics.append(e);
  }
  body.append(metrics, make2("p", data.stars === 36 && data.missing.length === 0 && data.quests.length === 0 && data.secrets.length === 0 ? "诸事皆成，百宝俱全。这一次，你把营中的故事走遍了。" : "主线已经走完，营中的故事还等你补全。你的官阶和所得都会保留。", "finale-lead"));
  const scroll = make2("details", "", "finale-scroll");
  scroll.append(make2("summary", "重阅最后一道制书"));
  const sheet = make2("section", "");
  renderDecree(sheet, p, 11);
  scroll.append(sheet);
  body.append(scroll);
  const stars = make2("section", "", "finale-todo");
  stars.append(make2("h3", data.stars === 36 ? "三十六星 · 诸试全璧" : "还有这些星，等你点亮"));
  for (const c of data.chapters.filter((c2) => c2.stars < 3)) {
    const row = make2("article", "", "finale-chapter");
    row.append(make2("h4", CHAPTER_NAMES[c.chapter] + "　" + "★".repeat(c.stars) + "☆".repeat(3 - c.stars)));
    row.append(make2("p", STAR_GOALS[c.chapter].filter((_, i) => !c.checks[i]).join(" · ")));
    row.append(make2("small", "首次达成三星：军饷 +60文" + (p.armory?.receipts?.["stars-" + c.chapter] ? "（已领取）" : "")));
    const a = make2("a", c.finished ? "重挑战这一回 →" : "继续主线 →", "finale-action");
    a.href = c.finished ? "camp.html?chapter=" + c.chapter : "camp.html";
    row.append(a);
    stars.append(row);
  }
  if (data.stars === 36) stars.append(make2("p", "全部章节已获三星，三星赏赐按各回首次达成记录发放。"));
  if (data.stars < 36) body.append(stars);
  const add = (heading, items, href, label) => {
    if (!items.length) return;
    const section = make2("section", "", "finale-todo");
    section.append(make2("h3", heading));
    if (items.length) {
      const list = make2("details", "");
      list.append(make2("summary", "查看未完成清单（" + items.length + "）"));
      for (const item of items) list.append(make2("p", item));
      section.append(list);
      const a = make2("a", label, "finale-action");
      a.href = href;
      section.append(a);
    } else section.append(make2("p", "已全部完成。"));
    body.append(section);
  };
  add("尚未收藏的小物", data.missing.map((i) => i.name + " · " + i.group), "archive.html?filter=missing#loot", "去百宝藏阁补全 →");
  add("尚未领完的委托", data.quests.map((q) => q.npc + " · " + q.title + (p.quests?.[q.id]?.count >= q.goal ? "（已完成，待领奖）" : "（尚未完成）")), "archive.html#quests", "查看委托与赏赐 →");
  add("你还没遇见的故事", data.secrets.map((s) => s.hint), "archive.html#journal", "查看营中传闻 →");
  body.append(make2("p", "有些路，是再来一回才看见的。", "finale-signoff"));
  dialog.append(body);
  appendEarned(body, p);
  paginateFinale(dialog);
  if (!dialog.open) dialog.showModal();
  return dialog;
}
function openHistoricalDecree(profile, chapter) {
  let dialog = document.getElementById("history-decree");
  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.id = "history-decree";
    dialog.className = "finale-dialog finale-paged decree-history-dialog";
    dialog.setAttribute("aria-label", "重阅历史制书");
    document.body.append(dialog);
  }
  dialog.replaceChildren();
  const top = document.createElement("header"), title = document.createElement("h2"), close = document.createElement("button");
  title.textContent = "第 " + (chapter + 1) + " 回 · 封赏";
  close.textContent = "返回";
  close.onclick = () => dialog.close();
  top.append(title, close);
  const host = document.createElement("section");
  dialog.append(top, host);
  renderDecree(host, profile, chapter);
  dialog.showModal();
}
export {
  openHistoricalDecree,
  renderDecree,
  saveDecree,
  showFinale
};
