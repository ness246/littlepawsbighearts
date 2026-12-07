"""Karakter sayfalarından animasyonlu SVG "rig"ler üretir.

Kullanım:  python3 tools/build_rigs.py
Girdi:     little-paws-big-hearts/characters/*.png  (beyaz zeminli 5 pozlu karakter sayfaları)
           tools/scene_rig.json                      (kitap sahnelerindeki göz/karakter konumları)
Çıktı:     site/js/rigs.js                           (vektör çizimler + parça tanımları)

Her karakterin oturan pozu kesilir, vtracer ile vektöre çevrilir; kafa, kuyruk, kanat gibi
parçalar aşağıdaki çokgenlerle (2x ölçekli piksel koordinatları) ayrılır.
"""
import json, os, re
import cv2
import numpy as np
import vtracer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "little-paws-big-hearts", "characters")
TMP = os.path.join(ROOT, "tools", ".tmp")
OUT = os.path.join(ROOT, "site", "js", "rigs.js")

# pose: karakter sayfasında soldan kaçıncı poz kullanılacak
RIGS = {
    "bonbon": dict(
        pose=2,
        head=[(30, 240), (240, 20), (470, 20), (670, 240), (670, 548), (470, 548), (440, 505), (240, 505), (200, 548), (30, 548)],
        headPivot=(340, 520), neckKeep=(230, 470, 450, 522),
        tail=[(55, 655), (205, 655), (178, 705), (152, 770), (165, 855), (55, 855)], tailPivot=(170, 770),
        mouth=(340, 428, 74), voice="bonbon",
    ),
    "kiko": dict(
        pose=2,
        head=[(100, 80), (320, 130), (460, 110), (625, 15), (745, 405), (700, 565), (585, 580), (470, 618), (330, 610), (240, 580), (130, 545), (130, 380)],
        headPivot=(450, 600), neckKeep=(320, 560, 580, 612),
        tail=[(25, 720), (238, 722), (212, 795), (272, 832), (332, 862), (348, 1045), (25, 1045)], tailPivot=(320, 960),
        mouth=(455, 508, 64), voice="kiko",
    ),
    "pamuk": dict(
        pose=2,
        head=[(15, 25), (670, 25), (670, 470), (460, 528), (400, 540), (280, 540), (220, 528), (15, 470)],
        headPivot=(340, 535), neckKeep=(200, 495, 470, 542),
        tail=[(525, 690), (668, 690), (668, 905), (480, 905), (468, 850), (525, 800)], tailPivot=(485, 870),
        mouth=(330, 412, 70), voice="pamuk",
    ),
    "pip": dict(
        pose=0,
        wingL=[(18, 385), (152, 410), (155, 668), (18, 668)], wingLPivot=(140, 420),
        wingR=[(482, 410), (618, 385), (618, 668), (479, 668)], wingRPivot=(494, 420),
        filler=(317, 470, 205, 238, "#f3dcbc"),
        mouth=(318, 330, 54), voice="pip",
    ),
}


