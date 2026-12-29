// The form parts used on every page.
import { useEffect, useState } from 'react';
import { useHome } from '../context/HomeContext';
import { AC_TONS, acUnitsAnHour, STATES, districtsOf, moveTo, niceName } from '../utils/calc';
import './Fields.css';

export function Slider({ label, value, show, min, max, step = 1, onChange }) {
  const filled = ((value - min) / (max - min)) * 100;
  return (
    <label className="field">
      <span className="field-top">
        {label}
        <b>{show ?? value}</b>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--filled': `${filled}%` }}
      />
    </label>
  );
}

// A slider with a box, so that an exact number such as 2.7 can be typed.
export function NumberSlider({ label, unit, value, min, max, step, onChange }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);

  const type = (e) => {
    setText(e.target.value);
    const typed = Number(e.target.value);
    if (e.target.value !== '' && typed >= min && typed <= max) onChange(typed);
  };

  return (
    <div className="field">
      <label className="field-top number-top">
        {label}
        <span>
          {unit === '₹' && unit}
          <input
            type="number"
            inputMode="decimal"
            min={min}
            max={max}
            step={step}
            value={text}
            onChange={type}
            onBlur={() => setText(value)}
          />
          {unit !== '₹' && unit}
        </span>
      </label>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--filled': `${((value - min) / (max - min)) * 100}%` }}
      />
    </div>
  );
}

// A row of buttons where one is chosen. Each option is { value, name }.
export function Choice({ label, options, value, onChange, hideLabel }) {
  return (
    <div className="field" role="group" aria-label={label}>
      {!hideLabel && <span className="field-top">{label}</span>}
      <div className="choice">
        {options.map((option) => (
          <button
            type="button"
            key={option.value}
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
          >
            {option.name}
          </button>
        ))}
      </div>
    </div>
  );
}

export function PlaceFields() {
  const { home, updateHome } = useHome();
  return (
    <div className="place-fields">
      <label className="field">
        <span className="field-top">State</span>
        <select value={home.state} onChange={(e) => updateHome(moveTo(e.target.value))}>
          {STATES.map((state) => (
            <option key={state}>{state}</option>
          ))}
        </select>
      </label>
      <label className="field">
        <span className="field-top">District</span>
        <select value={home.district} onChange={(e) => updateHome({ district: e.target.value })}>
          {districtsOf(home.state).map((d) => (
            <option key={d} value={d}>
              {niceName(d)}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export function UnitsField() {
  const { home, updateHome } = useHome();
  return (
    <Slider
      label="Units on your bill, without AC"
      value={home.units}
      min={50}
      max={1200}
      step={10}
      show={`${home.units} a month`}
      onChange={(units) => updateHome({ units })}
    />
  );
}

// Minus and plus buttons with the count between them
export function Stepper({ name, count, onChange }) {
  return (
    <div className="stepper">
      <button
        type="button"
        aria-label={`One less ${name}`}
        onClick={() => onChange(Math.max(0, count - 1))}
      >
        −
      </button>
      <b>{count}</b>
      <button type="button" aria-label={`One more ${name}`} onClick={() => onChange(count + 1)}>
        +
      </button>
    </div>
  );
}

// How many ACs of each size
export function AcField() {
  const { home, updateHome } = useHome();
  return (
    <div className="field" role="group" aria-label="ACs at home">
      <span className="field-top">ACs at home</span>
      <ul className="ac-sizes">
        {AC_TONS.map((tons) => (
          <li key={tons}>
            <span>
              {tons} ton
              <small>{acUnitsAnHour(tons).toFixed(1)} units an hour</small>
            </span>
            <Stepper
              name={`${tons} ton AC`}
              count={home.acs[tons] ?? 0}
              onChange={(count) => updateHome({ acs: { ...home.acs, [tons]: count } })}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function StateChoice({ value, onChange, withAll }) {
  const names = withAll ? ['All states', ...STATES] : STATES;
  return (
    <Choice
      hideLabel
      label="State"
      options={names.map((n) => ({ value: n, name: n }))}
      value={value}
      onChange={onChange}
    />
  );
}
