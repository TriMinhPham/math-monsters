/* anim.js — animated, narrated explanations shown after a wrong answer.
 *
 * A skill sets q.explain.anim = {t: "<type>", ...params} (plain data). playAnim(spec, stageEl) draws a
 * small scene into the stage and animates it step by step, speaking each step. Types:
 *   join   {a, b, e, fill?}            a things + b things slide together, count on      (fill: b drop in one by one)
 *   take   {a, b, e}                   b of a things fly away, count what is left
 *   hop    {lo, hi, start, hops:[d], unit?, tick?, quick?}   a dino hops along a number line (quick: counting hops)
 *   groups {g, each, e?, rows?, label?} g groups/rows of `each` pop in, running total
 *   share  {n, k, e, take?}            deal n things onto k plates, count one (or `take`) plate(s)
 *   bars   {rows:[{parts, shade:[a,b?], label?, partLabel?, intro?, say?}], glow?}  cut bars into parts and shade
 *   grid   {shade, label?}             fill a 10×10 grid: tens then ones
 *   clock  {from:[h,m], to:[h,m]}      hands sweep to the time while the digital time ticks
 *   race   {items:[{html, v, say?}], want:"max"|"min"}   bars grow to each value, winner gets a crown
 *   steps  {lines:[html], say?:[text]} worked lines appear one by one
 *   walk   {w, h, unit?}               a dot walks round a rectangle, sides add up
 *   angle  {deg, ref?:90, line?:k}     an arm sweeps open with a degree counter (line: straight line with k known)
 *   coord  {x, y, r?}                  walk across x, then up/down y
 *   pattern{seq:[html], unit, next}    the repeating chunk is boxed again and again, then the next one drops in
 *   match  {a, b}                      shape a flies onto shape b: same!
 *   level  {vals, e?}                  bars level out to the mean
 *   cap    (any spec) final caption html; if missing, explain.text is used
 */
const AN = {tok: 0, STOP: Symbol("stop")};
const AD = ms => (typeof TEST !== "undefined" && TEST.fast) ? 1 : ms;
function stopAnim(){ AN.tok++; if ("speechSynthesis" in window) try { speechSynthesis.cancel(); } catch {} }

async function playAnim(spec, stage, finalText){
  const tok = ++AN.tok;
  const alive = () => { if (tok !== AN.tok) throw AN.STOP; };
  const wait = async ms => { await sleep(ms); alive(); };
  const talk = async (text, extra = 0) => {          // speak and wait until done (or a reading-time estimate)
    alive();
    const t = speakable(text || "").trim();
    if (!t) return;
    const est = 500 + t.length * 62;
    if (S.voice && "speechSynthesis" in window && !TEST.fast) {
      await new Promise(res => {
        const u = new SpeechSynthesisUtterance(t); u.rate = .92; u.pitch = 1.1; if (VOICE) u.voice = VOICE;
        let done = false; const fin = () => { if (!done) { done = true; res(); } };
        u.onend = fin; u.onerror = fin; setTimeout(fin, est + 2500);
        speechSynthesis.speak(u);
      });
      alive(); if (extra) await wait(extra);
    } else await wait(Math.min(est, 1800) + extra);
  };
  const go = (e, kf, ms, o = {}) => e.animate(kf, {duration: AD(ms), easing: "ease-out", fill: "forwards", ...o}).finished;
  stage.innerHTML = "";
  const scene = el("div", "xscene"); const cap = el("div", "xcap");
  stage.append(scene, cap);
  const setCap = html => { cap.innerHTML = html; cap.animate([{transform: "scale(.7)", opacity: 0}, {transform: "none", opacity: 1}], {duration: AD(250)}); };
  const ctx = {scene, cap, setCap, wait, talk, go, alive, tick: k => sfx.tick(k)};
  try {
    const f = ANIMS[spec.t];
    if (!f) throw new Error("no anim " + spec.t);
    await f(spec, ctx);
    const fin = spec.cap || finalText;
    if (fin) { setCap(fin); cap.classList.add("done"); await talk(fin); }
    return true;
  } catch (e) { if (e === AN.STOP) return false; throw e; }
}

