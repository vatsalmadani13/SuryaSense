import { useState } from 'react';
import { PlaceFields, Slider } from './Fields';
import { useHome } from '../context/HomeContext';
import { fieldEstimate, lakhs, niceName, number } from '../utils/calc';

// For open land where all the power is sold
export default function FieldCalculator() {
  const { home } = useHome(); // only the state and district are used here
  const [acres, setAcres] = useState(10);
  const [sellRate, setSellRate] = useState(3);
  const answer = fieldEstimate({ ...home, acres, sellRate });

  return (
    <div className="wrap calculator">
      <form onSubmit={(e) => e.preventDefault()}>
        <PlaceFields />
        <Slider
          label="Open land without shade"
          value={acres}
          show={`${acres} acres`}
          min={5}
          max={100}
          onChange={setAcres}
        />
        <Slider
          label="Price you will get for one unit"
          value={sellRate}
          show={`₹${number(sellRate, 2)}`}
          min={2}
          max={8}
          step={0.05}
          onChange={setSellRate}
        />
        <p className="small">
          Rajasthan’s regulator set ₹3.04 a unit for farm-land solar plants in March 2025. Your
          price comes from your agreement with the buyer.
        </p>
        <div className="message warn field-first">
          <h3>Before you spend on land</h3>
          <p>
            Get a written agreement from a power buyer, and ask if the nearest substation has space.
            The current PM-KUSUM farm-land scheme is near its deadlines, and we found no approval
            yet for the next one.
          </p>
        </div>
      </form>

      <div className="bill">
        <div className="bill-roof">
          <p>
            <b>{number(answer.mw, 1)} MW</b>
            About {number(answer.panels)} panels in {niceName(home.district)}
          </p>
        </div>
        <dl>
          <div className="total">
            <dt>Price</dt>
            <dd className="range">
              {lakhs(answer.low)} to {lakhs(answer.high)}
            </dd>
          </div>
          <div>
            <dt>Units made in a year</dt>
            <dd>{lakhs(answer.yearlyMake).replace('₹', '')}</dd>
          </div>
          <div>
            <dt>Sales in a year</dt>
            <dd>{lakhs(answer.income)}</dd>
          </div>
          <div>
            <dt>Sales equal the price in</dt>
            <dd>{number(answer.payback, 1)} years</dd>
          </div>
        </dl>
        <p className="small">
          Land, upkeep, loan interest and tax are not included, so the real time is longer.
        </p>
      </div>
    </div>
  );
}
