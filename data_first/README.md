# SuryaSense: first data set (5 states)

Downloaded 27 December 2026. States: Gujarat, Maharashtra, Rajasthan, Uttar Pradesh, Delhi.

| Folder | What is inside | Source | Use terms |
|---|---|---|---|
| 01_locations | 5,343 PIN codes, 173 districts with centre points; UP power company by district | GeoNames; UPNEDA | GeoNames: CC BY 4.0, credit needed |
| 02_weather | Daily weather for 173 districts and hourly for 11 cities, 2021-2025 (sunlight, temperature, humidity, wind, rain) | NASA POWER | Free, credit NASA POWER |
| 03_dust | PM10, PM2.5 and dust: 11 cities hourly Aug 2022-2025; districts daily for 2025 | CAMS through Open-Meteo | CC BY 4.0, credit both; free API is for non-commercial use |
| 04_panel_lists | Government approved panel list (List-I) and cell list (List-II) | MNRE | Government documents |
| 05_datasheets | Waaree, Adani, Rayzon, Goldi, Premier, Tata Power; some warranty and cleaning guides | Each maker's site | Copyright of makers: read figures from them, do not republish the PDFs |
| 06_solar_output | Two Indian plants, 34 days in 2020 (Kaggle); six US rooftops, daily, 2013-2025 (PVDAQ) | Kaggle; US Department of Energy | Kaggle page says "Data files (c) Original Authors": keep it out of a public repository. PVDAQ: open data, credit needed |
| 06_solar_output (`us_sites_*.csv`) | Daily weather 2013-2025 and dust 2022-2025 for the six US rooftops, used to train the model | NASA POWER; CAMS through Open-Meteo | Same as folders 02 and 03 |
| 07_tariffs_subsidy | Electricity rates, state subsidy orders, net-metering rules; `state_subsidy_summary.csv` | State regulators and power companies | Government documents |
| 08_chatbot_documents | PM Surya Ghar guidelines, booklet, FAQ, technical specification | MNRE, UPNEDA | Government documents |
| 09_prices | `system_prices.csv` (full systems by state), `part_prices.csv` (panel, inverter, structure, wiring, labour, GST), `summary_3kw_by_state.csv` (first version), `price_table_by_state.csv` (used by the website: 127 prices from 27 sites), `panel_prices.csv` (23 prices for 6 panel brands) and `panel_sizes.csv` (panel watts each brand makes), both from `scripts/10_panel_prices.py` | Public installer, maker and guide pages; link on every row | Facts only; check the link before quoting |
| 10_companies | `companies.csv` (sales, profit, lab badges, complaints for 6 panel and 5 cable companies), `cable_prices.csv`, and the yearly reports as PDFs | Company filings, Kiwa PVEL results in Saur Energy, price pages | Facts only; read the note on each row |
| 11_rag | `chunks.jsonl`: 2,650 short pieces of text with source and page, for the RAG chat bot | Made by `scripts/6_make_rag_chunks.py` from the site notes and folders 05, 07, 08 and 10 | Same terms as each source |
| scripts | Code that downloaded the data, so it can be repeated for more states | - | - |

## Know before using
- **Sunlight unit:** daily files are kWh per square metre per day; hourly files are Wh per square metre. Hourly weather is in local solar time; hourly dust is in Indian time (IST).
- **Weather and dust are model or satellite estimates**, not readings from a home. Nearby districts can share values (NASA's sunlight grid is about 100 km).
- **District names are GeoNames' older ones** (for example Allahabad, Faizabad, Aurangabad), and some new districts are missing.
- **The US rooftops are only a stand-in** for long Indian records. They were chosen for hot climates.
- **PVDAQ files hold daily totals only.**
- **Maharashtra tariff file:** use the 2026-27 table (page 2), not the 2025-26 one on page 1.
- **Delhi:** the 2021-22 schedule is the newest one shown on the BSES and Tata Power-DDL sites.
- **Scanned PDFs without text:** `gujarat_ugvcl_tariff_schedule_2026-04.pdf`, `gujarat_extra_subsidy_order_2026-10-22.pdf`, `up_rooftop_consumer_guide.pdf`.
- **ALMM List-I is revision 51 (16 Sep 2026).** Revision 52 (27 Nov 2026) was reported, but no official file was found.

- **Gujarat net metering changed on 30 Oct 2026.** Use `gujarat_dres_regulations_2026-10-30.pdf`. It repeals the 2016 rules (kept in `old_rules`). For homes, surplus left after each billing cycle is bought at Rs 2.25 per unit.
- **Prices are advertised ranges, not quotes**, read on 27 Dec 2026. GST treatment differs by row. The website uses the middle of all sellers for 1, 2, 3, 5 and 10 kW. On sellers hidden from the table, the usual error is 7.3% and 81% of prices fall within 15% of it. Sizes above 10 kW are a rough guess. Refresh every few months.
- **Many websites show old Delhi subsidy figures.** The official page says up to Rs 78,000.

- **Complaint counts are not a rating.** Companies count complaints in different ways. Tata Power's count is mostly electricity customers, Polycab's includes home appliances, and Adani's is airports. No one publishes a complaint rate for each solar brand.
- **Goldi and Rayzon sales** come from share dealer sites because these companies are not on the stock market.
- **RAG text skips seven scanned PDFs.** They need OCR first; the script prints their names.
- **`uttar_pradesh_uppcl_order_2026-27.pdf` is 1,112 of the 2,650 pieces.** Filter by `topic` so it does not crowd out other answers.

## Still missing
1. PVGIS yearly units per kW: the service was down. Run `scripts/2b_pvgis_units.py` later.
2. Rajasthan 2026 tariff order and state subsidy order: government sites did not open. The 2025 tariff (Jodhpur power company) is saved.
3. DKASC (Australia) solar output: the site asks for name, email and acceptance of terms.
4. Measured dust loss from Indian rooftops: no open data file found.
5. Prices: no seller price found for Premier Energies; Tata Power panel price is from a private guide. Net-meter charges were found only for Gujarat (approximate).
