"""Baskı için karakter ve sahne görsellerini vektöre (SVG) çevirir; PDF'ler böylece tamamen ölçeklenebilir olur.

Kullanım:  python3 tools/vectorize_print.py
Girdi:     print/assets/char-*.png, little-paws-big-hearts/site/img/{protect,warm}-{bg,fg}.png
Çıktı:     print/assets/vec/*.svg
"""
import glob
import os
import re
import cv2
import numpy as np
import vtracer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "print", "assets")
OUT = os.path.join(ASSETS, "vec")
SCENES = os.path.join(ROOT, "little-paws-big-hearts", "site", "img")
TMP = os.path.join(ROOT, "tools", ".tmp")


def trace(src_png, dst_svg, upscale=1.0, detail="char"):
    im = cv2.imread(src_png, cv2.IMREAD_UNCHANGED)
    if upscale != 1:
        im = cv2.resize(im, None, fx=upscale, fy=upscale, interpolation=cv2.INTER_CUBIC)
    if im.shape[2] == 4:
        # yarı saydam kenarları netleştir: vektörde ya var ya yok
        im[:, :, 3] = np.where(im[:, :, 3] > 127, 255, 0).astype(np.uint8)
    os.makedirs(TMP, exist_ok=True)
    tmp = os.path.join(TMP, "vec.png")
    cv2.imwrite(tmp, im)
    opts = dict(filter_speckle=14, color_precision=6, layer_difference=26, corner_threshold=60,
                length_threshold=4.0, splice_threshold=45, path_precision=1)
    if detail == "scene":
        opts.update(filter_speckle=10, color_precision=6, layer_difference=18)
    vtracer.convert_image_to_svg_py(tmp, dst_svg, colormode="color", hierarchical="stacked", mode="spline", **opts)
    s = open(dst_svg).read()
    h, w = im.shape[:2]
    # boyutsuz, viewBox'lı SVG: her boyuta ölçeklenir
    s = re.sub(r"<svg[^>]*>", f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="xMidYMid meet">', s, count=1)
    open(dst_svg, "w").write(s)
    return os.path.getsize(dst_svg) // 1024


def main():
    os.makedirs(OUT, exist_ok=True)
    for f in sorted(glob.glob(os.path.join(ASSETS, "char-*.png"))):
        name = os.path.basename(f)[:-4]
        kb = trace(f, os.path.join(OUT, name + ".svg"))
        print(f"{name}: {kb} KB")
    for scene in ["protect", "warm"]:
        for layer in ["bg", "fg"]:
            name = f"{scene}-{layer}"
            kb = trace(os.path.join(SCENES, name + ".png"), os.path.join(OUT, name + ".svg"), detail="scene")
            print(f"{name}: {kb} KB")


if __name__ == "__main__":
    main()
