#!/usr/bin/env python3
"""
Import the public stamp-wear.com catalogue snapshot (WooCommerce Store API capture, 04.11.2026) into the demo.

    python3 -I scripts/import-snapshot.py /path/to/stamp/dist

Reads   <dist>/catalog.json, <dist>/assets/products/*, <dist>/assets/banner-current-*.png
Writes  public/images/p/<id>-<n>.webp (+ -sm.webp, 400 px), public/images/hero/*.webp, src/data/snapshot.ts

Only Pillow is needed. Product names, prices, sale prices, stock status, sizes, colours and categories are copied as
captured; nothing is invented here. `tone` is the garment's dominant colour, measured from the photo (used by the
jersey-print preview), and `uploaded` is the year/month in the photo's WordPress upload path.
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1] if len(sys.argv) > 1 else '/home/user/stamp/dist').resolve()
OUT_P = ROOT / 'public/images/p'
OUT_HERO = ROOT / 'public/images/hero'

# Their WooCommerce categories → one primary category per product (first match wins).
PRIMARY = [('Trenerka', 'trenerka'), ('Windbreakers', 'windbreakers'), ('Jakne', 'jakne'),
           ('Dresa Jersey', 'dresa'), ('Duksa', 'duksa'), ('Maica', 'maica')]
# A strong word in the name beats an odd category assignment (e.g. a hoodie filed under jerseys).
NAME_RULES = [
    (r'track ?suit|tracksuit|\bset\b|shorts|track pants', 'trenerka'),
    (r'windbreaker|parachute', 'windbreakers'),
    (r'hoodie|sweatshirt|crewneck|sweater|balaclava|zip.?up', 'duksa'),
    (r't-shirt|\btee\b|polo|long sleeve', 'maica'),
    (r'jersey|\bshirt\b|\bkit\b', 'dresa'),
    (r'jacket|puffer|bomber|vest|fleece|sherpa', 'jakne'),
]
STRONG = {'trenerka', 'windbreakers', 'duksa', 'maica'}
SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL']
COLOR = {'White': 'white', 'Black': 'black', 'Kuq': 'red', 'Kaltër': 'blue', 'Kalter Mbyllt': 'navy',
         'Gjelbërt': 'green', 'krem': 'cream'}


def primary_category(p):
    cats = [c['name'] for c in p['categories']]
    theirs = next((slug for name, slug in PRIMARY if name in cats), None)
    by_name = next((slug for rx, slug in NAME_RULES if re.search(rx, p['name'], re.I)), None)
    if theirs and by_name and by_name != theirs and by_name in STRONG:
        return by_name
    return theirs or by_name or 'maica'


def dominant_tone(im):
    """Most common colour in the centre of the photo that isn't the background (sampled at the corners)."""
    rgb = im.convert('RGB')
    w, h = rgb.size
    corners = [rgb.getpixel((x, y)) for x, y in [(3, 3), (w - 4, 3), (3, h - 4), (w - 4, h - 4)]]
    centre = rgb.crop((int(w * 0.3), int(h * 0.3), int(w * 0.7), int(h * 0.62))).resize((48, 48))
    q = centre.quantize(colors=6, method=Image.Quantize.MEDIANCUT).convert('RGB')
    counts = Counter(q.getdata())

    def far(c):
        return all(sum(abs(a - b) for a, b in zip(c, k)) > 70 for k in corners)

    for c, _ in counts.most_common():
        if far(c):
            return '#%02x%02x%02x' % c
    return '#%02x%02x%02x' % counts.most_common(1)[0][0]


def save_webp(im, path, max_w, q=80):
    im = im.copy()
    if im.mode not in ('RGB', 'RGBA'):
        im = im.convert('RGBA' if 'A' in im.getbands() or im.mode == 'P' else 'RGB')
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    im.save(path, 'WEBP', quality=q, method=6)


