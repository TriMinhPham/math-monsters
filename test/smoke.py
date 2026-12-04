#!/usr/bin/env python3
"""Headless smoke test (real Chrome via Playwright).

1. Every skill (72) x 300 generations: contract holds (choices unique, ans matches, pictures match counts).
2. Plays levels end-to-end: map -> world -> battle -> victory/defeat, unlocks, dex, reload — desktop + mobile.
Usage: python3 test/smoke.py [--shots DIR]
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
URL = (ROOT / "math-monsters.html").as_uri() + "?fast=1"
SHOTS = Path(sys.argv[sys.argv.index("--shots") + 1]) if "--shots" in sys.argv else None

CHECK_SKILLS = r"""(() => {
  const bad = [], div = document.createElement('div'), {SKILLS, WORLDS} = __MM;
  const ids = WORLDS.flatMap(w => w.levels);
  for (const id of ids) {
    if (!SKILLS[id]) { bad.push(id + ' missing'); continue; }
    for (let k = 0; k < 300; k++) {
      let q; try { q = SKILLS[id].gen(); } catch (e) { bad.push(id + ' threw ' + e.message); break; }
      const all = JSON.stringify(q);
      if (/undefined|NaN|Infinity/.test(all)) { bad.push(id + ' has undefined/NaN: ' + all.slice(0, 200)); break; }
      if (!q.say || !q.pic) { bad.push(id + ' missing say/pic'); break; }
      if (!(q.correct >= 0 && q.correct < q.choices.length)) { bad.push(id + ' correct idx'); break; }
      if (q.choices.length < 2 || q.choices.length > 4) { bad.push(id + ' choice count ' + q.choices.length); break; }
      const vals = q.choices.map(c => String(c.val));
      if (new Set(vals).size !== vals.length) { bad.push(id + ' duplicate vals ' + vals); break; }
      if (String(q.ans) !== String(q.choices[q.correct].val)) { bad.push(`${id} ans ${q.ans} != ${q.choices[q.correct].val}`); break; }
      if (q.cnt) {
        div.innerHTML = q.pic;
        const s = [...div.querySelectorAll('.cnt')].reduce((a, o) => a + +(o.dataset.v || 1), 0);
        if (s !== +q.ans) { bad.push(`${id} picture shows ${s} but ans ${q.ans}`); break; }
      }
      if (q.explain && q.explain.fill != null && !/class="slot"/.test(q.pic)) { bad.push(id + ' fill without slot'); break; }
    }
  }
  return bad.slice(0, 15);
})()"""


# Every skill's wrong-answer explanation: an animation (anim.js) or in-picture counting. Plays each anim in fast mode.
CHECK_ANIMS = r"""(async () => {
  const bad = [], {SKILLS, WORLDS} = __MM, st = document.createElement('div');
  st.className = 'xstage'; st.style.cssText = 'position:fixed;left:0;top:0;width:600px;opacity:.01;z-index:-1'; document.body.append(st);
  const kinds = {};
  for (const id of WORLDS.flatMap(w => w.levels)) {
    for (let k = 0; k < 12; k++) {
      const q = SKILLS[id].gen(), ex = q.explain || {};
      if (!ex.anim && !(ex.count || []).length) { bad.push(id + ' has no animation or counting'); break; }
      if (!ex.anim) { kinds[id] = 'count'; break; }
      kinds[id] = ex.anim.t;
      try { if (!(await playAnim(ex.anim, st, ex.text))) { bad.push(id + ' anim stopped'); break; } }
      catch (e) { bad.push(id + ' anim threw ' + e.message + ' ' + JSON.stringify(ex.anim).slice(0, 160)); break; }
      if (!st.querySelector('.xscene').children.length) { bad.push(id + ' empty scene'); break; }
    }
  }
  st.remove();
  return {bad: bad.slice(0, 15), kinds};
})()"""


def shot(page, name):
    if SHOTS:
        SHOTS.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(SHOTS / f"{name}.png"))


def st(page, expr):
    return page.evaluate(f"(() => {{ const B = __MM.B, S = __MM.S(); return {expr}; }})()")


def wait_ready(page):
    page.wait_for_function("__MM.B.active && !__MM.B.busy && !__MM.B.waiting", timeout=5000)


def play(page, wid, li, wrong_first=0, wrong_always=False, shots=None):
    page.evaluate(f"closeModal(); startLevel(__MM.WORLDS.find(w => w.id === '{wid}'), {li})")
    misses = 0
    for _ in range(300):
        if not st(page, "B.active"):
            return
        wait_ready(page)
        c, n = st(page, "B.q.correct"), st(page, "B.q.choices.length")
        if wrong_always or misses < wrong_first:
            page.click(f"#choices .choice:nth-child({(c + 1) % n + 1})")
            page.wait_for_function("!__MM.B.active || document.querySelector('#next.on')", timeout=15000)
            misses += 1
            if not st(page, "B.active"):
                return
            assert page.locator("#choices .choice.pulse").count() == 1
            if st(page, "!!B.q.explain.anim"):
                assert page.locator("#pic .xcap.done").count() == 1 and page.locator("#replay.on").count() == 1
            if shots:
                shot(page, shots)
                shots = None
            page.click("#next")
        else:
            page.click(f"#choices .choice:nth-child({c + 1})")
            page.wait_for_function("!__MM.B.busy || !__MM.B.active", timeout=8000)
    raise AssertionError("level did not finish")


def main():
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        for vp in ({"width": 1280, "height": 900}, {"width": 390, "height": 844}):
            tag = "desk" if vp["width"] > 600 else "mobile"
            page = browser.new_context(viewport=vp, has_touch=tag == "mobile").new_page()
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("console", lambda m: m.type == "error" and errors.append(m.text))
            page.goto(URL)
            assert page.locator(".wnode").count() == 12
            # tier starts open, the rest locked
            assert page.locator(".wnode.locked").count() == 8
            page.wait_for_function("[...document.querySelectorAll('.wnode img')].every(i => i.complete && i.naturalWidth > 0)")
            shot(page, f"{tag}-1-map")
            if tag == "desk":
                bad = page.evaluate(CHECK_SKILLS)
                assert not bad, "\n".join(bad)
                res = page.evaluate(CHECK_ANIMS)
                assert not res["bad"], "\n".join(res["bad"])
                print("explanations:", sum(v != "count" for v in res["kinds"].values()), "animated,",
                      sum(v == "count" for v in res["kinds"].values()), "counting")

            page.click(".wnode[data-w=cove]")
            assert page.locator(".lnode").count() == 6 and page.locator(".lnode.locked").count() == 5
            shot(page, f"{tag}-2-world")

            # level 1 with 2 misses -> 2 stars; hand tutorial; explanation
            page.evaluate("startLevel(__MM.WORLDS[0], 0)")
            wait_ready(page)
            assert page.locator(".hand").count() == 1
            shot(page, f"{tag}-3-battle")
            play(page, "cove", 0, wrong_first=2, shots=f"{tag}-4-explain")
            assert st(page, "S.stars['cove-0']") == 2
            shot(page, f"{tag}-5-victory")
            page.click("#vNext")
            assert st(page, "B.li") == 1
            page.click("#flee")

            # clear Counting Cove -> Plus Plains unlocks (world unlock flow)
            for li in range(1, 6):
                play(page, "cove", li)
            assert st(page, "S.stars['cove-5']") == 3
            assert page.locator("#vWorld").count() == 1
            page.click("#vWorld")
            assert page.locator("#world.on").count() == 1 and "Plus Plains" in page.inner_text("#wname")

            # every world: play its boss level (forced open) perfectly; screenshot one question per world
            for w in page.evaluate("__MM.WORLDS.map(w => w.id)"):
                for li in range(6):
                    page.evaluate(f"startLevel(__MM.WORLDS.find(w => w.id === '{w}'), {li})")
                    wait_ready(page)
                    if li in (0, 3) and SHOTS:
                        page.wait_for_timeout(120)
                        shot(page, f"{tag}-q-{w}-{li}")
                    page.click("#flee")
                play(page, w, 5)
                assert st(page, f"S.stars['{w}-5']") == 3, w
                page.click("#vBack")

            # hint (3-choice) removes one, never the right one
            page.evaluate("__MM.S().hints = 3; startLevel(__MM.WORLDS[1], 2)")
            wait_ready(page)
            page.click("#hint")
            assert page.evaluate("!document.querySelectorAll('.choice')[__MM.B.q.correct].classList.contains('gone')")
            page.click("#flee")

            # defeat
            play(page, "grove", 0, wrong_always=True)
            assert page.locator("#dAgain").count() == 1
            page.click("#dBack")

            page.evaluate("renderMap(); show('map')")
            page.click("#bDex")
            assert page.locator("#dexBody .best > div").count() == 60
            shot(page, f"{tag}-6-dex")
            page.reload()
            assert page.evaluate("__MM.S().stars['citadel-5']") == 3
            shot(page, f"{tag}-7-map-progress")
        browser.close()
    assert not errors, errors
    print("smoke OK: 72 skills x300 contract+picture checks, map/world/battle, explain, unlock flow, all 12 boss levels, "
          "hint, defeat, dex(60), reload — desktop + mobile, no JS errors")


if __name__ == "__main__":
    main()
