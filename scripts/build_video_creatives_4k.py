#!/usr/bin/env python3
"""
Masters all 3 Silent/Music-Only 9:16 4K UHD (2160x3840, 24fps) Meta Reels
Video Creatives for Atelier by Malta — Edicao Renascenca:
  - V01_Do_Celular_Ao_Museu_4K.mp4        (17.6s)
  - V02_Oito_Mestres_Uma_Memoria_4K.mp4   (17.2s)
  - V03_O_Presente_Eterno_4K.mp4          (16.8s)

Pipeline:
  1. Renders 4K (2160x3840) Zero-Box / Zero-Shadow editorial typography overlays
     & closing museum plates in Playwright Chromium (exact Newsreader + Instrument Sans
     + official SVG monogram, strictly inside Meta 2026 safe zone y=14%..65%).
  2. Grades & upscales QA-audited Omni Flash clips to 2160x3840 24fps via FFmpeg
     Lanczos + warm_gilded_chiaroscuro Luma-only unsharp (zero chroma noise).
  3. Composites overlays with smooth 0.38s optical cosine dissolves & subtle 24px
     architectural baseline mask rises in NumPy, piping straight to H.264 High 4K.
  4. Masters original Lyria 3.5 48kHz stereo instrumental soundtracks (ZERO narration)
     + delicate room_tone_01_luxury_apartment via ai_commercial_engine.py, muxed AAC 320k.
  5. Extracts 6-frame visual QA storyboards for each finished 4K video.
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
CLIP_DIR = ROOT / "criativos/video_clips_raw"
AUDIO_DIR = ROOT / "criativos/audio"
OVERLAY_DIR = ROOT / "criativos/video_overlays_4k"
OUT_DIR = ROOT / "criativos/entregas/videos"
QA_DIR = ROOT / "criativos/qa"
for d in (OVERLAY_DIR, OUT_DIR, QA_DIR):
    d.mkdir(parents=True, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
W, H, FPS = 2160, 3840, 24


def logo_svg(theme: str = "dark", size: int = 44) -> str:
    if theme == "dark":
        return f"""
        <svg width="{size}" height="{size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="gd" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#F5E1A8"/>
              <stop offset="50%" stop-color="#CFA759"/>
              <stop offset="100%" stop-color="#8E6A2A"/>
            </linearGradient>
          </defs>
          <path d="M17 7.5H47L56.5 17V47L47 56.5H17L7.5 47V17L17 7.5Z" stroke="url(#gd)" stroke-width="2.0"/>
          <path d="M19.5 12H44.5L52 19.5V44.5L44.5 52H19.5L12 44.5V19.5L19.5 12Z" stroke="#EFEAE0" stroke-opacity="0.22" stroke-width="1.1"/>
          <path d="M32 14.8L33.8 17.2L32 19.6L30.2 17.2L32 14.8Z" fill="url(#gd)"/>
          <circle cx="32" cy="48.5" r="1.5" fill="url(#gd)"/>
          <path d="M18 43V23L32 37L46 23V43" stroke="#EFEAE0" stroke-width="2.5" stroke-linecap="square" stroke-linejoin="miter"/>
          <path d="M24.2 43L32 24.4L39.8 43" stroke="url(#gd)" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M27.2 36.8H36.8" stroke="url(#gd)" stroke-width="1.6" stroke-linecap="round"/>
        </svg>"""
    return f"""
        <svg width="{size}" height="{size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="gl" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#A67E38"/>
              <stop offset="50%" stop-color="#7A5922"/>
              <stop offset="100%" stop-color="#4F3812"/>
            </linearGradient>
          </defs>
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
  width: 1080px;
  height: 1920px;
  overflow: hidden;
  -webkit-font-smoothing: antialiased;
  font-feature-settings: "liga" 1, "kern" 1;
}
.serif { font-family: 'Newsreader', Georgia, serif; font-optical-sizing: auto; font-variation-settings: "opsz" 72; }
.serif-it { font-family: 'Newsreader', Georgia, serif; font-style: italic; font-optical-sizing: auto; font-variation-settings: "opsz" 72; }
.sans { font-family: 'Instrument Sans', -apple-system, sans-serif; font-variant-numeric: tabular-nums lining-nums; }
.arrow {
  display: inline-block; width: 34px; height: 1.2px; background: currentColor; position: relative; vertical-align: middle; margin-left: 12px;
}
.arrow::after {
  content: ''; position: absolute; right: 0; top: -4px; width: 8px; height: 8px;
  border-top: 1.4px solid currentColor; border-right: 1.4px solid currentColor; transform: rotate(45deg);
}
"""


def html_top_overlay(eyebrow: str, line1: str, line2_italic: str, theme: str = "dark", top_px: int = 310) -> str:
    """
    Transparent 1080x1920@2x (=2160x3840) zero-box, zero-shadow architectural text overlay
    positioned strictly inside Meta's safe zone (y=16%..33%, x=8%..88%) over engineered negative space.
    """
    if theme == "dark":
        c_eyebrow = "#c8ae78"
        c_head = "#efeae0"
        c_rule = "rgba(200, 174, 120, 0.42)"
    else:
        c_eyebrow = "#6e562b"
        c_head = "#1a1714"
        c_rule = "rgba(140, 106, 50, 0.45)"

    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {COMMON_CSS}
    body {{ background: transparent; }}
    .stage {{
      position: absolute;
      top: {top_px}px;
      left: 86px;
      right: 120px;
    }}
    .eyebrow {{
      font-size: 15px;
      font-weight: 500;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: {c_eyebrow};
      margin-bottom: 18px;
    }}
    .rule {{
      width: 56px;
      height: 1px;
      background: {c_rule};
      margin-bottom: 22px;
    }}
    .headline {{
      font-size: 74px;
      font-weight: 400;
      line-height: 0.96;
      letter-spacing: -0.035em;
      color: {c_head};
    }}
    </style></head><body>
      <div class="stage">
        <div class="eyebrow sans">{eyebrow}</div>
        <div class="rule"></div>
        <div class="headline serif">{line1}<br/><span class="serif-it">{line2_italic}</span></div>
      </div>
    </body></html>"""


