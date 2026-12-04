/* skills_t34.js — Champion (ages 8-10) and Legend (ages 10-12) skills.
 * Worlds: jungle, factory, gorge (Champion); docks, fjord, citadel (Legend).
 * Concatenated after kit.js; assigns into SKILLS. Private helpers live in this IIFE.
 */
(() => {
  const Y = "#ffc94a", B = "#5ab4ff", P = "#ff6bd6", G = "#3fd18a", R = "#ff5d6c", L = "#ffffff", E = "#ffffff1f";
  const ROWC = [Y, B, G, P, "#ff8f3f", "#b57bff", R, "#7fe0d8", "#c6f36b", "#f5a3ff"];
  const f1 = v => (Math.round(v * 10) / 10).toString();
  const line = (x1, y1, x2, y2, c = L, w = 2, extra = "") => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
  const rect = (x, y, w, h, f, s = L, sw = 1.5) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
  const circ = (x, y, r, f, s = "none", sw = 0) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
  const poly = (pts, f, s = L, sw = 2) => `<polygon points="${pts.map(p => p.map(f1).join(",")).join(" ")}" fill="${f}" stroke="${s}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  const wrap = fig => `<div class="eq">${fig}</div>`;

  /* number formatting */
  const fmtN = v => v < 0 ? `−${Math.abs(v)}` : String(v);
  const sayN = v => v < 0 ? `minus ${Math.abs(v)}` : String(v);
  const fmtD = v => String(round(v, 3));
  const deg = v => `${v}°`;
  /* fractions as canonical "n/d" strings */
  const fs = (n, d) => { const g = gcd(n, d) || 1; return `${n / g}/${d / g}`; };
  const fval = s => { const [n, d] = String(s).split("/").map(Number); return n / d; };
  const fh = s => { const [n, d] = String(s).split("/"); return frac(n, d); };
  const fsay = s => { const [n, d] = String(s).split("/"); return `${n} over ${d}`; };
  const fsame = (a, b) => Math.abs(fval(a) - fval(b)) < 1e-9;

  /* 4 unique choices: ans + distractors (+ rand fallback) */
  function pick4(ans, ds, {html = v => `<span class="num">${v}</span>`, say = v => String(v), bolt = v => String(v), same = (a, b) => String(a) === String(b), rand = () => null} = {}){
    const vals = [ans];
    const ok = v => v != null && !(typeof v === "number" && !Number.isFinite(v)) && !vals.some(u => same(u, v));
    for (const d of shuffle(ds.slice())) { if (vals.length >= 4) break; if (ok(d)) vals.push(d); }
    let g = 0;
    while (vals.length < 4 && g++ < 1000) { const d = rand(); if (ok(d)) vals.push(d); }
    shuffle(vals);
    return {choices: vals.map(v => ({html: html(v), bolt: bolt(v), say: say(v), val: v})), correct: vals.findIndex(v => String(v) === String(ans)), ans};
  }
  const num4 = (ans, ds, {lo = 0, hi = Infinity, fmt = fmtN, say = sayN, step = 1, int = true} = {}) => pick4(ans,
    ds.map(v => round(v, 4)).filter(v => v >= lo && v <= hi && (!int || Number.isInteger(v))),
    {html: v => `<span class="num">${fmt(v)}</span>`, bolt: fmt, say, same: (a, b) => Math.abs(a - b) < 1e-9,
     rand: () => { const v = round(ans + (Math.random() < .5 ? -1 : 1) * ri(1, 10) * step, 4); return v >= lo && v <= hi ? v : null; }});
  const frac4 = (ans, ds, rand) => pick4(ans, ds.filter(s => { const [n, d] = String(s).split("/").map(Number); return n > 0 && d > 0; }),
    {html: fh, bolt: v => v, say: fsay, same: fsame, rand});
  const word4 = (ans, ds) => pick4(ans, ds, {html: v => `<span class="num" style="font-size:24px">${v}</span>`});
  const Q = (say, text, pic, ch, ex, extra = {}) => ({say, text, pic, ...ch, explain: {text: ex}, ...extra});
  const AX = (q, anim) => { q.explain.anim = anim; return q; };   // animated explanation (anim.js)
  const mk = s => `<mark>${s}</mark>`;

  /* ---------- figures ---------- */
  function dotArray(r, c, rowColors){
    const cell = Math.min(22, Math.floor(200 / Math.max(r, c))), w = c * cell + 12, h = r * cell + 12;
    let s = "";
    for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) s += circ(6 + j * cell + cell / 2, 6 + i * cell + cell / 2, cell * .37, rowColors ? rowColors[i % rowColors.length] : Y);
    return svg(w, h, s);
  }
  function pie(n, d, fill = Y){
    let s = "";
    const r = 70;
    for (let i = 0; i < d; i++) {
      const a0 = -Math.PI / 2 + i * 2 * Math.PI / d, a1 = a0 + 2 * Math.PI / d;
      s += `<path d="M80 80 L${f1(80 + r * Math.cos(a0))} ${f1(80 + r * Math.sin(a0))} A${r} ${r} 0 0 1 ${f1(80 + r * Math.cos(a1))} ${f1(80 + r * Math.sin(a1))}Z" fill="${i < n ? fill : E}" stroke="${L}" stroke-width="2"/>`;
    }
    return svg(160, 160, s);
  }
  // horizontal bar of d parts; fill(i) -> colour
  const barParts = (d, fill, x = 10, y = 10, w = 280, h = 40) => Array.from({length: d}, (_, i) => rect(x + i * w / d, y, w / d, h, fill(i), L, 2)).join("");
  function grid100(p, fill = Y){
    let s = "";
    for (let i = 0; i < 100; i++) s += rect(4 + (i % 10) * 16, 4 + Math.floor(i / 10) * 16, 16, 16, i < p ? fill : E, "#ffffff66", 1);
    return svg(168, 168, s);
  }
  // number line from min..max; marks: [{v, color}]
  function numberLine(min, max, {labelEvery = 5, marks = [], w = 320, arrow = null} = {}){
    const X = v => 16 + (v - min) * (w - 32) / (max - min);
    let s = line(8, 40, w - 8, 40, L, 2);
    for (let v = min; v <= max; v++) {
      const b = v % labelEvery === 0;
      s += line(X(v), b ? 31 : 35, X(v), b ? 49 : 45, L, b ? 2 : 1);
      if (b) s += T(X(v), 68, fmtN(v), 13);
    }
    if (arrow) {
      const [a, b] = arrow, yA = 22;
      s += `<path d="M${f1(X(a))} 36 Q ${f1((X(a) + X(b)) / 2)} ${yA - 14} ${f1(X(b))} 36" fill="none" stroke="${B}" stroke-width="3"/>`;
      s += circ(X(b), 36, 4, B);
    }
    for (const m of marks) s += circ(X(m.v), 40, 8, m.color || Y, "#000", 1.5);
    return svg(w, 76, s);
  }
  // arc from t1 to t2 degrees (counter-clockwise, maths convention) around (vx,vy)
  function arc(vx, vy, r, t1, t2, color = Y){
    const p = t => [vx + r * Math.cos(t * Math.PI / 180), vy - r * Math.sin(t * Math.PI / 180)];
    const [x1, y1] = p(t1), [x2, y2] = p(t2);
    return `<path d="M${f1(x1)} ${f1(y1)} A${r} ${r} 0 ${t2 - t1 > 180 ? 1 : 0} 0 ${f1(x2)} ${f1(y2)}" fill="none" stroke="${color}" stroke-width="3"/>`;
  }
  const polar = (vx, vy, r, t) => [vx + r * Math.cos(t * Math.PI / 180), vy - r * Math.sin(t * Math.PI / 180)];
  function balance(left, right){
    let s = poly([[160, 92], [146, 132], [174, 132]], "#ffffff33");
    s += line(30, 92, 290, 92, L, 4);
    s += line(80, 92, 80, 60, "#ffffff88", 2) + line(240, 92, 240, 60, "#ffffff88", 2);
    s += `<rect x="20" y="28" width="120" height="34" rx="8" fill="${B}33" stroke="${B}" stroke-width="2"/>` + T(80, 52, left, 20);
    s += `<rect x="180" y="28" width="120" height="34" rx="8" fill="${Y}33" stroke="${Y}" stroke-width="2"/>` + T(240, 52, right, 20);
    s += T(160, 84, "=", 18, Y);
    return svg(320, 140, s);
  }
  const bigExpr = (s, size = 44) => `<span class="math" style="font-size:${size}px;font-weight:900;letter-spacing:1px">${s}</span>`;

  /* ================= Times Jungle ================= */
  function timesQ(as, bLo, bHi){
    let a = pick(as), b = ri(bLo, bHi);
    if (Math.random() < .5) [a, b] = [b, a];
    const ans = a * b;
    return AX(Q(`What is ${a} times ${b}?`, `${a} × ${b} = ?`, wrap(dotArray(a, b)),
      num4(ans, [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, a + b, ans + 10, ans - 10], {lo: 0, hi: 200}),
      `${a} rows of ${b}: ${a} × ${b} = ${ans}`), {t: "groups", g: a, each: b, e: "dot", rows: true});
  }
  SKILLS.times2510 = {icon: "✖️", gen: () => timesQ([2, 5, 10], 1, 10)};
  SKILLS.times34 = {icon: "✖️", gen: () => timesQ([3, 4], 2, 10)};
  SKILLS.times6789 = {icon: "✖️", gen: () => timesQ([6, 7, 8, 9], 3, 10)};
  SKILLS.divide = {icon: "➗", gen(){
    const a = ri(2, 9), b = ri(2, 10), t = a * b;
    return AX(Q(`What is ${t} divided by ${a}?`, `${t} ÷ ${a} = ?`, wrap(dotArray(a, b, ROWC)),
      num4(b, [b + 1, b - 1, a, t - a, b + 2], {lo: 1, hi: 100}),
      `${t} split into ${a} equal rows = ${b} each. ${t} ÷ ${a} = ${b}`),
      t <= 40 ? {t: "share", n: t, k: a, e: "dot"} : {t: "groups", g: a, each: b, e: "dot", rows: true});
  }};
  SKILLS.missingFactor = {icon: "❓", gen(){
    const a = ri(3, 9), b = ri(2, 10), t = a * b;
    return {...Q(`What times ${a} makes ${t}?`, `? × ${a} = ${t}`,
      eq(slot(), op("×"), bigExpr(a), op("="), bigExpr(t)),
      num4(b, [b + 1, b - 1, t - a, a, b + 2, t + a], {lo: 1, hi: 200}),
      `${b} × ${a} = ${t}, so ? = ${b}  (${t} ÷ ${a} = ${b})`),
      explain: {fill: `<span class="num">${b}</span>`, text: `${b} × ${a} = ${t}, so ? = ${b}  (${t} ÷ ${a} = ${b})`,
        anim: {t: "groups", g: b, each: a, e: "dot", rows: true}}};
  }};
  SKILLS.mult2d = {icon: "🧮", gen(){
    let a; do a = ri(12, 49); while (a % 10 === 0);
    const b = ri(3, 9), tens = a - a % 10, ones = a % 10, ans = a * b;
    const W = 280, wt = Math.max(150, W * tens / a), wo = W - wt;
    let s = rect(30, 30, wt, 90, `${Y}33`, Y, 2) + rect(30 + wt, 30, wo, 90, `${B}33`, B, 2);
    s += T(30 + wt / 2, 22, tens, 15) + T(30 + wt + wo / 2, 22, ones, 15) + T(16, 80, b, 16);
    s += T(30 + wt / 2, 81, `${tens}×${b}`, 18, Y) + T(30 + wt + wo / 2, 81, `${ones}×${b}`, 16, B);
    return AX(Q(`What is ${a} times ${b}?`, `${a} × ${b} = ?`, wrap(svg(320, 130, s)),
      num4(ans, [ans + 10, ans - 10, tens * b + ones, ans + b, ans - b, ans + 100], {lo: 1, hi: 1000}),
      `${tens}×${b} + ${ones}×${b} = ${tens * b} + ${ones * b} = ${ans}`), {t: "steps",
      lines: [`${a} = ${tens} + ${ones}`, `${tens} × ${b} = ${mk(tens * b)}`, `${ones} × ${b} = ${mk(ones * b)}`, `${tens * b} + ${ones * b} = ${mk(ans)}`],
      say: [`Split ${a} into ${tens} and ${ones}.`, `${tens} times ${b} is ${tens * b}.`, `${ones} times ${b} is ${ones * b}.`, `Add them: ${ans}.`]});
  }};

  /* ================= Fraction Factory ================= */
  SKILLS.fracShade = {icon: "🍕", gen(){
    const d = pick([2, 3, 4, 5, 6, 8]), n = ri(1, d - 1), ans = `${n}/${d}`;
    const fig = Math.random() < .5 ? pie(n, d) : svg(300, 60, barParts(d, i => i < n ? Y : E));
    return AX(Q("What fraction is shaded?", "What fraction is shaded?", wrap(fig),
      frac4(ans, [`${d - n}/${d}`, `${n}/${d - n}`, `${d}/${n}`, `${n}/${d + 1}`, `${n + 1}/${d}`, `${n - 1}/${d}`], () => `${ri(1, 9)}/${ri(2, 10)}`),
      `${n} of ${d} equal parts are shaded: ${n}/${d}`), {t: "bars", rows: [{parts: d, shade: [n]}]});
  }};
  SKILLS.fracOfSet = {icon: "🍰", gen(){
    const k = pick([2, 3, 4, 5]), g = ri(2, 5), N = k * g, m = ri(1, k - 1), ans = m * g;
    return AX(Q(`What is ${m} over ${k} of ${N}?`, `${m}/${k} of ${N} = ?`, wrap(dotArray(k, g, ROWC)),
      num4(ans, [g, N - ans, ans + g, ans + 1, ans - 1, N / m], {lo: 1, hi: 60}),
      m === 1 ? `${N} ÷ ${k} = ${g}` : `${N} ÷ ${k} = ${g}, then ${g} × ${m} = ${ans}`), {t: "share", n: N, k, e: "dot", take: m});
  }};
  SKILLS.fracCompare = {icon: "⚖️", gen(){
    let fr;
    if (Math.random() < .5) { const d = ri(5, 12); fr = shuffle(range(1, d - 1)).slice(0, 4).map(n => `${n}/${d}`); }
    else { const n = ri(1, 3); fr = shuffle(range(n + 1, 12)).slice(0, 4).map(d => `${n}/${d}`); }
    const sorted = fr.slice().sort((a, b) => fval(a) - fval(b)), ans = sorted[3];
    let s = "";
    fr.forEach((f, i) => { const [n, d] = f.split("/").map(Number); s += T(30, 30 + i * 38, f, 16) + barParts(d, j => j < n ? ROWC[i] : E, 60, 12 + i * 38, 250, 28); });
    return AX(Q("Which fraction is the biggest?", "Which is biggest?", wrap(svg(320, 160, s)),
      frac4(ans, fr.filter(f => f !== ans), () => null),
      sorted.join(" < ")), {t: "race", want: "max", items: fr.map(f => ({html: fh(f), v: fval(f), say: fsay(f)}))});
  }};
  SKILLS.fracEquiv = {icon: "🟰", gen(){
    const b = pick([2, 3, 4, 5, 6]); let a; do a = ri(1, b - 1); while (gcd(a, b) !== 1);
    const k = ri(2, 4), D = b * k, ans = `${a * k}/${D}`;
    const s = barParts(b, i => i < a ? Y : E, 10, 8, 280, 34) + barParts(D, () => E, 10, 54, 280, 34);
    return AX(Q(`${a} over ${b} is the same as what over ${D}?`, `${a}/${b} = ?/${D}`, wrap(svg(300, 96, s)),
      frac4(ans, [a * k + 1, a * k - 1, a + k, a * k + 2, a * k - 2, a * k + a, a + D - b].filter(x => x >= 1 && x <= D).map(x => `${x}/${D}`), () => `${ri(1, D)}/${D}`),
      `${a}/${b} = ${a * k}/${D}  (× ${k} top and bottom)`),
      {t: "bars", rows: [{parts: b, shade: [a]}, {parts: D, shade: [a * k], say: `${a * k} out of ${D}. The same amount!`}]});
  }};
  SKILLS.fracAdd = {icon: "➕", gen(){
    const d = ri(4, 12), n1 = ri(1, d - 2), n2 = ri(1, d - 1 - n1), ans = `${n1 + n2}/${d}`;
    return AX(Q(`What is ${n1} over ${d} plus ${n2} over ${d}?`, `${n1}/${d} + ${n2}/${d} = ?`,
      wrap(svg(300, 60, barParts(d, i => i < n1 ? Y : i < n1 + n2 ? B : E))),
      frac4(ans, [`${n1 + n2}/${2 * d}`, `${n1 + n2 + 1}/${d}`, `${n1 + n2 - 1}/${d}`, `${n1 * n2}/${d}`, `${n1 + n2}/${d + 1}`], () => `${ri(1, d)}/${d}`),
      `${n1}/${d} + ${n2}/${d} = ${n1 + n2}/${d}  (add the tops, keep the bottom)`), {t: "bars", rows: [{parts: d, shade: [n1, n2]}]});
  }};
  SKILLS.fracLine = {icon: "📏", gen(){
    const d = pick([3, 4, 5, 6, 8, 10]), n = ri(1, d - 1), ans = `${n}/${d}`;
    const X = i => 20 + i * 280 / d;
    let s = line(10, 40, 310, 40, L, 3);
    for (let i = 0; i <= d; i++) s += line(X(i), 28, X(i), 52, L, i === 0 || i === d ? 3 : 2);
    s += T(X(0), 74, "0", 16) + T(X(d), 74, "1", 16) + circ(X(n), 40, 9, Y, "#000", 1.5);
    return AX(Q("What fraction is at the dot?", "What fraction is the dot?", wrap(svg(320, 82, s)),
      frac4(ans, [`${n + 1}/${d}`, `${n - 1}/${d}`, `${n}/${d + 1}`, `${n}/${d - 1}`, `${d - n}/${d}`, `${d}/${n}`].filter(f => fval(f) > 0), () => `${ri(1, d + 2)}/${d + 2}`),
      `0 to 1 is cut into ${d} parts; the dot is ${n} parts along: ${n}/${d}`),
      {t: "bars", rows: [{parts: d, shade: [n], say: `The dot is ${n} parts along, out of ${d}.`}]});
  }};

  /* ================= Geo Gorge ================= */
  function gridRect(w, h, unit, {cells = true, fill = `${G}55`} = {}){
    let s = rect(30, 14, w * unit, h * unit, fill, L, 3);
    if (cells) {
      for (let i = 1; i < w; i++) s += line(30 + i * unit, 14, 30 + i * unit, 14 + h * unit, "#ffffff77", 1);
      for (let j = 1; j < h; j++) s += line(30, 14 + j * unit, 30 + w * unit, 14 + j * unit, "#ffffff77", 1);
    }
    return s;
  }
  SKILLS.perimeter = {icon: "🔲", gen(){
    const w = ri(3, 9), h = ri(2, 6), u = Math.min(28, 250 / w, 130 / h), ans = 2 * (w + h);
    let s = gridRect(w, h, u, {fill: "#ffffff10"}) + T(30 + w * u / 2, 14 + h * u + 20, `${w} cm`, 15) + T(16, 14 + h * u / 2 + 5, `${h}`, 15, L, "middle");
    return AX(Q("What is the perimeter? Go all the way around.", "Perimeter in cm?", wrap(svg(320, h * u + 40, s)),
      num4(ans, [w * h, w + h, 2 * w + h, w + 2 * h, ans + 2, ans - 2], {lo: 1}),
      `${w} + ${h} + ${w} + ${h} = ${ans} cm`), {t: "walk", w, h, unit: " cm"});
  }};
  SKILLS.areaCount = {icon: "🟩", gen(){
    const w = ri(3, 8), h = ri(2, 6), u = Math.min(30, 250 / w, 140 / h), ans = w * h;
    return AX(Q("How many squares cover the shape?", "Area in squares?", wrap(svg(320, h * u + 24, gridRect(w, h, u))),
      num4(ans, [2 * (w + h), ans + w, ans - h, w + h, ans + 1, ans - 1], {lo: 1}),
      `${h} rows of ${w} squares = ${h} × ${w} = ${ans}`), {t: "groups", g: h, each: w, e: "🟩", rows: true});
  }};
  SKILLS.areaLW = {icon: "📐", gen(){
    const w = ri(4, 15), h = ri(3, 12), u = Math.min(250 / w, 130 / h), ans = w * h;
    let s = gridRect(w, h, u, {cells: false}) + T(30 + w * u / 2, 14 + h * u + 20, `${w} cm`, 15) + T(16, 14 + h * u / 2 + 5, `${h}`, 15);
    return AX(Q("What is the area of the rectangle?", "Area in cm²?", wrap(svg(320, h * u + 40, s)),
      num4(ans, [2 * (w + h), w + h, w * (h - 1), (w + 1) * h, ans + 10, ans - 10], {lo: 1}),
      `${w} × ${h} = ${ans} cm²`), {t: "groups", g: h, each: w, e: "🟩", rows: true});
  }};
  SKILLS.angleType = {icon: "📐", gen(){
    const type = pick(["acute", "right", "obtuse", "straight"]);
    const th = {acute: 5 * ri(3, 16), right: 90, obtuse: 5 * ri(20, 34), straight: 180}[type];
    const rot = ri(-20, 20), vx = 160, vy = 120;
    let s = line(vx, vy, ...polar(vx, vy, 130, 0), L, 4) + line(vx, vy, ...polar(vx, vy, 130, th), L, 4);
    if (type === "right") { const a = polar(vx, vy, 22, 0), c = polar(vx, vy, 22, 90); s += poly([[vx, vy], a, [a[0], c[1]], c], "none", Y, 3); }
    else s += arc(vx, vy, 34, 0, th);
    s += circ(vx, vy, 5, Y);
    const rule = {acute: "less than 90°", right: "exactly 90°", obtuse: "between 90° and 180°", straight: "exactly 180°"}[type];
    return AX(Q("What kind of angle is this?", "What kind of angle?", wrap(svg(320, 150, `<g transform="rotate(${-rot} ${vx} ${vy})">${s}</g>`)),
      word4(type, ["acute", "right", "obtuse", "straight"].filter(t => t !== type)),
      `${th}° is ${rule}, so it is ${type}`), {t: "angle", deg: th});
  }};
  const FOOD = {"🍎": "apples", "🍌": "bananas", "🍓": "strawberries", "🐟": "fish", "🥕": "carrots", "🍪": "cookies", "🍩": "donuts"};
  SKILLS.pictograph = {icon: "📊", gen(){
    const cats = shuffle(Object.keys(FOOD)).slice(0, 4), k = pick([2, 5]);
    let icons = cats.map(() => ri(1, 6));
    while (new Set(icons).size < 3) icons = cats.map(() => ri(1, 6));
    const counts = icons.map(i => i * k);
    let s = T(300, 18, `⭐ = ${k}`, 15, Y, "end");
    cats.forEach((c, i) => { s += T(20, 50 + i * 32, c, 22); for (let j = 0; j < icons[i]; j++) s += T(55 + j * 30, 50 + i * 32, "⭐", 20); });
    const fig = wrap(svg(320, 168, s));
    const i = ri(0, 3);
    if (Math.random() < .5) {
      return AX(Q(`How many ${FOOD[cats[i]]}? Each star means ${k}.`, `How many ${cats[i]}?`, fig,
        num4(counts[i], [icons[i], counts[i] + k, counts[i] - k, counts[i] + 1], {lo: 1}),
        `${icons[i]} stars × ${k} = ${counts[i]}`), {t: "groups", g: icons[i], each: k, e: cats[i]});
    }
    let j; do j = ri(0, 3); while (icons[j] === icons[i]);
    const [a, b] = icons[i] > icons[j] ? [i, j] : [j, i], diff = counts[a] - counts[b];
    return AX(Q(`How many more ${FOOD[cats[a]]} than ${FOOD[cats[b]]}?`, `${cats[a]} − ${cats[b]} = ?`, fig,
      num4(diff, [counts[a] + counts[b], icons[a] - icons[b], diff + k, diff - k, counts[a]], {lo: 1}),
      `${counts[a]} − ${counts[b]} = ${diff}`), {t: "steps",
      lines: [`${cats[a]} ${icons[a]} ⭐ × ${k} = ${mk(counts[a])}`, `${cats[b]} ${icons[b]} ⭐ × ${k} = ${mk(counts[b])}`, `${counts[a]} − ${counts[b]} = ${mk(diff)}`],
      say: [`${icons[a]} stars times ${k} is ${counts[a]} ${FOOD[cats[a]]}.`, `${icons[b]} stars times ${k} is ${counts[b]} ${FOOD[cats[b]]}.`, `${counts[a]} minus ${counts[b]} is ${diff}.`]});
  }};
  SKILLS.compoundArea = {icon: "🧩", gen(){
    const W = ri(6, 12), H = ri(5, 10), w = ri(2, W - 3), h = ri(2, H - 3), ans = W * H - w * h;
    const u = Math.min(240 / W, 140 / H), X = x => 40 + x * u, Yy = y => 12 + y * u;
    let s = poly([[X(0), Yy(0)], [X(W - w), Yy(0)], [X(W - w), Yy(h)], [X(W), Yy(h)], [X(W), Yy(H)], [X(0), Yy(H)]], `${G}44`, L, 3);
    s += line(X(W - w), Yy(h), X(W), Yy(0), "none") + `<rect x="${f1(X(W - w))}" y="${f1(Yy(0))}" width="${f1(w * u)}" height="${f1(h * u)}" fill="none" stroke="#ffffff55" stroke-dasharray="5 4"/>`;
    s += T(X(W / 2), Yy(H) + 20, W, 15) + T(24, Yy(H / 2) + 5, H, 15) + T(X(W - w / 2), Yy(h) + 18, w, 14, Y) + T(X(W - w) - 12, Yy(h / 2) + 5, h, 14, Y);
    return AX(Q("What is the area of this shape? The dashed corner is cut away.", "Area of the shape?", wrap(svg(320, H * u + 38, s)),
      num4(ans, [W * H, W * H + w * h, 2 * (W + H), ans + w, ans - h, (W - w) * H], {lo: 1}),
      `${W}×${H} − ${w}×${h} = ${W * H} − ${w * h} = ${ans}`), {t: "steps",
      lines: [`Big: ${W} × ${H} = ${mk(W * H)}`, `Cut: ${w} × ${h} = ${mk(w * h)}`, `${W * H} − ${w * h} = ${mk(ans)}`],
      say: [`The whole big rectangle is ${W} times ${H}, ${W * H}.`, `The cut corner is ${w} times ${h}, ${w * h}.`, `Take it away: ${ans}.`]});
  }};

  /* ================= Decimal Docks ================= */
  SKILLS.tenths = {icon: "🔟", gen(){
    const n = ri(1, 9), whole = Math.random() < .35 ? 1 : 0, ans = round(whole + n / 10, 1);
    let s = whole ? barParts(10, () => Y, 10, 8, 280, 30) : "";
    s += barParts(10, i => i < n ? Y : E, 10, whole ? 50 : 8, 280, 30);
    return AX(Q("What decimal is shaded? Each bar is one whole.", "Decimal shaded?", wrap(svg(300, whole ? 90 : 48, s)),
      num4(ans, [whole + n, round(whole + n / 100, 2), round(whole + (10 - n) / 10, 1), round(ans + .1, 1), round(ans - .1, 1), round(ans + 1, 1)], {lo: .01, fmt: fmtD, say: fmtD, step: .1, int: false}),
      `${whole ? "1 whole and " : ""}${n} tenths = ${fmtD(ans)}`),
      {t: "bars", rows: [...(whole ? [{parts: 10, shade: [10], label: "1", say: "One whole."}] : []), {parts: 10, shade: [n], say: `${n} tenths.`}]});
  }};
  SKILLS.decCompare = {icon: "🔍", gen(){
    const Bv = round(ri(3, 9) / 10, 1), Bi = Math.round(Bv * 100), set = new Set([Bv]);
    set.add(round((Bi - 10 + ri(1, 9)) / 100, 2));
    set.add(round((Bi - 10 + ri(1, 9)) / 100 + ri(1, 9) / 1000, 3));
    let g = 0;
    while (set.size < 4 && g++ < 100) set.add(round(ri(5, Bi - 1) / 100, pick([1, 2])));
    const vals = [...set].filter(v => v > 0 && v <= Bv).slice(0, 4), sorted = vals.slice().sort((a, b) => b - a);
    let s = line(10, 30, 310, 30, L, 2);
    for (let i = 0; i <= 10; i++) s += line(10 + i * 30, i % 5 ? 24 : 20, 10 + i * 30, i % 5 ? 36 : 40, L, i % 5 ? 1 : 2);
    s += T(10, 58, "0", 13) + T(160, 58, "0.5", 13) + T(310, 58, "1", 13);
    return AX(Q("Which number is the biggest?", "Which is biggest?", wrap(svg(320, 64, s)),
      num4(Bv, vals.filter(v => v !== Bv), {lo: 0, fmt: fmtD, say: fmtD, int: false, step: .01}),
      sorted.map(fmtD).join(" > ") + "  (compare tenths first)"), {t: "race", want: "max", items: vals.map(v => ({html: fmtD(v), v}))});
  }};
  SKILLS.decAdd = {icon: "➕", gen(){
    const a = round(ri(11, 99) / 10, 1), bdp = pick([1, 2]), b = bdp === 1 ? round(ri(11, 99) / 10, 1) : round(ri(101, 999) / 100, 2), ans = round(a + b, 2);
    const dp = Math.max(1, bdp), fa = a.toFixed(dp), fb = b.toFixed(dp);
    const mono = (x, y, s) => `<text x="${x}" y="${y}" font-size="30" fill="#fff" text-anchor="end" font-weight="800" font-family="ui-monospace,Menlo,monospace">${s}</text>`;
    const s = mono(220, 40, fa) + mono(220, 80, fb) + T(110, 80, "+", 30, Y) + line(100, 94, 230, 94, L, 3) + mono(220, 128, "?");
    const Ah = Math.round(a * 100), Bh = Math.round(b * 100), wa = Math.floor(Ah / 100), wb = Math.floor(Bh / 100);
    const pa = ((Ah % 100) / 100).toFixed(dp), pb = ((Bh % 100) / 100).toFixed(dp), ps = round((Ah % 100 + Bh % 100) / 100, 2).toFixed(dp);
    return AX(Q(`What is ${fmtD(a)} plus ${fmtD(b)}?`, `${fmtD(a)} + ${fmtD(b)} = ?`, wrap(svg(320, 138, s)),
      num4(ans, [round(ans + .1, 2), round(ans - .1, 2), round(ans + 1, 2), round(ans - 1, 2), round(ans + .01, 2)], {lo: .01, fmt: fmtD, say: fmtD, int: false, step: .1}),
      `Line up the points: ${fa} + ${fb} = ${ans.toFixed(dp)}`), {t: "steps",
      lines: [`${fa} + ${fb}`, `${wa} + ${wb} = ${mk(wa + wb)}`, `${pa} + ${pb} = ${mk(ps)}`, `${wa + wb} + ${ps} = ${mk(ans.toFixed(dp))}`],
      say: [`Line up the points.`, `Wholes: ${wa} plus ${wb} is ${wa + wb}.`, `Parts: ${pa} plus ${pb} is ${ps}.`, `Together: ${fmtD(ans)}.`]});
  }};
  SKILLS.percentGrid = {icon: "💯", gen(){
    const p = ri(5, 95);
    return AX(Q("What percent is shaded?", "Percent shaded?", wrap(grid100(p)),
      num4(p, [100 - p, p + 10, p - 10, p + 1, p - 1], {lo: 1, hi: 100, fmt: v => `${v}%`, say: v => `${v} percent`}),
      `${p} of 100 squares = ${p}%`), {t: "grid", shade: p, label: `${p}%`});
  }};
  SKILLS.percentOf = {icon: "🏷️", gen(){
    const p = pick([10, 20, 25, 30, 40, 50, 75]);
    const parts = (p === 25 || p === 75) ? 4 : 10, N = parts === 4 ? 4 * ri(2, 25) : 10 * ri(2, 20), ans = p * N / 100, sh = p / (100 / parts);
    let s = T(150, 18, N, 18) + line(10, 26, 290, 26, "#ffffff88", 1) + barParts(parts, i => i < sh ? Y : E, 10, 32, 280, 36);
    return AX(Q(`What is ${p} percent of ${N}?`, `${p}% of ${N} = ?`, wrap(svg(300, 76, s)),
      num4(ans, [N - ans, p, ans * 2, ans / 2, ans + 10, N / parts], {lo: 1}),
      `${N} ÷ ${parts} = ${N / parts}, × ${sh} = ${ans}`),
      {t: "bars", rows: [{parts, shade: [sh], partLabel: N / parts, intro: `Cut ${N} into ${parts} equal parts.`, label: String(ans), say: `${N} cut into ${parts} parts is ${N / parts} each. ${sh} parts make ${ans}.`}]});
  }};
  const FDP = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10]];
  SKILLS.fdp = {icon: "🔄", gen(){
    const [n, d] = pick(FDP), pct = 100 * n / d, dec = round(n / d, 2), fstr = `${n}/${d}`, an = {t: "grid", shade: pct, label: `${pct}%`};
    const mode = pick(["f2p", "d2f", "p2d"]), pic = c => `<div class="eq">${grid100(pct)}${c}</div>`;
    if (mode === "f2p") return AX(Q(`${n} over ${d} is what percent?`, `${n}/${d} = ?%`, pic(frac(n, d)),
      num4(pct, [...FDP.map(([a, b]) => 100 * a / b), n * 10, d * 10, pct + 5], {lo: 1, hi: 100, fmt: v => `${v}%`, say: v => `${v} percent`}),
      `${n}/${d} = ${pct}/100 = ${pct}%`), an);
    if (mode === "d2f") return AX(Q(`${fmtD(dec)} is which fraction?`, `${fmtD(dec)} = which fraction?`, pic(bigExpr(fmtD(dec))),
      frac4(fstr, [...FDP.map(([a, b]) => `${a}/${b}`), `${Math.round(dec * 10)}/100`, `1/${Math.round(dec * 10) || 3}`], () => null),
      `${fmtD(dec)} = ${pct}/100 = ${fstr}`), an);
    return AX(Q(`${pct} percent is which decimal?`, `${pct}% = which decimal?`, pic(bigExpr(`${pct}%`)),
      num4(dec, [pct, round(pct / 1000, 3), ...FDP.map(([a, b]) => round(a / b, 2))], {lo: 0, fmt: fmtD, say: fmtD, int: false, step: .1}),
      `${pct}% = ${pct} ÷ 100 = ${fmtD(dec)}`), an);
  }};

  /* ================= Frostfire Fjord ================= */
  SKILLS.negLine = {icon: "🌡️", gen(){
    let n = ri(-10, 10); if (n === 0 || (n > 0 && Math.random() < .6)) n = -ri(1, 10);
    const choices = num4(n, [-n, n + 1, n - 1, n + 2, n - 2], {lo: -10, hi: 10});
    if (Math.random() < .5) {
      return AX(Q("What number is at the dot?", "Number at the dot?", wrap(numberLine(-10, 10, {marks: [{v: n}]})), choices,
        `The dot is ${Math.abs(n)} ${n < 0 ? "left" : "right"} of 0, so it is ${fmtN(n)}`), {t: "hop", lo: -10, hi: 10, start: 0, hops: [n]});
    }
    const Yv = v => 160 - (v + 10) * 7;
    let s = `<rect x="140" y="12" width="24" height="152" rx="12" fill="#ffffff18" stroke="${L}" stroke-width="2"/>` + circ(152, 172, 16, R);
    s += rect(146, Yv(n), 12, 172 - Yv(n), R, "none", 0);
    for (let v = -10; v <= 10; v++) { const b = v % 5 === 0; s += line(166, Yv(v), b ? 180 : 174, Yv(v), L, b ? 2 : 1); if (b) s += T(186, Yv(v) + 5, `${fmtN(v)}°`, 13, L, "start"); }
    return AX(Q("What temperature does it show?", "Temperature in °C?", wrap(svg(320, 192, s)), choices,
      `The red line stops at ${fmtN(n)}°C`), {t: "hop", lo: -10, hi: 10, start: 0, hops: [n], unit: "°"});
  }};
  SKILLS.intAddSub = {icon: "↔️", gen(){
    let a, b, opr, ans;
    do { a = ri(-9, 9); b = ri(-9, 9); opr = pick(["+", "−"]); ans = opr === "+" ? a + b : a - b; } while (!a || !b || Math.abs(ans) > 15);
    const bs = b < 0 ? `(−${-b})` : String(b), move = opr === "+" ? b : -b;
    return AX(Q(`What is ${sayN(a)} ${opr === "+" ? "plus" : "minus"} ${sayN(b)}?`, `${fmtN(a)} ${opr} ${bs} = ?`,
      wrap(numberLine(-15, 15, {marks: [{v: a}], arrow: [a, a + move]})),
      num4(ans, [-ans, opr === "+" ? a - b : a + b, ans + 1, ans - 1, ans + 2], {lo: -30, hi: 30}),
      `Start at ${fmtN(a)}, move ${Math.abs(move)} ${move < 0 ? "left" : "right"}: ${fmtN(ans)}${opr === "−" && b < 0 ? " (minus a negative = plus)" : ""}`),
      {t: "hop", lo: -15, hi: 15, start: a, hops: [move]});
  }};
  SKILLS.coords = {icon: "📍", gen(){
    const x = pick([-1, 1]) * ri(1, 5), y = pick([-1, 1]) * ri(1, 5), u = 16, cx = 160, cy = 96;
    const c = (a, b) => `(${fmtN(a)}, ${fmtN(b)})`;
    let s = "";
    for (let i = -5; i <= 5; i++) { s += line(cx + i * u, cy - 5 * u, cx + i * u, cy + 5 * u, "#ffffff22", 1) + line(cx - 5 * u, cy + i * u, cx + 5 * u, cy + i * u, "#ffffff22", 1); }
    s += line(cx - 5.6 * u, cy, cx + 5.6 * u, cy, L, 2) + line(cx, cy - 5.6 * u, cx, cy + 5.6 * u, L, 2);
    for (let i = -5; i <= 5; i += 5) if (i) { s += T(cx + i * u, cy + 16, fmtN(i), 11) + T(cx - 10, cy - i * u + 4, fmtN(i), 11, L, "end"); }
    s += T(cx + 5.6 * u + 8, cy + 4, "x", 13, Y) + T(cx, cy - 5.6 * u - 2, "y", 13, Y) + circ(cx + x * u, cy - y * u, 6, Y, "#000", 1.5);
    const ans = c(x, y);
    return AX(Q("What are the coordinates of the dot?", "Coordinates of the dot?", wrap(svg(320, 192, s)),
      pick4(ans, [c(y, x), c(-x, y), c(x, -y), c(x + 1, y), c(x, y + 1), c(-y, -x)], {html: v => `<span class="num" style="font-size:26px">${v}</span>`, say: v => v.replace(/−/g, "minus ")}),
      `Across ${fmtN(x)} on x, then ${y > 0 ? "up" : "down"} ${Math.abs(y)} on y: ${ans}`), {t: "coord", x, y, r: 5});
  }};
  SKILLS.angleLine = {icon: "📏", gen(){
    const a = 5 * ri(5, 31), x = 180 - a, vx = 160, vy = 130, knownRight = Math.random() < .5;
    const t = knownRight ? a : x; // ray angle from the right-hand side
    let s = line(20, vy, 300, vy, L, 4) + line(vx, vy, ...polar(vx, vy, 115, t), L, 4) + circ(vx, vy, 5, Y);
    s += arc(vx, vy, 30, 0, t, knownRight ? Y : B) + arc(vx, vy, 40, t, 180, knownRight ? B : Y);
    const pr = polar(vx, vy, 62, t / 2), pl = polar(vx, vy, 66, (t + 180) / 2);
    s += T(pr[0], pr[1] + 5, knownRight ? `${a}°` : "x", 16, knownRight ? Y : B) + T(pl[0], pl[1] + 5, knownRight ? "x" : `${a}°`, 16, knownRight ? B : Y);
    return AX(Q("Angles on a straight line make 180. What is x?", "Find angle x", wrap(svg(320, 150, s)),
      num4(x, [360 - a, 90 - a, a, x + 10, x - 10], {lo: 1, hi: 359, fmt: deg, say: v => `${v} degrees`}),
      `180° − ${a}° = ${x}°`), {t: "angle", deg: x, line: a});
  }};
  SKILLS.triangleAngle = {icon: "🔺", gen(){
    let A, Bv, C; do { A = 5 * ri(6, 16); Bv = 5 * ri(6, 16); C = 180 - A - Bv; } while (C < 20);
    const rad = d => d * Math.PI / 180, Lb = 100, t = Lb * Math.sin(rad(Bv)) / Math.sin(rad(A + Bv));
    let pts = [[0, 0], [Lb, 0], [t * Math.cos(rad(A)), t * Math.sin(rad(A))]];
    const minX = Math.min(...pts.map(p => p[0])), maxX = Math.max(...pts.map(p => p[0])), maxY = Math.max(...pts.map(p => p[1]));
    const k = Math.min(260 / (maxX - minX), 140 / maxY);
    pts = pts.map(([px, py]) => [30 + (px - minX) * k, 160 - py * k]);
    const cen = [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3];
    const lab = (p, s, c) => { const dx = cen[0] - p[0], dy = cen[1] - p[1], m = Math.hypot(dx, dy) || 1, q = Math.min(34, m * .55); return T(p[0] + dx / m * q, p[1] + dy / m * q + 5, s, 15, c); };
    const s = poly(pts, `${P}33`, L, 3) + lab(pts[0], `${A}°`, Y) + lab(pts[1], `${Bv}°`, Y) + lab(pts[2], "?", B);
    return AX(Q("A triangle's angles add up to 180. What is the missing angle?", "Missing angle?", wrap(svg(320, 176, s)),
      num4(C, [360 - A - Bv, A + Bv, C + 10, C - 10, 90 - C], {lo: 1, hi: 359, fmt: deg, say: v => `${v} degrees`}),
      `180° − ${A}° − ${Bv}° = ${C}°`), {t: "steps",
      lines: [`${A}° + ${Bv}° = ${mk(A + Bv + "°")}`, `180° − ${A + Bv}° = ${mk(C + "°")}`],
      say: [`Add the two we know: ${A} plus ${Bv} is ${A + Bv}.`, `All three make 180. 180 minus ${A + Bv} is ${C} degrees.`]});
  }};
  SKILLS.volume = {icon: "🧊", gen(){
    const l = ri(2, 8), w = ri(2, 6), h = ri(2, 6), ans = l * w * h;
    const u = Math.min(250 / (l + .55 * w), 150 / (h + .35 * w)), dx = .55 * w * u, dy = .35 * w * u, x0 = 22, y0 = 175;
    const fr = [[x0, y0], [x0 + l * u, y0], [x0 + l * u, y0 - h * u], [x0, y0 - h * u]];
    let s = poly([fr[3], fr[2], [fr[2][0] + dx, fr[2][1] - dy], [fr[3][0] + dx, fr[3][1] - dy]], `${B}66`) +
      poly([fr[1], [fr[1][0] + dx, fr[1][1] - dy], [fr[2][0] + dx, fr[2][1] - dy], fr[2]], `${B}44`) + poly(fr, `${B}88`);
    for (let i = 1; i < l; i++) s += line(x0 + i * u, y0, x0 + i * u, y0 - h * u, "#ffffff55", 1);
    for (let j = 1; j < h; j++) s += line(x0, y0 - j * u, x0 + l * u, y0 - j * u, "#ffffff55", 1);
    s += T(x0 + l * u / 2, y0 + 18, l, 15) + T(x0 - 10, y0 - h * u / 2 + 5, h, 15) + T(fr[1][0] + dx / 2 + 12, fr[1][1] - dy / 2 + 5, w, 15, Y);
    return AX(Q("How many unit cubes fill the box?", "Volume in cubes?", wrap(svg(320, 196, s)),
      num4(ans, [l + w + h, l * w, 2 * (l * w + l * h + w * h), ans + l * w, ans - l * w, l * w * (h + 1)], {lo: 1}),
      `${l} × ${w} × ${h} = ${ans}`), {t: "groups", g: h, each: l * w, e: "🧊", label: () => `${l}×${w}`});
  }};

  /* ================= Algebra Citadel ================= */
  const speakExpr = s => s.replace(/×/g, " times ").replace(/÷/g, " divided by ").replace(/−/g, " minus ").replace(/\+/g, " plus ").replace(/\(/g, " bracket ").replace(/\)/g, " close bracket ");
  SKILLS.orderOps = {icon: "🧮", gen(){
    let expr, ans, wrong, ex, ln;
    for (;;) {
      const a = ri(2, 20), b = ri(2, 9), c = ri(2, 9), d = ri(1, 9), f = ri(0, 4);
      if (f === 0) { expr = `${a} + ${b} × ${c}`; ans = a + b * c; wrong = (a + b) * c; ex = `${b} × ${c} = ${b * c} first, then ${a} + ${b * c} = ${ans}`; ln = [`${b} × ${c} = ${mk(b * c)}`, `${a} + ${b * c} = ${mk(ans)}`]; }
      else if (f === 1) { if (d >= a * b) continue; expr = `${a} × ${b} − ${d}`; ans = a * b - d; wrong = a * (b - d); ex = `${a} × ${b} = ${a * b} first, then − ${d} = ${ans}`; ln = [`${a} × ${b} = ${mk(a * b)}`, `${a * b} − ${d} = ${mk(ans)}`]; }
      else if (f === 2) { expr = `(${a} + ${b}) × ${c}`; ans = (a + b) * c; wrong = a + b * c; ex = `Brackets first: ${a} + ${b} = ${a + b}, then × ${c} = ${ans}`; ln = [`${a} + ${b} = ${mk(a + b)}`, `${a + b} × ${c} = ${mk(ans)}`]; }
      else if (f === 3) { const k = ri(2, 6), bb = c * k; if (k > a) continue; expr = `${a} − ${bb} ÷ ${c}`; ans = a - k; wrong = Number.isInteger((a - bb) / c) ? (a - bb) / c : a + k; ex = `${bb} ÷ ${c} = ${k} first, then ${a} − ${k} = ${ans}`; ln = [`${bb} ÷ ${c} = ${mk(k)}`, `${a} − ${k} = ${mk(ans)}`]; }
      else { if (d > a + b * c) continue; expr = `${a} + ${b} × ${c} − ${d}`; ans = a + b * c - d; wrong = (a + b) * c - d; ex = `${b} × ${c} = ${b * c}, then ${a} + ${b * c} − ${d} = ${ans}`; ln = [`${b} × ${c} = ${mk(b * c)}`, `${a} + ${b * c} − ${d} = ${mk(ans)}`]; }
      if (wrong !== ans) break;
    }
    return AX(Q(`Work it out: ${speakExpr(expr)}`, "Work it out", eq(bigExpr(expr, 40)),
      num4(ans, [wrong, ans + 1, ans - 1, ans + 10, ans - 10], {lo: -50, hi: 500}), ex),
      {t: "steps", lines: [expr, ...ln], say: [expr.startsWith("(") ? "Brackets go first." : "Times and divide go before plus and minus."]});
  }};
  SKILLS.solveOne = {icon: "⚖️", gen(){
    const f = ri(0, 2);
    let a, x, b, left, ds, ex, ln;
    if (f === 0) { a = ri(2, 20); x = ri(1, 20); b = x + a; left = `x + ${a}`; ds = [b + a, b, a, x + 1, x - 1]; ex = `x = ${b} − ${a} = ${x}`; ln = [[`− ${a} on both sides`, `Take away ${a} from both sides.`], [`x = ${b} − ${a}`]]; }
    else if (f === 1) { a = ri(2, 15); x = ri(a + 1, 30); b = x - a; left = `x − ${a}`; ds = [b - a, b, x + 1, x - 1, a]; ex = `x = ${b} + ${a} = ${x}`; ln = [[`+ ${a} on both sides`, `Add ${a} to both sides.`], [`x = ${b} + ${a}`]]; }
    else { a = ri(2, 9); x = ri(2, 12); b = a * x; left = `${a}x`; ds = [b - a, b + a, x + 1, x - 1, b]; ex = `x = ${b} ÷ ${a} = ${x}`; ln = [[`÷ ${a} on both sides`, `Divide both sides by ${a}.`], [`x = ${b} ÷ ${a}`]]; }
    return AX(Q(`Solve: ${speakExpr(left)} equals ${b}. What is x?`, `Solve: ${left} = ${b}`, wrap(balance(left, String(b))),
      num4(x, ds, {lo: 0, hi: 400}), ex),
      {t: "steps", lines: [`${left} = ${b}`, ...ln.map(l => l[0]), `x = ${mk(x)}`], say: [`${speakExpr(left)} equals ${b}.`, ...ln.map(l => l[1] || speakExpr(l[0])), `x is ${x}.`]});
  }};
  SKILLS.solveTwo = {icon: "🔑", gen(){
    const a = ri(2, 9), x = ri(1, 12), b = ri(1, 20), minus = Math.random() < .35 && a * x - b >= 1;
    const c = minus ? a * x - b : a * x + b, left = `${a}x ${minus ? "−" : "+"} ${b}`, ax = a * x;
    return AX(Q(`Solve: ${speakExpr(left)} equals ${c}. What is x?`, `Solve: ${left} = ${c}`, wrap(balance(left, String(c))),
      num4(x, [minus ? c - b : c + b, (minus ? c - b : c + b) / a, c / a, x + 1, x - 1, c - b - a].filter(v => Number.isInteger(v)), {lo: 0, hi: 400}),
      `${a}x = ${c} ${minus ? "+" : "−"} ${b} = ${ax}, so x = ${ax} ÷ ${a} = ${x}`), {t: "steps",
      lines: [`${left} = ${c}`, `${a}x = ${c} ${minus ? "+" : "−"} ${b} = ${mk(ax)}`, `x = ${ax} ÷ ${a} = ${mk(x)}`],
      say: [`${speakExpr(left)} equals ${c}.`, `${minus ? "Add" : "Take away"} ${b} on both sides: ${a} x is ${ax}.`, `Divide by ${a}: x is ${x}.`]});
  }};
  const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
  const TRICKY = [9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63, 65, 69, 77, 81, 85, 87, 91, 93, 95, 12, 18, 24, 32, 46];
  const smallestFactor = n => { for (let f = 2; f * f <= n; f++) if (n % f === 0) return f; return n; };
  SKILLS.primes = {icon: "🔢", gen(){
    if (Math.random() < .6) {
      const p = pick(PRIMES.slice(4)), comps = shuffle(TRICKY.slice()).slice(0, 3), c = comps[0], f = smallestFactor(c);
      return AX(Q("Which number is prime? A prime only divides by 1 and itself.", "Which is prime?", eq(bigExpr("1 × itself only", 28)),
        pick4(p, comps), `${p} = 1 × ${p} only. But ${c} = ${f} × ${c / f}`), {t: "steps",
        lines: [`${c} = ${mk(`${f} × ${c / f}`)}`, `${p} = 1 × ${p} only`, `${mk(p)} is prime`],
        say: [`${c} is ${f} times ${c / f}, so it is not prime.`, `${p} is only 1 times ${p}.`, `So ${p} is prime.`]});
    }
    const N = pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 54, 56, 60]);
    const facs = range(2, N - 1).filter(f => N % f === 0), non = range(2, Math.min(N - 1, 20)).filter(f => N % f !== 0);
    const f = pick(facs);
    return AX(Q(`Which number is a factor of ${N}? It divides ${N} exactly.`, `Factor of ${N}?`, eq(bigExpr(N, 60)),
      pick4(f, shuffle(non).slice(0, 6)), `${N} ÷ ${f} = ${N / f}, no remainder`), {t: "steps",
      lines: [`${N} ÷ ${f} = ${mk(N / f)}`, `${f} × ${N / f} = ${N}`, `${mk(f)} is a factor`],
      say: [`${N} divided by ${f} is ${N / f} exactly.`, `${f} times ${N / f} makes ${N}.`, `So ${f} is a factor of ${N}.`]});
  }};
  SKILLS.ratio = {icon: "🍬", gen(){
    let a, b; do { a = ri(1, 5); b = ri(1, 5); } while (a === b || gcd(a, b) !== 1);
    const k = ri(2, 4);
    if (Math.random() < .5) {
      const r = a * k, bb = b * k, n = r + bb, per = Math.ceil(n / 2), u = Math.min(26, 290 / per);
      let s = "";
      for (let i = 0; i < n; i++) s += circ(16 + (i % per) * u, 20 + Math.floor(i / per) * 30, u * .4, i < r ? R : B, L, 1.5);
      const ans = `${a}:${b}`;
      return AX(Q("Write red to blue in simplest form.", "Red : blue, simplest?", wrap(svg(320, 72, s)),
        pick4(ans, [`${r}:${bb}`, `${b}:${a}`, `${a}:${a + b}`, `${r}:${n}`, `${a + 1}:${b}`, `${a}:${b + 1}`], {html: v => `<span class="num" style="font-size:30px">${v}</span>`, say: v => v.replace(":", " to ")}),
        `${r}:${bb} → divide both by ${k} → ${a}:${b}`), {t: "steps",
        lines: [`🔴 ${r} : 🔵 ${bb}`, `÷ ${k} on both sides`, `🔴 ${mk(a)} : 🔵 ${mk(b)}`],
        say: [`${r} red to ${bb} blue.`, `Both divide by ${k}.`, `${a} to ${b}.`]});
    }
    const N = (a + b) * k, ans = a * k;
    const s = T(150, 18, N, 18) + barParts(a + b, i => i < a ? R : B, 10, 28, 280, 36);
    return AX(Q(`Share ${N} sweets red to blue in the ratio ${a} to ${b}. How many are red?`, `${N} in ${a}:${b}, red?`, wrap(svg(300, 72, s)),
      num4(ans, [b * k, N / 2, a, N - a, ans + k, k], {lo: 1}),
      `${N} ÷ ${a + b} parts = ${k} each, red = ${a} × ${k} = ${ans}`),
      {t: "bars", rows: [{parts: a + b, shade: [a], partLabel: k, intro: `Cut ${N} into ${a + b} equal parts.`, label: String(ans), say: `${N} in ${a + b} parts is ${k} each. ${a} red parts make ${ans}.`}]});
  }};
  SKILLS.meanProb = {icon: "🎲", gen(){
    if (Math.random() < .5) {
      let vals, m, n;
      for (;;) { n = ri(3, 5); m = ri(3, 10); vals = Array.from({length: n - 1}, () => ri(1, 14)); const last = m * n - vals.reduce((x, y) => x + y, 0); if (last >= 1 && last <= 15) { vals.push(last); break; } }
      const sum = m * n, bw = 280 / n;
      let s = line(10, 150, 310, 150, L, 2);
      vals.forEach((v, i) => { s += rect(20 + i * bw, 150 - v * 9, bw - 14, v * 9, ROWC[i], L, 1.5) + T(20 + i * bw + (bw - 14) / 2, 144 - v * 9, v, 14); });
      return AX(Q("What is the mean, the average, of the bars?", "Mean of the bars?", wrap(svg(320, 160, s)),
        num4(m, [sum, m + 1, m - 1, Math.max(...vals), m + 2], {lo: 1}),
        `(${vals.join(" + ")}) ÷ ${n} = ${sum} ÷ ${n} = ${m}`), {t: "level", vals});
    }
    const cols = [["red", R], ["blue", B], ["green", G]];
    let cnt, tot; do { cnt = [ri(1, 5), ri(1, 5), ri(0, 4)]; tot = cnt[0] + cnt[1] + cnt[2]; } while (tot < 5);
    let ci; do ci = ri(0, 2); while (!cnt[ci]);
    const c = cnt[ci], ans = fs(c, tot);
    let s = `<path d="M110 40 Q100 20 130 22 L190 22 Q220 20 210 40 Q270 70 260 130 Q250 180 160 180 Q70 180 60 130 Q50 70 110 40Z" fill="#ffffff14" stroke="${L}" stroke-width="2"/>`;
    const marbles = shuffle(cnt.flatMap((k, i) => Array(k).fill(cols[i][1])));
    marbles.forEach((col, i) => { s += circ(105 + (i % 5) * 28, 80 + Math.floor(i / 5) * 28, 11, col, "#000", 1.2); });
    const dotC = ["🔴", "🔵", "🟢"][ci];
    return AX(Q(`You pick one marble without looking. What is the chance it is ${cols[ci][0]}?`, `Chance of ${cols[ci][0]}?`, wrap(svg(320, 190, s)),
      frac4(ans, [fs(tot - c, tot), `${c}/${tot - c}`, fs(c, tot + 1), fs(1, tot), fs(c + 1, tot)], () => fs(ri(1, tot), tot)),
      `${c} ${cols[ci][0]} out of ${tot} marbles = ${c}/${tot}${fs(c, tot) !== `${c}/${tot}` ? ` = ${ans}` : ""}`), {t: "steps",
      lines: [`${dotC} = ${mk(c)}`, `all = ${mk(tot)}`, `${c} out of ${tot} = ${fh(ans)}`],
      say: [`There are ${c} ${cols[ci][0]}.`, `There are ${tot} marbles in all.`, `${c} out of ${tot}.`]});
  }};
})();
