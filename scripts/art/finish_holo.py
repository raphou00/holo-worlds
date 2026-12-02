"""Finitions des images de content/holo-art.json, après generate.py --pick.

  - feuillage du cadre : le rendu (board-leaves) est trop grand, il couvrirait des cases. On en garde les plantes
    seules, réduites, reposées aux quatre coins du cadre ; l'image a les proportions du plateau (royaume.css) ;
    Retouché le 30 novembre 2026, hors de ce script : feuillage ramené à 45 % (il cachait encore des fruits), caisse
    et cage recadrées pour remplir leur case. Relancer « feuillage » rendrait l'ancienne taille ;
  - icône de l'app : le fond et les fruits, réunis ou séparés (icône adaptative d'Android) ;
  - image de présentation Google Play : le logo du jeu posé sur le rendu, jamais de lettres dessinées par le modèle ;
  - étoile vide : son creux, resté vert, devient bleu nuit.

  python scripts/art/finish_holo.py [feuillage] [icone] [natif] [lancement] [play] [etoile]     # sans argument : tout. Python de ComfyUI.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).resolve().parent))
from cutout import resize_rgba  # noqa: E402

REVIEW = ROOT / "art-review"
SIZE = (1328, 1168)  # le plateau et le débord de son cadre


def plants():
    """Les feuilles et les fleurs du rendu, sans le bois ni le fond bleu."""
    rgb = np.asarray(Image.open(REVIEW / "board-leaves/board-leaves-v1.png").convert("RGB"), np.float32)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    green = (g > r * 1.06) & (g > b * 1.12) & (g > 40)
    shine = (r > 200) & (g > 215) & (b > 150)  # reflets blancs des trèfles, fleurs blanches
    pink = (r > 190) & (b > 110) & (r > g * 1.08) & (b > g * 0.85)
    mask = ndimage.binary_closing(green | shine | pink, iterations=2)
    # Cœurs des fleurs : les petits trous se bouchent ; les boucles des lianes, elles, restent ouvertes.
    holes, n = ndimage.label(~mask)
    area = ndimage.sum(~mask, holes, range(1, n + 1))
    mask |= np.isin(holes, 1 + np.nonzero(area < 260)[0])
    parts, n = ndimage.label(mask)
    area = ndimage.sum(mask, parts, range(1, n + 1))
    mask = np.isin(parts, 1 + np.nonzero(area > 350)[0])
    alpha = ndimage.gaussian_filter(ndimage.binary_erosion(mask).astype(np.float32), 0.8)
    # Le bleu du fond qui teinte les bords.
    edge = ndimage.binary_dilation(~mask, iterations=4) & (g >= r)
    b = np.where(edge, np.minimum(b, g * 0.75), b)
    return Image.fromarray(np.dstack([r, g, b, alpha * 255]).clip(0, 255).astype(np.uint8), "RGBA")


def leaves():
    src = plants()
    w, h = SIZE
    s = 0.5
    layer = Image.new("RGBA", SIZE)
    left, top, bot = 22, 18, 18  # marges autour des feuilles
    half = Image.new("RGBA", SIZE)

    def scaled(box, size=None):
        part = src.crop(box)
        return resize_rgba(part, size or (round(part.width * s), round(part.height * s)))

    # La moitié gauche ; la droite est son reflet. Chaque zone : un coin et le début de ses lianes.
    tl, bl = (78, 55, 668, 440), (82, 675, 664, 1110)
    up, down = scaled(tl), scaled(bl)
    half.alpha_composite(up, (left, top))
    half.alpha_composite(down, (left, h - bot - down.height))
    # La liane continue jusqu'au milieu : le même bout, en miroir une fois sur deux, pour que tout se raccorde.
    for box, x0, y in (
        ((400, 100, 668, 250), left + up.width, top + round((100 - tl[1]) * s)),
        ((400, 920, 664, 1085), left + down.width, h - bot - down.height + round((920 - bl[1]) * s)),
    ):
        step = (w / 2 - x0) / 3
        for n in range(3):
            xa, xb = round(x0 + n * step), round(x0 + (n + 1) * step)
            part = scaled(box, (xb - xa, round((box[3] - box[1]) * s)))
            if n % 2 == 0:
                part = part.transpose(Image.FLIP_LEFT_RIGHT)
            half.alpha_composite(part, (xa, y))
    # Une fleur cache le bout coupé de la liane, sur le côté.
    flower = resize_rgba(src.crop((1127, 437, 1179, 489)), (46, 46))
    half.alpha_composite(flower, (left + 40, top + up.height - 34))
    layer.alpha_composite(half)
    layer.alpha_composite(half.transpose(Image.FLIP_LEFT_RIGHT))
    a = np.asarray(layer)[..., 3].astype(np.float32)
    sh = ndimage.gaussian_filter(np.roll(a, (5, 3), (0, 1)), 4) * 0.4
    z = np.zeros(sh.shape)
    out = Image.fromarray(np.dstack([z + 40, z + 18, z, sh]).astype(np.uint8), "RGBA")
    out.alpha_composite(layer)
    out.save(ROOT / "art/ui/board-deco.webp", "WEBP", quality=88, method=6, exact=True)


def icon():
    bg = Image.open(REVIEW / "final/icon-bg.webp").convert("RGB").resize((1024, 1024), Image.LANCZOS)
    fg = Image.open(REVIEW / "final/icon-fg.webp").convert("RGBA")
    fg = fg.crop(fg.getchannel("A").point(lambda v: 255 * (v > 10)).getbbox())

    def put(base, side):
        k = side / max(fg.size)
        p = resize_rgba(fg, (round(fg.width * k), round(fg.height * k)))
        base.alpha_composite(p, ((1024 - p.width) // 2, (1024 - p.height) // 2))
        return base

    full = put(bg.convert("RGBA"), 900).convert("RGB")
    full.save(ROOT / "art/brand/app-icon.png", optimize=True)
    full.save(ROOT / "assets/icon-only.png", optimize=True)
    full.resize((256, 256), Image.LANCZOS).save(ROOT / "art/brand/app-icon-256.webp", "WEBP", quality=88, method=6)
    bg.save(ROOT / "assets/icon-background.png", optimize=True)
    # Android rogne l'avant-plan : tout tient dans les deux tiers du milieu.
    put(Image.new("RGBA", (1024, 1024)), 560).save(ROOT / "assets/icon-foreground.png", optimize=True)


def native():
    """L'icône dans les projets Android et iOS et sur le web, sans passer par `@capacitor/assets`."""
    full = Image.open(ROOT / "assets/icon-only.png").convert("RGB")
    fg = Image.open(ROOT / "assets/icon-foreground.png").convert("RGBA")
    bg = Image.open(ROOT / "assets/icon-background.png").convert("RGB")

    def cut(side, radius):
        """L'icône entière, coins arrondis (radius : part du côté ; 0.5, un rond)."""
        mask = Image.new("L", (1024, 1024))
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, 1023, 1023), round(1024 * radius), fill=255)
        im = full.convert("RGBA")
        im.putalpha(mask)
        return resize_rgba(im, (side, side))

    def round_icon(side):
        im = bg.convert("RGBA")
        im.alpha_composite(resize_rgba(fg, (1400, 1400)).crop((188, 188, 1212, 1212)))
        mask = Image.new("L", (1024, 1024))
        ImageDraw.Draw(mask).ellipse((0, 0, 1023, 1023), fill=255)
        im.putalpha(mask)
        return resize_rgba(im, (side, side))

    res = ROOT / "android/app/src/main/res"
    for dpi, k in (("ldpi", 0.75), ("mdpi", 1), ("hdpi", 1.5), ("xhdpi", 2), ("xxhdpi", 3), ("xxxhdpi", 4)):
        folder = res / f"mipmap-{dpi}"
        cut(round(48 * k), 0.18).save(folder / "ic_launcher.png")
        round_icon(round(48 * k)).save(folder / "ic_launcher_round.png")
        # Les deux couches de l'icône adaptative : 108 dp, dont Android montre les 72 du milieu.
        side = round(108 * k)
        bg.resize((side, side), Image.LANCZOS).save(folder / "ic_launcher_background.png")
        resize_rgba(fg, (side, side)).save(folder / "ic_launcher_foreground.png")
    full.save(ROOT / "ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png", optimize=True)
    full.resize((180, 180), Image.LANCZOS).save(ROOT / "public/apple-touch-icon.png")
    cut(96, 0.2).save(ROOT / "public/favicon.png")
    cut(32, 0.2).save(ROOT / "public/favicon.ico", sizes=[(32, 32)])


