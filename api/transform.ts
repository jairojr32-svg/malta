import type { IncomingMessage, ServerResponse } from 'node:http';
import { transformPortraitWithAtelierAI } from '../server/geminiAtelier';

export const config = {
  maxDuration: 120,
};

interface ServerlessRequest extends IncomingMessage {
  body?: Record<string, unknown> | string;
}

interface ServerlessResponse extends ServerResponse {
  status?: (code: number) => ServerlessResponse;
  json?: (data: unknown) => void;
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed' }));
    return;
  }

  try {
    const parsed =
      typeof req.body === 'string'
        ? (JSON.parse(req.body) as Record<string, unknown>)
        : req.body || {};

    const imageBase64 = typeof parsed.imageBase64 === 'string' ? parsed.imageBase64 : '';
    const mimeType = typeof parsed.mimeType === 'string' ? parsed.mimeType : 'image/jpeg';
    const masterId = typeof parsed.masterId === 'string' ? parsed.masterId : 'rembrandt';

    if (!imageBase64 || imageBase64.length < 100) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ ok: false, error: 'Envie uma imagem válida para gerar a obra.' }));
      return;
    }

    const result = await transformPortraitWithAtelierAI({
      imageBase64,
      mimeType,
      masterId,
      projectRoot: process.cwd(),
    });

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(
      JSON.stringify({
        ok: true,
        imageDataUrl: result.imageDataUrl,
        mimeType: result.mimeType,
        modelUsed: result.modelUsed,
        analysis: result.analysis,
        durationMs: result.durationMs,
      })
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Falha inesperada ao gerar a obra com a API Gemini.';
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ ok: false, error: message }));
  }
}
