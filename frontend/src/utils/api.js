// Every call to the internet or to our FastAPI backend is in this file.
import { getPlace, unitsADay } from './calc';

const WEATHER =
  'shortwave_radiation_sum,cloud_cover_mean,precipitation_sum,temperature_2m_mean,' +
  'temperature_2m_max,relative_humidity_2m_mean,wind_speed_10m_mean';

function skyName(cloud, rain) {
  if (rain >= 5) return 'Rain';
  if (cloud > 70) return 'Cloudy';
  if (cloud > 35) return 'Some cloud';
  return 'Sunny';
}

// Weather of the next 7 days from Open-Meteo
async function getWeather({ lat, lon }) {
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&daily=${WEATHER}&wind_speed_unit=ms&timezone=Asia%2FKolkata&forecast_days=7`,
  );
  if (!response.ok) throw new Error('Weather did not load');
  const { daily } = await response.json();
  return daily.time.map((date, i) => ({
    date,
    sun: daily.shortwave_radiation_sum[i] / 3.6, // 3.6 changes MJ to kWh
    temp: daily.temperature_2m_mean[i],
    temp_max: daily.temperature_2m_max[i],
    humidity: daily.relative_humidity_2m_mean[i],
    wind: daily.wind_speed_10m_mean[i] * 0.75, // the model learned from wind at 2 metres, not 10
    rain: daily.precipitation_sum[i],
    cloud: daily.cloud_cover_mean[i],
  }));
}

// Ask our trained model for the units of each day
async function askModel(latitude, days) {
  const response = await fetch('/api/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ latitude, days }),
  });
  if (!response.ok) throw new Error('The model did not answer');
  return (await response.json()).units;
}

// Units that 1 kW of clean panels will make on each of the next 7 days.
// from says where the numbers came from: 'model', 'formula' or 'usual'.
export async function getForecast(state, district) {
  const place = getPlace(state, district);

  let weather;
  try {
    weather = await getWeather(place);
  } catch {
    // No internet: show the usual units for this month.
    const days = [0, 1, 2, 3, 4, 5, 6].map((add) => {
      const date = new Date();
      date.setDate(date.getDate() + add);
      const units = unitsADay(state, district)[date.getMonth()];
      return { date: date.toLocaleDateString('en-CA'), units, sky: 'Usual', rain: 0 };
    });
    return { from: 'usual', days };
  }

  let units;
  let from = 'model';
  try {
    units = await askModel(place.lat, weather);
  } catch {
    // The backend is off: use a simple formula. 22% is lost to heat, wires and the inverter.
    units = weather.map((day) => day.sun * 0.78);
    from = 'formula';
  }

  const days = weather.map((day, i) => ({
    date: day.date,
    units: units[i],
    sky: skyName(day.cloud, day.rain),
    rain: day.rain,
  }));
  return { from, days };
}
