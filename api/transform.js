import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const MASTER_STYLE_BLUEPRINTS = {
  vangogh: {
    id: 'vangogh',
    painterName: 'Vincent van Gogh',
    movementAndEra: 'Post-Impressionism, Saint-Rémy / Arles, 1889',
    signatureTechnique:
      'Heavy expressive directional impasto oil brushwork loaded with thick ridges of pigment, rhythmic swirling eddies and broken hatching strokes.',
    brushworkPhysics:
      'Thick, sculpted, clearly visible 3D bristle tracks and short rhythmic strokes following the anatomical contours of cheekbones, hair waves, and shoulders, while keeping eyes, nose, and mouth unmistakably faithful to Image 1.',
    lightingArchitecture:
      'Luminous twilight radiance with warm cadmium-gold highlights modeling the faces and cool Prussian/cobalt shadows.',
    colorPalette: [
      'deep cobalt blue',
      'Prussian night blue',
      'luminous cadmium yellow',
      'warm raw ochre',
      'viridian emerald accents',
      'warm terracotta flesh tones',
    ],
    backgroundWorld:
      'Swirling luminous starry night sky and expressive rhythmic vortex brushstrokes in cobalt blue, ultramarine, and glowing golden starlight eddies behind the subjects.',
    humanWardrobeAdaptation:
      'Keep the silhouette and neckline of the subjects’ real clothing from Image 1, rendered in thick swirling painterly strokes of deep Prussian blue, indigo, ochre, and textured linen.',
    petWardrobeAdaptation:
      'Render the pet’s exact fur markings and coat with energetic directional impasto brushwork against a swirling starry cobalt-and-gold Van Gogh sky, optionally with a painterly warm ochre or cobalt scarf/collar.',
    surfacePatina: 'Raw woven linen museum canvas subtly showing beneath thick impasto oil paint ridges.',
  },
  rembrandt: {
    id: 'rembrandt',
    painterName: 'Rembrandt van Rijn',
    movementAndEra: 'Dutch Golden Age Baroque, Amsterdam, 1642',
    signatureTechnique:
      'Masterful Baroque chiaroscuro with rich transparent warm amber-umber glazes in the shadows and tactile loaded impasto highlights on the lit planes of the face.',
    brushworkPhysics:
      'Sculptural, confident 17th-century Dutch oil brushwork—luminous creamy impasto on brow, nose bridge, and cheeks dissolving softly into velvety translucent dark glazes.',
    lightingArchitecture:
      'Classic 45-degree Rembrandt triangle spotlight sculpting the faces warmly out of deep velvety chiaroscuro darkness.',
    colorPalette: [
      'deep velvety umber-black',
      'warm burnt sienna',
      'golden ochre highlights',
      'luminous antique ivory',
      'rich espresso brown',
      'subtle Venetian crimson',
    ],
    backgroundWorld:
      'Deep atmospheric dark umber and charcoal-olive museum studio background with subtle warm tonal vignette behind the shoulders.',
    humanWardrobeAdaptation:
      'Elegantly translate their attire into timeless 17th-century Dutch Golden Age museum garments—rich dark black/charcoal velvet doublets, subtle pleated antique white linen collars or soft dark silk drapery—matching their exact posture and shoulders from Image 1.',
    petWardrobeAdaptation:
      'Dress the pet regally as a 17th-century Dutch Baroque noble portrait: richly embroidered deep burgundy or dark charcoal velvet cape with antique gold trim and subtle lace collar, preserving the pet’s exact head, ears, fur, and expression.',
    surfacePatina: 'Fine aged Dutch linen canvas with subtle warm gallery varnish depth and micro-impasto.',
  },
  davinci: {
    id: 'davinci',
    painterName: 'Leonardo da Vinci',
    movementAndEra: 'Italian High Renaissance, Florence / Milan, 1503',
    signatureTechnique:
      'Authentic Renaissance sfumato—imperceptibly soft, smoky tonal gradations with dozens of wafer-thin translucent amber and ochre oil glazes, zero harsh outlines.',
    brushworkPhysics:
      'Silky, ultra-refined blended brushwork where light melts seamlessly into shadow across skin, eyelids, and hair curls, preserving 100% facial likeness.',
    lightingArchitecture:
      'Gentle diffused Renaissance studio illumination creating luminous serene modeling and soft golden-amber warmth across the faces.',
    colorPalette: [
      'warm golden amber glaze',
      'muted olive-ochre',
      'soft Venetian sienna',
      'deep cypress umber',
      'smoky atmospheric slate-blue',
      'porcelain warm ivory',
    ],
    backgroundWorld:
      'Soft hazy atmospheric Italian Renaissance valley with winding river, distant mist-veiled Tuscan mountains, and golden sfumato sky.',
    humanWardrobeAdaptation:
      'Harmoniously drape the subjects in understated High Renaissance attire—muted dark olive, bronze, or deep espresso velvet folds and soft pleated silk bodices/tunics—respecting their exact pose from Image 1.',
    petWardrobeAdaptation:
      'Portray the pet with noble Renaissance poise in warm amber sfumato lighting against a hazy Tuscan valley, optionally draped with an understated Renaissance velvet mantle.',
    surfacePatina: 'Aged Renaissance oil-on-poplar-panel museum patina with delicate fine natural craquelure.',
  },
  klimt: {
    id: 'klimt',
    painterName: 'Gustav Klimt',
    movementAndEra: 'Viennese Art Nouveau · Golden Phase, Vienna, 1907',
    signatureTechnique:
      'Luminous, lifelike warm painterly modeling on faces, necks, and hands juxtaposed with flat opulent 24k gold-leaf mosaic ornamentation across garments and background.',
    brushworkPhysics:
      'Delicate sensual oil realism on facial features and skin (preserving exact likeness 100%) contrasted with crisp gilded Byzantine geometric rectangles, concentric spirals, and metallic leaf textures.',
    lightingArchitecture:
      'Warm glowing Viennese golden radiance reflecting softly onto skin tones from surrounding burnished gold leaf and bronze mosaics.',
    colorPalette: [
      'burnished 24k gold leaf',
      'antique hammered bronze',
      'warm luminous peach-ivory skin',
      'deep ochre-gold',
      'emerald and lapis mosaic accents',
      'velvet obsidian-bronze',
    ],
    backgroundWorld:
      'Shimmering flat decorative Viennese Golden Phase background woven with subtle gilded specks, swirling bronze filigree, and delicate botanical gold mosaics.',
    humanWardrobeAdaptation:
      'Envelop their clothing silhouettes from Image 1 in sumptuous Klimt Golden Phase ceremonial robes covered in intricate gold-leaf spirals, geometric rectangles, and luminous bronze-and-ochre mosaic patterns.',
    petWardrobeAdaptation:
      'Preserve the pet’s exact lifelike face and fur in luminous painterly detail, framed by an opulent Viennese gold-leaf mosaic mantle and gilded geometric Art Nouveau halos/spirals.',
    surfacePatina: 'Luminous oil paint combined with tactile hammered gold-leaf sheen on fine canvas.',
  },
  monet: {
    id: 'monet',
    painterName: 'Claude Monet',
    movementAndEra: 'French Impressionism, Giverny, 1899',
    signatureTechnique:
      'Authentic plein-air French Impressionism—vibrant broken short brushstrokes of pure optical color capturing shimmering natural sunlight and atmospheric air.',
    brushworkPhysics:
      'Light, lively dabbed and feathered oil brushstrokes across foliage, fabrics, and light halos, while keeping facial planes clearly recognizable and tenderly painted with luminous warmth.',
    lightingArchitecture:
      'Dappled golden afternoon sunlight filtering through garden trees, casting luminous lilac-blue cool shadows and warm sunlit highlights.',
    colorPalette: [
      'sunlit warm cream',
      'soft lavender-lilac shadows',
      'Giverny sage and emerald',
      'delicate blush rose',
      'sky cerulean blue',
      'buttercup sunlit gold',
    ],
    backgroundWorld:
      'Sun-drenched blooming Giverny garden with soft weeping willows, shimmering lily pond reflections, and pastel floral dabs in luminous impressionist haze.',
    humanWardrobeAdaptation:
      'Translate their clothing into light, airy impressionist fabrics—cream linen, pale sky blue, soft blush, or sunlit sage—painted with flickering sunlit brushwork.',
    petWardrobeAdaptation:
      'Place the pet amid sunlit Giverny garden blossoms and dappled golden meadow light, preserving exact coat markings and expression in luminous impressionist strokes.',
    surfacePatina: 'Textured French Impressionist linen canvas with lively layered pigment dabs.',
  },
  vermeer: {
    id: 'vermeer',
    painterName: 'Johannes Vermeer',
    movementAndEra: 'Dutch Golden Age, Delft, 1665',
    signatureTechnique:
      'Quiet optical realism and crystalline pearl-like pointillé light highlights (subtle luminous dots of pure paint on fabrics, eyes, and skin) in serene domestic stillness.',
    brushworkPhysics:
      'Smooth, extraordinarily luminous oil glazes with soft optical focus transitions and crisp pearl-like specular accents, retaining 100% facial identity.',
    lightingArchitecture:
      'Cool-warm directional northern morning daylight streaming gently from a tall leaded-glass window on the left, illuminating faces softly against a quiet shadow side.',
    colorPalette: [
      'genuine lapis ultramarine blue',
      'warm lemon-ochre yellow',
      'pearl ivory-white',
      'soft Delft plaster taupe',
      'warm walnut brown',
      'delicate crimson accents',
    ],
    backgroundWorld:
      'Quiet, contemplative 17th-century Delft interior with a softly lit matte lime-plaster wall, hint of a leaded-glass side window, and serene domestic depth.',
    humanWardrobeAdaptation:
      'Translate their garments into refined 17th-century Dutch domestic fabrics—natural ultramarine blue silk, warm lemon-ochre velvet, and crisp pearl-white linen collars—matching their pose from Image 1.',
    petWardrobeAdaptation:
      'Portray the pet seated quietly in soft side-window Delft daylight beside draped ultramarine blue and warm ochre velvet cloth, with luminous pearl-like highlights in its eyes and coat.',
    surfacePatina: 'Fine tightly woven Dutch canvas with luminous museum glaze clarity.',
  },
  caravaggio: {
    id: 'caravaggio',
    painterName: 'Caravaggio',
    movementAndEra: 'Italian Baroque Tenebrism, Rome, 1600',
    signatureTechnique:
      'Hyper-realistic Italian Baroque tenebrismo—sculptural, razor-vivid naturalism emerging dramatically out of pitch-black shadow under a single theatrical raking light.',
    brushworkPhysics:
      'Smooth, fiercely sculptural Italian oil modeling with crisp anatomical realism on skin, hair, and heavy cloth folds, locking 100% likeness from Image 1.',
    lightingArchitecture:
      'One intense, dramatic diagonal shaft of warm candlelight / cellar light slicing across the subjects from upper left, carving deep obsidian shadows.',
    colorPalette: [
      'deep obsidian pitch-black',
      'intense Baroque crimson red',
      'burnished antique gold',
      'warm ivory-flesh highlights',
      'deep burnt umber',
      'dark bronze-olive',
    ],
    backgroundWorld:
      'Profound velvety pitch-dark tenebrist void with only the faintest atmospheric warm stone falloff behind the lit edges.',
    humanWardrobeAdaptation:
      'Dress the subjects in sculptural Italian Baroque drapery—heavy deep crimson, obsidian velvet, antique gold trim, and crisp shadowed white linen sleeves—preserving exact pose and proportions from Image 1.',
    petWardrobeAdaptation:
      'Illuminate the pet with a dramatic diagonal Caravaggio beam out of deep darkness, draped in heavy Baroque crimson velvet with antique gold highlights.',
    surfacePatina: 'Rich dark-ground Baroque oil canvas with deep dramatic contrast and museum varnish.',
  },
  renoir: {
    id: 'renoir',
    painterName: 'Pierre-Auguste Renoir',
    movementAndEra: 'French Impressionism, Paris, 1876',
    signatureTechnique:
      'Feathery, velvety, iridescent Impressionist oil brushwork radiating tender warmth, pearlescent peach-rose skin luminosity, and joyful golden-hour harmony.',
    brushworkPhysics:
      'Soft, sweeping, feathery brushstrokes that bathe skin and hair in glowing warmth without obscuring facial features, expressions, or likeness from Image 1.',
    lightingArchitecture:
      'Warm golden late-afternoon Parisian sunlight dappled through sunlit foliage, casting soft warm rose and cobalt-violet shadow nuances.',
    colorPalette: [
      'glowing peach and rose skin tones',
      'warm golden sunlight amber',
      'soft Parisian powder blue',
      'creamy warm ivory',
      'sunlit leaf emerald',
      'delicate coral-pink accents',
    ],
    backgroundWorld:
      'Warm sunlit Parisian garden terrace bathed in dappled golden afternoon foliage and softly glowing bokeh-like impressionist light spots.',
    humanWardrobeAdaptation:
      'Render their outfits in soft, romantic painterly fabrics—warm cream, powder blue, muted rose, or soft charcoal with glowing sunlit folds—preserving their silhouette from Image 1.',
    petWardrobeAdaptation:
      'Paint the pet in a warm sunlit Parisian garden with feathery glowing brushwork, golden afternoon rim light on its fur, and soft floral surroundings.',
    surfacePatina: 'Fine warm French canvas with velvety luminous oil brushwork.',
  },
};

