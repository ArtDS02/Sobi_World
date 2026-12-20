// A single dev request for the large Deep Forest pack. Only the fixed directory's WebP files are served.
// Order and lengths travel with the bytes. Legacy preview servers can still use individual URLs.
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { Plugin } from 'vite';

export function adventurePack(): Plugin {
  return {
    name: 'adventure-review-pictures',
    apply: 'serve',
    configureServer(server) {
      const folder = join(server.config.root, 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261220-09/map_forest_deep/web');
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== 'GET' || req.url !== '/__adventure/deep-webp') return next();
        try {
          const names = (await readdir(folder, { withFileTypes: true }))
            .filter(f => f.isFile() && /^[a-zA-Z0-9_-]+\.webp$/.test(f.name))
            .map(f => f.name).sort();
          const data: Buffer[] = [];
          for (let i = 0; i < names.length; i += 32) {
            data.push(...await Promise.all(names.slice(i, i + 32).map(name => readFile(join(folder, name)))));
          }
          const index = Buffer.from(JSON.stringify(names.map((name, i) => [name, data[i]!.length])) + '\n');
          res.setHeader('Content-Type', 'application/octet-stream');
          res.setHeader('Cache-Control', 'no-store');
          res.end(Buffer.concat([index, ...data]));
        } catch {
          res.statusCode = 404;
          res.end();
        }
      });
    },
  };
}
