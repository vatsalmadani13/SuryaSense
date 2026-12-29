"""PVGIS: monthly units per 1 kW for each district. Run when the PVGIS service is back online."""
import csv
from concurrent.futures import ThreadPoolExecutor
from common import *
O = ROOT/"02_weather"; ds = districts()
def pv(d):
    for v in ("v5_3", "v5_2"):
        j = get(f"https://re.jrc.ec.europa.eu/api/{v}/PVcalc", dict(lat=d["latitude"], lon=d["longitude"], peakpower=1, loss=14, optimalangles=1, outputformat="json"), 3)
        if j: return d, v, j
    return d, None, None
n = 0
with open(O/"district_monthly_units_per_kw.csv", "w", newline="", encoding="utf8") as f, ThreadPoolExecutor(3) as ex:
    w = csv.writer(f); w.writerow(["state","district","pvgis_version","best_tilt_deg","units_per_kw_year"]+[f"units_month_{m}" for m in range(1,13)])
    for d, v, j in ex.map(pv, ds):
        if not j: continue
        n += 1; w.writerow([d["state"], d["district"], v, j["inputs"]["mounting_system"]["fixed"]["slope"]["value"], j["outputs"]["totals"]["fixed"]["E_y"]]+[m["E_m"] for m in j["outputs"]["monthly"]["fixed"]])
print("pvgis districts", n, "of", len(ds))
