# SuryaSense

A solar advisor for homes, businesses and land in India. It covers Gujarat, Maharashtra, Rajasthan, Uttar Pradesh and Delhi.

> Work in progress. The code is being added in parts.

## What it does
- Suggests a solar size from the electricity bill, the appliances or a budget
- Estimates the price, subsidy, savings and payback time
- Compares panel companies, and prints a one-page estimate
- Explains the subsidy in each of the five states

## Built with
| Part | Tools |
|---|---|
| Website | React, Vite, plain CSS |
| Model | Python, scikit-learn (random forest) |
| Next | FastAPI, to connect the model to the website |

## Folders
| Folder | What is inside |
|---|---|
| `frontend` | The website |
| `ml` | Trains and tests the model that predicts solar output |
| `data_first` | Data, sources and the scripts that collected it |

## Run the website
```
cd frontend
npm install
npm run dev
```
Then open http://localhost:3050.

## Good to know
- The website does not use the model yet.
- The model learned from six rooftops in the USA, because no long public record from an Indian home was found. Its results and limits are in `ml/README.md`.
- Prices are estimates from public price lists, not quotes.

## Data credits
NASA POWER (weather), CAMS through Open-Meteo (dust), GeoNames (places, CC BY 4.0), PVDAQ from the US Department of Energy (solar output). The full list is in `data_first/README.md`.
