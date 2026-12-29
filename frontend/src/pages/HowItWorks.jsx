import { Link } from 'react-router-dom';
import PageTitle from '../components/PageTitle';
import mehsana from '../assets/mehsana.jpg';
import './HowItWorks.css';

const DATA = [
  ['Sunlight and weather', 'NASA POWER, every day from 2021 to 2025, for 173 districts'],
  [
    'Model training',
    'Daily units of six rooftops in hot parts of the USA (PVDAQ, US Department of Energy)',
  ],
  ['Seven-day forecast', 'Open-Meteo weather, turned into units by our model'],
  ['Dust in the air', 'Open-Meteo air quality data for 2025'],
  ['Prices', 'Public pages of installers, panel makers and dealers'],
  ['Panel details', 'Datasheets from the six brands'],
  [
    'Company sales and complaints',
    'Company results and yearly reports for April 2025 to March 2026',
  ],
  ['Panel quality', 'Kiwa PVEL lab scorecard, November 2026'],
  ['Cable prices', 'Cable Price India and Mount Cable, 2026'],
  ['Rules and subsidy', 'Government orders and the PM Surya Ghar guidelines'],
];

const Out = ({ to, children }) => (
  <a href={to} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
);

export default function HowItWorks() {
  return (
    <>
      <PageTitle title="How we work it out">
        The maths, the data, and what we do not know yet.
      </PageTitle>

      <section className="section">
        <div className="wrap two">
          <h2>From your bill to your price</h2>
          <ol className="steps">
            <li>
              <h3>Your use in a year</h3>
              <p>
                Your monthly units for 12 months, plus the AC for six hot months. A 1.5 ton AC uses
                about 1 unit an hour, and a 1 ton AC about 0.7.
              </p>
            </li>
            <li>
              <h3>What 1 kW makes in your district</h3>
              <p>
                Our trained model reads five years of daily weather in your district. It works out
                how much sun reaches a tilted panel, and how well the panel works in that weather.
              </p>
            </li>
            <li>
              <h3>Your size</h3>
              <p>
                Your use divided by what 1 kW makes, rounded up. You can also type your own size or
                a budget.
              </p>
            </li>
            <li>
              <h3>Your price</h3>
              <p>
                The middle of 127 public prices from 27 websites, minus the subsidy. Sizes in
                between, such as 2.7 kW, lie on a straight line. Tested on sellers we hid, it was
                usually about 7% off.
              </p>
            </li>
            <li>
              <h3>Shops and factories</h3>
              <p>
                We size it for your daytime use, or your roof space if that is smaller. 1 kW needs
                about 100 square feet.
              </p>
            </li>
            <li>
              <h3>Solar fields</h3>
              <p>
                1 MW needs about 4.5 acres and costs ₹3.5 to 4.5 crore, without land. We multiply
                the units by your selling price.
              </p>
            </li>
          </ol>
        </div>
      </section>

      <img
        className="wide-photo"
        src={mehsana}
        alt="Rooftops of homes in Mehsana, Gujarat, some with solar panels"
        loading="lazy"
      />

      <section className="section">
        <div className="wrap two">
          <h2>Where the data comes from</h2>
          <table>
            <tbody>
              {DATA.map(([name, source]) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td>{source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section cream">
        <div className="wrap two">
          <h2>What we cannot tell you yet</h2>
          <div className="text">
            <p>We cannot see your roof. Shade from a tank or a tree can cut your units a lot.</p>
            <p>
              Our model learned from homes in the USA, because no long record from an Indian home
              was public. It was about 10% off for a day and 7% for a month on homes it had not
              seen. We have not tested it on an Indian home yet.
            </p>
            <p>The dust loss is a rule of thumb. We have not measured it on Indian roofs.</p>
            <p>Prices are advertised ranges, not quotes. They change every few months.</p>
            <p>
              Business and field prices come from one installer guide each, so they are the same in
              all five states.
            </p>
            <p>Rajasthan’s state subsidy is not confirmed.</p>
            <Link className="button" to="/calculator">
              Try the calculator
            </Link>
          </div>
        </div>
      </section>

      <section className="section" id="credits">
        <div className="wrap two">
          <h2>Photo and map credits</h2>
          <div className="text">
            <p>
              Home page photos: made with Google’s Gemini image model. They do not show a real solar
              field or real customers.
            </p>
            <p>
              Panel cleaning: Florida Solar Fix,{' '}
              <Out to="https://www.pexels.com/photo/33379364/">Pexels</Out>. Installers: Trinh Tran,{' '}
              <Out to="https://www.pexels.com/photo/11645008/">Pexels</Out>.
            </p>
            <p>
              Mehsana: Nizil Shah,{' '}
              <Out to="https://commons.wikimedia.org/wiki/File:Rooftop_Solar_panels_on_homes_in_Mehsana,_Gujarat,_India_(30891).jpg">
                Wikimedia Commons
              </Out>
              , <Out to="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</Out>,
              resized and cropped.
            </p>
            <p>
              District map: <Out to="https://www.geoboundaries.org">geoBoundaries</Out> and Pathways
              Data,{' '}
              <Out to="https://opendatacommons.org/licenses/odbl/1-0/">Open Database License</Out>,
              simplified. States: DataMeet India,{' '}
              <Out to="https://creativecommons.org/licenses/by/2.5/in/">CC BY 2.5 IN</Out>.
            </p>
            <p>Logo: drawn for SuryaSense. Icons: Tabler. Font: Figtree.</p>
          </div>
        </div>
      </section>
    </>
  );
}
