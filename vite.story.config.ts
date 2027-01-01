import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// The story tool: dist/story.html, next to the game, built from the same files.
export default defineConfig({ plugins: [viteSingleFile()], build: { emptyOutDir: false, rollupOptions: { input: 'story.html' }, chunkSizeWarningLimit: 4000 } });
