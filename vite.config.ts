import { defineConfig, loadEnv, type Plugin } from 'vite';

// `npm run dev` serves api/tabla.ts as Vercel would, with the Blob token of .env.local.
function api(): Plugin {
  return {
    name: 'api',
    apply: 'serve',
    configureServer(server) {
      // Only into this process: the client bundle gets VITE_ variables alone.
      Object.assign(process.env, loadEnv(server.config.mode, server.config.root, 'BLOB_'));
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
