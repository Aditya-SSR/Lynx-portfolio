<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:showcase-tile-rules -->

## Adding or changing a showcase tile — MANDATORY PROCEDURE

The 3D showcase is driven entirely by `src/lib/projects.js`. **Before you add, remove, reorder or edit any
tile (website *or* mobile app), you MUST read [`docs/ADDING-A-PROJECT.md`](docs/ADDING-A-PROJECT.md) in full
and follow it step by step.** Do not guess the fields, image sizes or numbering.

Hard rules:

1. It is a data change plus one image. **Do not edit any component, style or config** to add a tile.
2. The only permitted edits to existing tiles are renumbering `index` after an insertion.
3. Do not invent a tile's `brief` / `note`; if you weren't given them, ask the owner.
4. Finish by running `npm run check:projects` (must print `check:projects ok`) and `npm run lint`, then
   look at the tile in `npm run dev`. `npm run build` runs the same check and fails if a tile is invalid.
5. Don't commit or push unless the owner asks.

<!-- END:showcase-tile-rules -->

