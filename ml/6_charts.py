"""Step 6: charts for the report."""
import matplotlib
matplotlib.use("Agg")
import matplotlib.dates as dates
import matplotlib.pyplot as plt
import pandas as pd

plt.rcParams.update({"font.family": "Segoe UI", "font.size": 11, "axes.spines.top": False, "axes.spines.right": False})
ORANGE, BROWN = "#e8762c", "#6b5748"

fig, axes = plt.subplots(1, 2, figsize=(11, 3.8), sharex=True)
for ax, file, title in [(axes[0], "test_a_unseen_homes", "Homes the model never saw"), (axes[1], "test_b_later_years", "Known homes, later years")]:
    t = pd.read_csv(f"results/{file}.csv", index_col=0)["day error %"].iloc[::-1]
    bars = ax.barh(t.index, t, color=[ORANGE if name == "Random forest" else "#d9c8b4" for name in t.index], height=0.65)
    ax.bar_label(bars, fmt="%.1f%%", padding=4)
    ax.set_title(title, loc="left", fontweight="bold")
    ax.set_xlabel("Average error for one day")
    ax.set_xlim(0, 18)
axes[1].set_yticklabels([])
plt.tight_layout()
plt.savefig("results/model_errors.png", dpi=140)

g = pd.read_csv("results/unseen_home_guesses.csv.gz", parse_dates=["date"])
g = g[(g.model == "Random forest")]
g["month"] = g.date.dt.to_period("M").dt.to_timestamp()
fig, axes = plt.subplots(3, 2, figsize=(11, 7), sharey=True)
for ax, (site, home) in zip(axes.flat, g.groupby("site")):
    month = home.groupby("month")[["real", "guess"]].mean()[home.groupby("month").size() >= 15].asfreq("MS")
    ax.plot(month.real, color=BROWN, label="Real", lw=1.8)
    ax.plot(month.guess, color=ORANGE, label="Model", lw=1.8)
    ax.set_title(f"Home {site}", loc="left", fontsize=11)
    ax.set_ylim(0, 7)
    ax.xaxis.set_major_locator(dates.YearLocator())
    ax.xaxis.set_major_formatter(dates.DateFormatter("%Y"))
axes[0, 0].legend(frameon=False, ncol=2, loc="lower right")
fig.supylabel("Units a day from 1 kW")
plt.tight_layout()
plt.savefig("results/real_and_model.png", dpi=140)
