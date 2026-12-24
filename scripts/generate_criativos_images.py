#!/usr/bin/env python3
"""
Parallel Nano Banana Pro (gemini-3-pro-image --size 4K) generator for
Atelier by Malta Meta Ads Launch Suite (5 Statics + 3 Silent/Music Videos).
Reads CRIATIVOS_IMAGE_PROMPTS.json, executes dependency waves cleanly,
and builds labeled QA contact sheets for visual inspection.
"""
import argparse
import json
import os
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path("/Users/stalotech/Desktop/malta")
NANOBANANA = Path("/Users/stalotech/.claude/skills/nano-banana/scripts/nanobanana.py")
SPEC_PATH = ROOT / "CRIATIVOS_IMAGE_PROMPTS.json"


def generate_one(item: dict, force: bool = False) -> tuple[str, bool, str]:
    item_id = item["id"]
    out_path = ROOT / item["output_path"]
    out_path.parent.mkdir(parents=True, exist_ok=True)

    if out_path.exists() and out_path.stat().st_size > 80_000 and not force:
        return item_id, True, f"cached ({out_path.stat().st_size // 1024} KB)"

    cmd = [
        sys.executable,
        str(NANOBANANA),
        item["prompt"],
        "--model", "gemini-3-pro-image",
        "--aspect", item["aspect_ratio"],
        "--size", item.get("size", "4K"),
        "--out", str(out_path),
    ]
    for inp in item.get("edit_inputs", []):
        inp_path = ROOT / inp
        if not inp_path.exists():
            return item_id, False, f"missing edit input: {inp}"
        cmd.extend(["--edit", str(inp_path)])

    last_err = ""
    for attempt in range(1, 4):
        t0 = time.time()
        res = subprocess.run(cmd, capture_output=True, text=True)
        elapsed = time.time() - t0
        if res.returncode == 0 and out_path.exists() and out_path.stat().st_size > 50_000:
            try:
                with Image.open(out_path) as im:
                    w, h = im.size
                return item_id, True, f"OK {w}x{h} ({out_path.stat().st_size // 1024} KB, {elapsed:.1f}s)"
            except Exception as e:
                last_err = f"corrupt image: {e}"
        else:
            last_err = (res.stderr or res.stdout or "unknown error").strip()[-300:]
        print(f"  [retry {attempt}/3] {item_id}: {last_err}", flush=True)
        time.sleep(3 * attempt)
    return item_id, False, last_err


def make_contact_sheet(items: list[dict], out_jpg: Path, cols: int = 3, cell_w: int = 640, cell_h: int = 800):
    valid = []
    for it in items:
        p = ROOT / it["output_path"]
        if p.exists():
            valid.append((it["id"], p))
    if not valid:
        return
    rows = (len(valid) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cell_w, rows * cell_h), (20, 19, 16))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 22)
    except Exception:
        font = ImageFont.load_default()

    for idx, (label, path) in enumerate(valid):
        r, c = divmod(idx, cols)
        x0, y0 = c * cell_w, r * cell_h
        try:
            with Image.open(path) as im:
                im = im.convert("RGB")
                im.thumbnail((cell_w - 24, cell_h - 60), Image.Resampling.LANCZOS)
                px = x0 + (cell_w - im.width) // 2
                py = y0 + 44 + (cell_h - 60 - im.height) // 2
                sheet.paste(im, (px, py))
                dim = f"{label}"
        except Exception as e:
            dim = f"{label} [ERR: {e}]"
        draw.rectangle([x0, y0, x0 + cell_w, y0 + 38], fill=(32, 30, 25))
        draw.text((x0 + 14, y0 + 8), dim, fill=(239, 234, 224), font=font)

    out_jpg.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_jpg, quality=88)
    print(f"[QA SHEET] Saved {out_jpg} ({len(valid)} images)", flush=True)


def run_batch(name: str, items: list[dict], force: bool = False, workers: int = 4):
    print(f"\n=== {name} ({len(items)} images, {workers} parallel) ===", flush=True)
    failures = []
    with ThreadPoolExecutor(max_workers=workers) as ex:
        futs = {ex.submit(generate_one, it, force): it["id"] for it in items}
        for fut in as_completed(futs):
            iid, ok, msg = fut.result()
            status = "PASS" if ok else "FAIL"
            print(f"  [{status}] {iid}: {msg}", flush=True)
            if not ok:
                failures.append((iid, msg))
    if failures:
        print(f"[WARN] {len(failures)} failures in {name}: {failures}", flush=True)
    return failures


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--only", nargs="*", help="Only generate specific item IDs")
    parser.add_argument("--force", action="store_true", help="Overwrite existing images")
    parser.add_argument("--workers", type=int, default=4)
    args = parser.parse_args()

    spec = json.loads(SPEC_PATH.read_text(encoding="utf-8"))
    w1 = spec["wave_1_base_anchors_and_statics"]
    w2 = spec["wave_2_identity_locked_edits"]

    if args.only:
        only_set = set(args.only)
        w1 = [x for x in w1 if x["id"] in only_set]
        w2 = [x for x in w2 if x["id"] in only_set]

    # Split wave 2 into 2A (paintings from wave 1) and 2B (scenes referencing wave 2A paintings)
    w2a_ids = {"anchor_couple_rembrandt_oil", "anchor_couple_vangogh_oil", "anchor_couple_klimt_oil"}
    w2a = [x for x in w2 if x["id"] in w2a_ids]
    w2b = [x for x in w2 if x["id"] not in w2a_ids]

    if w1:
        run_batch("WAVE 1 — Base Anchors & Independent Scenes", w1, args.force, args.workers)
    if w2a:
        run_batch("WAVE 2A — Identity-Locked Master Paintings", w2a, args.force, min(3, args.workers))
    if w2b:
        run_batch("WAVE 2B — Identity-Locked Ad Scenes & Video Keyframes", w2b, args.force, args.workers)

    # Build QA sheets over full spec so we can visually inspect everything
    full_w1 = spec["wave_1_base_anchors_and_statics"]
    full_w2 = spec["wave_2_identity_locked_edits"]
    make_contact_sheet(full_w1, ROOT / "criativos/qa/qa_wave1_raw.jpg", cols=3)
    make_contact_sheet(full_w2, ROOT / "criativos/qa/qa_wave2_raw.jpg", cols=4)


if __name__ == "__main__":
    main()
