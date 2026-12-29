import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IconX } from '@tabler/icons-react';
import BrandSizes from './BrandSizes';
import CountUp from './CountUp';
import Logo from './Logo';
import LineChart from './LineChart';
import PrintBreakdown from './PrintBreakdown';
import RingChart from './RingChart';
import { Slider, Stepper, NumberSlider, Choice, PlaceFields, UnitsField, AcField } from './Fields';
import { useHome } from '../context/HomeContext';
import {
  APPLIANCES,
  acCount,
  applianceUnits,
  bestSize,
  costParts,
  estimate,
  GUJARAT_BUYBACK,
  MAX_KW,
  MIN_KW,
  MONTHS,
  niceName,
  number,
  priceAfterSubsidy,
  rupees,
  sizeForBudget,
} from '../utils/calc';

// ---------- Count units from the appliances ----------
function ApplianceList() {
  const { home, updateHome } = useHome();
  const [list, setList] = useState(APPLIANCES);

  const change = (name, changes) => {
    const newList = list.map((item) => (item.name === name ? { ...item, ...changes } : item));
    setList(newList);
    updateHome({ units: Math.max(10, applianceUnits(newList)) });
  };

  return (
    <>
      <ul className="appliances">
        {list.map((item) => (
          <li key={item.name}>
            <span>{item.name}</span>
            <Stepper
              name={item.name}
              count={item.count}
              onChange={(count) => change(item.name, { count })}
            />
            <label>
              <input
                type="number"
                min="0"
                max="24"
                step="0.5"
                value={item.hours}
                aria-label={`${item.name} hours a day`}
                onChange={(e) =>
                  change(item.name, { hours: Math.min(24, Math.max(0, Number(e.target.value))) })
                }
              />
              hours
            </label>
          </li>
        ))}
      </ul>
      <p className="appliances-total">
        These use about <b>{home.units} units</b> a month.
      </p>
    </>
  );
}

// ---------- Choose the size ----------
function SizeField() {
  const { home, updateHome } = useHome();
  const smallest = priceAfterSubsidy(home.state, MIN_KW);
  const affordable = sizeForBudget(home.state, home.budget);

  return (
    <div className="size-choice">
      <Choice
        label="Which size do you want to see?"
        value={home.sizeMode}
        onChange={(sizeMode) => updateHome({ sizeMode })}
        options={[
          { value: 'best', name: 'Best for my use' },
          { value: 'own', name: 'My own size' },
          { value: 'budget', name: 'Fit my budget' },
        ]}
      />
      {home.sizeMode === 'own' && (
        <>
          <NumberSlider
            label="Size you want"
            unit="kW"
            value={home.ownKw}
            min={MIN_KW}
            max={MAX_KW}
            step={0.1}
            onChange={(ownKw) => updateHome({ ownKw })}
          />
          <p className="small">
            From {MIN_KW} to {MAX_KW} kW. Panels come in whole numbers, so the real size may differ
            a little.
          </p>
        </>
      )}
      {home.sizeMode === 'budget' && (
        <>
          <NumberSlider
            label="Money you can spend, after subsidy"
            unit="₹"
            value={home.budget}
            min={10000}
            max={800000}
            step={1000}
            onChange={(budget) => updateHome({ budget })}
          />
          <p className="small" aria-live="polite">
            {affordable === null
              ? `The smallest system, 1 kW, costs about ${rupees(smallest)} after subsidy. We show that one.`
              : affordable === MAX_KW
                ? `${MAX_KW} kW is the biggest home size we show.`
                : `${affordable} kW is the biggest size that fits your budget.`}
          </p>
        </>
      )}
    </div>
  );
}

// Pops up when the chosen size is more than the home needs today
function BiggerThanNeeded({ answer, best }) {
  const { updateHome } = useHome();
  const [open, setOpen] = useState(true);
  if (!open) return null;

  return (
    <div className="popup" role="status">
      <button
        type="button"
        className="popup-close"
        aria-label="Close"
        onClick={() => setOpen(false)}
      >
        <IconX size={18} aria-hidden="true" />
      </button>
      <h3>{best} kW suits your current use</h3>
      <p>
        {answer.kw} kW makes about {number(answer.yearlyMake - answer.yearlyUse)} units a year more
        than you use now. It is a good choice if you plan to add an AC, an electric scooter or other
        appliances. Until then, your saving will not grow much.
      </p>
      <div className="popup-buttons">
        <button type="button" className="button" onClick={() => setOpen(false)}>
          Keep {answer.kw} kW
        </button>
        <button
          type="button"
          className="button plain"
          onClick={() => updateHome({ sizeMode: 'best' })}
        >
          Show {best} kW
        </button>
      </div>
    </div>
  );
}

