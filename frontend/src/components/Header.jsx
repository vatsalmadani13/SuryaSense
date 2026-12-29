import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Logo from './Logo';
import './Header.css';

export const LINKS = [
  { to: '/calculator', name: 'Calculator' },
  { to: '/my-panels', name: 'My panels' },
  { to: '/brands', name: 'Brands' },
  { to: '/subsidy', name: 'Subsidy' },
  { to: '/states', name: 'States' },
  { to: '/news', name: 'News' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="header">
      <div className="header-bar">
        <Link to="/" className="brand" onClick={close}>
          <Logo size={38} />
          SuryaSense
        </Link>
        <button
          type="button"
          className="menu-button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
        <nav className={open ? 'nav open' : 'nav'} aria-label="Main">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} onClick={close}>
              {link.name}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
