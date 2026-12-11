#!/usr/bin/env python3
"""
Stage 4 V6B — Compositing 4K UHD Sub-Pixel com Planar Tracking (OpenCV Homography)
Troca as 4 pinturas 4K do EXATO MESMO CASAL (Rembrandt -> Van Gogh -> Klimt -> Monet)
exatamente nos 3 cliques reais dele no celular (f052, f126, f188) no vídeo 4K com
grafite 'Atelier By Malta' e estátua de jaqueta bomber + Juliet + fones!
"""
import json
import os
import subprocess
import time
import cv2
import imageio_ffmpeg
import numpy as np
from PIL import Image

ROOT = "/Users/stalotech/Desktop/malta"
RAW_MP4 = os.path.join(ROOT, "media_raw/hero_v6d_live_4k_raw.mp4")
PDIR = os.path.join(ROOT, "media_raw/v6_paintings")
OUT_MP4 = os.path.join(ROOT, "public/videos/hero_v6d_4k.mp4")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

# Frames exatos auditados no grid de 20 frames (instante exato de cada clique no celular!)
TAP_1 = 52   # 2.17s -> Van Gogh
TAP_2 = 125  # 5.21s -> Gustav Klimt
TAP_3 = 186  # 7.75s -> Claude Monet
TRANS_FRAMES = 10  # ~0.42s onda de luz/pincelada saindo da direção do celular!

def load_painting(fn, target_w, target_h):
    bgr = cv2.imread(os.path.join(PDIR, fn), cv2.IMREAD_COLOR)
    if bgr is None:
        raise FileNotFoundError(fn)
    return cv2.resize(bgr, (target_w, target_h), interpolation=cv2.INTER_LANCZOS4)

