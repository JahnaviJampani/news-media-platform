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
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Full name must contain at least 2 characters.');
      return;
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);

    try {
      await authService.register({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      setSuccess(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to create your account. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleRegister = async (response) => {
    setError('');

    if (!response.credential) {
      setError('Google sign-up failed. Please try again.');
      return;
    }

    setSubmitting(true);

    try {
      await authService.googleLogin(response.credential);

      // Reload so AuthContext can restore the session from the cookie.
      window.location.replace('/');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Google sign-up failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-brand">
          <Newspaper size={30} />
          <span>NEWS.MEDIA</span>
        </Link>

        <div className="auth-heading">
          <h1>Reader Registration</h1>
          <p>
            Create a reader account to explore news and
            stay updated with NEWS.MEDIA.
          </p>
        </div>

        <div className="admin-login-label">
          <BookOpen size={18} />
          <span>READER REGISTRATION</span>
        </div>

        {success ? (
          <div className="auth-success">
            <CheckCircle size={36} />
            <h2>Registration Successful!</h2>
            <p>
              Your reader account has been created successfully.
              Please sign in to continue.
            </p>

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
            <form className="auth-form" onSubmit={handleSubmit}>
              <label htmlFor="reader-name">Full Name</label>
              <div className="auth-input-wrapper">
                <User size={19} />
                <input
                  id="reader-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setError('');
                  }}
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  required
                />
              </div>

              <label htmlFor="reader-email">Email Address</label>
              <div className="auth-input-wrapper">
                <Mail size={19} />
                <input
                  id="reader-email"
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

              <label htmlFor="reader-password">Password</label>
              <div className="auth-input-wrapper">
                <LockKeyhole size={19} />
                <input
                  id="reader-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError('');
                  }}
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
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
                    setConfirmPassword(event.target.value);
                    setError('');
                  }}
                  autoComplete="new-password"
                  required
                />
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
                {submitting ? 'Creating Account...' : 'Create Reader Account'}
              </button>
            </form>

            <div className="auth-divider">
              <span>OR</span>
            </div>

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
                onSuccess={handleGoogleRegister}
                onError={() =>
                  setError('Google sign-up failed. Please try again.')
                }
                text="signup_with"
                shape="rectangular"
                theme="outline"
                size="large"
              />
            </div>

            <p className="auth-switch">
              Already have a reader account?{' '}
              <Link to="/login">Sign in</Link>
            </p>
          </>
        )}

        <Link to="/" className="auth-back-home">
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default ReaderRegister;