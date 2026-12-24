#!/usr/bin/env python3
"""
Generates 3 punchy, magnetic, scroll-stopping instrumental Lyria 3.5 soundtracks
specifically engineered for cold-traffic Meta Reels (fast 0.5s sonic hook + crisp
musical downbeats, strictly instrumental — ZERO vocals, ZERO narration).
"""
import base64
import json
import subprocess
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
import imageio_ffmpeg

ROOT = Path("/Users/stalotech/Desktop/malta")
AUDIO_DIR = ROOT / "criativos/audio_v2"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
API_KEY = Path("/Users/stalotech/.claude/gemini/api_key").read_text().strip()

TRACKS = [
    {
        "id": "r01_hook_beat_strings",
        "prompt": (
            "Modern high-fashion luxury commercial instrumental soundtrack, 108 BPM, immediate crisp "
            "rhythmic chamber string staccato and percussive grand piano pulse starting on beat one "
            "(instant magnetic hook in the first second), dropping at 2 seconds into an electrifying "
            "modern neoclassical groove with lush cello bassline, crisp finger-snap minimal beat, "
            "and soaring violin melody. High-energy architectural luxury campaign energy, ultra-clean "
            "studio mix, strictly instrumental only, no vocals, no voice, no lyrics."
        ),
    },
    {
        "id": "r02_playful_aristocratic_pizzicato",
        "prompt": (
            "Charming upscale European luxury commercial instrumental soundtrack, 104 BPM, playful "
            "aristocratic string pizzicato melody starting immediately on beat one with bright warm "
            "acoustic piano chords, crisp light brushed snare pulse, and elegant upright bass groove. "
            "Clever, witty, joyful high-society gallery vibe, infectious rhythmic bounce, ultra-clean "
            "modern studio production, strictly instrumental only, no vocals, no voice, no singing."
        ),
    },
    {
        "id": "r03_cinematic_wall_drop",
        "prompt": (
            "Dramatic modern luxury cinema commercial instrumental soundtrack, 98 BPM, begins with an "
            "immediate resonant solo piano motif and subtle rising string tension for the first 2.4 seconds, "
            "then blooms boldly on the beat into warm cinematic strings, deep warm cello sub-pulse, "
            "and luminous piano arpeggios in F major. Goosebump emotional elevation with modern editorial "
            "momentum, crystal-clear acoustic mastering, strictly instrumental only, no vocals, no choir."
        ),
    },
]


def gen_one(tr: dict) -> tuple[str, bool, str]:
    tid = tr["id"]
    out_wav = AUDIO_DIR / f"{tid}_48k.wav"
    raw_p = AUDIO_DIR / f"{tid}.raw_lyria"
    if out_wav.exists() and out_wav.stat().st_size > 400_000:
        return tid, True, f"cached ({out_wav.stat().st_size // 1024} KB)"

    url = f"https://generativelanguage.googleapis.com/v1beta/models/lyria-3.5:generateContent?key={API_KEY}"
    payload = {
        "contents": [{"parts": [{"text": tr["prompt"]}]}],
        "generationConfig": {"responseModalities": ["AUDIO", "TEXT"]},
    }
    req = urllib.request.Request(
        url, data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"}, method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=180) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        b64 = None
        for cand in data.get("candidates", []):
            for part in cand.get("content", {}).get("parts", []):
                if "inlineData" in part and part["inlineData"].get("data"):
                    b64 = part["inlineData"]["data"]
                    break
        if not b64:
            return tid, False, f"no inlineData: {str(data)[:220]}"
        raw_p.write_bytes(base64.b64decode(b64))
        res = subprocess.run(
            [FFMPEG, "-y", "-i", str(raw_p), "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(out_wav)],
            capture_output=True, text=True,
        )
        if res.returncode != 0 or not out_wav.exists():
            return tid, False, res.stderr[-220:]
        return tid, True, f"OK ({out_wav.stat().st_size // 1024} KB)"
    except Exception as e:
        return tid, False, str(e)


def main():
    print("=== Generating 3 High-Hook Lyria 3.5 Cold-Traffic Instrumental Tracks ===", flush=True)
    with ThreadPoolExecutor(max_workers=3) as ex:
        futs = {ex.submit(gen_one, t): t["id"] for t in TRACKS}
        for fut in as_completed(futs):
            tid, ok, msg = fut.result()
            print(f"  [{'PASS' if ok else 'FAIL'}] {tid}: {msg}", flush=True)


if __name__ == "__main__":
    main()
