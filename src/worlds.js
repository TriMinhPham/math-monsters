/* worlds.js — the curriculum: 4 tiers × 3 worlds × 6 levels (skill ids from skills_*.js).
 * Monster art keys: m_<id>_1..4 (minions, sliced from tier sheets), b_<id> (boss), bg_<id>.
 * map: node position on the world-map image, in % (set after looking at art/v3/raw/worldmap.png).
 */
const TIERS = [
  {name: "Hatchling", icon: "🐣", ages: "4–6", color: "#3fd18a"},
  {name: "Rookie",    icon: "⭐", ages: "6–8", color: "#5ab4ff"},
  {name: "Champion",  icon: "⚡", ages: "8–10", color: "#ffc94a"},
  {name: "Legend",    icon: "👑", ages: "10–12", color: "#ff6bd6"},
];
const WORLDS = [
  {id: "cove",    tier: 0, theme: "dino",  name: "Counting Cove",    levels: ["count5", "count10", "oneMore", "count20", "moreFewer", "numLine20"],
   mons: ["Shellbit", "Plato", "Pipwing", "Rexie"], boss: "Mama Brachia"},
  {id: "plains",  tier: 0, theme: "robot", name: "Plus Plains",      levels: ["add5", "sub5", "add10", "sub10", "bond10", "addSub20"],
   mons: ["Tinkwind", "Rollo", "Glimbot", "Beepbox"], boss: "Tractorix"},
  {id: "grove",   tier: 0, theme: "dino",  name: "Shape Grove",      levels: ["shapeMatch", "shapeCount", "patternAB", "patternABC", "sidesCorners", "longest"],
   mons: ["Clubbo", "Tootle", "Fluffraptor", "Sailo"], boss: "Geostego"},
  {id: "peaks",   tier: 1, theme: "robot", name: "Place-Value Peaks", levels: ["tensOnes", "hundreds", "compare3", "skipCount", "add2d", "sub2d"],
   mons: ["Drillmole", "Jetjax", "Skitterbot", "Magclaw"], boss: "Blocktitan"},
  {id: "canyon",  tier: 1, theme: "dino",  name: "Clock & Coin Canyon", levels: ["clockHour", "clockHalf", "clockQuarter", "coins", "shopTotal", "elapsed"],
   mons: ["Tickhead", "Coinkylo", "Sundina", "Gearaptor"], boss: "Chronotops"},
  {id: "mesa",    tier: 1, theme: "robot", name: "Measure Mesa",     levels: ["ruler", "equalGroups", "arrays", "doubleHalf", "barChart", "share"],
   mons: ["Tapearm", "Balancia", "Slinktape", "Glassbot"], boss: "Surveyon"},
  {id: "jungle",  tier: 2, theme: "dino",  name: "Times Jungle",     levels: ["times2510", "times34", "times6789", "divide", "missingFactor", "mult2d"],
   mons: ["Velocleaf", "Plumeraptor", "Vinespino", "Tribotaur"], boss: "Emerex"},
  {id: "factory", tier: 2, theme: "robot", name: "Fraction Factory", levels: ["fracShade", "fracOfSet", "fracCompare", "fracEquiv", "fracAdd", "fracLine"],
   mons: ["Halvex", "Piesaw", "Gearhound", "Beltle"], boss: "Factitan"},
  {id: "gorge",   tier: 2, theme: "dino",  name: "Geo Gorge",        levels: ["perimeter", "areaCount", "areaLW", "angleType", "pictograph", "compoundArea"],
   mons: ["Crystego", "Quetzaline", "Clawgle", "Diamankyl"], boss: "Prismarex"},
  {id: "docks",   tier: 3, theme: "robot", name: "Decimal Docks",    levels: ["tenths", "decCompare", "decAdd", "percentGrid", "percentOf", "fdp"],
   mons: ["Hydrofin", "Krakenbolt", "Beaconix", "Mantajet"], boss: "Leviathos"},
  {id: "fjord",   tier: 3, theme: "dino",  name: "Frostfire Fjord",  levels: ["negLine", "intAddSub", "coords", "angleLine", "triangleAngle", "volume"],
   mons: ["Glaciosaur", "Frostallo", "Aurorawing", "Lavicera"], boss: "Giganova"},
  {id: "citadel", tier: 3, theme: "robot", name: "Algebra Citadel",  levels: ["orderOps", "solveOne", "solveTwo", "primes", "ratio", "meanProb"],
   mons: ["Cosmotron", "Plasmaptor", "Quantaknight", "Starforge"], boss: "Celestrax"},
];
// World-map node positions (% of map image) — tuned to the generated map.
const MAP_POS = {
  cove: [17, 84], plains: [38, 70], grove: [63, 68], peaks: [85, 56], canyon: [55, 47], mesa: [62, 27],
  jungle: [36, 43], factory: [16, 33], gorge: [28, 17], docks: [47, 13], fjord: [72, 16], citadel: [91, 9],
};
