#!/usr/bin/env python3
"""
Parallel Nano Banana Pro (gemini-3-pro-image --size 4K) generator for
Atelier by Malta Lote 2 — Paid Traffic Cold-Hook Creatives (5 Statics + 3 Reels).
"""
import argparse
import json
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path("/Users/stalotech/Desktop/malta")
NANOBANANA = Path("/Users/stalotech/.claude/skills/nano-banana/scripts/nanobanana.py")
SPEC_PATH = ROOT / "CRIATIVOS_V2_IMAGE_PROMPTS.json"


def generate_one(item: dict, force: bool = False) -> tuple[str, bool, str]:
    item_id = item["id"]
    out_path = ROOT / item["output_path"]
    out_path.parent.mkdir(parents=True, exist_ok=True)
    if out_path.exists() and out_path.stat().st_size > 80_000 and not force:
        return item_id, True, f"cached ({out_path.stat().st_size // 1024} KB)"

    cmd = [
        sys.executable, str(NANOBANANA), item["prompt"],
        "--model", "gemini-3-pro-image",
        "--aspect", item["aspect_ratio"],
        "--size", item.get("size", "4K"),
        "--out", str(out_path),
    ]
    for inp in item.get("edit_inputs", []):
        p = ROOT / inp
        if not p.exists():
            return item_id, False, f"missing edit input {inp}"
        cmd.extend(["--edit", str(p)])

    last_err = ""
    for attempt in range(1, 4):
        t0 = time.time()
        res = subprocess.run(cmd, capture_output=True, text=True)
        elapsed = time.time() - t0
        if res.returncode == 0 and out_path.exists() and out_path.stat().st_size > 50_000:
            with Image.open(out_path) as im:
                w, h = im.size
            return item_id, True, f"OK {w}x{h} ({out_path.stat().st_size // 1024} KB, {elapsed:.1f}s)"
        last_err = (res.stderr or res.stdout or "err").strip()[-260:]
        print(f"  [retry {attempt}/3] {item_id}: {last_err}", flush=True)
        time.sleep(3 * attempt)
    return item_id, False, last_err


def make_sheet(items: list[dict], out_jpg: Path, cols: int = 4):
    valid = [(it["id"], ROOT / it["output_path"]) for it in items if (ROOT / it["output_path"]).exists()]
    if not valid:
        return
    cw, ch = 560, 720
    rows = (len(valid) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cw, rows * ch), (20, 19, 16))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 20)
    except Exception:
        font = ImageFont.load_default()
    for idx, (lbl, p) in enumerate(valid):
        r, c = divmod(idx, cols)
        x0, y0 = c * cw, r * ch
        with Image.open(p) as im:
            im = im.convert("RGB")
            im.thumbnail((cw - 20, ch - 54), Image.Resampling.LANCZOS)
            sheet.paste(im, (x0 + (cw - im.width) // 2, y0 + 42 + (ch - 54 - im.height) // 2))
        draw.rectangle([x0, y0, x0 + cw, y0 + 36], fill=(32, 30, 25))
        draw.text((x0 + 12, y0 + 7), lbl, fill=(239, 234, 224), font=font)
    out_jpg.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_jpg, quality=88)
    print(f"[QA SHEET] {out_jpg} ({len(valid)} imgs)", flush=True)


def run_wave(title: str, items: list[dict], force: bool = False, workers: int = 5):
    print(f"\n=== {title} ({len(items)} images) ===", flush=True)
    with ThreadPoolExecutor(max_workers=workers) as ex:
        futs = {ex.submit(generate_one, it, force): it["id"] for it in items}
        for fut in as_completed(futs):
            iid, ok, msg = fut.result()
            print(f"  [{'PASS' if ok else 'FAIL'}] {iid}: {msg}", flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--workers", type=int, default=5)
    args = parser.parse_args()

    spec = json.loads(SPEC_PATH.read_text(encoding="utf-8"))
    run_wave("WAVE 1 — Cold-Traffic Anchors", spec["wave_1_anchors"], args.force, args.workers)
    run_wave("WAVE 2 — Identity-Locked Oil Paintings", spec["wave_2_identity_paintings"], args.force, 3)
    run_wave("WAVE 3 — Scroll-Stopping Scenes & Match-Cuts", spec["wave_3_cold_traffic_scenes"], args.force, args.workers)

    make_sheet(spec["wave_1_anchors"] + spec["wave_2_identity_paintings"], ROOT / "criativos/qa/qa_v2_anchors.jpg", cols=4)
    make_sheet(spec["wave_3_cold_traffic_scenes"], ROOT / "criativos/qa/qa_v2_scenes.jpg", cols=3)


if __name__ == "__main__":
    main()