def splash():
    """L'écran de lancement : le verger de l'accueil et le logo, le même décor que l'écran qui suit."""
    bg = Image.open(ROOT / "art/ui/bg-lobby.webp").convert("RGB")
    logo = Image.open(ROOT / "art/ui/logo.webp").convert("RGBA")

    def draw(size, logo_w):
        w, h = size
        k = max(w / bg.width, h / bg.height)
        im = bg.resize((round(bg.width * k), round(bg.height * k)), Image.LANCZOS)
        # En largeur, on garde le haut des arbres plutôt que l'herbe.
        x, y = (im.width - w) // 2, round((im.height - h) * 0.4)
        im = im.crop((x, y, x + w, y + h)).convert("RGBA")
        lw = round(logo_w)
        p = resize_rgba(logo, (lw, round(lw * logo.height / logo.width)))
        im.alpha_composite(p, ((w - p.width) // 2, (h - p.height) // 2))
        return im.convert("RGB")

    res = ROOT / "android/app/src/main/res"
    for path in res.glob("drawable*/splash.png"):
        size = Image.open(path).size
        draw(size, min(size[0] * 0.82, size[1] * 1.1)).save(path, optimize=True)
    # iOS recadre le carré au centre : le logo tient dans la bande que montre un iPhone en portrait.
    square = draw((2732, 2732), 1080)
    for path in (ROOT / "ios/App/App/Assets.xcassets/Splash.imageset").glob("*.png"):
        square.save(path, optimize=True)


def play():
    im = Image.open(REVIEW / "final/feature.webp").convert("RGBA")
    logo = Image.open(ROOT / "art/ui/logo.webp").convert("RGBA")
    logo = resize_rgba(logo, (400, round(400 * logo.height / logo.width)))
    a = np.asarray(logo)[..., 3].astype(np.float32)
    pad = np.pad(a, 20)
    sh = ndimage.gaussian_filter(pad, 8) * 0.5
    z = np.zeros(sh.shape)
    x, y = 26, (500 - logo.height) // 2 - 20
    im.alpha_composite(Image.fromarray(np.dstack([z, z + 20, z + 60, sh]).astype(np.uint8), "RGBA"), (x - 20, y - 12))
    im.alpha_composite(logo, (x, y))
    (ROOT / "store").mkdir(exist_ok=True)
    im.convert("RGB").save(ROOT / "store/feature-graphic.png", optimize=True)


def star():
    """L'étoile vide : le modèle a pris le creux pour du fond vert ; il devient bleu nuit."""
    path = ROOT / "art/cascade/star-off.webp"
    px = np.asarray(Image.open(path).convert("RGBA")).astype(np.float32)
    r, g, b = px[..., 0], px[..., 1], px[..., 2]
    t = np.clip((g - np.maximum(r, b) - 15) / 120, 0, 1)[..., None]
    px[..., :3] = px[..., :3] * (1 - t) + np.array([18, 30, 72], np.float32) * t
    Image.fromarray(px.astype(np.uint8), "RGBA").save(path, "WEBP", quality=90, method=6, exact=True)


if __name__ == "__main__":
    todo = sys.argv[1:] or ["feuillage", "icone", "natif", "lancement", "play", "etoile"]
    for name, fn in (("feuillage", leaves), ("icone", icon), ("natif", native), ("lancement", splash), ("play", play), ("etoile", star)):
        if name in todo:
            fn()
            print(name, "ok")
