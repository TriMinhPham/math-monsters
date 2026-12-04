/* skills_t12.js — Hatchling (4–6) and Rookie (6–8) skills. Visual + spoken; no reading needed. */
(() => {
const EMO_NAME = {"🍎":"apples","🍌":"bananas","🍓":"strawberries","🐟":"fish","🍪":"cookies","⭐":"stars","🎈":"balloons","🐸":"frogs","🌸":"flowers","🥕":"carrots","🧁":"cupcakes","⚽":"balls","🦴":"bones","🥚":"eggs"};
const NAMED = Object.keys(EMO_NAME);
const wrapH = h => ((h - 1 + 120) % 12) + 1;
const timeStr = (h, m) => `${h}:${String(m).padStart(2, "0")}`;

/* ---------- reusable question shapes ---------- */
function countQ(n, e, opts = {}){
  return {say: opts.say || "How many?", pic: `<div style="--fs:${fsFor(n)}">${group(n, e)}</div>`, cnt: true,
    ...numChoices(n, {lo: 1, hi: Math.max(n + 3, 6), withDots: n <= 10}), explain: {count: ["#pic .cnt"]}};
}
// number-line hops for 2-digit add/sub: tens in one jump, then ones
function tensOnesHops(a, b, sign, unit = ""){
  const t = Math.floor(b / 10) * 10, o = b % 10, hops = [t, o].filter(Boolean).map(v => sign * v), end = a + sign * b;
  const lo = Math.floor(Math.min(a, end) / 10) * 10, hi = Math.ceil(Math.max(a, end) / 10) * 10;
  return {t: "hop", lo, hi: hi === lo ? lo + 10 : hi, start: a, hops, tick: hi - lo > 30 ? 10 : 1, unit};
}
function addQ(a, b, e){
  return {say: "How many altogether?", pic: eq(`<div style="--fs:${fsFor(Math.max(a, b))}">${group(a, e)}</div>`, op("+"), `<div style="--fs:${fsFor(Math.max(a, b))}">${group(b, e)}</div>`),
    cnt: true, ...numChoices(a + b, {lo: 1, hi: a + b + 3, withDots: a + b <= 10}), explain: {anim: {t: "join", a, b, e}, text: `${a} + ${b} = ${a + b}`}};
}
function subQ(n, k, e){
  const items = Array.from({length: n}, (_, i) => i >= n - k ? `<span class="o x">${e}</span>` : obj(e)).join("");
  return {say: "How many are left?", pic: `<div style="--fs:${fsFor(n)}"><div class="grp">${items}</div></div>`, cnt: true,
    ...numChoices(n - k, {lo: 0, hi: n, withDots: n <= 10}), explain: {anim: {t: "take", a: n, b: k, e}, text: `${n} − ${k} = ${n - k}`}};
}
function sideChoice(a, b, ea, eb, max){
  const vals = ["L", "R"];
  return {
    choices: [[a, ea], [b, eb]].map(([n, e], i) => ({html: `<span class="g${i}" style="--fs:${max > 6 ? 26 : 34}px">${group(n, e)}</span>`, bolt: e, say: String(n), val: vals[i]})),
    correct: a > b ? 0 : 1, ans: a > b ? "L" : "R",
  };
}
function patternQ(units){
  const sym = shuffle(EMO.slice(0, 20)).slice(0, 4), map = {A: sym[0], B: sym[1], C: sym[2]};
  const len = units.length * 2 + ri(1, units.length);
  const seq = Array.from({length: len}, (_, i) => map[units[i % units.length]]), ans = map[units[len % units.length]];
  const pool = [...new Set([...Object.values(map), sym[3]])].filter(x => x !== ans);
  return {say: "What comes next?", pic: `<div class="grp wide" style="--fs:${len > 8 ? 30 : 38}px">${seq.map(e => `<span class="o">${e}</span>`).join("")}${slot()}</div>`,
    ...choicesFrom(ans, pool, {html: v => `<span class="emo">${v}</span>`, say: () => ""}), explain: {anim: {t: "pattern", seq, unit: units.length, next: ans}}};
}
function seqQ(seq, gap, sayText, step){
  const ans = seq[gap];
  return {say: sayText, pic: `<div class="eq">${seq.map((v, i) => i === gap ? slot() : big(v, 44)).join(op("›"))}</div>`,
    ...numChoices(ans, {lo: 0, hi: ans + 30 * step, step, extra: [ans + step, ans - step, ans + 1, ans - 1]}), explain: {anim: {t: "hop", lo: Math.max(0, seq[0] - step), hi: seq[seq.length - 1] + step, start: seq[0], hops: seq.slice(1).map(() => step), tick: step, quick: true}, text: `${seq.join(", ")}`}};
}
// base-ten blocks: flats (100), rods (10), units (1); counted with data-v.
const flat = () => obj(`<span class="flat"></span>`, "bt", 100);
const rod = () => obj(`<span class="rod"></span>`, "bt", 10);
const unit = () => obj(`<span class="unit"></span>`, "bt");
const blocks = (h, t, o) => `<div class="eq" style="gap:10px;align-items:flex-end">${h ? `<div class="grp wide" style="gap:4px">${Array.from({length: h}, flat).join("")}</div>` : ""}${t ? `<div class="grp wide" style="gap:3px">${Array.from({length: t}, rod).join("")}</div>` : ""}${o ? `<div class="grp" style="max-width:70px;gap:3px">${Array.from({length: o}, unit).join("")}</div>` : ""}</div>`;

function clockSvg(h, m){
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6, R = 70, c = 80;
  const hand = (a, len, w, col) => { const r = (a - 90) * Math.PI / 180; return `<line x1="${c}" y1="${c}" x2="${c + Math.cos(r) * len}" y2="${c + Math.sin(r) * len}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; };
  let nums = "";
  for (let i = 1; i <= 12; i++) { const r = (i * 30 - 90) * Math.PI / 180; nums += T(c + Math.cos(r) * 55, c + Math.sin(r) * 55 + 6, i, 17, "#3a2a10"); }
  let ticks = "";
  for (let i = 0; i < 60; i++) { const r = (i * 6 - 90) * Math.PI / 180, l = i % 5 ? 4 : 8; ticks += `<line x1="${c + Math.cos(r) * (R - l)}" y1="${c + Math.sin(r) * (R - l)}" x2="${c + Math.cos(r) * R}" y2="${c + Math.sin(r) * R}" stroke="#3a2a10" stroke-width="${i % 5 ? 1 : 2}"/>`; }
  return `<svg class="fig" viewBox="0 0 160 160" style="width:170px"><circle cx="${c}" cy="${c}" r="${R + 6}" fill="#ffc94a"/><circle cx="${c}" cy="${c}" r="${R}" fill="#fff8ec"/>${ticks}${nums}${hand(ha, 36, 7, "#2a2247")}${hand(ma, 56, 4, "#ff5d6c")}<circle cx="${c}" cy="${c}" r="5" fill="#2a2247"/></svg>`;
}
function timeChoices(h, m, wrong){
  const ans = timeStr(h, m);
  return choicesFrom(ans, wrong.map(([a, b]) => timeStr(wrapH(a), b)), {html: v => `<span class="num" style="font-size:38px">${v}</span>`, say: v => v});
}
const COIN_STYLE = {1: [34, "#d08a4a"], 2: [38, "#d0a04a"], 5: [42, "#c9ced8"], 10: [48, "#ffc94a"], 20: [52, "#ffd86b"]};
const coin = v => obj(`<span class="coin" style="width:${COIN_STYLE[v][0]}px;height:${COIN_STYLE[v][0]}px;background:${COIN_STYLE[v][1]}">${v}</span>`, "cn", v);
const cents = v => `${v}¢`;

/* ---------- Counting Cove ---------- */
SKILLS.count5 = {icon: "🍎", gen: () => countQ(ri(1, 5), pick(EMO))};
SKILLS.count10 = {icon: "🔟", gen: () => countQ(ri(4, 10), pick(EMO))};
SKILLS.oneMore = {icon: "➕", gen(){
  const n = ri(1, 9), e = pick(EMO);
  return {say: "One more comes! How many now?", pic: eq(`<div style="--fs:${fsFor(n)}">${group(n, e)}</div>`, op("+"), `<div style="--fs:46px">${obj(e, "new")}</div>`), cnt: true,
    ...numChoices(n + 1, {lo: 1, hi: 12, withDots: true, extra: [n]}), explain: {anim: {t: "join", a: n, b: 1, e}, text: `${n} and one more is ${n + 1}`}};
}};
SKILLS.count20 = {icon: "🟡", gen(){
  const n = ri(11, 20), ones = n - 10;
  const pic = eq(obj(tenFrame(10), "", 10), `<div class="grp" style="max-width:calc(5*.9em);font-size:30px">${Array.from({length: ones}, () => obj(`<span class="one"></span>`, "sm")).join("")}</div>`);
  return {say: "How many dots?", pic, cnt: true, ...numChoices(n, {lo: 10, hi: 25}), explain: {count: ["#pic .cnt"], sum: true, text: `10 and ${ones} make ${n}`}};
}};
SKILLS.moreFewer = {icon: "⚖️", gen(){
  const max = 9; let a = ri(1, max), b = ri(1, max); while (Math.abs(a - b) < 1) b = ri(1, max);
  const e = pick(EMO), e2 = Math.random() < .5 ? e : pick(EMO.filter(x => x !== e));
  return {say: "Which has more?", pic: eq(big("⚖️", 64)), ...sideChoice(a, b, e, e2, max), explain: {count: ["#choices .g0 .cnt", "#choices .g1 .cnt"]}};
}};
SKILLS.numLine20 = {icon: "🔢", gen(){
  const s = ri(1, 16), seq = range(s, s + 4), gap = ri(1, 4);
  return seqQ(seq, gap, "Which number is missing?", 1);
}};

/* ---------- Plus Plains ---------- */
SKILLS.add5 = {icon: "➕", gen(){ const a = ri(1, 4), b = ri(1, 5 - a); return addQ(a, b, pick(EMO)); }};
SKILLS.sub5 = {icon: "➖", gen(){ const n = ri(2, 5), k = ri(1, n - 1); return subQ(n, k, pick(EMO)); }};
SKILLS.add10 = {icon: "➕", gen(){ const a = ri(2, 8), b = ri(1, 10 - a); return addQ(a, b, pick(EMO)); }};
SKILLS.sub10 = {icon: "➖", gen(){ const n = ri(5, 10), k = ri(1, n - 1); return subQ(n, k, pick(EMO)); }};
SKILLS.bond10 = {icon: "🔟", gen(){
  const a = ri(1, 9), b = 10 - a;
  const cells = Array.from({length: 10}, (_, i) => i < a ? `<span class="o">🟡</span>` : obj("⚪")).join("");
  return {say: "How many more to make ten?", pic: `<div class="grp" style="--fs:40px;background:#fff1;border-radius:12px;padding:6px">${cells}</div>`, cnt: true,
    ...numChoices(b, {lo: 1, hi: 10, withDots: true, extra: [a]}), explain: {anim: {t: "join", a, b, e: "🟡", fill: true}, text: `${a} + ${b} = 10`}};
}};
SKILLS.addSub20 = {icon: "🧮", gen(){
  if (Math.random() < .5) { const a = ri(6, 12), b = ri(3, 20 - a); return {...addQ(a, b, pick(EMO)), text: `${a} + ${b} = ?`}; }
  const n = ri(11, 20), k = ri(2, 9); return {...subQ(n, k, pick(EMO)), text: `${n} − ${k} = ?`};
}};

/* ---------- Shape Grove ---------- */
SKILLS.shapeMatch = {icon: "🔷", gen(){
  const keys = ["circle", "square", "triangle", "star", "heart", "rect"], target = pick(keys);
  const col = pick(COLORS), others = shuffle(keys.filter(k => k !== target));
  return {say: "Find the same shape!", pic: eq(`<span class="o" style="font-size:96px">${shapeSvg(target, pick(COLORS.filter(c => c !== col)), .75)}</span>`),
    ...choicesFrom(target, others, {html: k => `<span class="emo">${shapeSvg(k, col, .6 + Math.random() * .4)}</span>`, bolt: () => "✦", say: k => SHAPE_SAY[k]}), explain: {anim: {t: "match", a: shapeSvg(target, pick(COLORS)), b: shapeSvg(target, col)}, text: `Same shape: ${SHAPE_SAY[target]}`}};
}};
SKILLS.shapeCount = {icon: "🔺", gen(){
  const keys = ["circle", "square", "triangle", "star", "heart"], target = pick(keys), n = ri(1, 6), total = 10;
  const items = shuffle([...Array(n).fill(target), ...Array.from({length: total - n}, () => pick(keys.filter(k => k !== target)))])
    .map(k => k === target ? obj(shapeSvg(k, pick(COLORS))) : `<span class="o">${shapeSvg(k, pick(COLORS))}</span>`).join("");
  return {say: `How many ${SHAPE_SAY[target]}s?`, pic: eq(`<span class="side"><span class="o" style="font-size:56px">${shapeSvg(target, "#fff")}</span></span>`, `<div class="grp" style="font-size:36px;max-width:calc(5*1.22em)">${items}</div>`),
    cnt: true, ...numChoices(n, {lo: 0, hi: 10, withDots: true}), explain: {count: ["#pic .cnt"]}};
}};
SKILLS.patternAB = {icon: "🔁", gen: () => patternQ(pick([["A", "B"], ["A", "A", "B"], ["A", "B", "B"]]))};
SKILLS.patternABC = {icon: "🔁", gen: () => patternQ(pick([["A", "B", "C"], ["A", "A", "B", "B"], ["A", "B", "C", "C"]]))};
SKILLS.sidesCorners = {icon: "📐", gen(){
  const k = pick(["triangle", "square", "rect", "pentagon", "hexagon", "diamond"]), S = SHAPES[k], n = S.v.length;
  const marks = S.v.map(([x, y]) => obj(`<span class="corner"></span>`, "", undefined).replace('class="o cnt "', `class="o cnt" style="position:absolute;left:${x}%;top:${y}%;transform:translate(-50%,-50%);font-size:22px"`)).join("");
  return {say: "How many corners?", pic: `<div style="position:relative;width:170px;height:170px;margin:auto">${shapeSvg(k, pick(COLORS))}${marks}</div>`, cnt: true,
    ...numChoices(n, {lo: 2, hi: 8, withDots: true}), explain: {count: ["#pic .cnt"], text: `A ${SHAPE_SAY[k]} has ${n} corners`}};
}};
SKILLS.longest = {icon: "📏", gen(){
  const lens = shuffle(shuffle([3, 4, 5, 6, 7, 8, 9]).slice(0, 3)), cols = shuffle(COLORS.slice()).slice(0, 3), max = Math.max(...lens);
  const bar = (l, c) => `<span style="display:block;height:22px;width:${l * 10}%;background:${c};border-radius:4px 14px 14px 4px;border:3px solid #0005"></span>`;
  const tallest = Math.random() < .5;
  if (tallest) {
    const tower = (l, c) => `<span style="display:flex;flex-direction:column-reverse;gap:2px">${Array.from({length: l}, () => `<i style="display:block;width:28px;height:10px;background:${c};border-radius:3px"></i>`).join("")}</span>`;
    return {say: "Which tower is the tallest?", pic: eq(big("📏", 56)),
      choices: lens.map((l, i) => ({html: tower(l, cols[i]), bolt: "✦", say: "", val: l})), correct: lens.indexOf(max), ans: max,
      explain: {anim: {t: "race", want: "max", items: lens.map((l, i) => ({html: `<i style="display:inline-block;width:26px;height:26px;border-radius:6px;background:${cols[i]}"></i>`, v: l}))}}};
  }
  return {say: "Which one is the longest?", pic: eq(big("📏", 56)),
    choices: lens.map((l, i) => ({html: `<span style="width:100%">${bar(l, cols[i])}</span>`, bolt: "✦", say: "", val: l})), correct: lens.indexOf(max), ans: max,
    explain: {anim: {t: "race", want: "max", items: lens.map((l, i) => ({html: `<i style="display:inline-block;width:26px;height:26px;border-radius:6px;background:${cols[i]}"></i>`, v: l}))}}};
}};

/* ---------- Place-Value Peaks ---------- */
SKILLS.tensOnes = {icon: "🧱", gen(){
  const t = ri(1, 9), o = ri(0, 9), n = t * 10 + o;
  return {say: "How many in all?", pic: blocks(0, t, o), cnt: true,
    ...numChoices(n, {lo: 10, hi: 99, extra: [o * 10 + t, n + 10, n - 10].filter(v => v !== n)}), explain: {count: ["#pic .cnt"], sum: true, text: `${t} tens and ${o} ones = ${n}`}};
}};
SKILLS.hundreds = {icon: "🧊", gen(){
  const h = ri(1, 4), t = ri(0, 9), o = ri(0, 9), n = h * 100 + t * 10 + o;
  return {say: "What number is this?", pic: blocks(h, t, o), cnt: true,
    ...numChoices(n, {lo: 100, hi: 999, extra: [h * 100 + o * 10 + t, n + 100, n - 10, n + 10].filter(v => v !== n && v >= 100)}), explain: {count: ["#pic .cnt"], sum: true, text: `${h} hundreds, ${t} tens, ${o} ones = ${n}`}};
}};
SKILLS.compare3 = {icon: "🔼", gen(){
  const a = ri(100, 999); let b = Math.random() < .5 ? Number(String(a).split("").reverse().join("")) : a + pick([-1, 1]) * pick([1, 10, 100, 9, 90]);
  if (b === a || b < 100 || b > 999) b = a === 999 ? 989 : a + 10 > 999 ? a - 10 : a + 10;
  const vals = [a, b], mx = Math.max(a, b);
  return {say: "Which number is bigger?", text: "Which is bigger?", pic: eq(big(a, 52), op("?"), big(b, 52)),
    choices: vals.map(v => ({html: `<span class="num">${v}</span>`, bolt: String(v), say: String(v), val: v})), correct: vals.indexOf(mx), ans: mx,
    explain: {anim: {t: "race", want: "max", items: vals.map(v => ({html: String(v), v, say: String(v)}))}, text: `${mx} > ${Math.min(a, b)}`}};
}};
SKILLS.skipCount = {icon: "🦘", gen(){
  const step = pick([2, 5, 10]), s = step * ri(0, 8), seq = range(0, 4).map(i => s + i * step), gap = ri(1, 4);
  return {...seqQ(seq, gap, `Count by ${step}s. What is missing?`, step), text: `Count by ${step}s`};
}};
SKILLS.add2d = {icon: "➕", gen(){
  const a = ri(12, 68), b = ri(11, 99 - a), s = a + b, carry = (a % 10) + (b % 10) >= 10;
  return {say: `What is ${a} plus ${b}?`, text: `${a} + ${b} = ?`, pic: eq(big(a), op("+"), big(b), op("="), slot()),
    ...numChoices(s, {lo: 20, hi: 120, extra: [carry ? s - 10 : s + 10, s + 1, s - 1]}), explain: {anim: tensOnesHops(a, b, 1), text: `${a} + ${b} = ${s}`}};
}};
SKILLS.sub2d = {icon: "➖", gen(){
  const a = ri(31, 99), b = ri(11, a - 10), d = a - b, borrow = (a % 10) < (b % 10);
  const wrongBorrow = borrow ? (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + Math.abs((a % 10) - (b % 10)) : d + 10;
  return {say: `What is ${a} minus ${b}?`, text: `${a} − ${b} = ?`, pic: eq(big(a), op("−"), big(b), op("="), slot()),
    ...numChoices(d, {lo: 0, hi: 99, extra: [wrongBorrow, d + 1, d - 1].filter(v => v !== d)}), explain: {anim: tensOnesHops(a, b, -1), text: `${a} − ${b} = ${d}`}};
}};

/* ---------- Clock & Coin Canyon ---------- */
SKILLS.clockHour = {icon: "🕐", gen(){
  const h = ri(1, 12);
  return {say: "What time is it?", pic: eq(clockSvg(h, 0)), ...timeChoices(h, 0, [[h + 1, 0], [h - 1, 0], [12, 0], [h + 2, 0], [h, 30]]), explain: {anim: {t: "clock", to: [h, 0]}, text: `It is ${h} o'clock.`}};
}};
SKILLS.clockHalf = {icon: "🕧", gen(){
  const h = ri(1, 12), m = pick([0, 30, 30]);
  return {say: "What time is it?", pic: eq(clockSvg(h, m)), ...timeChoices(h, m, [[h + 1, m], [h, m ? 0 : 30], [h - 1, m], [6, h * 5 % 60]]),
    explain: {anim: {t: "clock", to: [h, m]}, text: m ? `Half past ${h}: ${timeStr(h, 30)}` : `${h} o'clock`}};
}};
SKILLS.clockQuarter = {icon: "🕒", gen(){
  const h = ri(1, 12), m = pick([15, 45, 15, 45, 5, 10, 20, 25, 35, 40, 50, 55]);
  return {say: "What time is it?", pic: eq(clockSvg(h, m)), ...timeChoices(h, m, [[h + 1, m], [h, (m + 30) % 60], [h, m / 5], [h - 1, m]].filter(([, x]) => Number.isInteger(x))),
    explain: {anim: {t: "clock", to: [h, m]}, text: timeStr(h, m)}};
}};
SKILLS.coins = {icon: "🪙", gen(){
  const vals = shuffle(Array.from({length: ri(3, 6)}, () => pick([1, 2, 5, 10, 10, 5]))).sort((a, b) => b - a), tot = vals.reduce((a, b) => a + b, 0);
  return {say: "How much money?", pic: `<div class="grp wide" style="gap:6px;align-items:center;justify-content:center">${vals.map(coin).join("")}</div>`, cnt: true,
    ...numChoices(tot, {lo: 1, hi: 80, fmt: cents, extra: [vals.length, tot + 5, tot - 5, tot + 1].filter(v => v !== tot && v > 0)}), explain: {count: ["#pic .cnt"], sum: true, text: `${vals.join(" + ")} = ${tot}¢`}};
}};
SKILLS.shopTotal = {icon: "🛒", gen(){
  const items = shuffle(["🧸", "🍦", "🪀", "🎈", "🍭", "🖍️", "🪁", "🍩"]).slice(0, 2), p = [ri(5, 45), ri(5, 45)], tot = p[0] + p[1];
  const tag = (e, v) => `<span class="side" style="display:inline-flex;flex-direction:column;align-items:center"><span style="font-size:54px">${e}</span><span class="tag">${v}¢</span></span>`;
  return {say: `How much for both?`, text: "Total cost?", pic: eq(tag(items[0], p[0]), op("+"), tag(items[1], p[1])),
    ...numChoices(tot, {lo: 5, hi: 99, fmt: cents, extra: [tot + 10, tot - 10, Math.abs(p[0] - p[1])].filter(v => v !== tot && v > 0)}), explain: {anim: tensOnesHops(p[0], p[1], 1, "¢"), text: `${p[0]}¢ + ${p[1]}¢ = ${tot}¢`}};
}};
SKILLS.elapsed = {icon: "⏩", gen(){
  const h = ri(1, 12), m = pick([0, 30]), add = ri(1, 4), h2 = wrapH(h + add);
  return {say: `It is ${timeStr(h, m)}. What time will it be in ${add} hour${add > 1 ? "s" : ""}?`, text: `+ ${add} hour${add > 1 ? "s" : ""}`,
    pic: eq(clockSvg(h, m), op("⏩"), `<span class="tag" style="font-size:30px">+${add} h</span>`, op("="), slot()),
    ...timeChoices(h2, m, [[h2 + 1, m], [h2 - 1, m], [h, m + add * 10 < 60 ? m + add * 10 : m], [h + add + 2, m]]), explain: {anim: {t: "clock", from: [h, m], to: [h2, m]}, text: `${timeStr(h, m)} + ${add} h = ${timeStr(h2, m)}`}};
}};

/* ---------- Measure Mesa ---------- */
SKILLS.ruler = {icon: "📏", gen(){
  const L = ri(2, 10), off = Math.random() < .25 ? ri(1, 3) : 0, U = 26, W = 13 * U + 20;
  let ticks = "";
  for (let i = 0; i <= 12; i++) ticks += `<line x1="${10 + i * U}" y1="70" x2="${10 + i * U}" y2="${i % 1 ? 80 : 86}" stroke="#3a2a10" stroke-width="2"/>${T(10 + i * U, 102, i, 13, "#3a2a10")}`;
  const x0 = 10 + off * U, x1 = x0 + L * U;
  const pencil = `<rect x="${x0}" y="28" width="${L * U - 18}" height="26" rx="4" fill="#ffc94a" stroke="#0006" stroke-width="2"/><polygon points="${x1 - 18},28 ${x1},41 ${x1 - 18},54" fill="#f2d2a0" stroke="#0006" stroke-width="2"/><rect x="${x0}" y="28" width="12" height="26" fill="#ff8fa0"/>`;
  return {say: "How long is the pencil?", text: off ? "Careful where it starts!" : "", pic: svg(W, 110, `<rect x="2" y="64" width="${W - 4}" height="44" rx="6" fill="#fff8ec"/>${ticks}${pencil}`),
    ...numChoices(L, {lo: 1, hi: 13, fmt: v => `${v} cm`, extra: off ? [L + off] : [L + 1]}), explain: {anim: {t: "hop", lo: 0, hi: 12, start: off, hops: Array(L).fill(1), quick: true}, text: off ? `From ${off} to ${off + L} is ${L} cm` : `It ends at ${L}: ${L} cm`}};
}};
SKILLS.equalGroups = {icon: "🧺", gen(){
  const k = ri(2, 4), m = ri(2, 5), e = pick(EMO);
  const bags = Array.from({length: k}, () => `<div class="side bag" style="--fs:28px">${group(m, e)}</div>`).join("");
  return {say: `${k} groups of ${m}. How many altogether?`, text: `${k} groups of ${m}`, pic: `<div class="eq">${bags}</div>`, cnt: true,
    ...numChoices(k * m, {lo: 2, hi: 25, extra: [k + m]}), explain: {anim: {t: "groups", g: k, each: m, e}, text: `${k} × ${m} = ${k * m}`}};
}};
SKILLS.arrays = {icon: "🔲", gen(){
  const r = ri(2, 5), c = ri(2, 6), e = pick(["🔴", "🟢", "🔵", "🟡", "🟣"]);
  const grid = `<div style="display:grid;grid-template-columns:repeat(${c},1fr);gap:4px;font-size:30px">${Array.from({length: r * c}, () => obj(e)).join("")}</div>`;
  return {say: `${r} rows of ${c}. How many dots?`, text: `${r} rows of ${c}`, pic: eq(grid), cnt: true,
    ...numChoices(r * c, {lo: 4, hi: 36, extra: [r + c, r * c + c, r * c - c]}), explain: {anim: {t: "groups", g: r, each: c, e, rows: true}, text: `${r} × ${c} = ${r * c}`}};
}};
SKILLS.doubleHalf = {icon: "🪞", gen(){
  const e = pick(EMO);
  if (Math.random() < .5) {
    const n = ri(2, 9);
    return {say: `Double ${n}. How many?`, text: `Double ${n}`, pic: eq(`<div style="--fs:${fsFor(n)}">${group(n, e)}</div>`, op("🪞"), `<div style="--fs:${fsFor(n)}">${group(n, e)}</div>`), cnt: true,
      ...numChoices(2 * n, {lo: 2, hi: 20, extra: [n + 1, n]}), explain: {anim: {t: "join", a: n, b: n, e}, text: `${n} + ${n} = ${2 * n}`}};
  }
  const h = ri(2, 9), n = 2 * h;
  return {say: `Half of ${n}. How many in each half?`, text: `Half of ${n}`, pic: `<div style="--fs:${fsFor(n)}">${group(n, e)}</div><div style="text-align:center;font-size:30px">✂️ ½</div>`,
    ...numChoices(h, {lo: 1, hi: 18, extra: [n, h + 2]}), explain: {anim: {t: "share", n, k: 2, e}, text: `Half of ${n} is ${h}`}};
}};
SKILLS.barChart = {icon: "📊", gen(){
  const cats = shuffle(NAMED.slice()).slice(0, 4), vals = cats.map(() => ri(1, 10)), qi = ri(0, 3), H = 160, bw = 46, gap = 16, W = 40 + cats.length * (bw + gap);
  let g = "";
  for (let y = 0; y <= 10; y += 2) g += `<line x1="34" x2="${W}" y1="${H - y * 14}" y2="${H - y * 14}" stroke="#fff3"/>${T(22, H - y * 14 + 5, y, 12, "#fffc")}`;
  cats.forEach((c, i) => { const x = 40 + i * (bw + gap); g += `<rect x="${x}" y="${H - vals[i] * 14}" width="${bw}" height="${vals[i] * 14}" rx="4" fill="${COLORS[i]}" stroke="#0005"/>${T(x + bw / 2, H + 26, c, 22)}`; });
  const ans = vals[qi], name = EMO_NAME[cats[qi]];
  return {say: `How many ${name}?`, text: `How many ${cats[qi]}?`, pic: svg(W, H + 34, g, "font-family:system-ui"),
    ...numChoices(ans, {lo: 0, hi: 10, extra: vals.filter((v, i) => i !== qi)}), explain: {anim: {t: "hop", lo: 0, hi: 10, start: 0, hops: Array(ans).fill(1), quick: true}, text: `The ${cats[qi]} bar reaches ${ans}`}};
}};
SKILLS.share = {icon: "🍽️", gen(){
  const k = ri(2, 4), m = ri(2, 5), n = k * m, e = pick(["🍪", "🍓", "🍬", "🥕", "🍒"]);
  return {say: `Share ${n} between ${k} friends. How many each?`, text: `${n} shared by ${k}`,
    pic: eq(`<div style="--fs:${fsFor(n)}">${group(n, e)}</div>`, op("➗"), `<span style="font-size:40px">${"🧒".repeat(k)}</span>`),
    ...numChoices(m, {lo: 1, hi: 12, extra: [n - k, k]}), explain: {anim: {t: "share", n, k, e}, text: `${n} ÷ ${k} = ${m} each`}};
}};
})();
