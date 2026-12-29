"""Step 4: does the same idea work on two real Indian plants (34 days in 2020)?

Their size, place and panel tilt are not published, so this is only a small check:
we find one size factor from the first 10 days, then guess the other days.
The sunlight comes from a sensor at the plant, so this is easier than using satellite data.
"""
import zipfile
import numpy as np
import pandas as pd

archive = zipfile.ZipFile("../data_first/06_solar_output/kaggle_india_solar_generation.zip")
for plant, format in [(1, "%d-%m-%Y %H:%M"), (2, "%Y-%m-%d %H:%M:%S")]:
    output = pd.read_csv(archive.open(f"Plant_{plant}_Generation_Data.csv"))
    sensor = pd.read_csv(archive.open(f"Plant_{plant}_Weather_Sensor_Data.csv"), parse_dates=["DATE_TIME"])
    output["day"] = pd.to_datetime(output.DATE_TIME, format=format).dt.date
    sensor["day"] = sensor.DATE_TIME.dt.date

    # One reading each 15 minutes, so 4 readings make an hour. Use a good inverter: some were switched off.
    units = (output.groupby(["day", "SOURCE_KEY"]).AC_POWER.sum() / 4).groupby("day").quantile(0.8)
    sun = sensor.groupby("day").IRRADIATION.sum() / 4
    complete = (sensor.groupby("day").size() >= 90) & (output.groupby("day").DATE_TIME.nunique() >= 90)
    days = pd.DataFrame({"units": units, "sun": sun})[complete]

    size = days.units[:10].sum() / days.sun[:10].sum()
    test = days[10:]
    guess = test.sun * size
    print(f"Plant {plant}: {len(test)} days, day error {100 * (guess - test.units).abs().sum() / test.units.sum():.1f}%, "
          f"total error {100 * (guess.sum() / test.units.sum() - 1):+.1f}%, correlation {np.corrcoef(guess, test.units)[0, 1]:.2f}")
