
import { Link } from 'react-router-dom';
import { Newspaper, ArrowLeft, Home } from 'lucide-react';

function NotFound() {
  return (
    <div className="not-found-page">

      <Link to="/" className="not-found-brand">
        <Newspaper size={29} />
        <span>NEWS.MEDIA</span>
      </Link>

      <div className="not-found-content">
        <span className="not-found-code">404</span>

        <h1>Page Not Found</h1>

        <p>
          Sorry, the page you're looking for doesn't exist,
          may have been moved, or is temporarily unavailable.
        </p>

        <div className="not-found-actions">
          <Link to="/" className="not-found-home">
            <Home size={18} />
            Back to Homepage
          </Link>

          <button
            type="button"
            className="not-found-back"
            onClick={() => window.history.back()}
          >
            <ArrowLeft size={18} />
            Go Back
          </button>
        </div>
      </div>

      <div className="not-found-footer">
        © {new Date().getFullYear()} NEWS.MEDIA. All rights reserved.
      </div>

    </div>
  );
}

export default NotFound;
