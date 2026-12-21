import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, LockKeyhole, Newspaper, CheckCircle2 } from 'lucide-react';
import authService from '../../services/authService';

function ResetPassword() {
  const { token: paramToken } = useParams();
  const [searchParams] = useSearchParams();
  const token = paramToken || searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!token) {
      setError('Missing or invalid password reset link.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await authService.resetPassword(token, password);
      setSuccessMessage(
        data.message || 'Password reset successful. You can now sign in.'
      );
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Reset link is invalid or has expired. Please request a new one.'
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
          <h1>Set New Password</h1>
          <p>
            Choose a strong new password for your NEWS.MEDIA account.
          </p>
        </div>

        {successMessage ? (
          <div className="auth-reset-done">
            <div className="auth-success" role="status">
              <CheckCircle2 size={18} />
              <div>
                <p>{successMessage}</p>
                <span>You can now sign in with your updated credentials.</span>
              </div>
            </div>
            <Link to="/login" className="auth-submit auth-submit-link">
              Continue to Sign In
            </Link>
          </div>
        ) : (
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

            {error && <p className="auth-error">{error}</p>}

            <button type="submit" className="auth-submit" disabled={submitting}>
              {submitting ? 'Updating Password...' : 'Reset Password'}
            </button>
          </form>
        )}

        <p className="auth-switch">
          Need a new link? <Link to="/forgot-password">Request reset link</Link>
        </p>
      </div>
    </div>
  );
}

export default ResetPassword;

