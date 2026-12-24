#!/usr/bin/env python3
"""
Generates 3 distinct original instrumental soundtracks via Google Lyria 3.5
for Atelier by Malta's 3 silent/music-only 9:16 Meta Reels creatives.
Strictly instrumental (ZERO vocals, ZERO narration), mastered to 48kHz stereo WAV.
"""
import base64
import json
import subprocess
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
import imageio_ffmpeg

ROOT = Path("/Users/stalotech/Desktop/malta")
AUDIO_DIR = ROOT / "criativos/audio"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
API_KEY = Path("/Users/stalotech/.claude/gemini/api_key").read_text().strip()

TRACKS = [
    {
        "id": "v01_piano_cello_metamorphosis",
        "prompt": (
            "Intimate European museum cinema instrumental soundtrack, 72 BPM, warm felt upright piano "
            "playing a delicate poetic arpeggio in D major for the first 6 seconds, then blooming gently "
            "with a rich solo acoustic cello and airy chamber strings in a warm resonant concert hall. "
            "Minimalist contemporary classical quiet luxury elegance, deeply emotional, timeless, "
            "clean acoustic warmth, no drums, strictly instrumental only, no vocals, no voice, no choir."
        ),
    },
    {
        "id": "v02_neoclassical_strings_masters",
        "prompt": (
            "Refined neoclassical luxury gallery instrumental soundtrack, 96 BPM, crisp rhythmic "
            "chamber string pizzicato and stately grand piano chords with clear elegant musical accents "
            "every 2.5 seconds, building into lush warm Baroque-meets-modern strings in A minor to C major. "
            "High-fashion European exhibition cinema aesthetic (Cartier / Louvre campaign), crisp, "
            "sophisticated, uplifting momentum, strictly instrumental only, no vocals, no voice, no singing."
        ),
    },
    {
        "id": "v03_cello_harp_eternal_gift",
        "prompt": (
            "Deeply moving quiet-luxury heirloom cinema instrumental soundtrack, 68 BPM, tender solo "
            "wooden cello melody accompanied by delicate acoustic concert harp plucks and soft warm "
            "sustained string harmonics in G major. Intimate, nostalgic, heart-warming European art atelier "
            "atmosphere, silky dynamics, natural studio room resonance, no percussion, strictly instrumental "
            "only, no vocals, no voice, no humming."
        ),
    },
]


def generate_track(track: dict) -> tuple[str, bool, str]:
    tid = track["id"]
    out_wav = AUDIO_DIR / f"{tid}_48k.wav"
    raw_file = AUDIO_DIR / f"{tid}.raw_lyria"

    if out_wav.exists() and out_wav.stat().st_size > 500_000:
        return tid, True, f"cached ({out_wav.stat().st_size // 1024} KB)"

    url = f"https://generativelanguage.googleapis.com/v1beta/models/lyria-3.5:generateContent?key={API_KEY}"
    payload = {
        "contents": [{"parts": [{"text": track["prompt"]}]}],
        "generationConfig": {"responseModalities": ["AUDIO", "TEXT"]},
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=180) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        audio_b64 = None
        for cand in data.get("candidates", []):
            for part in cand.get("content", {}).get("parts", []):
                if "inlineData" in part and part["inlineData"].get("data"):
                    audio_b64 = part["inlineData"]["data"]
                    break
        if not audio_b64:
            return tid, False, f"no inlineData in Lyria response: {str(data)[:250]}"
        raw_file.write_bytes(base64.b64decode(audio_b64))
        cmd = [
            FFMPEG, "-y", "-i", str(raw_file),
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
            str(out_wav),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0 or not out_wav.exists():
            return tid, False, f"ffmpeg convert failed: {res.stderr[-250:]}"
        return tid, True, f"OK ({out_wav.stat().st_size // 1024} KB)"
    except Exception as e:
        return tid, False, str(e)


def main():
    print("=== Generating 3 Original Lyria 3.5 Instrumental Soundtracks ===", flush=True)
    with ThreadPoolExecutor(max_workers=3) as ex:
        futs = {ex.submit(generate_track, t): t["id"] for t in TRACKS}
        for fut in as_completed(futs):
            tid, ok, msg = fut.result()
            print(f"  [{'PASS' if ok else 'FAIL'}] {tid}: {msg}", flush=True)


if __name__ == "__main__":
    main()
