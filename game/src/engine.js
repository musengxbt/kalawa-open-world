// KALAWA engine: tide-redrawn archipelago. Deterministic worldgen (seed 20261224),
// canvas 2D, keyboard + mouse, offline, no assets, no network.
import { WORLD, ISLANDS, LANDMARKS, NPCS, QUESTS, VEHICLES, CAUSEWAYS, WEATHERS, BIOME_COLORS } from "./world.js";

const cv = document.getElementById("game"), ctx = cv.getContext("2d");
let W = innerWidth, H = innerHeight;
addEventListener("resize", () => { W = cv.width = innerWidth; H = cv.height = innerHeight; });
W = cv.width = innerWidth; H = cv.height = innerHeight;

// seeded rng so every visitor crosses the same Kalawa
let seed = 20261224;
const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const islandById = Object.fromEntries(ISLANDS.map(i => [i.id, i]));
const onIsland = (x, y, isl, pad = 0) => {
  const dx = (x - isl.x) / (isl.rx + pad), dy = (y - isl.y) / (isl.ry + pad);
  return dx * dx + dy * dy < 1;
};
const landAt = (x, y) => ISLANDS.find(i => onIsland(x, y, i));

// place landmarks ringed on their islands, NPCs at their home landmark
LANDMARKS.forEach((lm, i) => {
  const isl = islandById[lm.island], a = (i % 4) * Math.PI / 2 + rnd() * 0.7;
  lm.x = isl.x + Math.cos(a) * isl.rx * 0.55; lm.y = isl.y + Math.sin(a) * isl.ry * 0.55;
  lm.visited = false;
});
const lmByName = Object.fromEntries(LANDMARKS.map(l => [l.name, l]));
NPCS.forEach(n => { const h = lmByName[n.home]; n.x = h.x + 40; n.y = h.y + 30; n.tx = n.x; n.ty = n.y; n.t = rnd() * 300; });

// scatter: 900 trees, 260 rocks, 120 dawn shards, 60 houses, 40 wild boars
const scatter = (n, ok) => { const out = []; let guard = 0;
  while (out.length < n && guard++ < n * 60) { const x = rnd() * WORLD.w, y = rnd() * WORLD.h;
    if (ok(x, y)) out.push({ x, y, s: 0.7 + rnd() * 0.8, v: rnd() }); } return out; };
const trees  = scatter(900, (x, y) => !!landAt(x, y));
const rocks  = scatter(260, (x, y) => !!landAt(x, y));
const houses = scatter(60,  (x, y) => { const i = landAt(x, y); return i && onIsland(x, y, i, -90); });
const shards = scatter(120, () => true).map(s => ({ ...s, got: false }));
const boars  = scatter(40,  (x, y) => !!landAt(x, y)).map(b => ({ ...b, hp: 3, tx: b.x, ty: b.y, t: 0 }));
const vehicles = VEHICLES.map(v => { const h = lmByName[v.where];
  return { ...v, x: h.x + 90, y: h.y + 70, angle: 0 }; });

const player = { x: lmByName["Pasar Subuh"].x, y: lmByName["Pasar Subuh"].y + 60, vx: 0, vy: 0,
  hp: 100, stamina: 100, gold: 40, shards: 0, vehicle: null, face: 1, walk: 0 };
let questIdx = 0, questsDone = 0, clock = 0.32; // 0..1 day; dawn start
let weather = WEATHERS[0], weatherT = 0, showMap = false, toast = "", toastT = 0, started = false;
const keys = {}, mouse = { x: 0, y: 0, down: false };
addEventListener("keydown", e => { keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === "m") showMap = !showMap;
  if (e.key === "Enter") started = true;
  if (e.key.toLowerCase() === "e") interact(); });
addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);
addEventListener("mousemove", e => { mouse.x = e.clientX; mouse.y = e.clientY; });
addEventListener("mousedown", () => { mouse.down = true; started = true; });
addEventListener("mouseup", () => mouse.down = false);

const tide = () => 0.5 + 0.5 * Math.sin(clock * Math.PI * 4); // 0 low .. 1 high, twice a day
const causewayOpen = () => tide() < 0.55;
function onCauseway(x, y) {
  if (!causewayOpen()) return false;
  return CAUSEWAYS.some(([a, b]) => {
    const A = islandById[a], B = islandById[b];
    const dx = B.x - A.x, dy = B.y - A.y, L2 = dx * dx + dy * dy;
    const t = Math.max(0, Math.min(1, ((x - A.x) * dx + (y - A.y) * dy) / L2));
    const px = A.x + t * dx, py = A.y + t * dy;
    return (x - px) ** 2 + (y - py) ** 2 < 46 ** 2;
  });
}
const walkable = (x, y) => !!landAt(x, y) || onCauseway(x, y);
function say(msg) { toast = msg; toastT = 260; }

