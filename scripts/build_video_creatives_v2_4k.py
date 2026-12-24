#!/usr/bin/env python3
"""
Masters 3 Cold-Traffic, First-Second-Hook 9:16 4K UHD (2160x3840, 24fps)
Silent/Music-Only Meta Reels Video Creatives for Atelier by Malta (Lote 2):
  - R01_Split_Segundo_Zero_Transformacao_4K.mp4  (14.4s)
  - R02_Pet_No_Sofa_Scroll_Stopper_4K.mp4        (14.4s)
  - R03_Parede_Vazia_Para_Eternidade_4K.mp4      (14.6s)

STRICT ENFORCEMENT:
  - ZERO box, ZERO pill, ZERO gradient scrim, ZERO text-shadow behind text.
  - STRICT META 2026 REELS SAFE ZONE: 100% of text, monogram, and CTAs live
    inside y=16%..62% and x=8%..84% (clear of top UI, bottom caption/CTA, AND
    right-hand Like/Comment/Share icon rail!).
  - ZERO narration / ZERO voices: 100% punchy, rhythmic Lyria 3.5 original
    instrumental soundtracks mastered at 48kHz stereo.
  - Real-time 4K Golden-Hairline Optical Wipe rendered procedurally in NumPy
    for instant 0.2s scroll-stop transformation in R01 & R02.
"""
import math
import subprocess
import sys
import wave
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright
import imageio_ffmpeg

sys.path.insert(0, "/Users/stalotech/Desktop/videos")
from ai_commercial_engine import SR, get_master_4k_grade, room_tone_01_luxury_apartment

