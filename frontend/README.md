# SuryaSense frontend

Plain React with Vite. Double-click `Start SuryaSense.bat` one folder up, or run `npm install` and `npm run dev`, then open http://localhost:3050.

| Folder | What is inside |
|---|---|
| `src/main.jsx`, `src/App.jsx` | Start of the app and the list of pages |
| `src/pages` | One file for each page |
| `src/components` | Parts used inside the pages. `HomeCalculator`, `BusinessCalculator` and `FieldCalculator` are the three calculators |
| `src/context/HomeContext.jsx` | The user's home details, shared by all pages |
| `src/utils/calc.js` | All the maths |
| `src/utils/api.js` | Gets the weather, then asks the FastAPI backend for the model's prediction |
| `src/components/Chatbot.jsx` | Chat box at the bottom right |
| `src/components/LineChart.jsx`, `RingChart.jsx`, `StatePrices.jsx` | The charts, drawn with SVG and CSS |
| `src/utils/chat.js` | Finds the best note for a question. FastAPI and a language model take over later |
| `src/data/system-prices.json` | Price table for each state. Made by `data_first/scripts/9_price_table.py` |
| `src/data/model-units.json` | Usual units of each month from our model. Made by `ml/7_for_website.py` |
| `src/data/knowledge.js`, `companies.js` | What the bot knows, and company sales, profit, complaints and prices |
| `src/data` | Prices, brands, news, sunlight and map data |

Each `.jsx` file that needs styles has a `.css` file with the same name. Shared colours are at the top of `src/styles/base.css`.
