import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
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
  const location = useLocation();
  const { user, login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [success, setSuccess] = useState(
    location.state?.message || ''
  );

  const completeLogin = (data) => {
    if (!data?.user || !data?.token) {
      throw new Error('Invalid login response.');
    }

    login(data.user, data.token);

    navigate(
      data.user.role === 'admin' ? '/admin/dashboard' : '/',
      { replace: true }
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const data = await authService.login({
        email: email.trim(),
        password,
      });

      completeLogin(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to sign in. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async (response) => {
    setError('');
    setSuccess('');

    if (!response.credential) {
      setError('Google sign-in failed. Please try again.');
      return;
    }

    try {
      setSubmitting(true);

      const data = await authService.googleLogin(
        response.credential
      );

      completeLogin(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Google sign-in failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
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
              Sign in to read breaking headlines, trending
              reports, and curated coverage across Politics,
              Technology, Business, Science, Sports, and
              World affairs.
            </p>

            <ul className="auth-side-highlights">
              <li>
                <Zap size={17} />
                <span>
                  Real-time global &amp; national updates
                </span>
              </li>

              <li>
                <Globe size={17} />
                <span>
                  9 curated editorial news categories
                </span>
              </li>

              <li>
                <ShieldCheck size={17} />
                <span>
                  Verified reporting &amp; distraction-free
                  reading
                </span>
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
              Enter your credentials to access your
              personalized news feed and editorial platform.
            </p>
          </div>

          {success && (
            <p className="auth-success" role="status">
              {success}
            </p>
          )}

          <form
            className="auth-form"
            onSubmit={handleSubmit}
          >
            <label htmlFor="login-email">
              Email Address
            </label>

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
                  setSuccess('');
                }}
                autoComplete="email"
                disabled={submitting}
                required
              />
            </div>

            <div className="auth-label-row">
              <label htmlFor="login-password">
                Password
              </label>

              <Link
                to="/forgot-password"
                className="auth-forgot-link"
              >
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
                  setSuccess('');
                }}
                autoComplete="current-password"
                disabled={submitting}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
                aria-label={
                  showPassword
                    ? 'Hide password'
                    : 'Show password'
                }
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={submitting}
            >
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <div className="google-signup-wrapper">
            <GoogleLogin
              onSuccess={handleGoogleLogin}
              onError={() => {
                setSuccess('');
                setError(
                  'Google sign-in failed. Please try again.'
                );
              }}
              text="continue_with"
              shape="rectangular"
              theme="outline"
              size="large"
            />
          </div>

          <p className="auth-switch">
            Don't have an account?{' '}
            <Link to="/register">
              Create an account
            </Link>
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