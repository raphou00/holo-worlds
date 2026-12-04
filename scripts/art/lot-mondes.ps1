# Lot du 4 décembre 2026 : les 40 fonds des mondes, les 20 icônes des mondes et
# le logo « HOLO WORLDS », 3 variantes chacun (ComfyUI doit tourner sur :8188).
# Les fonds et les icônes d'abord : ce sont eux que les joueurs voient le plus.
# Le logo se passe par son id, parce que content/ui-art.json garde d'anciennes
# entrées sans image (nuages, cases…) qu'on ne veut plus.
# Ensuite : choisir sur art-review/index.html, puis --pick <id>=N.
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..\..")
$wf = "scripts/art/workflow_qwen_fast.json"
python scripts/art/generate.py --content content/worlds-art.json --workflow $wf --variants 3
python scripts/art/generate.py --content content/world-icons-art.json --workflow $wf --variants 3
python scripts/art/generate.py --content content/ui-art.json --workflow $wf --variants 3 logo
