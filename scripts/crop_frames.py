#!/usr/bin/env python3
"""Cắt bỏ nền/sleeve quanh ảnh gallery, giữ khung ảnh + dòng tên.

Dùng OpenCV GrabCut để tách tờ ảnh/trang giấy khỏi nền, sau đó:
- thay-co: giữ nguyên phần tờ ảnh (kể cả khung trắng + tên in dưới),
  tự nới mép dưới nếu phát hiện dải chữ trắng nằm ngoài vùng GrabCut.
- luu-but: giữ nguyên trang vở (khung hoa văn), bỏ nền xung quanh.

Chạy bằng Python 3.12 (có opencv-python-headless + numpy):
  py -3.12 scripts/crop_frames.py --preview 10    # xuất mẫu, không ghi đè
  py -3.12 scripts/crop_frames.py --apply         # ghi đè ảnh gốc + thumb
"""
from __future__ import annotations

import argparse
import glob
import os
import sys

import cv2
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "img")
GROUPS = ("thay-co", "luu-but")
MAX_SIDE = 600

# Ảnh GrabCut tách chưa sạch (còn dính sleeve/nền) — crop tay theo tỉ lệ (x0, y0, x1, y1).
MANUAL_BOXES = {
    "thay-co/tc-20": (0.218, 0.181, 0.795, 0.791),
}

# Ảnh đã được cắt sẵn (chỉ còn viền khung đỏ ngoài cùng) — chỉ gọt viền khung, không GrabCut.
PRE_CROPPED = {
    f"thay-co/tc-{n:02d}" for n in (33, 34, 35, 36, 37, 38, *range(46, 62))
}


def trim_frame(img: np.ndarray) -> np.ndarray:
    """Gọt viền khung đỏ/mận ngoài cùng của ảnh đã cắt sẵn, giữ dải tên."""
    h, w = img.shape[:2]
    b, g, r = cv2.split(img.astype(np.int16))
    red = (r - (g + b) // 2) > 40

    def run(profile: np.ndarray, limit: int, thresh: float = 0.55) -> int:
        limit = max(2, min(len(profile), limit))
        i = 0
        while i < limit and profile[i] > thresh:
            i += 1
        return i

    lim_x = max(3, int(w * 0.15))
    lim_y = max(3, int(h * 0.15))
    col, row = red.mean(axis=0), red.mean(axis=1)
    left, right = run(col, lim_x), run(col[::-1], lim_x)
    top, bottom = run(row, lim_y), run(row[::-1], lim_y)
    pad = 4
    x0, y0 = left + pad, top + pad
    x1, y1 = w - right - pad, h - bottom - pad
    if x1 - x0 < w * 0.6 or y1 - y0 < h * 0.6:
        return img
    return img[max(0, y0):min(h, y1), max(0, x0):min(w, x1)]


def grabcut_box(img: np.ndarray) -> tuple[int, int, int, int] | None:
    """Tách vật thể chính (tờ ảnh/trang) bằng GrabCut, trả bbox theo ảnh gốc."""
    h, w = img.shape[:2]
    scale = MAX_SIDE / max(h, w)
    small = cv2.resize(img, (max(1, int(w * scale)), max(1, int(h * scale))))
    sh, sw = small.shape[:2]

    mask = np.zeros((sh, sw), np.uint8)
    bgd = np.zeros((1, 65), np.float64)
    fgd = np.zeros((1, 65), np.float64)
    rect = (int(sw * 0.03), int(sh * 0.03), int(sw * 0.94), int(sh * 0.94))
    cv2.grabCut(small, mask, rect, bgd, fgd, 5, cv2.GC_INIT_WITH_RECT)

    fg = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 1, 0).astype(np.uint8)
    n, _, stats, _ = cv2.connectedComponentsWithStats(fg, 8)
    best = None
    for i in range(1, n):
        x, y, bw, bh, area = [int(v) for v in stats[i]]
        if area < sh * sw * 0.10:
            continue
        # bỏ component dính kín 4 mép (thường là nền)
        if x <= 1 and y <= 1 and x + bw >= sw - 1 and y + bh >= sh - 1:
            continue
        if best is None or area > best[4]:
            best = (x, y, bw, bh, area)
    if best is None:
        return None
    x, y, bw, bh, _ = best
    return (
        max(0, int(x / scale)),
        max(0, int(y / scale)),
        min(w, int((x + bw) / scale)),
        min(h, int((y + bh) / scale)),
    )