const masterRefCache = new Map();

export function resolveGeminiApiKey() {
  try {
    const keyFile = path.join(os.homedir(), '.claude', 'gemini', 'api_key');
    if (fs.existsSync(keyFile)) {
      const content = fs.readFileSync(keyFile, 'utf8').trim();
      if (content) return content;
    }
  } catch {
    // ambiente serverless (Vercel) não possui ~/.claude/gemini/api_key
  }
  const envKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  return envKey || null;
}

async function loadMasterReferenceImage(masterId, projectRoot, originUrl) {
  const cached = masterRefCache.get(masterId);
  if (cached) return cached;

  const candidates = [
    path.join(projectRoot, 'public', 'assets', 'masters', `${masterId}_thumb.webp`),
    path.join(projectRoot, 'dist', 'assets', 'masters', `${masterId}_thumb.webp`),
    path.join(projectRoot, 'public', 'assets', 'masters', `${masterId}.webp`),
    path.join(projectRoot, 'dist', 'assets', 'masters', `${masterId}.webp`),
  ];

  for (const filePath of candidates) {
    try {
      if (fs.existsSync(filePath)) {
        const buf = fs.readFileSync(filePath);
        const entry = { base64: buf.toString('base64'), mimeType: 'image/webp' };
        masterRefCache.set(masterId, entry);
        return entry;
      }
    } catch {
      // continua para próximo candidato
    }
  }

  // Fallback HTTP na Vercel caso o arquivo esteja apenas no CDN estático
  if (originUrl) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      const res = await fetch(`${originUrl}/assets/masters/${masterId}_thumb.webp`, {
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length > 500) {
          const entry = { base64: buf.toString('base64'), mimeType: 'image/webp' };
          masterRefCache.set(masterId, entry);
          return entry;
        }
      }
    } catch {
      // segue sem imagem de referência secundária se CDN falhar
    }
  }

  return null;
}

