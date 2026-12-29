"""Makes the price table for the website, and tests it on sellers it has not seen.

Method: for each state and size, take the middle (median) of all sellers' prices.
Between two sizes, go in a straight line. Example: 2.7 kW lies between 2 kW and 3 kW.
"""
import json
from pathlib import Path
import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent.parent
SITE = HERE.parent / "frontend" / "src" / "data" / "system-prices.json"
SIZES = [1, 2, 3, 5, 10]
LOW, HIGH = 0.85, 1.15  # the usual range around the middle price

data = pd.read_csv(HERE / "09_prices" / "system_prices.csv", encoding="utf-8-sig")
data["price"] = (data.low_rs + data.high_rs) / 2
data["seller"] = data.source_link.str.split("/").str[2]


def make_table(rows):
    # How prices grow with size, from sellers that list 3 kW too. Used only where a state has few prices.
    base = rows[rows.kw == 3].groupby(["state", "source_link"]).price.first().rename("base")
    joined = rows.merge(base, on=["state", "source_link"])
    growth = (joined.price / joined.base).groupby(joined.kw).median()[SIZES]
    table = {}
    for state, part in rows.groupby("state"):
        middle, count = part.groupby("kw").price.median(), part.groupby("kw").size()
        usual_3kw = (part.price / np.interp(part.kw, SIZES, growth)).median()
        table[state] = [float(middle[kw] if count.get(kw, 0) >= 3 else usual_3kw * growth[kw]) for kw in SIZES]
    return table


# Test: hide one seller, make the table from the others, then guess the hidden seller's prices.
tests = []
for seller in data.seller.unique():
    table = make_table(data[data.seller != seller])
    for row in data[data.seller == seller].itertuples():
        guess = np.interp(row.kw, SIZES, table[row.state])
        tests.append((seller, row.kw, 100 * (guess / row.price - 1), LOW * guess <= row.price <= HIGH * guess))
tests = pd.DataFrame(tests, columns=["seller", "kw", "error", "inside"])
sellers = tests.assign(size=tests.error.abs()).groupby("seller").agg(size=("size", "mean"), inside=("inside", "mean"))
print(f"{len(data)} prices from {data.seller.nunique()} sites")
print(f"Hidden sites: middle error {sellers['size'].median():.1f}%, average {sellers['size'].mean():.1f}%, "
      f"high or low on the whole {tests.groupby('seller').error.mean().mean():+.1f}%")
print(f"Prices inside our range: {100 * sellers.inside.mean():.0f}%")
print(sellers.sort_values("size").round(2).tail(6).to_string())

final = {state: [int(round(p, -3)) for p in prices] for state, prices in make_table(data).items()}
order = ["Gujarat", "Maharashtra", "Rajasthan", "Uttar Pradesh", "Delhi"]
SITE.write_text(json.dumps({"sizes": SIZES, "low": LOW, "high": HIGH, "states": {s: final[s] for s in order}}, indent=2) + "\n", encoding="utf8")
pd.DataFrame(final, index=[f"{k} kW" for k in SIZES]).T.to_csv(HERE / "09_prices" / "price_table_by_state.csv")
print(pd.DataFrame(final, index=SIZES).T.to_string())
