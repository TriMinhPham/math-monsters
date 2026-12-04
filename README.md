# Math Monsters 🦖🤖

A single-file browser game for ages 4–12: answer math questions to defeat dinosaur and robot monsters.
**Play: https://triminhpham.github.io/math-monsters/**

Or run `python3 build.py` and open `math-monsters.html` locally (works from `file://`; no server, no installs).

- **12 worlds on an illustrated world map**, 4 tiers: 🐣 Hatchling (4–6), ⭐ Rookie (6–8), ⚡ Champion (8–10), 👑 Legend (10–12).
  The first world of each tier is open from the start, so older kids can jump in at their level.
- **6 levels per world** on a winding path, with a boss on level 6. Stars unlock the next level; beating a boss unlocks the next world.
- **72 skills**, generated fresh each time: counting, add/sub, shapes, patterns, place value, clocks, money, measuring,
  times tables, division, fractions, area/perimeter, angles, charts, decimals, percent, negatives, coordinates,
  volume, order of operations, equations, primes, ratio, mean/probability.
- **Made for kids who can't read yet**: every question is spoken (🔊 repeats it), pictures carry the question,
  answers have dot patterns, and wrong answers are explained by counting the objects aloud and showing the worked answer.
- **60 monsters** (48 minions + 12 bosses) to collect in the 📖 monster book. Monsters get more complex in higher tiers.
- Keys: 1–4 answer, Enter continue, P potion, H hint. Brave mode (⚙️) adds a timer for double rewards.

## Layout
    src/game.html      UI shell (map, world, battle, dex)
    src/kit.js         skill contract + helpers
    src/worlds.js      curriculum: tiers, worlds, levels, monster names, map positions
    src/skills_t12.js  Hatchling + Rookie skills      src/skills_t34.js  Champion + Legend skills
    art/v3/prompts     image prompts (sheets of 12 minions / 3 bosses / 4 backdrops, map, hero)
    art/v3/raw         generated sheets   art/v3/cut  sliced sprites (build output)

## Build & test
    ./gen_v3.sh               # (re)generate missing art with codex $imagegen, 4 jobs at a time
    python3 build.py          # slice sheets, inline art + JS -> math-monsters.html and docs/index.html
    python3 test/smoke.py     # 72 skills x300 contract checks + full playthrough in headless Chrome (desktop + mobile)
