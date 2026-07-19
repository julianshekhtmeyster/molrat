import express from 'express';
import cors from 'cors';
import compression from 'compression';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { getGlobalContextAsync } from 'vike';
import { renderPage } from 'vike/server';
import sirv from 'sirv';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import apiRoutes from './routes/api.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
const isDev = process.env.NODE_ENV !== 'production';
const port = process.env.PORT || 5000;

function startLocalModels() {
  const modelRoot = path.resolve(__dirname, '../python-backend');
  const python = process.platform === 'win32'
    ? path.join(modelRoot, 'venv', 'Scripts', 'python.exe')
    : path.join(modelRoot, 'venv', 'bin', 'python');

  if (!existsSync(python)) {
    console.warn('Local model service not started: create python-backend/venv and install its requirements.');
    return;
  }

  const child = spawn(python, ['-m', 'uvicorn', 'main:app', '--host', '127.0.0.1', '--port', '8000'], {
    cwd: modelRoot,
    stdio: 'ignore',
    windowsHide: true,
  });
  child.unref();
  child.on('error', (error) => console.warn('Local model service could not start:', error.message));
}

(async () => {
  try {
    const app = express();
    const frontendDir = path.resolve(__dirname, '../frontend');
    const distClientDir = path.join(frontendDir, 'dist/client');

    console.log(`Frontend root: ${frontendDir}`);
    console.log(`Is development: ${isDev}`);

    /*
      if (!isDev) {
        app.use((req, res, next) => {
          if (req.path !== '/') {
            return res.status(403).send('Access to this route is forbidden in production.');
          }
          next();
        });
      }
    */

    app.use(cors({ origin: true, credentials: true }));
    app.use(express.json());
    app.use(compression());
    app.use(
      helmet({
        contentSecurityPolicy: {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: [
              "'self'",
              "'unsafe-inline'",
              "'unsafe-eval'",
              'blob:',
              'https://kit.fontawesome.com',
              'https://3Dmol.org',
              'https://www.googletagmanager.com',
            ],
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", 'data:', 'blob:'],
            connectSrc: [
              "'self'",
              isDev ? 'ws://localhost:24678' : null,
              'http://localhost:8000',
              'http://127.0.0.1:8000',
              'https://ka-f.fontawesome.com',
              'https://www.googletagmanager.com',
              'https://www.google-analytics.com',
            ].filter(Boolean),
            fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:', 'https://ka-f.fontawesome.com'],
            workerSrc: ["'self'", 'blob:'], // <-- Add this line
          },
        },
      })
    );


    app.use(sirv(path.join(frontendDir, 'public'), { dev: isDev }));

    app.use('/api', apiRoutes);

    if (isDev) {
      const vite = await createViteServer({
        root: frontendDir,
        server: { middlewareMode: true },
        appType: 'custom',
        mode: 'development',
      });
      console.log('Vite initialized:', vite.config.server);
      app.use(vite.middlewares);
      await getGlobalContextAsync(false, { viteDevServer: vite });
      console.log('✅ Vike global context ready (dev)');
    } else {
      await import('../frontend/dist/server/entry.mjs');
      await getGlobalContextAsync(true, {});
      console.log('✅ Vike global context ready (prod)');
      app.use(sirv(distClientDir, { dev: false }));
    }

    const ssrRoutes = ['/'];
    app.get(ssrRoutes, async (req, res, next) => {
      const pageContext = await renderPage({ urlOriginal: req.originalUrl });
      const { httpResponse } = pageContext;

      if (!httpResponse) return next();

      const { body, statusCode, headers } = httpResponse;
      headers.forEach(([name, value]) => res.setHeader(name, value));
      res.status(statusCode).send(body);
    });

    app.get('*', async (req, res, next) => {
      if (ssrRoutes.includes(req.path)) return next();

      const pageContext = await renderPage({ urlOriginal: req.originalUrl });
      const { httpResponse } = pageContext;

      if (!httpResponse) return next();

      const { body, statusCode, headers } = httpResponse;
      headers.forEach(([name, value]) => res.setHeader(name, value));
      res.status(statusCode).send(body);
    });

    app.use((req, res) => {
      res.status(404).send('Not found');
    });

    app.listen(port, () => {
      startLocalModels();
      console.log(`🚀 Server listening on http://localhost:${port}`);
    });
  } catch (err) {
    console.error('❌ Server initialization failed:', err);
    process.exit(1);
  }
})();
