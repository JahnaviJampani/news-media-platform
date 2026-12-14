
import { Link, NavLink } from 'react-router-dom';
import { Newspaper, Menu } from 'lucide-react';
import { useState } from 'react';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="navbar">
      <div className="navbar-container">

        <Link to="/" className="navbar-brand">
          <Newspaper size={30} />
          <span>NEWS<span className="brand-dot">.</span>MEDIA</span>
        </Link>

        <nav className={`navbar-links ${menuOpen ? 'active' : ''}`}>
          <NavLink to="/" onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>

          <NavLink to="/categories" onClick={() => setMenuOpen(false)}>
            Categories
          </NavLink>

          <NavLink to="/search" onClick={() => setMenuOpen(false)}>
            Search
          </NavLink>
        </nav>

        <div className="navbar-actions">
          <Link to="/login" className="navbar-login">
            Login
          </Link>
        </div>

        <button
          className="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
        >
          <Menu size={25} />
        </button>

      </div>
    </header>
  );
}

export default Navbar;
