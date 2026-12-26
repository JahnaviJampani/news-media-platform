
import { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Newspaper,
  LockKeyhole,
  Mail,
  User,
  BookOpen,
  CheckCircle,
} from 'lucide-react';
import authService from '../../services/authService';

function ReaderRegister() {
  // Provides navigation between registration and login pages.
  const navigate = useNavigate();

  // Controls visibility of the password and confirm password fields.
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Stores the reader's registration details.
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Manages form errors, registration success and submission state.
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Handles reader registration using email and password.
  const handleSubmit = async (event) => {
    // Prevents the browser's default form submission behavior.
    event.preventDefault();
    setError('');

    // Validates that the entered full name contains at least two characters.
    if (name.trim().length < 2) {
      setError('Full name must contain at least 2 characters.');
      return;
    }

    // Ensures the password meets the minimum length requirement.
    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    // Checks whether the password and confirmation password match.
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    // Enables the loading state while the registration request is processed.
    setSubmitting(true);

    try {
      // Sends the reader's details to the backend registration API.
      await authService.register({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      // Displays the registration success screen after account creation.
      setSuccess(true);
    } catch (err) {
      // Displays the backend error message or a default registration error.
      setError(
        err.response?.data?.message ||
          'Unable to create your account. Please try again.'
      );
    } finally {
      // Resets the submission state after the request completes.
      setSubmitting(false);
    }
  };

  // Handles reader registration through Google authentication.
  const handleGoogleRegister = async (response) => {
    setError('');

    // Checks whether Google returned a valid authentication credential.
    if (!response.credential) {
      setError('Google sign-up failed. Please try again.');
      return;
    }

    // Enables the loading state while Google authentication is processed.
    setSubmitting(true);

    try {
      // Sends the Google credential to the backend for verification and login.
      await authService.googleLogin(response.credential);

      // Reloads the application so AuthContext can restore the session
      // using the authentication cookie.
      window.location.replace('/');
    } catch (err) {
      // Displays the backend error message or a default Google sign-up error.
      setError(
        err.response?.data?.message ||
          'Google sign-up failed. Please try again.'
      );
    } finally {
      // Resets the submission state after Google authentication completes.
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        {/* Application branding with a link to the homepage. */}
        <Link to="/" className="auth-brand">
          <Newspaper size={30} />
          <span>NEWS.MEDIA</span>
        </Link>

        {/* Introduces the reader registration process. */}
        <div className="auth-heading">
          <h1>Reader Registration</h1>
          <p>
            Create a reader account to explore news and
            stay updated with NEWS.MEDIA.
          </p>
        </div>

        {/* Identifies this page as the reader registration section. */}
        <div className="admin-login-label">
          <BookOpen size={18} />
          <span>READER REGISTRATION</span>
        </div>

        {/* Displays the success screen after successful account creation.
            Otherwise, displays the registration form and Google sign-up option. */}
        {success ? (
          <div className="auth-success">
            <CheckCircle size={36} />
            <h2>Registration Successful!</h2>
            <p>
              Your reader account has been created successfully.
              Please sign in to continue.
            </p>

            {/* Redirects the newly registered reader to the login page
                with a success message. */}
            <button
              type="button"
              className="auth-submit"
              onClick={() =>
                navigate('/login', {
                  replace: true,
                  state: {
                    message: 'Registration successful! Please log in.',
                  },
                })
              }
            >
              Go to Login
            </button>
          </div>
        ) : (
          <>
            {/* Registration form for creating a reader account. */}
            <form className="auth-form" onSubmit={handleSubmit}>
              {/* Full name input with controlled state management. */}
              <label htmlFor="reader-name">Full Name</label>
              <div className="auth-input-wrapper">
                <User size={19} />
                <input
                  id="reader-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(event) => {
                    // Updates the name and clears previous validation errors.
                    setName(event.target.value);
                    setError('');
                  }}
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  required
                />
              </div>

              {/* Email input used for account identification and communication. */}
              <label htmlFor="reader-email">Email Address</label>
              <div className="auth-input-wrapper">
                <Mail size={19} />
                <input
                  id="reader-email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(event) => {
                    // Updates the email state and clears previous errors.
                    setEmail(event.target.value);
                    setError('');
                  }}
                  autoComplete="email"
                  required
                />
              </div>

              {/* Password input with visibility toggle and length restrictions. */}
              <label htmlFor="reader-password">Password</label>
              <div className="auth-input-wrapper">
                <LockKeyhole size={19} />
                <input
                  id="reader-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password"
                  value={password}
                  onChange={(event) => {
                    // Updates the password state and clears previous errors.
                    setPassword(event.target.value);
                    setError('');
                  }}
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  required
                />

                {/* Toggles password visibility without changing its value. */}
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              {/* Confirm password input to verify the entered password. */}
              <label htmlFor="reader-confirm-password">
                Confirm Password
              </label>
              <div className="auth-input-wrapper">
                <LockKeyhole size={19} />
                <input
                  id="reader-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(event) => {
                    // Updates the confirmation password and clears previous errors.
                    setConfirmPassword(event.target.value);
                    setError('');
                  }}
                  autoComplete="new-password"
                  required
                />

                {/* Toggles visibility of the confirmation password field. */}
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>

              {/* Displays validation or backend registration errors. */}
              {error && (
                <p className="auth-error" role="alert">
                  {error}
                </p>
              )}

              {/* Submits the registration form and displays its loading state. */}
              <button
                type="submit"
                className="auth-submit"
                disabled={submitting}
              >
                {submitting ? 'Creating Account...' : 'Create Reader Account'}
              </button>
            </form>

            {/* Separates email-based registration from Google sign-up. */}
            <div className="auth-divider">
              <span>OR</span>
            </div>

            {/* Google sign-up option with interaction disabled during submission. */}
            <div
              className="google-signup-wrapper"
              style={{
                display: 'flex',
                justifyContent: 'center',
                opacity: submitting ? 0.6 : 1,
                pointerEvents: submitting ? 'none' : 'auto',
              }}
            >
              <GoogleLogin
                // Processes the credential returned after successful Google sign-up.
                onSuccess={handleGoogleRegister}
                // Displays an error if Google authentication fails.
                onError={() =>
                  setError('Google sign-up failed. Please try again.')
                }
                text="signup_with"
                shape="rectangular"
                theme="outline"
                size="large"
              />
            </div>

            {/* Provides navigation to the existing reader login page. */}
            <p className="auth-switch">
              Already have a reader account?{' '}
              <Link to="/login">Sign in</Link>
            </p>
          </>
        )}

        {/* Provides a shortcut back to the application homepage. */}
        <Link to="/" className="auth-back-home">
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default ReaderRegister;
