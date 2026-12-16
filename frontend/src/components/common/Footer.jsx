import { Link } from 'react-router-dom';
import { Newspaper } from 'lucide-react';

function Footer() {
  return (
    <footer className="footer">

      <div className="footer-container">

        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <Newspaper size={26} />
            <span>NEWS.MEDIA</span>
          </Link>

          <p>
            Stay informed. See the bigger picture.
            Bringing you reliable news and meaningful stories.
          </p>
        </div>

        <div className="footer-section">
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/search">Search News</Link>
        </div>

        <div className="footer-section">
          <h3>Categories</h3>
          <Link to="/categories?category=World">World</Link>
          <Link to="/categories?category=Technology">Technology</Link>
          <Link to="/categories?category=Business">Business</Link>
          <Link to="/categories?category=Sports">Sports</Link>
        </div>

        <div className="footer-section">
          <h3>Account</h3>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>

      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} NEWS.MEDIA.
          All rights reserved.
        </p>
      </div>

    </footer>
  );
}

export default Footer;
