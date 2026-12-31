# SuryaSense

A solar advisor for homes, businesses and land in India. It covers Gujarat, Maharashtra, Rajasthan, Uttar Pradesh and Delhi.

## What it does
- Suggests a solar size from the electricity bill, the appliances or a budget
- Estimates the price, subsidy, savings and payback time
- Compares panel companies, and prints a one-page estimate
- Predicts the solar units of the next seven days with a trained model
- Explains the subsidy in each of the five states

## Built with
| Part | Tools |
|---|---|
| Website | React, Vite, plain CSS |
| Model | Python, scikit-learn (random forest) |
| Backend | FastAPI, runs the model for the website |

## Folders
| Folder | What is inside |
|---|---|
| `frontend` | The website |
| `backend` | FastAPI app that answers with the model's predictions |
| `ml` | Trains and tests the model that predicts solar output |
| `data_first` | Data, sources and the scripts that collected it |

## Run the website
```
cd frontend
npm install
npm run dev
```
Then open http://localhost:3050.
Needs Node.js 22.13 or newer.

## Run the model
Needs Python 3.13. The first time, from the main folder:
```
python -m venv ml/.venv
ml\.venv\Scripts\python -m pip install -r backend/requirements.txt
```
Then, in a second terminal:
```
cd backend
..\ml\.venv\Scripts\python -m uvicorn main:app --port 8050
```
Without the model, the website uses a simple formula for the seven-day forecast and says so.

To test the backend, run these in the `backend` folder:
```
..\ml\.venv\Scripts\python -m pip install pytest httpx
..\ml\.venv\Scripts\python -m pytest
```

## Good to know
- The calculator uses monthly figures that the model worked out in advance for 173 districts. The seven-day forecast asks the model live.
- The model learned from six rooftops in the USA, because no long public record from an Indian home was found. Its results and limits are in `ml/README.md`.
- Prices are estimates from public price lists, not quotes.

## Data credits
NASA POWER (weather), CAMS through Open-Meteo (dust), GeoNames (places, CC BY 4.0), PVDAQ from the US Department of Energy (solar output). The full list is in `data_first/README.md`.
