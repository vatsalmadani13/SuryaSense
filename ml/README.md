# SuryaSense model

Predicts how many units 1 kW of clean, south-facing solar panels makes in a day, from the weather and the place.

## Run it
```
.venv\Scripts\python 1_prepare.py
.venv\Scripts\python 2_train.py
.venv\Scripts\python predict.py
```

| File | What it does |
|---|---|
| `solar_math.py` | Sunlight on a tilted panel, and the 8 inputs of the model |
| `1_prepare.py` | Joins output with weather and marks bad days |
| `2_train.py` | Compares 4 models in two tests and saves the best one |
| `3_dust_test.py` | Checks whether the data can teach a dust model |
| `4_india_check.py` | Small check on two Indian plants |
| `5_districts.py` | Runs the model for 173 districts |
| `6_charts.py` | Draws the charts in `results` |
| `7_for_website.py` | Saves the monthly figures for the website calculator |
| `predict.py` | Used by the backend to get a prediction |

## Data
15,194 days from six rooftops in hot parts of the USA (PVDAQ, US Department of Energy), with NASA POWER weather. 9,567 good days are used. The rest are faults, outages or a wrong panel size on record; `1_prepare.py` prints the count for each reason.

## Results
| | Homes the model never saw | Same homes, 2023 to 2025 |
|---|---|---|
| Simple formula (sunlight x 0.78) | 12.9% | 14.9% |
| Tilt formula, no ML | 10.9% | 8.3% |
| **Random forest** | **10.1%** | **7.9%** |

The figures are the average error for one day. For a whole month on an unseen home it is 7.0% (simple formula: 10.0%).

## Limits
- **These figures are for healthy systems.** With the faulty days left in the test, the error for one day is 20.4% (simple formula: 23.2%).
- **No long record from an Indian home was found.** The model learns from US homes. The Indian check covers two plants for a few weeks, uses their own sunlight sensors and tests the sunlight rule only, not this model.
- **Most of the gain comes from the tilt formula.** Machine learning adds a small part. LightGBM is almost equal to the random forest.
- **Yearly totals are not better than before** on unseen homes (about 5% off on average, 12% at worst). Each home has its own level that weather cannot show.
- **Only six homes.** The models were compared on the same tests that are reported, and the cleaning rules were improved after seeing early results. Expect real errors to be somewhat higher.
- **Hot and humid days** are 9.4% of Indian days but 4.6% of training days.
- **No dust model.** Only one of six homes showed a clear loss (0.06% for each dry day), and their air is much cleaner than in Indian cities. The website keeps its rule of thumb.
- Errors use past weather. A forecast for next week adds the error of the weather forecast.
