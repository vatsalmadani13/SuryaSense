"""Use the trained model. The FastAPI backend imports units_per_kw from this file."""
from pathlib import Path
import joblib
import pandas as pd
from solar_math import add_features

saved = joblib.load(Path(__file__).resolve().parent / "models" / "solar_model.joblib")


def units_per_kw(days, latitude, tilt=20, level=None):
    """Units that 1 kW of clean, south-facing panels makes on each day.

    days: a table with date, sun, temp, temp_max, humidity, wind and rain.
    level: how good this home's system is. Leave it empty for a new home.
    """
    days = add_features(days, latitude, tilt)
    return (level or saved["level"]) * saved["model"].predict(days[saved["features"]]) * days["tilted_sun"]


if __name__ == "__main__":
    example = pd.DataFrame([
        dict(date="2025-05-10", sun=6.9, temp=34, temp_max=42, humidity=35, wind=3.0, rain=0),
        dict(date="2025-07-20", sun=3.4, temp=29, temp_max=32, humidity=85, wind=3.5, rain=18),
    ])
    for day, units in zip(example.date, units_per_kw(example, latitude=23.03)):
        print(f"Ahmedabad, {day}: a 3 kW system should make about {3 * units:.1f} units")