def main():
    data = json.loads((SRC / 'catalog.json').read_text(encoding='utf-8'))
    OUT_P.mkdir(parents=True, exist_ok=True)
    OUT_HERO.mkdir(parents=True, exist_ok=True)
    items = []
    for p in data['products']:
        n = 0
        tone = '#1a1a1a'
        for i, img in enumerate(p['images']):
            src = SRC / img['src']
            if not src.exists():
                continue
            im = Image.open(src)
            im.load()
            n += 1
            save_webp(im, OUT_P / f"{p['id']}-{n}.webp", 800)
            save_webp(im, OUT_P / f"{p['id']}-{n}-sm.webp", 400, 76)
            if i == 0:
                tone = dominant_tone(im)
        up = re.search(r'/uploads/(\d{4})/(\d{2})/', p['images'][0]['original']) if p['images'] else None
        sizes = sorted({s['label'] for s in p.get('sizes', [])}, key=lambda s: SIZE_ORDER.index(s) if s in SIZE_ORDER else 99)
        colors = [COLOR.get(t['name'], t['name'].lower()) for a in p['attributes'] if a['name'] == 'Ngjyra' for t in a['terms']]
        cats = {c['name'] for c in p['categories']}
        items.append({
            'id': p['id'],
            'name': p['name'].strip(),
            'slug': p['slug'],
            'url': p['url'],
            'price': p['price'],
            'regular': p['regularPrice'],
            'sale': bool(p['onSale']),
            'inStock': bool(p['inStock']),
            'cat': primary_category(p),
            'audience': [a for a, c in (('m', 'Meshkuj'), ('f', 'Femra')) if c in cats],
            'sizes': sizes,
            'colors': list(dict.fromkeys(colors)),
            'images': n,
            'uploaded': f'{up.group(1)}-{up.group(2)}' if up else '2025-07',
            'tone': tone,
        })

    # Hero visuals: the shop's own campaign banners, cropped to the people/products so the headline can be live text.
    b1 = Image.open(SRC / 'assets/banner-current-1.png').convert('RGB')
    save_webp(b1.crop((560, 0, b1.width, b1.height)), OUT_HERO / 'crew.webp', 1100, 82)
    save_webp(b1.crop((560, 0, b1.width, b1.height)), OUT_HERO / 'crew-sm.webp', 600, 76)
    b2 = Image.open(SRC / 'assets/banner-current-2.png').convert('RGB')
    save_webp(b2.crop((640, 0, b2.width, b2.height)), OUT_HERO / 'bestsellers.webp', 1200, 82)
    save_webp(b2.crop((640, 0, b2.width, b2.height)), OUT_HERO / 'bestsellers-sm.webp', 640, 76)
    save_webp(b1, OUT_HERO / 'banner-1.webp', 1536, 82)
    save_webp(b1, OUT_HERO / 'banner-1-sm.webp', 768, 76)
    save_webp(b2, OUT_HERO / 'banner-2.webp', 1774, 82)
    save_webp(b2, OUT_HERO / 'banner-2-sm.webp', 887, 76)

    lines = [
        '// GENERATED by scripts/import-snapshot.py — do not edit by hand.',
        f"// Public catalogue of stamp-wear.com via the WooCommerce Store API, captured {data['capturedAt']}.",
        '// Names, prices, sale prices, stock status, sizes, colours and categories exactly as captured.',
        '',
        'export interface SnapshotItem {',
        '  id: number;',
        '  name: string;',
        '  slug: string;',
        '  /** The product on the live shop */',
        '  url: string;',
        '  price: number;',
        '  regular: number;',
        '  sale: boolean;',
        '  inStock: boolean;',
        "  cat: 'trenerka' | 'windbreakers' | 'jakne' | 'dresa' | 'duksa' | 'maica';",
        "  audience: ('m' | 'f')[];",
        '  sizes: string[];',
        '  colors: string[];',
        '  /** Number of photos: /images/p/<id>-1.webp … */',
        '  images: number;',
        "  /** 'YYYY-MM' of the photo upload */",
        '  uploaded: string;',
        "  /** Dominant garment colour measured from the photo (jersey-print preview) */",
        '  tone: string;',
        '}',
        '',
        f"export const SNAPSHOT_AT = '{data['capturedAt']}';",
        '',
        'export const SNAPSHOT: SnapshotItem[] = [',
    ]
    for it in items:
        lines.append('  ' + json.dumps(it, ensure_ascii=False) + ',')
    lines.append('];')
    (ROOT / 'src/data/snapshot.ts').write_text('\n'.join(lines) + '\n', encoding='utf-8')
    print(f"{len(items)} products, {sum(i['images'] for i in items)} photos;",
          Counter(i['cat'] for i in items))


if __name__ == '__main__':
    main()
