#!/usr/bin/env python3
"""
Pipeline completo de mídia autoral do Atelier by Malta · Edição Renascença:
1. Gera todas as imagens autorais com Nano Banana Pro (gemini-3-pro-image)
2. Gera edições encadeadas (--edit) para Antes/Depois fiel e Dia/Noite
3. Gera 2 vídeos cinematográficos autorais com Gemini Omni Flash (gemini-omni-1.2-flash)
4. Extrai exatamente 240 frames WebP (1280x720) de cada vídeo para scroll-scrubbing 60fps
"""
import concurrent.futures
import os
import subprocess
import sys
import time
import imageio_ffmpeg

ROOT = "/Users/stalotech/Desktop/malta"
NANOBANANA = os.path.expanduser("~/.claude/skills/nano-banana/scripts/nanobanana.py")
VEO = os.path.expanduser("~/.claude/skills/veo3/scripts/veo.py")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
IMAGE_MODEL = "gemini-3-pro-image"
VIDEO_MODEL = "gemini-omni-1.2-flash"

def run_nb(name, prompt, out_rel, aspect="3:4", edits=None, size="2K"):
    out_path = os.path.join(ROOT, out_rel)
    if os.path.exists(out_path) and os.path.getsize(out_path) > 20000:
        print(f"[SKIP] {name} já existe ({out_rel})")
        return (name, True, out_path)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    cmd = [
        sys.executable, NANOBANANA, prompt,
        "--model", IMAGE_MODEL,
        "--out", out_path,
        "--aspect", aspect,
        "--size", size,
    ]
    for e in (edits or []):
        cmd += ["--edit", os.path.join(ROOT, e)]
    for attempt in range(1, 4):
        t0 = time.time()
        print(f"[IMG] Gerando {name} (tentativa {attempt})...")
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode == 0 and os.path.exists(out_path) and os.path.getsize(out_path) > 10000:
            print(f"[OK] {name} salvo em {out_rel} ({int(time.time()-t0)}s)")
            return (name, True, out_path)
        print(f"[WARN] {name} falhou ({r.returncode}): {r.stderr[:240]} {r.stdout[:240]}")
        time.sleep(3 * attempt)
    return (name, False, out_path)

def run_video(name, prompt, out_rel, start_rel, end_rel=None, duration="10s"):
    out_path = os.path.join(ROOT, out_rel)
    if os.path.exists(out_path) and os.path.getsize(out_path) > 500000:
        print(f"[SKIP] Vídeo {name} já existe ({out_rel})")
        return (name, True, out_path)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    cmd = [
        sys.executable, VEO, prompt,
        "--model", VIDEO_MODEL,
        "--out", out_path,
        "--image", os.path.join(ROOT, start_rel),
        "--aspect", "16:9",
        "--duration", duration,
        "--resolution", "1080p",
        "--negative", "text, watermark, logos, fast cuts, jump cuts, morphing artifacts, deformed faces, uncanny smiles, shaky camera"
    ]
    if end_rel and os.path.exists(os.path.join(ROOT, end_rel)):
        cmd += ["--last-image", os.path.join(ROOT, end_rel)]
    for attempt in range(1, 3):
        t0 = time.time()
        print(f"[VID] Gerando {name} com {VIDEO_MODEL} (tentativa {attempt})...")
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode == 0 and os.path.exists(out_path) and os.path.getsize(out_path) > 200000:
            print(f"[OK] Vídeo {name} salvo em {out_rel} ({int(time.time()-t0)}s)")
            return (name, True, out_path)
        print(f"[WARN] Vídeo {name} falhou: {r.stderr[:300]} {r.stdout[:300]}")
        time.sleep(5)
    return (name, False, out_path)

def extract_frames(video_rel, out_dir_rel, target_frames=240):
    video_path = os.path.join(ROOT, video_rel)
    out_dir = os.path.join(ROOT, out_dir_rel)
    os.makedirs(out_dir, exist_ok=True)
    existing = [f for f in os.listdir(out_dir) if f.endswith(".webp")]
    if len(existing) >= target_frames:
        print(f"[SKIP] {out_dir_rel} já possui {len(existing)} frames WebP")
        return True
    if not os.path.exists(video_path):
        print(f"[ERR] Vídeo não encontrado para extração: {video_path}")
        return False

    # Descobre duração exata via cv2
    import cv2
    cap = cv2.VideoCapture(video_path)
    fps_orig = cap.get(cv2.CAP_PROP_FPS) or 24.0
    frame_count = cap.get(cv2.CAP_PROP_FRAME_COUNT) or 240.0
    duration = max(frame_count / fps_orig, 1.0)
    cap.release()
    target_fps = target_frames / duration
    print(f"[FRAMES] Extraindo {target_frames} frames WebP de {video_rel} (dur={duration:.2f}s, fps={target_fps:.3f})...")

    # Limpa antigos
    for f in existing:
        os.remove(os.path.join(out_dir, f))

    pattern = os.path.join(out_dir, "frame_%04d.webp")
    cmd = [
        FFMPEG, "-y", "-i", video_path,
        "-vf", f"fps={target_fps:.4f},scale=1280:720:flags=lanczos",
        "-vframes", str(target_frames),
        "-c:v", "libwebp", "-quality", "78", "-compression_level", "4",
        pattern
    ]
    r = subprocess.run(cmd, capture_output=True, text=True)
    frames = sorted([f for f in os.listdir(out_dir) if f.endswith(".webp")])
    print(f"[OK] Extraídos {len(frames)} frames em {out_dir_rel} (exit={r.returncode})")
    return len(frames) >= 200

