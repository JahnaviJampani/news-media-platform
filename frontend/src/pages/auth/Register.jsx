import { Link } from 'react-router-dom';
import { Newspaper, UserRound, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

function Register() {
  // Retrieve the current user to conditionally display the home navigation link.
  const { user } = useAuth();

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Brand logo linking back to the home page. */}
        <Link to="/" className="auth-brand">
          <Newspaper size={30} />
          <span>NEWS.MEDIA</span>
        </Link>

        {/* Registration page heading and introductory message. */}
        <div className="auth-heading">
          <h1>Create Your Account</h1>
          <p>Choose how you would like to join NEWS.MEDIA.</p>
        </div>

        {/* Provides separate registration options for readers and administrators. */}
        <div className="account-options">

          {/* Redirects users to the reader registration page. */}
          <Link to="/register/reader" className="account-option">
            <div className="account-option-icon">
              <UserRound size={25} />
            </div>

            <div className="account-option-content">
              <h3>Register as Reader</h3>
              <p>
                Create your reader account to explore news,
                follow categories and stay informed.
              </p>
            </div>

            <ArrowRight size={20} />
          </Link>

          {/* Redirects users to the administrator registration page. */}
          <Link to="/admin/register" className="account-option">
            <div className="account-option-icon admin-option-icon">
              <ShieldCheck size={25} />
            </div>

            <div className="account-option-content">
              <h3>Register as Administrator</h3>
              <p>
                Create an administrator account to access
                the editorial dashboard and manage articles.
              </p>
            </div>

            <ArrowRight size={20} />
          </Link>

        </div>

        {/* Provides navigation to the login page for existing users. */}
        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>

        {/* Displays an additional home navigation link when a user is already authenticated. */}
        {user && (
          <Link to="/" className="auth-back-home">
            Back to Home
          </Link>
        )}
      </div>
    </div>
  );
}

export default Register;