def html_master_plate_overlay(roman: str, master: str, technique: str) -> str:
    """Clean dark-wall exhibition label for V02 beat-synced master reveals (strictly inside y=16%..31%)."""
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {COMMON_CSS}
    body {{ background: transparent; }}
    .stage {{
      position: absolute;
      top: 318px;
      left: 86px;
      right: 110px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }}
    .kicker {{
      font-size: 16px;
      font-weight: 500;
      letter-spacing: 0.28em;
      text-transform: uppercase;
      color: #c8ae78;
      margin-bottom: 16px;
    }}
    .title {{
      font-size: 76px;
      font-weight: 400;
      line-height: 0.96;
      letter-spacing: -0.034em;
      color: #efeae0;
    }}
    .tech {{
      margin-top: 16px;
      font-size: 28px;
      color: #c8bfb0;
      letter-spacing: -0.015em;
    }}
    </style></head><body>
      <div class="stage">
        <div class="kicker sans">{roman} &nbsp;·&nbsp; GRANDE MESTRE</div>
        <div class="title serif">{master}</div>
        <div class="tech serif-it">{technique}</div>
      </div>
    </body></html>"""


def html_passepartout_mask_v01() -> str:
    """
    Full-frame solid #ded8cc Travertine architectural passe-partout with a clean transparent
    rectangular aperture (y=280..940 at 1080x1920 -> 560..1880 at 4K) revealing the moving painting,
    and razor-sharp #1a1714 typography printed directly on the travertine below (y=980..1210,
    strictly above Meta's 65% = 1248px UI line!).
    """
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {COMMON_CSS}
    body {{ background: transparent; position: relative; }}
    .mat-top {{ position:absolute; top:0; left:0; right:0; height:290px; background:#ded8cc; }}
    .mat-left {{ position:absolute; top:290px; left:0; width:110px; height:640px; background:#ded8cc; }}
    .mat-right {{ position:absolute; top:290px; right:0; width:110px; height:640px; background:#ded8cc; }}
    .mat-bottom {{ position:absolute; top:930px; left:0; right:0; bottom:0; background:#ded8cc; }}
    .aperture-rule {{
      position: absolute; top: 290px; left: 110px; width: 860px; height: 640px;
      border: 1px solid rgba(140, 106, 50, 0.35);
    }}
    .copy {{
      position: absolute;
      top: 966px;
      left: 110px;
      right: 110px;
    }}
    .meta {{
      display: flex; align-items: center; justify-content: space-between;
      font-size: 13.5px; font-weight: 500; letter-spacing: 0.20em;
      text-transform: uppercase; color: #6e6659; margin-bottom: 24px;
    }}
    .head {{
      font-size: 62px; font-weight: 400; line-height: 0.98;
      letter-spacing: -0.034em; color: #1a1714;
    }}
    .sub {{
      margin-top: 16px; font-size: 18px; color: #4c453b; letter-spacing: 0.01em;
    }}
    </style></head><body>
      <div class="mat-top"></div>
      <div class="mat-left"></div>
      <div class="mat-right"></div>
      <div class="mat-bottom"></div>
      <div class="aperture-rule"></div>
      <div class="copy">
        <div class="meta sans">
          <span>PRANCHA IV · ACERVO PRIVADO</span>
          <span>SEM CADASTRO · SEM CARTÃO</span>
        </div>
        <div class="head serif">
          Prévia grátis em 60s.<br/>
          <span class="serif-it">Só pague se amar.</span>
        </div>
        <div class="sub sans">Arquivo 4K + quadro emoldurado com frete grátis para todo o Brasil.</div>
      </div>
    </body></html>"""


