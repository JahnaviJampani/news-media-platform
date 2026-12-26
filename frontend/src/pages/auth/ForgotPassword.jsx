
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Newspaper, Mail, CheckCircle2, ArrowLeft } from 'lucide-react';
import authService from '../../services/authService';

function ForgotPassword() {
  // Retrieves query parameters from the current URL to identify the user role.
  const [searchParams] = useSearchParams();

  // Determines whether the password reset request is for an admin account.
  const isAdmin = searchParams.get('role') === 'admin';

  // Sets the appropriate login page for the selected user role.
  const backLoginPath = isAdmin ? '/admin/login' : '/login';

  // Stores the email address entered by the user.
  const [email, setEmail] = useState('');

  // Tracks whether the password reset request is being submitted.
  const [submitting, setSubmitting] = useState(false);

  // Stores error messages returned when the request fails.
  const [error, setError] = useState('');

  // Stores the success message displayed after submitting the request.
  const [successMessage, setSuccessMessage] = useState('');

  // Stores the development reset URL when provided by the backend.
  const [devResetUrl, setDevResetUrl] = useState('');

  // Handles submission of the forgot password form.
  const handleSubmit = async (event) => {
    // Prevents the browser's default form submission behavior.
    event.preventDefault();

    // Clears previous messages and reset links before a new request.
    setError('');
    setSuccessMessage('');
    setDevResetUrl('');

    // Disables the submit button while the request is processing.
    setSubmitting(true);

    try {
      // Sends the trimmed email address to the forgot password API.
      const data = await authService.forgotPassword(email.trim());

      // Displays the API response or a default message to avoid revealing
      // whether an account with the entered email address exists.
      setSuccessMessage(
        data.message ||
          'If an account with that email exists, a password reset link has been sent.'
      );

      // Stores the reset URL when the backend provides one in development mode.
      if (data.devResetUrl) {
        setDevResetUrl(data.devResetUrl);
      }
    } catch (err) {
      // Displays the backend error message or a fallback message.
      setError(
        err.response?.data?.message ||
          'Unable to process your request right now. Please try again.'
      );
    } finally {
      // Re-enables the submit button after the request completes.
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Displays the application branding and links back to the homepage. */}
        <Link to="/" className="auth-brand">
          <Newspaper size={30} />
          <span>NEWS.MEDIA</span>
        </Link>

        {/* Introduces the password recovery process to the user. */}
        <div className="auth-heading">
          <h1>Forgot Password</h1>
          <p>
            Enter your registered email address and we will send you a link to
            reset your password.
          </p>
        </div>

        {/* Form for submitting a password reset request. */}
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="forgot-email">Email Address</label>

          {/* Controlled email input with an email icon. */}
          <div className="auth-input-wrapper">
            <Mail size={19} />
            <input
              id="forgot-email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(event) => {
                // Updates the email state and clears previous errors while typing.
                setEmail(event.target.value);
                setError('');
              }}
              autoComplete="email"
              required
            />
          </div>

          {/* Displays an error message when the request fails. */}
          {error && <p className="auth-error">{error}</p>}

          {/* Displays confirmation after the password reset request is submitted. */}
          {successMessage && (
            <div className="auth-success" role="status">
              <CheckCircle2 size={18} />
              <div>
                <p>{successMessage}</p>
                <span>Check your inbox and spam folder for the reset link.</span>
              </div>
            </div>
          )}

          {/* Provides a direct reset link when the backend returns one in local development mode. */}
          {devResetUrl && (
            <div className="auth-dev-preview">
              <strong>Local Dev Mode (SMTP not configured):</strong>
              <a href={devResetUrl}>Open Password Reset Link</a>
            </div>
          )}

          {/* Submits the request and displays a loading label while processing. */}
          <button type="submit" className="auth-submit" disabled={submitting}>
            {submitting ? 'Sending Reset Link...' : 'Send Reset Link'}
          </button>
        </form>

        {/* Returns the user to the appropriate reader or admin login page. */}
        <Link to={backLoginPath} className="auth-back-home">
          <ArrowLeft size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          Back to {isAdmin ? 'Admin Sign In' : 'Sign In'}
        </Link>
      </div>
    </div>
  );
}

export default ForgotPassword;
