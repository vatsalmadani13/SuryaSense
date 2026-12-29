"""Adds more public price lists (full system, before subsidy) read on 28 Dec 2026."""
import csv
from pathlib import Path

FILE = Path(__file__).resolve().parent.parent / "09_prices" / "system_prices.csv"
K = 1000
# state, type, link, note, {kW: (low, high)} in thousand rupees
NEW = [
    ("Maharashtra", "installer", "https://prioritysolarsolutions.com/solar-panel-price", "GST included",
     {1: (70, 80), 2: (164, 178), 4: (250, 268), 5: (307, 328), 10: (551, 590)}),
    ("Maharashtra", "installer", "https://spectrasolarpower.com/blog/solar-panel-price-in-maharashtra", "",
     {1: (53, 53), 2: (106, 106), 3: (159, 159), 4: (200, 200), 5: (250, 250), 6: (300, 300), 7: (350, 350), 8: (400, 400), 9: (450, 450), 10: (500, 500)}),
    ("Maharashtra", "installer", "https://www.saptasuryasolar.com/blog/solar-panel-price-maharashtra-2026", "",
     {1: (75, 75), 2: (150, 150), 3: (225, 225), 5: (340, 340), 10: (680, 680)}),
    ("Maharashtra", "guide", "https://solarcalculator24.com/solar-panels/state/maharashtra/", "",
     {1: (77, 77), 2: (144, 144), 3: (204, 204), 5: (328, 328), 10: (625, 625)}),
    ("Maharashtra", "guide", "https://solarsavingshub.org/india/state-solar/maharashtra/5kw-solar-system-price/", "low is single phase, high is three phase", {5: (265, 290)}),
    ("Maharashtra", "installer", "https://shritejsolar.com/blog/3kw-solar-system-price-in-maharashtra-2026", "", {3: (180, 240)}),
    ("Rajasthan", "installer", "https://www.heavengreenenergy.com/blog/solar-cost-jaipur-3kw-5kw-10kw", "Jaipur",
     {3: (193, 223), 5: (253, 293), 10: (393, 473)}),
    ("Rajasthan", "guide", "https://solaspark.com/blog/solar-panel-price-rajasthan", "",
     {1: (65, 85), 2: (115, 150), 5: (255, 340), 10: (480, 650)}),
    ("Rajasthan", "installer", "https://www.jaipursolar.in/blog/solar-panel-cost-jaipur.html", "Jaipur",
     {1: (75, 85), 2: (110, 140), 3: (152, 215), 5: (254, 300)}),
    ("Rajasthan", "maker", "https://bluebirdsolar.com/blogs/all/solar-panel-price-in-rajasthan", "",
     {1: (55, 75), 2: (100, 140), 3: (165, 210), 5: (275, 340), 10: (520, 640)}),
    ("Uttar Pradesh", "installer", "https://rudranshsolartech.com/rooftop-solar-system-price-in-lucknow/", "Lucknow",
     {1: (65, 85), 2: (120, 160), 3: (160, 215), 5: (210, 320), 10: (450, 650)}),
    ("Uttar Pradesh", "installer", "https://www.bharatsolarshakti.com/blog/solar-panel-prices-lucknow/", "Lucknow",
     {2: (120, 160), 3: (180, 210), 5: (290, 340), 10: (500, 600)}),
    ("Uttar Pradesh", "maker", "https://bluebirdsolar.com/blogs/all/solar-panel-price-in-uttar-pradesh", "",
     {1: (70, 90), 2: (120, 160), 3: (180, 230), 5: (300, 360), 10: (550, 650)}),
    ("Delhi", "installer", "https://www.solarindiaent.com/solar-panel-price-in-delhi-ncr-complete-price-guide", "",
     {1: (55, 80), 2: (90, 130), 3: (135, 190), 5: (220, 320), 10: (450, 650)}),
    ("Delhi", "installer", "https://bridgewaypower.in/blog/cost-of-solar-installation-delhi-ncr", "GST included",
     {3: (240, 240), 5: (343.035, 343.035), 10: (629.442, 629.442)}),
    ("Delhi", "maker", "https://bluebirdsolar.com/blogs/all/solar-panel-price-in-delhi-2026", "",
     {1: (55, 85), 2: (100, 150), 3: (160, 225), 5: (250, 350), 10: (450, 650)}),
    ("Delhi", "installer", "https://www.solarsquad.in/blogs/solar-panel-price-in-delhi/", "",
     {1: (65, 75), 2: (125, 145), 3: (185, 220), 5: (310, 360), 10: (550, 650)}),
    ("Delhi", "installer", "https://unifysolar.in/cost-of-solar-panel-installation-in-delhi-2026-guide/", "",
     {1: (75, 85), 2: (150, 170), 3: (189, 215), 4: (252, 285), 5: (315, 357), 10: (530, 600)}),
    ("Gujarat", "installer", "https://aviratenergy.com/solar-system-price-gujarat/", "",
     {1: (55, 75), 2: (110, 150), 3: (165, 210), 5: (250, 330)}),
    ("Gujarat", "guide", "https://connectsolar.in/solar-panel-cost/gujarat", "",
     {1: (50, 70), 2: (100, 140), 3: (150, 210), 4: (200, 280), 5: (250, 350), 6: (300, 420), 8: (400, 560), 10: (500, 700)}),
    ("Gujarat", "installer", "https://pravegsolar.in/solar-panel-price-in-gujarat-2026/", "",
     {1: (52, 57), 2: (105, 114), 3: (157, 172), 5: (262, 287), 10: (525, 574)}),
]
with open(FILE, encoding="utf-8-sig", newline="") as f:
    rows = list(csv.reader(f))
known = {(r[0], r[1], r[6]) for r in rows}
added = 0
for state, kind, link, note, prices in NEW:
    for kw, (low, high) in prices.items():
        if (state, str(kw), link) not in known:
            rows.append([state, kw, round(low * K), round(high * K), kind, note, link, "2026-12-28"])
            added += 1
with open(FILE, "w", encoding="utf-8-sig", newline="") as f:
    csv.writer(f).writerows(rows)
print("Added", added, "prices. Total", len(rows) - 1)
