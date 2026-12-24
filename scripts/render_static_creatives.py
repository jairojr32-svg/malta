#!/usr/bin/env python3
"""
Renders all 5 museum-grade 4:5 (1440x1800 px) Meta Ads Static Creatives for
Atelier by Malta — Edicao Renascenca using Playwright Chromium with the EXACT
live site typography (Newsreader Optical + Instrument Sans), official SVG monogram,
and STRICT ZERO-BOX / ZERO-SHADOW editorial legibility architecture.
"""
import base64
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path("/Users/stalotech/Desktop/malta")
RAW_DIR = ROOT / "criativos/raw"
OUT_DIR = ROOT / "criativos/entregas/estaticos"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def img_uri(path: Path) -> str:
    ext = path.suffix.lower().lstrip(".")
    mime = "image/jpeg" if ext in ("jpg", "jpeg") else f"image/{ext}"
    b64 = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{b64}"


def logo_svg(theme: str = "light", size: int = 34) -> str:
    """Official Atelier by Malta octagonal baroque monogram (matches AtelierLogo.tsx)."""
    if theme == "dark":
        return f"""
        <svg width="{size}" height="{size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="g_dark" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#F5E1A8"/>
              <stop offset="50%" stop-color="#CFA759"/>
              <stop offset="100%" stop-color="#8E6A2A"/>
            </linearGradient>
          </defs>
          <path d="M17 7.5H47L56.5 17V47L47 56.5H17L7.5 47V17L17 7.5Z" stroke="url(#g_dark)" stroke-width="2.0"/>
          <path d="M19.5 12H44.5L52 19.5V44.5L44.5 52H19.5L12 44.5V19.5L19.5 12Z" stroke="#EFEAE0" stroke-opacity="0.22" stroke-width="1.1"/>
          <path d="M32 14.8L33.8 17.2L32 19.6L30.2 17.2L32 14.8Z" fill="url(#g_dark)"/>
          <circle cx="32" cy="48.5" r="1.5" fill="url(#g_dark)"/>
          <path d="M18 43V23L32 37L46 23V43" stroke="#EFEAE0" stroke-width="2.5" stroke-linecap="square" stroke-linejoin="miter"/>
          <path d="M24.2 43L32 24.4L39.8 43" stroke="url(#g_dark)" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M27.2 36.8H36.8" stroke="url(#g_dark)" stroke-width="1.6" stroke-linecap="round"/>
        </svg>"""
    else:
        return f"""
        <svg width="{size}" height="{size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="g_light" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#A67E38"/>
              <stop offset="50%" stop-color="#7A5922"/>
              <stop offset="100%" stop-color="#4F3812"/>
            </linearGradient>
          </defs>
          <path d="M17 7.5H47L56.5 17V47L47 56.5H17L7.5 47V17L17 7.5Z" stroke="url(#g_light)" stroke-width="2.0"/>
          <path d="M19.5 12H44.5L52 19.5V44.5L44.5 52H19.5L12 44.5V19.5L19.5 12Z" stroke="#1A1714" stroke-opacity="0.20" stroke-width="1.1"/>
          <path d="M32 14.8L33.8 17.2L32 19.6L30.2 17.2L32 14.8Z" fill="url(#g_light)"/>
          <circle cx="32" cy="48.5" r="1.5" fill="url(#g_light)"/>
          <path d="M18 43V23L32 37L46 23V43" stroke="#1A1714" stroke-width="2.5" stroke-linecap="square" stroke-linejoin="miter"/>
          <path d="M24.2 43L32 24.4L39.8 43" stroke="url(#g_light)" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M27.2 36.8H36.8" stroke="url(#g_light)" stroke-width="1.6" stroke-linecap="round"/>
        </svg>"""


