import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import solarField from '../assets/hero-field.jpg';
import coupleOnRoof from '../assets/couple-roof.jpg';
import './Home.css';

const PLACES = [
  {
    title: 'Homes',
    text: 'Cut your electricity bill with panels on your roof, and get the government subsidy.',
    to: '/calculator?for=home',
    link: 'Check my home',
  },
  {
    title: 'Shops and factories',
    text: 'Use your empty roof to run machines, lights and ACs through the day.',
    to: '/calculator?for=business',
    link: 'Check my business',
  },
  {
    title: 'Solar fields',
    text: 'See how much power open land can make, what it costs to build, and what it can earn.',
    to: '/calculator?for=field',
    link: 'Check my land',
  },
];

const PROBLEMS = [
  {
    problem: 'Every installer quotes a different price',
    help: 'See the usual price for your size, and check if a home quote is fair.',
    to: '/calculator',
    link: 'Calculator',
  },
  {
    problem: 'You do not know what size to buy',
    help: 'We work it out from your bill, your roof or land, and the sunlight in your district.',
    to: '/calculator',
    link: 'Calculator',
  },
  {
    problem: 'Subsidy rules are confusing',
    help: 'See what the centre and your state pay, and how to apply.',
    to: '/subsidy',
    link: 'Subsidy',
  },
  {
    problem: 'All panel brands sound the same',
    help: 'Compare six brands by price, efficiency, heat loss and warranty.',
    to: '/brands',
    link: 'Brands',
  },
  {
    problem: 'You cannot tell if your panels work well',
    help: 'See the units they should make this week, and when they may need a wash.',
    to: '/my-panels',
    link: 'My panels',
  },
];

const WHAT_WE_DO = [
  {
    title: 'Plan',
    text: 'Find the right size for your roof or land, its price, and what it saves or earns.',
  },
  {
    title: 'Buy',
    text: 'Compare brands, check an installer’s quote, and follow the steps to get the subsidy.',
  },
  {
    title: 'Look after',
    text: 'Check if your panels make enough units each day and when to clean them.',
  },
];

export default function Home() {
  useEffect(() => {
    document.title = 'SuryaSense: solar for homes, businesses and land';
  }, []);

  return (
    <>
      <section className="hero">
        <img src={solarField} alt="Long rows of solar panels in an open field" />
        <div className="wrap">
          <div className="hero-text">
            <h1>Plan solar for your home, business or land</h1>
            <p>
              SuryaSense is a free guide for India. Tell us your district and your electricity use
              or land, and see the right size, the price, and what you can save or earn.
            </p>
            <div className="hero-buttons">
              <Link className="button" to="/calculator">
                Open the calculator
              </Link>
              <Link className="button plain" to="/how-it-works">
                How we work it out
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section cream">
        <div className="wrap">
          <h2>Where do you want solar?</h2>
          <ul className="places">
            {PLACES.map((place) => (
              <li key={place.title}>
                <h3>{place.title}</h3>
                <p>{place.text}</p>
                <Link to={place.to}>{place.link}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="wrap two middle">
          <img
            className="photo"
            src={coupleOnRoof}
            alt="A couple looking at the solar panels on their terrace"
          />
          <div>
            <h2>What we do</h2>
            <ul className="what-we-do">
              {WHAT_WE_DO.map((item) => (
                <li key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section cream">
        <div className="wrap">
          <h2>Problems we solve</h2>
          <ul className="problems">
            {PROBLEMS.map((item) => (
              <li key={item.problem}>
                <h3>{item.problem}</h3>
                <p>{item.help}</p>
                <Link to={item.to}>{item.link}</Link>
              </li>
            ))}
          </ul>
          <p className="small">
            We cover Gujarat, Maharashtra, Rajasthan, Uttar Pradesh and Delhi. We do not sell
            panels.
          </p>
        </div>
      </section>
    </>
  );
}
