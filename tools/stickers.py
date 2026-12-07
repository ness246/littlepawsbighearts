"""Sticker'lara beyaz kesim konturu ekler ve A4 baskı sayfası üretir.

Önce:      node tools/build_print.js sticker   (print/out/sticker-ham/*.png)
Kullanım:  python3 tools/stickers.py
Çıktı:     print/out/sticker/<ad>.png   — 300 dpi, şeffaf zeminli, 2 mm beyaz kenarlı
           print/out/sticker-sayfasi-A4.pdf / .png — makasla kesim için ince gri çizgili A4 sayfa
"""
import glob
import os
import cv2
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "print", "out", "sticker-ham")
OUT = os.path.join(ROOT, "print", "out", "sticker")
DPI = 300
MM = DPI / 25.4
BORDER = int(round(2.2 * MM))   # beyaz kesim payı
PAD = int(round(1 * MM))


def diecut(path):
    im = cv2.imread(path, cv2.IMREAD_UNCHANGED)
    pad = BORDER + PAD
    im = cv2.copyMakeBorder(im, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
    a = im[:, :, 3]
    solid = (a > 12).astype(np.uint8)
    # iç boşlukları doldur (kesim tek parça olsun)
    n, lab = cv2.connectedComponents(1 - solid, connectivity=4)
    border_labels = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    holes = ~np.isin(lab, list(border_labels)) & (solid == 0)
    solid[holes] = 1
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * BORDER + 1, 2 * BORDER + 1))
    outer = cv2.dilate(solid, k)
    # kenarı yumuşat
    outer_f = cv2.GaussianBlur(outer.astype(np.float32), (5, 5), 0)
    out = np.zeros_like(im)
    out[:, :, :3] = 255
    out[:, :, 3] = (np.clip(outer_f, 0, 1) * 255).astype(np.uint8)
    af = a.astype(np.float32)[..., None] / 255
    out[:, :, :3] = (im[:, :, :3] * af + 255 * (1 - af)).astype(np.uint8)
    out[:, :, 3] = np.maximum(out[:, :, 3], a)
    return out, outer


