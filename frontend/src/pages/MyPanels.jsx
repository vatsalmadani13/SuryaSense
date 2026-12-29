import { useEffect, useState } from 'react';
import { IconSunFilled, IconCloudFilled, IconCloudRain, IconCloud } from '@tabler/icons-react';
import PageTitle from '../components/PageTitle';
import LineChart from '../components/LineChart';
import { Slider, PlaceFields } from '../components/Fields';
import { useHome } from '../context/HomeContext';
import { getForecast } from '../utils/api';
import { dustLoss, dustPerDay, MONTHS, niceName, number, rupees, unitsMade } from '../utils/calc';
import panelPhoto from '../assets/brush.jpg';
import './MyPanels.css';

const WEATHER_ICONS = {
  Sunny: IconSunFilled,
  Usual: IconSunFilled,
  'Some cloud': IconCloud,
  Cloudy: IconCloudFilled,
  Rain: IconCloudRain,
};

// Tells the user where the numbers came from
const SOURCES = {
  model:
    'Worked out by our trained model from the live Open-Meteo forecast. On homes it had never seen, it was about 10% off for a day. An error in the weather forecast adds to that.',
  formula:
    'Our model is not running, so this is a simpler estimate from the live Open-Meteo forecast.',
  usual: 'The live forecast did not load, so these are the usual units for this month.',
};

const dayName = (date, i) =>
  i === 0 ? 'Today' : new Date(`${date}T12:00`).toLocaleDateString('en-IN', { weekday: 'short' });

// Decides if the panels need a wash
function cleaningAdvice(loss, rainyDay, moneyLost) {
  const percent = loss.toFixed(0);
  if (rainyDay && loss >= 4) {
    const when = rainyDay.name === 'Today' ? 'today' : `on ${rainyDay.name}`;
    return {
      type: 'good',
      title: 'Wait for the rain',
      text: `Good rain is expected ${when}. It should wash off most of the dust for free.`,
    };
  }
  if (loss >= 8)
    return {
      type: 'bad',
      title: 'Clean them this week',
      text: `Dust is taking about ${percent}% of your power. That is about ${rupees(moneyLost)} a month.`,
    };
  if (loss >= 4)
    return {
      type: 'warn',
      title: 'Plan a wash soon',
      text: `Dust is taking about ${percent}% of your power. That is about ${rupees(moneyLost)} a month.`,
    };
  return {
    type: 'good',
    title: 'Clean enough',
    text: `Dust is taking only about ${percent}% of your power.`,
  };
}

// Compares the user's real units with what we expect today
function HealthCheck({ expected }) {
  const [made, setMade] = useState('');
  const percent = made && expected ? (Number(made) / expected) * 100 : null;

  let result = {
    title: `We expect ${expected ? number(expected, 1) : '…'} units today`,
    text: 'Enter your number to compare.',
  };
  if (percent !== null) {
    const got = `You got ${number(percent)}% of what we expect.`;
    if (percent >= 85) result = { type: 'good', title: 'They look healthy', text: got };
    else if (percent >= 65)
      result = {
        type: 'warn',
        title: 'A little low',
        text: `${got} Clean the panels and check for new shade.`,
      };
    else
      result = {
        type: 'bad',
        title: 'Something may be wrong',
        text: `${got} Look for a warning light on the inverter and call your installer.`,
      };
  }

  return (
    <div className="two middle">
      <div>
        <h2>Are they working well?</h2>
        <p className="lead health-help">
          In the evening, read today’s units from your inverter app or display.
        </p>
        <label className="field">
          <span className="field-top">Units made today</span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.1"
            value={made}
            onChange={(e) => setMade(e.target.value)}
          />
        </label>
      </div>
      <div className={`message ${result.type || ''}`} aria-live="polite">
        <h3>{result.title}</h3>
        <p>{result.text}</p>
      </div>
    </div>
  );
}

