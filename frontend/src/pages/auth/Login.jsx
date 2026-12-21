import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Newspaper,
  LockKeyhole,
  Mail,
  Globe,
  Zap,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import authService from '../../services/authService';

const LOGIN_BANNER_IMAGE =
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80';

function Login() {
  const navigate = useNavigate();
  const { user, login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const data = await authService.login({ email, password });
      login(data.user, data.token);
      navigate(data.user?.role === 'admin' ? '/admin/dashboard' : '/');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to sign in. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Placeholder until Google OAuth is configured.
  const handleGoogleLogin = () => {
    setError('Google sign-in is not configured yet.');
  };

  return (
    <div className="auth-page auth-page-split">
      <div className="auth-split-card">
        <aside className="auth-side-panel">
          <img
            src={LOGIN_BANNER_IMAGE}
            alt="Editorial newsroom and newspapers"
            className="auth-side-image"
            onError={(event) => {
              event.currentTarget.style.display = 'none';
            }}
          />
          <div className="auth-side-overlay" />

          <div className="auth-side-content">
            <span className="auth-side-badge">
              NEWS.MEDIA • TRUSTED JOURNALISM
            </span>
            <h2>Stay Informed With Stories That Matter.</h2>
            <p>
              Sign in to read breaking headlines, trending reports, and curated
              coverage across Politics, Technology, Business, Science, Sports,
              and World affairs.
            </p>

            <ul className="auth-side-highlights">
              <li>
                <Zap size={17} />
                <span>Real-time global &amp; national updates</span>
              </li>
              <li>
                <Globe size={17} />
                <span>9 curated editorial news categories</span>
              </li>
              <li>
                <ShieldCheck size={17} />
                <span>Verified reporting &amp; distraction-free reading</span>
              </li>
            </ul>
          </div>
        </aside>

        <div className="auth-form-panel">
          <Link to="/" className="auth-brand">
            <Newspaper size={30} />
            <span>NEWS.MEDIA</span>
          </Link>

          <div className="auth-heading">
            <h1>Welcome Back</h1>
            <p>
              Enter your credentials to access your personalized news feed and
              editorial platform.
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="login-email">Email Address</label>
            <div className="auth-input-wrapper">
              <Mail size={19} />
              <input
                id="login-email"
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError('');
                }}
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-label-row">
              <label htmlFor="login-password">Password</label>
              <Link to="/forgot-password" className="auth-forgot-link">
                Forgot Password?
              </Link>
            </div>
            <div className="auth-input-wrapper">
              <LockKeyhole size={19} />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError('');
                }}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {error && <p className="auth-error" role="alert">{error}</p>}

            <button type="submit" className="auth-submit" disabled={submitting}>
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <button
            type="button"
            className="auth-google"
            onClick={handleGoogleLogin}
          >
            <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.97 46.98 31.8 46.98 24.55z" />
              <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.14.75-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.86.92 7.5 2.56 10.78l7.97-6.19z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 43.62 14.62 48 24 48z" />
            </svg>
            Continue with Google
          </button>

          <p className="auth-switch">
            Don't have an account? <Link to="/register">Create an account</Link>
          </p>

          {user && (
            <Link to="/" className="auth-back-home">
              Back to Home
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;