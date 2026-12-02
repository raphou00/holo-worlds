"""Génère les images des objets de Holo Worlds avec ComfyUI, en local (docs/ITEMS.md).

Lit un fichier d'entrées donné par --content (content/cascade-art.json, content/future-art.json, content/ui-art.json : une entrée par image), remplit le gabarit de prompt, envoie chaque image à
ComfyUI (http://127.0.0.1:8188) et range le résultat.

  python scripts/art/generate.py                  # les objets sans image ou à refaire, 3 variantes chacun
  python scripts/art/generate.py beercan cigar    # seulement ces objets
  python scripts/art/generate.py --variants 4     # plus de choix
  python scripts/art/generate.py --dry-run        # affiche les prompts sans rien générer
  python scripts/art/generate.py --pick cigar=2   # garde la variante 2 comme image finale

Les variantes vont dans art-review/<id>/ avec une planche art-review/index.html pour choisir.
L'image retenue est détourée (fond vert, scripts/art/cutout.py) et convertie en WebP 512 x 512 dans
art/items/<id>.webp : l'appli la prend toute seule.

Le fichier déclare ses types d'entrée ("kinds" : tailles, dossier final, transparence) ; un autre
fichier du même format se passe avec --content.

Le workflow vient de ComfyUI : menu Workflow > Export (API), enregistré sous
scripts/art/workflow_api.json, avec {{PROMPT}} dans le texte positif et {{NEGATIVE}} dans le
négatif. Le script règle lui-même la graine, la taille et le nom de fichier.
"""
import argparse
import json
import random
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WORKFLOW = Path(__file__).with_name("workflow_api.json")
REVIEW = ROOT / "art-review"
# Par type d'entrée : taille générée, taille finale, dossier, poids maximal du WebP.
KINDS = {
    "card": {"size": (768, 1024), "out": (600, 800), "dir": ROOT / "art" / "cards", "max": 60_000},
    "banner": {"size": (1536, 640), "out": (1440, 600), "dir": ROOT / "art" / "banners", "max": 140_000},
}


def kind(item):
    return KINDS.get(item.get("kind"), KINDS["card"])


def final(item):
    return kind(item)["dir"] / f"{item['id']}.webp"


