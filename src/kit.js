/* kit.js — shared helpers for skill generators.
 *
 * SKILL CONTRACT
 *   SKILLS[id] = { icon: "🕐", gen: () => Q }
 *   Q = {
 *     say:     short spoken prompt (always; kids 4-7 can't read),             e.g. "How many?"
 *     text?:   short on-screen prompt for older tiers (optional),             e.g. "Solve for x"
 *     pic:     HTML for the question card (visual first),
 *     choices: [{ html, bolt, say, val }]  — val = canonical answer value (number or string), unique per choice
 *     correct: index into choices,
 *     ans:     canonical answer (=== choices[correct].val),
 *     cnt?:    true if the sum of data-v (default 1) over `.cnt` elements in pic equals ans (test checks it),
 *     explain: { count?: [css selectors, counted in order, badges show running total],
 *                sum?: bool (slower counting for tens), fill?: html put into .slot,
 *                text?: worked answer shown + spoken, e.g. "7 × 6 = 42" }
 *   }
 * Use only helpers below + plain HTML/SVG strings. No external assets.
 */
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const range = (a, b) => Array.from({length: b - a + 1}, (_, i) => a + i);
const round = (x, p = 2) => Math.round(x * 10 ** p) / 10 ** p;

const EMO = ["🍎","🍌","🍓","🐟","🐞","⭐","🍪","🎈","🐸","🦆","🌸","🍄","🥕","🐝","🧁","⚽","🐣","🍩","🦋","🍒","🥚","🦴","🔩","⚙️"];
const COLORS = ["#ff5d6c","#ffc94a","#3fd18a","#5ab4ff","#b57bff","#ff8f3f"];

/* objects & groups (countable things carry class "cnt") */
const obj = (content, cls = "", v) => `<span class="o cnt ${cls}"${v ? ` data-v="${v}"` : ""}>${content}</span>`;
const group = (n, e, extra = "", style = "") => `<div class="grp ${extra}" style="${style}">${Array.from({length: n}, () => obj(e)).join("")}</div>`;
const fsFor = n => n <= 5 ? "46px" : n <= 10 ? "38px" : n <= 16 ? "30px" : "24px";
const dots = n => n <= 10 ? `<span class="dots">${"<i></i>".repeat(n)}</span>` : "";
const big = (s, size = 56) => `<span class="math" style="font-size:${size}px">${s}</span>`;
const frac = (n, d) => `<span class="frac"><b>${n}</b><b>${d}</b></span>`;
const eq = (...parts) => `<div class="eq">${parts.join("")}</div>`;
const op = s => `<span class="op">${s}</span>`;
const slot = (inner = "") => `<span class="slot">${inner}</span>`;
const tenFrame = (n = 10, cls = "") => `<span class="tf ${cls}">${Array.from({length: 10}, (_, i) => i < n ? "<b></b>" : "<b class=e></b>").join("")}</span>`;

/* choices */
// numeric: picks plausible distractors near ans (or from `extra`), all within [lo,hi], unique.
function numChoices(ans, {n = 3, lo = 0, hi = ans + 10, withDots = false, extra = [], fmt = v => String(v), step = 1} = {}){
  const set = new Set([ans]);
  const cand = [...extra, ...shuffle([1, -1, 2, -2, 3, -3, 4, -4, 5, -5].map(k => round(ans + k * step, 4)))];
  for (const v of cand) { if (set.size >= n) break; if (v >= lo && v <= hi && v !== ans) set.add(v); }
  let guard = 0;
  while (set.size < n && guard++ < 200) { const v = round(ans + (Math.random() < .5 ? -1 : 1) * ri(1, 12) * step, 4); if (v >= lo && v <= hi) set.add(v); }
  const vals = shuffle([...set]);
  return {
    choices: vals.map(v => ({html: `<span class="num">${fmt(v)}</span>${withDots ? dots(v) : ""}`, bolt: fmt(v), say: fmt(v).replace(/<[^>]+>/g, ""), val: v})),
    correct: vals.indexOf(ans), ans,
  };
}
// generic: answer + distractor values with a renderer. Dedupes by String(val).
function choicesFrom(ans, distractors, {n = 3, html = v => `<span class="num">${v}</span>`, bolt = v => String(v), say = v => String(v)} = {}){
  const seen = new Set([String(ans)]), vals = [ans];
  for (const d of shuffle(distractors.slice())) { if (vals.length >= n) break; if (!seen.has(String(d))) { seen.add(String(d)); vals.push(d); } }
  shuffle(vals);
  return {choices: vals.map(v => ({html: html(v), bolt: bolt(v), say: say(v), val: v})), correct: vals.findIndex(v => String(v) === String(ans)), ans};
}

/* shapes */
const SHAPES = {
  circle:   {sides: 0, svg: c => `<circle cx="50" cy="50" r="42" fill="${c}"/>`, v: []},
  square:   {sides: 4, svg: c => `<rect x="12" y="12" width="76" height="76" rx="3" fill="${c}"/>`, v: [[12,12],[88,12],[88,88],[12,88]]},
  triangle: {sides: 3, svg: c => `<polygon points="50,8 94,90 6,90" fill="${c}"/>`, v: [[50,8],[94,90],[6,90]]},
  rect:     {sides: 4, svg: c => `<rect x="4" y="26" width="92" height="48" rx="3" fill="${c}"/>`, v: [[4,26],[96,26],[96,74],[4,74]]},
  pentagon: {sides: 5, svg: c => `<polygon points="50,6 94,38 77,92 23,92 6,38" fill="${c}"/>`, v: [[50,6],[94,38],[77,92],[23,92],[6,38]]},
  hexagon:  {sides: 6, svg: c => `<polygon points="27,10 73,10 96,50 73,90 27,90 4,50" fill="${c}"/>`, v: [[27,10],[73,10],[96,50],[73,90],[27,90],[4,50]]},
  diamond:  {sides: 4, svg: c => `<polygon points="50,4 92,50 50,96 8,50" fill="${c}"/>`, v: [[50,4],[92,50],[50,96],[8,50]]},
  star:     {sides: 10, svg: c => `<polygon points="50,5 61,38 96,38 68,59 79,93 50,72 21,93 32,59 4,38 39,38" fill="${c}"/>`, v: []},
  heart:    {sides: 0, svg: c => `<path d="M50 88 C10 60 4 34 22 20 C36 10 48 20 50 30 C52 20 64 10 78 20 C96 34 90 60 50 88Z" fill="${c}"/>`, v: []},
};
const SHAPE_SAY = {circle:"circle",square:"square",triangle:"triangle",rect:"rectangle",pentagon:"pentagon",hexagon:"hexagon",diamond:"diamond",star:"star",heart:"heart"};
const shapeSvg = (k, c, s = 1) => `<svg viewBox="0 0 100 100"><g transform="translate(50 50) scale(${s}) translate(-50 -50)" stroke="#0006" stroke-width="3">${SHAPES[k].svg(c)}</g></svg>`;

/* svg canvas helper: svg(w,h, inner, style) */
const svg = (w, h, inner, style = "") => `<svg class="fig" viewBox="0 0 ${w} ${h}" style="width:min(100%,${w * 1.6}px);${style}">${inner}</svg>`;
const T = (x, y, s, size = 14, fill = "#fff", anchor = "middle", weight = 800) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}" font-family="ui-rounded,system-ui">${s}</text>`;

const SKILLS = {};
