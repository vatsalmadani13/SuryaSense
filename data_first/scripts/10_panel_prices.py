"""Panel sizes and prices for each brand. Prices read from public pages on 29 Dec 2026.
Edit the lists to update, then run again. Writes two CSV files and the website's panel-sizes.json."""
import csv, json, statistics as st
from common import ROOT
OUT = ROOT / "09_prices"
WEB = ROOT.parent / "frontend/src/data/panel-sizes.json"
DAY = "2026-12-29"
GST = 1.05
IM = "https://www.indiamart.com/proddetail/"
RAY = "https://dir.indiamart.com/impcat/rayzon-solar-panel.html"

# brand, type, first watt, last watt (5 W steps), where the sizes come from
SIZES = [
    ("adani", "Mono PERC", 540, 555, "05_datasheets/adani/shine-perc-g2g-gen-ii.pdf"),
    ("adani", "TOPCon", 550, 580, "05_datasheets/adani/shine-topcon-g2g-gen-ii.pdf"),
    ("adani", "TOPCon", 610, 640, "https://www.adanisolar.com/product-topcon-shine-series"),
    ("rayzon", "Mono PERC", 540, 555, "05_datasheets/rayzon/bifacial-g2g.pdf"),
    ("rayzon", "TOPCon", 580, 600, "05_datasheets/rayzon/topcon-domestic.pdf"),
    ("rayzon", "TOPCon", 610, 630, "05_datasheets/rayzon/topcon-210r.pdf"),
    ("goldi", "TOPCon", 565, 595, "05_datasheets/goldi/module-catalogue.pdf"),
    ("goldi", "TOPCon", 600, 620, "05_datasheets/goldi/module-catalogue.pdf"),
    ("waaree", "Mono PERC", 540, 540, "https://shop.waaree.com/waaree-540wp-144cells-24-volts-framed-dual-glass-mono-perc-bifacial-dcr-solar-modules/"),
    ("waaree", "Small TOPCon", 435, 460, "05_datasheets/waaree/topcon-435-460.pdf"),
    ("waaree", "TOPCon", 560, 600, "05_datasheets/waaree/topcon-560-600.pdf"),
    ("waaree", "TOPCon", 605, 635, "05_datasheets/waaree/topcon-600-635.pdf"),
    ("tata", "Mono PERC", 540, 550, "https://solarbasti.in/tata-solar-panel-price-list-2026-rates-subsidy/"),
    ("tata", "Mono PERC", 570, 600, "05_datasheets/tata/tp600-glass-glass.pdf"),
    ("premier", "Mono PERC", 530, 560, "05_datasheets/premier/pe-144-perc-530-560.pdf"),
    ("premier", "TOPCon", 560, 590, "05_datasheets/premier/pe-144-topcon-560-590.pdf"),
    ("premier", "TOPCon", 595, 640, "05_datasheets/premier/pe-132-topcon-580-640.pdf"),
]