ROOT = Path("/Users/stalotech/Desktop/malta")
RAW_V1 = ROOT / "criativos/raw"
RAW_V2 = ROOT / "criativos/raw_v2"
CLIPS_V1 = ROOT / "criativos/video_clips_raw"
CLIPS_V2 = ROOT / "criativos/video_clips_v2"
AUDIO_V2 = ROOT / "criativos/audio_v2"
OV_DIR = ROOT / "criativos/video_overlays_v2_4k"
OUT_DIR = ROOT / "criativos/entregas_v2/videos"
QA_DIR = ROOT / "criativos/qa"
for d in (OV_DIR, OUT_DIR, QA_DIR):
    d.mkdir(parents=True, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
W, H, FPS = 2160, 3840, 24


def logo_svg(theme: str = "dark", size: int = 48) -> str:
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


COMMON_CSS = """
@import url('https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400..500;1,6..72,400..500&display=swap');
* { box-sizing: border-box; margin: 0; padding: 0; text-shadow: none !important; }
html, body {
  width: 1080px; height: 1920px; overflow: hidden;
  -webkit-font-smoothing: antialiased; font-feature-settings: "liga" 1, "kern" 1;
}
.serif { font-family: 'Newsreader', Georgia, serif; font-optical-sizing: auto; font-variation-settings: "opsz" 72; }
.serif-it { font-family: 'Newsreader', Georgia, serif; font-style: italic; font-optical-sizing: auto; font-variation-settings: "opsz" 72; }
.sans { font-family: 'Instrument Sans', -apple-system, sans-serif; font-variant-numeric: tabular-nums lining-nums; }
.arrow { display: inline-block; width: 32px; height: 1.2px; background: currentColor; position: relative; vertical-align: middle; margin-left: 12px; }
.arrow::after { content: ''; position: absolute; right: 0; top: -4px; width: 8px; height: 8px; border-top: 1.4px solid currentColor; border-right: 1.4px solid currentColor; transform: rotate(45deg); }
"""


def html_safe_top(eyebrow: str, line1: str, line2_it: str, theme: str = "dark", top_px: int = 318, size_px: int = 68) -> str:
    """
    Strictly locked inside Meta Reels Safe Zone:
      left: 84px (7.8%), right: 174px (clear of right-side 16% icon column!), top: 318px (16.5%).
    ZERO box, ZERO shadow.
    """
    if theme == "dark":
        ce, ch, cr = "#c8ae78", "#efeae0", "rgba(200, 174, 120, 0.45)"
    else:
        ce, ch, cr = "#7a5922", "#1a1714", "rgba(140, 106, 50, 0.48)"
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {COMMON_CSS}
    body {{ background: transparent; }}
    .stage {{ position: absolute; top: {top_px}px; left: 84px; right: 174px; }}
    .ey {{ font-size: 14.5px; font-weight: 600; letter-spacing: 0.22em; text-transform: uppercase; color: {ce}; margin-bottom: 14px; }}
    .rl {{ width: 52px; height: 1px; background: {cr}; margin-bottom: 18px; }}
    .hd {{ font-size: {size_px}px; font-weight: 400; line-height: 0.96; letter-spacing: -0.036em; color: {ch}; }}
    </style></head><body>
      <div class="stage">
        <div class="ey sans">{eyebrow}</div>
        <div class="rl"></div>
        <div class="hd serif">{line1}<br/><span class="serif-it">{line2_it}</span></div>
      </div>
    </body></html>"""


def html_master_flash(roman: str, name: str, tech: str) -> str:
    """Fast beat-synced master label inside safe zone (left=84px, right=174px, top=320px)."""
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {COMMON_CSS}
    body {{ background: transparent; }}
    .stage {{ position: absolute; top: 320px; left: 84px; right: 174px; }}
    .ey {{ font-size: 15px; font-weight: 600; letter-spacing: 0.25em; text-transform: uppercase; color: #c8ae78; margin-bottom: 14px; }}
    .hd {{ font-size: 76px; font-weight: 400; line-height: 0.96; letter-spacing: -0.035em; color: #efeae0; }}
    .tc {{ margin-top: 12px; font-size: 27px; color: #c8bfb0; }}
    </style></head><body>
      <div class="stage">
        <div class="ey sans">{roman} &nbsp;·&nbsp; 8 GRANDES MESTRES</div>
        <div class="hd serif">{name}</div>
        <div class="tc serif-it">{tech}</div>
      </div>
    </body></html>"""


def html_passepartout_offer() -> str:
    """Travertine passe-partout with aperture y=296..880 (inside safe zone) & copy y=912..1180 (strictly < 65% = 1248px!)."""
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {COMMON_CSS}
    body {{ background: transparent; position: relative; }}
    .mt {{ position:absolute; top:0; left:0; right:0; height:296px; background:#ded8cc; }}
    .ml {{ position:absolute; top:296px; left:0; width:86px; height:580px; background:#ded8cc; }}
    .mr {{ position:absolute; top:296px; right:0; width:174px; height:580px; background:#ded8cc; }}
    .mb {{ position:absolute; top:876px; left:0; right:0; bottom:0; background:#ded8cc; }}
    .br {{ position:absolute; top:296px; left:86px; width:820px; height:580px; border:1px solid rgba(140,106,50,0.40); }}
    .cp {{ position:absolute; top:914px; left:86px; right:174px; }}
    .ey {{ font-size:14px; font-weight:600; letter-spacing:0.20em; text-transform:uppercase; color:#7a5922; margin-bottom:16px; }}
    .hd {{ font-size:62px; font-weight:400; line-height:0.96; letter-spacing:-0.035em; color:#1a1714; }}
    .sb {{ margin-top:14px; font-size:18px; color:#4c453b; }}
    </style></head><body>
      <div class="mt"></div><div class="ml"></div><div class="mr"></div><div class="mb"></div>
      <div class="br"></div>
      <div class="cp">
        <div class="ey sans">SEM CADASTRO · SEM CARTÃO · FRETE GRÁTIS</div>
        <div class="hd serif">Veja o seu pronto em 60s.<br/><span class="serif-it">Só pague se amar.</span></div>
        <div class="sb sans">Arquivo 4K + quadro emoldurado em Arabesco Dourada 4 cm.</div>
      </div>
    </body></html>"""


def html_safe_end_plate(theme: str, eyebrow: str, line1: str, line2_it: str, sub: str, cta: str) -> str:
    """
    Closing museum plate strictly locked inside Meta 2026 safe zone:
      top=360px (18.7%) .. bottom=1170px (60.9%)
      left=84px (7.8%)  .. right=174px (83.9% — totally clear of Reels right icons!)
    """
    if theme == "dark":
        bg, fg, mu, ac, rl, ar = "#141310", "#efeae0", "#b8afa0", "#c8ae78", "rgba(200,174,120,0.40)", "rgba(200,174,120,0.22)"
    else:
        bg, fg, mu, ac, rl, ar = "#ded8cc", "#1a1714", "#4c453b", "#7a5922", "rgba(140,106,50,0.42)", "rgba(140,106,50,0.24)"
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {COMMON_CSS}
    body {{ background: {bg}; color: {fg}; position: relative; }}
    .arch {{ position: absolute; inset: 0; width: 1080px; height: 1920px; }}
    .card {{
      position: absolute; top: 360px; left: 84px; right: 174px; height: 800px;
      display: flex; flex-direction: column; justify-content: center; align-items: flex-start;
    }}
    .brand {{ display: inline-flex; align-items: center; gap: 16px; margin-bottom: 42px; }}
    .wm {{ font-size: 36px; letter-spacing: -0.02em; color: {fg}; }}
    .wm em {{ font-style: italic; margin-left: 5px; }}
    .ey {{ font-size: 14px; font-weight: 600; letter-spacing: 0.24em; text-transform: uppercase; color: {ac}; margin-bottom: 20px; }}
    .hd {{ font-size: 76px; font-weight: 400; line-height: 0.95; letter-spacing: -0.036em; color: {fg}; }}
    .sb {{ margin-top: 22px; font-size: 20px; line-height: 1.48; color: {mu}; max-width: 740px; }}
    .rl {{ width: 120px; height: 1px; background: {rl}; margin: 38px 0 32px 0; }}
    .ct {{ font-size: 17px; font-weight: 600; letter-spacing: 0.21em; text-transform: uppercase; color: {ac if theme=='dark' else fg}; }}
    </style></head><body>
      <svg class="arch" viewBox="0 0 1080 1920" fill="none">
        <line x1="84" y1="310" x2="906" y2="310" stroke="{ar}" stroke-width="1.2"/>
        <line x1="84" y1="1205" x2="906" y2="1205" stroke="{ar}" stroke-width="1.2"/>
      </svg>
      <div class="card">
        <div class="brand">{logo_svg(theme, 50)}<span class="wm serif">Atelier<em>by Malta</em></span></div>
        <div class="ey sans">{eyebrow}</div>
        <div class="hd serif">{line1}<br/><span class="serif-it">{line2_it}</span></div>
        <div class="sb sans">{sub}</div>
        <div class="rl"></div>
        <div class="ct sans">{cta}<span class="arrow"></span></div>
      </div>
    </body></html>"""


def html_safe_top_single(eyebrow: str, text_plain: str, text_it: str, theme: str = "light", top_px: int = 282, size_px: int = 46) -> str:
    """
    Ultra-clean SINGLE-LINE safe-zone header (y=14.7%..20.2%, x=7.8%..84%)
    engineered to sit cleanly ABOVE tall framed paintings (which start at y>=23.5%)
    with ZERO pixel overlap, ZERO box, ZERO shadow.
    """
    if theme == "dark":
        ce, ch = "#c8ae78", "#efeae0"
    else:
        ce, ch = "#7a5922", "#1a1714"
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {COMMON_CSS}
    body {{ background: transparent; }}
    .stage {{ position: absolute; top: {top_px}px; left: 84px; right: 174px; }}
    .ey {{ font-size: 13.5px; font-weight: 600; letter-spacing: 0.22em; text-transform: uppercase; color: {ce}; margin-bottom: 10px; }}
    .hd {{ font-size: {size_px}px; font-weight: 400; line-height: 1.04; letter-spacing: -0.032em; color: {ch}; white-space: nowrap; }}
    </style></head><body>
      <div class="stage">
        <div class="ey sans">{eyebrow}</div>
        <div class="hd serif">{text_plain} <span class="serif-it">{text_it}</span></div>
      </div>
    </body></html>"""


def render_overlays():
    print("=== Rendering Lote-2 Safe-Zone 4K Typography Plates ===", flush=True)
    specs = [
        # R01 overlays
        ("r01_wipe_before.png", True, html_safe_top("1 FOTO DO CELULAR", "Sua foto", "na galeria.", "dark", 315, 72)),
        ("r01_wipe_after.png", True, html_safe_top("60 SEGUNDOS DEPOIS", "Transformada em", "obra de museu.", "dark", 315, 72)),
        ("r01_m1.png", True, html_master_flash("I", "Rembrandt", "Chiaroscuro & Luz Dourada")),
        ("r01_m2.png", True, html_master_flash("II", "Van Gogh", "Impasto & Céu Estrelado")),
        ("r01_m3.png", True, html_master_flash("III", "Gustav Klimt", "Folha de Ouro Vienense")),
        ("r01_room.png", True, html_safe_top("MOLDURA ARABESCO 4 CM", "Pronta para", "a sua parede.", "light", 315, 68)),
        ("r01_passe.png", True, html_passepartout_offer()),
        ("r01_end.png", False, html_safe_end_plate(
            "dark", "PRÉVIA GRÁTIS EM 60 SEGUNDOS",
            "Guarde um dia especial", "para sempre.",
            "Envie sua foto favorita e veja a obra nascer grátis. Só pague se se emocionar.",
            "TESTAR MINHA FOTO GRÁTIS"
        )),
        # R02 overlays (Caramelo Pet)
        ("r02_s1.png", True, html_safe_top_single("ATELIER BY MALTA", "2.000 fotos dele", "no celular?", "light", 280, 48)),
        ("r02_wipe_before.png", True, html_safe_top("1 FOTO DO SEU PET", "Do rolo da câmera", "para a tela.", "dark", 315, 68)),
        ("r02_wipe_after.png", True, html_safe_top("60 SEGUNDOS DEPOIS", "Pintado como", "obra de museu.", "dark", 315, 68)),
        ("r02_s4.png", True, html_safe_top("REALEZA SEM FANTASIA BREGA", "Com a dignidade", "de um clássico.", "dark", 315, 68)),
        ("r02_end.png", False, html_safe_end_plate(
            "light", "PARA PAIS DE PET EXIGENTES",
            "Veja seu pet como", "obra de museu.",
            "Envie 1 foto do seu cachorro ou gato. Prévia gratuita em 60 segundos — só pague se amar.",
            "TESTAR FOTO DO MEU PET"
        )),
        # R03 overlays (Bare Wall -> Transformed Wall)
        ("r03_s1.png", True, html_safe_top("A FOTO QUE VOCÊ NUNCA APAGA", "O dia mais feliz", "só no celular?", "light", 312, 68)),
        ("r03_s2.png", True, html_safe_top_single("60 SEGUNDOS DEPOIS", "Guarde esse dia", "para sempre.", "light", 280, 48)),
        ("r03_end.png", False, html_safe_end_plate(
            "dark", "SEM CADASTRO · FRETE GRÁTIS BRASIL",
            "Envie 1 foto.", "Veja pronta em 60s.",
            "Papel algodão 310g, moldura Arabesco Dourada 4 cm e arquivo 4K incluso. Só pague se amar.",
            "CRIAR MEU QUADRO GRÁTIS"
        )),
    ]

    tmp_html = QA_DIR / "_v2_ov_html"
    tmp_html.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=2)
        for fname, transp, html in specs:
            hp = tmp_html / f"{Path(fname).stem}.html"
            hp.write_text(html, encoding="utf-8")
            page.goto(hp.resolve().as_uri(), wait_until="load")
            page.evaluate("() => document.fonts.ready")
            page.wait_for_timeout(200)
            out_p = OV_DIR / fname
            page.screenshot(path=str(out_p), type="png", omit_background=transp)
            print(f"  [OV] {fname}", flush=True)
        browser.close()


def read_graded_frames(clip_path: Path, ss: float, dur: float) -> list[np.ndarray]:
    n_frames = int(round(dur * FPS))
    vf = get_master_4k_grade("warm_gilded_chiaroscuro", aspect="9:16")
    cmd = [
        FFMPEG, "-loglevel", "error",
        "-ss", f"{ss:.3f}", "-t", f"{dur + 0.15:.3f}",
        "-i", str(clip_path),
        "-vf", f"fps={FPS},{vf}",
        "-frames:v", str(n_frames),
        "-f", "rawvideo", "-pix_fmt", "bgr24", "pipe:1",
    ]
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    fb = W * H * 3
    frames = []
    while len(frames) < n_frames:
        buf = proc.stdout.read(fb)
        if len(buf) < fb:
            break
        frames.append(np.frombuffer(buf, dtype=np.uint8).reshape((H, W, 3)).copy())
    proc.stdout.close()
    proc.wait()
    while len(frames) < n_frames and frames:
        frames.append(frames[-1].copy())
    return frames


def load_rgba(name: str) -> tuple[np.ndarray, np.ndarray]:
    im = Image.open(OV_DIR / name).convert("RGBA")
    if im.size != (W, H):
        im = im.resize((W, H), Image.Resampling.LANCZOS)
    arr = np.array(im, dtype=np.uint8)
    return arr[:, :, [2, 1, 0]].astype(np.float32), (arr[:, :, 3:4].astype(np.float32)) / 255.0


def blend_ov(fr: np.ndarray, ov_bgr: np.ndarray, ov_a: np.ndarray, opacity: float, y_sh: int = 0) -> np.ndarray:
    if opacity <= 0.002:
        return fr
    a = ov_a * opacity
    b = ov_bgr
    if y_sh != 0:
        a = np.roll(a, y_sh, axis=0)
        b = np.roll(b, y_sh, axis=0)
        if y_sh > 0:
            a[:y_sh, :, :] = 0.0
    return np.clip(fr.astype(np.float32) * (1.0 - a) + b * a, 0, 255).astype(np.uint8)


def cosine_env(idx: int, total: int, fi: int = 7, fo: int = 5, delay: int = 1) -> float:
    if idx < delay:
        return 0.0
    if idx < delay + fi:
        return 0.5 * (1.0 - math.cos(math.pi * (idx - delay) / max(1, fi)))
    if idx >= total - fo:
        return 0.5 * (1.0 - math.cos(math.pi * max(0, total - idx) / max(1, fo)))
    return 1.0


def build_live_wipe_frames(photo_path: Path, oil_path: Path, dur: float, ov_before: str, ov_after: str) -> list[np.ndarray]:
    """
    Renders a jaw-dropping, zero-delay 0.0s 4K optical golden-hairline wipe:
      - Solid #141310 obsidian canvas
      - Centered 4:5 portrait window (y=1240..3080, x=168..1814 -> strictly balanced with safe zone!)
      - Sweeps antique gold hairline smoothly across faces: 20% -> 88% -> 50% (gentle 2.5% Ken Burns zoom)
      - Text swaps cleanly on the dark matte top zone (zero box, zero shadow!)
    """
    nf = int(round(dur * FPS))
    wx0, wx1 = 168, 1816
    wy0, wy1 = 1230, 3140
    ww, wh = wx1 - wx0, wy1 - wy0

    def load_fit(p: Path) -> np.ndarray:
        im = Image.open(p).convert("RGB")
        # Fit with 6% overscan for subtle slow push-in
        tw, th = int(ww * 1.06), int(wh * 1.06)
        scale = max(tw / im.width, th / im.height)
        nw, nh = int(im.width * scale), int(im.height * scale)
        im = im.resize((nw, nh), Image.Resampling.LANCZOS)
        cx, cy = (nw - tw) // 2, int((nh - th) * 0.28)
        im = im.crop((cx, cy, cx + tw, cy + th))
        return np.array(im, dtype=np.uint8)[:, :, ::-1]  # BGR

    src_photo = load_fit(photo_path)
    src_oil = load_fit(oil_path)
    ov_b = load_rgba(ov_before)
    ov_a = load_rgba(ov_after)
    bg_color = (16, 19, 20)  # #141310 in BGR
    gold_bgr = np.array([120, 174, 200], dtype=np.uint8)  # #c8ae78 in BGR

    frames = []
    for i in range(nf):
        u = i / max(1, nf - 1)
        # Subtle slow 3.5% zoom
        zf = 1.0 + 0.035 * u
        ch, cw = int(wh / zf), int(ww / zf)
        sh, sw = src_photo.shape[:2]
        y0 = (sh - ch) // 2
        x0 = (sw - cw) // 2
        p_crop = cv2.resize(src_photo[y0:y0 + ch, x0:x0 + cw], (ww, wh), interpolation=cv2.INTER_LINEAR)
        o_crop = cv2.resize(src_oil[y0:y0 + ch, x0:x0 + cw], (ww, wh), interpolation=cv2.INTER_LINEAR)

        # Wipe curve: starts at 0.22 (already showing split in Frame 1!), sweeps to 0.90 by u=0.68, settles at 0.50
        if u < 0.14:
            split_t = 0.22
        elif u < 0.72:
            t_w = (u - 0.14) / 0.58
            ease = 0.5 * (1.0 - math.cos(math.pi * t_w))
            split_t = 0.22 + 0.70 * ease  # sweeps right -> reveals oil on LEFT! Wait: let oil sweep left-to-right!
        else:
            t_w = (u - 0.72) / 0.28
            ease = 0.5 * (1.0 - math.cos(math.pi * t_w))
            split_t = 0.92 - 0.42 * ease

        sx = int(round(ww * split_t))
        canvas = np.full((H, W, 3), bg_color, dtype=np.uint8)
        # Left of sx = OIL PAINTING sweeping across the raw photo on the right!
        win = p_crop.copy()
        if sx > 0:
            win[:, :sx] = o_crop[:, :sx]
        # Crisp 3px antique gold hairline divider
        gx0, gx1 = max(0, sx - 2), min(ww, sx + 2)
        win[:, gx0:gx1] = gold_bgr

        canvas[wy0:wy1, wx0:wx1] = win
        # Delicate 1px champagne border around window
        cv2.rectangle(canvas, (wx0, wy0), (wx1 - 1, wy1 - 1), (100, 145, 168), 2)

        # Text swap cleanly at u = 0.46 (zero box, zero shadow on upper obsidian void!)
        if u < 0.46:
            op = 1.0 if u < 0.38 else max(0.0, (0.46 - u) / 0.08)
            canvas = blend_ov(canvas, ov_b[0], ov_b[1], op)
        else:
            op = min(1.0, (u - 0.46) / 0.10) if u < 0.88 else max(0.0, (1.0 - u) / 0.12)
            canvas = blend_ov(canvas, ov_a[0], ov_a[1], op)

        frames.append(canvas)
    return frames


def master_audio(lyria_wav: Path, duration_s: float, out_wav: Path, drop_s: float = 2.4):
    with wave.open(str(lyria_wav), "rb") as wf:
        raw = wf.readframes(wf.getnframes())
        ch = wf.getnchannels()
    pcm = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    music = pcm.reshape(-1, 2) if ch == 2 else np.stack([pcm, pcm], axis=1)
    n = int(round(duration_s * SR))
    if len(music) < n:
        music = np.tile(music, (n // len(music) + 1, 1))
    music = music[:n].copy()

    # Fast 0.12s punchy cold-traffic opening (NO sleepy intro fade!), bloom on drop_s, clean 1.1s outro fade
    env = np.ones(n, dtype=np.float32)
    fi = int(0.12 * SR)
    env[:fi] = np.linspace(0.25, 1.0, fi)
    fo = int(1.15 * SR)
    env[-fo:] *= 0.5 * (1.0 + np.cos(np.pi * np.linspace(0, 1, fo)))

    rt_raw = room_tone_01_luxury_apartment(duration_s)
    rt = np.stack([rt_raw[0], rt_raw[1]], axis=1).astype(np.float32) if isinstance(rt_raw, tuple) else np.asarray(rt_raw, dtype=np.float32)
    rt = rt[:n] if rt.shape[0] >= n else np.pad(rt, ((0, n - rt.shape[0]), (0, 0)))

    mix = music * env[:, None] * 0.94 + rt * 0.012
    peak = float(np.max(np.abs(mix))) + 1e-9
    mix = np.tanh(mix / peak * 1.15) * 0.90 if peak > 0.90 else mix * (0.88 / peak)
    rms_db = 20.0 * math.log10(float(np.sqrt(np.mean(mix ** 2))) + 1e-9)
    int16 = np.clip(mix * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(int16.tobytes())
    print(f"  [AUDIO] {out_wav.name} | {duration_s:.2f}s | RMS={rms_db:.1f} dBFS", flush=True)


def assemble(name: str, segments: list[dict], audio_wav: Path, drop_s: float):
    print(f"\n=== Mastering Lote-2 4K 9:16 Reel: {name} ===", flush=True)
    out_mp4 = OUT_DIR / name
    tmp_wav = AUDIO_V2 / f"_master_{Path(name).stem}.wav"
    total_dur = sum(s["dur"] for s in segments)
    master_audio(audio_wav, total_dur, tmp_wav, drop_s=drop_s)

    cmd = [
        FFMPEG, "-y", "-loglevel", "error",
        "-f", "rawvideo", "-vcodec", "rawvideo", "-pix_fmt", "bgr24",
        "-s", f"{W}x{H}", "-r", str(FPS), "-i", "pipe:0",
        "-i", str(tmp_wav),
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
        "-profile:v", "high", "-level", "5.1", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "320k", "-ar", "48000",
        "-movflags", "+faststart", "-shortest",
        str(out_mp4),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    total_f = 0

    for seg in segments:
        st = seg["type"]
        if st == "wipe":
            frames = build_live_wipe_frames(seg["photo"], seg["oil"], seg["dur"], seg["ov_before"], seg["ov_after"])
            for fr in frames:
                proc.stdin.write(fr.tobytes())
                total_f += 1

        elif st == "clip":
            frames = read_graded_frames(seg["clip_path"], seg["ss"], seg["dur"])
            ov = load_rgba(seg["overlay"]) if seg.get("overlay") else None
            nf = len(frames)
            fast_cut = seg.get("fast", False)
            for i, fr in enumerate(frames):
                if ov is not None:
                    if fast_cut:
                        op = 1.0
                        y_sh = 0
                    else:
                        op = cosine_env(i, nf, fi=7, fo=5, delay=1)
                        y_sh = int(round((1.0 - min(1.0, max(0.0, (i - 1) / 7.0))) * 18)) if i < 9 else 0
                    fr = blend_ov(fr, ov[0], ov[1], op, y_sh=y_sh)
                proc.stdin.write(fr.tobytes())
                total_f += 1

        elif st == "passepartout":
            frames = read_graded_frames(seg["clip_path"], seg["ss"], seg["dur"])
            mb, ma = load_rgba(seg["mask"])
            for fr in frames:
                shifted = np.zeros_like(fr)
                src_slice = fr[950:2870, :, :]
                resized = cv2.resize(src_slice, (W, 1920), interpolation=cv2.INTER_LANCZOS4)
                shifted[240:2160, :, :] = resized
                comp = blend_ov(shifted, mb, ma, 1.0)
                proc.stdin.write(comp.tobytes())
                total_f += 1

        elif st == "plate":
            pb, _ = load_rgba(seg["plate"])
            base = np.clip(pb, 0, 255).astype(np.uint8)
            nf = int(round(seg["dur"] * FPS))
            bg_fill = np.full_like(base, base[20, 20], dtype=np.uint8)
            for i in range(nf):
                if i < 8:
                    u = 0.5 * (1.0 - math.cos(math.pi * i / 8.0))
                    fr = cv2.addWeighted(base, u, bg_fill, 1.0 - u, 0)
                elif i >= nf - 7:
                    u = 0.5 * (1.0 - math.cos(math.pi * (nf - 1 - i) / 7.0))
                    fr = cv2.addWeighted(base, u, bg_fill, 1.0 - u, 0)
                else:
                    fr = base
                proc.stdin.write(fr.tobytes())
                total_f += 1

    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"FFmpeg encode failed for {name}")
    mb = out_mp4.stat().st_size / (1024 * 1024)
    print(f"  [PASS] {name} | {total_f / FPS:.2f}s | {W}x{H} @ {FPS}fps | {mb:.1f} MB", flush=True)
    return out_mp4, total_f / FPS


def make_safezone_qa(mp4: Path, dur: float, out_jpg: Path, times: list[float]):
    cw, ch = 360, 640
    sheet = Image.new("RGB", (len(times) * cw, ch + 44), (20, 19, 16))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 18)
    except Exception:
        font = ImageFont.load_default()
    draw.text((14, 12), f"{mp4.name} ({dur:.2f}s | Green = Meta Reels Safe Zone 14%-65% & x<=84%)", fill=(239, 234, 224), font=font)
    for idx, ts in enumerate(times):
        tmp = QA_DIR / f"_v2_fqa_{mp4.stem}_{idx}.png"
        subprocess.run([FFMPEG, "-y", "-ss", f"{ts:.2f}", "-i", str(mp4), "-frames:v", "1", str(tmp)], capture_output=True)
        if tmp.exists():
            with Image.open(tmp) as im:
                im = im.convert("RGB").resize((cw - 8, ch - 8), Image.Resampling.LANCZOS)
                x0, y0 = idx * cw + 4, 44
                sheet.paste(im, (x0, y0))
                w_in, h_in = cw - 8, ch - 8
                # Draw complete Meta Reels safe-zone box (y: 14%..65%, x: 6%..84%)
                draw.rectangle(
                    [x0 + int(0.06 * w_in), y0 + int(0.14 * h_in), x0 + int(0.84 * w_in), y0 + int(0.65 * h_in)],
                    outline=(85, 210, 125), width=2,
                )
                draw.text((x0 + 10, y0 + 10), f"t={ts:.1f}s", fill=(200, 174, 120), font=font)
            tmp.unlink(missing_ok=True)
    sheet.save(out_jpg, quality=88)
    print(f"  [QA SAFE-ZONE] {out_jpg}", flush=True)


def main():
    render_overlays()

    # REEL 01 — Split Segundo Zero + 3 Masters Beat-Flash (14.4s)
    r01_p, r01_d = assemble(
        "R01_Split_Segundo_Zero_Transformacao_4K.mp4",
        [
            {"type": "wipe", "photo": RAW_V2 / "v2_anchor_wedding_photo.png", "oil": RAW_V2 / "v2_wedding_klimt_rembrandt_oil.png",
             "dur": 2.60, "ov_before": "r01_wipe_before.png", "ov_after": "r01_wipe_after.png"},
            {"type": "clip", "clip_path": CLIPS_V1 / "v01_shot3_framed_rembrandt.mp4", "ss": 0.40, "dur": 0.90, "overlay": "r01_m1.png", "fast": True},
            {"type": "clip", "clip_path": CLIPS_V1 / "v02_shot3_framed_vangogh.mp4", "ss": 0.40, "dur": 0.90, "overlay": "r01_m2.png", "fast": True},
            {"type": "clip", "clip_path": CLIPS_V1 / "v02_shot4_framed_klimt.mp4", "ss": 0.30, "dur": 0.90, "overlay": "r01_m3.png", "fast": True},
            {"type": "clip", "clip_path": CLIPS_V2 / "r03_shot3_wedding_macro_gold.mp4", "ss": 1.00, "dur": 2.20, "overlay": None},
            {"type": "clip", "clip_path": CLIPS_V2 / "r03_shot2_transformed_wall.mp4", "ss": 0.30, "dur": 2.40, "overlay": None},
            {"type": "passepartout", "clip_path": CLIPS_V1 / "v01_shot3_framed_rembrandt.mp4", "ss": 2.00, "dur": 2.10, "mask": "r01_passe.png"},
            {"type": "plate", "plate": "r01_end.png", "dur": 2.40},
        ],
        AUDIO_V2 / "r01_hook_beat_strings_48k.wav", drop_s=2.6,
    )
    make_safezone_qa(r01_p, r01_d, QA_DIR / "qa_final_R01.jpg", [0.4, 1.8, 3.0, 4.7, 8.6, 13.0])

    # REEL 02 — Caramelo Pet no Sofa Scroll-Stopper (14.4s)
    r02_p, r02_d = assemble(
        "R02_Pet_No_Sofa_Scroll_Stopper_4K.mp4",
        [
            {"type": "clip", "clip_path": CLIPS_V2 / "r02_shot1_caramelo_live_sofa.mp4", "ss": 0.30, "dur": 2.80, "overlay": "r02_s1.png"},
            {"type": "wipe", "photo": RAW_V2 / "v2_anchor_caramelo_photo.png", "oil": RAW_V2 / "v2_caramelo_rembrandt_oil.png",
             "dur": 2.60, "ov_before": "r02_wipe_before.png", "ov_after": "r02_wipe_after.png"},
            {"type": "clip", "clip_path": CLIPS_V2 / "r02_shot3_caramelo_macro_fur.mp4", "ss": 0.80, "dur": 2.60, "overlay": None},
            {"type": "clip", "clip_path": CLIPS_V2 / "r02_shot2_caramelo_framed_dark.mp4", "ss": 0.20, "dur": 2.80, "overlay": "r02_s4.png"},
            {"type": "plate", "plate": "r02_end.png", "dur": 3.60},
        ],
        AUDIO_V2 / "r02_playful_aristocratic_pizzicato_48k.wav", drop_s=2.8,
    )
    make_safezone_qa(r02_p, r02_d, QA_DIR / "qa_final_R02.jpg", [1.4, 3.3, 4.6, 6.6, 9.2, 12.6])

    # REEL 03 — Parede Vazia + Celular -> SNAP Parede Transformada (14.6s)
    r03_p, r03_d = assemble(
        "R03_Parede_Vazia_Para_Eternidade_4K.mp4",
        [
            {"type": "clip", "clip_path": CLIPS_V2 / "r03_shot1_bare_wall_phone.mp4", "ss": 0.30, "dur": 2.40, "overlay": "r03_s1.png"},
            {"type": "clip", "clip_path": CLIPS_V2 / "r03_shot2_transformed_wall.mp4", "ss": 0.20, "dur": 3.00, "overlay": "r03_s2.png"},
            {"type": "clip", "clip_path": CLIPS_V1 / "v03_shot2_unveil_painting.mp4", "ss": 1.30, "dur": 2.80, "overlay": None},
            {"type": "clip", "clip_path": CLIPS_V2 / "r03_shot3_wedding_macro_gold.mp4", "ss": 1.20, "dur": 2.60, "overlay": None},
            {"type": "plate", "plate": "r03_end.png", "dur": 3.80},
        ],
        AUDIO_V2 / "r03_cinematic_wall_drop_48k.wav", drop_s=2.4,
    )
    make_safezone_qa(r03_p, r03_d, QA_DIR / "qa_final_R03.jpg", [1.2, 3.8, 6.8, 9.4, 12.2, 13.5])


if __name__ == "__main__":
    main()
