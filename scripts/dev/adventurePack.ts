// One request per dev map. Serve only flat WebP files under the known review root.
// Order and lengths travel with the bytes. Legacy preview servers can still use individual URLs.
import { readFile, readdir, lstat } from 'node:fs/promises';
import { join } from 'node:path';
import type { Plugin } from 'vite';

export function adventurePack(): Plugin {
  return {
    name: 'adventure-review-pictures',
    apply: 'serve',
    configureServer(server) {
      const root = join(server.config.root, 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261220-09');
      server.middlewares.use(async (req, res, next) => {
        const id = req.url === '/__adventure/deep-webp' ? 'map_forest_deep'
          : /^\/__adventure\/pack\/(map_[a-z0-9_]+)$/.exec(req.url ?? '')?.[1];
        if (req.method !== 'GET' || !id) return next();
        try {
          const folder = join(root, id, 'web');
          if (!(await lstat(join(root, id))).isDirectory() || !(await lstat(folder)).isDirectory()) return next();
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
          res.setHeader('Content-Length', index.length + data.reduce((size, buf) => size + buf.length, 0));
          res.write(index);
          for (const file of data) res.write(file);
          res.end();
        } catch {
          res.statusCode = 404;
          res.end();
        }
      });
    },
  };
}
