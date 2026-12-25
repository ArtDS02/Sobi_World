"""One page with every map rebuilt from its mock: the assembled map beside the mock, by region, for a single review.

  py scripts/art/map2d/mock_sheet.py --mocks <mau-hoan-thien> --built <folder of repack.py --work> --out <folder>
"""

import argparse
import html
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

import profiles

WIDE = 1920
REGIONS = {"forest": "Rừng", "mountain": "Núi", "ruins": "Tàn Tích", "coast": "Bờ Biển Muối", "turtle": "Đảo Mai Rùa", "storm": "Đỉnh Giông Trôi",
           "sleepless": "Thung Lũng Không Ngủ", "darklamp": "Thành Đèn Tắt"}
PAGE = """<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Duyệt 39 map Adventure</title>
<style>
:root{color-scheme:dark}
body{margin:0;background:#16181d;color:#e8e6e1;font:16px/1.5 system-ui,sans-serif}
header,section{max-width:1680px;margin:auto;padding:16px 24px}
nav a{display:inline-block;margin:4px 12px 4px 0;color:#f0c36a}
h1{margin:8px 0;font-size:26px}h2{margin:24px 0 8px;font-size:21px}h3{margin:0 0 8px;font-size:17px}
article{margin:0 0 28px;scroll-margin-top:12px}
.pair{display:grid;grid-template-columns:3fr 2fr;gap:12px;align-items:start}
@media(max-width:900px){.pair{grid-template-columns:1fr}}
figure{margin:0}img{display:block;width:100%;height:auto;border-radius:6px;cursor:zoom-in}
figcaption{margin-top:4px;color:#b3b0a8;font-size:14px}
dialog{border:0;padding:0;max-width:98vw;max-height:98vh;background:#000}dialog img{width:auto;max-width:98vw;max-height:98vh;cursor:zoom-out}
dialog::backdrop{background:#000c}
</style></head><body>
<header><h1>Duyệt 39 map Adventure</h1>
<p>Bên trái là map đã ghép, bên phải là mẫu Codex vẽ. Bấm vào ảnh để phóng to, bấm lần nữa hoặc phím Esc để đóng.</p><nav>%NAV%</nav></header>
%BODY%
<dialog><img alt=""></dialog>
<script>
const box=document.querySelector('dialog'),big=box.querySelector('img');
document.querySelectorAll('.pair img').forEach(i=>i.onclick=()=>{big.src=i.src;big.alt=i.alt;box.showModal()});
box.onclick=()=>box.close();
</script></body></html>
"""


def small(source, target):
    with Image.open(source) as im:
        im = im.convert("RGB")
        im.thumbnail((WIDE, WIDE), Image.Resampling.LANCZOS)
        im.save(target, quality=86, method=4)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for name in ("mocks", "built", "out"):
        parser.add_argument(f"--{name}", required=True, type=Path)
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    notes = {p.stem: json.loads(p.read_text(encoding="utf-8")).get("note", p.stem) for p in sorted((Path(__file__).parent / "mocks").glob("map_*.json"))}
    order = [m["id"] for m in profiles.read_json(profiles.ROOT / "content/adventure/maps.json", "maps")["maps"]]
    ready = [m for m in order if m in notes and (args.mocks / m / "ve/mau-1.png").exists() and (args.built / f"{m}.jpg").exists() and m != "map_forest_edge"]
    work = [(args.built / f"{m}.jpg", args.out / f"{m}.webp") for m in ready] + [(args.mocks / m / "ve/mau-1.png", args.out / f"{m}-mau.webp") for m in ready]
    with ThreadPoolExecutor(6) as pool:
        list(pool.map(lambda pair: small(*pair), work))
    nav, body, number = [], [], 0
    for key, title in REGIONS.items():
        maps = [m for m in ready if m.split("_")[1] == key]
        if not maps:
            continue
        nav.append(f'<a href="#{key}">{title} ({len(maps)})</a>')
        body.append(f'<section id="{key}"><h2>{title}</h2>')
        for m in maps:
            number += 1
            name = html.escape(notes[m])
            body.append(f'<article id="{m}"><h3>{number}. {name}</h3><div class="pair">'
                        f'<figure><img loading="lazy" src="{m}.webp" alt="{name}, map đã ghép"><figcaption>Đã ghép</figcaption></figure>'
                        f'<figure><img loading="lazy" src="{m}-mau.webp" alt="{name}, mẫu"><figcaption>Mẫu</figcaption></figure></div></article>')
        body.append("</section>")
    (args.out / "index.html").write_text(PAGE.replace("%NAV%", "".join(nav)).replace("%BODY%", "\n".join(body)), encoding="utf-8", newline="\n")
    print(f"{len(ready)} maps, missing: {[m for m in notes if m not in ready]}")


if __name__ == "__main__":
    main()
