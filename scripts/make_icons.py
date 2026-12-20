#!/usr/bin/env python3
"""Generate ikon Diriku (PNG) dari bentuk vektor sederhana."""

from PIL import Image, ImageDraw
import os

OUT = os.path.join(os.path.dirname(__file__), "..", "public")
BG_TOP = (18, 53, 43)       # #12352B
BG_BOT = (10, 26, 20)       # #0A1A14
HILITE = (46, 110, 87, 90)  # #2E6E57 transparan
SAGE = (185, 220, 201)      # #B9DCC9
MOSS = (127, 200, 160)      # #7FC8A0
CREAM = (234, 242, 236)     # #EAF2EC
AMBER = (233, 162, 59)      # #E9A23B


def leaf(size, color, angle):
    """Daun berbentuk elips meruncing, dirotasi."""
    w, h = int(size * 0.42), int(size * 0.72)
    layer = Image.new("RGBA", (w + 40, h + 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse([20, 20, w + 20, h + 20], fill=color)
    # meruncingkan ujung atas & bawah
    d.polygon([(20 + w // 2, 8), (20, 20 + h // 3), (w + 20, 20 + h // 3)], fill=(0, 0, 0, 0))
    layer = layer.rotate(angle, expand=True, resample=Image.BICUBIC)
    return layer


def draw_icon(size, maskable=False):
    S = size
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # latar gradien vertikal sederhana
    for y in range(S):
        t = y / S
        c = tuple(int(BG_TOP[i] * (1 - t) + BG_BOT[i] * t) for i in range(3))
        d.line([(0, y), (S, y)], fill=c)

    if maskable:
        # maskable: konten di zona aman 60%
        content = draw_content(int(S * 0.62))
        off = (S - content.width) // 2
        img.alpha_composite(content, (off, off))
        return img

    # sudut membulat (radius ~19%)
    r = int(S * 0.19)
    mask = Image.new("L", (S, S), 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle([0, 0, S - 1, S - 1], radius=r, fill=255)
    out = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    out.alpha_composite(draw_content(int(S * 0.78)))
    return out


def draw_content(size):
    """Logo tunas: dua daun + batang + titik amber, di atas latar transparan."""
    S = size
    layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    cx, cy = S // 2, int(S * 0.54)

    # sorot lembut
    hi = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    hd = ImageDraw.Draw(hi)
    hd.ellipse([int(S * 0.1), int(S * 0.05), int(S * 0.9), int(S * 0.6)], fill=HILITE)
    layer.alpha_composite(hi)

    # batang
    d = ImageDraw.Draw(layer)
    stem_w = max(6, int(S * 0.045))
    d.line([(cx, int(S * 0.78)), (cx, cy)], fill=CREAM, width=stem_w)
    d.ellipse([cx - stem_w // 2, int(S * 0.78) - stem_w // 2,
               cx + stem_w // 2, int(S * 0.78) + stem_w // 2], fill=CREAM)

    # daun kanan (sage) & kiri (moss)
    ls = int(S * 0.44)
    right = leaf(ls, SAGE + (255,), -32)
    left = leaf(ls, MOSS + (235,), 32)
    layer.alpha_composite(right, (cx - int(S * 0.02), cy - right.height + int(S * 0.16)))
    layer.alpha_composite(left, (cx - left.width + int(S * 0.02), cy - left.height + int(S * 0.16)))

    # titik api (amber) di pucuk
    dr = max(8, int(S * 0.075))
    d.ellipse([cx - dr, cy - int(S * 0.26) - dr, cx + dr, cy - int(S * 0.26) + dr], fill=AMBER)
    return layer


def main():
    os.makedirs(OUT, exist_ok=True)
    for size, name in [(192, "icon-192.png"), (512, "icon-512.png")]:
        draw_icon(size).save(os.path.join(OUT, name))
        print("saved", name)
    draw_icon(512, maskable=True).save(os.path.join(OUT, "icon-maskable-512.png"))
    print("saved icon-maskable-512.png")
    draw_icon(180).save(os.path.join(OUT, "apple-touch-icon.png"))
    print("saved apple-touch-icon.png")
    # favicon sederhana
    draw_icon(64).save(os.path.join(OUT, "favicon.png"))
    print("saved favicon.png")


if __name__ == "__main__":
    main()