BASE_CSS = """
@import url('https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400..500;1,6..72,400..500&display=swap');

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  text-shadow: none !important;
}

html, body {
  width: 1440px;
  height: 1800px;
  overflow: hidden;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  font-feature-settings: "liga" 1, "kern" 1;
}

.serif {
  font-family: 'Newsreader', Georgia, serif;
  font-optical-sizing: auto;
  font-variation-settings: "opsz" 72;
}

.serif-it {
  font-family: 'Newsreader', Georgia, serif;
  font-style: italic;
  font-optical-sizing: auto;
  font-variation-settings: "opsz" 72;
}

.sans {
  font-family: 'Instrument Sans', -apple-system, sans-serif;
  font-variant-numeric: tabular-nums lining-nums;
}

.brand-lockup {
  display: inline-flex;
  align-items: center;
  gap: 14px;
}

.brand-wordmark {
  font-family: 'Newsreader', Georgia, serif;
  font-size: 27px;
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1;
}

.brand-wordmark em {
  font-style: italic;
  margin-left: 5px;
}

.dotted-leader {
  flex: 1;
  border-bottom: 1.5px dotted currentColor;
  opacity: 0.34;
  margin: 0 18px;
  transform: translateY(-4px);
}

.cta-link {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  font-family: 'Instrument Sans', sans-serif;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.19em;
  text-transform: uppercase;
  line-height: 1;
}

.cta-arrow {
  display: inline-block;
  width: 40px;
  height: 1px;
  background: currentColor;
  position: relative;
}
.cta-arrow::after {
  content: '';
  position: absolute;
  right: 0;
  top: -4.5px;
  width: 9px;
  height: 9px;
  border-top: 1.5px solid currentColor;
  border-right: 1.5px solid currentColor;
  transform: rotate(45deg);
}
"""


def build_s01() -> str:
    """S01 — Folio Renascentista (Split-Horizon 62% Photo / 38% Sunlit Travertine #ded8cc)"""
    photo = img_uri(RAW_DIR / "s01_phone_to_painting_scene.png")
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {BASE_CSS}
    body {{
      background: #ded8cc;
      color: #1a1714;
      display: flex;
      flex-direction: column;
    }}
    .photo-stage {{
      width: 1440px;
      height: 1096px;
      position: relative;
      overflow: hidden;
    }}
    .photo-stage img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 46%;
      display: block;
    }}
    .horizon-rule {{
      width: 1440px;
      height: 1px;
      background: #8c6a32;
      opacity: 0.65;
    }}
    .folio {{
      flex: 1;
      background: #ded8cc;
      padding: 46px 76px 56px 76px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }}
    .eyebrow-row {{
      display: flex;
      align-items: center;
      font-size: 16.5px;
      font-weight: 500;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #4c453b;
    }}
    .headline {{
      font-size: 98px;
      font-weight: 400;
      line-height: 0.94;
      letter-spacing: -0.036em;
      color: #1a1714;
      margin-top: 10px;
    }}
    .subcopy {{
      font-size: 25px;
      font-weight: 400;
      line-height: 1.48;
      color: #4c453b;
      letter-spacing: 0.004em;
      margin-top: 16px;
    }}
    .footer-block {{
      padding-top: 26px;
      border-top: 1px solid rgba(140, 106, 50, 0.45);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }}
    </style></head><body>
      <div class="photo-stage">
        <img src="{photo}" alt="" />
      </div>
      <div class="horizon-rule"></div>
      <div class="folio">
        <div class="eyebrow-row sans">
          <span>I &nbsp;·&nbsp; EDIÇÃO RENASCENÇA</span>
          <span class="dotted-leader"></span>
          <span>1 FOTO DO CELULAR → 1 OBRA EMOLDURADA</span>
        </div>
        <div>
          <h1 class="headline serif">
            Há dias que não cabem<br/>
            <span class="serif-it">na tela do celular.</span>
          </h1>
          <p class="subcopy sans">
            Envie sua foto favorita. Veja a prévia grátis em 60 segundos — e só pague se se emocionar.
          </p>
        </div>
        <div class="footer-block">
          <div class="brand-lockup">
            {logo_svg("light", 36)}
            <span class="brand-wordmark">Atelier<em>by Malta</em></span>
          </div>
          <div class="cta-link" style="color:#1a1714;">
            <span>CRIAR MINHA PRÉVIA GRÁTIS</span>
            <span class="cta-arrow"></span>
          </div>
        </div>
      </div>
    </body></html>"""


def build_s02() -> str:
    """S02 — O Muro Chiaroscuro (Full-Bleed Dark Obsidian Wall Negative Space, Zero Box/Shadow)"""
    photo = img_uri(RAW_DIR / "s02_muro_chiaroscuro.png")
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {BASE_CSS}
    body {{
      background: #12110e;
      color: #efeae0;
      position: relative;
    }}
    .bg-photo {{
      position: absolute;
      inset: 0;
      width: 1440px;
      height: 1800px;
      object-fit: cover;
      object-position: center 44%;
    }}
    .vitruvian-arc {{
      position: absolute;
      inset: 0;
      pointer-events: none;
    }}
    .top-stage {{
      position: absolute;
      top: 66px;
      left: 76px;
      right: 76px;
    }}
    .eyebrow-row {{
      display: flex;
      align-items: center;
      font-size: 16px;
      font-weight: 500;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #b8afa0;
      margin-bottom: 34px;
    }}
    .eyebrow-roman {{
      color: #c8ae78;
      margin-right: 12px;
    }}
    .headline {{
      font-size: 108px;
      font-weight: 400;
      line-height: 0.92;
      letter-spacing: -0.036em;
      color: #efeae0;
    }}
    .subcopy {{
      margin-top: 24px;
      font-size: 24px;
      font-weight: 400;
      line-height: 1.48;
      color: #b8afa0;
      max-width: 820px;
    }}
    .bottom-stage {{
      position: absolute;
      left: 76px;
      right: 76px;
      bottom: 54px;
      padding-top: 22px;
      border-top: 1px solid rgba(200, 174, 120, 0.34);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }}
    </style></head><body>
      <img class="bg-photo" src="{photo}" alt="" />
      <!-- Subtle 1px Renaissance architectural hairline accent in calm upper void -->
      <svg class="vitruvian-arc" viewBox="0 0 1440 1800" fill="none">
        <line x1="76" y1="112" x2="1364" y2="112" stroke="#c8ae78" stroke-opacity="0.32" stroke-width="1"/>
        <circle cx="1220" cy="310" r="176" stroke="#c8ae78" stroke-opacity="0.16" stroke-width="1"/>
        <line x1="1044" y1="310" x2="1396" y2="310" stroke="#c8ae78" stroke-opacity="0.13" stroke-width="1"/>
        <line x1="1220" y1="134" x2="1220" y2="486" stroke="#c8ae78" stroke-opacity="0.13" stroke-width="1"/>
      </svg>
      <div class="top-stage">
        <div class="eyebrow-row sans">
          <span class="eyebrow-roman">II</span>
          <span>ACERVO PRIVADO</span>
          <span class="dotted-leader" style="color:#c8ae78;"></span>
          <span>MOLDURA ARABESCO 4 CM</span>
        </div>
        <h1 class="headline serif">
          Guarde um dia especial<br/>
          <span class="serif-it">para sempre.</span>
        </h1>
        <p class="subcopy sans">
          Sua foto transformada em pintura no estilo dos grandes mestres.<br/>
          Prévia gratuita em 60 segundos · Sem cadastro.
        </p>
      </div>
      <div class="bottom-stage">
        <div class="brand-lockup" style="color:#efeae0;">
          {logo_svg("dark", 36)}
          <span class="brand-wordmark">Atelier<em>by Malta</em></span>
        </div>
        <div class="cta-link" style="color:#c8ae78;">
          <span>REVELAR MINHA OBRA</span>
          <span class="cta-arrow"></span>
        </div>
      </div>
    </body></html>"""


