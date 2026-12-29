"""Step 5: use the model on Indian weather. Usual units for 1 kW, for every district and month."""
import pandas as pd
from predict import units_per_kw
from solar_math import FEATURES, add_features

DATA = "../data_first/"
NAMES = {"ALLSKY_SFC_SW_DWN": "sun", "T2M": "temp", "T2M_MAX": "temp_max", "RH2M": "humidity",
         "WS2M": "wind", "PRECTOTCORR": "rain"}
weather = pd.read_csv(DATA + "02_weather/district_daily_2021_2025.csv.gz").rename(columns=NAMES).dropna()
places = pd.read_csv(DATA + "01_locations/districts_5_states.csv").set_index(["state", "district"]).latitude

parts = []
for (state, district), days in weather.groupby(["state", "district"]):
    days = add_features(days, places[state, district], 20)
    days["units"] = units_per_kw(days, places[state, district])
    parts.append(days)
india = pd.concat(parts)
india["month"] = india.date.str[5:7].astype(int)

# Is Indian weather inside the range that the model learned from?
trained = pd.read_csv("results/all_days.csv.gz", keep_default_na=False)
trained = trained[trained.problem == ""][FEATURES].astype(float)
low, high = trained.quantile(0.001), trained.quantile(0.999)
outside = ((india[FEATURES] < low) | (india[FEATURES] > high)).mean() * 100
print("Indian days outside the training range, %\n", outside.round(1).to_string())
hot_wet = lambda t: ((t.temp > 28) & (t.humidity > 75)).mean() * 100
print(f"Hot and humid days: India {hot_wet(india):.1f}%, training {hot_wet(trained):.1f}%")

table = india.groupby(["state", "district", "month"]).units.mean().unstack()
table["year_total"] = india.groupby(["state", "district"]).units.mean() * 365.25
table["website_today"] = india.groupby(["state", "district"]).sun.mean() * 365.25 * 0.78
table.round(2).to_csv("results/district_units_per_kw.csv")

print("\nUnits a year from 1 kW\n", table.groupby("state")[["year_total", "website_today"]].agg(["min", "mean", "max"]).round(0).to_string())
by_month = pd.DataFrame({"model": india.groupby("month").units.mean(), "website today": india.groupby("month").sun.mean() * 0.78})
print("\nAverage day in each month, 1 kW\n", by_month.round(2).T.to_string())
