import { useState } from 'react';
import { Slider } from './Fields';
import { STATES, systemPrice, centralSubsidy, stateSubsidy, rupees } from '../utils/calc';
import './StatePrices.css';

// One line for each state. The empty dot is the full price and the orange dot is what you pay.
// The space between them is the subsidy.
export default function StatePrices() {
  const [kw, setKw] = useState(3);

  const rows = STATES.map((state) => {
    const price = systemPrice(state, kw).typical;
    const centre = centralSubsidy(kw);
    const extra = stateSubsidy(state, kw, price);
    return { state, price, centre, extra, pay: price - centre - extra };
  });

  // The scale ends at the next round number: 50,000 steps for small systems, 1 lakh for big ones.
  const highest = Math.max(...rows.map((row) => row.price));
  const step = highest > 250000 ? 100000 : 50000;
  const end = Math.ceil(highest / step) * step;
  const ticks = Array.from({ length: end / step + 1 }, (_, i) => i * step);
  const place = (amount) => `${(amount / end) * 100}%`;

  return (
    <div className="prices">
      <div className="prices-top">
        <h2>Price in each state</h2>
        <Slider
          label="System size"
          show={`${kw} kW`}
          value={kw}
          min={1}
          max={10}
          onChange={setKw}
        />
      </div>
      <p className="prices-key">
        <span className="pay">You pay</span>
        <span className="full">Full price</span>
        <span className="centre">Central subsidy</span>
        <span className="state">State subsidy</span>
      </p>
      <ul>
        {rows.map((row) => (
          <li key={row.state}>
            <b className="prices-name">{row.state}</b>
            <div
              className="prices-line"
              role="img"
              aria-label={`Full price ${rupees(row.price)}. Centre pays ${rupees(row.centre)}. State pays ${rupees(row.extra)}.`}
            >
              {ticks.map((tick) => (
                <u key={tick} style={{ left: place(tick) }} />
              ))}
              {row.extra > 0 && (
                <i className="state" style={{ left: place(row.pay), width: place(row.extra) }} />
              )}
              <i
                className="centre"
                style={{ left: place(row.pay + row.extra), width: place(row.centre) }}
              />
              <em className="full" style={{ left: place(row.price) }} />
              <em className="pay" style={{ left: place(row.pay) }} />
            </div>
            <p className="prices-pay">
              <b>{rupees(row.pay)}</b>
              <span>of {rupees(row.price)}</span>
            </p>
          </li>
        ))}
        <li className="prices-scale" aria-hidden="true">
          <div className="prices-line">
            {ticks.map((tick) => (
              <span key={tick} style={{ left: place(tick) }}>
                {tick < 100000 ? rupees(tick) : `₹${tick / 100000} lakh`}
              </span>
            ))}
          </div>
        </li>
      </ul>
      <p className="small">
        Typical public prices. Gujarat and Maharashtra also help some homes, and Rajasthan’s state
        subsidy is not confirmed.
      </p>
    </div>
  );
}
