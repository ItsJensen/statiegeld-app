"""Genereert gesimuleerde data voor het statiegeld-dashboard (taak 7.2 / 7.3).
Periode: 1 juni t/m 30 november 2026. Vaste seed, dus steeds dezelfde uitkomst.
Aannames staan in het bouwplan (sectie Data)."""
import csv, random, datetime as dt, math, os
random.seed(42)
OUT = "data"
D0, D1 = dt.date(2026, 6, 1), dt.date(2026, 11, 30)
DAGEN = [D0 + dt.timedelta(d) for d in range((D1 - D0).days + 1)]
def w(name, header, rows):
    with open(os.path.join(OUT, name), "w", newline="", encoding="utf-8") as f:
        c = csv.writer(f); c.writerow(header); c.writerows(rows)
    print(name, len(rows))

# --- Locaties en automaten ---
REGIO = {"Utrecht": (52.09, 5.12), "Amsterdam": (52.37, 4.90), "Rotterdam": (51.92, 4.48), "Den Haag": (52.08, 4.30), "Eindhoven": (51.44, 5.48)}
KETENS = ["Albert Heijn", "Jumbo", "Plus", "Lidl", "Aldi"]
loc, aut = [], []
lid = 0
for regio, (la, ln) in REGIO.items():
    for i in range(8):
        lid += 1
        typ = "supermarkt" if i < 6 else ("retourshop" if i == 6 else "evenement")
        naam = f"{random.choice(KETENS)} {regio} {i+1}" if typ == "supermarkt" else (f"Retourshop {regio}" if typ == "retourshop" else f"Mobiel punt {regio}")
        loc.append([lid, naam, regio, typ, round(la + random.uniform(-.04, .04), 5), round(ln + random.uniform(-.06, .06), 5)])
        for a in range(2 if typ != "evenement" else 1):
            aut.append([len(aut) + 1, lid, "TOMRA" if random.random() < .8 else "Wincor"])
w("locatie.csv", ["locatie_id", "naam", "regio", "type", "lat", "lng"], loc)
w("automaat.csv", ["automaat_id", "locatie_id", "leverancier"], aut)
LTYPE = {l[0]: l[3] for l in loc}; LREG = {l[0]: l[2] for l in loc}

# --- Goede doelen, partners, beloningen ---
gd = [[1, "Egelopvang Zeist", "Utrecht", 5000], [2, "Voedselbank Utrecht", "Utrecht", 12000], [3, "Plastic Soup Foundation", "Landelijk", 20000], [4, "Dierenasiel Rotterdam", "Rotterdam", 8000], [5, "Speeltuin De Bijenkorf", "Amsterdam", 3000]]
w("goed_doel.csv", ["goed_doel_id", "naam", "regio", "doelbedrag"], gd)
partner = [[1, "Fristi", "producent"], [2, "CanQarrier", "hardware"], [3, "Albert Heijn", "retailer"]]
w("partner.csv", ["partner_id", "naam", "type"], partner)
bel = [[1, 1, "Gratis Fristi", "product", 1.50, 300], [2, 2, "€ 15 korting CanQarrier", "voucher", 15.00, 120], [3, 3, "€ 10 winkeltegoed (+5%)", "winkeltegoed", 10.50, 500], [4, 2, "€ 20 korting CanQarrier", "voucher", 20.00, 60]]
w("beloning.csv", ["beloning_id", "partner_id", "titel", "type", "waarde", "voorraad"], bel)

# --- Gebruikers ---
N_GEBR = 1500
gebr_regio = {g: random.choice(list(REGIO)) for g in range(1, N_GEBR + 1)}
gebr_start = {g: D0 + dt.timedelta(int(random.triangular(0, 182, 40))) for g in gebr_regio}
FRAUDE = {77, 1203}  # twee accounts met verdachte pieken
w("gebruiker.csv", ["gebruiker_id", "regio", "aangemeld_op"], [[g, gebr_regio[g], gebr_start[g].isoformat()] for g in gebr_regio])
gebr_per_regio = {r: [g for g in gebr_regio if gebr_regio[g] == r] for r in REGIO}

