# The Guardian Tree

Mobile defence game in a storybook 3/4 view: drag the light, protect the guardian tree.
Phaser 4 + TypeScript + Vite. The full design is in DESIGN.md.

```bash
npm install
npm run dev      # play on your phone: open the Network URL Vite prints
npm run build    # dist/index.html, one self-contained file
npm run bot      # headless balance check: how long the tree stands, round by round
```

Browser checks (after `npm run build`, needs Chrome), screenshots go to `shots/`:
`node tools/flow.mjs` plays the opening with real touch input, `node tools/advanced.mjs` loads a
mid-chapter save and fights the Jarl, `node tools/grove.mjs` shows the tree-as-skill-tree at three stages, `node tools/ambertest.mjs` checks touches with amber.

Phaser 4 skills for coding agents ship in `node_modules/phaser/skills/`.