function buildStructuredPaintingPrompt(blueprint, hasStyleReference) {
  const promptPayload = {
    role: 'Master Fine-Art Museum Portrait Painter — Atelier by Malta',
    objective: `Transform the exact subject(s) from IMAGE 1 into an authentic, museum-grade vertical 3:4 oil painting masterpiece painted unmistakably in the historical style of ${blueprint.painterName} (${blueprint.movementAndEra}).`,
    reference_image_contract: {
      image_1:
        'PRIMARY IDENTITY, POSE & COMPOSITION SOURCE (MANDATORY 100% LIKENESS). Keep the exact same person(s) and/or pet(s), exact count, exact left-to-right arrangement, exact facial bone structure, eyes, eyebrows, nose, lips, jawline, skin tone, age, hair style/color, beard, glasses, fur markings, head angle, and natural expression from IMAGE 1. Anyone who knows them must immediately recognize them.',
      ...(hasStyleReference
        ? {
            image_2:
              'STYLE, BRUSHWORK, LIGHTING & COLOR PALETTE REFERENCE ONLY. Match the authentic painterly texture, pigment richness, brushstroke scale, and museum light quality of IMAGE 2. NEVER copy faces, bodies, people, or poses from IMAGE 2.',
          }
        : {}),
    },
    master_artistic_blueprint: {
      painter: blueprint.painterName,
      era: blueprint.movementAndEra,
      technique: blueprint.signatureTechnique,
      brushwork_physics: blueprint.brushworkPhysics,
      lighting: blueprint.lightingArchitecture,
      pigment_palette: blueprint.colorPalette,
      background_environment: blueprint.backgroundWorld,
      wardrobe_if_human: blueprint.humanWardrobeAdaptation,
      wardrobe_if_pet: blueprint.petWardrobeAdaptation,
      canvas_surface: blueprint.surfacePatina,
    },
    strict_museum_rules: [
      'ABSOLUTE LIKENESS PRIORITY: Do NOT beautify, genericize, de-age, or replace the faces from IMAGE 1. Preserve every distinctive feature faithfully through genuine oil brushwork.',
      'TRUE PAINTING — NOT A PHOTO FILTER: Render real physical oil paint, visible brushstrokes, painterly glazing, and authentic canvas/panel texture consistent with a genuine museum painting by this master.',
      'FULL-BLEED CANVAS EDGE TO EDGE: Fill 100% of the 3:4 vertical frame with the painting itself.',
      'STRICTLY FORBIDDEN: NO picture frame, NO gold border, NO matte margin, NO gallery wall around the art, NO text, NO artist signature, NO watermark, NO extra people or distorted hands.',
    ],
  };

  return JSON.stringify(promptPayload);
}

