"""PIN codes and district centre points for the 5 starting states (source: GeoNames, CC BY 4.0)."""
import csv, io, zipfile, statistics as st
from pathlib import Path
from collections import defaultdict
D = Path(__file__).resolve().parents[1] / "01_locations"
STATES = ["Gujarat", "Maharashtra", "Rajasthan", "Uttar Pradesh", "Delhi"]
rows = []
with zipfile.ZipFile(D / "geonames_IN_postal.zip") as z:
    for r in csv.reader(io.TextIOWrapper(z.open("IN.txt"), "utf8"), delimiter="\t", quoting=csv.QUOTE_NONE):
        if r[3] in STATES and r[9] and r[10]:
            rows.append((r[1], r[2], r[5], r[3], float(r[9]), float(r[10])))
with open(D / "pincodes_5_states.csv", "w", newline="", encoding="utf8") as f:
    w = csv.writer(f); w.writerow("pincode place district state latitude longitude".split()); w.writerows(sorted(rows))
g = defaultdict(list)
for r in rows: g[r[3], r[2]].append(r)
with open(D / "districts_5_states.csv", "w", newline="", encoding="utf8") as f:
    w = csv.writer(f); w.writerow("state district latitude longitude pincodes".split())
    for (s, d), v in sorted(g.items()):
        w.writerow([s, d, round(st.median(x[4] for x in v), 4), round(st.median(x[5] for x in v), 4), len({x[0] for x in v})])
print(len(rows), "places", len({r[0] for r in rows}), "PIN codes")
for s in STATES: print(s, sorted((k[1], len(v)) for k, v in g.items() if k[0] == s))
