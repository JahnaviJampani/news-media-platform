import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, LockKeyhole, Newspaper, CheckCircle2 } from 'lucide-react';
import authService from '../../services/authService';

function ResetPassword() {
  // Retrieve the reset token from either the URL path or query parameters.
  const { token: paramToken } = useParams();
  const [searchParams] = useSearchParams();
  const token = paramToken || searchParams.get('token') || '';

  // Manage password fields, visibility toggles, submission status, and feedback messages.
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Validate the reset form and submit the new password to the backend.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');

    // Ensure the password reset link contains a valid token.
    if (!token) {
      setError('Missing or invalid password reset link.');
      return;
    }

    // Check the minimum password length.
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    // Ensure both password fields contain the same value.
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      // Send the reset token and new password to the authentication service.
      const data = await authService.resetPassword(token, password);

      // Display the success message returned by the backend.
      setSuccessMessage(
        data.message || 'Password reset successful. You can now sign in.'
      );

      // Clear both password fields after a successful reset.
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      // Display the backend error or a fallback message for invalid or expired links.
      setError(
        err.response?.data?.message ||
          'Reset link is invalid or has expired. Please request a new one.'
      );
    } finally {
      // Restore the submit button regardless of the request outcome.
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Brand logo linking back to the home page. */}
        <Link to="/" className="auth-brand">
          <Newspaper size={30} />
          <span>NEWS.MEDIA</span>
        </Link>

        {/* Page heading and instructions for setting a new password. */}
        <div className="auth-heading">
          <h1>Set New Password</h1>
          <p>
            Choose a strong new password for your NEWS.MEDIA account.
          </p>
        </div>

        {/* Show the success confirmation after the password is reset. */}
        {successMessage ? (
          <div className="auth-reset-done">
            <div className="auth-success" role="status">
              <CheckCircle2 size={18} />
              <div>
                <p>{successMessage}</p>
                <span>You can now sign in with your updated credentials.</span>
              </div>
            </div>

            {/* Redirect users to the login page after a successful reset. */}
            <Link to="/login" className="auth-submit auth-submit-link">
              Continue to Sign In
            </Link>
          </div>
        ) : (
          // Display the password reset form when no success message is present.
          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="reset-password">New Password</label>
            <div className="auth-input-wrapper">
              <LockKeyhole size={19} />
              <input
                id="reset-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="At least 6 characters"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError('');
                }}
                autoComplete="new-password"
                required
              />

              {/* Toggle visibility of the new password field. */}
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <label htmlFor="reset-confirm-password">Confirm New Password</label>
            <div className="auth-input-wrapper">
              <LockKeyhole size={19} />
              <input
                id="reset-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  setError('');
                }}
                autoComplete="new-password"
                required
              />

              {/* Toggle visibility of the confirmation password field. */}
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={
                  showConfirmPassword ? 'Hide password' : 'Show password'
                }
              >
                {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {/* Display validation or API error messages when applicable. */}
            {error && <p className="auth-error">{error}</p>}

            {/* Disable submission while the password reset request is processing. */}
            <button type="submit" className="auth-submit" disabled={submitting}>
              {submitting ? 'Updating Password...' : 'Reset Password'}
            </button>
          </form>
        )}

        {/* Provide navigation to request another password reset link. */}
        <p className="auth-switch">
          Need a new link? <Link to="/forgot-password">Request reset link</Link>
        </p>
      </div>
    </div>
  );
}

export default ResetPassword;