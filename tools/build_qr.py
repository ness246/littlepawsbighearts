"""Şeffaf arka planlı, ölçeklenebilir (vektör) QR kodlar: SVG ve PDF.

Kullanım:  python3 tools/build_qr.py
Çıktı:     print/out/qr/qr-<sayfa>-<renk>.svg / .pdf

- Her QR tek bir vektör yoldur, arka plan yoktur (tamamen şeffaf).
- Okunabilirlik için QR standardının istediği 4 modüllük sessiz alan şeffaf boşluk olarak dosyaya dahildir;
  bu boşluğun üstüne başka bir şey yerleştirmeyin.
- PDF'ler 50 × 50 mm çizilir; vektör olduğu için istenen boyuta kayıpsız büyütülebilir.
"""
import os
import qrcode

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "print", "out", "qr")
SITE = "https://littlepawsbighearts.vercel.app"
PAGES = {
    "anasayfa": SITE + "/",
    "yetiskin-alani": SITE + "/adults",
    "sesini-cikar": SITE + "/adults#report",
    "kedi-evi": SITE + "/adults#cathouse",
}
COLORS = {"siyah": (0, 0, 0), "mor": (0x2d, 0x24, 0x40), "beyaz": (255, 255, 255)}
QUIET = 4
PDF_MM = 50


def matrix(url):
    q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=0)
    q.add_data(url)
    q.make(fit=True)
    return q.get_matrix()


def runs(m):
    """Her satırdaki yan yana koyu modülleri tek dikdörtgende birleştir (daha az, daha temiz şekil)."""
    for y, row in enumerate(m):
        x = 0
        while x < len(row):
            if row[x]:
                s = x
                while x < len(row) and row[x]:
                    x += 1
                yield s, y, x - s
            else:
                x += 1


def svg(m, rgb):
    n = len(m) + 2 * QUIET
    d = "".join(f"M{x + QUIET} {y + QUIET}h{w}v1h-{w}z" for x, y, w in runs(m))
    hexc = "#%02x%02x%02x" % rgb
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" width="{PDF_MM}mm" height="{PDF_MM}mm" '
            f'shape-rendering="crispEdges"><path fill="{hexc}" d="{d}"/></svg>\n')


def pdf(m, rgb):
    """Elle yazılmış en küçük PDF: tek sayfa, yalnızca dolu dikdörtgenler, arka plan yok."""
    n = len(m) + 2 * QUIET
    size = PDF_MM / 25.4 * 72  # punto
    u = size / n
    r, g, b = (c / 255 for c in rgb)
    ops = [f"{r:.4f} {g:.4f} {b:.4f} rg"]
    for x, y, w in runs(m):
        # PDF'te y ekseni aşağıdan yukarı
        ops.append(f"{(x + QUIET) * u:.3f} {size - (y + QUIET + 1) * u:.3f} {w * u:.3f} {u:.3f} re")
    ops.append("f")
    stream = "\n".join(ops).encode()
    objs = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {size:.3f} {size:.3f}] /Contents 4 0 R /Resources << >> >>".encode(),
        b"<< /Length %d >>\nstream\n" % len(stream) + stream + b"\nendstream",
    ]
    out = b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n"
    offsets = []
    for i, o in enumerate(objs, 1):
        offsets.append(len(out))
        out += f"{i} 0 obj\n".encode() + o + b"\nendobj\n"
    xref = len(out)
    out += f"xref\n0 {len(objs) + 1}\n0000000000 65535 f \n".encode()
    out += b"".join(f"{o:010d} 00000 n \n".encode() for o in offsets)
    out += f"trailer\n<< /Size {len(objs) + 1} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode()
    return out


def main():
    os.makedirs(OUT, exist_ok=True)
    for page, url in PAGES.items():
        m = matrix(url)
        for cname, rgb in COLORS.items():
            base = os.path.join(OUT, f"qr-{page}-{cname}")
            open(base + ".svg", "w").write(svg(m, rgb))
            open(base + ".pdf", "wb").write(pdf(m, rgb))
        print(f"{page}: {url} ({len(m)}×{len(m)} modül)")


if __name__ == "__main__":
    main()
