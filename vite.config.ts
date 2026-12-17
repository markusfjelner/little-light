import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { execSync } from 'node:child_process';

// A build id: the commit plus the build time. It is baked into the game and written to
// dist/version.json, so a running game (e.g. from the home screen) can see that a newer one is out.
let commit = 'dev';
try { commit = execSync('git rev-parse --short HEAD').toString().trim(); } catch { /* not a git checkout */ }
const BUILD = `${commit}-${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')}`;

// `npm run build` makes one self-contained dist/index.html (game, Phaser and styles inlined).
export default defineConfig({
  define: { __BUILD__: JSON.stringify(BUILD) },
  plugins: [
    viteSingleFile(),
    { name: 'version-json', generateBundle() { this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ build: BUILD }) }); } },
  ],
  build: { chunkSizeWarningLimit: 4000 },
});
