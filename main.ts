// Lock the Character, Lock the Look
// Deterministic, no network, no dependencies. Node 22+ runs TypeScript natively.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const entry = "LOCK THE LOOK: same original hero, every shot.\n1 REF SHEET: front/side/back/3-4 + 6 expressions, 1 outfit. Freeze anchors: face/eyes/brow/mark, hair, skin, proportions (5 heads), outfit, palette hexes. Save hero_ref.png.\n2 PROMPT: \"[anchors], [action+emotion], [place], [CU/MS/WS 35mm push-in], [soft key left, warm rim], [flat 2D, outline, cel shade]. NEG: morphing face, outfit swap, extra fingers, text, blur.\"\n3 CONTINUITY: fixed seed + hero_ref character-ref (weight .8-1) or LoRA on ref sheet; same wardrobe/props/bg per scene; N end-frame=N+1 start; keep eyeline/direction.\n4 SOUND: one voice profile, pitch/pace locked; <=2.5 words/s; TTS first, lip-sync to it, cut on pauses; ambience -24dB, music -18dB ducked, SFX on action.\n5 QC: 3 takes/shot, keep best; deflicker, inpaint hands/face, upscale 2x, interpolate 24fps; export 1080x1920 H.264 CRF18.\n6 FIX: drift=raise ref/lower motion; swap=restate outfit in anchors+NEG; lip off=shorten/re-sync; flicker=lower CFG/lock seed.";

// --- Self-verification guards -------------------------------------------
// The entry is only useful if it stays a complete, copy-pasteable formula:
// all six numbered steps present, in order, with the load-bearing
// techniques named, and inside the length budget. Fail loudly here rather
// than writing a truncated or reordered formula to /output/entry.txt.
const length = [...entry].length;
if (length < 900 || length > 1000) {
  throw new Error(`entry must be 900-1000 characters, got ${length}`);
}
if (entry.trim() !== entry || entry.trim() === "") {
  throw new Error("entry must have no padding whitespace");
}

// Exactly six numbered sections ("1 REF SHEET:" ... "6 FIX:"), in order,
// each starting its own line so the formula scans step by step.
const sectionHeadings = [
  "1 REF SHEET:",
  "2 PROMPT:",
  "3 CONTINUITY:",
  "4 SOUND:",
  "5 QC:",
  "6 FIX:",
] as const;
let cursor = -1;
for (const heading of sectionHeadings) {
  const at = entry.indexOf(`\n${heading} `);
  if (at === -1) {
    throw new Error(`entry is missing numbered section "${heading}"`);
  }
  if (at <= cursor) {
    throw new Error(`entry section "${heading}" is out of order`);
  }
  cursor = at;
}
const numberedLines = entry
  .split("\n")
  .filter((line) => /^[1-6] [A-Z]/.test(line));
if (numberedLines.length !== sectionHeadings.length) {
  throw new Error(
    `entry must have exactly 6 numbered sections, got ${numberedLines.length}`,
  );
}

// Keywords that carry the method: without any one of these the character,
// voice, or deliverable is no longer locked.
const requiredKeywords = ["seed", "LoRA", "lip-sync", "export"] as const;
for (const keyword of requiredKeywords) {
  if (!entry.includes(keyword)) {
    throw new Error(`entry is missing required keyword "${keyword}"`);
  }
}

function writeEntry(target: string): void {
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, entry, "utf8");
}

try {
  writeEntry("/output/entry.txt");
} catch {
  writeEntry(join(process.cwd(), "output", "entry.txt"));
}

console.log(entry);
console.log(`\n[${length} characters]`);
