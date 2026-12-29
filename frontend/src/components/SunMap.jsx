import { useState } from 'react';
import map from '../data/map.json';
import { useHome } from '../context/HomeContext';
import { niceName, number, MONTHS, unitsADay } from '../utils/calc';
import './SunMap.css';

const YEAR = -1; // used instead of a month number for "Whole year"

// From pale (little sun) to deep orange (a lot of sun): [units a day, red, green, blue]
const COLOURS = [
  [1.6, 251, 234, 214],
  [3.2, 246, 181, 124],
  [4.5, 232, 119, 34],
  [5.6, 168, 72, 10],
];

function colourFor(units) {
  const next = COLOURS.findIndex(([limit]) => limit >= units);
  const b = COLOURS[Math.max(1, next)];
  const a = COLOURS[Math.max(1, next) - 1];
  const part = Math.min(1, Math.max(0, (units - a[0]) / (b[0] - a[0])));
  const [red, green, blue] = [1, 2, 3].map((i) => Math.round(a[i] + (b[i] - a[i]) * part));
  return `rgb(${red}, ${green}, ${blue})`;
}

// Units that 1 kW makes on an average day
function unitsIn(area, month) {
  const units = unitsADay(area.s, area.d);
  return month === YEAR ? units.reduce((a, b) => a + b, 0) / 12 : units[month];
}

export default function SunMap() {
  const { home, updateHome } = useHome();
  const [month, setMonth] = useState(YEAR);
  const [pointed, setPointed] = useState(null); // the district under the mouse

  const mine =
    map.districts.find((a) => a.s === home.state && a.d === home.district && !a.near) ||
    map.districts[0];
  const shown = pointed || mine;

  return (
    <div className="sunmap">
      <div>
        <h2>Sunlight by district</h2>
        <p className="lead">
          Darker orange means more units. Tap your district to use it in your estimate.
        </p>
        <div className="sunmap-read">
          <b>
            {shown.n}, {shown.s}
          </b>
          <p className="sunmap-number">{number(unitsIn(shown, month), 1)}</p>
          <p>
            units a day from 1 kW, {month === YEAR ? 'average of the year' : `in ${MONTHS[month]}`}
          </p>
          {shown.near && (
            <p className="small">
              Using data from {niceName(shown.d)}, the nearest district we have.
            </p>
          )}
        </div>
      </div>

      <div>
        <svg
          viewBox={`-5 -5 ${map.w + 10} ${map.h + 10}`}
          role="img"
          onPointerLeave={() => setPointed(null)}
          aria-label="Map of sunlight in five states"
        >
          {map.districts.map((area) => (
            <path
              key={area.s + area.n}
              className="area"
              d={area.p}
              fill={colourFor(unitsIn(area, month))}
              onPointerEnter={() => setPointed(area)}
              onClick={() => updateHome({ state: area.s, district: area.d })}
            />
          ))}
          <path className="border" d={map.border} />
          <path className="mine" d={mine.p} />
        </svg>
        <div className="sunmap-months" role="group" aria-label="Month">
          <button type="button" aria-pressed={month === YEAR} onClick={() => setMonth(YEAR)}>
            Year
          </button>
          {MONTHS.map((name, m) => (
            <button type="button" key={name} aria-pressed={month === m} onClick={() => setMonth(m)}>
              {name}
            </button>
          ))}
        </div>
        <span className="sunmap-scale">
          <i />
          1.6 to 5.6 units a day
        </span>
      </div>
    </div>
  );
}
