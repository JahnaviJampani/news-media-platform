import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Newspaper,
  LockKeyhole,
  Mail,
  User,
  ShieldCheck,
  KeyRound,
} from 'lucide-react';
import authService from '../../services/authService';

function AdminRegister() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showInviteCode, setShowInviteCode] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!inviteCode.trim()) {
      setError('Please enter your admin invitation code.');
      return;
    }

    setSubmitting(true);

    try {
      await authService.adminRegister({
        name,
        email,
        password,
        inviteCode: inviteCode.trim(),
      });

      setInviteCode('');
      setPassword('');
      setConfirmPassword('');
      setSuccess(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to create administrator account. Please try again.'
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
          <h1>Admin Registration</h1>
          <p>
            Create an administrator account to manage and publish
            news on NEWS.MEDIA.
          </p>
        </div>

        <div className="admin-login-label">
          <ShieldCheck size={18} />
          <span>ADMINISTRATOR REGISTRATION</span>
        </div>

        {success ? (
          <div className="auth-success">
            <ShieldCheck size={36} />
            <h2>Registration Successful!</h2>
            <p>
              Your administrator account has been created successfully.
              Please sign in to continue.
            </p>

            <button
              type="button"
              className="auth-submit"
              onClick={() => navigate('/login')}
            >
              Go to Login
            </button>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="admin-name">Full Name</label>
            <div className="auth-input-wrapper">
              <User size={19} />
              <input
                id="admin-name"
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

            <label htmlFor="admin-register-email">Email Address</label>
            <div className="auth-input-wrapper">
              <Mail size={19} />
              <input
                id="admin-register-email"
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

            <label htmlFor="admin-register-password">Password</label>
            <div className="auth-input-wrapper">
              <LockKeyhole size={19} />
              <input
                id="admin-register-password"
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

            <label htmlFor="admin-confirm-password">Confirm Password</label>
            <div className="auth-input-wrapper">
              <LockKeyhole size={19} />
              <input
                id="admin-confirm-password"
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
                  showConfirmPassword ? 'Hide password' : 'Show password'
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            <label htmlFor="admin-invite-code">
              Admin Invitation Code
            </label>
            <div className="auth-input-wrapper">
              <KeyRound size={19} />
              <input
                id="admin-invite-code"
                type={showInviteCode ? 'text' : 'password'}
                placeholder="Enter your admin invitation code"
                value={inviteCode}
                onChange={(event) => {
                  setInviteCode(event.target.value);
                  setError('');
                }}
                autoComplete="off"
                spellCheck={false}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowInviteCode(!showInviteCode)}
                aria-label={
                  showInviteCode
                    ? 'Hide invitation code'
                    : 'Show invitation code'
                }
              >
                {showInviteCode ? (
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
              {submitting ? 'Creating Account...' : 'Create Admin Account'}
            </button>
          </form>
        )}

        {!success && (
          <p className="auth-switch">
            Already have an administrator account?{' '}
            <Link to="/login">Sign in</Link>
          </p>
        )}

        <Link to="/" className="auth-back-home">
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default AdminRegister;