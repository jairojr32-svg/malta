import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function getKeySource() {
  try {
    const keyFile = path.join(os.homedir(), '.claude', 'gemini', 'api_key');
    if (fs.existsSync(keyFile) && fs.readFileSync(keyFile, 'utf8').trim()) {
      return 'file';
    }
  } catch {
    // ambiente serverless
  }
  if ((process.env.GEMINI_API_KEY || '').trim()) return 'GEMINI_API_KEY';
  if ((process.env.GOOGLE_API_KEY || '').trim()) return 'GOOGLE_API_KEY';
  return 'none';
}

export default function handler(_req, res) {
  const source = getKeySource();
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(
    JSON.stringify({
      ok: true,
      configured: source !== 'none',
      keySource: source,
      models: {
        primary: 'gemini-3.1-flash-lite-image',
        fallback: 'gemini-3.1-flash-image',
      },
    })
  );
}
