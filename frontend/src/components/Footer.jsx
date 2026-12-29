import { Link } from 'react-router-dom';
import Logo from './Logo';
import { CHECKED } from '../data/content';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <Link to="/" className="footer-brand">
          <Logo size={28} />
          SuryaSense
        </Link>
        <nav aria-label="Footer">
          <Link to="/calculator">Calculator</Link>
          <Link to="/subsidy">Subsidy</Link>
          <Link to="/how-it-works">How we work it out</Link>
          <Link to="/how-it-works#credits">Credits</Link>
        </nav>
        <p>All results are estimates. Prices checked on {CHECKED}.</p>
      </div>
    </footer>
  );
}
