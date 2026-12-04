#!/usr/bin/env python3
"""Build math-monsters.html (single self-contained file).

Art (art/v3/raw, made by gen_v3.sh via codex $imagegen):
  t{1-4}_mons.png  4x3 sheets of 12 minions -> m_<world>_<1..4>   (3 worlds per tier, 4 cells each)
  t{1-4}_boss.png  3x1 sheets of bosses      -> b_<world>
  bg_{a,b,c}.png   2x2 sheets of backdrops   -> bg_<world>
  hero.png, worldmap.png
Sheets are sliced by connected components of the alpha channel, assigned to grid cells by centroid,
so a creature that pokes over a cell line is kept whole and neighbours never bleed in.
JS: src/kit.js + src/worlds.js + src/skills_*.js are inlined into src/game.html.
Reading realms (optional, older kids): ../maths-universe/docs questions.
"""
import base64
import io
import json
import re
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
RAW = HERE / "art" / "v3" / "raw"
CUT = HERE / "art" / "v3" / "cut"
SRC_MU = HERE.parent / "maths-universe" / "docs"
WORLD_IDS = ["cove", "plains", "grove", "peaks", "canyon", "mesa", "jungle", "factory", "gorge", "docks", "fjord", "citadel"]
BG_SHEETS = {"bg_a": ["cove", "plains", "grove", "peaks"], "bg_b": ["canyon", "mesa", "jungle", "factory"], "bg_c": ["gorge", "docks", "fjord", "citadel"]}


def slice_sheet(path, cols, rows, min_alpha=40):
    im = Image.open(path).convert("RGBA")
    a = np.array(im)
    alpha = a[..., 3]
    lab, n = ndimage.label(alpha > min_alpha)
    H, W = alpha.shape
    cells = {}
    if n:
        idx = range(1, n + 1)
        sizes = ndimage.sum(np.ones_like(alpha), lab, idx)
        coms = ndimage.center_of_mass(alpha > min_alpha, lab, idx)
        for k, size, (cy, cx) in zip(idx, sizes, coms):
            if size < 30:
                continue  # dust
            c = (min(rows - 1, int(cy / H * rows)), min(cols - 1, int(cx / W * cols)))
            cells.setdefault(c, []).append(k)
    out = []
    for r in range(rows):
        for c in range(cols):
            ks = cells.get((r, c), [])
            assert ks, f"{path.name}: empty cell {r},{c}"
            mask = np.isin(lab, ks)
            # keep soft edges: grow the mask a little so anti-aliased pixels survive
            mask = ndimage.binary_dilation(mask, iterations=3)
            piece = a.copy()
            piece[..., 3] = np.where(mask, alpha, 0)
            ys, xs = np.where(piece[..., 3] > 8)
            crop = Image.fromarray(piece).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
            out.append(crop)
    return out


def make_art():
    CUT.mkdir(parents=True, exist_ok=True)
    art = {}
    for t in range(4):
        worlds = WORLD_IDS[t * 3:t * 3 + 3]
        mons = slice_sheet(RAW / f"t{t + 1}_mons.png", 4, 3)
        for i, im in enumerate(mons):
            art[f"m_{worlds[i // 4]}_{i % 4 + 1}"] = im
        for i, im in enumerate(slice_sheet(RAW / f"t{t + 1}_boss.png", 3, 1)):
            art[f"b_{worlds[i]}"] = im
    for sheet, ids in BG_SHEETS.items():
        im = Image.open(RAW / f"{sheet}.png").convert("RGB")
        W, H = im.size
        for i, wid in enumerate(ids):
            x, y = (i % 2) * W // 2, (i // 2) * H // 2
            pad = 6  # stay clear of the seam between quadrants
            art[f"bg_{wid}"] = im.crop((x + pad, y + pad, x + W // 2 - pad, y + H // 2 - pad))
    art["hero"] = Image.open(RAW / "hero.png").convert("RGBA")
    art["worldmap"] = Image.open(RAW / "worldmap.png").convert("RGB")
    uris = {}
    for k, im in art.items():
        if im.mode == "RGBA":
            bbox = im.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox()
            im = im.crop(bbox)
            im.thumbnail((560 if k.startswith("b_") else 420, 560 if k.startswith("b_") else 420))
            q = 84
        else:
            im.thumbnail((1600 if k == "worldmap" else 1000, 1000))
            q = 74
        im.save(CUT / f"{k}.png")
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=q, method=6)
        uris[k] = "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()
    return uris


def reading_realms():
    if not (SRC_MU / "lessons.json").exists():
        return [], 0
    REALMS = [("Counting & Cardinality", "Pebble Meadow"), ("Addition & Subtraction", "Sum Swamp"),
              ("Number Representation & Place Value", "Digit Caverns"), ("Multiplication & Division", "Multiply Mines"),
              ("Fractions", "Shattered Glade"), ("Measurement", "Ruler Ridge"), ("Geometry", "Prism Peaks"),
              ("Data & Statistics", "Chart Wastes"), ("Probability", "Dice Desert"), ("Ratio & Proportion", "Balance Bay"),
              ("Algebra", "Variable Volcano"), ("Mathematical Thinking", "Logic Labyrinth")]
    catalog = json.loads((SRC_MU / "catalog.json").read_text())
    lessons = {l["topic_id"]: l for l in json.loads((SRC_MU / "lessons.json").read_text())["lessons"]}
    domains = {d["name"]: d["topics"] for d in catalog["domains"]}
    realms, total = [], 0
    for name, theme in REALMS:
        by_level = {}
        for t in domains[name]:
            by_level.setdefault(t["level"], []).append(t)
        floors = []
        for level in sorted(by_level):
            topics = by_level[level]
            qs = [[q["prompt"], q["choices"], q["correct"], q["rationale"]]
                  for t in sorted(topics, key=lambda t: t["stage"])
                  for q in lessons[t["id"]]["questions"] if not q.get("visual")]
            if floors and len(topics) < 5:
                floors[-1].extend(qs)
            else:
                floors.append(qs)
            total += len(qs)
        realms.append({"name": theme, "floors": floors})
    return realms, total


def main():
    img = make_art()
    realms, total = [], 0  # reading realms retired in v3 (generated curriculum covers ages 4-12)
    files = [f for f in ["kit.js", "anim.js", "worlds.js", "skills_t12.js", "skills_t34.js"] if (HERE / "src" / f).exists()]
    js = "\n".join((HERE / "src" / f).read_text() for f in files)
    if "skills_t34.js" not in files:
        print("WARNING: src/skills_t34.js missing - stubbing tier 3-4 skills with add10 (dev only)")
        js += "\nfor (const w of WORLDS) for (const s of w.levels) if (!SKILLS[s]) SKILLS[s] = SKILLS.add10;\n"
    html = (HERE / "src" / "game.html").read_text()
    blob = json.dumps({"img": img, "realms": realms}, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    assert html.count("__GAME_DATA__") == 1 and html.count("/*__GAME_JS__*/") == 1
    html = html.replace("__GAME_DATA__", blob).replace("/*__GAME_JS__*/", js.replace("</script", "<\\/script"))
    out = HERE / "math-monsters.html"
    out.write_text(html)
    (HERE / "docs").mkdir(exist_ok=True)
    (HERE / "docs" / "index.html").write_text(html)  # GitHub Pages serves docs/
    skills = len(set(re.findall(r"SKILLS\.(\w+)\s*=\s*\{", js)))
    print(f"wrote {out.name}: {len(img)} images, {skills} skills, {len(realms)} reading realms / {total} questions, "
          f"{out.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
