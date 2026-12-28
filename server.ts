import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { createApiApp, registerErrorHandler } from './server/app.ts';
import { sendApiError } from './server/errors.ts';
import { log } from './server/logger.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = createApiApp({ enableCsp: isProduction });

  // Serve Google Search Console HTML verification files verbatim before SPA fallback
  const publicDir = path.resolve(__dirname, 'public');
  app.get(/^\/google[a-zA-Z0-9]+\.html$/, (req, res, next) => {
    const fileName = req.path.slice(1);
    const candidate = path.join(publicDir, fileName);
    if (fs.existsSync(candidate)) {
      res.type('text/html; charset=utf-8').sendFile(candidate);
      return;
    }
    next();
  });

  app.get('/robots.txt', (_req, res, next) => {
    const candidate = path.join(publicDir, 'robots.txt');
    if (fs.existsSync(candidate)) {
      res.type('text/plain; charset=utf-8').sendFile(candidate);
      return;
    }
    next();
  });

  app.get('/sitemap.xml', (_req, res, next) => {
    const candidate = path.join(publicDir, 'sitemap.xml');
    if (fs.existsSync(candidate)) {
      res.type('application/xml; charset=utf-8').sendFile(candidate);
      return;
    }
    next();
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir, { index: false }));
      app.get('*', (req, res) => {
        if (req.path.startsWith('/api/')) {
          sendApiError(res, 404, 'NOT_FOUND', 'API route not found.');
          return;
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  registerErrorHandler(app);

  app.listen(PORT, '0.0.0.0', () => {
    log('info', 'AIMultiNexa server listening', {
      port: PORT,
      mode: isProduction ? 'production' : 'development',
    });
  });
}

startServer().catch((err) => {
  log('error', 'Server startup failed', {
    reason: err instanceof Error ? err.message : 'unknown error',
  });
  process.exit(1);
});
