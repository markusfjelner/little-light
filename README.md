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
`node tools/flow.mjs` plays the opening with real touch input, `node tools/advanced.mjs` loads a
mid-chapter save and fights the Jarl, `node tools/grove.mjs` shows the tree-as-skill-tree at three stages, `node tools/ambertest.mjs` checks touches with amber, `node tools/v73.mjs` checks Begin Chapter II, light columns in fog and Mirror Light digging, `node tools/v8.mjs` the Forge-master's Deal and the end of Late Summer, `node tools/v9.mjs` Autumn and its ending.

Phaser 4 skills for coding agents ship in `node_modules/phaser/skills/`.