def cut_paths():
    """Her sticker için beyaz kesim kenarının vektör yolu (CSS px, ham görüntünün sol üst köşesine göre).
    tools/build_print.js bu yolları sticker'ın arkasına çizip tek tek vektör PDF üretir."""
    import json
    clips = json.load(open(os.path.join(RAW, "clips.json")))
    scale = DPI / 96
    out = {}
    for sid in clips:
        im = cv2.imread(os.path.join(RAW, sid + ".png"), cv2.IMREAD_UNCHANGED)
        solid = (im[:, :, 3] > 12).astype(np.uint8)
        n, lab = cv2.connectedComponents(1 - solid, connectivity=4)
        border_labels = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
        solid[~np.isin(lab, list(border_labels)) & (solid == 0)] = 1
        k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * BORDER + 1, 2 * BORDER + 1))
        outer = cv2.dilate(solid, k)
        outer = cv2.GaussianBlur(outer.astype(np.float32), (9, 9), 0) > 0.5
        cnts, _ = cv2.findContours(outer.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        parts = []
        for c in cnts:
            c = cv2.approxPolyDP(c, 1.2, True).reshape(-1, 2) / scale
            parts.append("M" + " L".join(f"{x:.2f} {y:.2f}" for x, y in c) + "Z")
        out[sid] = " ".join(parts)
    json.dump(out, open(os.path.join(RAW, "cutpaths.json"), "w"))
    print("kesim yolları:", len(out))


def vector_sheet(dst):
    """A4 sayfa, tek tek vektör sticker PDF'lerinden: içerik vektör kalır, kesim çizgisi ince gri vektör."""
    import json
    import re
    import fitz
    pdfdir = os.path.join(ROOT, "print", "out", "sticker-pdf")
    cuts = json.load(open(os.path.join(RAW, "cutpaths.json")))
    files = sorted(glob.glob(os.path.join(pdfdir, "s*.pdf")))
    if not files:
        return
    PT = 72 / 25.4
    W, H, margin, gap = 210 * PT, 297 * PT, 10 * PT, 5 * PT
    items = [(f, fitz.open(f)[0].rect) for f in files]
    items.sort(key=lambda t: -t[1].height)

    def layout(scale):
        x, y, row, spots = margin, margin, 0, []
        for f, r in items:
            w, h = r.width * scale, r.height * scale
            if x + w > W - margin:
                x, y, row = margin, y + row + gap, 0
            if y + h > H - margin:
                return None
            spots.append((f, r, x, y, w, h))
            x += w + gap
            row = max(row, h)
        return spots

    scale = 1.0
    while (spots := layout(scale)) is None:
        scale -= 0.02
    doc = fitz.open()
    page = doc.new_page(width=W, height=H)
    for f, r, x, y, w, h in spots:
        page.show_pdf_page(fitz.Rect(x, y, x + w, y + h), fitz.open(f), 0)
        # kesim çizgisi: yol CSS px cinsinden, PDF sayfası da aynı px ölçüsünde (1 px = 0.75 pt)
        sid = os.path.basename(f)[:-4]
        k = (w / r.width) * 0.75
        for part in cuts[sid].split("Z"):
            pts = [tuple(map(float, p.split())) for p in re.split(r"[ML]", part) if p.strip()]
            if len(pts) > 2:
                page.draw_polyline([fitz.Point(x + px * k, y + py * k) for px, py in pts] + [fitz.Point(x + pts[0][0] * k, y + pts[0][1] * k)],
                                   color=(0.72, 0.72, 0.72), width=0.4)
    doc.save(dst, deflate=True)
    print(f"A4 vektör sayfa: ölçek %{round(scale * 100)}")


def main():
    import sys
    if "--paths" in sys.argv:
        return cut_paths()
    os.makedirs(OUT, exist_ok=True)
    items = []
    for p in sorted(glob.glob(os.path.join(RAW, "s*.png"))):
        out, outer = diecut(p)
        name = os.path.basename(p)
        cv2.imwrite(os.path.join(OUT, name), out)
        Image.open(os.path.join(OUT, name)).save(os.path.join(OUT, name), dpi=(DPI, DPI))
        h, w = out.shape[:2]
        print(f"{name}: {w / MM:.0f} × {h / MM:.0f} mm")
        items.append((out, outer))
    # A4 sayfa: hepsi sığana kadar küçülterek satır satır yerleştir (yaygın sticker boyu 5–7 cm)
    W, H = int(210 * MM), int(297 * MM)
    margin, gap = int(10 * MM), int(5 * MM)

    def layout(scale):
        x, y, row_h, spots = margin, margin, 0, []
        for out, outer in sorted(items, key=lambda t: -t[0].shape[0]):
            h, w = int(out.shape[0] * scale), int(out.shape[1] * scale)
            if x + w > W - margin:
                x, y, row_h = margin, y + row_h + gap, 0
            if y + h > H - margin:
                return None
            spots.append((out, outer, x, y, w, h))
            x += w + gap
            row_h = max(row_h, h)
        return spots

    scale = 1.0
    while (spots := layout(scale)) is None:
        scale -= 0.02
    print(f"A4 sayfada ölçek: %{round(scale * 100)}")
    sheet = np.full((H, W, 3), 255, np.uint8)
    for out, outer, x, y, w, h in spots:
        o = cv2.resize(out, (w, h), interpolation=cv2.INTER_AREA)
        m = cv2.resize(outer, (w, h), interpolation=cv2.INTER_NEAREST)
        a = o[:, :, 3:].astype(np.float32) / 255
        region = sheet[y:y + h, x:x + w].astype(np.float32)
        sheet[y:y + h, x:x + w] = (o[:, :, :3] * a + region * (1 - a)).astype(np.uint8)
        # makasla kesmek için ince gri çizgi
        cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        cv2.drawContours(sheet[y:y + h, x:x + w], cnts, -1, (190, 190, 190), 2, lineType=cv2.LINE_AA)
    rgb = Image.fromarray(cv2.cvtColor(sheet, cv2.COLOR_BGR2RGB))
    base = os.path.join(ROOT, "print", "out", "sticker-sayfasi-A4")
    rgb.save(base + ".png", dpi=(DPI, DPI))
    vector_sheet(base + ".pdf")
    rgb.resize((W // 4, H // 4)).save(base + "-onizleme.jpg", quality=82)
    print("A4 sayfa hazır")


if __name__ == "__main__":
    main()
