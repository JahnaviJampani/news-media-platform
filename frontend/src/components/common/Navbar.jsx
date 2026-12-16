
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Newspaper, Menu } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate('/login');
  };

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

          {user?.role === 'admin' && (
            <NavLink to="/admin/dashboard" onClick={() => setMenuOpen(false)}>
              Admin
            </NavLink>
          )}
        </nav>

        <div className="navbar-actions">
          {user ? (
            <button
              type="button"
              className="navbar-login"
              style={{ border: 'none' }}
              onClick={handleLogout}
            >
              Logout
            </button>
          ) : (
            <Link to="/login" className="navbar-login">
              Login
            </Link>
          )}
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
