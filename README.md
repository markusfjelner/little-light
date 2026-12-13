# Hearth Tree

Mobile top-down defence game: drag the light, protect the tree. Phaser 4 + TypeScript + Vite.
See DESIGN.md for the full design (chapters I–V, economy, rules).

```bash
npm install
npm run dev        # play on your phone: open the Network URL Vite prints
npm run build      # dist/index.html, one self-contained file
npm run bot        # headless balance check: rounds needed to beat chapter I
```

Browser checks with Playwright (needs Chrome): `node tools/touch.mjs`, `node tools/boss.mjs`
(after `npm run build`; screenshots go to `shots/`).

Phaser 4 skills for coding agents ship inside `node_modules/phaser/skills/`.

## Where things live

- `src/data/` all content: chapters, enemies, units, skills, quests, shop
- `src/sim/battle.ts` the battle rules, no Phaser (used by the bot too)
- `src/meta/profile.ts` save file, compiling upgrades into a round, applying results
- `src/render/` Phaser scene, procedural textures, synthesized sound
- `src/ui/` DOM screens and HUD
