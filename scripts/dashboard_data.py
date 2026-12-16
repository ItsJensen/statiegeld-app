"""Vat de gesimuleerde dashboarddata (taak 7.2) samen tot public/dashboard/data.json.

Gebruik: python3 scripts/dashboard_data.py <map met de CSV's>
De samenvatting is per dag en per locatie, zodat het dashboard in de browser snel kan filteren
op periode, regio, type locatie en locatie. Rekenregels volgen KPI-maatregelen.dax.
"""
import csv, json, os, sys
from collections import defaultdict
from datetime import date, timedelta

D = sys.argv[1]
def rows(name):
    with open(os.path.join(D, name + '.csv'), encoding='utf-8') as fh:
        return list(csv.DictReader(fh))
def num(v):
    return float(v) if v not in ('', None) else 0.0

start = date(2026, 6, 1)
days = [(start + timedelta(i)).isoformat() for i in range(183)]
day_idx = {d: i for i, d in enumerate(days)}

loc = rows('locatie')
loc_idx = {r['locatie_id']: i for i, r in enumerate(loc)}
regios = sorted({r['regio'] for r in loc})
reg_idx = {r: i for i, r in enumerate(regios)}
aut_loc = {r['automaat_id']: loc_idx[r['locatie_id']] for r in rows('automaat')}
user_reg = {r['gebruiker_id']: reg_idx.get(r['regio'], -1) for r in rows('gebruiker')}

# Inleveringen per dag x locatie x kanaal
inl = defaultdict(lambda: [0, 0, 0, 0, 0, 0.0])  # n, groot, klein, blik, geweigerd, bedrag
inl_loc = {}
per_hour = defaultdict(int)  # (gebruiker, uur) -> verpakkingen
hour_loc = {}
hours = defaultdict(lambda: [0] * 24)  # loc -> verpakkingen per uur
for r in rows('inlevering'):
    d = day_idx.get(r['datumtijd'][:10])
    if d is None:
        continue
    li = aut_loc[r['automaat_id']]
    inl_loc[r['inlevering_id']] = li
    app = 1 if r['via'] == 'app' else 0
    a = inl[(d, li, app)]
    g, k, b = int(r['aantal_pet_groot']), int(r['aantal_pet_klein']), int(r['aantal_blik'])
    a[0] += 1; a[1] += g; a[2] += k; a[3] += b; a[4] += int(r['aantal_geweigerd']); a[5] += float(r['bedrag'])
    hours[li][int(r['datumtijd'][11:13])] += g + k + b
    if r['gebruiker_id']:
        key = (r['gebruiker_id'], r['datumtijd'][:13])
        per_hour[key] += g + k + b
        hour_loc[key] = li

# Transacties
cred = defaultdict(float)        # (dag, loc) -> bijgeschreven inlevering
wallet = defaultdict(float)      # (dag, regio gebruiker) -> netto
flows = defaultdict(lambda: [0.0, 0.0, 0.0, 0])  # (dag, regio) -> bijgeschreven, uitbetaald, gedoneerd, aantal uitbetalingen
don = defaultdict(lambda: [0.0, 0])   # (dag, doel, regio) -> bedrag, aantal
claim = defaultdict(int)         # (dag, beloning, regio) -> aantal
gd = rows('goed_doel'); gd_idx = {r['goed_doel_id']: i for i, r in enumerate(gd)}
bel = rows('beloning'); bel_idx = {r['beloning_id']: i for i, r in enumerate(bel)}
for r in rows('transactie'):
    d = day_idx.get(r['datumtijd'][:10])
    if d is None:
        continue
    ri = user_reg.get(r['gebruiker_id'], -1)
    amt = float(r['bedrag'])
    wallet[(d, ri)] += amt
    t = r['type']
    f = flows[(d, ri)]
    if t == 'inlevering': f[0] += amt
    elif t == 'uitbetaling': f[1] += -amt; f[3] += 1
    elif t == 'donatie': f[2] += -amt
    if t == 'inlevering' and r['inlevering_id'] in inl_loc:
        cred[(d, inl_loc[r['inlevering_id']])] += amt
    elif t == 'donatie':
        x = don[(d, gd_idx[r['goed_doel_id']], ri)]; x[0] += -amt; x[1] += 1
    elif t == 'beloning':
        claim[(d, bel_idx[r['beloning_id']], ri)] += 1

peaks = sorted(
    [[int(u), h[:10], int(h[11:13]), hour_loc[(u, h)], n] for (u, h), n in per_hour.items() if n > 200],
    key=lambda p: -p[4])

sp = [[user_reg.get(r['gebruiker_id'], -1), r['soort'], gd_idx.get(r['goed_doel_id'], -1),
       bel_idx.get(r['beloning_id'], -1), num(r['doelbedrag']), num(r['gespaard']), r['status'],
       r['gebruiker_id']] for r in rows('spaardoel')]


r2 = lambda x: round(x, 2)
out = {
    'bron': 'Gesimuleerde data (taak 7.2), juni t/m november 2026. Gemaakt met genereer_data.py (seed 42).',
    'days': days,
    'regios': regios,
    'locaties': [[r['naam'], reg_idx[r['regio']], r['type'], float(r['lat']), float(r['lng'])] for r in loc],
    'inl': [[d, l, app] + v[:5] + [r2(v[5])] for (d, l, app), v in sorted(inl.items())],
    'cred': [[d, l, r2(v)] for (d, l), v in sorted(cred.items())],
    'wallet': [[d, ri, r2(v)] for (d, ri), v in sorted(wallet.items())],
    'flows': [[d, ri, r2(v[0]), r2(v[1]), r2(v[2]), v[3]] for (d, ri), v in sorted(flows.items())],
    'don': [[d, g, ri, r2(v[0]), v[1]] for (d, g, ri), v in sorted(don.items())],
    'claim': [[d, b, ri, n] for (d, b, ri), n in sorted(claim.items())],
    'spaardoel': sp,
    'hours': [hours[i] for i in range(len(loc))],
    'extern': [[r['maand'][:7], r['materiaal'], int(r['verkocht_aantal']), num(r['recycling_pct']) or None] for r in rows('extern_verpact')],
    'goededoelen': [[r['naam'], r['regio'], num(r['doelbedrag'])] for r in gd],
    'partners': [r['naam'] for r in rows('partner')],
    'beloningen': [[r['titel'], int(r['partner_id']) - 1] for r in bel],
}
os.makedirs('public/dashboard', exist_ok=True)
with open('public/dashboard/data.json', 'w', encoding='utf-8') as fh:
    json.dump(out, fh, ensure_ascii=False, separators=(',', ':'))
print({k: len(v) for k, v in out.items() if isinstance(v, list)})