def build_s03() -> str:
    """S03 — A Placa do Louvre (Archival Museum Passe-Partout in Ivory #f4f2eb)"""
    photo = img_uri(RAW_DIR / "s03_sala_brasileira_escala.png")
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {BASE_CSS}
    body {{
      background: #f4f2eb;
      color: #1a1714;
      padding: 58px 76px 56px 76px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }}
    .top-bar {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 22px;
      border-bottom: 1px solid rgba(140, 106, 50, 0.45);
    }}
    .top-meta {{
      font-size: 16px;
      font-weight: 500;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #4c453b;
    }}
    .plate-wrap {{
      margin: 34px 48px 0 48px;
      display: flex;
      flex-direction: column;
    }}
    .plate-frame {{
      width: 1192px;
      height: 1036px;
      overflow: hidden;
    }}
    .plate-frame img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 42%;
      display: block;
    }}
    .plate-caption {{
      display: flex;
      align-items: center;
      margin-top: 20px;
      font-size: 15px;
      font-weight: 500;
      letter-spacing: 0.20em;
      text-transform: uppercase;
      color: #6e6659;
    }}
    .copy-block {{
      margin: 26px 48px 0 48px;
    }}
    .headline {{
      font-size: 86px;
      font-weight: 400;
      line-height: 0.96;
      letter-spacing: -0.035em;
      color: #1a1714;
    }}
    .subline {{
      margin-top: 16px;
      font-size: 23px;
      font-weight: 400;
      color: #4c453b;
      line-height: 1.45;
    }}
    .footer-bar {{
      margin-top: 28px;
      padding-top: 24px;
      border-top: 1px solid rgba(26, 23, 20, 0.16);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }}
    .footer-proof {{
      font-size: 16px;
      font-weight: 500;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #4c453b;
    }}
    </style></head><body>
      <div class="top-bar">
        <div class="brand-lockup">
          {logo_svg("light", 32)}
          <span class="brand-wordmark" style="font-size:25px;">Atelier<em>by Malta</em></span>
        </div>
        <span class="top-meta sans">EDIÇÃO DE GALERIA &nbsp;·&nbsp; PRANCHA III</span>
      </div>

      <div class="plate-wrap">
        <div class="plate-frame">
          <img src="{photo}" alt="" />
        </div>
        <div class="plate-caption sans">
          <span>PRANCHA III &nbsp;·&nbsp; SALA DE ESTAR</span>
          <span class="dotted-leader"></span>
          <span>PAPEL ALGODÃO 310G &nbsp;·&nbsp; 46 × 64 CM</span>
        </div>
      </div>

      <div class="copy-block">
        <h1 class="headline serif">
          Uma casa só vira lar<br/>
          <span class="serif-it">quando guarda a sua história.</span>
        </h1>
        <p class="subline sans">
          Envie uma foto da família ou do casal e visualize sua obra na parede em 60 segundos.
        </p>
      </div>

      <div class="footer-bar">
        <span class="footer-proof sans">PRÉVIA GRÁTIS EM 60S &nbsp;·&nbsp; FRETE GRÁTIS BRASIL</span>
        <div class="cta-link" style="color:#1a1714;">
          <span>CRIAR MEU QUADRO</span>
          <span class="cta-arrow"></span>
        </div>
      </div>
    </body></html>"""


def build_s04() -> str:
    """S04 — Diptico de Atelie (Bottega x Swiss Vertical Split 44% Travertine / 56% 2-Photo Stack)"""
    top_photo = img_uri(RAW_DIR / "s04_top_atelier_vangogh.png")
    bot_photo = img_uri(RAW_DIR / "s04_bottom_macro_impasto.png")
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {BASE_CSS}
    body {{
      background: #ded8cc;
      color: #1a1714;
      display: flex;
      flex-direction: row;
    }}
    .left-col {{
      width: 636px;
      height: 1800px;
      background: #ded8cc;
      padding: 64px 54px 60px 64px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border-right: 1px solid rgba(140, 106, 50, 0.38);
    }}
    .right-col {{
      width: 804px;
      height: 1800px;
      display: flex;
      flex-direction: column;
      background: #f4f2eb;
    }}
    .photo-top {{
      width: 804px;
      height: 1112px;
      overflow: hidden;
    }}
    .photo-seam {{
      width: 804px;
      height: 3px;
      background: #f4f2eb;
    }}
    .photo-bot {{
      width: 804px;
      height: 685px;
      overflow: hidden;
    }}
    .photo-top img, .photo-bot img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }}
    .eyebrow {{
      font-size: 16px;
      font-weight: 500;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #4c453b;
      padding-bottom: 22px;
      border-bottom: 1px solid rgba(140, 106, 50, 0.45);
    }}
    .headline {{
      font-size: 84px;
      font-weight: 400;
      line-height: 0.94;
      letter-spacing: -0.036em;
      color: #1a1714;
      margin-top: 32px;
    }}
    .intro-body {{
      margin-top: 28px;
      font-size: 23px;
      line-height: 1.54;
      color: #4c453b;
    }}
    .steps {{
      margin-top: 44px;
      border-top: 1px solid rgba(26, 23, 20, 0.16);
    }}
    .step-row {{
      padding: 26px 0;
      border-bottom: 1px solid rgba(26, 23, 20, 0.16);
      display: flex;
      align-items: baseline;
      gap: 22px;
    }}
    .step-num {{
      font-family: 'Newsreader', Georgia, serif;
      font-style: italic;
      font-size: 30px;
      color: #8c6a32;
      min-width: 44px;
    }}
    .step-title {{
      font-family: 'Newsreader', Georgia, serif;
      font-size: 32px;
      line-height: 1.12;
      letter-spacing: -0.02em;
      color: #1a1714;
    }}
    .step-sub {{
      font-family: 'Instrument Sans', sans-serif;
      font-size: 18px;
      color: #5c5448;
      margin-top: 5px;
      line-height: 1.38;
    }}
    .provenance {{
      font-size: 15px;
      font-weight: 500;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: #5c5448;
      line-height: 1.7;
      margin-bottom: 28px;
    }}
    .left-footer {{
      padding-top: 24px;
      border-top: 1px solid rgba(140, 106, 50, 0.45);
      display: flex;
      flex-direction: column;
      gap: 24px;
    }}
    </style></head><body>
      <div class="left-col">
        <div>
          <div class="eyebrow sans">IV &nbsp;·&nbsp; SAVOIR-FAIRE DE ATELIÊ</div>
          <h1 class="headline serif">
            Da foto do<br/>
            celular à<br/>
            <span class="serif-it">parede da sala.</span>
          </h1>
          <p class="intro-body sans">
            Textura real de pintura a óleo em papel algodão 310g e moldura Arabesco Dourada de 4 cm.
          </p>

          <div class="steps">
            <div class="step-row">
              <div class="step-num">I.</div>
              <div>
                <div class="step-title">Envie qualquer foto</div>
                <div class="step-sub">Casal, família, viagem ou pet.</div>
              </div>
            </div>
            <div class="step-row">
              <div class="step-num">II.</div>
              <div>
                <div class="step-title">Prévia grátis em 60s</div>
                <div class="step-sub">Sem cadastro e sem cartão.</div>
              </div>
            </div>
            <div class="step-row">
              <div class="step-num">III.</div>
              <div>
                <div class="step-title">Só pague se amar</div>
                <div class="step-sub">Arquivo 4K + frete grátis Brasil.</div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div class="provenance sans">
            IMPRESSÃO FINE ART MUSEOLÓGICA<br/>
            MOLDURA ARABESCO 4 CM &nbsp;·&nbsp; A PARTIR DE R$ 147
          </div>
          <div class="left-footer">
            <div class="cta-link" style="color:#1a1714;">
              <span>VER MINHA PRÉVIA GRÁTIS</span>
              <span class="cta-arrow"></span>
            </div>
            <div class="brand-lockup">
              {logo_svg("light", 32)}
              <span class="brand-wordmark" style="font-size:24px;">Atelier<em>by Malta</em></span>
            </div>
          </div>
        </div>
      </div>

      <div class="right-col">
        <div class="photo-top">
          <img src="{top_photo}" alt="" style="object-position:center 48%;" />
        </div>
        <div class="photo-seam"></div>
        <div class="photo-bot">
          <img src="{bot_photo}" alt="" style="object-position:center center;" />
        </div>
      </div>
    </body></html>"""


