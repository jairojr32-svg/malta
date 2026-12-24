import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolveGeminiApiKey, transformPortraitWithAtelierAI } from './server/geminiAtelier';

const MAX_BODY_BYTES = 18 * 1024 * 1024; // 18 MB

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Imagem excede o limite permitido (18 MB).'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch {
        reject(new Error('Corpo JSON inválido.'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function attachAtelierApiMiddleware(
  middlewares: {
    use: (
      handler: (req: IncomingMessage, res: ServerResponse, next: () => void) => void | Promise<void>
    ) => void;
  },
  projectRoot: string
) {
  middlewares.use(async (req, res, next) => {
    const urlPath = (req.url || '').split('?')[0];

    if (urlPath === '/api/health' && req.method === 'GET') {
      sendJson(res, 200, {
        ok: true,
        configured: Boolean(resolveGeminiApiKey()),
        models: {
          primary: 'gemini-3.1-flash-lite-image',
          fallback: 'gemini-3.1-flash-image',
        },
      });
      return;
    }

    if (urlPath === '/api/transform' && req.method === 'POST') {
      try {
        const body = await readJsonBody(req);
        const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64 : '';
        const mimeType = typeof body.mimeType === 'string' ? body.mimeType : 'image/jpeg';
        const masterId = typeof body.masterId === 'string' ? body.masterId : 'rembrandt';

        if (!imageBase64 || imageBase64.length < 100) {
          sendJson(res, 400, { ok: false, error: 'Envie uma imagem válida para gerar a obra.' });
          return;
        }

        const result = await transformPortraitWithAtelierAI({
          imageBase64,
          mimeType,
          masterId,
          projectRoot,
        });

        sendJson(res, 200, {
          ok: true,
          imageDataUrl: result.imageDataUrl,
          mimeType: result.mimeType,
          modelUsed: result.modelUsed,
          analysis: result.analysis,
          durationMs: result.durationMs,
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Falha inesperada ao gerar a obra com a API Gemini.';
        sendJson(res, 500, { ok: false, error: message });
      }
      return;
    }

    next();
  });
}

function atelierGeminiApiPlugin(): Plugin {
  return {
    name: 'atelier-gemini-nano-banana-api',
    configureServer(server) {
      attachAtelierApiMiddleware(server.middlewares, server.config.root);
    },
    configurePreviewServer(server) {
      attachAtelierApiMiddleware(server.middlewares, server.config.root);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), atelierGeminiApiPlugin()],
  server: {
    port: 5173,
    strictPort: false,
  },
});