def main():
    t0 = time.time()
    rect_info = json.load(open(os.path.join(PDIR, "inner_rect.json")))
    cap = cv2.VideoCapture(RAW_MP4)
    W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = cap.get(cv2.CAP_PROP_FPS) or 24.0
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    print(f"Input V6B 4K: {W}x{H} @ {fps}fps ({total} frames)")

    sx = W / rect_info["W"]
    sy = H / rect_info["H"]
    x1 = rect_info["ix1"] * sx
    y1 = rect_info["iy1"] * sy
    x2 = rect_info["ix2"] * sx
    y2 = rect_info["iy2"] * sy
    print(f"Frame 0 inner rect (4K): ({x1:.1f}, {y1:.1f}) -> ({x2:.1f}, {y2:.1f}) [{x2-x1:.1f}x{y2-y1:.1f}]")

    cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
    ok, f0_bgr = cap.read()
    assert ok

    TW, TH = W // 2, H // 2
    f0_gray = cv2.cvtColor(cv2.resize(f0_bgr, (TW, TH), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)

    # Máscara estritamente sobre o anel da moldura barroca dourada (rígida, altíssimo contraste)
    ring_mask = np.zeros((TH, TW), dtype=np.uint8)
    mx1, my1 = int(x1 * 0.5), int(y1 * 0.5)
    mx2, my2 = int(x2 * 0.5), int(y2 * 0.5)
    pad_out = 76
    cv2.rectangle(ring_mask, (max(0, mx1 - pad_out), max(0, my1 - pad_out)),
                  (min(TW - 1, mx2 + pad_out), min(TH - 1, my2 + pad_out)), 255, -1)
    cv2.rectangle(ring_mask, (mx1 + 4, my1 + 4), (mx2 - 4, my2 - 4), 0, -1)

    pts0 = cv2.goodFeaturesToTrack(f0_gray, maxCorners=360, qualityLevel=0.01, minDistance=8, mask=ring_mask)
    print(f"Tracking points on baroque gold frame: {len(pts0)}")

    corners_0 = np.array([[x1, y1], [x2, y1], [x2, y2], [x1, y2]], dtype=np.float32)
    tracked_corners = [corners_0.copy()]
    prev_gray = f0_gray
    curr_pts = pts0.copy()
    init_pts = pts0.copy()

    lk_params = dict(winSize=(25, 25), maxLevel=4,
                     criteria=(cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 30, 0.01))

    cap.set(cv2.CAP_PROP_POS_FRAMES, 1)
    for fi in range(1, total):
        ok, bgr = cap.read()
        if not ok:
            tracked_corners.append(tracked_corners[-1].copy())
            continue
        g = cv2.cvtColor(cv2.resize(bgr, (TW, TH), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
        nxt, st, _ = cv2.calcOpticalFlowPyrLK(prev_gray, g, curr_pts, None, **lk_params)
        back, st2, _ = cv2.calcOpticalFlowPyrLK(g, prev_gray, nxt, None, **lk_params)
        fb_err = np.linalg.norm(curr_pts - back, axis=2).ravel()
        good = (st.ravel() == 1) & (st2.ravel() == 1) & (fb_err < 1.2)

        if good.sum() >= 12:
            src_pts = (init_pts[good].reshape(-1, 2)) * 2.0
            dst_pts = (nxt[good].reshape(-1, 2)) * 2.0
            Hmat, _ = cv2.findHomography(src_pts, dst_pts, cv2.RANSAC, 2.5)
            if Hmat is not None:
                c_k = cv2.perspectiveTransform(corners_0.reshape(-1, 1, 2), Hmat).reshape(4, 2)
                tracked_corners.append(c_k)
            else:
                tracked_corners.append(tracked_corners[-1].copy())
            curr_pts = nxt[good].reshape(-1, 1, 2)
            init_pts = init_pts[good].reshape(-1, 1, 2)
        else:
            tracked_corners.append(tracked_corners[-1].copy())
        prev_gray = g

    tracked_corners = np.array(tracked_corners, dtype=np.float32)
    print(f"Tracking concluído ({len(tracked_corners)} frames, {len(curr_pts)} pontos sobreviventes) em {time.time()-t0:.1f}s")
    print("  Frame 0 corners:", np.round(tracked_corners[0], 1).tolist())
    print("  Frame 239 corners:", np.round(tracked_corners[-1], 1).tolist())

    kernel = cv2.getGaussianKernel(7, 1.4).ravel()
    smooth_corners = np.zeros_like(tracked_corners)
    for c_idx in range(4):
        for ax in range(2):
            sig = np.pad(tracked_corners[:, c_idx, ax], (3, 3), mode='edge')
            smooth_corners[:, c_idx, ax] = np.convolve(sig, kernel, mode='valid')

    PW, PH = 1200, 1512
    p_remb = load_painting("painting_01_rembrandt.png", PW, PH)
    p_vg   = load_painting("painting_02_vangogh.png",   PW, PH)
    p_kl   = load_painting("painting_03_klimt.png",     PW, PH)
    p_mo   = load_painting("painting_04_monet.png",     PW, PH)

    # Sombra física realista do rebaixo da moldura sob spot superior de galeria
    yy, xx = np.mgrid[0:PH, 0:PW].astype(np.float32)
    nx = xx / (PW - 1)
    ny = yy / (PH - 1)
    d_top   = np.clip(ny / 0.042, 0, 1)
    d_left  = np.clip(nx / 0.032, 0, 1)
    d_right = np.clip((1.0 - nx) / 0.032, 0, 1)
    d_bot   = np.clip((1.0 - ny) / 0.025, 0, 1)
    recess_shadow = (0.60 + 0.40 * d_top) * (0.74 + 0.26 * d_left) * (0.74 + 0.26 * d_right) * (0.82 + 0.18 * d_bot)
    # Spotlight quente sutil vindo do centro superior (igual ao spot da galeria!)
    spot = np.exp(-(((nx - 0.5) * 1.4) ** 2 + ((ny - 0.28) * 1.1) ** 2))
    lighting = (recess_shadow * (0.91 + 0.13 * spot))[:, :, None].astype(np.float32)

    def integrate(img_bgr):
        return np.clip(img_bgr.astype(np.float32) * lighting, 0, 255).astype(np.uint8)

    p_vg_g = integrate(p_vg)
    p_kl_g = integrate(p_kl)
    p_mo_g = integrate(p_mo)

    alpha_mask = np.ones((PH, PW), dtype=np.float32)
    b = 5
    for k in range(b):
        v = (k + 0.5) / b
        alpha_mask[k, :] = np.minimum(alpha_mask[k, :], v)
        alpha_mask[PH - 1 - k, :] = np.minimum(alpha_mask[PH - 1 - k, :], v)
        alpha_mask[:, k] = np.minimum(alpha_mask[:, k], v)
        alpha_mask[:, PW - 1 - k] = np.minimum(alpha_mask[:, PW - 1 - k], v)

    # Onda direcional saindo da direita-meio (exata direção do celular na mão dele!) para esquerda
    wave_field = (1.0 - nx) * 0.65 + np.abs(ny - 0.55) * 0.35
    rng = np.random.default_rng(77)
    noise_low = cv2.resize(rng.random((64, 48), dtype=np.float32), (PW, PH), interpolation=cv2.INTER_CUBIC)
    wave_field = np.clip(wave_field + (noise_low - 0.5) * 0.15, 0, 1)

    src_quad = np.array([[0, 0], [PW - 1, 0], [PW - 1, PH - 1], [0, PH - 1]], dtype=np.float32)

    def blend_wave(img_a, img_b, u):
        ue = 1.0 - (1.0 - u) ** 2.2
        front = ue * 1.24 - 0.12
        m = np.clip((front - wave_field) / 0.16, 0.0, 1.0)[:, :, None]
        crest = np.exp(-((wave_field - front) / 0.055) ** 2) * (1.0 - abs(u - 0.5) * 1.4)
        crest = np.clip(crest, 0.0, 1.0)[:, :, None]
        out = img_a.astype(np.float32) * (1.0 - m) + img_b.astype(np.float32) * m
        gold = np.array([135.0, 205.0, 250.0], dtype=np.float32)
        out = out + crest * gold * 0.34
        return np.clip(out, 0, 255).astype(np.uint8)

    def get_painting_for_frame(fi):
        if fi < TAP_1:
            return None
        if fi < TAP_1 + TRANS_FRAMES:
            return blend_wave(p_remb, p_vg_g, (fi - TAP_1 + 1) / float(TRANS_FRAMES))
        if fi < TAP_2:
            return p_vg_g
        if fi < TAP_2 + TRANS_FRAMES:
            return blend_wave(p_vg_g, p_kl_g, (fi - TAP_2 + 1) / float(TRANS_FRAMES))
        if fi < TAP_3:
            return p_kl_g
        if fi < TAP_3 + TRANS_FRAMES:
            return blend_wave(p_kl_g, p_mo_g, (fi - TAP_3 + 1) / float(TRANS_FRAMES))
        return p_mo_g

    # Streaming 4K UHD real (3840x2160, CRF 19, maxrate 20M, faststart -> ~22 MB, toca instantâneo!)
    os.makedirs(os.path.dirname(OUT_MP4), exist_ok=True)
    ff_cmd = [
        FFMPEG, "-y",
        "-f", "rawvideo", "-vcodec", "rawvideo",
        "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", f"{fps:.3f}",
        "-i", "-",
        "-an",
        "-vf", "crop=3584:2016:128:0,scale=3840:2160:flags=lanczos,unsharp=lx=3:ly=3:la=0.28:cx=3:cy=3:ca=0.00",
        "-c:v", "libx264", "-profile:v", "high", "-level", "5.1",
        "-preset", "fast", "-crf", "19",
        "-maxrate", "20M", "-bufsize", "40M",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        OUT_MP4
    ]
    proc = subprocess.Popen(ff_cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)

    cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
    qa_indices = [0, 48, 56, 75, 118, 130, 152, 182, 192, 210, 226, 239]
    qa_frames = {}

    for fi in range(total):
        ok, frame = cap.read()
        if not ok:
            break

        paint = get_painting_for_frame(fi)
        if paint is not None:
            dst_quad = smooth_corners[fi]
            cx, cy = dst_quad.mean(axis=0)
            dst_exp = dst_quad + np.sign(dst_quad - np.array([cx, cy])) * 2.5

            bx1 = max(0, int(np.floor(dst_exp[:, 0].min())) - 4)
            by1 = max(0, int(np.floor(dst_exp[:, 1].min())) - 4)
            bx2 = min(W, int(np.ceil(dst_exp[:, 0].max())) + 4)
            by2 = min(H, int(np.ceil(dst_exp[:, 1].max())) + 4)
            bw, bh = bx2 - bx1, by2 - by1

            dst_local = dst_exp - np.array([bx1, by1], dtype=np.float32)
            H_local = cv2.getPerspectiveTransform(src_quad, dst_local)
            warped = cv2.warpPerspective(paint, H_local, (bw, bh), flags=cv2.INTER_LANCZOS4)
            w_mask = cv2.warpPerspective(alpha_mask, H_local, (bw, bh), flags=cv2.INTER_LINEAR)[:, :, None]

            roi = frame[by1:by2, bx1:bx2].astype(np.float32)
            blended = roi * (1.0 - w_mask) + warped.astype(np.float32) * w_mask
            frame[by1:by2, bx1:bx2] = np.clip(blended, 0, 255).astype(np.uint8)

        if fi in qa_indices:
            qa_frames[fi] = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

        proc.stdin.write(frame.tobytes())

    cap.release()
    proc.stdin.close()
    err = proc.stderr.read().decode(errors="ignore")
    rc = proc.wait()
    sz = os.path.getsize(OUT_MP4) if os.path.exists(OUT_MP4) else 0
    print(f"=== V6B COMPOSITING 4K FINALIZADO ({time.time()-t0:.1f}s) | {OUT_MP4} ({sz/1e6:.2f} MB, exit={rc}) ===")
    if rc != 0:
        print(err[-400:])

    qa = Image.new("RGB", (4 * 420, 3 * 236), (25, 24, 20))
    for i, fi in enumerate(qa_indices):
        if fi in qa_frames:
            im_f = Image.fromarray(qa_frames[fi])
            im_f.thumbnail((420, 236), Image.Resampling.LANCZOS)
            r_idx, c_idx = divmod(i, 4)
            qa.paste(im_f, (c_idx * 420, r_idx * 236))
    qa.save(os.path.join(ROOT, "media_raw/qa_v6b_composited_4k_grid.jpg"), quality=90)
    print("QA grid compositado salvo: media_raw/qa_v6b_composited_4k_grid.jpg")

if __name__ == "__main__":
    main()
