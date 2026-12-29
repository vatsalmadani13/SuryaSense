import PageTitle from '../components/PageTitle';
import { StateChoice } from '../components/Fields';
import { useHome } from '../context/HomeContext';
import { STATE_SUBSIDY } from '../data/content';
import { centralSubsidy, estimate, moveTo, rupees, stateSubsidy, systemPrice } from '../utils/calc';
import installers from '../assets/installers.jpg';
import './Subsidy.css';

const OPENS = new Date('2027-01-04T16:00:00+05:30');
const ONE_DAY = 24 * 60 * 60 * 1000;

export default function Subsidy() {
  const { home, updateHome } = useHome();
  const { state } = home;
  const info = STATE_SUBSIDY[state];
  const mySize = estimate(home).kw;
  const sizes = mySize > 5 ? [1, 2, 3, 4, 5, mySize] : [1, 2, 3, 4, 5];
  const daysLeft = Math.ceil((OPENS - Date.now()) / ONE_DAY);
  const highest = systemPrice(state, sizes.at(-1)).typical;

  return (
    <>
      <PageTitle title="Solar subsidy">
        The central government pays up to ₹78,000. Some states add more.
      </PageTitle>

      <section className="reopen">
        <div className="wrap">
          <p className="reopen-days">{daysLeft > 0 ? daysLeft : 'Open'}</p>
          <div>
            <h2>
              {daysLeft > 0 ? 'days until applications reopen' : 'The reopening date has passed'}
            </h2>
            <p>PM Surya Ghar reopens on 4 January 2027 at 4 PM and closes on 31 March 2027.</p>
          </div>
          <a
            className="button"
            href="https://pmsuryaghar.gov.in"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open the official portal
          </a>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <StateChoice value={state} onChange={(name) => updateHome(moveTo(name))} />
          <ul className="sizes">
            {sizes.map((kw) => {
              const price = systemPrice(state, kw).typical;
              const centre = centralSubsidy(kw);
              const extra = stateSubsidy(state, kw, price);
              return (
                <li key={kw} className={kw === mySize ? 'my-size' : ''}>
                  <div className="sizes-bar" style={{ height: `${(price / highest) * 300}px` }}>
                    {extra > 0 && <i className="state" style={{ flexGrow: extra }} />}
                    <i className="centre" style={{ flexGrow: centre }} />
                    <i className="pay" style={{ flexGrow: price - centre - extra }} />
                  </div>
                  <h3>{kw} kW</h3>
                  {kw === mySize && <em>Your size</em>}
                  <dl>
                    <div>
                      <dt>Price</dt>
                      <dd>{rupees(price)}</dd>
                    </div>
                    <div>
                      <dt>Centre</dt>
                      <dd>{rupees(centre)}</dd>
                    </div>
                    {extra > 0 && (
                      <div>
                        <dt>State</dt>
                        <dd>{rupees(extra)}</dd>
                      </div>
                    )}
                    <div className="you-pay">
                      <dt>You pay</dt>
                      <dd>{rupees(price - centre - extra)}</dd>
                    </div>
                  </dl>
                </li>
              );
            })}
          </ul>
          <p className="sizes-key">
            <span className="pay">You pay</span>
            <span className="centre">Centre</span>
            {stateSubsidy(state, 1, systemPrice(state, 1).typical) > 0 && (
              <span className="state">State</span>
            )}
          </p>
          <p className="small">
            This is for homes. Shops, factories and solar fields do not get PM Surya Ghar money.
          </p>
          <p className="small">
            You pay the full price first. The subsidy comes to your bank after the system is
            running.
          </p>
        </div>
      </section>

      <section className="section cream">
        <div className="wrap two">
          <div>
            <h2>{state}</h2>
            <p className="lead">
              <b>{info.short}</b>
            </p>
          </div>
          <div>
            <p className="lead state-text">{info.text}</p>
            <p className="small">{info.status}</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap two">
          <div>
            <h2 className="apply-title">How to apply</h2>
            <ol className="steps">
              <li>
                <h3>Register on the official portal</h3>
                <p>Use your electricity consumer number and phone.</p>
              </li>
              <li>
                <h3>Choose a registered installer</h3>
                <p>Compare two or three quotes. Ask for DCR panels in writing.</p>
              </li>
              <li>
                <h3>Install and get the net meter</h3>
                <p>Your power company checks the system and fits the meter.</p>
              </li>
              <li>
                <h3>Add your bank details</h3>
                <p>After approval, the subsidy is sent to your account.</p>
              </li>
            </ol>
          </div>
          <div>
            <img
              className="photo"
              src={installers}
              alt="Four workers in safety gear fitting solar panels on a roof"
              loading="lazy"
            />
            <h3 className="ready-title">Keep these ready</h3>
            <p>
              Latest electricity bill, bank details, identity proof, a phone number, and proof that
              you can use the roof.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
