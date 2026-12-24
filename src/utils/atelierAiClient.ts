export interface PreparedPhoto {
  base64: string;
  mimeType: string;
  previewUrl: string;
  fileName: string;
  width: number;
  height: number;
}

export interface AtelierAiTransformResponse {
  ok: boolean;
  imageDataUrl?: string;
  mimeType?: string;
  modelUsed?: string;
  durationMs?: number;
  error?: string;
}

const MAX_DIMENSION = 1024;
const MAX_BASE64_CHARS = 2_400_000; // Bem abaixo do limite de 4,5 MB das Functions da Vercel

/**
 * Normaliza a foto enviada pelo usuário (redimensiona mantendo nitidez facial e orientação)
 * para envio rápido e seguro tanto em localhost quanto nas Serverless Functions da Vercel.
 */
export async function preparePhotoForAtelierAI(file: File): Promise<PreparedPhoto> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () =>
        reject(new Error('Não foi possível ler esta imagem. Tente JPG, PNG ou WebP.'));
      el.src = objectUrl;
    });

    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    const scale = Math.min(1, MAX_DIMENSION / Math.max(srcW, srcH));
    const dstW = Math.max(1, Math.round(srcW * scale));
    const dstH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = dstW;
    canvas.height = dstH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Contexto gráfico indisponível no navegador.');
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, dstW, dstH);

    let quality = 0.85;
    let dataUrl = canvas.toDataURL('image/jpeg', quality);
    let base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, '');

    while (base64.length > MAX_BASE64_CHARS && quality > 0.55) {
      quality -= 0.1;
      dataUrl = canvas.toDataURL('image/jpeg', quality);
      base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, '');
    }

    return {
      base64,
      mimeType: 'image/jpeg',
      previewUrl: objectUrl,
      fileName: file.name,
      width: dstW,
      height: dstH,
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

export async function generateAtelierArtwork(params: {
  imageBase64: string;
  mimeType: string;
  masterId: string;
  signal?: AbortSignal;
}): Promise<AtelierAiTransformResponse> {
  const res = await fetch('/api/transform', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      imageBase64: params.imageBase64,
      mimeType: params.mimeType,
      masterId: params.masterId,
    }),
    signal: params.signal,
  });

  const rawText = await res.text();
  let data: AtelierAiTransformResponse = { ok: false };
  try {
    data = JSON.parse(rawText) as AtelierAiTransformResponse;
  } catch {
    if (res.status === 404) {
      throw new Error(
        'Rota /api/transform não encontrada no servidor. Verifique se o deploy na Vercel publicou a pasta api/.'
      );
    }
    if (res.status === 413) {
      throw new Error('Foto muito grande para envio. Tente uma imagem menor.');
    }
    throw new Error(
      `Erro no servidor (HTTP ${res.status}): ${rawText.replace(/<[^>]+>/g, ' ').trim().slice(0, 140) || 'falha inesperada'}`
    );
  }

  if (!res.ok || !data.ok || !data.imageDataUrl) {
    throw new Error(data.error || `Erro ao gerar prévia (HTTP ${res.status}).`);
  }

  return data;
}
