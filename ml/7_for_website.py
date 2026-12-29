"""Step 7: save the model's usual units of each month for the website calculator."""
import json
import pandas as pd

table = pd.read_csv("results/district_units_per_kw.csv", index_col=["state", "district"])
months = [str(m) for m in range(1, 13)]

units = {}
for (state, district), row in table[months].iterrows():
    units.setdefault(state, {})[district] = row.tolist()

lines = [f'  "{state}": {{\n' + ",\n".join(f'    "{d}": {v}' for d, v in places.items()) + "\n  }"
         for state, places in units.items()]
text = "{\n" + ",\n".join(lines) + "\n}\n"
assert json.loads(text) == units  # the file can be read back
open("../frontend/src/data/model-units.json", "w", encoding="utf8", newline="\n").write(text)
print("Saved", len(table), "districts")