def bottom_margin_is_caption(img: np.ndarray, box, max_extend_ratio=0.09) -> int:
    """Nếu ngay dưới bbox là dải trắng khác màu nền (dòng tên), nới đáy tới hết dải."""
    h, w = img.shape[:2]
    x0, y0, x1, y1 = box
    # màu nền ước lượng từ góc trên
    patch = max(3, int(min(w, h) * 0.02))
    corners = np.concatenate([
        img[0:patch, 0:patch].reshape(-1, 3),
        img[0:patch, w - patch:w].reshape(-1, 3),
    ])
    bg = np.median(corners, axis=0)

    limit = min(h, y1 + int(h * max_extend_ratio))
    last = y1
    for yy in range(y1, limit):
        row = img[yy, x0:x1].reshape(-1, 3).astype(np.float32)
        bright = float(np.mean(row.mean(axis=1)))
        dist = float(np.mean(np.linalg.norm(row - bg, axis=1)))
        # dải tên: nền sáng + khác màu nền đáng kể
        if bright > 165 and dist > 22:
            last = yy + 1
        elif yy > last + 2:
            break
    return last


def crop_one(path: str, group: str):
    img = cv2.imread(path)
    if img is None:
        return None
    h, w = img.shape[:2]

    key = f"{group}/{os.path.splitext(os.path.basename(path))[0]}"
    if key in PRE_CROPPED:
        return trim_frame(img)
    manual = MANUAL_BOXES.get(key)
    if manual:
        x0, y0, x1, y1 = (
            int(w * manual[0]),
            int(h * manual[1]),
            int(w * manual[2]),
            int(h * manual[3]),
        )
        pad = max(2, int(w * 0.004))
        return img[max(0, y0 - pad):min(h, y1 + pad), max(0, x0 - pad):min(w, x1 + pad)]

    if group == "luu-but":
        # Trang vở đã kín khung: chỉ bỏ lề ngoài, tránh cắt mất chữ.
        x0, y0 = int(w * 0.012), int(h * 0.008)
        x1, y1 = int(w * 0.988), int(h * 0.992)
        return img[y0:y1, x0:x1]

    box = grabcut_box(img)
    if box is None:
        # fallback: bỏ lề nhẹ
        box = (int(w * 0.02), int(h * 0.015), int(w * 0.98), int(h * 0.985))

    x0, y0, x1, y1 = box
    # nới đáy nếu dòng tên bị GrabCut cắt
    y1 = max(y1, bottom_margin_is_caption(img, box))
    # đảm bảo không cắt mất viền trắng quanh ảnh
    px = max(2, int(w * 0.004))
    py = max(2, int(h * 0.003))

    x0 = max(0, x0 - px)
    y0 = max(0, y0 - py)
    x1 = min(w, x1 + px)
    y1 = min(h, y1 + py)
    return img[y0:y1, x0:x1]


def save_webp(img: np.ndarray, path: str, quality: int = 88):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    ok = cv2.imwrite(path, img, [cv2.IMWRITE_WEBP_QUALITY, quality])
    if not ok:
        raise RuntimeError(f"Không ghi được {path}")


def process(group: str, out_dir: str | None, apply: bool, limit: int | None):
    files = sorted(
        f for f in glob.glob(os.path.join(ROOT, group, "*.webp")) if "-thumb" not in f
    )
    if limit:
        files = files[:limit]
    ok = 0
    for f in files:
        cropped = crop_one(f, group)
        if cropped is None:
            print("  bỏ qua (không đọc được):", f)
            continue
        if apply:
            save_webp(cropped, f)
            th = cropped.copy()
            scale = 300 / max(th.shape[:2])
            th = cv2.resize(th, (max(1, int(th.shape[1] * scale)), max(1, int(th.shape[0] * scale))), interpolation=cv2.INTER_AREA)
            save_webp(th, f.replace(".webp", "-thumb.webp"), quality=80)
        else:
            dest = os.path.join(out_dir, group, os.path.basename(f))
            save_webp(cropped, dest)
        ok += 1
    print(f"{group}: {ok}/{len(files)} ảnh")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--preview", type=int, metavar="N")
    ap.add_argument("--group", choices=GROUPS)
    args = ap.parse_args()
    if not args.apply and not args.preview:
        ap.error("chọn --apply hoặc --preview N")
    groups = (args.group,) if args.group else GROUPS
    out = os.path.join(ROOT, "_crop_preview") if not args.apply else None
    for g in groups:
        process(g, out, args.apply, args.preview)
    print("Xong.", "Đã ghi đè ảnh gốc." if args.apply else f"Mẫu tại {out}")


if __name__ == "__main__":
    main()