async function callNanoBananaModel(apiKey, model, promptText, userImage, styleRefImage) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const parts = [
    { text: promptText },
    { text: 'IMAGE 1 (PRIMARY IDENTITY, LIKENESS & POSE SOURCE):' },
    { inline_data: { mime_type: userImage.mimeType, data: userImage.base64 } },
  ];

  if (styleRefImage) {
    parts.push({
      text: 'IMAGE 2 (MASTER PAINTER BRUSHWORK, LIGHTING & PALETTE STYLE REFERENCE ONLY — DO NOT COPY FACES):',
    });
    parts.push({
      inline_data: { mime_type: styleRefImage.mimeType, data: styleRefImage.base64 },
    });
  }

  const imageConfig = { aspectRatio: '3:4' };
  const generationConfig = {
    responseModalities: ['IMAGE'],
    imageConfig,
  };

  if (model === 'gemini-3.1-flash-image') {
    imageConfig.imageSize = '1K';
    generationConfig.thinkingConfig = { thinkingLevel: 'minimal' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 40000);

  let res;
  try {
    res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts }], generationConfig }),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }

  const rawBody = await res.text();
  if (!res.ok) {
    throw new Error(`Gemini API (${model}) HTTP ${res.status}: ${rawBody.slice(0, 280)}`);
  }

  const data = JSON.parse(rawBody);

  if (data.error?.message) {
    throw new Error(`Gemini API (${model}): ${data.error.message.slice(0, 280)}`);
  }

  for (const candidate of data.candidates || []) {
    for (const part of candidate.content?.parts || []) {
      const inline = part.inlineData || part.inline_data;
      if (inline?.data) {
        const mime = inline.mimeType || inline.mime_type || 'image/png';
        return { base64: inline.data, mimeType: mime };
      }
    }
  }

  const reason = data.candidates?.[0]?.finishReason || 'NO_IMAGE_RETURNED';
  throw new Error(`Modelo ${model} não retornou imagem (${reason}).`);
}

