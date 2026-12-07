"""Baskı malzemeleri: karakterlerin bütün pozlarının şeffaf kesimleri ve QR kodlar.

Kullanım:  python3 tools/build_print_assets.py
Çıktı:     print/assets/char-<isim>-<poz>.png, print/assets/qr-*.svg
"""
import os
import sys
import cv2
import numpy as np
import qrcode
import qrcode.image.svg

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_rigs import cut_pose  # aynı kesim yöntemi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "print", "assets")
SITE = "https://littlepawsbighearts.vercel.app"
# Her karakter sayfasında soldan sağa 5 poz: 0 ayakta, 1 yandan, 2 oturan, 3 yürüyen, 4 zıplayan
POSES = {"stand": 0, "side": 1, "sit": 2, "walk": 3, "jump": 4}
QRS = {"home": SITE + "/", "report": SITE + "/adults#report", "cathouse": SITE + "/adults#cathouse", "adults": SITE + "/adults"}


def main():
    os.makedirs(OUT, exist_ok=True)
    for name in ["bonbon", "kiko", "pamuk", "pip"]:
        for pose, idx in POSES.items():
            rgb, alpha = cut_pose(name, idx)
            # kenarları yumuşat
            a = cv2.GaussianBlur(alpha, (3, 3), 0)
            cv2.imwrite(os.path.join(OUT, f"char-{name}-{pose}.png"), np.dstack([rgb, a]))
        print(name, "tamam")
    for key, url in QRS.items():
        img = qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, box_size=10, border=0,
                          error_correction=qrcode.constants.ERROR_CORRECT_M)
        img.save(os.path.join(OUT, f"qr-{key}.svg"))
        print("qr", key, url)


if __name__ == "__main__":
    main()
