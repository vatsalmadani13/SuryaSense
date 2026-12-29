"""Weather (NASA POWER) and dust (CAMS via Open-Meteo) for the six US rooftops used to train the model."""
import csv, json, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
OUT = HERE / "06_solar_output"
SITES = {10197, 10733, 10819, 11154, 11188, 11674}
FIELDS = ["ALLSKY_SFC_SW_DWN", "CLRSKY_SFC_SW_DWN", "T2M", "T2M_MAX", "T2M_MIN", "RH2M", "WS2M", "PRECTOTCORR"]


def get(url, params):
    link = url + "?" + urllib.parse.urlencode(params)
    for attempt in range(4):
        try:
            return json.load(urllib.request.urlopen(link, timeout=60))
        except Exception as error:
            problem = error
            time.sleep(3)
    raise RuntimeError(problem)


def weather(site):
    data = get("https://power.larc.nasa.gov/api/temporal/daily/point",
               dict(parameters=",".join(FIELDS), community="RE", latitude=site["latitude"], longitude=site["longitude"],
                    start="20130701", end="20250228", format="JSON"))["properties"]["parameter"]
    return [[site["system_id"], f"{d[:4]}-{d[4:6]}-{d[6:]}"] + ["" if data[f][d] == -999 else data[f][d] for f in FIELDS]
            for d in data[FIELDS[0]]]


def dust(site):
    hourly = get("https://air-quality-api.open-meteo.com/v1/air-quality",
                 dict(latitude=site["latitude"], longitude=site["longitude"], hourly="pm10,pm2_5,dust",
                      start_date="2022-08-04", end_date="2025-02-28", timezone=site["timezone_or_utc_offset"]))["hourly"]
    days = {}
    for i, t in enumerate(hourly["time"]):
        days.setdefault(t[:10], []).append([hourly[k][i] for k in ("pm10", "pm2_5", "dust")])
    rows = []
    for day, values in days.items():
        columns = [[v for v in col if v is not None] for col in zip(*values)]
        rows.append([site["system_id"], day] + [round(sum(c) / len(c), 2) if c else "" for c in columns])
    return rows


with open(OUT / "pvdaq_systems.csv", encoding="utf8") as f:
    sites = [s for s in csv.DictReader(f) if int(s["system_id"]) in SITES]

for name, job, header in [("us_sites_weather.csv", weather, FIELDS), ("us_sites_dust.csv", dust, ["pm10", "pm2_5", "dust"])]:
    with open(OUT / name, "w", newline="", encoding="utf8") as f, ThreadPoolExecutor(3) as pool:
        writer = csv.writer(f)
        writer.writerow(["system_id", "date"] + header)
        for rows in pool.map(job, sites):
            writer.writerows(rows)
            print(name, rows[0][0], len(rows), "days")
