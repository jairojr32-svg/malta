#!/usr/bin/env python3
"""
Renders 5 brand-new Cold-Traffic Scroll-Stopping 4:5 (1440x1800) Static Meta Ads
for Atelier by Malta (Lote 2 — criativos/entregas_v2/estaticos/):
  - P01_Celular_4872_Fotos_Esquecidas.png     (Camera Roll Guilt vs Giant Framed Painting)
  - P02_Metade_Foto_Metade_Oleo_Split.png     (50/50 Optical Split-Portrait Pattern Interrupt)
  - P03_Presente_Avo_Foto_Antiga_Para_Obra.png (Heirloom Gift Contrast — Vintage Photo -> Rembrandt)
  - P04_Pet_Caramelo_Sob_Seu_Quadro.png       (Viral Pet-Owner Scroll-Stopper on Living Room Sofa)
  - P05_Tres_Etapas_00s_60s_Parede.png        (1-Second Visual Storyboard Strip 01 -> 02 -> 03)

STRICT RULES:
  - ZERO box, ZERO pill, ZERO gradient scrim, ZERO text-shadow behind ANY text.
  - Exact live website typography (Newsreader Optical + Instrument Sans + official SVG monogram).
  - Generous Meta Feed / Explore safe margins on all 4 edges.
"""
import base64
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path("/Users/stalotech/Desktop/malta")
RAW_V1 = ROOT / "criativos/raw"
RAW_V2 = ROOT / "criativos/raw_v2"
OUT_DIR = ROOT / "criativos/entregas_v2/estaticos"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def img_uri(path: Path) -> str:
    return path.resolve().as_uri()


def logo_svg(theme: str = "light", size: int = 34) -> str:
    if theme == "dark":
        return f"""
        <svg width="{size}" height="{size}" viewBox="0 0 64 64" fill="none">
          <defs><linearGradient id="gd" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#F5E1A8"/><stop offset="50%" stop-color="#CFA759"/><stop offset="100%" stop-color="#8E6A2A"/>
          </linearGradient></defs>
          <path d="M17 7.5H47L56.5 17V47L47 56.5H17L7.5 47V17L17 7.5Z" stroke="url(#gd)" stroke-width="2.0"/>
          <path d="M19.5 12H44.5L52 19.5V44.5L44.5 52H19.5L12 44.5V19.5L19.5 12Z" stroke="#EFEAE0" stroke-opacity="0.22" stroke-width="1.1"/>
          <path d="M32 14.8L33.8 17.2L32 19.6L30.2 17.2L32 14.8Z" fill="url(#gd)"/>
          <circle cx="32" cy="48.5" r="1.5" fill="url(#gd)"/>
          <path d="M18 43V23L32 37L46 23V43" stroke="#EFEAE0" stroke-width="2.5" stroke-linecap="square" stroke-linejoin="miter"/>
          <path d="M24.2 43L32 24.4L39.8 43" stroke="url(#gd)" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M27.2 36.8H36.8" stroke="url(#gd)" stroke-width="1.6" stroke-linecap="round"/>
        </svg>"""
    return f"""
        <svg width="{size}" height="{size}" viewBox="0 0 64 64" fill="none">
          <defs><linearGradient id="gl" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#A67E38"/><stop offset="50%" stop-color="#7A5922"/><stop offset="100%" stop-color="#4F3812"/>
          </linearGradient></defs>
          <path d="M17 7.5H47L56.5 17V47L47 56.5H17L7.5 47V17L17 7.5Z" stroke="url(#gl)" stroke-width="2.0"/>
          <path d="M19.5 12H44.5L52 19.5V44.5L44.5 52H19.5L12 44.5V19.5L19.5 12Z" stroke="#1A1714" stroke-opacity="0.20" stroke-width="1.1"/>
          <path d="M32 14.8L33.8 17.2L32 19.6L30.2 17.2L32 14.8Z" fill="url(#gl)"/>
          <circle cx="32" cy="48.5" r="1.5" fill="url(#gl)"/>
          <path d="M18 43V23L32 37L46 23V43" stroke="#1A1714" stroke-width="2.5" stroke-linecap="square" stroke-linejoin="miter"/>
          <path d="M24.2 43L32 24.4L39.8 43" stroke="url(#gl)" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M27.2 36.8H36.8" stroke="url(#gl)" stroke-width="1.6" stroke-linecap="round"/>
        </svg>"""