# --- Inleveringen ---
inl = []; iid = 0
EVENTDAG = {DAGEN[i] for i in (14, 45, 77, 110, 140)}  # festivals / evenementen
for d in DAGEN:
    m = (d - D0).days / 182
    app_aandeel = .30 + .32 * m                       # app-adoptie groeit
    seizoen = 1.25 if d.month in (7, 8) else (1.0 if d.month in (6, 9) else .85)
    week = {5: 1.6, 6: 1.1, 4: 1.15}.get(d.weekday(), .9)
    for a in aut:
        lid_ = a[1]
        if LTYPE[lid_] == "evenement" and d not in EVENTDAG: continue
        lam = 9 * seizoen * week * (1.4 if LTYPE[lid_] == "retourshop" else 1) * (5 if d in EVENTDAG else 1)
        n = max(0, int(random.gauss(lam, math.sqrt(lam))))
        for _ in range(n):
            iid += 1
            uur = int(min(21, max(8, random.gauss(15 if d.weekday() >= 5 else 17, 2.6))))
            t = dt.datetime.combine(d, dt.time(uur, random.randint(0, 59)))
            groot, klein, blik = random.randint(0, 8), random.randint(0, 10), random.randint(0, 14)
            if groot + klein + blik == 0: blik = 3
            gew = int((groot + klein + blik) * random.uniform(0, .08))
            via_app = random.random() < app_aandeel
            g = ""
            if via_app:
                kand = [x for x in gebr_per_regio[LREG[lid_]] if gebr_start[x] <= d]
                g = random.choice(kand) if kand else ""
                if g == "": via_app = False
            bedrag = round(groot * .25 + klein * .15 + blik * .15, 2)
            inl.append([iid, a[0], g, t.isoformat(sep=" "), groot, klein, blik, gew, bedrag, "app" if via_app else "bon"])
# fraude: 2 accounts met sessies van honderden blikjes
for g in FRAUDE:
    for k in range(6):
        d = random.choice(DAGEN[60:]); a = random.choice(aut)
        for j in range(4):
            iid += 1; t = dt.datetime.combine(d, dt.time(20, 5 + j * 10))
            inl.append([iid, a[0], g, t.isoformat(sep=" "), 0, 0, random.randint(70, 110), 0, 0, "app"])
            inl[-1][8] = round(inl[-1][6] * .15, 2)
inl.sort(key=lambda r: r[3])
w("inlevering.csv", ["inlevering_id", "automaat_id", "gebruiker_id", "datumtijd", "aantal_pet_groot", "aantal_pet_klein", "aantal_blik", "aantal_geweigerd", "bedrag", "via"], inl)

# --- Transacties (wallet) ---
tr = []; tid = 0; saldo = {g: 0.0 for g in gebr_regio}
STORING = {DAGEN[95]}  # dag met koppelingsstoring: 2% van tellingen niet bijgeschreven
gebeurt = []
for r in inl:
    if r[9] == "app": gebeurt.append((r[3], "in", r))
for g in gebr_regio:  # wekelijkse beslismomenten
    for d in DAGEN[::7]:
        if d >= gebr_start[g]: gebeurt.append((dt.datetime.combine(d, dt.time(21, 0)).isoformat(sep=" "), "beslis", g))
gebeurt.sort(key=lambda x: x[0])
geeft = {g: random.random() < .22 for g in gebr_regio}
for ts, soort, x in gebeurt:
    if soort == "in":
        d = dt.date.fromisoformat(ts[:10])
        mis = (d in STORING and random.random() < .02) or random.random() < .003
        if mis: continue
        tid += 1; saldo[x[2]] += x[8]
        tr.append([tid, x[2], x[0], "", "", "inlevering", x[8], ts])
    else:
        g = x; s = saldo[g]
        if s <= 0: continue
        if geeft[g] and random.random() < .7:
            b = round(min(s, random.choice([.5, 1, 1, 2, 2.5, 5])), 2); doel = random.choices([1, 2, 3, 4, 5], [4, 3, 3, 2, 1])[0]
            tid += 1; saldo[g] -= b; tr.append([tid, g, "", doel, "", "donatie", -b, ts])
        elif s >= 5 and random.random() < .55:
            b = round(s, 2); tid += 1; saldo[g] = 0; tr.append([tid, g, "", "", "", "uitbetaling", -b, ts])
        elif s >= 10.5 and random.random() < .08:
            bid = random.choice([1, 3]); b = [x2[4] for x2 in bel if x2[0] == bid][0]
            tid += 1; saldo[g] -= b; tr.append([tid, g, "", "", bid, "beloning", -b, ts])