/* ---- small builders ---- */
const xo = (e, cls = "") => el("span", "xo " + cls, e === "dot" ? "<i class=xdot></i>" : e);
const xbadge = (o, n) => { o.querySelector(".badge")?.remove(); o.append(el("span", "badge", String(n))); };
function flip(nodes, mutate, ctx, ms = 550){
  const r0 = nodes.map(n => n.getBoundingClientRect());
  mutate();
  return Promise.all(nodes.map((n, i) => { const r1 = n.getBoundingClientRect();
    return ctx.go(n, [{transform: `translate(${r0[i].left - r1.left}px,${r0[i].top - r1.top}px)`}, {transform: "none"}], ms, {easing: "cubic-bezier(.3,1.3,.6,1)"}); }));
}
async function countOn(items, from, ctx, {ms = 420, sayEach = true} = {}){
  let n = from;
  for (const o of items) { n++; xbadge(o, n); ctx.tick(n); ctx.go(o, [{transform: "scale(1.35)"}, {transform: "none"}], 260);
    if (sayEach) say(String(n), {queue: true, rate: 1.15}); await ctx.wait(ms); }
  return n;
}
const NS = "http://www.w3.org/2000/svg";
const sv = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.append(e); return e; };
const svText = (p, x, y, s, size = 16, fill = "#fff", extra = {}) => { const t = sv("text", {x, y, "font-size": size, fill, "text-anchor": "middle", "font-weight": 900, "font-family": "ui-rounded,system-ui", ...extra}, p); t.textContent = s; return t; };
const fmtN = v => String(v).replace("-", "−");
const fsize = n => n <= 6 ? 44 : n <= 10 ? 36 : n <= 16 ? 30 : n <= 24 ? 24 : 18;

