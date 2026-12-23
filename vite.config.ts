import { execSync } from 'node:child_process';
import { basename, dirname } from 'node:path';
import { defineConfig, loadEnv, type Plugin } from 'vite';

// `npm run dev` serves api/tabla.ts as Vercel would, with the Blob token of the main checkout's .env.local.
function api(): Plugin {
  return {
    name: 'api',
    // Vitest makes a server too: not there.
    apply: (_config, { command }) => command === 'serve' && !process.env.VITEST,
    configureServer(server) {
      // Only into this process: the client bundle gets VITE_ variables alone.
      // A worktree has no .env.local of its own.
      const principal = dirname(execSync('git rev-parse --path-format=absolute --git-common-dir', { cwd: server.config.root, encoding: 'utf8' }).trim());
      Object.assign(process.env, loadEnv(server.config.mode, principal, 'BLOB_'));
      // Rows saved while trying things out stay in this checkout's own tables.
      process.env.VERCEL_ENV = `prueba-${basename(server.config.root)}`;
      server.middlewares.use('/api/tabla', async (req, res, next) => {
        try {
          const { default: fn } = await server.ssrLoadModule('/api/tabla.ts');
          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const body = chunks.length ? Buffer.concat(chunks) : undefined;
          const response: Response = await fn.fetch(new Request(new URL(req.originalUrl!, 'http://localhost'), { method: req.method, body }));
          res.writeHead(response.status, Object.fromEntries(response.headers));
          res.end(await response.text());
        } catch (error) {
          next(error);
        }
      });
    },
  };
}

export default defineConfig({ plugins: [api()] });
