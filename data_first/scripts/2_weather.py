"""NASA POWER: daily weather per district and hourly per city, 2021-2025."""
import csv, gzip
from concurrent.futures import ThreadPoolExecutor
from common import *
O = ROOT/"02_weather"; DP = "ALLSKY_SFC_SW_DWN,CLRSKY_SFC_SW_DWN,T2M,T2M_MAX,T2M_MIN,RH2M,WS2M,PRECTOTCORR".split(",")
HP = "ALLSKY_SFC_SW_DWN,CLRSKY_SFC_SW_DWN,ALLSKY_SFC_SW_DNI,ALLSKY_SFC_SW_DIFF,T2M,RH2M,WS2M,PRECTOTCORR".split(",")
def power(kind, lat, lon, P, y0=2021, y1=2025):
    j = get(f"https://power.larc.nasa.gov/api/temporal/{kind}/point", dict(parameters=",".join(P), community="RE", latitude=lat, longitude=lon, start=f"{y0}0101", end=f"{y1}1231", format="JSON", **({"time-standard":"LST"} if kind=="hourly" else {})))
    return j and j["properties"]["parameter"]
clean = lambda v: "" if v == -999 else v
ds = districts()
def day(d): return d, power("daily", d["latitude"], d["longitude"], DP)
n = 0
with gzip.open(O/"district_daily_2021_2025.csv.gz", "wt", newline="", encoding="utf8") as f, ThreadPoolExecutor(4) as ex:
    w = csv.writer(f); w.writerow(["state","district","date"]+DP)
    for d, p in ex.map(day, ds):
        if not p: continue
        n += 1
        for t in p[DP[0]]: w.writerow([d["state"], d["district"], f"{t[:4]}-{t[4:6]}-{t[6:]}"]+[clean(p[k][t]) for k in DP])
print("daily districts", n, "of", len(ds), flush=True)
def hour(c):
    out = []
    for y in range(2021, 2026):
        p = power("hourly", c[2], c[3], HP, y, y)
        if p: out += [[c[1], c[0], f"{t[:4]}-{t[4:6]}-{t[6:8]} {t[8:]}:00"]+[clean(p[k][t]) for k in HP] for t in p[HP[0]]]
    return c, out
with gzip.open(O/"city_hourly_2021_2025.csv.gz", "wt", newline="", encoding="utf8") as f, ThreadPoolExecutor(3) as ex:
    w = csv.writer(f); w.writerow(["state","city","local_solar_time"]+HP)
    for c, r in ex.map(hour, CITIES): w.writerows(r); print("hourly", c[0], len(r), flush=True)
