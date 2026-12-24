#!/usr/bin/env python3
"""
Downsamples approved 4K 9:16 keyframes to crisp 1080x1920 references and generates
all 11 single-motion-vector cinema clips via Gemini Omni Flash (gemini-omni-1.2-flash)
in parallel, then audits every clip with audit_video_clip_continuity() + 2x2 QA grids.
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
RAW_IMG = ROOT / "criativos/raw"
REF_DIR = ROOT / "criativos/video_refs"
CLIP_DIR = ROOT / "criativos/video_clips_raw"
QA_DIR = ROOT / "criativos/qa"
for d in (REF_DIR, CLIP_DIR, QA_DIR):
    d.mkdir(parents=True, exist_ok=True)

VEO_SCRIPT = Path("/Users/stalotech/.claude/skills/veo3/scripts/veo.py")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

CLIPS = [
    {
        "id": "v01_shot1_phone_hand",
        "keyframe": "v01_shot1_phone_hand_9x16.png",
        "duration": "6s",
        "prompt": (
            "Single slow meditative macro push-in (3 percent zoom) on poised hands gently holding the "
            "matte black smartphone displaying the exact couple sunset photograph. Subtle organic breath "
            "and micro thumb stillness, soft warm screen luminance shimmering delicately on skin. "
            "Keep the entire upper 40 percent dark matte obsidian stone surface completely calm, empty, "
            "and motionless. Single smooth camera vector, zero cuts, zero flickering, zero morphing of the photo on screen."
        ),
    },
    {
        "id": "v01_shot2_macro_impasto",
        "keyframe": "v01_shot2_macro_impasto_9x16.png",
        "duration": "6s",
        "prompt": (
            "Ultra-slow silky vertical-diagonal macro glide upward across thick sculptural museum oil "
            "impasto brushstrokes and cotton canvas weave as 85-degree warm grazing museum light shifts "
            "gently across the golden ochre paint ridges and antique carved gold frame border. "
            "Single continuous camera vector, razor-sharp macro cinema physics, zero cuts, zero morphing."
        ),
    },
    {
        "id": "v01_shot3_framed_rembrandt",
        "keyframe": "v01_shot3_framed_rembrandt_9x16.png",
        "duration": "6s",
        "prompt": (
            "Stately slow museum dolly-in (4 percent gentle push forward) toward the framed Rembrandt oil "
            "painting hanging solidly on the matte dark obsidian plaster wall. Warm directional gallery "
            "spotlight glides subtly across the carved 4cm antique gold arabesque frame and luminous oil "
            "brushstrokes while the painting remains 100 percent frozen as real oil paint on canvas. "
            "Keep the entire upper 36 percent dark matte wall completely calm and empty. Single motion vector, zero cuts."
        ),
    },
    {
        "id": "v01_shot4_living_room",
        "keyframe": "v01_shot4_living_room_9x16.png",
        "duration": "6s",
        "prompt": (
            "Serene slow architectural lateral glide right-to-left across the sunlit contemporary Brazilian "
            "living room while warm late-afternoon sunlight and delicate window shadow patterns drift slowly "
            "across the limestone travertine wall and the antique gold framed Rembrandt painting above the linen sofa. "
            "Single smooth dolly camera vector, photorealistic Architectural Digest cinema, zero cuts, zero distortion."
        ),
    },
    {
        "id": "v02_shot1_photo_on_travertine",
        "keyframe": "v02_shot1_photo_on_travertine_9x16.png",
        "duration": "6s",
        "prompt": (
            "Gentle slow 4 percent dolly-in toward the printed candid couple photograph resting solidly "
            "on the warm honed travertine stone ledge. Soft late-afternoon golden sunlight shifts slowly "
            "across the stone surface while the upper 40 percent warm matte travertine wall remains calm, "
            "even, and completely uninterrupted. Single motion vector, zero hands entering, zero cuts."
        ),
    },
    {
        "id": "v02_shot3_framed_vangogh",
        "keyframe": "v02_shot3_framed_vangogh_9x16.png",
        "duration": "6s",
        "prompt": (
            "Stately slow museum dolly-in (4 percent push forward) toward the antique gold arabesque framed "
            "Vincent van Gogh swirling cobalt-and-gold impasto oil painting hanging solidly on the dark obsidian "
            "wall. Warm gallery raking light gently catches the thick sculptural impasto paint ridges and carved "
            "gold frame while the canvas remains 100 percent motionless real paint. Keep the upper 36 percent dark "
            "wall completely calm and empty. Single camera vector, zero cuts."
        ),
    },
    {
        "id": "v02_shot4_framed_klimt",
        "keyframe": "v02_shot4_framed_klimt_9x16.png",
        "duration": "6s",
        "prompt": (
            "Stately slow museum dolly-in (4 percent push forward) toward the antique gold arabesque framed "
            "Gustav Klimt gold-leaf mosaic painting hanging solidly on the dark obsidian wall. Soft directional "
            "gallery light shimmers gently across the burnished 24k gold leaf ornament and gilded frame while "
            "the painted portraits remain 100 percent solid museum artwork. Keep the upper 36 percent dark wall "
            "completely calm and empty. Single camera vector, zero cuts."
        ),
    },
    {
        "id": "v03_shot1_unboxing_box",
        "keyframe": "v03_shot1_unboxing_box_9x16.png",
        "duration": "6s",
        "prompt": (
            "Slow meditative luxury unboxing shot from a steady locked overhead angle: the two poised human "
            "hands gently pull and untie the matte dark-olive silk ribbon bow resting on the ivory linen "
            "atelier art box, releasing the silk ribbon softly to the sides. Natural human finger motion, "
            "keep the entire upper 40 percent dark stone surface completely steady, dark, and empty. "
            "Single calm continuous take, zero cuts, zero warped fingers."
        ),
    },
    {
        "id": "v03_shot2_unveil_painting",
        "keyframe": "v03_shot2_unveil_painting_9x16.png",
        "duration": "6s",
        "prompt": (
            "Gentle slow editorial camera glide downward as the two poised hands softly smooth and fold "
            "the crisp off-white archival tissue paper further open to the sides, unveiling the luminous "
            "oil painting of the father and young daughter inside its sculpted antique gold arabesque frame "
            "resting inside the open ivory box on warm travertine stone. Natural soft daylight, single motion "
            "vector, zero cuts, painting remains solid real artwork."
        ),
    },
    {
        "id": "v03_shot3_macro_frame_craft",
        "keyframe": "v03_shot3_macro_frame_craft_9x16.png",
        "duration": "6s",
        "prompt": (
            "Ultra-slow silky diagonal macro glide along the sculpted 4cm antique gold carved arabesque "
            "baroque wood frame corner and textured 310g cotton canvas oil surface as warm 85-degree grazing "
            "museum light rolls gently across the gilded filigree relief. Luxury horology savoir-faire camera "
            "precision, single motion vector, zero cuts, zero morphing."
        ),
    },
    {
        "id": "v03_shot4_family_room_wall",
        "keyframe": "v03_shot4_family_room_wall_9x16.png",
        "duration": "6s",
        "prompt": (
            "Serene slow architectural dolly-in (4 percent gentle forward glide) toward the antique gold "
            "framed oil painting of the loving father and young daughter hanging solidly on the warm sunlit "
            "travertine living room wall above the minimalist console. Soft golden late-afternoon light "
            "drifts gently across the lower plaster while the upper 36 percent travertine wall stays calm, "
            "even, and completely uninterrupted. Single motion vector, zero cuts."
        ),
    },
]


def prep_ref(keyframe_name: str, clip_id: str) -> Path:
    src = RAW_IMG / keyframe_name
    ref = REF_DIR / f"{clip_id}_ref1080.png"
    with Image.open(src) as im:
        im = im.convert("RGB").resize((1080, 1920), Image.Resampling.LANCZOS)
        im.save(ref, optimize=True)
    return ref


def gen_clip(item: dict) -> tuple[str, bool, str]:
    cid = item["id"]
    out_mp4 = CLIP_DIR / f"{cid}.mp4"
    ref_png = prep_ref(item["keyframe"], cid)

    if out_mp4.exists() and out_mp4.stat().st_size > 200_000:
        return cid, True, f"cached ({out_mp4.stat().st_size // 1024} KB)"

    cmd = [
        sys.executable,
        str(VEO_SCRIPT),
        item["prompt"],
        "--model", "gemini-omni-1.2-flash",
        "--image", str(ref_png),
        "--aspect", "9:16",
        "--duration", item["duration"],
        "--resolution", "1080p",
        "--negative", "text, watermark, logo, subtitles, jump cut, flicker, warping face, extra fingers, shaking camera",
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
        last_err = (res.stderr or res.stdout or "unknown error").strip()[-320:]
        print(f"  [retry {attempt}/2] {cid}: {last_err}", flush=True)
        time.sleep(5)
    return cid, False, last_err


def build_clip_qa_grid(clip_ids: list[str], out_jpg: Path):
    """Extracts 4 evenly spaced frames per clip into a single visual QA audit sheet."""
    rows = len(clip_ids)
    cell_w, cell_h = 320, 568
    sheet = Image.new("RGB", (4 * cell_w, rows * (cell_h + 36)), (18, 17, 14))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 19)
    except Exception:
        font = ImageFont.load_default()

    timestamps = [0.4, 1.8, 3.4, 5.0]
    audit_report = {}

    for r, cid in enumerate(clip_ids):
        mp4 = CLIP_DIR / f"{cid}.mp4"
        y0 = r * (cell_h + 36)
        status_txt = f"{cid}"
        if mp4.exists():
            try:
                aud = audit_video_clip_continuity(str(mp4), ffmpeg_bin=FFMPEG, fps=24)
                audit_report[cid] = aud
                win = aud.get("recommended_window_s", [0.4, 5.2])
                cuts = aud.get("jump_cut_count", 0)
                status_txt = f"{cid} | cuts={cuts} | window={win[0]:.2f}s..{win[1]:.2f}s"
            except Exception as e:
                audit_report[cid] = {"error": str(e)}
                status_txt = f"{cid} | audit_err={e}"

        draw.rectangle([0, y0, 4 * cell_w, y0 + 34], fill=(32, 30, 25))
        draw.text((14, y0 + 7), status_txt, fill=(239, 234, 224), font=font)

        if mp4.exists():
            for c, ts in enumerate(timestamps):
                tmp_png = QA_DIR / f"_tmp_{cid}_{c}.png"
                subprocess.run(
                    [FFMPEG, "-y", "-ss", str(ts), "-i", str(mp4), "-frames:v", "1", str(tmp_png)],
                    capture_output=True,
                )
                if tmp_png.exists():
                    with Image.open(tmp_png) as im:
                        im = im.convert("RGB").resize((cell_w - 8, cell_h - 8), Image.Resampling.LANCZOS)
                        sheet.paste(im, (c * cell_w + 4, y0 + 38))
                    tmp_png.unlink(missing_ok=True)
                    draw.text((c * cell_w + 14, y0 + 44), f"t={ts:.1f}s", fill=(200, 174, 120), font=font)

    sheet.save(out_jpg, quality=86)
    (QA_DIR / "omni_clips_audit.json").write_text(json.dumps(audit_report, indent=2), encoding="utf-8")
    print(f"[QA GRID] Saved {out_jpg}", flush=True)


def main():
    print(f"=== Generating {len(CLIPS)} Cinema 9:16 Clips via Gemini Omni Flash (4 parallel) ===", flush=True)
    with ThreadPoolExecutor(max_workers=4) as ex:
        futs = {ex.submit(gen_clip, item): item["id"] for item in CLIPS}
        for fut in as_completed(futs):
            cid, ok, msg = fut.result()
            print(f"  [{'PASS' if ok else 'FAIL'}] {cid}: {msg}", flush=True)

    # Build 2 readable QA sheets (clips 1-6 and clips 7-11)
    ids = [c["id"] for c in CLIPS]
    build_clip_qa_grid(ids[:6], QA_DIR / "qa_omni_clips_part1.jpg")
    build_clip_qa_grid(ids[6:], QA_DIR / "qa_omni_clips_part2.jpg")


if __name__ == "__main__":
    main()
