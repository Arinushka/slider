import React, { useEffect, useState } from 'react';
import './Header.css';

const Header: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isMobileMenuOpen]);

  const close = () => setIsMobileMenuOpen(false);

  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-logo" aria-label="DiveSea">
          <span className="header-mark" aria-hidden="true">
          </span>
        </div>
        <nav className="header-nav" aria-label="Primary navigation">
          <ul>
            <li>
              <a href="#discover">Discover</a>
            </li>
            <li>
              <a href="#creators">Creators</a>
            </li>
            <li>
              <a href="#sell">Sell</a>
            </li>
            <li>
              <a href="#stats">Stats</a>
            </li>
          </ul>
        </nav>

        <button
          className="header-burger"
          type="button"
          aria-label="Open menu"
          aria-haspopup="dialog"
          aria-expanded={isMobileMenuOpen}
          onClick={() => setIsMobileMenuOpen(true)}
        >
          <span className="burger-line" />
          <span className="burger-line" />
          <span className="burger-line" />
        </button>
      </div>

      {isMobileMenuOpen ? (
        <div
          className="mobileMenu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <div className="mobileMenu-top">
            <div className="mobileMenu-brand">
              <span className="header-mark" aria-hidden="true">
              </span>
              <span className="mobileMenu-name">DiveSea</span>
            </div>
            <button
              className="mobileMenu-close"
              type="button"
              aria-label="Close menu"
              onClick={close}
            >
              ×
            </button>
          </div>
          <div className="mobileMenu-divider" />
          <nav className="mobileMenu-nav" aria-label="Mobile navigation">
            <a href="#discover" onClick={close}>
              DISCOVER
            </a>
            <a href="#creators" onClick={close}>
              CREATORS
            </a>
            <a href="#sell" onClick={close}>
              SELL
            </a>
            <a href="#stats" onClick={close}>
              STATS
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
};

export default Header;