export default function MyPanels() {
  const { home, updateHome } = useHome();
  const { state, district, systemKw, cleanedDaysAgo, rate } = home;
  const [forecast, setForecast] = useState(null);

  // Load the weather again when the district changes.
  useEffect(() => {
    let current = true;
    setForecast(null);
    getForecast(state, district).then((data) => current && setForecast(data));
    return () => {
      current = false;
    };
  }, [state, district]);

  const loss = dustLoss(state, district, cleanedDaysAgo); // percent
  const clean = 1 - loss / 100;
  const days = (forecast?.days || []).map((day, i) => ({
    ...day,
    name: dayName(day.date, i),
    units: day.units * systemKw * clean,
  }));
  const weekUnits = days.reduce((total, day) => total + day.units, 0);
  const lostUnits = (weekUnits / clean) * (loss / 100);
  const rainyDay = days.slice(0, 3).find((day) => day.rain >= 5);
  const advice = cleaningAdvice(loss, rainyDay, (lostUnits / 7) * 30 * rate);

  return (
    <>
      <PageTitle title="Check my panels">
        What they should make this week, and whether they need a wash.
      </PageTitle>

      <section className="section">
        <div className="wrap">
          <div className="system">
            <PlaceFields />
            <label className="field">
              <span className="field-top">System size in kW (1 MW is 1,000)</span>
              <input
                type="number"
                min="1"
                step="any"
                defaultValue={systemKw}
                onChange={(e) => {
                  const kw = Number(e.target.value);
                  if (kw > 0) updateHome({ systemKw: kw });
                }}
              />
            </label>
          </div>
          <div className="week-top">
            <h2>{forecast ? `${number(weekUnits)} units this week` : 'Getting the weather…'}</h2>
            {forecast && (
              <p>
                Worth {rupees(weekUnits * rate)} in {niceName(district)}
              </p>
            )}
          </div>
          <div className="week">
            {days.length > 0 && (
              <LineChart
                title="Units on each of the next 7 days"
                showAll
                digits={systemKw < 30 ? 1 : 0}
                names={days.map((day) => `${day.name}, ${day.sky.toLowerCase()}`)}
                lines={[
                  {
                    name: 'Units',
                    values: days.map((day) => day.units),
                    colour: 'var(--chart-orange)',
                  },
                ]}
                labels={days.map((day) => {
                  const Icon = WEATHER_ICONS[day.sky];
                  return (
                    <>
                      <Icon size={24} aria-hidden="true" />
                      <b>{day.name}</b>
                      <small>{day.sky}</small>
                    </>
                  );
                })}
              />
            )}
          </div>
          <p className="small forecast-source">{forecast && SOURCES[forecast.from]}</p>
        </div>
      </section>

      <section className="section cream">
        <div className="wrap two middle">
          <div className="dusty-photo">
            <img src={panelPhoto} alt="A solar panel being brushed" />
            <span style={{ opacity: loss / 28 }} />
            <b>{loss.toFixed(0)}% lost to dust</b>
          </div>
          <div>
            <Slider
              label="Last cleaned"
              show={cleanedDaysAgo ? `${cleanedDaysAgo} days ago` : 'Today'}
              value={cleanedDaysAgo}
              min={0}
              max={90}
              onChange={(d) => updateHome({ cleanedDaysAgo: d })}
            />
            <div className={`message ${advice.type}`} aria-live="polite">
              <h3>{advice.title}</h3>
              <p>{advice.text}</p>
            </div>
            <button
              type="button"
              className="button cleaned"
              onClick={() => updateHome({ cleanedDaysAgo: 0 })}
            >
              I cleaned them today
            </button>
            <p className="small">
              We count {number(dustPerDay(state, district), 1)}% loss a day in {niceName(district)}.
              This is a rule of thumb, not a measurement.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <HealthCheck expected={days[0]?.units} />
        </div>
      </section>

      <section className="section cream">
        <div className="wrap">
          <h2>A usual year for {number(systemKw)} kW</h2>
          <p className="lead">
            Units from clean panels. Our model worked them out from the weather of 2021 to 2025.
          </p>
          <LineChart
            title="Units made in each month"
            labels={MONTHS}
            lines={[
              {
                name: 'Units made',
                values: unitsMade(state, district, systemKw),
                colour: 'var(--chart-orange)',
              },
            ]}
          />
        </div>
      </section>

      <section className="section">
        <div className="wrap two">
          <div>
            <h2>How to clean them safely</h2>
            <p className="lead">
              Never walk on the panels, scrape them or use a pressure washer. Stay away from the
              roof edge.
            </p>
            <p className="small cleaning-source">
              Based on Goldi Solar’s instructions. Follow your own brand’s guide if it differs.
            </p>
          </div>
          <ol className="steps">
            <li>
              <h3>Pick a cool time</h3>
              <p>Early morning or evening, when the panels are not making power.</p>
            </li>
            <li>
              <h3>Look for damage</h3>
              <p>
                If a cable or panel is broken, do not touch it. Wet, damaged wires can give a deadly
                shock.
              </p>
            </li>
            <li>
              <h3>Use soft water and a soft brush</h3>
              <p>Rainwater or low-mineral tap water works. Add only mild soap if you need it.</p>
            </li>
            <li>
              <h3>Wipe dry from top to bottom</h3>
              <p>This stops white water marks.</p>
            </li>
          </ol>
        </div>
      </section>
    </>
  );
}