def api(server, path, data=None):
    req = urllib.request.Request(server + path, data=json.dumps(data).encode() if data else None,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def upload(server, path):
    """Envoie une image de référence dans le dossier input de ComfyUI ; renvoie le nom qu'elle y porte."""
    path = Path(path)
    boundary = f"----pounwin{random.randrange(1 << 40)}"
    head = (f'--{boundary}\r\nContent-Disposition: form-data; name="image"; filename="{path.name}"\r\n'
            "Content-Type: image/png\r\n\r\n").encode()
    tail = f'\r\n--{boundary}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n--{boundary}--\r\n'.encode()
    req = urllib.request.Request(server + "/upload/image", data=head + path.read_bytes() + tail,
                                 headers={"Content-Type": f"multipart/form-data; boundary={boundary}"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read())["name"]


def build_workflow(base, prompt, negative, seed, prefix, size, refs=()):
    """refs : noms des images de référence déjà envoyées, qui remplacent {{REF1}}, {{REF2}}…"""
    wf = json.loads(json.dumps(base))
    for node in wf.values():
        inputs = node.get("inputs", {})
        for key, val in inputs.items():
            if isinstance(val, str):
                val = val.replace("{{PROMPT}}", prompt).replace("{{NEGATIVE}}", negative)
                for i, name in enumerate(refs, 1):
                    val = val.replace(f"{{{{REF{i}}}}}", name)
                inputs[key] = val
        if "seed" in inputs:
            inputs["seed"] = seed
        if "noise_seed" in inputs:
            inputs["noise_seed"] = seed
        if node.get("class_type", "").startswith("Empty") and "width" in inputs:
            inputs["width"], inputs["height"] = size
        if node.get("class_type") == "SaveImage":
            inputs["filename_prefix"] = prefix
    return wf


def run(server, wf):
    """Envoie un workflow et attend la première image produite ; renvoie ses octets."""
    pid = json.loads(api(server, "/prompt", {"prompt": wf}))["prompt_id"]
    while True:
        hist = json.loads(api(server, f"/history/{pid}"))
        if pid in hist:
            for out in hist[pid]["outputs"].values():
                for img in out.get("images", []):
                    q = urllib.parse.urlencode({"filename": img["filename"], "subfolder": img["subfolder"], "type": img["type"]})
                    return api(server, f"/view?{q}")
            raise RuntimeError(f"ComfyUI n'a renvoyé aucune image pour {pid}")
        time.sleep(1)


def to_webp(src, dst, out, max_bytes, alpha=False, key=None, tight=False, solid=False):
    from PIL import Image  # pip install pillow
    if alpha:
        sys.path.insert(0, str(Path(__file__).resolve().parent))  # aussi en mode isolé (python -I)
        from cutout import cutout, resize_rgba  # numpy et scipy : Python de ComfyUI
        im = resize_rgba(cutout(Image.open(src), key=key, square=not tight, solid=solid), out)
        dst.parent.mkdir(parents=True, exist_ok=True)
        for q in (90, 82, 74, 66):
            im.save(dst, "WEBP", quality=q, method=6, exact=True)
            if dst.stat().st_size <= max_bytes:
                break
        return
    im = Image.open(src).convert("RGB")
    # Recadre au centre si le modèle a rendu une autre proportion, puis réduit.
    w, h = im.size
    target = out[0] / out[1]
    if w / h > target:
        nw = round(h * target)
        im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = round(w / target)
        im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    im = im.resize(out, Image.LANCZOS)
    dst.parent.mkdir(parents=True, exist_ok=True)
    for q in (82, 74, 66, 58):  # vise le poids maximal du type
        im.save(dst, "WEBP", quality=q, method=6)
        if dst.stat().st_size <= max_bytes:
            break


def contact_sheet(doc):
    rows = []
    for item in doc["items"]:
        folder = REVIEW / item["id"]
        if not folder.exists():
            continue
        wide = ' class="wide"' if item.get("kind") == "banner" else ""
        imgs = "".join(f'<figure><img{wide} src="{item["id"]}/{p.name}" loading="lazy"><figcaption>{p.stem}</figcaption></figure>'
                       for p in sorted(folder.glob("*.png")))
        rows.append(f'<section><h2>{item["id"]} · {item.get("name", "")} {"★" * item.get("stars", 0)}</h2><div>{imgs}</div>'
                    f'<code>python scripts/art/generate.py --pick {item["id"]}=1</code></section>')
    (REVIEW / "index.html").write_text(
        "<meta charset=utf-8><title>Planche Pounwin</title><style>body{background:#1E1050;color:#fff;font:14px system-ui;padding:16px}"
        "section div{display:flex;gap:10px;flex-wrap:wrap}figure{margin:0}img{width:180px;border:3px solid #1A0E3D;border-radius:12px}img.wide{width:420px}"
        "figcaption{text-align:center}code{display:block;margin:6px 0 24px;color:#FFC93C}</style>" + "".join(rows), encoding="utf-8")


def main():
    global REVIEW
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("ids", nargs="*", help="entrées à générer (par défaut : toutes celles sans image finale)")
    ap.add_argument("--content", type=Path, required=True, help="fichier des entrées : content/cascade-art.json, content/future-art.json, content/ui-art.json…")
    ap.add_argument("--variants", type=int, default=3)
    ap.add_argument("--server", default="http://127.0.0.1:8188")
    ap.add_argument("--workflow", type=Path, default=WORKFLOW, help="workflow ComfyUI au format API (par défaut : workflow_api.json)")
    ap.add_argument("--review", type=Path, default=REVIEW, help="dossier des variantes et de la planche (par défaut : art-review)")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--force", action="store_true", help="régénère même si une image finale existe")
    ap.add_argument("--pick", action="append", default=[], metavar="ID=N", help="garde la variante N comme image finale")
    args = ap.parse_args()
    REVIEW = args.review.resolve()

    doc = json.loads(args.content.read_text(encoding="utf-8"))
    by_id = {i["id"]: i for i in doc["items"]}
    # Types d'entrée propres au fichier (symboles de machine, fonds…), en plus des cartes et affiches.
    for k, v in doc.get("kinds", {}).items():
        KINDS[k] = {"size": tuple(v["size"]), "out": tuple(v["out"]), "dir": ROOT / v["dir"], "max": v["max"], "alpha": v.get("alpha", False), "tight": v.get("tight", False),
                    # Couleur unie du fond à détourer (vert vif) : retire aussi ses ombres et ses reflets.
                    "key": tuple(v["key"]) if v.get("key") else None}

    if args.pick:
        for p in args.pick:
            iid, n = p.split("=")
            item = by_id[iid]
            src = REVIEW / iid / f"{iid}-v{int(n)}.png"
            to_webp(src, final(item), kind(item)["out"], kind(item)["max"], kind(item).get("alpha", False),
                    kind(item).get("key"), kind(item).get("tight", False), item.get("solid", False))
            print(f"{iid} : variante {n} -> {final(item).relative_to(ROOT).as_posix()}")
            # L'image est refaite : la marque « redo » tombe (puis bun run items:doc).
            item.pop("redo", None)
        args.content.write_text(json.dumps(doc, ensure_ascii=False, indent=4) + "\n", encoding="utf-8")
        return

    unknown = [i for i in args.ids if i not in by_id]
    if unknown:
        sys.exit(f"Entrées inconnues : {', '.join(unknown)}")
    # À faire : les objets sans image, et ceux marqués « redo » (image d'un ancien style, à refaire).
    todo = [by_id[i] for i in args.ids] if args.ids else [
        i for i in doc["items"] if args.force or i.get("redo") or not final(i).exists()]

    base = None if args.dry_run else json.loads(args.workflow.read_text(encoding="utf-8"))
    # Un workflow peut imposer ses tailles de rendu ("_sizes": {"card": [l, h]}) : chaque modèle a les siennes.
    sizes = {k: tuple(v) for k, v in base.pop("_sizes", {}).items()} if base else {}
    for k in [k for k in (base or {}) if k.startswith("_")]:  # notes du workflow (_comment…)
        base.pop(k)
    for n, item in enumerate(todo, 1):
        template = doc.get("templates", {}).get(item.get("kind"), doc["template"])
        # FLUX lit mal les codes hexadécimaux : on donne aussi le nom de la couleur.
        color = item.get("color", "")
        if color in doc.get("colorNames", {}):
            color = f"{doc['colorNames'][color]} ({color})"
        prompt = template.format(scene=item["scene"], color=color)
        negative = doc.get("negatives", {}).get(item.get("kind"), doc["negative"])
        if args.dry_run:
            print(f"[{item['id']}] {prompt}\n")
            continue
        folder = REVIEW / item["id"]
        folder.mkdir(parents=True, exist_ok=True)
        # Images de référence (workflow de retouche) : chemins depuis la racine du dépôt.
        refs = [upload(args.server, ROOT / r) for r in item.get("refs", [])]
        for v in range(1, args.variants + 1):
            seed = random.randrange(2**32)
            t = time.time()
            png = run(args.server, build_workflow(base, prompt, negative, seed, f"holoworlds/{item['id']}", sizes.get(item.get("kind", "card"), kind(item)["size"]), refs))
            (folder / f"{item['id']}-v{v}.png").write_bytes(png)
            (folder / f"{item['id']}-v{v}.seed").write_text(str(seed))
            print(f"[{n}/{len(todo)}] {item['id']} variante {v} ({time.time() - t:.0f} s)")
        contact_sheet(doc)
    if not args.dry_run:
        print(f"Planche : {REVIEW / 'index.html'}")


if __name__ == "__main__":
    main()
