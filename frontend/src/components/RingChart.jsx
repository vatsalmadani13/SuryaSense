import { useState } from 'react';
import { rupees } from '../utils/calc';
import './RingChart.css';

// These colours were checked so that colour-blind people can tell neighbours apart.
const COLOURS = ['#e06a14', '#1f6f9f', '#d99a1c', '#7a5fb0', '#4d9a2e', '#8c3a6e'];
const RADIUS = 80;
const ROUND = 2 * Math.PI * RADIUS; // length of the full ring

// Shows how one total is divided. parts: [{ name, value }]
export default function RingChart({ total, parts }) {
  const [active, setActive] = useState(null);
  const sum = parts.reduce((all, part) => all + part.value, 0);

  // Each part starts where the last one ended.
  let start = 0;
  const slices = parts.map((part, i) => {
    const length = (part.value / sum) * ROUND;
    const slice = { ...part, colour: COLOURS[i], length, start };
    start += length;
    return slice;
  });
  const shown = active === null ? null : slices[active];

  return (
    <div className="ring" onPointerLeave={() => setActive(null)}>
      <div className="ring-picture">
        <svg viewBox="0 0 200 200" aria-hidden="true">
          {slices.map((slice, i) => (
            <circle
              key={slice.name}
              cx="100"
              cy="100"
              r={RADIUS}
              stroke={slice.colour}
              strokeDasharray={`${Math.max(1, slice.length - 2.5)} ${ROUND}`}
              strokeDashoffset={-slice.start}
              className={active === null || active === i ? '' : 'faded'}
              onPointerEnter={() => setActive(i)}
            />
          ))}
        </svg>
        <p>
          <b>{shown ? `${Math.round((shown.value / sum) * 100)}%` : rupees(total)}</b>
          <span>{shown ? shown.name : 'Total price'}</span>
        </p>
      </div>
      <ul>
        {slices.map((slice, i) => (
          <li
            key={slice.name}
            className={active === i ? 'active' : ''}
            onPointerEnter={() => setActive(i)}
          >
            <i style={{ background: slice.colour }} />
            <span>{slice.name}</span>
            <b>{rupees(Math.round(slice.value / 500) * 500)}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