def main():
    # LOTE 1: Keyframes base + 8 Grandes Mestres + Fotos Demo Base + Sala Dia
    batch1 = [
        (
            "hero_start",
            "Wide cinematic architectural photograph inside a grand European fine-art museum gallery at golden hour, dark muted olive-charcoal matte walls (#292919), warm sunbeams streaming diagonally across parquet wood floors, centered in the distance on the far wall hangs a monumental ornate antique gold baroque framed oil painting of a refined romantic couple, serene atmospheric quiet luxury, 35mm cinema lens, rich chiaroscuro lighting, no people, no text, no watermark.",
            "public/assets/hero_start.png",
            "16:9",
            "2K",
        ),
        (
            "hero_end",
            "Medium-close museum cinema photograph focused directly on a monumental ornate antique gold baroque arabesque framed classical oil painting hanging centered on a dark muted olive-charcoal museum wall (#292919), inside the gold frame is an exquisite Rembrandt-inspired oil portrait of an elegant romantic Brazilian couple in warm golden chiaroscuro lighting with thick visible impasto brushstrokes and poised serene expression lips closed, warm 85-degree gallery spotlight illuminating the sculpted gilded frame and canvas texture, zero text, zero watermark.",
            "public/assets/hero_end.png",
            "16:9",
            "2K",
        ),
        (
            "alchemy_start",
            "Extreme macro cinema photograph at 85-degree grazing side rake light revealing thick 3D oil painting impasto brushstrokes of rich antique gold ochre, deep ultramarine blue, warm burnt sienna, and luminous ivory on fine linen museum canvas, microscopic paint ridges casting tiny tactile shadows, deep chiaroscuro luxury craft aesthetic, 100mm macro cinema lens T2.0, no text, no watermark.",
            "public/assets/alchemy_start.png",
            "16:9",
            "2K",
        ),
        (
            "alchemy_end",
            "Cinematic studio close-up of a finished fine-art oil portrait of a serene couple set inside a thick sculpted 4cm antique gold arabesque museum frame resting upright against a dark charcoal-olive gallery wall, warm dramatic grazing light revealing both the textured oil brushstrokes on linen canvas and the hand-carved gilded baroque frame corner, shallow depth of field, quiet luxury atelier atmosphere, no text.",
            "public/assets/alchemy_end.png",
            "16:9",
            "2K",
        ),
        # 8 GRANDES MESTRES (3:4 vertical de museu)
        (
            "master_vangogh",
            "Museum-grade oil painting portrait of an affectionate young Brazilian couple standing close together in three-quarter view with poised serene warm expression lips closed, painted strictly in the unmistakable post-impressionist style of Vincent van Gogh, thick swirling impasto brushstrokes, luminous cobalt blue and swirling golden starlight sky behind them, rich ochre and emerald accents, textured woven linen canvas visible, fine art masterpiece, no frame border, no text.",
            "public/assets/masters/vangogh.png",
            "3:4",
            "2K",
        ),
        (
            "master_rembrandt",
            "Museum-grade baroque oil painting portrait of a distinguished dignified father in his late 50s in three-quarter view, poised stoic warm expression lips closed, painted strictly in the unmistakable chiaroscuro mastery of Rembrandt van Rijn, dramatic golden triangle spotlight illuminating his face and silver-flecked beard against a deep velvety umber-black background, thick painterly impasto highlights, Dutch Golden Age masterpiece on linen canvas, no text.",
            "public/assets/masters/rembrandt.png",
            "3:4",
            "2K",
        ),
        (
            "master_davinci",
            "High Renaissance oil-on-wood masterpiece portrait of an elegant young woman in gentle three-quarter view with enigmatic serene poised expression lips closed, painted strictly in the unmistakable sfumato technique of Leonardo da Vinci, ultra-soft smoky tonal transitions, warm amber glazes, subtle atmospheric Tuscan valley landscape in soft hazy distance, fine craquelure museum patina, timeless Renaissance beauty, no text.",
            "public/assets/masters/davinci.png",
            "3:4",
            "2K",
        ),
        (
            "master_monet",
            "French Impressionist oil painting masterpiece of a happy family (parents and young daughter) standing together in a sunlit blooming garden beside a tranquil lily pond, painted strictly in the unmistakable impressionist brushwork of Claude Monet, dappled golden sunlight, broken pastel strokes of lavender, soft rose, sunlit emerald, and warm cream, shimmering atmospheric light on textured canvas, no text.",
            "public/assets/masters/monet.png",
            "3:4",
            "2K",
        ),
        (
            "master_vermeer",
            "Dutch Golden Age oil painting portrait of a poised young woman turning gently toward a tall leaded glass window in soft morning daylight, serene expression lips closed, painted strictly in the unmistakable luminous style of Johannes Vermeer, rich natural ultramarine blue silk drapery, warm lemon-ochre velvet accents, pearl-like specular highlights, quiet domestic museum intimacy on fine canvas, no text.",
            "public/assets/masters/vermeer.png",
            "3:4",
            "2K",
        ),
        (
            "master_klimt",
            "Viennese Art Nouveau masterpiece painting of a romantic couple embracing gently with eyes peacefully closed and serene faces, painted strictly in the unmistakable Golden Phase style of Gustav Klimt, shimmering real gold leaf mosaic patterns, intricate geometric bronze and gilded spirals enveloping their robes, warm luminous skin tones contrasting with ornate metallic gold leaf texture, fine art museum quality, no text.",
            "public/assets/masters/klimt.png",
            "3:4",
            "2K",
        ),
        (
            "master_caravaggio",
            "Dramatic Italian Baroque tenebrist oil painting portrait of a noble couple illuminated by a single intense diagonal shaft of warm candlelight cutting through deep obsidian darkness, painted strictly in the unmistakable style of Caravaggio, hyper-realistic sculptural drapery in deep crimson and antique gold, profound emotional gravity, poised expressions lips closed, museum masterpiece, no text.",
            "public/assets/masters/caravaggio.png",
            "3:4",
            "2K",
        ),
        (
            "master_renoir",
            "Warm luminous French Impressionist oil portrait of a joyful young child holding wildflowers in a sunlit Parisian garden, gentle soft expression lips closed, painted strictly in the unmistakable warm poetic style of Pierre-Auguste Renoir, feathery brushwork, glowing peach and rose skin tones, dappled warm golden afternoon light through foliage, museum canvas texture, no text.",
            "public/assets/masters/renoir.png",
            "3:4",
            "2K",
        ),
        # FOTOS DEMO BASE + SALA
        (
            "demo_couple_photo",
            "Authentic candid smartphone portrait photograph of an attractive real Brazilian couple in their early 30s standing close together outdoors at warm golden sunset, looking warmly toward camera with gentle natural closed-lip smile, wearing casual modern linen shirt and terracotta dress, soft natural daylight, genuine amateur iPhone photography aesthetic, crisp faces, vertical 3:4 portrait, no text.",
            "public/assets/demos/couple_photo.png",
            "3:4",
            "2K",
        ),
        (
            "demo_pet_photo",
            "Authentic candid smartphone photograph of a handsome golden retriever dog sitting politely on a living room rug looking calmly at the camera with bright expressive eyes and mouth closed, warm natural window daylight, realistic home background softly out of focus, vertical 3:4 portrait, no text.",
            "public/assets/demos/pet_photo.png",
            "3:4",
            "2K",
        ),
        (
            "room_wall_day",
            "Architectural interior photograph of an upscale minimalist Brazilian living room straight-on facing a wide clean matte warm limestone-beige accent wall, a sleek 180cm oatmeal linen modern sofa centered against the lower third of the wall, subtle oak side table and ceramic vase, soft natural afternoon sunlight from a left window, completely empty clean wall space above the sofa ready for hanging framed art, straight frontal architectural elevation view, no artwork on wall, no text.",
            "public/assets/room_wall_day.png",
            "16:9",
            "2K",
        ),
    ]

    print("=== FASE 1: Gerando 15 imagens-base em paralelo (Nano Banana Pro) ===")
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex:
        futs = [ex.submit(run_nb, n, p, o, a, None, s) for (n, p, o, a, s) in batch1]
        for f in concurrent.futures.as_completed(futs):
            print("  ->", f.result()[0], "OK" if f.result()[1] else "FAIL")

    # FASE 2: Edições encadeadas (--edit) + 2 Vídeos Gemini Omni Flash TUDO EM PARALELO!
    batch2_edits = [
        (
            "demo_couple_rembrandt",
            "Transform the exact same couple from this photograph—preserving their exact facial features, likeness, hair, and pose—into a museum-grade 17th-century Dutch Golden Age oil painting in the unmistakable style of Rembrandt van Rijn. Dramatic golden chiaroscuro lighting, rich dark umber studio background, timeless dark velvet and linen classical attire, thick visible impasto oil brushstrokes on fine linen canvas. No frame border, no text.",
            "public/assets/demos/couple_rembrandt.png",
            "3:4",
            ["public/assets/demos/couple_photo.png"],
            "2K",
        ),
        (
            "demo_couple_vangogh",
            "Transform the exact same couple from this photograph—preserving their exact facial features, likeness, hair, and pose—into a museum-grade post-impressionist oil painting in the unmistakable style of Vincent van Gogh. Swirling vibrant impasto brushstrokes, luminous starry cobalt blue and golden ochre sky behind them, expressive textured oil paint ridges on woven canvas. No frame border, no text.",
            "public/assets/demos/couple_vangogh.png",
            "3:4",
            ["public/assets/demos/couple_photo.png"],
            "2K",
        ),
        (
            "demo_couple_klimt",
            "Transform the exact same couple from this photograph—preserving their exact facial features, likeness, hair, and pose—into a museum-grade Viennese Art Nouveau Golden Phase painting in the unmistakable style of Gustav Klimt. Luminous warm painterly faces surrounded by intricate shimmering gold leaf mosaic patterns, decorative gilded spirals and warm bronze ornamentation. No frame border, no text.",
            "public/assets/demos/couple_klimt.png",
            "3:4",
            ["public/assets/demos/couple_photo.png"],
            "2K",
        ),
        (
            "demo_pet_oil",
            "Transform the exact same golden retriever dog from this photograph—preserving its exact face, fur tone, and expression—into a regal 17th-century royal baroque oil painting portrait in the style of Rembrandt. Dressed in a richly embroidered deep burgundy velvet noble cape with antique gold trim and lace collar against a dark chiaroscuro gallery background, thick oil impasto brushstrokes on fine canvas. No frame border, no text.",
            "public/assets/demos/pet_oil.png",
            "3:4",
            ["public/assets/demos/pet_photo.png"],
            "2K",
        ),
        (
            "room_wall_night",
            "Keep the exact same minimalist Brazilian living room, sofa, camera framing, and completely empty wall above the sofa from this photograph, but transform the lighting into a warm intimate evening atmosphere at 22:00: soft amber warm gallery spotlighting gently washing the empty center wall from above, cozy table lamp glow casting warm shadows, moody quiet luxury nighttime ambiance, no artwork on wall, no text.",
            "public/assets/room_wall_night.png",
            "16:9",
            ["public/assets/room_wall_day.png"],
            "2K",
        ),
    ]

    video_jobs = [
        (
            "hero_scroll",
            "One single continuous ultra-smooth cinematic slow dolly-in forward glide through the grand dark olive museum gallery toward the ornate antique gold framed oil painting on the far wall. Golden afternoon sunbeams gently shimmer across the gilded baroque frame and textured oil brushstrokes as the camera steadily approaches until the framed masterpiece fills the screen. Single forward camera vector, museum stillness, 35mm anamorphic cinema look, zero cuts.",
            "media_raw/hero_scroll.mp4",
            "public/assets/hero_start.png",
            "public/assets/hero_end.png",
            "10s",
        ),
        (
            "alchemy_scroll",
            "One single continuous ultra-smooth slow cinematic macro dolly-out pull-back starting from extreme close-up of gleaming 3D oil impasto brushstrokes in warm gold and deep ultramarine under 85-degree grazing museum light, gliding steadily backward to reveal the sculpted antique gold arabesque frame and the complete fine-art oil portrait resting against a dark charcoal-olive gallery wall. Single backward camera vector, silky smooth motion, zero cuts.",
            "media_raw/alchemy_scroll.mp4",
            "public/assets/alchemy_start.png",
            "public/assets/alchemy_end.png",
            "10s",
        ),
    ]

    print("=== FASE 2: Rodando 5 edições (--edit) + 2 vídeos Omni Flash em paralelo ===")
    with concurrent.futures.ThreadPoolExecutor(max_workers=7) as ex:
        futs = []
        for (n, p, o, a, e, s) in batch2_edits:
            futs.append(ex.submit(run_nb, n, p, o, a, e, s))
        for (n, p, o, st, en, d) in video_jobs:
            futs.append(ex.submit(run_video, n, p, o, st, en, d))
        for f in concurrent.futures.as_completed(futs):
            print("  ->", f.result()[0], "OK" if f.result()[1] else "FAIL")

    print("=== FASE 3: Extraindo 240 frames WebP de cada vídeo ===")
    extract_frames("media_raw/hero_scroll.mp4", "public/frames/hero", 240)
    extract_frames("media_raw/alchemy_scroll.mp4", "public/frames/alchemy", 240)
    print("=== PIPELINE COMPLETO FINALIZADO ===")

if __name__ == "__main__":
    main()
