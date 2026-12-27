// Convert one set from the same English archive as the original 100.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = new URL("../", import.meta.url);
const archive = fileURLToPath(new URL("../Greed_Island_Cards/_sources/Greed-Island-Cards-US-REV1.0.zip", root));
const entries = execFileSync("tar", ["-tf", archive], { encoding: "utf8" }).split(/\r?\n/);
const set = process.argv.includes("--spells") ? "spells" : "general";
const cards = set === "spells"
  ? Array.from({ length: 40 }, (_, index) => ({ number: String(1001 + index) }))
  : JSON.parse(readFileSync(new URL("app/general-cards.json", root), "utf8"));

for (const kind of ["cards", "thumbs"]) {
  mkdirSync(new URL(`public/${kind}/${set}/`, root), { recursive: true });
}
for (const { number } of cards) {
  // The source filename for Gatekeeper differs from the number printed on its face.
  const id = number === "10388" ? "10338" : number;
  const entry = entries.find(path => path.includes("/" + id + " - ") && path.endsWith(".png"));
  if (!entry) throw new Error("Missing card " + number);
  const source = sharp(execFileSync("tar", ["-xOf", archive, entry], { maxBuffer: 10000000 }));
  for (const [kind, width, quality] of [["cards", 827, 90], ["thumbs", 260, 75]]) {
    const target = new URL(`public/${kind}/${set}/${number}.webp`, root);
    await source.clone().resize(width).webp({ quality }).toFile(fileURLToPath(target));
  }
}
console.log(`Prepared ${cards.length} cards and thumbnails (${set}).`);
