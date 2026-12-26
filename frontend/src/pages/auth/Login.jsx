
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

// Image displayed in the login page's editorial information panel.
const LOGIN_BANNER_IMAGE =
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80';

function Login() {
  // Provides navigation and access to the current route's state.
  const navigate = useNavigate();
  const location = useLocation();

  // Retrieves the authenticated user and login function from the auth context.
  const { user, login } = useAuth();

  // Controls password visibility in the password input field.
  const [showPassword, setShowPassword] = useState(false);

  // Stores the email and password entered by the user.
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Stores authentication error and success messages.
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Displays a success message passed from another page, if available.
  const [success, setSuccess] = useState(
    location.state?.message || ''
  );

  // Validates the authentication response, updates the auth context
  // and redirects the user based on their assigned role.
  const completeLogin = (data) => {
    // Ensures the API response contains the required user and token information.
    if (!data?.user || !data?.token) {
      throw new Error('Invalid login response.');
    }

    // Stores the authenticated user details and token in the auth context.
    login(data.user, data.token);

    // Redirects admins to their dashboard and readers to the homepage.
    navigate(
      data.user.role === 'admin' ? '/admin/dashboard' : '/',
      { replace: true }
    );
  };

  // Handles email and password authentication.
  const handleSubmit = async (event) => {
    // Prevents the browser's default form submission behavior.
    event.preventDefault();

    // Clears previous messages and enables the loading state.
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      // Sends the entered credentials to the backend login API.
      const data = await authService.login({
        email: email.trim(),
        password,
      });

      // Processes the authentication response and redirects the user.
      completeLogin(data);
    } catch (err) {
      // Displays the backend error message or a default login error.
      setError(
        err.response?.data?.message ||
          'Unable to sign in. Please try again.'
      );
    } finally {
      // Resets the loading state after the login request completes.
      setSubmitting(false);
    }
  };

  // Handles Google authentication using the credential returned by Google.
  const handleGoogleLogin = async (response) => {
    // Clears previous authentication messages.
    setError('');
    setSuccess('');

    // Checks whether Google returned a valid authentication credential.
    if (!response.credential) {
      setError('Google sign-in failed. Please try again.');
      return;
    }

    try {
      // Enables the loading state while Google authentication is processed.
      setSubmitting(true);

      // Sends the Google credential to the backend for verification and login.
      const data = await authService.googleLogin(
        response.credential
      );

      // Processes the authentication response and redirects the user.
      completeLogin(data);
    } catch (err) {
      // Displays the backend error message or a default Google login error.
      setError(
        err.response?.data?.message ||
          'Google sign-in failed. Please try again.'
      );
    } finally {
      // Resets the loading state after Google authentication completes.
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page auth-page-split">
      <div className="auth-split-card">

        {/* Editorial information panel with a background image and platform highlights. */}
        <aside className="auth-side-panel">
          <img
            src={LOGIN_BANNER_IMAGE}
            alt="Editorial newsroom and newspapers"
            className="auth-side-image"
            onError={(event) => {
              // Hides the image if it fails to load.
              event.currentTarget.style.display = 'none';
            }}
          />

          {/* Overlay improves the readability of the text displayed over the image. */}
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

            {/* Highlights the key features of the news platform. */}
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

        {/* Main login panel containing authentication options and form fields. */}
        <div className="auth-form-panel">

          {/* Application branding with a link to the homepage. */}
          <Link to="/" className="auth-brand">
            <Newspaper size={30} />
            <span>NEWS.MEDIA</span>
          </Link>

          {/* Displays the login heading and introductory message. */}
          <div className="auth-heading">
            <h1>Welcome Back</h1>

            <p>
              Enter your credentials to access your
              personalized news feed and editorial platform.
            </p>
          </div>

          {/* Displays a success message when redirected from another page. */}
          {success && (
            <p className="auth-success" role="status">
              {success}
            </p>
          )}

          {/* Form for email and password authentication. */}
          <form
            className="auth-form"
            onSubmit={handleSubmit}
          >
            <label htmlFor="login-email">
              Email Address
            </label>

            {/* Controlled email input with an email icon. */}
            <div className="auth-input-wrapper">
              <Mail size={19} />

              <input
                id="login-email"
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(event) => {
                  // Updates the email state and clears previous messages.
                  setEmail(event.target.value);
                  setError('');
                  setSuccess('');
                }}
                autoComplete="email"
                disabled={submitting}
                required
              />
            </div>

            {/* Password label and navigation to the password recovery page. */}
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

            {/* Controlled password input with a visibility toggle. */}
            <div className="auth-input-wrapper">
              <LockKeyhole size={19} />

              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => {
                  // Updates the password state and clears previous messages.
                  setPassword(event.target.value);
                  setError('');
                  setSuccess('');
                }}
                autoComplete="current-password"
                disabled={submitting}
                required
              />

              {/* Toggles between visible and hidden password input types. */}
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

            {/* Displays authentication errors when login fails. */}
            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            {/* Submits the login form and displays a loading label while processing. */}
            <button
              type="submit"
              className="auth-submit"
              disabled={submitting}
            >
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          {/* Separates email/password login from Google authentication. */}
          <div className="auth-divider">
            <span>OR</span>
          </div>

          {/* Google sign-in option using the Google OAuth login component. */}
          <div className="google-signup-wrapper">
            <GoogleLogin
              // Processes the credential returned after successful Google sign-in.
              onSuccess={handleGoogleLogin}
              // Displays an error if Google authentication fails.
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

          {/* Provides navigation to the reader registration page. */}
          <p className="auth-switch">
            Don't have an account?{' '}
            <Link to="/register">
              Create an account
            </Link>
          </p>

          {/* Displays a homepage shortcut when a user is already authenticated. */}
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
