# Adding a tile to the showcase

> **For AI agents and humans.** This is the only supported way to add, remove, reorder or edit a tile in the
> 3D showcase. Read it fully **before** touching `src/lib/projects.js` or `public/previews/`, and finish by
> running `npm run check:projects`. The same check runs before every `npm run build`, so a tile that breaks
> these rules cannot be deployed.

## How it works (so you don't edit the wrong thing)

The showcase is **100% data-driven**. `src/lib/projects.js` exports `PROJECTS`; the order of that array *is*
the order of the tiles. The 3D scene, the scroll length, the `05 / 09` counter, the nav index, the live
viewer and the preloader's image loading all read from it.

**Adding a tile is a data change plus one image. Do not edit any component** (`Scene.jsx`, `Work.jsx`,
`LiveViewer.jsx`, `Nav.jsx`, `loader.js`…). If you think you need to, stop and ask the owner.

## Two kinds of tile

|  | Website | Mobile app |
| --- | --- | --- |
| Looks like | a 16:10 screen | a phone |
| On click | opens **inside the tile** in the live viewer (iframe) with *Open in new tab* and *Esc to return* | opens `url` (store page / repo) in a **new tab** |
| `type` / `shape` | *(neither — leave them out)* | `type: "app"` **and** `shape: "phone"` |
| `cta` | not allowed | **required**, the cursor/button label (`"Play Store"`, `"GitHub"`) |
| `video` | not allowed | optional screen recording |
| `year` | **required** (`"2026"`) | `null` or a year |
| Preview image | `1280x800` `.webp` | portrait `720x1512` `.webp` |

## Steps

### 1. Decide the position and ask if you don't know
- Websites go **after the last website and before the first phone**, unless the owner says where.
  Mobile apps go **at the end**. If the owner names a tile to follow ("after Hush"), do that.
- Every tile after the insertion point must be **renumbered**. `index` is sequential `"01"…"NN"` and must
  equal the tile's position in the array. Renumbering is the *only* permitted edit to other tiles.
- Do not invent copy. `brief` (what it is, one sentence) and `note` (the owner's personal line) are written
  in the owner's voice: short, plain, human, no marketing words. If you were not given them, ask.

### 2. Make the preview image → `public/previews/<id>.webp`
- **Website:** screenshot the landing view at `1600x1000`, resize to **1280 wide**, save as webp
  (`quality 80`). Either add the id + URL to `SITES` in `scripts/capture.mjs` and run
  `npm run capture <id>`, **or** — for hosts that sleep on a cold start (e.g. Render free tier) or need a
  login — take the screenshot yourself and convert it:
  `sharp(input).resize({ width: 1280 }).webp({ quality: 80, effort: 6 }).toFile("public/previews/<id>.webp")`
  Aspect must be 16:10 (`1280x800`). Crop/choose the viewport so the content is large enough to read on a
  tile; mostly-black pages need a tight viewport.
- **Mobile app:** a portrait screenshot of the app's first screen, **`720x1512`**, webp. Drop a `.png`/`.jpg`
  in `public/previews/` and run `npm run optimize` to convert it (portrait images keep their size).
- Optional phone video: `public/videos/<id>.mp4` (h264, muted is fine, ~390x848, under ~3 MB, a short
  loop). Reference it as `video: "/videos/<id>.mp4"`. It lazy-loads and plays only when its tile is centred.

### 3. Add the entry to `PROJECTS` in `src/lib/projects.js`

**Website tile** (copy this, don't add or rename fields):

```js
  {
    id: "echo",                 // kebab-case, unique
    name: "Echo",
    index: "05",                // position in the array, two digits
    title: "ECHO",              // name in UPPERCASE
    url: "https://echo-frontend-69m5.onrender.com",   // https only; loads in the viewer iframe
    preview: "/previews/echo.webp",
    year: "2026",
    role: "Design & Development",
    stack: ["Next.js", "Node.js", "Express.js", "MongoDB", "WebSockets"],
    kind: "Social media",       // short category label
    brief: "A global chat room where every post, like and typing indicator shows up live for everyone.",
    note: "My first backend project. I wanted to build a social media app, so I explored the concepts behind one, including WebSockets.",
    accent: "#4ea8de",          // 6-digit hex, the project's brand colour
  },
```

**Mobile app tile** (these live together at the end of the array):

```js
  {
    id: "streaky",
    name: "Streaky",
    index: "09",
    title: "STREAKY",
    type: "app",                // required for apps
    shape: "phone",             // required for apps
    url: "https://github.com/Aditya-SSR/Streaky",     // store page or repo, opens in a new tab
    cta: "GitHub",              // required for apps
    preview: "/previews/app-streaky.webp",            // 720x1512, portrait
    video: "/videos/streaky.mp4",                     // optional
    year: null,                 // apps may leave this null
    role: "Developer",
    stack: ["React Native", "Android"],
    kind: "Mobile app",
    brief: "Build the habits you want, break the ones you don't — with a beautiful UI.",
    note: "Built in React Native for Android, with advanced graphics like liquid glass.",
    accent: "#e8651a",
    // collab: { name: "DGK", url: "https://github.com/dgk1503" },   // optional co-developer credit
  },
```

Use the owner's existing spellings in `stack`: `Next.js`, `Node.js`, `Express.js`, `MongoDB`, `WebSockets`,
`TypeScript`, `JavaScript`, `Tailwind`, `GSAP`, `Lenis`, `Three.js`, `React Three Fiber`, `Flutter`, `Dart`,
`Rust`, `React Native`, `Android`.

### 4. Verify. Every item must pass before you say you are done
1. `npm run check:projects` → must print `check:projects ok`. Fix every `ERROR`; read each `warn`.
2. `npm run lint`.
3. Look at it for real. Start `npm run dev`, enter past the preloader, scroll to the new tile and confirm
   the counter reads the right `NN / total`, the image fills the screen, and the title/stack/brief/note show.
   For a website tile, **click it**: the live site must load inside the tile and *Open in new tab* and
   *Esc* must work. For an app tile, the click must open `url` in a new tab.
4. If the live site does not appear in the viewer (it stays on "Loading live site…" and never shows), the
   host probably blocks embedding. Check `curl -sI <url>` for `X-Frame-Options` or a CSP
   `frame-ancestors`. **Report it to the owner; do not "fix" it by changing components.**

### 5. Leave everything else alone
- Do **not** modify other tiles' content, any component, styles, or config. Only: the new entry, the
  renumbering of later `index` values, the new image (and video).
- If `npm install` changed `package-lock.json`, revert it (`git checkout -- package-lock.json`).
- Do not commit or push unless the owner asked you to.

## Removing or reordering a tile
Edit the array, then renumber **all** tiles so `index` is `01…NN` in array order, delete the now-unused
files in `public/previews/` (and `public/videos/`), and run the checks above. `check:projects` warns about
orphaned previews.

## What `check:projects` enforces
Required fields on every tile · unique kebab-case `id` · sequential `index` matching array position ·
UPPERCASE `title` · `https` URL · 6-digit hex `accent` · non-empty `stack` · websites have a `year` and none
of `cta`/`video`/`collab` · apps have both `type: "app"` and `shape: "phone"` plus a `cta` · the preview
exists, is `.webp`, is unique, and has the right aspect (16:10 for websites, portrait phone for apps) · a
`video` exists and is `.mp4` · warns on over-long copy, oversize images, phones not at the end, and unused
previews. Run it any time: `npm run check:projects`.
