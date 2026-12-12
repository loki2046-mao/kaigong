// Both clients use these phase snapshots. A hit can commit before its animation ends.
const routes = {
  1: { labels: ['大坛 · 金芯穿双坛','小坛连锁 · 一箭'], quick: ['jar'] },
  4: { labels: ['逐个击破 · 三箭','落灯破坛 · 两箭'], quick: ['rope','disc'] }
};
export function introChoice(s) {
  if (s.trialSeed || s.phase !== 0 || s.awaitingNext || s.complete) return null;
  return routes[s.mission]?.labels ?? null;
}
export function selectIntro(s, clever) {
  if (!introChoice(s) || typeof clever !== 'boolean') return false;
  s.clever = clever;
  return true;
}
export function introTargets(s) {
  if (s.trialSeed) return s.mission === 1 ? ['jar'] : null;
  return s.clever === true ? routes[s.mission]?.quick : null;
}
export function setupIntro(b, s) {
  if (s.mission > 4 || s.trialSeed) return;
  const { mission, phase } = s;
  const clever = s.clever === true && !!routes[mission];
  b.intro = {mission, phase, clever};
  if (mission === 1) {
    if (clever) b.radius = 21;
    if (phase === 1) b.distance = 65;
  }
  if (mission === 4 && clever && phase === 0) {
    b.targetY = 367;
    b.radius = 14;
  }
  if (mission === 2 || (mission === 3 && b.kind === 'gate')) b.rhythm = true;
}

// Gradual transitions on both sides of an open window. The lantern and gate keep
// their own periods regardless of whether the player is holding.
function wave(t, period, high, fade) {
  const phase = ((t + .58) % period + period) % period;
  return Math.max(0, Math.min(1, phase / fade, (high - phase) / fade));
}
function light(t) { return wave(t, 3.2, 2.45, .24); }
function lift(t) { return wave(t, 3.45, 2.85, .46); }

export function introOpen(bow, time) {
  if (!bow.rhythm) return true;
  return bow.kind === 'rope' ? light(time) >= .5 : lift(time) >= .8;
}
export function introArt(bow, draw, result, age = 0) {
  if (!bow.intro) return {};
  const flight = result?.impact.flight ?? 0;
  const t = draw.elapsed + Math.min(age, flight);
  return {intro: {...bow.intro, pierced:result?.brokenJars===2, pierceDelay:result?.pierceDelay, light: light(t), lift: lift(t),
    blocked: !!result?.blocked && age >= flight}};
}

export function introCue(bow, draw, result) {
  if (!bow.intro) return '';
  const {mission, phase, clever} = bow.intro;
  if (result) {
    if (result.blocked) return mission === 2 ? '灯暗了，等下一次亮起。' : '门落下了，等下一次升起。';
    if (result.bodyHit) return '碰到了灯身，留意上方的绳结。';
    if (!result.hit) return result.kind === 'short' ? '落点偏低，再晚一点松手。' : '落点偏高，早点松手。';
    if (result.brokenJars === 2) return '一箭双响，两坛都碎了！';
    if (mission === 1) return clever ? '一箭三响，老周叫好！' : phase ? '两坛都碎了！' : '还剩右边一坛。';
    if (mission === 2) return '灯落了，营门那边有动静！';
    if (mission === 3) return phase ? '门后正中！' : '门开了，看准后面的靶。';
    if (mission === 4 && clever && !phase) return '灯落坛碎，还剩最后一靶。';
    return result.kind === 'perfect' ? '正中金芯 · 神射！' : '命中了！';
  }
  if (mission === 0) return '按住拉弓，青区松手，金芯神射。';
  if (mission === 1) return phase ? '再破右边这一坛。' :
    clever ? '小坛较难中，命中后三坛连碎。' : '青区破一坛，正中金芯一箭穿两坛。';
  if (mission === 2) return '灯亮时取绳结。错过可按住等下一轮。';
  if (mission === 3) return phase ? '门升起时取后靶，按住可等下一轮。' : '先解门闩，再看营门开合。';
  if (phase === 0) return clever ? '绳结较小，灯落能打碎下方的坛。' : '先破坛，再摘灯，最后取圆靶。';
  return bow.kind === 'disc' ? '最后一靶，老周在等你。' : '接着取下灯笼，留意上方的绳结。';
}
