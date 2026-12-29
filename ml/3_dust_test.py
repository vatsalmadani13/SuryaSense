"""Step 3: can this data teach a dust model? Does output fall for each day without rain?"""
import numpy as np
import pandas as pd

data = pd.read_csv("results/all_days.csv.gz", parse_dates=["date"], keep_default_na=False)
SOLAR = "../data_first/06_solar_output/"
weather = pd.read_csv(SOLAR + "us_sites_weather.csv", parse_dates=["date"])
dust = pd.read_csv(SOLAR + "us_sites_dust.csv").groupby("system_id").pm10.mean()

# Days since the last good rain (5 mm), which washes the panels
weather["washed"] = weather.PRECTOTCORR >= 5
weather["dry_days"] = weather.groupby("system_id").washed.transform(lambda w: w.groupby(w.cumsum()).cumcount())
data = data.merge(weather[["system_id", "date", "dry_days"]], on=["system_id", "date"])
for name in ["performance", "clearness", "temp"]:
    data[name] = pd.to_numeric(data[name])
data = data[(data.problem == "") & (data.clearness > 0.6)]  # clear days only

random = np.random.default_rng(1)
rows = []
for site, days in data.groupby("system_id"):
    # Remove the effect of month, year, heat and cloud, so that only the dry days are left
    month = pd.get_dummies(days.date.dt.month).astype(float)
    year = pd.get_dummies(days.date.dt.year).astype(float)
    x = np.column_stack([days.dry_days.clip(upper=60), days.temp, days.clearness, month, year])
    y = np.log(days.performance.to_numpy())
    loss = lambda rows: -100 * np.linalg.lstsq(x[rows], y[rows], rcond=None)[0][0]

    # Repeat with random months to see how sure we can be
    period = (days.date.dt.year * 100 + days.date.dt.month).to_numpy()
    groups = [np.flatnonzero(period == p) for p in np.unique(period)]
    tries = [loss(np.concatenate([groups[i] for i in random.integers(len(groups), size=len(groups))])) for _ in range(200)]
    low, high = np.percentile(tries, [2.5, 97.5])
    rows.append({"home": site, "clear days": len(days), "PM10": round(dust[site], 1),
                 "% lost each dry day": round(loss(np.arange(len(days))), 3), "low": round(low, 3), "high": round(high, 3),
                 "clear effect": "yes" if low > 0 else "no"})
table = pd.DataFrame(rows)
print(table.to_string(index=False))
table.to_csv("results/dust_test.csv", index=False)
