import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageTitle from '../components/PageTitle';
import { Choice } from '../components/Fields';
import { PANELS, INVERTERS, CHECKED } from '../data/content';
import { COMPANIES, crore, margin } from '../data/companies';
import { rupees } from '../utils/calc';
import './Brands.css';

// What the user can sort by. "low" means a smaller number is better.
const SORTS = [
  { value: 'perWatt', name: 'Lowest price', better: 'low' },
  { value: 'eff', name: 'Most power for the space', better: 'high' },
  { value: 'heat', name: 'Best in heat', better: 'low' },
  { value: 'product', name: 'Longest warranty', better: 'high' },
];

const smallest = (panel) => Math.min(...panel.sizes.map((size) => size.watt));
const biggest = (panel) => Math.max(...panel.sizes.map((size) => size.watt));

function sortPanels(sort) {
  return [...PANELS].sort((a, b) => {
    if (a[sort.value] == null) return 1; // unknown values go to the end
    if (b[sort.value] == null) return -1;
    return sort.better === 'low' ? a[sort.value] - b[sort.value] : b[sort.value] - a[sort.value];
  });
}

export default function Brands() {
  const [sortBy, setSortBy] = useState('perWatt');
  const sort = SORTS.find((s) => s.value === sortBy);
  const panels = sortPanels(sort);
  const cell = (key) => (key === sortBy ? 'sorted' : '');

  return (
    <>
      <PageTitle title="Compare panel brands">
        Six brands sold for home roofs. All prices are for DCR panels, which you need for the
        subsidy.
      </PageTitle>

      <section className="section">
        <div className="wrap">
          <Choice
            label="What matters most to you?"
            options={SORTS}
            value={sortBy}
            onChange={setSortBy}
          />
          <ol className="brands">
            {panels.map((panel) => (
              <li key={panel.id}>
                <div className="brands-name">
                  <h3>{panel.name}</h3>
                  <p className="small">{panel.model}</p>
                  <p className="small">
                    Makes {smallest(panel)} to {biggest(panel)} W panels
                  </p>
                </div>
                <dl>
                  <div className={cell('perWatt')}>
                    <dt>Price per watt</dt>
                    <dd>{panel.price}</dd>
                    <dd className="small">{panel.priceNote}</dd>
                  </div>
                  <div className={cell('eff')}>
                    <dt>Efficiency</dt>
                    <dd>{panel.eff}%</dd>
                  </div>
                  <div className={cell('heat')}>
                    <dt>Lost per °C of heat</dt>
                    <dd>{panel.heat ? `${panel.heat}%` : 'Not shown'}</dd>
                  </div>
                  <div className={cell('product')}>
                    <dt>Product warranty</dt>
                    <dd>{panel.product ? `${panel.product} years` : 'Ask the seller'}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
          <p className="small">
            Prices include 5% GST, which we added where the seller did not. Treat small gaps as
            equal. The price is for the same panel type, not always the exact model. We list only
            the sizes in the datasheets and price pages we read. Checked on {CHECKED}.
          </p>
        </div>
      </section>

      <section className="section cream">
        <div className="wrap">
          <h2>The companies behind the panels</h2>
          <p className="lead">Sales and profit are for April 2025 to March 2026.</p>
          <div className="companies">
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th className="right">Sales</th>
                  <th className="right">Profit</th>
                  <th className="right">Profit from sales</th>
                  <th>Lab test badges</th>
                  <th>Complaints reported</th>
                </tr>
              </thead>
              <tbody>
                {COMPANIES.filter((c) => c.kind === 'panel').map((c) => (
                  <tr key={c.id}>
                    <th scope="row">{c.name}</th>
                    <td className="right">
                      <a href={c.salesUrl} target="_blank" rel="noopener noreferrer">
                        {crore(c.sales)}
                      </a>
                    </td>
                    <td className="right">{crore(c.profit)}</td>
                    <td className="right">{margin(c)}</td>
                    <td>{c.badges}</td>
                    <td>
                      {c.complaintsUrl ? (
                        <a href={c.complaintsUrl} target="_blank" rel="noopener noreferrer">
                          {c.complaints}
                        </a>
                      ) : (
                        c.complaints
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="small">
            Adani’s sales include wind turbines, and Tata Power’s are only for its panel maker.
            Goldi and Rayzon figures come from share dealers. Badges are from the Kiwa PVEL lab,
            November 2026: one badge means at least one model did well in that test.
          </p>
          <p className="small">
            No one publishes a fair complaint rate for each brand. These counts are what the
            companies reported themselves, for all their buyers together.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap two">
          <h2>Ask these four things before the brand name</h2>
          <ol className="steps">
            <li>
              <h3>Is it DCR and on the approved list?</h3>
              <p>Without both, you lose the subsidy.</p>
            </li>
            <li>
              <h3>Who will come when it stops working?</h3>
              <p>A nearby installer with good service beats a small price gap.</p>
            </li>
            <li>
              <h3>What is the price per watt?</h3>
              <p>Divide the panel price by its watts, then compare.</p>
            </li>
            <li>
              <h3>How hot and how small is the roof?</h3>
              <p>TOPCon panels do better in heat and need a little less space.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="section cream">
        <div className="wrap two">
          <div>
            <h2>Cables</h2>
            <p className="lead">
              Buy solar DC cable with the ISI mark and IS 17293 printed on it. Do not use house wire
              on the panel side.
            </p>
            <p className="small cable-note">
              Prices are for one metre of 4 sq mm cable, before discount. Shops often sell 25 to 55%
              below the list price.
            </p>
          </div>
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th>Price</th>
                <th className="right">Sales</th>
              </tr>
            </thead>
            <tbody>
              {COMPANIES.filter((c) => c.kind === 'cable').map((c) => (
                <tr key={c.id}>
                  <th scope="row">{c.name}</th>
                  <td>{c.price}</td>
                  <td className="right">{crore(c.sales)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section">
        <div className="wrap two">
          <div>
            <h2>Inverter prices</h2>
            <p className="lead inverter-text">
              The inverter turns panel power into home power. It often needs replacing before the
              panels do.
            </p>
            <Link className="button" to="/calculator">
              Find my size
            </Link>
          </div>
          <table>
            <thead>
              <tr>
                <th>Brand</th>
                <th>Size</th>
                <th className="right">Price</th>
              </tr>
            </thead>
            <tbody>
              {INVERTERS.map(([brand, size, price]) => (
                <tr key={brand + size}>
                  <th scope="row">{brand}</th>
                  <td>{size}</td>
                  <td className="right">{rupees(price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
