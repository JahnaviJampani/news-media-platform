import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Newspaper, Mail, CheckCircle2, ArrowLeft } from 'lucide-react';
import authService from '../../services/authService';

function ForgotPassword() {
  const [searchParams] = useSearchParams();
  const isAdmin = searchParams.get('role') === 'admin';
  const backLoginPath = isAdmin ? '/admin/login' : '/login';

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [devResetUrl, setDevResetUrl] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');
    setDevResetUrl('');
    setSubmitting(true);

    try {
      const data = await authService.forgotPassword(email.trim());
      setSuccessMessage(
        data.message ||
          'If an account with that email exists, a password reset link has been sent.'
      );
      if (data.devResetUrl) {
        setDevResetUrl(data.devResetUrl);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to process your request right now. Please try again.'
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
          <h1>Forgot Password</h1>
          <p>
            Enter your registered email address and we will send you a link to
            reset your password.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="forgot-email">Email Address</label>
          <div className="auth-input-wrapper">
            <Mail size={19} />
            <input
              id="forgot-email"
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

          {error && <p className="auth-error">{error}</p>}

          {successMessage && (
            <div className="auth-success" role="status">
              <CheckCircle2 size={18} />
              <div>
                <p>{successMessage}</p>
                <span>Check your inbox and spam folder for the reset link.</span>
              </div>
            </div>
          )}

          {devResetUrl && (
            <div className="auth-dev-preview">
              <strong>Local Dev Mode (SMTP not configured):</strong>
              <a href={devResetUrl}>Open Password Reset Link</a>
            </div>
          )}

          <button type="submit" className="auth-submit" disabled={submitting}>
            {submitting ? 'Sending Reset Link...' : 'Send Reset Link'}
          </button>
        </form>

        <Link to={backLoginPath} className="auth-back-home">
          <ArrowLeft size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          Back to {isAdmin ? 'Admin Sign In' : 'Sign In'}
        </Link>
      </div>
    </div>
  );
}

export default ForgotPassword;