function interact() {
  if (player.vehicle) { player.vehicle = null; say("Turun. Jalan kaki lagi."); return; }
  const v = vehicles.find(v => Math.hypot(v.x - player.x, v.y - player.y) < 80);
  if (v) { player.vehicle = v; say("Naik " + v.name + " — E untuk turun."); return; }
  const n = NPCS.find(n => Math.hypot(n.x - player.x, n.y - player.y) < 80);
  if (n) { say(n.name + " (" + n.job + "): \"Pasang " + (causewayOpen() ? "surut, jalan batu terbuka." : "naik, jalan batu tenggelam.") + "\""); return; }
  const q = QUESTS[questIdx % QUESTS.length], t = lmByName[q.to];
  if (Math.hypot(t.x - player.x, t.y - player.y) < 110) {
    questsDone++; player.gold += q.reward; questIdx++;
    say("Quest selesai! +" + q.reward + " emas. Berikutnya: " + QUESTS[questIdx % QUESTS.length].title);
  }
}

function step() {
  clock = (clock + 1 / (60 * 240)) % 1; // 4-minute day
  if (++weatherT > 60 * 45) { weatherT = 0; weather = WEATHERS[Math.floor(rnd() * WEATHERS.length)]; }
  if (toastT > 0) toastT--;
  const sprint = keys["shift"] && player.stamina > 1;
  let sp = player.vehicle ? player.vehicle.speed : sprint ? 4.6 : 2.9;
  if (sprint && !player.vehicle) player.stamina = Math.max(0, player.stamina - 0.35);
  else player.stamina = Math.min(100, player.stamina + 0.25);
  let dx = (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0);
  let dy = (keys["s"] || keys["arrowdown"] ? 1 : 0) - (keys["w"] || keys["arrowup"] ? 1 : 0);
  if (mouse.down && started) { // mouse steer toward cursor
    const cx = W / 2, cy = H / 2, mx = mouse.x - cx, my = mouse.y - cy, m = Math.hypot(mx, my);
    if (m > 30) { dx = mx / m; dy = my / m; }
  }
  const m = Math.hypot(dx, dy) || 1;
  const nx = player.x + dx / m * sp * (dx || dy ? 1 : 0), ny = player.y + dy / m * sp * (dx || dy ? 1 : 0);
  const canSwim = player.vehicle && !player.vehicle.land;
  if (canSwim || walkable(nx, player.y)) player.x = Math.max(30, Math.min(WORLD.w - 30, nx));
  if (canSwim || walkable(player.x, ny)) player.y = Math.max(30, Math.min(WORLD.h - 30, ny));
  if (dx) player.face = Math.sign(dx);
  if (dx || dy) player.walk += 0.18;
  if (player.vehicle) { player.vehicle.x = player.x; player.vehicle.y = player.y;
    if (dx || dy) player.vehicle.angle = Math.atan2(dy, dx); }
  // swimming without a boat is slow and tiring, never deadly
  if (!walkable(player.x, player.y) && !player.vehicle) player.stamina = Math.max(0, player.stamina - 0.2);
  shards.forEach(s => { if (!s.got && Math.hypot(s.x - player.x, s.y - player.y) < 42) {
    s.got = true; player.shards++; say("Serpih fajar " + player.shards + "/120"); } });
  LANDMARKS.forEach(l => { if (!l.visited && Math.hypot(l.x - player.x, l.y - player.y) < 130) {
    l.visited = true; say("Landmark: " + l.name + " — " + l.lore); } });
  NPCS.forEach(n => { if (--n.t < 0) { n.t = 200 + rnd() * 300;
      const h = lmByName[n.home]; n.tx = h.x + (rnd() - 0.5) * 320; n.ty = h.y + (rnd() - 0.5) * 240; }
    const d = Math.hypot(n.tx - n.x, n.ty - n.y);
    if (d > 4) { n.x += (n.tx - n.x) / d * 0.7; n.y += (n.ty - n.y) / d * 0.7; } });
  boars.forEach(b => { if (--b.t < 0) { b.t = 160 + rnd() * 240;
      b.tx = b.x + (rnd() - 0.5) * 420; b.ty = b.y + (rnd() - 0.5) * 420; }
    const d = Math.hypot(b.tx - b.x, b.ty - b.y);
    if (d > 4 && walkable(b.tx, b.ty)) { b.x += (b.tx - b.x) / d * 0.9; b.y += (b.ty - b.y) / d * 0.9; } });
}
export { cv, ctx, step, player, vehicles, trees, rocks, houses, shards, boars,
  questIdx: () => questIdx, questsDone: () => questsDone, clock: () => clock,
  weather: () => weather, showMap: () => showMap, toast: () => toast, started: () => started,
  tide, causewayOpen, lmByName, say };
export const view = () => ({ W, H });
