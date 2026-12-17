#!/usr/bin/env python3
"""
Sticker book art (docs/product/sticker-book.md): cuts the Artlist sticker paintings out of their
flat grey background and derives the dashed silhouette of every sticker from its alpha mask
(concept 3 §11.6: alpha mask -> contour -> dashed line – no hand drawing).

Dev tool only (Python 3 + numpy + Pillow), never part of the app:
  python3 scripts/stickers/make-stickers.py <folder with cow.png, butterfly.png, …, farm.png>
Writes apps/mobile/assets/stickers/<id>.png, <id>-outline.png and farm.jpg.
"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

STICKERS = ["cow", "butterfly", "ladybug", "hedgehog", "squirrel", "fire-truck"]
SIDE = 512  # square canvas: sticker and silhouette share it, so they line up exactly
WORK = 1024
OUT = Path(__file__).resolve().parents[2] / "apps/mobile/assets/stickers"
# palette.ink (packages/ui/src/tokens.ts) – dashed line; fill = white, half transparent
INK = (0x14, 0x26, 0x1E)


def cutout(src: Image.Image) -> Image.Image:
    rgb = src.convert("RGB").resize((WORK, WORK), Image.LANCZOS)
    a = np.asarray(rgb).astype(np.int16)
    border = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(border, axis=0)
    fg = (np.abs(a - bg).max(axis=2) > 16).astype(np.uint8) * 255
    mask = Image.fromarray(fg, "L")
    # background = everything grey connected to the border (holes inside the sticker stay)
    canvas = Image.new("L", (WORK + 2, WORK + 2), 0)
    canvas.paste(mask, (1, 1))
    ImageDraw.floodfill(canvas, (0, 0), 128)
    m = np.asarray(canvas)[1:-1, 1:-1]
    solid = (m != 128).astype(np.uint8) * 255
    # keep only the biggest piece (drops loose sparkles painted next to the sticker)
    ys, xs = np.nonzero(solid)
    cy, cx = WORK // 2, WORK // 2
    i = int(np.argmin((ys - cy) ** 2 + (xs - cx) ** 2))
    main = Image.new("L", (WORK, WORK), 0)
    main.paste(Image.fromarray(solid, "L"))  # a fresh image: floodfill ignores array-backed ones
    ImageDraw.floodfill(main, (int(xs[i]), int(ys[i])), 200)
    keep = (np.asarray(main) == 200).astype(np.uint8) * 255
    alpha = Image.fromarray(keep, "L").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    out = rgb.convert("RGBA")
    out.putalpha(alpha)
    box = alpha.point(lambda v: 255 if v > 8 else 0).getbbox()
    out = out.crop(box)
    side = int(max(out.size) * 1.04)
    sq = Image.new("RGBA", (side, side), (255, 255, 255, 0))
    sq.paste(out, ((side - out.width) // 2, (side - out.height) // 2))
    return sq.convert("RGBa").resize((SIDE, SIDE), Image.LANCZOS).convert("RGBA")


def trace(mask: np.ndarray) -> list[tuple[int, int]]:
    """Moore-neighbour contour of the (single) shape in a boolean mask."""
    h, w = mask.shape
    pad = np.zeros((h + 2, w + 2), bool)
    pad[1:-1, 1:-1] = mask
    ys, xs = np.nonzero(pad)
    start = (int(xs[np.argmin(ys * (w + 2) + xs)]), int(ys.min()))
    nbrs = [(-1, 0), (-1, -1), (0, -1), (1, -1), (1, 0), (1, 1), (0, 1), (-1, 1)]
    pts = [start]
    cur, back = start, (start[0] - 1, start[1])
    for _ in range(200000):
        k = nbrs.index((back[0] - cur[0], back[1] - cur[1]))
        for j in range(1, 9):
            dx, dy = nbrs[(k + j) % 8]
            nx, ny = cur[0] + dx, cur[1] + dy
            if pad[ny, nx]:
                pdx, pdy = nbrs[(k + j - 1) % 8]
                back = (cur[0] + pdx, cur[1] + pdy)
                cur = (nx, ny)
                break
        if cur == start:
            break
        pts.append(cur)
    return [(x - 1, y - 1) for x, y in pts]


def outline(sticker: Image.Image) -> Image.Image:
    scale = 2  # draw big, shrink for smooth dashes
    mask = np.asarray(sticker.getchannel("A")) > 128
    pts = np.array(trace(mask), float)
    # smooth and resample by arc length
    k = 9
    ext = np.concatenate([pts[-k:], pts, pts[:k]])
    sm = np.stack([np.convolve(ext[:, d], np.ones(2 * k + 1) / (2 * k + 1), "valid") for d in (0, 1)], 1)
    seg = np.hypot(*np.diff(np.vstack([sm, sm[:1]]), axis=0).T)
    total = seg.sum()
    dash, gap = 22.0, 14.0
    n = max(8, round(total / (dash + gap)))
    period = total / n
    cum = np.concatenate([[0], np.cumsum(seg)])
    loop = np.vstack([sm, sm[:1]])

    def at(s: float) -> tuple[float, float]:
        s %= total
        i = int(np.searchsorted(cum, s, "right") - 1)
        t = (s - cum[i]) / max(seg[i], 1e-9)
        p = loop[i] + (loop[i + 1] - loop[i]) * t
        return (p[0] * scale, p[1] * scale)

    size = (SIDE * scale, SIDE * scale)
    fill = Image.fromarray((mask * 150).astype(np.uint8), "L").resize(size, Image.LANCZOS)
    white = Image.new("L", size, 255)
    img = Image.merge("RGBA", (white, white, white, fill))  # soft white inside the outline
    d = ImageDraw.Draw(img)
    width = 7 * scale
    for i in range(n):
        s0 = i * period
        line = [at(s0 + j * (dash * period / (dash + gap)) / 8) for j in range(9)]
        d.line(line, fill=INK + (170,), width=width, joint="curve")
        for p in (line[0], line[-1]):
            r = width / 2
            d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=INK + (170,))
    # premultiplied, so transparent (black) pixels do not darken the edges
    return img.convert("RGBa").resize((SIDE, SIDE), Image.LANCZOS).convert("RGBA")


def main(src: Path) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for sid in STICKERS:
        st = cutout(Image.open(src / f"{sid}.png"))
        st.save(OUT / f"{sid}.png", optimize=True)
        outline(st).save(OUT / f"{sid}-outline.png", optimize=True)
        print("sticker", sid)
    farm = Image.open(src / "farm.png").convert("RGB")
    farm.resize((1600, round(1600 * farm.height / farm.width)), Image.LANCZOS).save(OUT / "farm.jpg", quality=86)
    print("scene farm")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