const ANIMS = {
  async join({a, b, e, fill}, c){
    const row = el("div", "xrow wrap"); row.style.fontSize = fsize(a + b) + "px";
    const A = range(1, a).map(() => xo(e)), Bs = range(1, b).map(() => xo(e, "xb"));
    const plus = el("span", "xop", "+");
    row.append(...A, plus, ...Bs); c.scene.append(row);
    if (fill) Bs.forEach(o => o.style.visibility = "hidden");
    c.setCap(`${a}${fill ? " + ?" : ""}`);
    if (a <= 10) await countOn(A, 0, c, {ms: 300}); else { xbadge(A[a - 1], a); await c.talk(String(a)); }
    await c.wait(250);
    if (fill) {
      plus.remove();
      await c.talk(`Add more until we have ${a + b}.`);
      let n = a;
      for (const o of Bs) { o.style.visibility = ""; await c.go(o, [{transform: "translateY(-80px)", opacity: 0}, {transform: "none", opacity: 1}], 300); n++; xbadge(o, n); c.tick(n); say(String(n), {queue: true, rate: 1.15}); await c.wait(330); }
      c.setCap(`${a} + <b class=xg>${b}</b> = ${a + b}`); await c.talk(`We added ${b}.`);
      return;
    }
    await c.talk(`Plus ${b}. Push them together!`);
    await flip(Bs, () => plus.remove(), c);
    await countOn(Bs, a, c);
    c.setCap(`${a} + ${b} = <b class=xg>${a + b}</b>`);
  },
  async take({a, b, e}, c){
    const row = el("div", "xrow wrap"); row.style.fontSize = fsize(a) + "px";
    const all = range(1, a).map(() => xo(e)); row.append(...all); c.scene.append(row);
    c.setCap(String(a)); await c.talk(`We have ${a}.`);
    await c.talk(`Take away ${b}.`);
    for (const o of all.slice(a - b).reverse()) { c.tick(3); await c.go(o, [{transform: "none"}, {transform: "translateY(-14px) rotate(-12deg) scale(1.2)"}, {transform: "none"}], 330, {fill: "none"}); o.classList.add("xgone"); await c.wait(80); }
    await c.wait(200);
    await c.talk("Count what is left.");
    await countOn(all.slice(0, a - b), 0, c, {ms: 360});
    c.setCap(`${a} − ${b} = <b class=xg>${a - b}</b>`);
  },
  async hop({lo, hi, start, hops, unit = "", tick, quick}, c){
    const W = 640, H = 150, pad = 34, y = 104, X = v => pad + (v - lo) / (hi - lo) * (W - 2 * pad);
    const s = sv("svg", {viewBox: `0 0 ${W} ${H}`, class: "xsvg"}); c.scene.append(s);
    sv("line", {x1: pad - 14, y1: y, x2: W - pad + 14, y2: y, stroke: "#fff", "stroke-width": 4, "stroke-linecap": "round"}, s);
    const span = hi - lo, step = tick || (span <= 24 ? 1 : span <= 60 ? 5 : 10);
    const lands = [start]; for (const d of hops) lands.push(round(lands[lands.length - 1] + d, 4));
    const labelAll = span / step <= 24;
    for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v = round(v + step, 4)) {
      sv("line", {x1: X(v), y1: y - 8, x2: X(v), y2: y + 8, stroke: "#fff", "stroke-width": 2}, s);
      if (labelAll || v === lo || v === hi) svText(s, X(v), y + 28, fmtN(v), span <= 12 ? 17 : 13, "#cfc8ee");
    }
    const mark = v => { sv("circle", {cx: X(v), cy: y, r: 7, fill: "#ffc94a"}, s); const t = svText(s, X(v), y + 30, fmtN(v) + unit, 19, "#ffc94a"); t.setAttribute("paint-order", "stroke"); t.setAttribute("stroke", "#2a2247"); t.setAttribute("stroke-width", 6); };
    const dino = svText(s, X(start), y - 8, "🦖", 30); dino.style.transition = "none";
    mark(start); c.setCap(`${fmtN(start)}${unit}`); await c.talk(`Start at ${fmtN(start)}${unit}.`);
    let at = start, hi_ = 0;
    for (const d of hops) {
      hi_++;
      const to = round(at + d, 4), x0 = X(at), x1 = X(to), mx = (x0 + x1) / 2, h = Math.min(70, 26 + Math.abs(x1 - x0) * .35);
      const arc = sv("path", {d: `M${x0} ${y - 6} Q${mx} ${y - 6 - h * 2} ${x1} ${y - 6}`, fill: "none", stroke: d > 0 ? "#3fd18a" : "#ff8f3f", "stroke-width": 4, "stroke-dasharray": 600, "stroke-dashoffset": 600}, s);
      svText(s, mx, y - 12 - h, (d > 0 ? "+" : "−") + fmtN(Math.abs(d)) + unit, 18, d > 0 ? "#3fd18a" : "#ff8f3f");
      sfx.tick(5);
      const kf = range(0, 10).map(i => { const t = i / 10, px = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1, py = (1 - t) ** 2 * (y - 6) + 2 * (1 - t) * t * (y - 6 - h * 2) + t * t * (y - 6);
        return {transform: `translate(${px - X(start)}px,${py - (y - 6)}px)`}; });
      const hd = quick ? 320 : 650;
      await Promise.all([c.go(arc, [{strokeDashoffset: 600}, {strokeDashoffset: 0}], hd), c.go(dino, kf, hd, {easing: "linear"})]);
      mark(to); at = to;
      c.setCap(`${fmtN(start)}${unit} ${hops.slice(0, hi_).map(v => (v > 0 ? "+ " : "− ") + fmtN(Math.abs(v))).join(" ")} → <b class=xg>${fmtN(to)}${unit}</b>`);
      if (quick) { say(fmtN(to), {queue: true, rate: 1.15}); await c.wait(380); } else await c.talk(fmtN(to) + unit);
    }
  },
  async groups({g, each, e = "dot", rows, label}, c){
    const total = g * each, compact = each > 12 || total > 72;
    const box = el("div", rows ? "xcol" : "xrow wrap"); c.scene.append(box);
    const fs = compact ? 26 : rows ? Math.max(14, Math.min(34, 300 / Math.max(each, g))) : fsize(total) * .9;
    box.style.fontSize = fs + "px";
    c.setCap(`${g} ${rows ? "rows" : "groups"} of ${each}`); await c.talk(`${g} ${rows ? "rows" : "groups"} of ${each}.`);
    for (let i = 0; i < g; i++) {
      const grp = el("div", rows ? "xline" : "xgrp");
      if (compact) grp.append(el("span", "xchip", `${e === "dot" ? "" : e + " "}${label ? label(i) : each}`));
      else for (let j = 0; j < each; j++) grp.append(xo(e));
      const tot = el("span", "xtot", String((i + 1) * each)); grp.append(tot);
      box.append(grp);
      c.tick(i + 2);
      await c.go(grp, [{transform: "scale(.4)", opacity: 0}, {transform: "none", opacity: 1}], 300);
      say(String((i + 1) * each), {queue: true, rate: 1.1});
      await c.wait(g > 8 ? 380 : 560);
    }
    c.setCap(`${g} × ${each} = <b class=xg>${total}</b>`);
  },
  async share({n, k, e, take = 1}, c){
    const pile = el("div", "xrow wrap"); pile.style.fontSize = fsize(n) * .85 + "px";
    const items = range(1, n).map(() => xo(e)); pile.append(...items);
    const plates = el("div", "xplates"); const P = range(1, k).map(() => { const p = el("div", "xplate"); plates.append(p); return p; });
    plates.style.fontSize = Math.max(16, Math.min(32, 220 / Math.ceil(n / k))) + "px";
    c.scene.append(pile, plates);
    c.setCap(`${n} ÷ ${k}`); await c.talk(`Share ${n} into ${k} equal groups. One each, again and again.`);
    for (let i = 0; i < n; i += k) {
      const batch = items.slice(i, i + k);
      await flip(batch, () => batch.forEach((o, j) => P[j].append(o)), c, n > 12 ? 420 : 380);
      c.tick(i / k + 2);
      if (n <= 12) await c.wait(120);
    }
    await c.wait(200);
    for (let j = 0; j < take; j++) P[j].classList.add("xsel");
    await c.talk(take > 1 ? `Count ${take} groups.` : "Count one group.");
    const per = n / k;
    await countOn(P.slice(0, take).flatMap(p => [...p.children]), 0, c, {ms: 330});
    c.setCap(take > 1 ? `${n} ÷ ${k} = ${per}, × ${take} = <b class=xg>${per * take}</b>` : `${n} ÷ ${k} = <b class=xg>${per}</b>`);
  },
  async bars({rows, glow}, c){
    const box = el("div", "xcol"); c.scene.append(box);
    const cols = ["#ffc94a", "#5ab4ff"];
    for (const r of rows) {
      const line = el("div", "xbarline");
      const bar = el("div", "xbar"); const cells = range(1, r.parts).map(() => { const d = el("i"); bar.append(d); return d; });
      if (r.partLabel != null) cells.forEach(d => d.textContent = r.partLabel);
      const lab = el("span", "xblab", "");
      line.append(bar, lab); box.append(line);
      bar.style.setProperty("--n", r.parts);
      await c.go(bar, [{clipPath: "inset(0 100% 0 0)"}, {clipPath: "inset(0 0 0 0)"}], 400);
      await c.talk(r.intro ?? `Cut it into ${r.parts} equal parts.`);
      let k = 0;
      for (const [si, cnt] of (r.shade || []).entries()) {
        for (let j = 0; j < cnt; j++) { const d = cells[k++]; d.style.background = cols[si]; c.tick(k); c.go(d, [{transform: "scaleY(.3)"}, {transform: "none"}], 200);
          lab.innerHTML = frac(k, r.parts); await c.wait(r.parts > 12 ? 160 : 300); }
        if ((r.shade || []).length > 1) await c.talk(`${si ? "plus " : ""}${cnt}`);
      }
      lab.innerHTML = r.label || frac(k, r.parts);
      await c.talk(r.say || `${k} out of ${r.parts}.`);
    }
    if (glow != null) { box.children[glow].classList.add("xwin"); sfx.tick(9); await c.wait(400); }
  },
  async grid({shade, label}, c){
    const g = el("div", "xgrid"); const cells = range(1, 100).map(() => { const d = el("i"); g.append(d); return d; }); c.scene.append(g);
    const tens = Math.floor(shade / 10), ones = shade % 10;
    await c.talk("100 little squares.");
    for (let t = 0; t < tens; t++) { for (let j = 0; j < 10; j++) cells[t * 10 + j].classList.add("on"); c.tick(t); c.setCap(String((t + 1) * 10)); say(String((t + 1) * 10), {queue: true, rate: 1.1}); await c.wait(420); }
    for (let j = 0; j < ones; j++) { cells[tens * 10 + j].classList.add("on", "x1"); c.tick(j + 3); c.setCap(String(tens * 10 + j + 1)); await c.wait(260); }
    c.setCap(label || `${shade} out of 100`); await c.talk(`${shade} out of 100.`);
  },
  async clock({from = [12, 0], to}, c){
    const s = sv("svg", {viewBox: "0 0 200 200", class: "xsvg xclock"}); c.scene.append(s);
    sv("circle", {cx: 100, cy: 100, r: 92, fill: "#fff8ec", stroke: "#ffc94a", "stroke-width": 8}, s);
    for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; svText(s, 100 + 72 * Math.sin(a), 100 - 72 * Math.cos(a) + 7, String(i), 20, "#2a2247"); }
    for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r0 = i % 5 ? 86 : 82; sv("line", {x1: 100 + r0 * Math.sin(a), y1: 100 - r0 * Math.cos(a), x2: 100 + 90 * Math.sin(a), y2: 100 - 90 * Math.cos(a), stroke: "#2a2247", "stroke-width": i % 5 ? 1 : 3}, s); }
    const hh = sv("line", {x1: 100, y1: 100, x2: 100, y2: 52, stroke: "#ff5d6c", "stroke-width": 9, "stroke-linecap": "round"}, s);
    const mh = sv("line", {x1: 100, y1: 100, x2: 100, y2: 26, stroke: "#5ab4ff", "stroke-width": 6, "stroke-linecap": "round"}, s);
    sv("circle", {cx: 100, cy: 100, r: 7, fill: "#2a2247"}, s);
    const m0 = (from[0] % 12) * 60 + from[1], m1 = m0 + (((to[0] % 12) * 60 + to[1] - m0) + 720) % 720 || m0;
    const pose = m => { hh.setAttribute("transform", `rotate(${(m / 2) % 360} 100 100)`); mh.setAttribute("transform", `rotate(${(m * 6) % 360} 100 100)`);
      const H = Math.floor(m / 60) % 12 || 12, M = Math.round(m % 60); c.cap.innerHTML = `${H}:${String(M).padStart(2, "0")}`; };
    pose(m0); await c.talk(from[0] === 12 && from[1] === 0 && m1 !== m0 ? "Watch the hands move." : `Start at ${from[0]}:${String(from[1]).padStart(2, "0")}.`);
    const dur = AD(Math.min(4200, 900 + (m1 - m0) * 6)), t0 = performance.now();
    await new Promise(res => { const f = now => { const t = Math.min(1, (now - t0) / dur), e = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2; pose(m0 + (m1 - m0) * e); if (t < 1) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
    c.alive(); pose(m1);
    const H = to[0] % 12 || 12;
    await c.talk(`The short red hand points to ${H}.`);
    await c.talk(to[1] === 0 ? "The long blue hand points to 12." : `The long blue hand shows ${to[1]} minutes.`);
  },
  async race({items, want = "max"}, c){
    const box = el("div", "xcol"); c.scene.append(box);
    const vals = items.map(i => i.v), mx = Math.max(...vals.map(Math.abs), 1e-9);
    const win = vals.indexOf(want === "max" ? Math.max(...vals) : Math.min(...vals));
    const lines = items.map(it => { const line = el("div", "xraceline"); const lab = el("span", "xrlab", it.html); const bar = el("div", "xrbar"); line.append(lab, bar); box.append(line); return {line, bar}; });
    await c.talk(want === "max" ? "Let's see how big each one is." : "Let's see how small each one is.");
    for (const [i, {bar}] of lines.entries()) {
      const w = Math.max(2, items[i].v / mx * 100);
      sfx.tick(i + 3); await c.go(bar, [{width: "0%"}, {width: w + "%"}], 700, {easing: "cubic-bezier(.2,.8,.3,1)"});
      if (items[i].say) await c.talk(items[i].say); else await c.wait(250);
    }
    lines[win].line.classList.add("xwin"); lines[win].line.append(el("span", "xcrown", "👑"));
    sfx.tick(10); await c.talk(want === "max" ? "This one is the biggest!" : "This one is the smallest!");
  },
  async steps({lines, say: sayL = []}, c){
    const box = el("div", "xsteps"); c.scene.append(box);
    for (const [i, h] of lines.entries()) {
      const ln = el("div", "xstep" + (i === lines.length - 1 ? " last" : ""), h);
      box.append(ln); sfx.tick(i + 3);
      await c.go(ln, [{transform: "translateX(-30px)", opacity: 0}, {transform: "none", opacity: 1}], 320);
      ln.querySelectorAll("mark").forEach(m => c.go(m, [{transform: "scale(1.5)"}, {transform: "none"}], 400));
      await c.talk(sayL[i] || h, 250);
    }
  },
  async walk({w, h, unit = ""}, c){
    const sc = Math.min(300 / w, 140 / h), RW = w * sc, RH = h * sc, ox = (380 - RW) / 2, oy = 30;
    const s = sv("svg", {viewBox: `0 0 380 ${RH + 64}`, class: "xsvg"}); c.scene.append(s);
    sv("rect", {x: ox, y: oy, width: RW, height: RH, fill: "#5ab4ff33", stroke: "#fff6", "stroke-width": 3}, s);
    const P = [[ox, oy], [ox + RW, oy], [ox + RW, oy + RH], [ox, oy + RH], [ox, oy]], L = [w, h, w, h];
    const dot = sv("circle", {cx: ox, cy: oy, r: 9, fill: "#ffc94a"}, s);
    let tot = 0; const parts = [];
    for (let i = 0; i < 4; i++) {
      const [x0, y0] = P[i], [x1, y1] = P[i + 1];
      const seg = sv("line", {x1: x0, y1: y0, x2: x0, y2: y0, stroke: "#ffc94a", "stroke-width": 7, "stroke-linecap": "round"}, s);
      const dur = AD(650), t0 = performance.now();
      await new Promise(res => { const f = now => { const t = Math.min(1, (now - t0) / dur), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; seg.setAttribute("x2", x); seg.setAttribute("y2", y); dot.setAttribute("cx", x); dot.setAttribute("cy", y); t < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
      c.alive();
      const mx = (x0 + x1) / 2 + (i === 1 ? 26 : i === 3 ? -26 : 0), my = (y0 + y1) / 2 + (i === 0 ? -10 : i === 2 ? 26 : 6);
      svText(s, mx, my, L[i] + unit, 18, "#ffc94a");
      tot += L[i]; parts.push(L[i]); sfx.tick(i + 3);
      c.setCap(parts.join(" + ") + (i ? ` = ${tot}` : "")); await c.talk(i ? String(tot) : String(L[i]));
    }
    c.setCap(`${parts.join(" + ")} = <b class=xg>${tot}${unit}</b>`);
  },
  async angle({deg, ref = 90, line}, c){
    const s = sv("svg", {viewBox: "0 0 300 170", class: "xsvg"}); c.scene.append(s);
    const O = [150, 150], R = 110, pt = (a, r = R) => [O[0] + r * Math.cos(-a * Math.PI / 180), O[1] + r * Math.sin(-a * Math.PI / 180)];
    const arcD = (a0, a1, r) => { const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r); return `M${O[0]} ${O[1]} L${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${x1} ${y1}Z`; };
    if (line != null) {
      sv("line", {x1: 20, y1: 150, x2: 280, y2: 150, stroke: "#fff", "stroke-width": 5, "stroke-linecap": "round"}, s);
      sv("path", {d: arcD(0, line, 60), fill: "#5ab4ff88"}, s);
      const [kx, ky] = pt(line); sv("line", {x1: 150, y1: 150, x2: kx, y2: ky, stroke: "#fff", "stroke-width": 5, "stroke-linecap": "round"}, s);
      const [lx, ly] = pt(line / 2, 82); svText(s, lx, ly + 6, line + "°", 17, "#5ab4ff");
      await c.talk("A straight line is 180 degrees.");
    } else {
      sv("line", {x1: 150, y1: 150, x2: 270, y2: 150, stroke: "#fff", "stroke-width": 5, "stroke-linecap": "round"}, s);
      if (ref) { sv("path", {d: "M150 150 L150 40", stroke: "#fff5", "stroke-width": 3, "stroke-dasharray": "6 6"}, s); sv("rect", {x: 150, y: 132, width: 18, height: 18, fill: "none", stroke: "#fff8", "stroke-width": 2}, s); }
    }
    const from = line != null ? line : 0, to = line != null ? 180 : deg;
    const wedge = sv("path", {fill: "#ffc94a77"}, s), arm = sv("line", {x1: 150, y1: 150, stroke: "#ffc94a", "stroke-width": 6, "stroke-linecap": "round"}, s);
    const num = svText(s, 150, 30, "", 24, "#ffc94a");
    const dur = AD(1600), t0 = performance.now();
    await new Promise(res => { const f = now => { const t = Math.min(1, (now - t0) / dur), a = from + (to - from) * (1 - (1 - t) ** 2), [x, y] = pt(a);
      wedge.setAttribute("d", arcD(from, Math.max(from + .01, a), 46)); arm.setAttribute("x2", x); arm.setAttribute("y2", y); num.textContent = Math.round(a - from) + "°"; t < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
    c.alive();
    if (line != null) { c.setCap(`180° − ${line}° = <b class=xg>${180 - line}°</b>`); await c.talk(`The rest is ${180 - line} degrees.`); }
    else { const kind = deg < 90 ? "acute: less than 90°" : deg === 90 ? "right: exactly 90°" : deg < 180 ? "obtuse: more than 90°" : "straight: 180°";
      c.setCap(`${deg}° → <b class=xg>${kind}</b>`); await c.talk(`${deg} degrees.`); }
  },
  async coord({x, y, r = 5}, c){
    const S_ = 300, u = (S_ - 40) / (2 * r), P = (a, b) => [S_ / 2 + a * u, S_ / 2 - b * u];
    const s = sv("svg", {viewBox: `0 0 ${S_} ${S_}`, class: "xsvg xsq"}); c.scene.append(s);
    for (let i = -r; i <= r; i++) { const [gx] = P(i, 0), [, gy] = P(0, i); sv("line", {x1: gx, y1: 20, x2: gx, y2: S_ - 20, stroke: i ? "#fff2" : "#fff", "stroke-width": i ? 1 : 3}, s); sv("line", {x1: 20, y1: gy, x2: S_ - 20, y2: gy, stroke: i ? "#fff2" : "#fff", "stroke-width": i ? 1 : 3}, s);
      if (i) { svText(s, gx, S_ / 2 + 16, fmtN(i), 11, "#cfc8ee"); svText(s, S_ / 2 - 12, gy + 4, fmtN(i), 11, "#cfc8ee"); } }
    const dot = sv("circle", {r: 9, fill: "#ffc94a", cx: S_ / 2, cy: S_ / 2}, s);
    await c.talk("Start in the middle, at zero.");
    const move = async (ax, ay, bx, by, col) => { const seg = sv("line", {x1: ax, y1: ay, x2: ax, y2: ay, stroke: col, "stroke-width": 6, "stroke-linecap": "round"}, s); s.append(dot);
      const dur = AD(900), t0 = performance.now(); await new Promise(res => { const f = now => { const t = Math.min(1, (now - t0) / dur); const px = ax + (bx - ax) * t, py = ay + (by - ay) * t; seg.setAttribute("x2", px); seg.setAttribute("y2", py); dot.setAttribute("cx", px); dot.setAttribute("cy", py); t < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); }); c.alive(); };
    const [x0, y0] = P(0, 0), [x1] = P(x, 0), [, y1] = P(0, y);
    await move(x0, y0, x1, y0, "#ff8f3f"); c.setCap(`(${fmtN(x)}, ?)`); await c.talk(`Go ${x < 0 ? "left" : "right"} to ${fmtN(x)}.`);
    await move(x1, y0, x1, y1, "#3fd18a"); c.setCap(`(${fmtN(x)}, <b class=xg>${fmtN(y)}</b>)`); await c.talk(`Then ${y < 0 ? "down" : "up"} to ${fmtN(y)}.`);
  },
  async pattern({seq, unit, next}, c){
    const row = el("div", "xrow pat"); c.scene.append(row);
    const items = seq.map(h => el("span", "xpat", h)); const q = el("span", "xpat xq", "?"); row.append(...items, q);
    await c.talk("Find the part that repeats.");
    for (let i = 0; i + unit <= items.length; i += unit) {
      const ch = items.slice(i, i + unit); ch.forEach(o => o.classList.add("xbox", "k" + (i / unit % 2))); sfx.tick(i / unit + 3);
      await c.wait(650);
    }
    const left = items.length % unit;
    if (left) { items.slice(items.length - left).forEach(o => o.classList.add("xbox", "k" + (Math.floor(items.length / unit) % 2))); await c.wait(400); }
    await c.talk("Then it starts again.");
    q.innerHTML = next; q.classList.remove("xq"); q.classList.add("xbox", "xnew"); sfx.tick(10);
    await c.go(q, [{transform: "translateY(-60px)", opacity: 0}, {transform: "none", opacity: 1}], 450);
  },
  async match({a, b}, c){
    const row = el("div", "xrow"); const A = el("span", "xshape", a), Bn = el("span", "xshape", b); row.append(A, el("span", "xop", "→"), Bn); c.scene.append(row);
    await c.talk("Put it on top. Do they fit?");
    const ra = A.getBoundingClientRect(), rb = Bn.getBoundingClientRect();
    await c.go(A, [{transform: "none"}, {transform: `translate(${rb.left - ra.left}px,${rb.top - ra.top}px) rotate(360deg)`, opacity: .75}], 1000, {easing: "ease-in-out"});
    Bn.classList.add("xwin"); sfx.tick(10); await c.talk("They fit! Same shape.");
  },
  async level({vals, e}, c){
    const mx = Math.max(...vals), mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const box = el("div", "xlevel"); c.scene.append(box);
    const cols = vals.map(v => { const col = el("div", "xlcol"); const b = el("div", "xlbar"); b.style.height = v / mx * 100 + "%"; const t = el("span", "xltop", String(v)); col.append(t, b); box.append(col); return {b, t}; });
    await c.talk(`Put all ${vals.reduce((a, b) => a + b, 0)} together, then share them out evenly.`);
    await Promise.all(cols.map(({b, t}) => { t.textContent = fmtN(round(mean, 2)); return c.go(b, [{height: b.style.height}, {height: mean / mx * 100 + "%"}], 1400, {easing: "ease-in-out"}); }));
    sfx.tick(9); box.classList.add("xwin");
    await c.talk(`Every bar is now ${fmtN(round(mean, 2))}.`);
  },
};
