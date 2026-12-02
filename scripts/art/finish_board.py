"""Détourages particuliers du plateau de Cascade (29 novembre 2026), après generate.py --pick.

Sur ces rendus, le modèle a dessiné un rayon de soleil sur le fond (coin en haut à gauche) et des ombres :
le détourage par couleur (cutout.py) ne suffit pas.
  - le cadre : le cadre nu (board-plain), et à part les trèfles du premier rendu (board-frame), posés au-dessus des cases ;
  - les cases : un masque géométrique (carré arrondi), aux mesures prises sur chaque rendu ;
  - les nuages : l'éclat rose part, et le bord assombri par le retrait du magenta redevient bleu pâle.

  python scripts/art/finish_board.py     # Python de ComfyUI (numpy, scipy, pillow)
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).resolve().parent))
from cutout import resize_rgba  # noqa: E402

REVIEW = ROOT / "art-review"


def save(im, path, q=90):
    im.save(ROOT / path, "WEBP", quality=q, method=6, exact=True)
    print(path, im.size, (ROOT / path).stat().st_size)


def ornaments():
    """Trèfles, vigne et champignons du premier cadre (board-frame), sans le bois."""
    rgb = np.asarray(Image.open(REVIEW / "board-frame/board-frame-v1.png").convert("RGB"), np.float32)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    green = (g > r * 0.98) & (g > b * 1.25) & (g > 45)
    # Les champignons : leurs taches blanches et leurs pieds se confondent avec le bois, donc tracés à la main.
    hand = Image.new("L", (green.shape[1], green.shape[0]))
    for poly in (
        [(144, 957), (150, 925), (170, 890), (200, 864), (235, 854), (270, 861), (300, 883), (313, 908), (310, 927),
         (275, 942), (215, 958), (170, 966)],
        [(209, 955), (206, 1020), (218, 1031), (262, 1031), (275, 1014), (262, 940)],
        [(267, 962), (280, 946), (305, 941), (332, 954), (345, 980), (342, 996), (318, 1002), (285, 992)],
        [(285, 990), (279, 1024), (295, 1031), (312, 1026), (312, 1000)],
    ):
        ImageDraw.Draw(hand).polygon(poly, fill=255)
    mask = green | (np.asarray(hand) > 0)
    mask = ndimage.binary_fill_holes(ndimage.binary_closing(mask, iterations=3))
    mask = ndimage.binary_opening(mask, iterations=2)
    labels, n = ndimage.label(mask)
    sizes = ndimage.sum(mask, labels, range(1, n + 1))
    mask = np.isin(labels, 1 + np.nonzero(sizes > 1500)[0])
    alpha = ndimage.gaussian_filter(ndimage.binary_erosion(mask, iterations=1).astype(np.float32), 0.9)
    return Image.fromarray(np.dstack([rgb, alpha * 255]).clip(0, 255).astype(np.uint8), "RGBA")


def frame():
    """Le cadre nu (board-plain), et à part (board-deco) les ornements, que royaume.css pose par-dessus les cases :
    dans le cadre lui-même, ils passaient dessous."""
    im = Image.open(REVIEW / "board-plain/board-plain-v1.png").convert("RGB")
    x0, y0, x1, y1 = 131, 170, 1214, 980
    k = 2
    m = Image.new("L", (im.width * k, im.height * k))
    ImageDraw.Draw(m).rounded_rectangle([v * k for v in (x0, y0, x1, y1)], 141 * k, fill=255)
    # Les arrondis ne sont pas des cercles parfaits : le magenta qui reste dans les coins part aussi.
    px = np.asarray(im, np.float32)
    wood = ndimage.binary_erosion(~((px[..., 2] > 95) & (px[..., 2] > px[..., 1] * 1.35)), iterations=3)
    wood = ndimage.binary_fill_holes(wood)
    soft = ndimage.gaussian_filter(wood.astype(np.float32), 1.0) * 255
    im.putalpha(Image.fromarray(np.minimum(np.asarray(m.resize(im.size, Image.LANCZOS)), soft).astype(np.uint8)))
    orn = ornaments()
    # Le coin extérieur du premier cadre, la zone de l'ornement, le coin du nouveau, le décalage. L'échelle rend aux
    # ornements la taille qu'ils avaient sur le premier cadre (planche de 145 px ramenée à 100).
    s = 0.694
    corners = [
        ((92, 107), (50, 45, 530, 480), (x0, y0), (0, 0)),
        ((1252, 107), (870, 45, 1310, 480), (x1, y0), (0, 0)),
        ((1252, 1062), (790, 620, 1300, 1090), (x1, y1), (0, 0)),
        ((92, 1062), (138, 848, 352, 1038), (x0, y1), (45, 0)),
    ]
    layer = Image.new("RGBA", im.size)
    for (ox, oy), box, (nx, ny), (dx, dy) in corners:
        part = orn.crop(box)
        part = resize_rgba(part, (round(part.width * s), round(part.height * s)))
        layer.alpha_composite(part, (round(nx + (box[0] - ox) * s + dx), round(ny + (box[1] - oy) * s + dy)))
    # Une ombre légère sous les ornements.
    alpha = np.asarray(layer)[..., 3].astype(np.float32)
    sh = ndimage.gaussian_filter(np.roll(alpha, (7, 4), (0, 1)), 5) * 0.4
    zero = np.zeros(sh.shape)
    deco = Image.fromarray(np.dstack([zero + 40, zero + 18, zero, sh]).astype(np.uint8), "RGBA")
    deco.alpha_composite(layer)
    # Marge de 70 px autour du bois : les découpes des border-image (royaume.css) sont dans ces pixels.
    box = (x0 - 70, y0 - 70, x1 + 70, y1 + 70)
    save(im.crop(box), "art/ui/board-frame.webp", 88)
    save(deco.crop(box), "art/ui/board-deco.webp", 88)


def cell(name, box, radius, color=1.0, light=1.0):
    im = Image.open(REVIEW / f"{name}/{name}-v1.png").convert("RGB")
    im = ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(color)).enhance(light)
    k = 4
    mask = Image.new("L", (im.width * k, im.height * k))
    ImageDraw.Draw(mask).rounded_rectangle([v * k for v in box], radius * k, fill=255)
    im.putalpha(mask.resize(im.size, Image.LANCZOS))
    save(resize_rgba(im.crop(box), (256, 256)), f"art/ui/{name}.webp")


def gold_cell():
    """La case allumée : la case en bois, en or. Même bois, mêmes veines, seule la couleur change."""
    im = Image.open(ROOT / "art/ui/cell.webp").convert("RGBA")
    px = np.asarray(im).astype(np.float32)
    lum = px[..., :3].mean(axis=2)
    lo, hi = np.percentile(lum[px[..., 3] > 200], [2, 98])
    t = np.clip((lum - lo) / (hi - lo), 0, 1)
    stops = np.array([[150, 84, 4], [226, 150, 12], [255, 205, 45]], np.float32)
    rgb = np.stack([np.interp(t, [0, 0.45, 1], stops[:, c]) for c in range(3)], axis=-1)
    save(Image.fromarray(np.dstack([rgb, px[..., 3]]).clip(0, 255).astype(np.uint8), "RGBA"), "art/ui/cell-lit.webp")


def cloud(name):
    im = Image.open(ROOT / f"art/cascade/{name}.webp").convert("RGBA")
    px = np.asarray(im).astype(np.float32)
    rgb, a = px[..., :3], px[..., 3]
    pink = (rgb[..., 0] - rgb[..., 1] > 14) & (a > 0)
    a = np.where(ndimage.binary_dilation(pink, iterations=2) & ndimage.binary_dilation(a < 10, iterations=34) & ndimage.binary_dilation(pink, iterations=2), 0, a)
    labels, n = ndimage.label(a > 20)
    keep = labels == 1 + int(np.argmax(ndimage.sum(a > 20, labels, range(1, n + 1))))
    a = np.where(ndimage.binary_dilation(keep, iterations=1), a, 0)
    # Le bord adouci, sans le trait sombre.
    a = np.minimum(a, 255 * ndimage.gaussian_filter((a > 128).astype(np.float32), 1.0))
    edge = ndimage.binary_dilation(a < 200, iterations=3)[..., None]
    rgb = np.where(edge, np.maximum(rgb, np.array([205, 226, 250], np.float32)), rgb)
    save(Image.fromarray(np.dstack([rgb, a]).clip(0, 255).astype(np.uint8), "RGBA"), f"art/cascade/{name}.webp")


if __name__ == "__main__":
    frame()
    cell("cell", (157, 157, 867, 867), 87, 0.75, 1.08)  # moins orange : la flamme s'y perdait
    gold_cell()
    cell("cell-revealed", (57, 58, 967, 966), 104)
    cell("cell-ice", (102, 101, 922, 924), 87)
    cell("cell-lock", (70, 70, 954, 953), 100)
    # Les nuages partent de leur WebP : à ne refaire qu'après --pick (argument « nuages »).
    if "nuages" in sys.argv:
        for c in ("cloud-1", "cloud-3", "cloud-5"):
            cloud(c)
