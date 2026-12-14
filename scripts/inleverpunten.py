"""Zet de export van de Statiegeld Nederland-locatiewijzer (CSV) om naar public/inleverpunten.json.

Bron: Statiegeld Nederland, Locatiewijzer (statiegeldnederland.nl/locatiewijzer), opgehaald 14-12-2026.
Gebruik: python3 scripts/inleverpunten.py <pad/naar/inleverpunten_nl_echt.csv>

Compact formaat, één rij per inleverpunt:
[id, bedrijf, straat_huisnr, postcode_plaats, lat, lng, "ma|di|wo|do|vr|za|zo", flags]
flags is een bitmasker, zie FLAGS hieronder (zelfde volgorde in src/data/inleverpunten.ts).
"""
import csv, json, sys

FLAGS = ['groot_pet', 'klein_pet', 'blik', 'glas', 'krat', 'bonnetje', 'donatie', 'tikkie',
         'automaat_aanwezig', 'vrij_toegankelijk', 'bulk']
DAYS = ['ma', 'di', 'woe', 'do', 'vrij', 'za', 'zo']

rows = []
with open(sys.argv[1], encoding='utf-8') as fh:
    for r in csv.DictReader(fh):
        flags = 0
        for i, f in enumerate(FLAGS):
            if (r.get(f) or '').strip().lower() == 'ja':
                flags |= 1 << i
        rows.append([
            int(r['id']), r['bedrijf'].strip(), r['straat_huisnr'].strip(), r['postcode_plaats'].strip(),
            round(float(r['lat']), 6), round(float(r['lng']), 6),
            '|'.join((r.get(d) or '').strip() for d in DAYS), flags,
        ])

with open('public/inleverpunten.json', 'w', encoding='utf-8') as fh:
    json.dump(rows, fh, ensure_ascii=False, separators=(',', ':'))
print(len(rows), 'inleverpunten')
