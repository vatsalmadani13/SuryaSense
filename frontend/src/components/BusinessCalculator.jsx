import { useState } from 'react';
import { Choice, NumberSlider, PlaceFields, Slider } from './Fields';
import { useHome } from '../context/HomeContext';
import { businessEstimate, lakhs, niceName, number } from '../utils/calc';

// For shops, offices, schools and factories with a roof
export default function BusinessCalculator() {
  const { home } = useHome(); // only the state and district are used here
  const [units, setUnits] = useState(15000);
  const [dayShare, setDayShare] = useState(70);
  const [roof, setRoof] = useState(10000);
  const [rate, setRate] = useState(8);
  const [mode, setMode] = useState('best');
  const [size, setSize] = useState(50);
  const ownKw = mode === 'own' ? size : null;
  const answer = businessEstimate({ ...home, units, dayShare, roof, rate, ownKw });

  return (
    <div className="wrap calculator">
      <form onSubmit={(e) => e.preventDefault()}>
        <PlaceFields />
        <Slider
          label="Units on your bill"
          value={units}
          show={`${number(units)} a month`}
          min={3000}
          max={150000}
          step={1000}
          onChange={setUnits}
        />
        <Slider
          label="Units you use in the daytime"
          value={dayShare}
          show={`${dayShare}%`}
          min={20}
          max={100}
          step={5}
          onChange={setDayShare}
        />
        <Slider
          label="Clear roof space"
          value={roof}
          show={`${number(roof)} sq ft`}
          min={2500}
          max={100000}
          step={500}
          onChange={setRoof}
        />
        <Slider
          label="Price you pay for one unit"
          value={rate}
          show={`₹${rate}`}
          min={4}
          max={14}
          step={0.5}
          onChange={setRate}
        />
        <p className="small">
          Solar works in the day, so we size it for your daytime use. We do not count any money for
          extra units.
        </p>
        <div className="size-choice">
          <Choice
            label="Which size do you want to see?"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'best', name: 'Best for my use' },
              { value: 'own', name: 'My own size' },
            ]}
          />
          {mode === 'own' && (
            <>
              <NumberSlider
                label="Size you want"
                unit="kW"
                value={size}
                min={25}
                max={1000}
                step={1}
                onChange={setSize}
              />
              <p className="small">
                The best size for your use is {number(answer.bestKw)} kW.
                {answer.needsMoreRoof &&
                  ` Your roof space is too small for ${number(answer.kw)} kW.`}
              </p>
            </>
          )}
        </div>
      </form>

      <div className="bill">
        <div className="bill-roof">
          <p>
            <b>{number(answer.kw)} kW</b>
            About {number(answer.panels)} panels in {niceName(home.district)}
          </p>
          {answer.roofIsSmall && <p className="small">Your roof space sets this size.</p>}
          {answer.isSmallest && (
            <p className="small">This is the smallest business size we have prices for.</p>
          )}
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
            <dd>{number(answer.yearlyMake)}</dd>
          </div>
          <div>
            <dt>Saves in a year</dt>
            <dd>{lakhs(answer.saving)}</dd>
          </div>
          <div>
            <dt>Pays for itself in</dt>
            <dd>{number(answer.payback, 1)} years</dd>
          </div>
          <div>
            <dt>Roof space needed</dt>
            <dd>{number(answer.kw * 100)} sq ft</dd>
          </div>
        </dl>
        <p className="small">
          PM Surya Ghar money is for homes, so nothing is taken off here. Ask your accountant about
          depreciation, and ask an engineer to check the roof.
        </p>
      </div>
    </div>
  );
}
