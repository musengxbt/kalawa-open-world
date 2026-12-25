// KALAWA entry program (Node 22): copies game/ + screenshots/ to out/ and writes
// the dossier with the kit's own builder, byte for byte as the scorer does.
import { cpSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { buildDossier } from "./vendor/makefun-game.ts";

const out = process.argv[2] || "out";
mkdirSync(out, { recursive: true });
cpSync("game", out + "/game", { recursive: true });
if (existsSync("screenshots")) cpSync("screenshots", out + "/screenshots", { recursive: true });
writeFileSync(out + "/dossier.json", buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
}));
console.log("KALAWA dossier written to " + out + "/dossier.json");
