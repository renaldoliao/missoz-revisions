"""Smaller copies of the site's photos for normal display (the originals stay for zoom).

Run from artifacts/miss-oz after adding or replacing a photo in public/images:
    python3 scripts/make-image-sizes.py
It writes public/images/sized/<name>-480.webp and -960.webp for every photo wider than
that, and src/lib/imageSizes.ts listing them for the site to use.
Copies are only ever smaller than the original, made with high-quality resampling.
"""
import json, os
from PIL import Image

ROOT = 'public'
WIDTHS = [480, 960]
# the logo is shown small in the header, so it gets smaller copies
SPECIAL = {'images/logo-official.webp': [160, 320]}
SKIP = ('images/mobile/', 'images/sized/', 'images/unused-assets/')
widths = {}
for dirpath, _, files in os.walk(os.path.join(ROOT, 'images')):
    for f in sorted(files):
        if not f.endswith('.webp'):
            continue
        full = os.path.join(dirpath, f)
        key = os.path.relpath(full, ROOT).replace(os.sep, '/')
        if key.startswith(SKIP):
            continue
        im = Image.open(full)
        w, h = im.size
        targets = SPECIAL.get(key, WIDTHS)
        if w <= targets[0]:
            continue
        widths[key] = [w] + [t for t in targets if t < w]
        for target in targets:
            if target >= w:
                continue
            out = os.path.join(ROOT, 'images/sized', key[len('images/'):-5] + f'-{target}.webp')
            if os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(full):
                continue
            os.makedirs(os.path.dirname(out), exist_ok=True)
            mode = 'RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB'
            small = im.convert(mode).resize((target, round(h * target / w)), Image.LANCZOS)
            small.save(out, 'WEBP', quality=86, method=6)

with open('src/lib/imageSizes.ts', 'w') as fh:
    fh.write('// Made by scripts/make-image-sizes.py. Each photo that has smaller copies: [full width, ...widths of the copies].\n')
    fh.write('export const IMAGE_SIZES: Record<string, number[]> = ' + json.dumps(widths, indent=2, sort_keys=True) + ';\n')
print(len(widths), 'photos with smaller copies')