w("transactie.csv", ["transactie_id", "gebruiker_id", "inlevering_id", "goed_doel_id", "beloning_id", "type", "bedrag", "datumtijd"], tr)

# --- Spaardoelen ---
sp = []
for i, g in enumerate(random.sample(list(gebr_regio), 420), 1):
    soort = random.choices(["eigen", "goed_doel", "beloning"], [5, 2, 3])[0]
    doel = random.choice([1, 2, 3, 4, 5]) if soort == "goed_doel" else ""
    bid = random.choice([2, 4, 1]) if soort == "beloning" else ""
    doelb = {"eigen": random.choice([10, 20, 25, 50]), "goed_doel": random.choice([5, 10, 20]), "beloning": {1: 1.5, 2: 15, 4: 20}.get(bid, 15)}[soort]
    gesp = round(min(doelb, max(0, random.gauss(doelb * .45, doelb * .3))), 2)
    sp.append([i, g, soort, doel, bid, doelb, gesp, "behaald" if gesp >= doelb else "actief", gebr_start[g].isoformat()])
w("spaardoel.csv", ["spaardoel_id", "gebruiker_id", "soort", "goed_doel_id", "beloning_id", "doelbedrag", "gespaard", "status", "gestart_op"], sp)

# --- Transport (retourritten naar telcentrum) ---
KM = {"Utrecht": 38, "Amsterdam": 55, "Rotterdam": 42, "Den Haag": 61, "Eindhoven": 74}
vol = {}
for r in inl:
    lid_ = [a[1] for a in aut if a[0] == r[1]][0] if False else None
aut_loc = {a[0]: a[1] for a in aut}
for r in inl:
    k = (aut_loc[r[1]], r[3][:10]); v = vol.setdefault(k, [0, 0])
    v[0] += (r[4] * .05 + r[5] * .03); v[1] += r[6] * .015   # kg PET, kg blik
rit = []; rid = 0
for l in loc:
    acc = [0, 0]
    for d in DAGEN:
        v = vol.get((l[0], d.isoformat()), [0, 0]); acc[0] += v[0]; acc[1] += v[1]
        if acc[0] + acc[1] > random.uniform(120, 260) or (d.weekday() == 4 and acc[0] + acc[1] > 40):
            rid += 1; km = round(KM[l[2]] * random.uniform(.8, 1.25), 1)
            kg = acc[0] + acc[1]; belading = round(min(100, kg / 300 * 100 * random.uniform(.9, 1.1)), 1)
            rit.append([rid, l[0], d.isoformat(), "Telcentrum " + ("Noord" if l[2] in ("Amsterdam", "Utrecht") else "Zuid"), round(acc[0], 1), round(acc[1], 1), km, belading, round(km * 1.9 + 35, 2), round(km * .92, 1)])
            acc = [0, 0]
w("transport.csv", ["rit_id", "locatie_id", "datum", "telcentrum", "kg_pet", "kg_blik", "km", "beladingsgraad", "kosten", "co2_kg"], rit)

# --- Externe data (Verpact, gesimuleerd): verkochte verpakkingen en recycling ---
ext = []
for mnd in range(6, 12):
    ing = sum(1 for r in inl if int(r[3][5:7]) == mnd)
    pet_ing = sum(r[4] + r[5] for r in inl if int(r[3][5:7]) == mnd); blik_ing = sum(r[6] for r in inl if int(r[3][5:7]) == mnd)
    ext.append([f"2026-{mnd:02d}-01", "PET", int(pet_ing / random.uniform(.74, .82)), None])
    ext.append([f"2026-{mnd:02d}-01", "blik", int(blik_ing / random.uniform(.84, .91)), round(random.uniform(88, 94), 1)])
w("extern_verpact.csv", ["maand", "materiaal", "verkocht_aantal", "recycling_pct"], ext)

# --- Datumtabel ---
NL_D = ["ma", "di", "wo", "do", "vr", "za", "zo"]; NL_M = ["", "jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"]
w("datum.csv", ["datum", "jaar", "maand_nr", "maand", "week", "dag_nr", "dag", "weekend"],
  [[d.isoformat(), d.year, d.month, NL_M[d.month], d.isocalendar()[1], d.weekday() + 1, NL_D[d.weekday()], int(d.weekday() >= 5)] for d in DAGEN])