def html_end_plate(theme: str, eyebrow: str, line1: str, line2_italic: str, cta: str, sub: str) -> str:
    """
    Full-bleed solid museum closing plate (#141310 obsidian or #ded8cc travertine).
    100% of typography & monogram locked strictly inside Meta 2026 safe zone (y=18%..62%).
    """
    if theme == "dark":
        bg = "#141310"
        fg = "#efeae0"
        muted = "#b8afa0"
        accent = "#c8ae78"
        rule = "rgba(200, 174, 120, 0.38)"
        arch_stroke = "rgba(200, 174, 120, 0.22)"
    else:
        bg = "#ded8cc"
        fg = "#1a1714"
        muted = "#4c453b"
        accent = "#7a5922"
        rule = "rgba(140, 106, 50, 0.42)"
        arch_stroke = "rgba(140, 106, 50, 0.24)"

    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    {COMMON_CSS}
    body {{
      background: {bg};
      color: {fg};
      position: relative;
    }}
    .arch-svg {{
      position: absolute;
      inset: 0;
      width: 1080px;
      height: 1920px;
    }}
    .safe-card {{
      position: absolute;
      top: 370px;
      left: 96px;
      right: 112px;
      height: 820px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
    }}
    .brand {{
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      margin-bottom: 42px;
    }}
    .wordmark {{
      font-size: 38px;
      letter-spacing: -0.02em;
      color: {fg};
    }}
    .wordmark em {{ font-style: italic; margin-left: 6px; }}
    .eyebrow {{
      font-size: 14px;
      font-weight: 500;
      letter-spacing: 0.26em;
      text-transform: uppercase;
      color: {accent};
      margin-bottom: 24px;
    }}
    .headline {{
      font-size: 76px;
      font-weight: 400;
      line-height: 0.96;
      letter-spacing: -0.036em;
      color: {fg};
    }}
    .sub {{
      margin-top: 24px;
      font-size: 20px;
      line-height: 1.5;
      color: {muted};
      max-width: 720px;
    }}
    .rule {{
      width: 140px;
      height: 1px;
      background: {rule};
      margin: 42px 0 34px 0;
    }}
    .cta {{
      font-size: 17px;
      font-weight: 600;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: {accent if theme == 'dark' else fg};
    }}
    </style></head><body>
      <svg class="arch-svg" viewBox="0 0 1080 1920" fill="none">
        <path d="M120 1240 V620 C120 388 308 200 540 200 C772 200 960 388 960 620 V1240" stroke="{arch_stroke}" stroke-width="1.2"/>
        <line x1="120" y1="1240" x2="960" y2="1240" stroke="{arch_stroke}" stroke-width="1.2"/>
      </svg>
      <div class="safe-card">
        <div class="brand">
          {logo_svg(theme, 58)}
          <div class="wordmark serif">Atelier<em>by Malta</em></div>
        </div>
        <div class="eyebrow sans">{eyebrow}</div>
        <div class="headline serif">{line1}<br/><span class="serif-it">{line2_italic}</span></div>
        <div class="sub sans">{sub}</div>
        <div class="rule"></div>
        <div class="cta sans">{cta}<span class="arrow"></span></div>
      </div>
    </body></html>"""


def render_all_overlays():
    print("=== Rendering 4K (2160x3840) Zero-Box Editorial Typography Plates ===", flush=True)
    specs = [
        # V01 overlays
        ("v01_ov1.png", True, html_top_overlay("I · EDIÇÃO RENASCENÇA", "A foto que você", "nunca apaga.", "dark", 315)),
        ("v01_ov3.png", True, html_top_overlay("II · MOLDURA ARABESCO 4 CM", "Emoldurada como", "obra de museu.", "dark", 315)),
        ("v01_passepartout.png", True, html_passepartout_mask_v01()),
        ("v01_end.png", False, html_end_plate(
            "dark", "EDIÇÃO RENASCENÇA",
            "Guarde um dia especial", "para sempre.",
            "CRIAR MINHA PRÉVIA GRÁTIS",
            "Envie sua foto · Prévia em 60 segundos · Só pague se amar."
        )),
        # V02 overlays
        ("v02_ov1.png", True, html_top_overlay("ATELIER BY MALTA", "Uma única foto.", "Oito grandes mestres.", "light", 315)),
        ("v02_m1.png", True, html_master_plate_overlay("I", "Rembrandt", "Chiaroscuro & Luz Dourada")),
        ("v02_m2.png", True, html_master_plate_overlay("II", "Van Gogh", "Impasto & Céu Estrelado")),
        ("v02_m3.png", True, html_master_plate_overlay("III", "Gustav Klimt", "Folha de Ouro Vienense")),
        ("v02_end.png", False, html_end_plate(
            "light", "OITO GRANDES MESTRES",
            "Qual mestre vai eternizar", "a sua história?",
            "VER PRÉVIA GRÁTIS EM 60S",
            "Sem cadastro · Arquivo 4K incluso · Frete grátis Brasil."
        )),
        # V03 overlays
        ("v03_ov1.png", True, html_top_overlay("ATELIER BY MALTA", "O único presente que", "ninguém compra pronto.", "dark", 315)),
        ("v03_ov4.png", True, html_top_overlay("PAPEL ALGODÃO 310G · FRETE GRÁTIS", "Sua história na", "parede principal.", "light", 310)),
        ("v03_end.png", False, html_end_plate(
            "dark", "O PRESENTE ETERNO",
            "Eternize quem você ama", "em moldura de museu.",
            "CRIAR PRÉVIA GRÁTIS EM 60S",
            "Envie uma foto · Veja pronta em 1 minuto · Só pague se amar."
        )),
    ]

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=2)
        for fname, transparent, html in specs:
            page.set_content(html, wait_until="networkidle")
            page.evaluate("() => document.fonts.ready")
            page.wait_for_timeout(220)
            out_p = OVERLAY_DIR / fname
            page.screenshot(path=str(out_p), type="png", omit_background=transparent)
            print(f"  [OV] {fname} ({out_p.stat().st_size // 1024} KB)", flush=True)
        browser.close()


def read_graded_frames(clip_path: Path, ss: float, dur: float) -> list[np.ndarray]:
    """Extracts exact frame count from clip, upscaled & 4K graded via warm_gilded_chiaroscuro."""
    n_frames = int(round(dur * FPS))
    vf = get_master_4k_grade("warm_gilded_chiaroscuro", aspect="9:16")
    vf_full = f"fps={FPS},{vf}"
    cmd = [
        FFMPEG, "-loglevel", "error",
        "-ss", f"{ss:.3f}", "-t", f"{dur + 0.15:.3f}",
        "-i", str(clip_path),
        "-vf", vf_full,
        "-frames:v", str(n_frames),
        "-f", "rawvideo", "-pix_fmt", "bgr24", "pipe:1",
    ]
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    frame_bytes = W * H * 3
    frames = []
    while len(frames) < n_frames:
        buf = proc.stdout.read(frame_bytes)
        if len(buf) < frame_bytes:
            break
        frames.append(np.frombuffer(buf, dtype=np.uint8).reshape((H, W, 3)).copy())
    proc.stdout.close()
    proc.wait()
    while len(frames) < n_frames and frames:
        frames.append(frames[-1].copy())
    return frames


def load_rgba(name: str) -> tuple[np.ndarray, np.ndarray]:
    im = Image.open(OVERLAY_DIR / name).convert("RGBA")
    if im.size != (W, H):
        im = im.resize((W, H), Image.Resampling.LANCZOS)
    arr = np.array(im, dtype=np.uint8)
    bgr = arr[:, :, [2, 1, 0]].astype(np.float32)
    alpha = (arr[:, :, 3:4].astype(np.float32)) / 255.0
    return bgr, alpha


def cosine_env(idx: int, total: int, fade_in_f: int = 10, fade_out_f: int = 7, delay_f: int = 3) -> float:
    if idx < delay_f:
        return 0.0
    if idx < delay_f + fade_in_f:
        u = (idx - delay_f) / max(1, fade_in_f)
        return 0.5 * (1.0 - math.cos(math.pi * u))
    if idx >= total - fade_out_f:
        u = max(0.0, (total - idx) / max(1, fade_out_f))
        return 0.5 * (1.0 - math.cos(math.pi * u))
    return 1.0


def blend_overlay(frame_bgr: np.ndarray, ov_bgr: np.ndarray, ov_alpha: np.ndarray, opacity: float, y_shift: int = 0) -> np.ndarray:
    if opacity <= 0.001:
        return frame_bgr
    a = ov_alpha * opacity
    b = ov_bgr
    if y_shift != 0:
        a = np.roll(a, y_shift, axis=0)
        b = np.roll(b, y_shift, axis=0)
        if y_shift > 0:
            a[:y_shift, :, :] = 0.0
        else:
            a[y_shift:, :, :] = 0.0
    out = frame_bgr.astype(np.float32) * (1.0 - a) + b * a
    return np.clip(out, 0, 255).astype(np.uint8)


def master_audio(lyria_wav: Path, duration_s: float, out_wav: Path, swell_time_s: float = 5.5):
    """Masters 48kHz stereo Lyria 3.5 instrumental track + delicate gallery room tone (ZERO narration)."""
    with wave.open(str(lyria_wav), "rb") as wf:
        raw = wf.readframes(wf.getnframes())
        ch = wf.getnchannels()
    pcm = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if ch == 2:
        music = pcm.reshape(-1, 2)
    else:
        music = np.stack([pcm, pcm], axis=1)

    n = int(round(duration_s * SR))
    if len(music) < n:
        reps = (n // len(music)) + 1
        music = np.tile(music, (reps, 1))
    music = music[:n].copy()

    # Musical dynamic arc: refined opening -> gentle bloom on reveal -> poetic tail fade
    t = np.linspace(0.0, duration_s, n, dtype=np.float32)
    env = np.ones(n, dtype=np.float32)
    # Soft build before reveal
    pre_mask = t < swell_time_s
    env[pre_mask] = 0.78 + 0.22 * (0.5 * (1.0 - np.cos(np.pi * t[pre_mask] / max(0.1, swell_time_s))))
    # 0.45s fade in
    fi = int(0.45 * SR)
    env[:fi] *= 0.5 * (1.0 - np.cos(np.pi * np.linspace(0, 1, fi)))
    # 1.5s fade out
    fo = int(1.50 * SR)
    env[-fo:] *= 0.5 * (1.0 + np.cos(np.pi * np.linspace(0, 1, fo)))

    # Delicate stereo luxury apartment/gallery room tone (-35 dBFS)
    rt_raw = room_tone_01_luxury_apartment(duration_s)
    if isinstance(rt_raw, tuple):
        rt = np.stack([rt_raw[0], rt_raw[1]], axis=1).astype(np.float32)
    else:
        rt = np.asarray(rt_raw, dtype=np.float32)
    if rt.shape[0] > n:
        rt = rt[:n]
    elif rt.shape[0] < n:
        rt = np.pad(rt, ((0, n - rt.shape[0]), (0, 0)))

    mix = music * env[:, None] * 0.92 + rt * 0.018
    peak = float(np.max(np.abs(mix))) + 1e-9
    if peak > 0.89:
        mix = np.tanh(mix / peak * 1.12) * 0.89
    else:
        mix = mix * (0.86 / peak)

    rms_db = 20.0 * math.log10(float(np.sqrt(np.mean(mix ** 2))) + 1e-9)
    peak_db = 20.0 * math.log10(float(np.max(np.abs(mix))) + 1e-9)

    int16 = np.clip(mix * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(int16.tobytes())
    print(f"  [AUDIO] {out_wav.name} | {duration_s:.2f}s | RMS={rms_db:.1f} dBFS | Peak={peak_db:.1f} dBFS", flush=True)


def assemble_video(name: str, segments: list[dict], lyria_name: str, swell_s: float):
    """
    Segment types:
      - {"type": "clip", "clip": "v01_shot1_phone_hand", "ss": 0.3, "dur": 2.8, "overlay": "v01_ov1.png" | None}
      - {"type": "passepartout", "clip": "v01_shot3_framed_rembrandt", "ss": 2.4, "dur": 2.6, "mask": "v01_passepartout.png"}
      - {"type": "plate", "plate": "v01_end.png", "dur": 3.0}
    """
    print(f"\n=== Mastering 4K 9:16 Video: {name} ===", flush=True)
    out_mp4 = OUT_DIR / name
    tmp_wav = AUDIO_DIR / f"_master_{Path(name).stem}.wav"
    total_dur = sum(s["dur"] for s in segments)
    master_audio(AUDIO_DIR / lyria_name, total_dur, tmp_wav, swell_time_s=swell_s)

    cmd = [
        FFMPEG, "-y", "-loglevel", "error",
        "-f", "rawvideo", "-vcodec", "rawvideo", "-pix_fmt", "bgr24",
        "-s", f"{W}x{H}", "-r", str(FPS), "-i", "pipe:0",
        "-i", str(tmp_wav),
        "-c:v", "libx264", "-preset", "medium", "-crf", "16",
        "-profile:v", "high", "-level", "5.1", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "320k", "-ar", "48000",
        "-movflags", "+faststart", "-shortest",
        str(out_mp4),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

    # Pre-buffer transitions between consecutive segments (optional gentle 5-frame crossfade on plate)
    total_frames_written = 0
    for seg_i, seg in enumerate(segments):
        st = seg["type"]
        if st == "clip":
            frames = read_graded_frames(CLIP_DIR / f"{seg['clip']}.mp4", seg["ss"], seg["dur"])
            ov = load_rgba(seg["overlay"]) if seg.get("overlay") else None
            nf = len(frames)
            for i, fr in enumerate(frames):
                if ov is not None:
                    op = cosine_env(i, nf, fade_in_f=10, fade_out_f=6, delay_f=3)
                    # Subtle 22px architectural baseline rise during entrance only
                    y_sh = int(round((1.0 - min(1.0, max(0.0, (i - 3) / 10.0))) * 22)) if i < 14 else 0
                    fr = blend_overlay(fr, ov[0], ov[1], op, y_shift=y_sh)
                # Subtle 0.25s fade-in from obsidian on very first shot
                if seg_i == 0 and i < 6:
                    fr = (fr.astype(np.float32) * (i / 6.0)).astype(np.uint8)
                proc.stdin.write(fr.tobytes())
                total_frames_written += 1

        elif st == "passepartout":
            frames = read_graded_frames(CLIP_DIR / f"{seg['clip']}.mp4", seg["ss"], seg["dur"])
            mask_bgr, mask_a = load_rgba(seg["mask"])
            nf = len(frames)
            # Reposition moving painting frame upward slightly so painting centers cleanly in aperture y=580..1860
            for i, fr in enumerate(frames):
                # Shift painting up by 820px into the passe-partout window
                shifted = np.zeros_like(fr)
                src_slice = fr[980:2900, :, :]  # 1920px tall crop around the painting
                resized = cv2.resize(src_slice, (W, 1920), interpolation=cv2.INTER_LANCZOS4)
                shifted[340:2260, :, :] = resized
                comp = blend_overlay(shifted, mask_bgr, mask_a, 1.0)
                if i < 6:
                    # Smooth 6-frame dissolve from previous mood
                    alpha_in = 0.5 * (1.0 - math.cos(math.pi * i / 6.0))
                    bg_stone = np.full_like(comp, (204, 216, 222), dtype=np.uint8)
                    comp = cv2.addWeighted(comp, alpha_in, bg_stone, 1.0 - alpha_in, 0)
                proc.stdin.write(comp.tobytes())
                total_frames_written += 1

        elif st == "plate":
            pl_bgr, _ = load_rgba(seg["plate"])
            base_plate = np.clip(pl_bgr, 0, 255).astype(np.uint8)
            nf = int(round(seg["dur"] * FPS))
            # Determine fade color (dark #141310 vs travertine #ded8cc)
            bg_col = base_plate[20, 20].copy()
            bg_fill = np.full_like(base_plate, bg_col, dtype=np.uint8)
            for i in range(nf):
                if i < 10:
                    u = 0.5 * (1.0 - math.cos(math.pi * i / 10.0))
                    fr = cv2.addWeighted(base_plate, u, bg_fill, 1.0 - u, 0)
                elif i >= nf - 8:
                    u = 0.5 * (1.0 - math.cos(math.pi * (nf - 1 - i) / 8.0))
                    fr = cv2.addWeighted(base_plate, u, bg_fill, 1.0 - u, 0)
                else:
                    fr = base_plate
                proc.stdin.write(fr.tobytes())
                total_frames_written += 1

    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"FFmpeg failed encoding {name} (rc={rc})")

    size_mb = out_mp4.stat().st_size / (1024 * 1024)
    print(f"  [PASS] {out_mp4.name} | {total_frames_written / FPS:.2f}s | {W}x{H} @ {FPS}fps | {size_mb:.1f} MB", flush=True)
    return out_mp4, total_frames_written / FPS


def make_final_storyboard_qa(mp4_path: Path, dur_s: float, out_jpg: Path, sample_times: list[float]):
    cell_w, cell_h = 360, 640
    sheet = Image.new("RGB", (len(sample_times) * cell_w, cell_h + 44), (20, 19, 16))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 20)
    except Exception:
        font = ImageFont.load_default()
    draw.text((16, 10), f"{mp4_path.name} ({dur_s:.2f}s | 2160x3840 4K | Meta Safe-Zone Dashed Green)", fill=(239, 234, 224), font=font)

    for idx, ts in enumerate(sample_times):
        tmp = QA_DIR / f"_final_qa_{mp4_path.stem}_{idx}.png"
        subprocess.run(
            [FFMPEG, "-y", "-ss", f"{ts:.2f}", "-i", str(mp4_path), "-frames:v", "1", str(tmp)],
            capture_output=True,
        )
        if tmp.exists():
            with Image.open(tmp) as im:
                im = im.convert("RGB").resize((cell_w - 8, cell_h - 8), Image.Resampling.LANCZOS)
                x0 = idx * cell_w + 4
                y0 = 44
                sheet.paste(im, (x0, y0))
                # Draw subtle Meta 2026 safe-zone reference lines (14% top, 65% bottom)
                y_top = y0 + int(0.14 * (cell_h - 8))
                y_bot = y0 + int(0.65 * (cell_h - 8))
                draw.line([(x0, y_top), (x0 + cell_w - 8, y_top)], fill=(90, 200, 120), width=1)
                draw.line([(x0, y_bot), (x0 + cell_w - 8, y_bot)], fill=(90, 200, 120), width=1)
                draw.text((x0 + 10, y0 + 10), f"t={ts:.1f}s", fill=(200, 174, 120), font=font)
            tmp.unlink(missing_ok=True)
    sheet.save(out_jpg, quality=88)
    print(f"  [QA STORYBOARD] {out_jpg}", flush=True)


def main():
    render_all_overlays()

    # VIDEO 01 — Do Celular ao Museu (17.6s)
    v01_path, v01_dur = assemble_video(
        "V01_Do_Celular_Ao_Museu_4K.mp4",
        [
            {"type": "clip", "clip": "v01_shot1_phone_hand", "ss": 0.30, "dur": 2.80, "overlay": "v01_ov1.png"},
            {"type": "clip", "clip": "v01_shot2_macro_impasto", "ss": 1.20, "dur": 2.80, "overlay": None},
            {"type": "clip", "clip": "v01_shot3_framed_rembrandt", "ss": 0.20, "dur": 3.20, "overlay": "v01_ov3.png"},
            {"type": "clip", "clip": "v01_shot4_living_room", "ss": 0.60, "dur": 3.20, "overlay": None},
            {"type": "passepartout", "clip": "v01_shot3_framed_rembrandt", "ss": 2.20, "dur": 2.60, "mask": "v01_passepartout.png"},
            {"type": "plate", "plate": "v01_end.png", "dur": 3.00},
        ],
        lyria_name="v01_piano_cello_metamorphosis_48k.wav",
        swell_s=5.6,
    )
    make_final_storyboard_qa(v01_path, v01_dur, QA_DIR / "qa_final_V01.jpg", [1.4, 4.2, 7.2, 10.4, 13.3, 16.0])

    # VIDEO 02 — Oito Mestres, Uma Unica Memoria (17.0s)
    v02_path, v02_dur = assemble_video(
        "V02_Oito_Mestres_Uma_Memoria_4K.mp4",
        [
            {"type": "clip", "clip": "v02_shot1_photo_on_travertine", "ss": 0.40, "dur": 2.60, "overlay": "v02_ov1.png"},
            {"type": "clip", "clip": "v01_shot3_framed_rembrandt", "ss": 0.30, "dur": 2.60, "overlay": "v02_m1.png"},
            {"type": "clip", "clip": "v02_shot3_framed_vangogh", "ss": 0.20, "dur": 2.60, "overlay": "v02_m2.png"},
            {"type": "clip", "clip": "v02_shot4_framed_klimt", "ss": 0.15, "dur": 2.60, "overlay": "v02_m3.png"},
            {"type": "clip", "clip": "v01_shot4_living_room", "ss": 1.00, "dur": 3.20, "overlay": None},
            {"type": "plate", "plate": "v02_end.png", "dur": 3.40},
        ],
        lyria_name="v02_neoclassical_strings_masters_48k.wav",
        swell_s=2.6,
    )
    make_final_storyboard_qa(v02_path, v02_dur, QA_DIR / "qa_final_V02.jpg", [1.3, 3.9, 6.5, 9.1, 12.0, 15.2])

    # VIDEO 03 — O Presente Eterno (16.8s)
    v03_path, v03_dur = assemble_video(
        "V03_O_Presente_Eterno_4K.mp4",
        [
            {"type": "clip", "clip": "v03_shot1_unboxing_box", "ss": 0.80, "dur": 3.20, "overlay": "v03_ov1.png"},
            {"type": "clip", "clip": "v03_shot2_unveil_painting", "ss": 1.20, "dur": 3.00, "overlay": None},
            {"type": "clip", "clip": "v03_shot3_macro_frame_craft", "ss": 1.20, "dur": 2.80, "overlay": None},
            {"type": "clip", "clip": "v03_shot4_family_room_wall", "ss": 0.20, "dur": 3.40, "overlay": "v03_ov4.png"},
            {"type": "plate", "plate": "v03_end.png", "dur": 4.40},
        ],
        lyria_name="v03_cello_harp_eternal_gift_48k.wav",
        swell_s=6.2,
    )
    make_final_storyboard_qa(v03_path, v03_dur, QA_DIR / "qa_final_V03.jpg", [2.0, 4.7, 7.6, 10.6, 13.8, 15.5])


if __name__ == "__main__":
    main()
