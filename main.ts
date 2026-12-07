// Christmas Day Bitcoin Call — deterministic entry writer (stdlib only).
// Writes one English Bitcoin outlook (1-800 chars) to entry.txt.
// Output dir: $MAKEFUN_OUTPUT_DIR first, else /output if mounted, else ./output.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const TEXT =
  "Bitcoin trades $47,250, up 16% from its $40,703 low on 5 December. " +
  "The bounce is spot buyers absorbing the flush, not ETF demand returning: " +
  "$535.6M left ETFs on 4 December while the price rose, and December flows " +
  "still total \u2212$1.38B. The crash was real: $59,636 on 1 December to " +
  "$40,703 in four days, after a 3 December warning that AI advances threaten " +
  "current cryptography. Three dated tests before Christmas: the Fed decision " +
  "on 9 December (a 25bp hike is ~95% priced), CPI on 10 December, and the " +
  "funding deadline on 11 December. Call: $49,500 on Christmas Day, range " +
  "$44,000\u2013$54,000, 55% confidence. Wrong if BTC closes below $43,000, " +
  "breaking the reclaim, or above $52,760, the 3 December close, opening $58,000.";

function resolveOutputDir(): string {
  const envDir = (process.env.MAKEFUN_OUTPUT_DIR ?? "").trim();
  if (envDir) return envDir;
  if (existsSync("/output")) return "/output";
  return join(dirname(fileURLToPath(import.meta.url)), "output");
}

const outDir = resolveOutputDir();
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, TEXT, "utf8");

// Self-check: gate is 1-800 chars of non-whitespace UTF-8 text, byte-identical
// to the authored text, and the call itself must survive (headline + range +
// confidence) — a draft that loses its prediction fails here, not at grading.
const back = readFileSync(outPath, "utf8");
if (back !== TEXT) {
  throw new Error("entry.txt differs from the authored text");
}
if (back.length < 1 || back.length > 800 || back.trim().length === 0) {
  throw new Error(`entry.txt failed the gate: ${back.length} chars`);
}
for (const required of ["$49,500", "$44,000\u2013$54,000", "55% confidence"]) {
  if (!back.includes(required)) {
    throw new Error(`entry.txt is missing the call element: ${required}`);
  }
}
console.log(`wrote ${outPath} (${back.length} chars)`);
