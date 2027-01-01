# The Little Light and the Guardian Tree

<img src="assets/icon-180.png" width="90" align="right" alt="">

A mobile defence game in a storybook 3/4 view. You are the Little Light: drag it with your finger
to protect the Guardian Tree, which keeps the year turning. Phaser 4 + TypeScript + Vite.

- Story: [docs/STORY.md](docs/STORY.md) · Characters: [docs/CHARACTERS.md](docs/CHARACTERS.md) · Glossary: [docs/GLOSSARY.md](docs/GLOSSARY.md)
- Design notes per version: [DESIGN.md](DESIGN.md)
- Play it: https://markusfjelner.github.io/little-light/ (published by `.github/workflows/pages.yml` on every push to `main`)

```bash
npm install
npm run dev      # play on your phone: open the Network URL Vite prints
npm run build    # dist/index.html, one self-contained file
npm run bot      # headless balance check: how long the tree stands, round by round
```

Browser checks (after `npm run build`, needs Chrome), screenshots go to `shots/`:
`node tools/moments.mjs` plays waking up and the gentle end of each Boss. `node tools/ends.mjs wintry|steady|burning go|home` plays the talks, his hand and the fire in two minutes. `node tools/story.mjs iron|natural rest|kept fed|refused yes|no [all|winter|mid] [stand|summer|turned]` plays the whole story to an Ending in a browser (20 minutes or more; `winter` and `mid` start at Chapters III and IV, pictures in `shots/`), `node tools/saves.mjs` checks saves, interrupted choices and the shortcuts to Chapters II and III, `node tools/looks.mjs` stages every special moment of a Round and takes a picture of it, and `node tools/touch.mjs` checks real taps and drags.

Phaser 4 skills for coding agents ship in `node_modules/phaser/skills/`.

## The story tool

`story.html`, next to the game: https://markusfjelner.github.io/little-light/story.html (full of secrets). `npm run story` prints its warnings, `node tools/storytool.mjs` tries it on
a phone screen, `npx tsx tools/tell.ts out.json 7` records whole stories from the real game and `npx tsx tools/same.ts out.json` compares them with the register.
