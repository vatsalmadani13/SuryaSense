"""PM10, PM2.5 and dust from CAMS via Open-Meteo (CC BY 4.0). Cities: Aug 2022-2025 hourly. Districts: 2025 daily averages."""
import csv, gzip, time
from collections import defaultdict
from common import *
O = ROOT/"03_dust"; V = ["pm10","pm2_5","dust"]
def q(lat, lon, a, b): return get("https://air-quality-api.open-meteo.com/v1/air-quality", dict(latitude=lat, longitude=lon, hourly=",".join(V), start_date=a, end_date=b, timezone="Asia/Kolkata"), 6)
with gzip.open(O/"city_hourly_2022_2025.csv.gz", "wt", newline="", encoding="utf8") as f:
    w = csv.writer(f); w.writerow(["state","city","time_ist"]+V)
    for c in CITIES:
        n = 0
        for a, b in [("2022-08-01","2022-12-31"),("2023-01-01","2023-12-31"),("2024-01-01","2024-12-31"),("2025-01-01","2025-12-31")]:
            j = q(c[2], c[3], a, b); time.sleep(8)
            if j:
                for r in zip(j["hourly"]["time"], *[j["hourly"][k] for k in V]):
                    if r[1] is not None: w.writerow([c[1], c[0], *r]); n += 1
        print(c[0], n, flush=True)
n = 0; ds = districts()
with open(O/"district_daily_2025.csv", "w", newline="", encoding="utf8") as f:
    w = csv.writer(f); w.writerow(["state","district","date"]+[k+"_mean" for k in V])
    for d in ds:
        j = q(d["latitude"], d["longitude"], "2025-01-01", "2025-12-31"); time.sleep(10)
        if not j: continue
        n += 1; g = defaultdict(list)
        for r in zip(j["hourly"]["time"], *[j["hourly"][k] for k in V]):
            if None not in r: g[r[0][:10]].append(r[1:])
        for t, v in sorted(g.items()): w.writerow([d["state"], d["district"], t]+[round(sum(x)/len(x), 1) for x in zip(*v)])
print("districts", n, "of", len(ds))
