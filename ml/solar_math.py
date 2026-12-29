"""The physics part. Used for training and for predictions, so both always do the same thing."""
import numpy as np
import pandas as pd

# What the model looks at for each day
FEATURES = ["clearness", "temp", "temp_max", "humidity", "wind", "rain", "noon_height", "tilted_sun"]


def add_features(days, latitude, tilt):
    """days needs: date, sun (kWh per square metre on flat ground), temp, temp_max, humidity, wind, rain."""
    days = days.copy()
    lat, tilt = np.radians(latitude), np.radians(tilt)
    n = pd.to_datetime(days["date"]).dt.day_of_year

    # Where the sun is on this day of the year
    tilt_of_earth = np.radians(23.45) * np.sin(2 * np.pi * (284 + n) / 365)
    sunset = np.arccos(np.clip(-np.tan(lat) * np.tan(tilt_of_earth), -1, 1))
    flat = np.cos(lat) * np.cos(tilt_of_earth) * np.sin(sunset) + sunset * np.sin(lat) * np.sin(tilt_of_earth)

    # Clearness: sunlight that reached the ground, divided by sunlight above the air. Cloud makes it small.
    above_air = 24 / np.pi * 1.367 * (1 + 0.033 * np.cos(2 * np.pi * n / 365)) * flat
    k = (days["sun"] / above_air).clip(0.02, 0.85)

    # Part of the light that is scattered by cloud and haze (Erbs formula)
    winter = np.where(k < 0.715, 1 - 0.2727 * k + 2.4495 * k**2 - 11.9514 * k**3 + 9.3879 * k**4, 0.143)
    summer = np.where(k < 0.722, 1 + 0.2832 * k - 2.5557 * k**2 + 0.8448 * k**3, 0.175)
    scattered = np.where(sunset < np.radians(81.4), winter, summer)

    # Direct light on a south-facing tilted panel compared with flat ground
    sunset_tilted = np.minimum(sunset, np.arccos(np.clip(-np.tan(lat - tilt) * np.tan(tilt_of_earth), -1, 1)))
    gain = (np.cos(lat - tilt) * np.cos(tilt_of_earth) * np.sin(sunset_tilted)
            + sunset_tilted * np.sin(lat - tilt) * np.sin(tilt_of_earth)) / flat

    days["clearness"] = k
    days["noon_height"] = 90 - np.degrees(np.abs(lat - tilt_of_earth))
    days["tilted_sun"] = days["sun"] * ((1 - scattered) * gain
                                        + scattered * (1 + np.cos(tilt)) / 2  # light from the sky
                                        + 0.2 * (1 - np.cos(tilt)) / 2)  # light from the ground
    return days