def cut_pose(name, idx):
    im = cv2.imread(os.path.join(SRC, f"{name}.png"))
    H, W = im.shape[:2]
    nonwhite = (im.min(axis=2) < 230).astype(np.uint8)
    dil = cv2.dilate(nonwhite, np.ones((9, 9), np.uint8))
    n, lab, stats, cent = cv2.connectedComponentsWithStats(dil)
    comps = sorted(sorted(range(1, n), key=lambda i: -stats[i, cv2.CC_STAT_AREA])[:5], key=lambda i: cent[i][0])
    c = comps[idx]
    x, y, w, h = stats[c, :4]
    pad = 12
    x0, y0, x1, y1 = max(0, x - pad), max(0, y - pad), min(W, x + w + pad), min(H, y + h + pad)
    crop = im[y0:y1, x0:x1].copy()
    own = lab[y0:y1, x0:x1] == c
    white = ((crop.min(axis=2) >= 225) | (~own)).astype(np.uint8)
    _, wl = cv2.connectedComponents(white, connectivity=4)
    border = set(np.unique(np.concatenate([wl[0], wl[-1], wl[:, 0], wl[:, -1]]))) - {0}
    bg = np.isin(wl, list(border)) & (white == 1)
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    crop2 = cv2.resize(crop, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    alpha2 = cv2.resize(alpha, None, fx=2, fy=2, interpolation=cv2.INTER_NEAREST)
    return crop2, alpha2


def find_eyes(rgb, alpha):
    gray = cv2.cvtColor(rgb, cv2.COLOR_BGR2GRAY)
    dark = ((gray < 75) & (alpha > 200)).astype(np.uint8)
    dark = cv2.morphologyEx(dark, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(dark)
    eyes = []
    for i in range(1, n):
        x, y, w, h, ar = st[i]
        if ar < 900 or ar > 9000 or not (0.8 <= h / w <= 1.6) or ar / (w * h) < 0.62:
            continue
        m = (lab == i).astype(np.uint8)
        ring = cv2.dilate(m, np.ones((15, 15), np.uint8)) - cv2.dilate(m, np.ones((5, 5), np.uint8))
        if gray[ring > 0].mean() < 110:
            continue
        cx, cy = x + w / 2, y + h / 2
        # göz kapağı rengi: gözün üstündeki açık renkli halka
        y0 = int(max(0, cy - h)); y1 = int(cy - h / 2 - 4)
        patch = rgb[y0:y1, int(cx - w / 2):int(cx + w / 2)]
        pm = cv2.cvtColor(patch, cv2.COLOR_BGR2GRAY) > 110
        px = patch[pm] if pm.any() else patch.reshape(-1, 3)
        b, g, r = np.median(px, axis=0).astype(int)
        eyes.append(dict(x=round(cx), y=round(cy), w=int(w), h=int(h), lid=f"#{r:02x}{g:02x}{b:02x}"))
    eyes.sort(key=lambda e: e["x"])
    return eyes


def vectorize(name, rgb, alpha):
    os.makedirs(TMP, exist_ok=True)
    png = os.path.join(TMP, f"{name}.png")
    svg = os.path.join(TMP, f"{name}.svg")
    cv2.imwrite(png, np.dstack([rgb, alpha]))
    vtracer.convert_image_to_svg_py(
        png, svg, colormode="color", hierarchical="stacked", mode="spline",
        filter_speckle=18, color_precision=6, layer_difference=48, corner_threshold=60,
        length_threshold=5.0, splice_threshold=45, path_precision=1)
    text = open(svg).read()
    inner = re.search(r"<svg[^>]*>(.*)</svg>", text, re.S).group(1).strip()
    inner = re.sub(r"\s+", " ", inner)
    return inner


def main():
    out = {}
    for name, cfg in RIGS.items():
        rgb, alpha = cut_pose(name, cfg["pose"])
        h, w = rgb.shape[:2]
        eyes = find_eyes(rgb, alpha)
        art = vectorize(name, rgb, alpha)
        rig = {k: v for k, v in cfg.items() if k != "pose"}
        rig.update(w=w, h=h, eyes=eyes, art=art)
        out[name] = rig
        print(f"{name}: {w}x{h}, {len(eyes)} göz, {len(art)//1024} KB")
    scenes = json.load(open(os.path.join(ROOT, "tools", "scene_rig.json")))
    with open(OUT, "w") as f:
        f.write("/* Otomatik üretildi: tools/build_rigs.py — elle düzenlemeyin. */\n")
        f.write("window.RIG_DATA = " + json.dumps(out, ensure_ascii=False) + ";\n")
        f.write("window.SCENE_RIG = " + json.dumps(scenes, ensure_ascii=False) + ";\n")
    print("yazıldı:", OUT, os.path.getsize(OUT) // 1024, "KB")


if __name__ == "__main__":
    main()
