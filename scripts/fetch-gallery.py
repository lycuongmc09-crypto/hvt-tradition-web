# ---------------------------------------------------------------------------
# scripts/fetch-gallery.py
# Tải & tối ưu ảnh thư viện từ Google Drive về public/img/ (WebP).
#
# Cách dùng:
#   python scripts/fetch-gallery.py            # tải tất cả ảnh còn thiếu
#   python scripts/fetch-gallery.py --force    # tải lại toàn bộ
#
# Manifest (scripts/gallery-manifest.json) do script liệt kê thư mục Drive sinh ra:
#   { "id": "<drive file id>", "folder": "thay-co|luu-but", "n": 1,
#     "src": "/img/thay-co/tc-01.webp", "thumb": "...-thumb.webp" }
# Ảnh gốc KHÔNG được commit vào repo — chỉ bản WebP đã tối ưu.
# ---------------------------------------------------------------------------
import io
import json
import os
import ssl
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor

from PIL import Image

# Python đóng gói kèm Inkscape không có CA bundle đầy đủ; bỏ verify cho việc tải ảnh.
SSL_CTX = ssl._create_unverified_context()

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(ROOT, "scripts", "gallery-manifest.json")
FORCE = "--force" in sys.argv
FULL_WIDTH = 1400
THUMB_WIDTH = 480
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}


def download(file_id: str) -> bytes:
    url = f"https://drive.google.com/thumbnail?id={file_id}&sz=w1600"
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=90, context=SSL_CTX) as res:
        return res.read()


def save_webp(img: Image.Image, path: str, quality: int) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, "WEBP", quality=quality, method=4)


def process(item: dict) -> str:
    dest = os.path.join(ROOT, "public", item["src"].lstrip("/"))
    thumb = os.path.join(ROOT, "public", item["thumb"].lstrip("/"))
    if not FORCE and os.path.exists(dest) and os.path.exists(thumb):
        return f"skip {item['src']}"

    last_error = None
    for _ in range(3):
        try:
            img = Image.open(io.BytesIO(download(item["id"]))).convert("RGB")
            w, h = img.size
            if w > FULL_WIDTH:
                img = img.resize((FULL_WIDTH, round(h * FULL_WIDTH / w)), Image.LANCZOS)
            save_webp(img, dest, 82)
            th = img.resize((THUMB_WIDTH, round(img.size[1] * THUMB_WIDTH / img.size[0])), Image.LANCZOS)
            save_webp(th, thumb, 76)
            return f"ok   {item['src']}"
        except Exception as exc:  # noqa: BLE001 - thử lại rồi báo lỗi
            last_error = exc
    return f"FAIL {item['src']}: {last_error}"


def main() -> None:
    with open(MANIFEST, encoding="utf-8") as fh:
        items = json.load(fh)
    with ThreadPoolExecutor(max_workers=8) as pool:
        for line in pool.map(process, items):
            print(line)


if __name__ == "__main__":
    main()