BASE_CSS = """
@import url('https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400..500;1,6..72,400..500&display=swap');
* { box-sizing: border-box; margin: 0; padding: 0; text-shadow: none !important; }
html, body {
  width: 1440px; height: 1800px; overflow: hidden;
  -webkit-font-smoothing: antialiased; font-feature-settings: "liga" 1, "kern" 1;
}
.serif { font-family: 'Newsreader', Georgia, serif; font-optical-sizing: auto; font-variation-settings: "opsz" 72; }
.serif-it { font-family: 'Newsreader', Georgia, serif; font-style: italic; font-optical-sizing: auto; font-variation-settings: "opsz" 72; }
.sans { font-family: 'Instrument Sans', -apple-system, sans-serif; font-variant-numeric: tabular-nums lining-nums; }
.brand-lockup { display: inline-flex; align-items: center; gap: 14px; }
.brand-wordmark { font-family: 'Newsreader', Georgia, serif; font-size: 26px; font-weight: 400; letter-spacing: -0.02em; line-height: 1; }
.brand-wordmark em { font-style: italic; margin-left: 5px; }
.dotted { flex: 1; border-bottom: 1.5px dotted currentColor; opacity: 0.34; margin: 0 18px; transform: translateY(-4px); }
.cta { display: inline-flex; align-items: center; gap: 14px; font-family: 'Instrument Sans', sans-serif; font-size: 18px; font-weight: 600; letter-spacing: 0.19em; text-transform: uppercase; line-height: 1; }
.arrow { display: inline-block; width: 38px; height: 1.2px; background: currentColor; position: relative; }
.arrow::after { content: ''; position: absolute; right: 0; top: -4.5px; width: 9px; height: 9px; border-top: 1.5px solid currentColor; border-right: 1.5px solid currentColor; transform: rotate(45deg); }
"""