// The chosen size next to the best size
function CompareSizes({ chosen, best }) {
  const rows = [
    ['Full price', (a) => rupees(a.price.typical)],
    ['You pay', (a) => rupees(a.pay)],
    ['Saves a year', (a) => rupees(a.saving)],
    ['Share of your use', (a) => `${number(a.covers)}%`],
    ['Pays back in', (a) => `${number(a.payback, 1)} years`],
  ];
  return (
    <table className="compare-sizes">
      <thead>
        <tr>
          <td />
          <th className="right">
            <b>{chosen.kw} kW</b> your choice
          </th>
          <th className="right">
            <b>{best.kw} kW</b> best for your use
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, show]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td className="right">{show(chosen)}</td>
            <td className="right">{show(best)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ---------- The bill on the right ----------
function Bill({ home, answer }) {
  return (
    <div className="bill">
      <div className="bill-roof">
        <p>
          <b>{answer.kw} kW</b>
          About {answer.panels} panels in {niceName(home.district)}
        </p>
        <div className="roof-panels" aria-hidden="true">
          {Array.from({ length: answer.panels }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      </div>
      <dl>
        <div>
          <dt>Typical price</dt>
          <dd>{rupees(answer.price.typical)}</dd>
        </div>
        <div>
          <dt>Usual range</dt>
          <dd>
            {rupees(answer.price.low)} to {rupees(answer.price.high)}
          </dd>
        </div>
        <div>
          <dt>Central subsidy</dt>
          <dd>− {rupees(answer.central)}</dd>
        </div>
        {answer.extra > 0 && (
          <div>
            <dt>{home.state} subsidy</dt>
            <dd>− {rupees(answer.extra)}</dd>
          </div>
        )}
        <div className="total">
          <dt>You pay</dt>
          <dd>
            <CountUp value={answer.pay} format={rupees} />
          </dd>
        </div>
        <div>
          <dt>Share of your use</dt>
          <dd>{number(answer.covers)}%</dd>
        </div>
        <div>
          <dt>Saves in a year</dt>
          <dd>{rupees(answer.saving)}</dd>
        </div>
        <div>
          <dt>Pays for itself in</dt>
          <dd>{number(answer.payback, 1)} years</dd>
        </div>
        <div>
          <dt>Clear roof space</dt>
          <dd>{number(answer.roof)} sq ft</dd>
        </div>
      </dl>
      <p className="small">
        You pay the full price first. The subsidy comes to your bank later. Real quotes are often 7%
        more or less than our price.
      </p>
      {home.state === 'Gujarat' && answer.kw <= 2.18 && (
        <p className="small">Gujarat has extra help up to 2.18 kW, so you may pay much less.</p>
      )}
      {answer.kw > 10 && (
        <p className="small">Above 10 kW the price is a rough guess. Ask for a site visit.</p>
      )}
      <button type="button" className="print" onClick={() => window.print()}>
        Print this estimate
      </button>
    </div>
  );
}

// ---------- Check an installer's quote ----------
function checkQuote(quote, price) {
  if (!quote)
    return {
      title: `${rupees(price.low)} to ${rupees(price.high)}`,
      text: 'Most quotes for this size fall in this range.',
    };
  if (quote < price.low)
    return {
      type: 'warn',
      title: 'Lower than usual',
      text: 'Ask why. Check that the panels are DCR, the brand is named, and meter charges are included.',
    };
  if (quote > price.high)
    return {
      type: 'bad',
      title: `${rupees(quote - price.high)} too high`,
      text: 'Ask for the cost of each part, and get one or two more quotes.',
    };
  if (quote > price.typical)
    return {
      type: 'good',
      title: 'Fair, on the higher side',
      text: 'This can be right for a raised structure or a costlier inverter. Ask what is included.',
    };
  return {
    type: 'good',
    title: 'A good price',
    text: 'Check the brand and warranty before you pay.',
  };
}

function QuoteCheck({ kw, price }) {
  const [quote, setQuote] = useState('');
  const result = checkQuote(Number(quote), price);
  return (
    <div className="two middle">
      <div>
        <h2>Is your quote fair?</h2>
        <p className="lead quote-help">Enter the full price for {kw} kW, before subsidy.</p>
        <label className="field">
          <span className="field-top">Quoted price in rupees</span>
          <input
            type="number"
            inputMode="numeric"
            min="0"
            placeholder={price.typical}
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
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

// ---------- The page ----------
export default function HomeCalculator() {
  const { home, updateHome } = useHome();
  const [mode, setMode] = useState('bill');

  // Work out the size that the user chose, and the best size to compare it with.
  const best = bestSize(home);
  const chosenKw = {
    best,
    own: home.ownKw,
    budget: sizeForBudget(home.state, home.budget) ?? MIN_KW,
  }[home.sizeMode];
  const answer = estimate(home, chosenKw);
  const parts = costParts(home.state, answer.kw);

  return (
    <>
      {/* Seen only on the printed sheet */}
      <div className="wrap print-top">
        <Logo size={44} />
        <div>
          <b>SuryaSense estimate</b>
          <p>
            {niceName(home.district)}, {home.state}.{' '}
            {new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })}
          </p>
          <p>
            Uses {number(answer.yearlyUse)} units a year at ₹{home.rate} a unit. Best size for this
            use: {best} kW.
          </p>
        </div>
      </div>

      <div className="wrap calculator">
        <form onSubmit={(e) => e.preventDefault()}>
          <PlaceFields />
          <Choice
            label="How do you want to start?"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'bill', name: 'I know my units' },
              { value: 'appliances', name: 'Count my appliances' },
            ]}
          />
          {mode === 'bill' ? <UnitsField /> : <ApplianceList />}
          <AcField />
          {acCount(home.acs) > 0 && (
            <Slider
              label="AC hours a day, April to September"
              value={home.acHours}
              min={1}
              max={16}
              onChange={(acHours) => updateHome({ acHours })}
            />
          )}
          <Slider
            label="Price you pay for one unit"
            value={home.rate}
            show={`₹${home.rate}`}
            min={3}
            max={14}
            step={0.5}
            onChange={(rate) => updateHome({ rate })}
          />
          <p className="small">Bill amount divided by units gives you this.</p>
          <SizeField />
          {answer.kw > best && <BiggerThanNeeded answer={answer} best={best} />}
          {answer.kw !== best && <CompareSizes chosen={answer} best={estimate(home)} />}
        </form>
        <Bill home={home} answer={answer} />
      </div>

      <PrintBreakdown total={answer.price.typical} parts={parts} />
      <BrandSizes home={home} kw={answer.kw} />

      <section className="section cream">
        <div className="wrap">
          <h2>Your year with {answer.kw} kW</h2>
          <p className="lead">
            It makes {number(answer.yearlyMake)} units a year. You use {number(answer.yearlyUse)}.
            {answer.covers < 99 && ' You buy the rest from your power company.'}
          </p>
          <LineChart
            title="Units made and used in each month"
            labels={MONTHS}
            lines={[
              { name: 'Units made', values: answer.makes, colour: 'var(--chart-orange)' },
              { name: 'Units you use', values: answer.uses, colour: 'var(--chart-blue)' },
            ]}
          />
          {home.state === 'Gujarat' && (
            <p className="small">
              In Gujarat, units left over after each bill are bought at ₹{GUJARAT_BUYBACK}. Your
              saving already includes this.
            </p>
          )}
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Two ways to build it</h2>
          <div className="options">
            <article>
              <h3>Budget</h3>
              <p className="options-price">
                {rupees(answer.price.low)} to {rupees(answer.price.typical)}
              </p>
              <ul>
                <li>DCR mono PERC panels, ₹23 to 27 per watt</li>
                <li>Growatt or GoodWe inverter</li>
                <li>Low, fixed structure</li>
              </ul>
              <p>
                <b>Choose it if</b> your roof has plenty of space.
              </p>
            </article>
            <article className="best">
              <h3>Best</h3>
              <p className="options-price">
                {rupees(answer.price.typical)} to {rupees(answer.price.high)}
              </p>
              <ul>
                <li>DCR TOPCon panels, ₹25 to 34 per watt</li>
                <li>Sungrow inverter</li>
                <li>Raised structure, so you can still use the roof</li>
              </ul>
              <p>
                <b>Choose it if</b> your roof is small or gets very hot.
              </p>
            </article>
          </div>
          <p>
            Prices are before subsidy. <Link to="/brands">Compare panel brands</Link>
          </p>
        </div>
      </section>

      {answer.kw >= 2 && (
        <section className="section cream">
          <div className="wrap">
            <h2>Where the {rupees(answer.price.typical)} goes</h2>
            <p className="lead">
              Our estimate from public part prices. Your installer’s split will differ.
            </p>
            <RingChart total={answer.price.typical} parts={parts} />
          </div>
        </section>
      )}

      <section className="section">
        <div className="wrap">
          <QuoteCheck kw={answer.kw} price={answer.price} />
        </div>
      </section>
    </>
  );
}
