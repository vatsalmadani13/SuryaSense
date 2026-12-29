"""Step 1: join output with weather and remove days that would teach the model something wrong."""
from pathlib import Path
import pandas as pd
from solar_math import add_features

DATA = Path(__file__).resolve().parent.parent / "data_first" / "06_solar_output"
SITES = [10197, 10733, 10819, 11154, 11188, 11674]
NAMES = {"ALLSKY_SFC_SW_DWN": "sun", "T2M": "temp", "T2M_MAX": "temp_max", "RH2M": "humidity",
         "WS2M": "wind", "PRECTOTCORR": "rain"}

info = pd.read_csv(DATA / "pvdaq_systems.csv").set_index("system_id")
weather = pd.read_csv(DATA / "us_sites_weather.csv").rename(columns=NAMES)

tables = []
for site in SITES:
    output = pd.read_csv(DATA / f"pvdaq_system_{site}_daily.csv.gz")
    output.columns = ["date", "max_kw", "mean_kw", "units"]
    days = output.merge(weather[weather.system_id == site], on="date")
    days = add_features(days, info.latitude[site], info.tilt[site])
    days["units_per_kw"] = days.units / info.dc_capacity_kW[site]

    # Performance: units made for each unit of sunlight on the panel. This is what the model learns.
    days["performance"] = days.units_per_kw / days.tilted_sun
    # The usual performance around this date, using 91 days
    days["usual"] = days.performance.rolling(91, center=True, min_periods=20).median()
    # The same over a full year, so that a normal winter does not look like a fault
    days["year_level"] = days.performance.rolling(365, center=True, min_periods=100).median()
    tables.append(days)

data = pd.concat(tables, ignore_index=True)

# Reasons to remove a day. We mark them and count them, so that nothing is hidden.
data["problem"] = ""
data.loc[data.performance > 1.15, "problem"] = "impossible: more than the sunlight allows"
data.loc[(data.clearness > 0.55) & (data.performance < 0.6 * data.usual), "problem"] = "sunny day but little power: outage or missing readings"
# A rooftop's own healthy level. Two rooftops dropped about 20% in 2021 and never came back: a fault, not weather.
healthy = data.groupby("system_id").year_level.transform(lambda level: level.quantile(0.9))
data.loc[data.year_level < 0.85 * healthy, "problem"] = "long drop below its own healthy level: fault"
data.loc[data.usual < 0.60, "problem"] = "months of weak output: fault or wrong panel size on record"

print("Days in all:", len(data))
print(data.groupby(["system_id", "problem"]).size().unstack(0, fill_value=0).to_string())
data.to_csv("results/all_days.csv.gz", index=False)
print("Good days:", (data.problem == "").sum())