# brand, type, listed watts, low and high price per watt, GST, used in the median, note, link
PRICES = [
    ("adani", "Mono PERC", "540-560", 21.85, 23.00, "excluded", 1, "maker's own site", "https://www.adanisolar.com/Product-MonoPERC-Shine"),
    ("adani", "TOPCon", "610-640", 24.10, 25.30, "excluded", 1, "maker's own site", "https://www.adanisolar.com/product-topcon-shine-series"),
    ("rayzon", "Mono PERC", "550", 23.30, 23.30, "not stated", 1, "dealer listing", RAY),
    ("rayzon", "Mono PERC", "540-555", 22.99, 22.99, "not stated", 1, "dealer listing", RAY),
    ("rayzon", "TOPCon", "600", 24, 24, "not stated", 1, "dealer listing", RAY),
    ("rayzon", "TOPCon", "580-600", 22.99, 22.99, "not stated", 1, "dealer listing", RAY),
    ("rayzon", "TOPCon", "610", 25, 25, "not stated", 1, "dealer listing", RAY),
    ("rayzon", "TOPCon", "600", 16900 / 600, 16900 / 600, "not stated", 1, "dealer listing, Rs 16,900 per panel", RAY),
    ("goldi", "TOPCon", "590", 26.50, 26.50, "not stated", 1, "dealer, Chhatrapati Sambhajinagar", IM + "goldi-solar-panel-dcr-2854915404773.html"),
    ("goldi", "TOPCon", "575", 22.50, 22.50, "not stated", 1, "dealer, Faridabad", IM + "goldy-solar-dcr-topcon-2859231980473.html"),
    ("goldi", "TOPCon", "600", 14850 / 600, 14850 / 600, "not stated", 0, "not used: DCR not stated", IM + "600-wp-goldi-heloc-plus-solar-panel-2859093488012.html"),
    ("waaree", "Mono PERC", "540", 14499 / 540, 14499 / 540, "included", 1, "maker's own shop, Rs 14,499 per panel", "https://shop.waaree.com/waaree-540wp-144cells-24-volts-framed-dual-glass-mono-perc-bifacial-dcr-solar-modules/"),
    ("waaree", "TOPCon", "585", 16999 / 585, 16999 / 585, "included", 1, "maker's own shop, Rs 16,999 per panel", "https://shop.waaree.com/waaree-585wp-144cells-24-volts-n-type-framed-dual-glass-bifacial-dcr-solar-module-vz55/"),
    ("waaree", "TOPCon", "not stated", 23.50, 23.50, "not stated", 1, "dealer, Surat", IM + "waaree-dcr-topcon-modules-2855383062033.html"),
    ("waaree", "TOPCon", "560-580", 26.50, 26.50, "not stated", 1, "dealer, Khamgaon", IM + "waaree-560-wp-bifacial-topcon-dcr-2857226906333.html"),
    ("tata", "Mono PERC", "500-550", 27, 33, "excluded", 1, "private guide", "https://solarbasti.in/tata-solar-panel-price-list-2026-rates-subsidy/"),
    ("tata", "Mono PERC", "540", 28, 28, "not stated", 1, "dealer, Surat", IM + "540w-tata-solar-panel-2859099459812.html"),
    ("tata", "Mono PERC", "540", 27, 27, "not stated", 1, "dealer, Siliguri", IM + "tata-power-540wp-dcr-solar-panel-2855624443788.html"),
    ("premier", "Mono PERC", "540-550", 24.50, 24.50, "not stated", 1, "dealer, New Delhi", IM + "premier-540-550w-dcr-solar-module-2857346297755.html"),
    ("premier", "Mono PERC", "540", 15876 / 540, 15876 / 540, "included", 1, "dealer, Lucknow, Rs 15,876 per panel; equals Rs 28 x 540 + 5%, so tax looks included", IM + "540wp-dcr-premier-energies-mono-perc-solar-panel-2857752822573.html"),
    ("premier", "Mono PERC", "540", 15500 / 540, 15500 / 540, "not stated", 1, "dealer, Guwahati, Rs 15,500 per panel", IM + "premier-energies-540w-dcr-mono-perc-bifacial-module-2855720478048.html"),
    ("premier", "TOPCon", "590-620", 24.50, 24.50, "not stated", 1, "dealer, Kanpur", IM + "premier-energies-topcon-bifacial-solar-panel-590w-620w-dcr-2859768425555.html"),
    ("premier", "TOPCon", "560-590", 25.20, 25.20, "not stated", 1, "dealer, Bengaluru", IM + "dcr-premier-energies-560-590w-144-cells-topcon-bifacial-solar-panel-2859331350755.html"),
]


def with_tax(row):
    middle = (row[3] + row[4]) / 2
    return middle if row[5] == "included" else middle * GST


def save(name, head, rows):
    with open(OUT / name, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f); w.writerow(head); w.writerows(rows)


save("panel_prices.csv", "brand type watts low_per_watt high_per_watt gst used note source_link with_gst checked_on".split(),
     [(*r[:3], round(r[3], 2), round(r[4], 2), r[5], "yes" if r[6] else "no", *r[7:], round(with_tax(r), 2), DAY) for r in PRICES])
save("panel_sizes.csv", "brand type from_watt to_watt source".split(), SIZES)

web = {}
for brand, kind, first, last, _ in SIZES:
    found = [with_tax(r) for r in PRICES if r[0] == brand and r[1] == kind and r[6]]
    price = round(st.median(found), 1) if found else None
    label = "PERC" if kind == "Mono PERC" else "TOPCon"  # short names fit the menu
    web.setdefault(brand, []).extend(
        {"watt": w, "type": label, "perWatt": price, "prices": len(found)} for w in range(first, last + 1, 5))
WEB.write_text(json.dumps(web, separators=(",", ":")), encoding="utf-8")
for b, o in web.items():
    print(b, len(o), sorted({(x["type"], x["perWatt"], x["prices"]) for x in o}, key=str))
