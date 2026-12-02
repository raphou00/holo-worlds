"""Détoure une illustration générée sur fond uni (blanc pour les symboles des machines).

  python scripts/art/cutout.py entree.png sortie.png     # PNG transparent, recadré au carré

Le fond est la couleur médiane du bord de l'image : les pixels proches de cette couleur et reliés au
bord deviennent transparents. Les zones de fond enfermées dans le sujet restent opaques (pas de trou
dans un anneau). Dans la bande de transition, la transparence est progressive et la couleur est
séparée du fond, pour éviter un liseré clair autour des contours.

Demande numpy et scipy (présents dans le Python de ComfyUI portable).
"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage


def cutout(im, tol=56.0, soft=18.0, margin=0.05, shadows=True, square=True, key=None, solid=False):
    """Renvoie une image RGBA carrée : fond retiré, sujet recadré avec une marge de `margin`.

    square=False : recadrage serré au ras du sujet, sans marge.

    key : la couleur unie demandée au modèle (vert vif, magenta…). Sans elle, le fond est deviné par la
    médiane du bord, ce qui échoue quand le sujet occupe une bonne part du bord (une table coupée par le
    bas). Avec une couleur saturée, les ombres de cette teinte reliées au fond partent aussi, et le
    reflet de la couleur sur les contours du sujet est retiré.

    solid : le sujet n'a pas de trou, on ne cherche pas de poche de fond enfermée (la branche violette du
    joker, sur fond magenta, passait pour une poche).

    shadows : l'ombre portée gris clair que le modèle dessine parfois sous l'objet (pixels gris neutres,
    reliés au fond) devient une ombre transparente, qui passe sur n'importe quel fond.
    """
    rgb = np.asarray(im.convert("RGB"), dtype=np.float32)
    h, w, _ = rgb.shape
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    bg = np.asarray(key, dtype=np.float32) if key is not None else np.median(border, axis=0)
    dist = np.sqrt(((rgb - bg) ** 2).sum(axis=2))
    near = dist < tol
    # Couleur de détourage saturée : canaux « clés » (255 dans la couleur) et autres canaux (0).
    hot = bg > 200
    chroma = key is not None and hot.any() and (bg < 55).any()
    if chroma:
        # Ombre ou dégradé de la même teinte (vert plus sombre sous la roue) : les canaux clés dominent
        # nettement les autres. Le sujet en est séparé par son contour encre, donc on ne touche qu'au fond.
        lead = rgb[..., hot].min(axis=-1)
        rest = rgb[..., ~hot].max(axis=-1)
        near |= (lead > 60) & (lead > 1.6 * rest + 20)
    # Fond : composantes « proches du fond » qui touchent le bord de l'image.
    labels, _ = ndimage.label(near)
    edge_ids = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    bgmask = np.isin(labels, edge_ids[edge_ids > 0])
    if chroma and not solid:
        # Aucun sujet ne contient ce vert ou ce magenta purs : une poche de fond enfermée entre deux
        # objets (entre le pied d'un brasero et des pièces) part aussi.
        bgmask |= dist < tol
        # Poche de fond enfermée mais ombrée (trou d'un donut, anse d'une tasse) : plus sombre que la
        # couleur pure, donc hors de `tol`. On la reconnaît à ses canaux non clés presque nuls ; seules
        # les poches assez grandes partent, pour ne pas trouer un petit détail vert ou rose du sujet.
        pocket = (rgb[..., hot].min(axis=-1) > 110) & (rgb[..., ~hot].max(axis=-1) < 45)
        plabels, n = ndimage.label(pocket)
        if n:
            sizes = ndimage.sum(pocket, plabels, range(1, n + 1))
            big = np.nonzero(sizes >= 150)[0] + 1
            bgmask |= np.isin(plabels, big)
    shadow = np.zeros((h, w), bool)
    lum = rgb.mean(axis=2)
    if shadows:
        # Ombre : gris neutre plus foncé que le fond mais assez clair, relié au fond. Le sujet en est séparé
        # par son contour sombre, donc ses parties blanches ou grises ne sont pas touchées.
        sat = rgb.max(axis=2) - rgb.min(axis=2)
        grey = ~bgmask & (sat < 18) & (lum > 120) & (lum < bg.mean() - 4)
        glabels, _ = ndimage.label(grey)
        touch = np.unique(glabels[ndimage.binary_dilation(bgmask, iterations=2) & grey])
        shadow = np.isin(glabels, touch[touch > 0])
    subject = ~bgmask & ~shadow
    if chroma:
        # Îlots détachés du sujet : la lumière « venue d'en haut à gauche » demandée au modèle éclaire
        # aussi le fond dans ce coin, en vert ou rose pâle, trop loin de la couleur pure pour partir.
        # Le sujet, centré avec une marge, ne touche jamais le bord de l'image ; ces taches, dans le coin,
        # le touchent toujours. On retire donc tout morceau qui touche le bord, sauf le plus grand (le
        # sujet), et les miettes de moins de 10 % du plus grand.
        slabels, n = ndimage.label(subject)
        if n > 1:
            sizes = ndimage.sum(subject, slabels, range(1, n + 1))
            main = int(np.argmax(sizes)) + 1
            edge = np.unique(np.concatenate([slabels[0], slabels[-1], slabels[:, 0], slabels[:, -1]]))
            keep = [i for i in range(1, n + 1)
                    if i == main or (sizes[i - 1] >= 0.1 * sizes.max() and i not in edge)]
            subject = np.isin(slabels, keep)
    alpha = np.where(subject, 1.0, 0.0).astype(np.float32)
    # Bande de 2 px côté fond, le long du sujet : transparence selon la distance à la couleur du fond.
    band = ~subject & ~shadow & ndimage.binary_dilation(subject, iterations=2)
    alpha[band] = np.clip((dist[band] - soft) / (tol - soft), 0.0, 1.0)
    if shadows:
        # L'ombre et son bord fondu deviennent de l'encre plus ou moins transparente.
        soft_edge = bgmask & ~band & ndimage.binary_dilation(shadow, iterations=2)
        shadow |= soft_edge
        alpha[shadow] = np.clip((bg.mean() - lum[shadow]) / bg.mean() * 1.6, 0.0, 0.6)
    # Couleur séparée du fond là où le pixel est partiellement transparent : c = (p - (1 - a) * fond) / a.
    a = alpha[..., None]
    part = (a > 0.0) & (a < 1.0) & ~shadow[..., None]
    unmixed = np.where(part, (rgb - (1.0 - a) * bg) / np.maximum(a, 1e-3), rgb)
    unmixed[shadow] = (26, 14, 61)  # ombre couleur encre
    unmixed = np.clip(unmixed, 0, 255)
    if chroma:
        # Reflet de la couleur de fond sur les bords du sujet et sur les petites étincelles : les canaux
        # clés sont ramenés au niveau des autres, seulement près du fond.
        edge = (alpha > 0) & ndimage.binary_dilation(bgmask, iterations=4)
        rest = unmixed[..., ~hot].max(axis=-1)
        tinted = edge & (unmixed[..., hot].min(axis=-1) > rest)
        for c in np.nonzero(hot)[0]:
            unmixed[..., c] = np.where(tinted, np.minimum(unmixed[..., c], rest), unmixed[..., c])
    out = np.dstack([np.clip(unmixed, 0, 255), alpha * 255]).astype(np.uint8)
    img = Image.fromarray(out, "RGBA")
    # Recadrage au carré autour du sujet.
    ys, xs = np.nonzero(alpha > 0.04)
    if not len(xs):
        return img
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    if not square:
        return img.crop((x0, y0, x1, y1))
    side = int(max(x1 - x0, y1 - y0) * (1 + 2 * margin))
    sq = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    sq.paste(img.crop((x0, y0, x1, y1)), ((side - (x1 - x0)) // 2, (side - (y1 - y0)) // 2))
    return sq


def resize_rgba(im, size):
    """Réduction sans halo : on rééchantillonne en alpha prémultiplié."""
    return im.convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    cutout(Image.open(sys.argv[1])).save(sys.argv[2])
