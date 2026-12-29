import { useState } from 'react';
import { compareBrands, number, rupees } from '../utils/calc';
import './BrandSizes.css';

// What the chosen size looks like with each company's panels. It is also printed.
export default function BrandSizes({ home, kw }) {
  const [picks, setPicks] = useState({}); // the panel chosen for each company
  const round = (n) => rupees(Math.round(n / 500) * 500);
  return (
    <section className="section brand-sizes">
      <div className="wrap">
        <h2>{kw} kW from each company</h2>
        <p className="lead">
          Every company makes panels in many watts. Pick one to see how many you need and the price.
        </p>
        <div className="brand-sizes-table">
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th className="wide">Panels</th>
                <th className="right wide">Real size</th>
                <th className="right wide">Units a year</th>
                <th className="right wide">Panels cost</th>
                <th className="right">Full price</th>
                <th className="right">You pay</th>
              </tr>
            </thead>
            <tbody>
              {compareBrands(home, kw, picks).map((row) => (
                <tr key={row.id}>
                  <th scope="row">
                    {row.name}
                    <select
                      aria-label={`${row.name} panel`}
                      value={row.pick}
                      onChange={(e) => setPicks({ ...picks, [row.id]: Number(e.target.value) })}
                    >
                      {row.sizes.map((size, i) => (
                        <option key={i} value={i}>
                          {size.watt} W {size.type}
                        </option>
                      ))}
                    </select>
                    {/* On a phone the panel details go under the name */}
                    <small>
                      {row.count} panels, {number(row.realKw, 2)} kW
                    </small>
                    <span className="print-type">{row.type}</span>
                  </th>
                  <td className="wide">
                    {row.count} × {row.watt} W
                  </td>
                  <td className="right wide">{number(row.realKw, 2)} kW</td>
                  <td className="right wide">{number(row.yearlyMake)}</td>
                  {row.fullPrice ? (
                    <>
                      <td className="right wide">{round(row.panelCost)}</td>
                      <td className="right">{rupees(row.fullPrice)}</td>
                      <td className="right">
                        <b>{rupees(Math.round(row.pay / 100) * 100)}</b>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="wide" />
                      <td className="right" colSpan={2}>
                        No price found, ask a dealer
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small">
          You pay is after subsidy. We add 5% GST where a price does not include it. Only the panels
          change here: the inverter, structure and labour stay the same.
        </p>
        <p className="small">
          We found prices for each panel type, not for every watt, so sizes of the same type use the
          same price per watt. Adani and Waaree publish some prices. The rest come from dealers and
          a price guide. Ask for the model, the DCR certificate and the price in writing.
        </p>
      </div>
    </section>
  );
}
