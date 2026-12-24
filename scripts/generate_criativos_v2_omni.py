#!/usr/bin/env python3
"""
Generates 6 brand-new Cold-Traffic 9:16 cinema clips via Gemini Omni Flash
(gemini-omni-1.2-flash) for Lote 2 Reels (R01, R02, R03), then audits every
clip with audit_video_clip_continuity() + visual QA contact sheet.
"""
import json
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

sys.path.insert(0, "/Users/stalotech/Desktop/videos")
from ai_commercial_engine import audit_video_clip_continuity

ROOT = Path("/Users/stalotech/Desktop/malta")
RAW_V2 = ROOT / "criativos/raw_v2"
REF_DIR = ROOT / "criativos/video_refs_v2"
CLIP_DIR = ROOT / "criativos/video_clips_v2"
QA_DIR = ROOT / "criativos/qa"
for d in (REF_DIR, CLIP_DIR, QA_DIR):
    d.mkdir(parents=True, exist_ok=True)

VEO_SCRIPT = Path("/Users/stalotech/.claude/skills/veo3/scripts/veo.py")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

CLIPS = [
    {
        "id": "r02_shot1_caramelo_live_sofa",
        "keyframe": "r02_shot1_caramelo_live_sofa_9x16.png",
        "duration": "6s",
        "prompt": (
            "Delightful subtle live-action luxury living room shot on locked-off 40mm cinema lens with "
            "a tiny 2 percent slow push-in. The real Brazilian caramel dog sitting proudly on the off-white "
            "boucle sofa blinks gently once, perks his ears subtly, and tilts his head 5 degrees with "
            "charming calm curiosity — while the giant antique gold framed Rembrandt oil painting of him "
            "hanging directly above on the sunlit travertine wall remains 100 percent motionless real paint "
            "on canvas. Keep the upper 32 percent sunlit travertine wall completely calm and empty. "
            "Zero cuts, zero morphing, natural animal realism."
        ),
    },
    {
        "id": "r02_shot2_caramelo_framed_dark",
        "keyframe": "r02_shot2_caramelo_framed_dark_9x16.png",
        "duration": "6s",
        "prompt": (
            "Stately slow museum dolly-in (4 percent gentle push forward) toward the antique gold arabesque "
            "framed Rembrandt oil painting of the noble Brazilian caramel dog hanging solidly on the matte "
            "dark obsidian plaster wall. Warm gallery spotlight rolls subtly across the impasto brushwork "
            "and carved gold frame while the painted dog stays 100 percent motionless real oil paint. "
            "Keep the upper 35 percent dark matte obsidian wall completely calm and empty. Zero cuts."
        ),
    },
    {
        "id": "r02_shot3_caramelo_macro_fur",
        "keyframe": "r02_shot3_caramelo_macro_fur_9x16.png",
        "duration": "6s",
        "prompt": (
            "Ultra-slow silky vertical macro glide upward across the thick sculptural honey-amber oil "
            "impasto brushstrokes and 310g cotton canvas texture meeting the hand-carved 4cm antique gold "
            "arabesque frame edge on the right under 85-degree warm grazing museum light. Single smooth "
            "motion vector, razor-sharp museum savoir-faire, zero cuts, zero morphing."
        ),
    },
    {
        "id": "r03_shot1_bare_wall_phone",
        "keyframe": "r03_shot1_bare_wall_with_phone_9x16.png",
        "duration": "6s",
        "prompt": (
            "Steady architectural cinema shot with ultra-subtle 2 percent forward drift: the poised human "
            "hand holds the sleek black smartphone steadily in the lower foreground displaying the crisp "
            "wedding embrace photograph while afternoon window sunlight shifts imperceptibly across the "
            "completely bare empty sunlit travertine living room wall behind it. Keep the upper 34 percent "
            "travertine wall completely calm and uninterrupted. Single smooth take, zero cuts, zero phone warping."
        ),
    },
    {
        "id": "r03_shot2_transformed_wall",
        "keyframe": "r03_shot2_transformed_wall_wedding_9x16.png",
        "duration": "6s",
        "prompt": (
            "Serene Architectural Digest slow dolly-in (4 percent forward glide) toward the monumental "
            "46x64cm antique gold arabesque framed Klimt-Rembrandt wedding oil painting now hanging "
            "magnificently centered on the sunlit travertine wall above the off-white boucle sofa. "
            "Warm late-afternoon diagonal window shadows drift softly across the plaster while the upper "
            "34 percent travertine wall stays completely calm and empty. Single motion vector, zero cuts."
        ),
    },
    {
        "id": "r03_shot3_wedding_macro_gold",
        "keyframe": "r03_shot3_wedding_macro_gold_9x16.png",
        "duration": "6s",
        "prompt": (
            "Ultra-slow silky diagonal macro glide along the shimmering antique gold-leaf impasto "
            "brushstrokes and sculpted 4cm antique gold baroque arabesque frame corner under warm "
            "85-degree grazing museum light. Razor-sharp luxury atelier craft, single motion vector, zero cuts."
        ),
    },
]