export async function transformPortraitWithAtelierAI(params) {
  const t0 = Date.now();
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    throw new Error(
      'Chave GEMINI_API_KEY não configurada na Vercel. Vá em Project Settings → Environment Variables, adicione GEMINI_API_KEY e faça Redeploy.'
    );
  }

  const blueprint = MASTER_STYLE_BLUEPRINTS[params.masterId] || MASTER_STYLE_BLUEPRINTS.rembrandt;
  const projectRoot = params.projectRoot || process.cwd();
  const cleanBase64 = String(params.imageBase64 || '').replace(
    /^data:image\/[a-zA-Z0-9.+-]+;base64,/,
    ''
  );
  const mimeType = params.mimeType || 'image/jpeg';

  const styleRef = await loadMasterReferenceImage(blueprint.id, projectRoot, params.originUrl);
  const promptText = buildStructuredPaintingPrompt(blueprint, Boolean(styleRef));

  const modelChain = [
    'gemini-3.1-flash-lite-image',
    'gemini-3.1-flash-image',
    'gemini-2.5-flash-image',
  ];
  let lastError = null;

  for (const model of modelChain) {
    try {
      const generated = await callNanoBananaModel(
        apiKey,
        model,
        promptText,
        { base64: cleanBase64, mimeType },
        styleRef
      );
      return {
        imageDataUrl: `data:${generated.mimeType};base64,${generated.base64}`,
        mimeType: generated.mimeType,
        modelUsed: model,
        durationMs: Date.now() - t0,
      };
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  throw lastError || new Error('Não foi possível gerar a pintura no momento.');
}

const MAX_BODY_BYTES = 12 * 1024 * 1024;

async function readRequestJson(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      return req.body.trim() ? JSON.parse(req.body) : {};
    }
    if (Buffer.isBuffer(req.body)) {
      const text = req.body.toString('utf8').trim();
      return text ? JSON.parse(text) : {};
    }
    if (typeof req.body === 'object' && Object.keys(req.body).length > 0) {
      return req.body;
    }
  }

  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Imagem excede o limite permitido.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Corpo JSON inválido.'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Allow', 'POST, OPTIONS');
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method Not Allowed' });
    return;
  }

  try {
    const parsed = await readRequestJson(req);
    const imageBase64 = typeof parsed.imageBase64 === 'string' ? parsed.imageBase64 : '';
    const mimeType = typeof parsed.mimeType === 'string' ? parsed.mimeType : 'image/jpeg';
    const masterId = typeof parsed.masterId === 'string' ? parsed.masterId : 'rembrandt';

    if (!imageBase64 || imageBase64.length < 100) {
      sendJson(res, 400, { ok: false, error: 'Envie uma imagem válida para gerar a obra.' });
      return;
    }

    const host = req.headers?.host;
    const proto = req.headers?.['x-forwarded-proto'] || 'https';
    const originUrl = host ? `${proto}://${host}` : undefined;

    const result = await transformPortraitWithAtelierAI({
      imageBase64,
      mimeType,
      masterId,
      projectRoot: process.cwd(),
      originUrl,
    });

    sendJson(res, 200, {
      ok: true,
      imageDataUrl: result.imageDataUrl,
      mimeType: result.mimeType,
      modelUsed: result.modelUsed,
      durationMs: result.durationMs,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Falha inesperada ao gerar a obra com a API Gemini.';
    sendJson(res, 500, { ok: false, error: message });
  }
}