def build_p01() -> str:
    """P01 — Camera Roll Guilt (4.872 fotos no celular vs. 1 quadro gigante na parede)"""
    photo = img_uri(RAW_V2 / "p01_camera_roll_vs_masterpiece.png")
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {BASE_CSS}
    body {{ background: #ded8cc; color: #1a1714; display: flex; flex-direction: column; }}
    .stage {{ width: 1440px; height: 1090px; overflow: hidden; }}
    .stage img {{ width: 100%; height: 100%; object-fit: cover; object-position: center 45%; display: block; }}
    .rule {{ width: 1440px; height: 1px; background: rgba(140, 106, 50, 0.55); }}
    .folio {{ flex: 1; background: #ded8cc; padding: 48px 84px 62px 84px; display: flex; flex-direction: column; justify-content: space-between; }}
    .kicker {{ display: flex; align-items: center; font-size: 16.5px; font-weight: 600; letter-spacing: 0.22em; text-transform: uppercase; color: #7a5922; }}
    .head {{ font-size: 92px; font-weight: 400; line-height: 0.94; letter-spacing: -0.036em; color: #1a1714; margin-top: 10px; }}
    .sub {{ font-size: 25px; line-height: 1.46; color: #4c453b; margin-top: 16px; }}
    .foot {{ padding-top: 26px; border-top: 1px solid rgba(140, 106, 50, 0.42); display: flex; align-items: center; justify-content: space-between; }}
    </style></head><body>
      <div class="stage"><img src="{photo}" alt="" /></div>
      <div class="rule"></div>
      <div class="folio">
        <div class="kicker sans">
          <span>4.872 FOTOS NO ROLO DA CÂMERA</span>
          <span class="dotted" style="color:#4c453b;"></span>
          <span>PRÉVIA GRÁTIS EM 60S</span>
        </div>
        <div>
          <h1 class="head serif">
            E o dia mais feliz da sua vida<br/>
            <span class="serif-it">continua preso aí dentro.</span>
          </h1>
          <p class="sub sans">
            Envie 1 foto do celular e veja transformada em quadro de museu em 60 segundos — só pague se amar.
          </p>
        </div>
        <div class="foot">
          <div class="brand-lockup">{logo_svg("light", 34)}<span class="brand-wordmark">Atelier<em>by Malta</em></span></div>
          <div class="cta" style="color:#1a1714;"><span>TESTAR COM MINHA FOTO</span><span class="arrow"></span></div>
        </div>
      </div>
    </body></html>"""


def build_p02() -> str:
    """P02 — 50/50 Optical Split-Face/Couple Transformation (Photo Left / Rembrandt-Klimt Oil Right)"""
    left_photo = img_uri(RAW_V2 / "v2_anchor_wedding_photo.png")
    right_oil = img_uri(RAW_V2 / "v2_wedding_klimt_rembrandt_oil.png")
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {BASE_CSS}
    body {{ background: #141310; color: #efeae0; display: flex; flex-direction: column; }}
    .top-band {{
      height: 186px; padding: 54px 84px 28px 84px;
      display: flex; flex-direction: column; justify-content: flex-end;
      border-bottom: 1px solid rgba(200, 174, 120, 0.42);
    }}
    .split-labels {{
      display: flex; align-items: center; justify-content: space-between;
      font-size: 17px; font-weight: 600; letter-spacing: 0.24em; text-transform: uppercase;
    }}
    .split-wrap {{
      position: relative; width: 1440px; height: 1124px; overflow: hidden;
    }}
    .layer-left, .layer-right {{
      position: absolute; inset: 0; width: 1440px; height: 1124px; overflow: hidden;
    }}
    .layer-left {{ clip-path: inset(0 50% 0 0); }}
    .layer-right {{ clip-path: inset(0 0 0 50%); }}
    .layer-left img, .layer-right img {{
      width: 1440px; height: 1124px; object-fit: cover; object-position: center 24%; display: block;
    }}
    .gold-divider {{
      position: absolute; top: 0; bottom: 0; left: 50%; width: 2px;
      background: #c8ae78; transform: translateX(-1px);
    }}
    .bot-band {{
      flex: 1; padding: 42px 84px 58px 84px;
      border-top: 1px solid rgba(200, 174, 120, 0.42);
      display: flex; flex-direction: column; justify-content: space-between;
    }}
    .head {{ font-size: 90px; font-weight: 400; line-height: 0.94; letter-spacing: -0.036em; color: #efeae0; }}
    .foot {{
      padding-top: 24px; border-top: 1px solid rgba(239, 234, 224, 0.14);
      display: flex; align-items: center; justify-content: space-between;
    }}
    .proof {{ font-size: 16px; font-weight: 500; letter-spacing: 0.18em; text-transform: uppercase; color: #b8afa0; }}
    </style></head><body>
      <div class="top-band">
        <div class="split-labels sans">
          <span style="color:#b8afa0;">← &nbsp; A FOTO NO CELULAR</span>
          <span style="color:#c8ae78;">60 SEGUNDOS DEPOIS &nbsp; →</span>
        </div>
      </div>

      <div class="split-wrap">
        <div class="layer-left"><img src="{left_photo}" alt="" /></div>
        <div class="layer-right"><img src="{right_oil}" alt="" /></div>
        <div class="gold-divider"></div>
      </div>

      <div class="bot-band">
        <h1 class="head serif">
          Transforme sua foto favorita<br/>
          <span class="serif-it">em um quadro de museu.</span>
        </h1>
        <div class="foot">
          <div style="display:flex; align-items:center; gap:26px;">
            <div class="brand-lockup">{logo_svg("dark", 34)}<span class="brand-wordmark">Atelier<em>by Malta</em></span></div>
            <span class="proof sans">SEM CADASTRO · SÓ PAGUE SE AMAR</span>
          </div>
          <div class="cta" style="color:#c8ae78;"><span>VER MINHA PRÉVIA</span><span class="arrow"></span></div>
        </div>
      </div>
    </body></html>"""


def build_p03() -> str:
    """P03 — Heirloom Gift Contrast (Vintage Grandma Photo Leaning Against Rembrandt Masterpiece)"""
    photo = img_uri(RAW_V2 / "p03_grandma_vintage_vs_painting.png")
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {BASE_CSS}
    body {{
      background: #f4f2eb; color: #1a1714;
      padding: 58px 84px 60px 84px;
      display: flex; flex-direction: column; justify-content: space-between;
    }}
    .top-bar {{
      display: flex; align-items: center; justify-content: space-between;
      padding-bottom: 20px; border-bottom: 1px solid rgba(140, 106, 50, 0.45);
    }}
    .kicker {{ font-size: 16px; font-weight: 600; letter-spacing: 0.21em; text-transform: uppercase; color: #7a5922; }}
    .plate {{ width: 1272px; height: 1050px; overflow: hidden; margin-top: 28px; }}
    .plate img {{ width: 100%; height: 100%; object-fit: cover; object-position: center 46%; display: block; }}
    .copy {{ margin-top: 32px; }}
    .head {{ font-size: 88px; font-weight: 400; line-height: 0.94; letter-spacing: -0.036em; color: #1a1714; }}
    .sub {{ margin-top: 16px; font-size: 24px; color: #4c453b; line-height: 1.46; }}
    .foot {{
      margin-top: 24px; padding-top: 24px; border-top: 1px solid rgba(26, 23, 20, 0.16);
      display: flex; align-items: center; justify-content: space-between;
    }}
    </style></head><body>
      <div class="top-bar">
        <span class="kicker sans">O PRESENTE QUE FAZ CHORAR ANTES DE ABRIR</span>
        <span class="sans" style="font-size:15px; letter-spacing:0.20em; color:#6e6659; text-transform:uppercase;">FOTO ANTIGA OU DE CELULAR</span>
      </div>
      <div class="plate"><img src="{photo}" alt="" /></div>
      <div class="copy">
        <h1 class="head serif">
          Para quem já tem tudo —<br/>
          <span class="serif-it">menos esse dia na parede.</span>
        </h1>
        <p class="sub sans">
          Resgate uma foto especial da família e veja virar pintura a óleo em 60 segundos, de graça.
        </p>
      </div>
      <div class="foot">
        <div class="brand-lockup">{logo_svg("light", 34)}<span class="brand-wordmark">Atelier<em>by Malta</em></span></div>
        <div class="cta" style="color:#1a1714;"><span>FAZER PRÉVIA GRÁTIS AGORA</span><span class="arrow"></span></div>
      </div>
    </body></html>"""


def build_p04() -> str:
    """P04 — Viral Pet-Owner Scroll-Stopper (Real Caramelo Dog on Sofa Directly Beneath His Giant Rembrandt Painting)"""
    photo = img_uri(RAW_V2 / "p04_caramelo_dog_under_painting_4x5.png")
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {BASE_CSS}
    body {{ background: #ded8cc; color: #1a1714; display: flex; flex-direction: column; }}
    .stage {{ width: 1440px; height: 1140px; overflow: hidden; }}
    .stage img {{ width: 100%; height: 100%; object-fit: cover; object-position: center 46%; display: block; }}
    .rule {{ width: 1440px; height: 1px; background: rgba(140, 106, 50, 0.55); }}
    .folio {{ flex: 1; background: #ded8cc; padding: 44px 84px 58px 84px; display: flex; flex-direction: column; justify-content: space-between; }}
    .kicker {{ display: flex; align-items: center; font-size: 16px; font-weight: 600; letter-spacing: 0.21em; text-transform: uppercase; color: #7a5922; }}
    .head {{ font-size: 92px; font-weight: 400; line-height: 0.94; letter-spacing: -0.036em; color: #1a1714; margin-top: 8px; }}
    .sub {{ font-size: 24px; line-height: 1.45; color: #4c453b; margin-top: 14px; }}
    .foot {{ padding-top: 24px; border-top: 1px solid rgba(140, 106, 50, 0.42); display: flex; align-items: center; justify-content: space-between; }}
    </style></head><body>
      <div class="stage"><img src="{photo}" alt="" /></div>
      <div class="rule"></div>
      <div class="folio">
        <div class="kicker sans">
          <span>2.000 FOTOS DO SEU PET NO CELULAR</span>
          <span class="dotted" style="color:#4c453b;"></span>
          <span>PRÉVIA GRÁTIS EM 60S</span>
        </div>
        <div>
          <h1 class="head serif">
            A nobreza dele merece<br/>
            <span class="serif-it">um lugar na sala.</span>
          </h1>
          <p class="sub sans">
            Envie 1 foto do seu cachorro ou gato — sem fantasia brega, com dignidade de museu. Só pague se amar.
          </p>
        </div>
        <div class="foot">
          <div class="brand-lockup">{logo_svg("light", 34)}<span class="brand-wordmark">Atelier<em>by Malta</em></span></div>
          <div class="cta" style="color:#1a1714;"><span>VER MEU PET COMO OBRA</span><span class="arrow"></span></div>
        </div>
      </div>
    </body></html>"""


def build_p05() -> str:
    """P05 — 1-Second Visual Storyboard Strip (01: 00s Foto -> 02: 60s Obra -> 03: Na Sua Parede)"""
    p1 = img_uri(RAW_V2 / "v2_anchor_wedding_photo.png")
    p2 = img_uri(RAW_V2 / "v2_wedding_klimt_rembrandt_oil.png")
    p3 = img_uri(RAW_V2 / "r03_shot2_transformed_wall_wedding_9x16.png")
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {BASE_CSS}
    body {{
      background: #141310; color: #efeae0;
      padding: 64px 84px 62px 84px;
      display: flex; flex-direction: column; justify-content: space-between;
    }}
    .top-bar {{
      display: flex; align-items: center; font-size: 16px; font-weight: 500;
      letter-spacing: 0.22em; text-transform: uppercase; color: #c8ae78;
      padding-bottom: 22px; border-bottom: 1px solid rgba(200, 174, 120, 0.40);
    }}
    .head-block {{ padding: 28px 0 34px 0; }}
    .head {{ font-size: 98px; font-weight: 400; line-height: 0.93; letter-spacing: -0.036em; color: #efeae0; }}
    .strip {{
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; flex: 1;
      padding: 10px 0 28px 0;
    }}
    .card {{ display: flex; flex-direction: column; }}
    .card-img {{ width: 100%; height: 930px; overflow: hidden; border: 1px solid rgba(200, 174, 120, 0.25); }}
    .card-img img {{ width: 100%; height: 100%; object-fit: cover; display: block; }}
    .step-meta {{
      margin-top: 22px; padding-top: 16px; border-top: 1px solid rgba(200, 174, 120, 0.35);
      display: flex; align-items: baseline; justify-content: space-between;
    }}
    .step-n {{ font-size: 28px; color: #c8ae78; }}
    .step-tag {{ font-size: 14px; font-weight: 600; letter-spacing: 0.20em; text-transform: uppercase; color: #b8afa0; }}
    .step-title {{ margin-top: 10px; font-size: 32px; line-height: 1.12; color: #efeae0; letter-spacing: -0.02em; }}
    .step-desc {{ margin-top: 6px; font-size: 18px; color: #9e9688; line-height: 1.4; }}
    .foot {{
      padding-top: 28px; border-top: 1px solid rgba(200, 174, 120, 0.40);
      display: flex; align-items: center; justify-content: space-between;
    }}
    </style></head><body>
      <div class="top-bar sans">
        <span>COMO FUNCIONA EM 60 SEGUNDOS</span>
        <span class="dotted" style="color:#c8ae78;"></span>
        <span>SEM CADASTRO · FRETE GRÁTIS BRASIL</span>
      </div>
      <div class="head-block">
        <h1 class="head serif">
          De uma foto no celular<br/>
          <span class="serif-it">a um quadro de museu em 60s.</span>
        </h1>
      </div>
      <div class="strip">
        <div class="card">
          <div class="card-img"><img src="{p1}" style="object-position:center 22%;" alt="" /></div>
          <div class="step-meta"><span class="step-n serif-it">01</span><span class="step-tag sans">00 SEGUNDOS</span></div>
          <div class="step-title serif">Envie 1 foto</div>
          <div class="step-desc sans">Qualquer foto do celular serve.</div>
        </div>
        <div class="card">
          <div class="card-img"><img src="{p2}" style="object-position:center 22%;" alt="" /></div>
          <div class="step-meta"><span class="step-n serif-it">02</span><span class="step-tag sans">60 SEGUNDOS</span></div>
          <div class="step-title serif">Veja a prévia grátis</div>
          <div class="step-desc sans">Escolha entre 8 grandes mestres.</div>
        </div>
        <div class="card">
          <div class="card-img"><img src="{p3}" style="object-position:center 55%;" alt="" /></div>
          <div class="step-meta"><span class="step-n serif-it">03</span><span class="step-tag sans">SÓ PAGUE SE AMAR</span></div>
          <div class="step-title serif">Receba emoldurado</div>
          <div class="step-desc sans">Moldura Arabesco 4 cm + 4K.</div>
        </div>
      </div>
      <div class="foot">
        <div class="brand-lockup">{logo_svg("dark", 34)}<span class="brand-wordmark">Atelier<em>by Malta</em></span></div>
        <div class="cta" style="color:#c8ae78;"><span>TESTAR AGORA GRÁTIS</span><span class="arrow"></span></div>
      </div>
    </body></html>"""


BUILDERS = [
    ("P01_Celular_4872_Fotos_Esquecidas.png", build_p01),
    ("P02_Metade_Foto_Metade_Oleo_Split.png", build_p02),
    ("P03_Presente_Avo_Foto_Antiga_Para_Obra.png", build_p03),
    ("P04_Pet_Caramelo_Sob_Seu_Quadro.png", build_p04),
    ("P05_Tres_Etapas_00s_60s_Parede.png", build_p05),
]


def main():
    print("=== Rendering 5 Cold-Traffic Scroll-Stopping 4:5 Statics (Lote 2) ===", flush=True)
    tmp_dir = ROOT / "criativos/qa/_html_v2"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1440, "height": 1800}, device_scale_factor=1)
        for fname, fn in BUILDERS:
            html_file = tmp_dir / f"{Path(fname).stem}.html"
            html_file.write_text(fn(), encoding="utf-8")
            page.goto(html_file.resolve().as_uri(), wait_until="load")
            page.evaluate("() => document.fonts.ready")
            page.wait_for_timeout(450)
            out_p = OUT_DIR / fname
            page.screenshot(path=str(out_p), type="png")
            print(f"  [PASS] {fname} ({out_p.stat().st_size // 1024} KB)", flush=True)
        browser.close()


if __name__ == "__main__":
    main()
