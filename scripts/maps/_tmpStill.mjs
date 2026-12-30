import { createServer } from 'vite';
const s = await createServer({ server: { port: Number(process.argv[2]), strictPort: true, hmr: false, watch: null } });
await s.listen(); console.log('up');
