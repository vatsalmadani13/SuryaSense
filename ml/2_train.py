"""Step 2: compare models fairly, then train the best one on all good days."""
import json
import joblib
import numpy as np
import pandas as pd
from lightgbm import LGBMRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from solar_math import FEATURES

data = pd.read_csv("results/all_days.csv.gz", parse_dates=["date"], keep_default_na=False)
data[FEATURES + ["performance", "units_per_kw", "sun"]] = data[FEATURES + ["performance", "units_per_kw", "sun"]].astype(float)
good = data[data.problem == ""].reset_index(drop=True)


class Constant:
    """The simplest model: weather does not matter, only sunlight."""
    def fit(self, x, y, sample_weight):
        self.value = np.average(y, weights=sample_weight)
        return self

    def predict(self, x):
        return np.full(len(x), self.value)


MODELS = {
    "Same performance every day": Constant,
    "Linear (Ridge)": lambda: make_pipeline(StandardScaler(), Ridge(1.0)),
    "Random forest": lambda: RandomForestRegressor(200, min_samples_leaf=30, max_features=0.5, n_jobs=6, random_state=1),
    "LightGBM": lambda: LGBMRegressor(n_estimators=250, learning_rate=0.03, num_leaves=15, min_child_samples=60,
                                      subsample=0.8, subsample_freq=1, colsample_bytree=0.8, n_jobs=6,
                                      random_state=1, verbose=-1),
}


def home_level(table):
    """The normal performance of each home: all units divided by all sunlight on its panels."""
    homes = table.groupby("system_id")
    return homes.units_per_kw.sum() / homes.tilted_sun.sum()


# Each home has its own level (wiring, inverter, real panel size). Weather cannot explain that.
# So the model learns only the weather part: performance compared with the home's own level.
def fit(make, table):
    # Every home gets the same say, and sunny days count more because they make more units.
    weight = table.tilted_sun / table.groupby("system_id").tilted_sun.transform("sum")
    weight = (weight / weight.mean()).to_numpy()
    model = make()
    weather_part = table.performance / table.system_id.map(home_level(table))
    if hasattr(model, "steps"):
        return model.fit(table[FEATURES], weather_part, ridge__sample_weight=weight)
    return model.fit(table[FEATURES], weather_part, sample_weight=weight)


def predict(model, table, level):
    return level * model.predict(table[FEATURES]) * table.tilted_sun.to_numpy()


def score(table, guess):
    real = table.units_per_kw.to_numpy()
    error = guess - real
    months = pd.DataFrame({"month": table.date.dt.to_period("M"), "real": real, "guess": guess}).groupby("month")
    months = months.sum()[months.size() >= 20]
    return {
        "month error %": 100 * (months.guess - months.real).abs().sum() / months.real.sum(),
        "average error (units per kW a day)": np.abs(error).mean(),
        "average error %": 100 * np.abs(error).sum() / real.sum(),
        "total error %": 100 * error.sum() / real.sum(),
        "R2": 1 - (error**2).sum() / ((real - real.mean()) ** 2).sum(),
    }


def summary(rows):
    table = pd.DataFrame(rows).groupby("model", sort=False).agg(
        **{"day error": ("average error (units per kW a day)", "mean"),
           "day error %": ("average error %", "mean"),
           "month error %": ("month error %", "mean"),
           "total error %": ("total error %", lambda x: x.abs().mean()),
           "R2": ("R2", "mean")})
    return table.round(3)


# Test A: a home the model has never seen. Leave one home out, train on the other five.
# We do not know the new home's level, so we use the average of the others.
new_home, guesses = [], []
for site in good.system_id.unique():
    train, test = good[good.system_id != site], good[good.system_id == site]
    new_home.append({"model": "Website today (sunlight x 0.78)", "site": site, **score(test, test.sun * 0.78)})
    for name, make in MODELS.items():
        guess = predict(fit(make, train), test, home_level(train).mean())
        new_home.append({"model": name, "site": site, **score(test, guess)})
        guesses.append(pd.DataFrame({"model": name, "site": site, "date": test.date, "real": test.units_per_kw, "guess": guess}))

# Test B: the same homes, but later years. Each home's level comes from its earlier years.
train, test = good[good.date < "2023-01-01"], good[good.date >= "2023-01-01"]
later = []
levels = home_level(train)
fitted = {name: fit(make, train) for name, make in MODELS.items()}
for site, part in test.groupby("system_id"):
    if site not in levels:
        continue
    later.append({"model": "Website today (sunlight x 0.78)", "site": site, **score(part, part.sun * 0.78)})
    for name, model in fitted.items():
        later.append({"model": name, "site": site, **score(part, predict(model, part, levels[site]))})

a, b = summary(new_home), summary(later)
print("Test A: a home the model has never seen\n", a.to_string())
print("\nTest B: later years (2023 to 2025)\n", b.to_string())
print("\nTest A, each home\n", pd.DataFrame(new_home).pivot(index="site", columns="model", values="average error %").round(1).T.to_string())
print("\nTotal error % for each home\n", pd.DataFrame(new_home).pivot(index="site", columns="model", values="total error %").round(1).T.to_string())

best = a.loc[list(MODELS)]["day error"].idxmin()
print("\nBest on unseen homes:", best)
model = fit(MODELS[best], good)
joblib.dump({"model": model, "name": best, "features": FEATURES, "level": home_level(good).mean()}, "models/solar_model.joblib")

guesses = pd.concat(guesses)
guesses.to_csv("results/unseen_home_guesses.csv.gz", index=False)
a.to_csv("results/test_a_unseen_homes.csv")
b.to_csv("results/test_b_later_years.csv")
pd.DataFrame(new_home).to_csv("results/test_a_each_home.csv", index=False)
json.dump({"best": best, "days": len(good), "homes": int(good.system_id.nunique())}, open("results/summary.json", "w"), indent=1)