def prep_ref(kf: str, cid: str) -> Path:
    ref = REF_DIR / f"{cid}_ref1080.png"
    with Image.open(RAW_V2 / kf) as im:
        im.convert("RGB").resize((1080, 1920), Image.Resampling.LANCZOS).save(ref, optimize=True)
    return ref


def gen_clip(item: dict) -> tuple[str, bool, str]:
    cid = item["id"]
    out_mp4 = CLIP_DIR / f"{cid}.mp4"
    ref_png = prep_ref(item["keyframe"], cid)
    if out_mp4.exists() and out_mp4.stat().st_size > 200_000:
        return cid, True, f"cached ({out_mp4.stat().st_size // 1024} KB)"

    cmd = [
        sys.executable, str(VEO_SCRIPT), item["prompt"],
        "--model", "gemini-omni-1.2-flash",
        "--image", str(ref_png),
        "--aspect", "9:16",
        "--duration", item["duration"],
        "--resolution", "1080p",
        "--negative", "text, watermark, logo, subtitles, jump cut, flicker, warping face, extra fingers",
        "--out", str(out_mp4),
        "--timeout", "600",
    ]
    last_err = ""
    for attempt in range(1, 3):
        t0 = time.time()
        res = subprocess.run(cmd, capture_output=True, text=True)
        elapsed = time.time() - t0
        if res.returncode == 0 and out_mp4.exists() and out_mp4.stat().st_size > 150_000:
            return cid, True, f"OK ({out_mp4.stat().st_size // 1024} KB, {elapsed:.1f}s)"
        last_err = (res.stderr or res.stdout or "err").strip()[-280:]
        print(f"  [retry {attempt}/2] {cid}: {last_err}", flush=True)
        time.sleep(5)
    return cid, False, last_err


def make_qa_sheet(ids: list[str], out_jpg: Path):
    cw, ch = 320, 568
    sheet = Image.new("RGB", (4 * cw, len(ids) * (ch + 36)), (18, 17, 14))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 19)
    except Exception:
        font = ImageFont.load_default()
    ts_list = [0.4, 1.8, 3.4, 5.0]
    for r, cid in enumerate(ids):
        mp4 = CLIP_DIR / f"{cid}.mp4"
        y0 = r * (ch + 36)
        label = cid
        if mp4.exists():
            aud = audit_video_clip_continuity(str(mp4), ffmpeg_bin=FFMPEG, fps=24)
            win = aud.get("recommended_window_s", [0.4, 5.0])
            label = f"{cid} | cuts={aud.get('jump_cut_count', 0)} | win={win[0]:.2f}..{win[1]:.2f}s"
        draw.rectangle([0, y0, 4 * cw, y0 + 34], fill=(32, 30, 25))
        draw.text((14, y0 + 7), label, fill=(239, 234, 224), font=font)
        if mp4.exists():
            for c, ts in enumerate(ts_list):
                tmp = QA_DIR / f"_v2_tmp_{cid}_{c}.png"
                subprocess.run([FFMPEG, "-y", "-ss", str(ts), "-i", str(mp4), "-frames:v", "1", str(tmp)], capture_output=True)
                if tmp.exists():
                    with Image.open(tmp) as im:
                        sheet.paste(im.convert("RGB").resize((cw - 8, ch - 8), Image.Resampling.LANCZOS), (c * cw + 4, y0 + 38))
                    tmp.unlink(missing_ok=True)
                    draw.text((c * cw + 14, y0 + 44), f"t={ts:.1f}s", fill=(200, 174, 120), font=font)
    sheet.save(out_jpg, quality=86)
    print(f"[QA GRID] {out_jpg}", flush=True)


def main():
    print(f"=== Generating {len(CLIPS)} Lote-2 Cold-Traffic 9:16 Clips via Omni Flash (4 parallel) ===", flush=True)
    with ThreadPoolExecutor(max_workers=4) as ex:
        futs = {ex.submit(gen_clip, it): it["id"] for it in CLIPS}
        for fut in as_completed(futs):
            cid, ok, msg = fut.result()
            print(f"  [{'PASS' if ok else 'FAIL'}] {cid}: {msg}", flush=True)
    make_qa_sheet([c["id"] for c in CLIPS], QA_DIR / "qa_v2_omni_clips.jpg")


if __name__ == "__main__":
    main()
