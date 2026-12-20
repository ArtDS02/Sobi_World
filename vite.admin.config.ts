// Admin dashboard dev server (`npm run admin`, DECISIONS A7-1). Development tool only: the shipped
// app is built from vite.config.ts and never contains admin.html or this API.
import { adventurePack } from './scripts/dev/adventurePack';
import { defineConfig } from 'vite';
import { adminApi } from './scripts/admin/api';

export default defineConfig({
  plugins: [adventurePack(), adminApi()],
  // Build output is not source: `npm run dist:win` locks files there (EBUSY crashed the watcher).
  server: {
    // No hot reload: a code change elsewhere (another session, the game's dev) must never wipe an unsaved draft. The
    // dashboard reloads itself after each save it makes (tools/admin/store.ts rememberMessage).
    hmr: false,
    port: 5175,
    strictPort: false,
    open: '/admin.html',
    watch: { ignored: ['**/release/**', '**/dist/**', '**/dist-electron/**'] },
  },
});
