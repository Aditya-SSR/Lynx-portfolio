// Validates src/lib/projects.js — the single source of truth for the showcase.
//   npm run check:projects
//
// Runs automatically before every `npm run build` (see "prebuild" in package.json), so a tile that
// breaks the rules in docs/ADDING-A-PROJECT.md cannot ship. Exit code 1 = at least one error.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = (p) => path.join(root, "public", p.replace(/^\//, ""));

// projects.js is plain data, so evaluate it directly instead of importing it as a module.
const source = fs.readFileSync(path.join(root, "src/lib/projects.js"), "utf8").replace(/export const /g, "const ");
const { PROJECTS } = new Function(`${source}; return { PROJECTS };`)();

const errors = [];
const warnings = [];
const err = (p, msg) => errors.push(`${p?.id ?? "?"}: ${msg}`);
const warn = (p, msg) => warnings.push(`${p?.id ?? "?"}: ${msg}`);
const isStr = (v) => typeof v === "string" && v.trim().length > 0;

const WEB_AR = 1280 / 800; // 16:10 — the 3D screen face
const PHONE_AR = 720 / 1512; // phone screen
const arClose = (w, h, target) => Math.abs(w / h - target) / target < 0.02;

const seenIds = new Set();
const seenPreviews = new Set();
let firstApp = -1;

for (const [i, p] of PROJECTS.entries()) {
  const isApp = p.type === "app";
  const isPhone = p.shape === "phone";
  const kind = isApp ? "mobile app" : "website";

  // ---- identity ----
  if (!isStr(p.id) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id)) err(p, `id must be kebab-case (got ${JSON.stringify(p.id)})`);
  if (seenIds.has(p.id)) err(p, "duplicate id");
  seenIds.add(p.id);

  const want = String(i + 1).padStart(2, "0");
  if (p.index !== want) err(p, `index must be "${want}" (position ${i + 1} in the array) but is ${JSON.stringify(p.index)}. Indexes are sequential — renumber the tiles after an insertion`);

  if (!isStr(p.name)) err(p, "name is required");
  if (!isStr(p.title)) err(p, "title is required");
  else if (p.title !== p.title.toUpperCase()) err(p, `title must be UPPERCASE (got "${p.title}")`);

  // ---- copy ----
  for (const f of ["kind", "role", "brief", "note"]) if (!isStr(p[f])) err(p, `${f} is required`);
  if (isStr(p.brief) && p.brief.length > 190) warn(p, `brief is ${p.brief.length} chars — it has to fit under the screen; aim for under 190`);
  if (isStr(p.note) && p.note.length > 190) warn(p, `note is ${p.note.length} chars — aim for under 190`);
  if (!Array.isArray(p.stack) || p.stack.length === 0 || !p.stack.every(isStr)) err(p, "stack must be a non-empty array of strings");
  if (!/^#[0-9a-fA-F]{6}$/.test(p.accent ?? "")) err(p, `accent must be a 6-digit hex colour (got ${JSON.stringify(p.accent)})`);

  // ---- link ----
  if (!isStr(p.url) || !/^https:\/\//.test(p.url)) err(p, `url must start with https:// (got ${JSON.stringify(p.url)})`);

  // ---- year ----
  if (isApp) {
    if (p.year !== null && p.year !== undefined && !/^\d{4}$/.test(p.year)) err(p, "year must be null or a 4-digit string");
  } else if (!/^\d{4}$/.test(p.year ?? "")) err(p, `a website tile needs year as a 4-digit string (got ${JSON.stringify(p.year)})`);

  // ---- tile kind: website vs mobile app ----
  if (isApp !== isPhone) err(p, 'mobile apps need BOTH type: "app" and shape: "phone" (and websites need neither)');
  if (isApp) {
    if (firstApp < 0) firstApp = i;
    if (!isStr(p.cta)) err(p, 'a mobile app needs cta (the button label, e.g. "Play Store" or "GitHub")');
    if (p.collab && !(isStr(p.collab.name) && /^https:\/\//.test(p.collab.url ?? ""))) err(p, "collab needs { name, url: https://… }");
  } else {
    for (const f of ["cta", "video", "collab"]) if (f in p) err(p, `"${f}" is only for mobile-app tiles — a website tile opens in the live viewer`);
    if (firstApp >= 0) warn(p, "website tile placed after the mobile apps; by convention the phones stay together at the end");
  }

  // ---- preview image ----
  if (!isStr(p.preview) || !p.preview.startsWith("/previews/") || !p.preview.endsWith(".webp")) {
    err(p, `preview must be a .webp under /previews/ (got ${JSON.stringify(p.preview)})`);
  } else {
    if (seenPreviews.has(p.preview)) err(p, `preview ${p.preview} is already used by another tile`);
    seenPreviews.add(p.preview);
    const file = pub(p.preview);
    if (!fs.existsSync(file)) err(p, `preview file is missing: public${p.preview}`);
    else {
      const { width, height } = await sharp(file).metadata();
      const ok = isApp ? arClose(width, height, PHONE_AR) : arClose(width, height, WEB_AR);
      if (!ok) err(p, `public${p.preview} is ${width}x${height}; a ${kind} preview must be ${isApp ? "portrait 720x1512 (phone screen)" : "16:10 landscape, 1280x800"}`);
      if (!isApp && width > 1280) warn(p, `preview is ${width}px wide; run npm run optimize`);
      const kb = fs.statSync(file).size / 1024;
      if (kb > 400) warn(p, `preview is ${kb.toFixed(0)} KB — run npm run optimize`);
    }
  }

  // ---- screen recording (phones only) ----
  if (p.video !== undefined) {
    if (!isStr(p.video) || !p.video.startsWith("/videos/") || !p.video.endsWith(".mp4")) err(p, `video must be an .mp4 under /videos/ (got ${JSON.stringify(p.video)})`);
    else if (!fs.existsSync(pub(p.video))) err(p, `video file is missing: public${p.video}`);
  }
}

// previews nobody references are dead weight
const used = new Set(PROJECTS.map((p) => path.basename(p.preview ?? "")));
for (const f of fs.readdirSync(pub("/previews"))) if (!used.has(f)) warnings.push(`public/previews/${f} is not used by any tile`);

for (const w of warnings) console.warn(`  warn  ${w}`);
for (const e of errors) console.error(`  ERROR ${e}`);
if (errors.length) {
  console.error(`\ncheck:projects failed with ${errors.length} error(s). Read docs/ADDING-A-PROJECT.md, fix src/lib/projects.js / public/, and re-run.`);
  process.exit(1);
}
console.log(`check:projects ok — ${PROJECTS.length} tiles (${PROJECTS.filter((p) => p.type !== "app").length} websites, ${PROJECTS.filter((p) => p.type === "app").length} mobile apps)${warnings.length ? `, ${warnings.length} warning(s)` : ""}`);