def build_s05() -> str:
    """S05 — O Indice do Colecionador (Swiss Monograph Cover on Rijksmuseum Smoked Stone #181612)"""
    photo = img_uri(RAW_DIR / "s05_rembrandt_pai_retrato.png")
    masters = [
        ("I", "Vincent van Gogh", "Impasto"),
        ("II", "Rembrandt van Rijn", "Chiaroscuro"),
        ("III", "Leonardo da Vinci", "Sfumato"),
        ("IV", "Gustav Klimt", "Folha de Ouro"),
        ("V", "Claude Monet", "Impressionismo"),
        ("VI", "Johannes Vermeer", "Luz de Janela"),
        ("VII", "Caravaggio", "Tenebrismo"),
        ("VIII", "Auguste Renoir", "Luminoso"),
    ]
    rows_html = ""
    for num, name, tech in masters:
        rows_html += f"""
        <div class="idx-row">
          <span class="idx-num serif-it">{num}</span>
          <span class="idx-name serif">{name}</span>
          <span class="dotted-leader" style="color:#c8ae78; opacity:0.28; margin:0 12px;"></span>
          <span class="idx-tech sans">{tech}</span>
        </div>"""

    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {BASE_CSS}
    body {{
      background: #181612;
      color: #efeae0;
      padding: 60px 76px 56px 76px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }}
    .top-bar {{
      display: flex;
      align-items: center;
      font-size: 16px;
      font-weight: 500;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #b8afa0;
      padding-bottom: 22px;
      border-bottom: 1px solid rgba(200, 174, 120, 0.42);
    }}
    .hero-head {{
      padding: 28px 0 32px 0;
      border-bottom: 1px solid rgba(200, 174, 120, 0.42);
    }}
    .headline {{
      font-size: 112px;
      font-weight: 400;
      line-height: 0.90;
      letter-spacing: -0.038em;
      color: #efeae0;
    }}
    .mid-grid {{
      display: flex;
      gap: 54px;
      align-items: stretch;
      margin: 42px 0 38px 0;
      flex: 1;
    }}
    .art-plate {{
      width: 640px;
      overflow: hidden;
      flex-shrink: 0;
    }}
    .art-plate img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center center;
      display: block;
    }}
    .index-col {{
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 4px 0;
    }}
    .index-kicker {{
      font-size: 15px;
      font-weight: 500;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #c8ae78;
      margin-bottom: 20px;
    }}
    .idx-row {{
      display: flex;
      align-items: baseline;
      padding: 15px 0;
      border-bottom: 1px solid rgba(239, 234, 224, 0.09);
    }}
    .idx-num {{
      font-size: 24px;
      color: #c8ae78;
      width: 54px;
      flex-shrink: 0;
    }}
    .idx-name {{
      font-size: 29px;
      color: #efeae0;
      letter-spacing: -0.015em;
      white-space: nowrap;
    }}
    .idx-tech {{
      font-size: 13px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #9e9688;
      white-space: nowrap;
    }}
    .quote-note {{
      margin-top: 28px;
      font-size: 31px;
      line-height: 1.24;
      letter-spacing: -0.02em;
      color: #ded8cc;
    }}
    .footer-bar {{
      padding-top: 26px;
      border-top: 1px solid rgba(200, 174, 120, 0.42);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }}
    .footer-sub {{
      font-size: 15.5px;
      font-weight: 500;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #b8afa0;
      margin-top: 8px;
    }}
    </style></head><body>
      <div class="top-bar sans">
        <span>V &nbsp;·&nbsp; ATELIER BY MALTA</span>
        <span class="dotted-leader" style="color:#c8ae78;"></span>
        <span>O PRESENTE QUE ATRAVESSA GERAÇÕES</span>
      </div>

      <div class="hero-head">
        <h1 class="headline serif">
          Oito mestres,<br/>
          <span class="serif-it">uma única memória.</span>
        </h1>
      </div>

      <div class="mid-grid">
        <div class="art-plate">
          <img src="{photo}" alt="" />
        </div>
        <div class="index-col">
          <div>
            <div class="index-kicker sans">ACERVO DISPONÍVEL PARA SUA FOTO</div>
            {rows_html}
          </div>
          <p class="quote-note serif-it">
            “O único presente que ninguém consegue comprar pronto.”
          </p>
        </div>
      </div>

      <div class="footer-bar">
        <div>
          <div class="brand-lockup" style="color:#efeae0;">
            {logo_svg("dark", 34)}
            <span class="brand-wordmark">Atelier<em>by Malta</em></span>
          </div>
          <div class="footer-sub sans">PRÉVIA GRÁTIS EM 60S &nbsp;·&nbsp; SEM CADASTRO &nbsp;·&nbsp; SÓ PAGUE SE AMAR</div>
        </div>
        <div class="cta-link" style="color:#c8ae78;">
          <span>ETERNIZAR UMA FOTO</span>
          <span class="cta-arrow"></span>
        </div>
      </div>
    </body></html>"""


BUILDERS = [
    ("S01_Dia_Especial_Transformacao.png", build_s01),
    ("S02_Muro_Chiaroscuro_Casamento.png", build_s02),
    ("S03_Sala_Escala_PassePartout.png", build_s03),
    ("S04_Diptico_SavoirFaire_Impasto.png", build_s04),
    ("S05_Indice_Oito_Mestres_Presente.png", build_s05),
]


def main():
    print("=== Rendering 5 Museum-Grade 4:5 Static Creatives (1440x1800) ===", flush=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1440, "height": 1800}, device_scale_factor=1)
        for filename, builder in BUILDERS:
            html = builder()
            page.set_content(html, wait_until="networkidle")
            page.evaluate("() => document.fonts.ready")
            page.wait_for_timeout(350)
            # Confirm fonts loaded
            loaded = page.evaluate("""() => Array.from(document.fonts)
                .filter(f => f.status === 'loaded')
                .map(f => f.family)""")
            out_path = OUT_DIR / filename
            page.screenshot(path=str(out_path), type="png")
            print(f"  [PASS] {out_path.name} ({out_path.stat().st_size // 1024} KB) | fonts={sorted(set(loaded))}", flush=True)
        browser.close()


if __name__ == "__main__":
    main()
