(() => {
  // chime.js
  window.chime = /* @__PURE__ */ (() => {
    const voices = /* @__PURE__ */ new Set();
    const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
    let ctx, out, noise, enabled = false;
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
          noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.7), ctx.sampleRate);
          const samples = noise.getChannelData(0);
          for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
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
      env.connect(out);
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
      const src = ctx.createBufferSource(), band = ctx.createBiquadFilter();
      src.buffer = noise;
      band.type = "bandpass";
      band.Q.value = 1.3;
      band.frequency.setValueAtTime(hz, at);
      band.frequency.exponentialRampToValueAtTime(end, at + length * 0.75);
      src.connect(band);
      voice(src, band, at, attack, length, peak);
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
          air(t, 510, 1740, 0.32, 0.19, 0.06);
          tone(t, 105, 153, 0.33, 0.095, 0.075);
          break;
        case "shot":
          tone(t, 234, 135, 0.23, 0.4);
          tone(t, 474, 290, 0.071, 0.19);
          air(t, 2750, 610, 0.29, 0.5, 0.019);
          break;
        case "hit":
          string(t, Math.min(8, Math.max(0, (n | 0) - 1)));
          air(t, 2300, 1110, 0.09, 0.13, 3e-3);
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
        case "clear":
          [3, 4, 5].forEach((d, i) => string(t + 0.08 + i * 0.102, d, 0.24));
          break;
        case "win":
          [0, 2, 3, 5, 6, 8].forEach((d, i) => string(t + 0.07 + i * 0.115, d, 0.25, 1.2));
          string(t + 0.655, 5, 0.23, 1.5);
      }
    }
    return { enable, play };
  })();

  // rules.mjs
  var names = ["一箭双灯", "火树银花", "金灯引路", "穿云破墨"];
  var hints = ["让金线穿过两盏红灯，松手出箭", "箭到花心时，再点一下开花", "金线连起两盏红灯时，射中金灯", "避开蓝色墨灯，在红灯之间开花"];
  var clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
  var distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  var FLIGHT = 1.46;
  var BLOOM = 2.72;
  var CHAIN = 3.76;
  var sweep = (t) => 1 - Math.abs(1 - t / 1.78 % 2);
  function layout(w, h) {
    const portrait = w <= h;
    const small = h <= 520 && !portrait;
    const unit = Math.min(w, h);
    const foot = h * (small ? 0.77 : portrait ? 0.817 : 0.809);
    const size = Math.min(w * 0.45, h * (small ? 0.38 : 0.39));
    const left = portrait ? 0.192 : 0.203;
    const x = w * left + size * 0.34, y = foot - size * 0.581;
    const length = Math.min(w * (portrait ? 0.93 : 0.9) - x, 1.45 * h);
    const radius = unit * (portrait ? 0.055 : 0.047);
    return { w, h, portrait, foot, unit, heroX: w * left, size, x, y, length, radius };
  }
  function path(g2, aim, u) {
    const dip = 0.244 * u * (1 - u);
    return { x: g2.x + u * g2.length, y: g2.y * (1 - u) + g2.h * ((0.747 - 0.696 * aim) * u - dip) };
  }
  function aimAt(g2, x, y) {
    const u = clamp((x - g2.x) / g2.length, 0.07, 1.23);
    return clamp((path(g2, 0, u).y - y) / (0.696 * u * g2.h));
  }
  var patterns = [
    [0.46, 0.61, 0.48, 0.45, 0],
    [0.58, 0.37, 0.53, 0.63, 0.86],
    [0.38, 0.52, 0.42, 0.55, 1.7],
    [0.52, 0.43, 0.59, 0.39, 2.5]
  ];
  function targets(g2, stage, t, hard2 = false, variant2 = 0) {
    const pattern = patterns[variant2];
    if (hard2) t += pattern[4];
    const r = g2.radius;
    const lamps = [];
    const put = (p, kind = "red", rad = r) => lamps.push({ ...p, id: lamps.length, kind, r: rad });
    const point = (u, a) => path(g2, a, u);
    let flower = null;
    function triangle(center, aim) {
      flower = point(center, aim);
      const a = point(center + 0.01, aim), angle = Math.atan2(a.y - flower.y, a.x - flower.x);
      for (let i = 0; i < 3; i++) {
        const phi = angle + 2 * Math.PI * i / 3;
        const step2 = (hard2 ? 2.14 : 1.98) * r;
        put({ x: flower.x + Math.cos(phi) * step2, y: flower.y + Math.sin(phi) * step2 });
      }
    }
    switch (stage) {
      case 0:
        put(point(0.35, hard2 ? pattern[0] : 0.46));
        put(point(0.84, hard2 ? pattern[0] + 0.091 * Math.sin(t * 2.8) : 0.46));
        break;
      case 1:
        triangle(0.61, hard2 ? pattern[1] : 0.42);
        break;
      case 2: {
        const aim = hard2 ? pattern[2] : 0.55;
        const anchor = point(0.695, aim);
        put(point(0.255, aim));
        put({ x: anchor.x - 2.13 * r, y: anchor.y - 2.17 * r });
        put({ x: anchor.x + 2.13 * r, y: anchor.y + 2.17 * r });
        put({ x: anchor.x, y: anchor.y + r * 3.15 * Math.sin(t * (hard2 ? 2.05 : 1.54) + 0.18) }, "gold", r * 0.88);
        break;
      }
      case 3: {
        const aim = hard2 ? pattern[3] : 0.59;
        triangle(0.725, aim);
        put(point(0.21, aim));
        const p = point(0.39, aim);
        put({ x: p.x, y: p.y + r * 3.7 * Math.cos(t * (hard2 ? 2.55 : 1.85)) }, "ink", r * 0.99);
        break;
      }
    }
    return { lamps, flower };
  }
  function createRound(stage, hard2, variant2 = 0) {
    return { stage, hard: hard2, variant: variant2, time: 0, arrows: hard2 ? 1 : 3, on: /* @__PURE__ */ new Set(), projectile: null, resolved: false };
  }
  function launch(s, aim) {
    if (s.resolved || s.projectile || !s.arrows) return false;
    s.arrows--;
    s.projectile = { aim, u: 0, hits: 0 };
    return true;
  }
  function advance(g2, s, dt, burst = false) {
    const events = [];
    if (s.resolved) return events;
    if (!s.projectile) {
      s.time += dt;
      return events;
    }
    const shot = s.projectile;
    const n = Math.max(1, Math.ceil(120 * dt));
    for (let j = 0; j < n; j++) {
      if (s.stage !== 2) s.time += dt / n;
      let speed = 1;
      if (s.stage === 1 || s.stage === 3) {
        const center = s.stage === 1 ? 0.61 : 0.725;
        const d = distance(path(g2, shot.aim, shot.u), path(g2, shot.aim, center)) / g2.radius;
        const v = distance(path(g2, shot.aim, center + 0.01), path(g2, shot.aim, center - 0.01)) / 0.02 / FLIGHT;
        const focus = clamp(g2.radius / (v * (s.hard ? 0.159 : 0.234)), 0.14, 0.74);
        speed = focus + (1 - focus) * clamp((d - 1.18) / 0.7);
      }
      shot.u += dt / n / FLIGHT * speed;
      const arrow = path(g2, shot.aim, shot.u);
      const { lamps } = targets(g2, s.stage, s.time, s.hard, s.variant);
      const reds = lamps.filter((a) => a.kind === "red");
      const ignite = (a) => {
        if (s.on.has(a.id) || a.kind === "ink") return;
        s.on.add(a.id);
        if (a.kind === "red") shot.hits++;
        events.push({ type: "lit", a, hits: shot.hits });
        if (a.kind === "gold") {
          for (const b of reds) if (!s.on.has(b.id) && distance(a, b) <= CHAIN * g2.radius) {
            events.push({ type: "link", a, b });
            ignite(b);
          }
        }
      };
      const blocked = lamps.some((a) => a.kind === "ink" && distance(arrow, a) <= a.r);
      const explode = burst && s.stage > 0 && !blocked;
      if (!blocked) {
        if (explode) events.push({ type: "bloom", a: arrow });
        for (const a of lamps) if (distance(arrow, a) <= (explode ? g2.radius * BLOOM : a.r * 1.03)) ignite(a);
      }
      const won2 = reds.every((a) => s.on.has(a.id));
      if (won2 || blocked || explode || shot.u >= 1.15 || arrow.y < 0 || arrow.x > g2.w + 6) {
        s.resolved = won2 || !s.arrows;
        s.projectile = null;
        events.push({ type: "stop", won: won2, blocked, explode, hits: shot.hits, a: arrow });
        break;
      }
    }
    return events;
  }
  function forecast(g2, s, aim) {
    const copy = { ...s, on: new Set(s.on) };
    launch(copy, aim);
    advance(g2, copy, 3.5);
    return copy.on;
  }

  // ../../release/lantern-701/public/lantern-art.mjs
  var stamps = /* @__PURE__ */ new Map();
  var palettes = {
    red: ["#ff6934", "#ffe575", "#ff5b17", "#d6190b", "#760e18", "#ffbc45", "#ffc561", "#ff4f19"],
    gold: ["#ffd245", "#ffffce", "#fff983", "#ffba22", "#ba3a0c", "#fff9a5", "#fffce1", "#f28c1a"],
    ink: ["#68baff", "#295277", "#203953", "#102338", "#050d1a", "#5095bf", "#99ddfb", "#4687ba"],
    king: ["#ff8c24", "#fff49a", "#ff6815", "#ae102a", "#360c25", "#ffca44", "#fff0ad", "#e1410f"]
  };
  var PI = Math.PI;
  var tau = PI * 2;
  function paint(c, fill, edge, w = 1) {
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (edge) {
      c.lineWidth = w;
      c.strokeStyle = edge;
      c.stroke();
    }
  }
  function poly(c, path2, fill, edge, w) {
    c.beginPath();
    c.moveTo(path2[0], path2[1]);
    for (let i = 2; i < path2.length; i += 2) c.lineTo(path2[i], path2[i + 1]);
    if (fill) c.closePath();
    paint(c, fill, edge, w);
  }
  function oval(c, x, y, rx, ry, fill, edge, w) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, tau);
    paint(c, fill, edge, w);
  }
  function star(c, x, y, long, short, fill, points = 4, start2 = 0) {
    c.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const a = start2 + PI * i / points, r = i % 2 ? short : long;
      c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
    }
    c.closePath();
    paint(c, fill);
  }
  function colors(gradient, list) {
    list.forEach((color, i) => gradient.addColorStop(i / (list.length - 1), color));
    return gradient;
  }
  function brass(c, wide, blue = false) {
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
  function paper(c, kind, p, metal) {
    const blue = kind === "ink", royal = kind === "king", gold2 = kind === "gold";
    const shadow = blue ? "#071525" : "#5a1910";
    silhouette(c);
    paint(c, shadow, "#180f22", 8);
    const radial = colors(c.createRadialGradient(-9, 18, 4, 0, 3, 108), p.slice(1, 5));
    c.save();
    c.clip();
    paint(c, radial);
    for (let i = -3; i <= 3; i++) {
      const q = Math.sin(i * 0.395), x = q * 105;
      c.beginPath();
      c.moveTo(q * 32, -89);
      c.bezierCurveTo(x * 1.19, -75, x * 1.19, 75, q * 32, 91);
      paint(c, null, blue ? "#020e2288" : "#80230b88", royal ? 8 : 4);
      c.save();
      c.translate(-2, 0);
      c.beginPath();
      c.moveTo(q * 32, -89);
      c.bezierCurveTo(x * 1.19, -75, x * 1.19, 75, q * 32, 91);
      paint(c, null, royal ? metal : blue ? "#84c3ed66" : gold2 ? "#fffed99c" : "#ffc0469c", royal ? 4.5 : 2);
      c.restore();
    }
    for (let j = -17; j <= 17; j++) {
      const y = j * 5;
      c.beginPath();
      c.moveTo(-105, y);
      c.quadraticCurveTo(0, y + 7, 105, y);
      paint(c, null, j % 2 ? "#60151926" : "#ffffe223", 1);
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
      paint(c, blue ? "#08122075" : royal ? "#500d28a8" : "#83140d38", p[5], royal ? 5 : 2.4);
      c.beginPath();
      c.moveTo(-102, 36);
      c.quadraticCurveTo(0, 103, 102, 36);
      paint(c, null, metal, 2.5);
      for (let i = -3; i <= 3; i++) {
        const x = i * 19, y = 72 - x * x * 44e-4;
        poly(c, [x - 5, y, x, y - 6, x + 5, y, x, y + 5], p[6]);
      }
      c.restore();
    }
    const gleam = c.createRadialGradient(-62, -39, 0, -62, -39, 54);
    gleam.addColorStop(0, "#fffcce55");
    gleam.addColorStop(1, "#ffffeb00");
    c.fillStyle = gleam;
    c.fillRect(-100, -88, 200, 176);
    c.restore();
    silhouette(c);
    paint(c, null, p[5], 3.8);
    c.beginPath();
    c.moveTo(-98, 2);
    c.bezierCurveTo(-101, -40, -68, -76, -33, -79);
    paint(c, null, blue ? "#c7eeff" : "#fff6ae", 5);
    c.beginPath();
    c.moveTo(95, 14);
    c.quadraticCurveTo(89, 54, 55, 69);
    paint(c, null, p[6], 3);
  }
  function rim(c, kind, metal) {
    const blue = kind === "ink", king = kind === "king";
    const dark = blue ? "#0e1b33" : "#52201b";
    for (const s of [-1, 1]) {
      c.save();
      c.scale(1, s);
      const w = king ? 53 : 36;
      poly(c, [-w, 82, -w * 0.78, 98, w * 0.78, 98, w, 82], metal, dark, 4);
      poly(c, [-w, 80, -w - 6, 84, 0, 89, w + 6, 84, w, 80, 0, 83], metal, dark, 2);
      poly(c, [-w * 0.79, 97, 0, 100, w * 0.79, 97], null, palettes[kind][6], 3);
      c.restore();
    }
    if (!king) {
      oval(c, 0, -101, 8, 8, null, dark, 6);
      oval(c, 0, -101, 8, 8, null, metal, 3);
    }
  }
  function pagoda(c, metal) {
    oval(c, 0, -128, 7, 8, "#ffdf73", "#633115", 3);
    for (const [y, w, h] of [[-96, 63, 28], [-70, 108, 31]]) {
      c.beginPath();
      c.moveTo(-w, y - 13);
      c.quadraticCurveTo(-w * 0.62, y + 2, -14, y - h);
      c.lineTo(14, y - h);
      c.quadraticCurveTo(w * 0.62, y + 2, w, y - 13);
      c.lineTo(w - 13, y + 7);
      c.quadraticCurveTo(0, y + 20, -w + 13, y + 7);
      c.closePath();
      paint(c, "#34203b", "#3b131b", 8);
      paint(c, null, "#e9ab45", 3);
      for (let i = -3; i <= 3; i++) {
        poly(c, [i * 6, y - h + 6, i * w * 0.231, y + 3], null, metal, i === 0 ? 5 : 3);
      }
      c.beginPath();
      c.moveTo(-w, y - 13);
      c.quadraticCurveTo(-w + 10, y + 4, -w * 0.66, y + 3);
      c.quadraticCurveTo(0, y + 9, w * 0.66, y + 3);
      c.quadraticCurveTo(w - 10, y + 4, w, y - 13);
      paint(c, null, "#ffdb70", 5);
      for (const s of [-1, 1]) oval(c, s * w, y - 14, 4, 5, "#fffac3", "#d28515", 2);
    }
    for (const s of [-1, 1]) {
      const x = s * 95;
      poly(c, [x, -64, x, -27], null, "#ffc35a", 3);
      oval(c, x, -27, 6, 8, "#ffdb63", "#5c230e", 2);
      poly(c, [x, -24, x - 5, -6, x + 5, -6], "#efa333", "#73301c", 1);
    }
  }
  function face(c, kind, p, metal) {
    if (kind === "ink") {
      oval(c, 0, 0, 58, 57, "#08172de6", "#799ab9", 3);
      for (const color of ["#061424", "#ebfbff"]) {
        for (const s of [-1, 1]) {
          poly(c, [-42, -42 * s, 42, 42 * s], null, color, color === "#061424" ? 33 : 21);
        }
      }
      return;
    }
    if (kind === "gold") {
      star(c, 0, 0, 78, 41, "#a43b0c", 8);
      star(c, 0, 0, 72, 37, "#ff8220", 8);
      oval(c, 0, 0, 36, 36, "#c64f09", "#ffe886", 5);
      star(c, 0, 0, 50, 17, "#fffddd");
      oval(c, 0, 0, 12, 12, "#ffffff");
      return;
    }
    if (kind === "king") {
      oval(c, 0, 1, 57, 57, "#6b1127", "#ffc559", 6);
      oval(c, 0, 1, 49, 49, "#411837", "#b97531", 2);
      poly(c, [-42, -18, -19, -5, 0, -35, 19, -5, 42, -18, 30, 18, -30, 18], metal, "#fff1a6", 4);
      poly(c, [-27, 29, 27, 29], null, "#ffce5d", 7);
      poly(c, [0, -12, 7, 0, 0, 11, -7, 0], "#ba1029");
      for (const s of [-1, 1]) oval(c, s * 42, -20, 4, 4, "#fffbc2");
      return;
    }
    oval(c, 0, 0, 45, 45, "#c5190bcc", "#ffcf56", 4.4);
    for (let j = 0; j < 4; j++) {
      c.save();
      c.rotate(j * PI / 2);
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(24, -16, 15, -32, 0, -37);
      c.bezierCurveTo(-15, -32, -24, -16, 0, 0);
      paint(c, null, "#ffda63", 5.7);
      c.restore();
    }
    star(c, 0, 0, 14, 10, "#fff8c7");
    for (const s of [-1, 1]) {
      poly(c, [s * 50, 0, s * 64, -10, s * 79, 0, s * 64, 10], p[5], "#a7380c", 2);
      oval(c, s * 65, 0, 4, 4, "#fff3b6");
    }
  }
  function tassel(c, kind) {
    const blue = kind === "ink", p = palettes[kind];
    const metal = brass(c, 18, blue), dark = blue ? "#0f1e35" : "#68201b";
    poly(c, [0, 0, 0, 23], null, dark, 8);
    poly(c, [0, 0, 0, 23], null, p[6], 4);
    poly(c, [0, 4, 9, 13, 0, 22, -9, 13], metal, dark, 2.5);
    c.beginPath();
    c.moveTo(-8, 26);
    c.quadraticCurveTo(-9, 44, -15, 62);
    c.quadraticCurveTo(0, 71, 15, 62);
    c.quadraticCurveTo(9, 44, 8, 26);
    c.closePath();
    paint(c, kind === "gold" ? "#ffaa20" : blue ? "#1d4567" : "#b31318", dark, 3);
    for (let j = -2; j <= 2; j++) poly(c, [j * 3, 31, j * 5.7, 63 - Math.abs(j)], null, j < 0 ? p[6] : p[7], 2);
    oval(c, 0, 26, 10, 6, metal, dark, 2);
  }
  function body(c, kind) {
    const p = palettes[kind], metal = brass(c, 77, kind === "ink");
    c.lineJoin = c.lineCap = "round";
    const halo = c.createRadialGradient(0, 0, 64, 0, 0, 225);
    halo.addColorStop(0, p[0] + (kind === "ink" ? "67" : "aa"));
    halo.addColorStop(0.36, p[0] + (kind === "gold" ? "70" : "32"));
    halo.addColorStop(1, p[0] + "00");
    oval(c, 0, 0, 225, 225, halo);
    paper(c, kind, p, metal);
    rim(c, kind, metal);
    if (kind === "king") pagoda(c, metal);
    face(c, kind, p, metal);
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
  function plume(c, stamp2, kind, x, y, size, sway) {
    c.save();
    c.translate(x, y);
    c.rotate(sway);
    c.scale(size, size);
    if (stamp2) c.drawImage(stamp2, -20, -2);
    else tassel(c, kind);
    c.restore();
  }
  function paintLantern(ctx, { x, y, r, kind = "red", t = 0, phase = 0, lit = false, hp = 1, maxHp = 1 }) {
    if (!(r > 0)) return;
    if (!Object.prototype.hasOwnProperty.call(palettes, kind)) kind = "red";
    const s = getStamp(kind), c = ctx, gold2 = kind === "gold", king = kind === "king", blue = kind === "ink";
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
        paint(c, null, color, 5);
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
    if (gold2 || king) {
      for (let i = 0; i < (gold2 ? 5 : 3); i++) {
        const theta = t * 0.7 + phase + tau * i / (gold2 ? 5 : 3), radius = 119 + Math.sin(a + i) * 11;
        const size = 10 + 7 * Math.cos(a * 1.6 + i * 2);
        star(c, Math.cos(theta) * radius, Math.sin(theta) * radius, size, size * 0.27, "#fff9b7");
      }
    }
    c.restore();
  }

  // paint.mjs
  var TAU = Math.PI * 2;
  var flame = "#ffb24f";
  var gold = "#ffed9b";
  var ice = "#a5ecec";
  var ellipse = (ctx, x, y, rx, ry, fill) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
    ctx.fillStyle = fill;
    ctx.fill();
  };
  function glow(ctx, x, y, r, col, alpha = 1) {
    if (r <= 0) return;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, col);
    grad.addColorStop(0.34, col + "65");
    grad.addColorStop(1, col + "00");
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    ctx.restore();
  }
  function ring(c, x, y, r, col, width = 1, dash = []) {
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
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
  function diamond(c, x, y, r, tint) {
    c.fillStyle = tint;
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
  function createPainter(canvas, city, hero, reduced) {
    const c = canvas.getContext("2d", { alpha: false });
    const base = document.createElement("canvas");
    const nightMap = document.createElement("canvas");
    const field2 = document.createElement("canvas");
    const petals = [];
    const sparks = [];
    let backdrop;
    function resize2(g2, home) {
      const { w, h, portrait } = g2;
      const dpr = Math.min(devicePixelRatio, 2.5, Math.sqrt(41e5 / (w * h)));
      for (const layer of [canvas, base, nightMap, field2]) {
        layer.width = Math.round(w * dpr);
        layer.height = Math.round(h * dpr);
        layer.getContext("2d").setTransform(layer.width / w, 0, 0, layer.height / h, 0, 0);
      }
      const b = base.getContext("2d");
      const baseY = portrait && home ? Math.min(h * 0.812, document.getElementById("start").getBoundingClientRect().top - 11) : g2.foot;
      const k = portrait ? (baseY - 9) / 848 : Math.max(w / 1536, h / 1024);
      const dx = portrait ? w * 0.25 - 592 * k : (w - 1536 * k) * 0.5;
      const y = portrait ? 0 : Math.min(0, (h - k * 1024) * 0.23);
      b.fillStyle = "#051424";
      b.fillRect(0, 0, w, h);
      b.drawImage(city, dx, y, 1536 * k, 1024 * k);
      if (!portrait) {
        const roofY = home ? h * 0.821 : g2.foot - 10;
        b.save();
        b.translate(dx, roofY - 817 * k);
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
      backdrop = { x: dx, y, k, sy: k, baseY };
      const shade = (x1, y1, x2, y2, stops) => {
        const gr = b.createLinearGradient(x1, y1, x2, y2);
        for (const [pos, col] of stops) gr.addColorStop(pos, col);
        b.fillStyle = gr;
        b.fillRect(0, 0, w, h);
      };
      if (home && !portrait) shade(0, 0, w, 0, [[0, "#01111fd4"], [0.325, "#07182968"], [0.58, "#01152300"], [1, "#01152315"]]);
      if (home && portrait) shade(w, 0.15 * h, 0.5 * w, 0.39 * h, [[0, "#06122478"], [1, "#0d324000"]]);
      shade(0, 0, 0, h, [[0, "#041422c5"], [0.18, "#0521350c"], [0.53, "#09162600"], [0.8, "#030d1c32"], [1, "#020915c1"]]);
      const mask = nightMap.getContext("2d");
      const dark = mask.createLinearGradient(0, h * 0.34, 0, h * 0.86);
      for (const [pos, al] of [[0, 0], [0.35, 0.48], [0.74, 0.7], [1, 0.45]]) dark.addColorStop(pos, "rgba(1,17,36," + al + ")");
      mask.fillStyle = dark;
      mask.fillRect(0, 0, w, h);
      const f = field2.getContext("2d");
      const v = f.createLinearGradient(0, h * (portrait ? 0.78 : 0.72), 0, h);
      v.addColorStop(0, "#04132200");
      v.addColorStop(0.57, "#051422bf");
      v.addColorStop(1, "#020e1bf7");
      f.fillStyle = v;
      f.fillRect(0, 0, w, h);
      sparks.length = petals.length = 0;
    }
    function cityLights(g2, light2, time2, home) {
      const { x, y, k, sy } = backdrop;
      const { w, h, unit } = g2;
      c.drawImage(base, 0, 0, w, h);
      if (!home) {
        c.globalAlpha = 1 - light2 * 0.98;
        c.drawImage(nightMap, 0, 0, w, h);
        c.globalAlpha = 1;
      }
      c.save();
      c.globalCompositeOperation = "lighter";
      windows.forEach(([ax, ay], i) => {
        const intensity = clamp((light2 - i * 23 % 47 / 60) * 5);
        const px = x + ax * k, py = y + ay * sy;
        if (!intensity || px < -25 || px > w + 25) return;
        const r = (i % 3 + 4) * unit * 4e-3;
        glow(c, px, py, r * 1.58, flame, intensity * (0.31 + 0.08 * Math.sin(time2 * 3.3 + i)));
        ellipse(c, px, py, r * 0.22, r * 0.06, "rgba(255,204,105," + intensity * 0.83 + ")");
      });
      c.restore();
      for (let i = 0; i < (home ? 48 : 12) + 42 * light2; i++) {
        const u = i * 217 % 983 / 983 + Math.sin(time2 * 0.38 + i * 54) * 0.011;
        const abs = (i * 0.7632 + time2 * (9e-3 + i % 5 * 1e-3)) % 1;
        const py = h * (0.69 - abs * 0.68);
        const px = u * w;
        const size = (1 + i * 19 % 8 * 0.65) * unit / 610;
        const lamp = i % 4 === 0 || i % 7 === 0;
        c.globalAlpha = clamp((1 - abs) * 5) * clamp(abs * 12) * (home ? 0.94 : 0.53);
        if (lamp) {
          c.save();
          c.translate(px, py);
          c.rotate(Math.sin(i + time2) * 0.15);
          glow(c, 0, 0, size * 5, "#ff9638", 0.62);
          c.fillStyle = "#ff914c";
          c.fillRect(-size * 0.68, -size, size * 1.36, size * 1.75);
          ellipse(c, 0, size * 0.49, size * 0.55, size * 0.36, "#ffec91");
          c.restore();
        } else {
          ellipse(c, px, py, size * 0.24, size * 0.32, "#ffd591");
          if (i % 3 === 0) glow(c, px, py, size * 2.8, flame, 0.64);
        }
      }
      c.globalAlpha = 1;
    }
    function archer(g2, home, pose, time2) {
      const { w, h, heroX, foot, size, portrait } = g2;
      const scale = home ? Math.min(portrait ? 0.91 * w : 0.55 * w, (portrait ? 0.407 : 0.71) * h) : size;
      const x = home ? w * (portrait ? 0.445 : 0.716) : heroX;
      const y = home ? portrait ? backdrop.baseY : h * 0.867 : foot;
      const sy = hero.naturalHeight / 2, sw = hero.naturalWidth / 3;
      c.save();
      ellipse(c, x, y, scale * 0.39, scale * 0.046, "#02091799");
      c.translate(x, y);
      if (!portrait && home) c.scale(-1, 1);
      const lift = reduced ? 0 : Math.sin(time2 * 2) * 2e-3 * scale;
      const frame2 = home ? 1 : pose;
      const recoil = frame2 === 2 ? 0.011 * scale : 0;
      glow(c, 0, -scale * 0.42, scale * 0.55, "#ffa552", home ? 0.27 : 0.19);
      c.imageSmoothingQuality = "high";
      c.shadowColor = "#04101ca0";
      c.shadowBlur = 8;
      c.shadowOffsetY = 6;
      c.drawImage(hero, sw * frame2 + 1, 0, sw - 2, sy - 2, -0.5 * scale - recoil, -0.966 * scale + lift, scale, scale);
      c.restore();
    }
    function glint(a, r, shade, kind) {
      petals.push({ x: a.x, y: a.y, r, shade, kind, age: 0 });
    }
    function burst(a, r, shade, large = false) {
      const amount = reduced ? 5 : large ? 62 : 24;
      glint(a, r, shade, "pulse");
      for (let i = 0; i < amount; i++) {
        const angle = (i + Math.random() * 0.58) / amount * TAU;
        const speed = (0.44 + 0.69 * Math.random()) * r * (large ? 2.3 : 3.4);
        sparks.push({
          x: a.x,
          y: a.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - r * 0.3,
          ay: r * 1.93,
          r: Math.max(1, r * 0.034),
          age: 0,
          life: (large ? 0.98 : 0.53) * (0.56 + 0.66 * Math.random()),
          shade: i % 3 ? shade : gold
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
          glow(c, p.x, p.y, radius, p.shade, 0.7);
          ring(c, p.x, p.y, radius, p.shade, 1.8);
          ring(c, p.x, p.y, radius * 0.82, p.shade, 1, [3, 5]);
        } else {
          ray(c, p, p.kind, p.shade, 1.8);
          const f = clamp(t * 3);
          glow(c, p.x + f * (p.kind.x - p.x), p.y + f * (p.kind.y - p.y), p.r, p.shade);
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
      glow(c, 0, 0, r * 1.33, flame, 0.57);
      c.beginPath();
      for (let i = 0; i < 80; i++) {
        const a = i * TAU / 80, l = r * (0.55 + 0.32 * Math.cos(5 * a));
        c.lineTo(Math.cos(a) * l, Math.sin(a) * l);
      }
      c.closePath();
      c.strokeStyle = "#ffedb1";
      c.lineWidth = 1.6;
      c.stroke();
      diamond(c, 0, 0, r * 0.35, gold);
      c.restore();
    }
    function festival(g2, round2, t, aim, time2) {
      const projected = aim === null ? null : forecast(g2, round2, aim);
      const { lamps, flower } = targets(g2, round2.stage, round2.time, round2.hard, round2.variant);
      const red = lamps.filter((a) => a.kind === "red" && !round2.on.has(a.id));
      const active = round2.projectile;
      const special = lamps.find((a) => a.kind === "gold" && !round2.on.has(a.id));
      if (special && red.length) {
        ring(c, special.x, special.y, g2.radius * CHAIN, "#ffdf8e99", 1.3, [6, 6]);
        for (const a of red) if (distance(a, special) <= g2.radius * CHAIN) {
          ray(c, special, a, "#fddd86b3", 2);
          const u = t * 1.25 % 1;
          diamond(c, special.x + u * (a.x - special.x), special.y + u * (a.y - special.y), 4, gold);
        }
      }
      if (flower && red.length > 1) {
        ring(c, flower.x, flower.y, g2.radius * BLOOM, "#ffdc8b66", 1.1, [3, 6]);
        sigil(flower, g2.radius * 0.74, t);
      }
      for (const a of lamps) {
        const lit = round2.on.has(a.id);
        const blue = a.kind === "ink";
        if (lit || blue && !red.length) continue;
        if (blue) {
          ring(c, a.x, a.y, a.r * 1.13, ice, 1.8);
        }
        const onLine = projected?.has(a.id);
        paintLantern(c, { ...a, t, phase: a.id, lit: !!onLine });
        if (a.kind === "red") {
          ring(c, a.x, a.y, a.r * 1.16, onLine ? "#fff8b2" : "#ffebad91", 1.1, [a.r * 1.13, a.r * 0.69]);
        }
      }
      for (const [id, hit] of round2.litAt) {
        const elapsed = clamp((time2 - hit.time) / 1.47);
        if (elapsed >= 1) continue;
        const x = g2.w * hit.x + Math.sin(id * 1.6 + elapsed * 3) * g2.radius * 0.64 * elapsed;
        const y = g2.h * hit.y - (reduced ? 0 : elapsed ** 1.55 * g2.h * 0.25);
        const r = g2.radius * (1 - 0.87 * elapsed);
        c.save();
        c.globalAlpha = (1 - elapsed ** 2) * 0.97;
        glow(c, x, y, r * 3.25, flame, 0.79);
        paintLantern(c, { x, y, r, kind: "gold", t, phase: id });
        c.globalCompositeOperation = "lighter";
        glow(c, x, y, r * 1.34, gold, 0.71);
        c.restore();
      }
      if (active && round2.stage > 0) {
        const a = path(g2, active.aim, active.u);
        const radius = BLOOM * g2.radius;
        const count2 = red.filter((b) => distance(b, a) <= radius).length;
        ring(c, a.x, a.y, radius, count2 ? "#fffabe" : "#fff4c677", count2 ? 2.1 : 1, [6, 5]);
        glow(c, a.x, a.y, radius, flame, count2 ? 0.21 : 0.1);
      }
    }
    function line(g2, aim, which, phase = 0) {
      const factor = clamp(g2.unit / 520, 0.82, 1.55);
      if (which === "ghost") {
        c.save();
        c.globalAlpha = 0.3;
        for (let j = 1; j < 32; j++) {
          const p = path(g2, aim, j / 31);
          ellipse(c, p.x, p.y, factor, factor, "#fff3c0");
        }
        c.restore();
        return;
      }
      c.save();
      if (which === "aim") {
        c.shadowColor = "#ff9926";
        c.shadowBlur = 5;
        const steps = Math.floor(Math.hypot(g2.length, g2.y - path(g2, aim, 1).y) / 13 / factor);
        for (let j = 0; j <= steps; j++) {
          const u = (j + phase % 1) / steps;
          const p = path(g2, aim, u);
          const w = (j % 4 ? 1.6 : 2.55) * factor;
          ellipse(c, p.x, p.y, w, w, gold);
        }
        c.restore();
        return;
      }
      const q = path(g2, aim, phase), prev = path(g2, aim, phase - 0.012);
      c.globalCompositeOperation = "lighter";
      let old = q;
      for (let j = 1; j <= 20; j++) {
        const p = path(g2, aim, Math.max(0, phase - j * 0.012));
        c.globalAlpha = (1 - j / 21) * 0.88;
        ray(c, old, p, flame, (5 - j * 0.21) * factor);
        old = p;
      }
      c.globalAlpha = 1;
      glow(c, q.x, q.y, 23 * factor, flame);
      c.translate(q.x, q.y);
      c.rotate(Math.atan2(q.y - prev.y, q.x - prev.x));
      c.scale(factor, factor);
      ray(c, { x: -42, y: 0 }, { x: 0, y: 0 }, "#fff1ab", 2.3);
      c.fillStyle = gold;
      c.beginPath();
      c.moveTo(5, 0);
      c.lineTo(-11, 4);
      c.lineTo(-8, 0);
      c.lineTo(-11, -4);
      c.fill();
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) ray(c, { x: -31 - 3 * i, y: 0 }, { x: -35 - 3 * i, y: 4 * s }, gold, 1.7);
      c.restore();
    }
    function draw2(g2, { home, round: round2, aim, ghost: ghost2, time: time2, dt, light: light2, releasing, won: won2 }) {
      const t = reduced ? 0 : time2;
      cityLights(g2, light2, t, home);
      const s = round2;
      if (!home) {
        if (aim !== null) line(g2, aim, "aim", t * 1.9);
        else if (ghost2 !== null && !s.projectile) line(g2, ghost2, "ghost");
        festival(g2, s, t, aim, time2);
      }
      archer(g2, home, aim !== null ? 1 : releasing ? 2 : 0, t);
      if (!home && s.projectile) line(g2, s.projectile.aim, "shot", s.projectile.u);
      if (!reduced && won2 && Math.floor(time2 * 2.6) !== Math.floor((time2 - dt) * 2.6)) {
        burst({ x: g2.w * (0.16 + 0.68 * Math.random()), y: g2.h * (0.19 + 0.32 * Math.random()) }, g2.unit * 0.14, [gold, "#f9643c", "#55cded"][Math.floor(Math.random() * 3)], true);
      }
      effects(dt);
      c.drawImage(field2, 0, 0, g2.w, g2.h);
    }
    return { draw: draw2, resize: resize2, burst, link: (a, b) => glint(a, a.r, gold, b) };
  }

  // play.js
  var el = (id) => document.getElementById(id);
  var set = (id, text) => {
    if (el(id).textContent !== text) el(id).textContent = text;
  };
  var field = el("world");
  var btn = el("fire");
  var menu = el("menu");
  var sound = window.chime;
  var paint2 = createPainter(field, el("city"), el("hero"), matchMedia("(prefers-reduced-motion: reduce)").matches);
  var g;
  var view = "home";
  var round;
  var score = [];
  var hard = false;
  var music = true;
  var ready = false;
  var won = false;
  var time = 0;
  var last = 0;
  var ghost = null;
  var draw = null;
  var until = 0;
  var releaseAt = -10;
  var light = 0.88;
  var pending = null;
  var lastCue = "";
  var tries = 0;
  var challengeIndex = -1;
  var variant = 0;
  var goal = () => targets(g, round.stage, round.time, hard, variant).lamps.filter((a) => a.kind === "red");
  var count = () => goal().filter((a) => round.on.has(a.id)).length;
  var quota = () => hard ? 1 : 3;
  function resize() {
    g = layout(field.clientWidth, field.clientHeight);
    paint2.resize(g, view === "home");
  }
  function show(which) {
    if (menu.open) menu.close();
    view = document.body.dataset.view = which;
    draw = null;
    ghost = null;
    pending = null;
    until = 0;
    won = false;
    last = performance.now();
    if (which === "home") {
      score = [];
      light = 0.85;
    }
    resize();
  }
  function updateStock() {
    const left = round.arrows;
    set("stock", "余箭");
    el("arrows").innerHTML = Array.from({ length: quota() }, (_, i) => '<svg aria-hidden="true" class="' + (i >= left ? "used" : "") + '" viewBox="0 0 16 50"><use transform="translate(0 50) rotate(-90)" href="#feather" width="50" height="16"/></svg>').join("");
    el("arrows").setAttribute("aria-label", left + " 支");
    set("count", count() + " / " + goal().length);
  }
  function cue(text) {
    if (lastCue !== text) {
      set("cue", text);
      lastCue = text;
    }
  }
  function spentGold() {
    return round.stage === 2 && round.on.has(3);
  }
  function hint() {
    if (!round) return;
    if (spentGold()) cue("金灯已燃，瞄准剩下的红灯");
    else if (!count()) cue(hints[round.stage]);
    else cue("还剩 " + (goal().length - count()) + " 盏红灯，拖动金线瞄准");
  }
  function normalButton() {
    btn.classList.remove("live");
    el("tension").style.transform = "scaleX(0)";
    set("action", "按住拉弓");
  }
  function begin(stage = 0, challenge = false) {
    if (!ready) return;
    hard = challenge;
    if (!stage && !score.length) tries = 0;
    show("game");
    releaseAt = -10;
    round = createRound(stage, hard, variant);
    round.litAt = /* @__PURE__ */ new Map();
    light = stage * 0.25;
    set("numeral", "第" + "一二三四"[stage] + "阵");
    set("name", names[stage]);
    el("steps").innerHTML = [0, 1, 2, 3].map((i) => '<i class="' + (i < stage ? "past" : i === stage ? "now" : "") + '"></i>').join("") + (hard ? "一箭挑战" : "");
    set("receipt", "");
    normalButton();
    hint();
    updateStock();
  }
  function start(challenge) {
    sound.enable(music);
    score = [];
    variant = challenge ? ++challengeIndex % patterns.length : 0;
    begin(0, challenge);
  }
  function summary(ok) {
    const stage = round.stage;
    show("end");
    won = ok;
    if (ok) sound.play("win");
    const total = score.reduce((sum, x) => sum + x, 0);
    const medal = total === 4 && tries === 0;
    set("outcome", ok ? "四阵皆明 · 上元夜" : names[stage] + " · 余箭用尽");
    set("honour", !ok ? "再借一箭" : medal ? "四箭照江城" : "万家灯火");
    set("record", ok ? total + " 箭　点亮 12 盏灯" : "本阵亮了 " + count() + " / " + goal().length + " 盏红灯");
    set("review", ok ? medal ? "每阵只用一箭。今夜，满城都看见了。" : "过关用箭 " + score.join(" · ") + "，重试 " + tries + " 次。" : round.feedback || hints[stage]);
    set("again", !ok ? "重试本阵" : !hard ? "一箭挑战" : "换阵再战");
    if (document.activeElement?.matches(":focus-visible")) el("again").focus({ preventScroll: true });
  }
  function report(msg, duration = 1.05) {
    set("receipt", msg);
    until = time + duration;
  }
  function stop(e, aim) {
    normalButton();
    if (e.won) {
      score[round.stage] = quota() - round.arrows;
      const all = round.stage === 3;
      report(e.hits > 1 ? "一箭" + ["", "", "双", "三", "四"][e.hits] + "灯" : "灯火已明", 1.55);
      sound.play("clear");
      cue(all ? "万家灯火，尽在眼前" : "下一阵 · " + names[round.stage + 1]);
      pending = { time: time + (all ? 2.15 : 1.6), ok: true };
      set("action", all ? "满城灯火" : "过阵");
      won = all;
    } else {
      const blocked = e.blocked;
      const instruction = spentGold() ? "金灯已燃，直接瞄准剩下的红灯。" : blocked ? "墨灯挡住了箭，等它飘开再射。" : e.explode ? "箭飞到几盏灯中间时，再点一下。" : round.stage === 0 ? "在画面上拖动，让金线穿过两盏灯。" : round.stage === 2 ? "让金灯连上两盏红灯，再向金灯射箭。" : "箭飞到花心时，再点一下开花。";
      round.feedback = instruction;
      if (!e.hits) {
        sound.play("miss");
        ghost = aim;
        report(blocked ? "墨灯挡箭" : "差一点", 0.78);
        cue(instruction);
      } else {
        report("点亮 " + e.hits + " 盏", 0.66);
        hint();
      }
      if (!round.arrows) {
        pending = { time: time + 1.04, ok: false };
        set("action", "余箭用尽");
      }
    }
  }
  function step(dt, bloom = false) {
    const a = round.projectile?.aim;
    const events = advance(g, round, dt, bloom);
    for (const e of events) {
      if (e.type === "lit") {
        round.litAt.set(e.a.id, { time, x: e.a.x / g.w, y: e.a.y / g.h });
        paint2.burst(e.a, e.a.r * 1.82, "#ffb735");
        sound.play("hit", e.hits);
        if (e.a.kind === "gold") paint2.burst(e.a, g.radius * CHAIN, "#ffe687", true);
        updateStock();
      } else if (e.type === "bloom") {
        sound.play("bloom");
        paint2.burst(e.a, g.radius * BLOOM, "#ff9648", true);
      } else if (e.type === "link") paint2.link(e.a, e.b);
      else if (e.type === "stop") stop(e, a);
    }
  }
  function cancel() {
    if (!draw) return;
    draw = null;
    normalButton();
    hint();
  }
  function shoot() {
    if (!draw) return;
    const aim = draw.aim;
    draw = null;
    ghost = null;
    if (!launch(round, aim)) return;
    sound.play("shot");
    releaseAt = time;
    updateStock();
    normalButton();
    if (round.stage > 0) {
      set("action", "点一下开花");
      btn.classList.add("live");
      cue(round.stage === 2 && !spentGold() ? "金灯已定住，命中就能传火" : "光圈罩住红灯，再点一下");
    } else {
      set("action", "箭已出弦");
      cue("一支箭可以穿过多盏灯");
    }
  }
  function press(source, e) {
    if (!ready || view !== "game" || pending || menu.open) return;
    if (round.projectile) {
      if (round.stage > 0) step(0, true);
      return;
    }
    if (draw?.latched) {
      shoot();
      return;
    }
    if (draw) return;
    const target = source === "field";
    if (target && (e.clientX < g.x * 0.96 || e.clientY > g.h * 0.82)) return;
    sound.enable(music);
    draw = { source, id: e?.pointerId, started: time, aim: target ? aimAt(g, e.clientX, e.clientY) : 0 };
    if (e) e.currentTarget.setPointerCapture(e.pointerId);
    sound.play("draw");
    set("receipt", "");
    until = 0;
    set("action", "松手出箭");
    cue(spentGold() ? "金灯已燃，瞄准剩下的红灯" : target ? "拖动瞄准，松手出箭" : round.stage === 0 ? "金线同时穿过两盏灯时松手" : hints[round.stage]);
  }
  function move(e) {
    if (!draw || draw.id !== e.pointerId || draw.latched) return;
    if (draw.source === "field") {
      draw.stow = e.clientX < g.x * 0.89 || e.clientY > g.h * 0.86;
      draw.aim = aimAt(g, e.clientX, e.clientY);
    } else {
      const b = btn.getBoundingClientRect();
      draw.stow = e.clientX < b.left - 14 || e.clientX > b.right + 14 || e.clientY < b.top - 32 || e.clientY > b.bottom + 20;
    }
    set("action", draw.stow ? "松手收弓" : "松手出箭");
  }
  function release(e) {
    if (!draw || draw.latched || draw.id !== e?.pointerId) return;
    if (e) move(e);
    if (draw.stow) {
      cancel();
      return;
    }
    if (draw.source !== "field" && time - draw.started < 0.15) {
      draw.latched = true;
      set("action", "点按出箭");
      cue("金线经过目标时，再点一下");
    } else shoot();
  }
  function showMenu(help = false) {
    if (menu.open || view === "end") return;
    cancel();
    set("heading", help ? "射灯诀" : "暂歇片刻");
    set("resume", view === "home" ? "知道了" : "继续射灯");
    el("rules").hidden = !help;
    el("redo").hidden = el("leave").hidden = view === "home";
    menu.showModal();
    el("resume").focus({ preventScroll: true });
  }
  function retry() {
    const attempts = tries + 1;
    begin(round.stage, hard);
    tries = attempts;
  }
  for (const [elem, src] of [[field, "field"], [btn, "button"]]) {
    elem.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || !e.isPrimary || view !== "game") return;
      e.preventDefault();
      press(src, e);
    });
    elem.addEventListener("pointermove", move);
    elem.addEventListener("pointerup", release);
    elem.addEventListener("lostpointercapture", (e) => {
      if (draw?.id === e.pointerId && !draw.latched) cancel();
    });
    elem.addEventListener("pointercancel", cancel);
    elem.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  window.addEventListener("keydown", (e) => {
    if (menu.open) return;
    if (e.key === "Escape" && view === "game") {
      e.preventDefault();
      draw ? cancel() : showMenu();
      return;
    }
    if (e.code !== "Space" || e.altKey || e.metaKey || e.ctrlKey) return;
    if (view !== "game" && document.activeElement?.tagName === "BUTTON") return;
    e.preventDefault();
    if (!e.repeat) view === "home" ? start(false) : press("key");
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "Space" && draw?.source === "key") release();
  });
  btn.onclick = (e) => {
    if (e.detail === 0) {
      press("key");
      release();
    }
  };
  el("sound").onclick = () => {
    music = !music;
    sound.enable(music);
    el("sound").setAttribute("aria-pressed", String(music));
    if (music) sound.play("hit", 2);
  };
  el("guide").onclick = () => showMenu(true);
  el("pause").onclick = () => showMenu();
  el("resume").onclick = () => menu.close();
  el("leave").onclick = el("exit").onclick = () => show("home");
  el("start").onclick = () => start(false);
  el("hard").onclick = () => start(true);
  el("again").onclick = () => won ? start(true) : retry();
  el("redo").onclick = retry;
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
  function frame(now) {
    const dt = Math.min(0.066, Math.max(0, (now - last) / 1e3));
    last = now;
    if (!menu.open) {
      time += dt;
      if (view === "game") {
        if (until && time >= until) {
          set("receipt", "");
          until = 0;
        }
        if (draw) {
          if (draw.source !== "field") draw.aim = sweep(time - draw.started);
          el("tension").style.transform = "scaleX(" + draw.aim + ")";
        }
        if (pending) {
          if (time >= pending.time) {
            if (pending.ok && round.stage < 3) begin(round.stage + 1, hard);
            else summary(pending.ok);
          }
        } else step(dt);
        const target = (round.stage + count() / goal().length) * 0.25;
        light += (target - light) * (1 - Math.exp(-dt * 5));
      }
      paint2.draw(g, { home: view === "home", round, aim: draw?.aim ?? null, ghost, time, dt, light, releasing: time - releaseAt < 0.46, won });
    }
    requestAnimationFrame(frame);
  }
  Promise.all([el("city").decode(), el("hero").decode()]).then(() => {
    ready = true;
    show("home");
    requestAnimationFrame(frame);
  }).catch(() => {
    el("error").hidden = false;
  });
})();
