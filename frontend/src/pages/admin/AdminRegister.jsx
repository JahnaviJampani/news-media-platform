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

// Handle administrator registration and display the registration result.
function AdminRegister() {
  const navigate = useNavigate();

  // Track visibility for the password and invitation code fields.
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showInviteCode, setShowInviteCode] = useState(false);

  // Store the registration form values.
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');

  // Track validation errors, registration success, and submission status.
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Validate the form before sending the registration request.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    // Require at least 8 characters in the password.
    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    // Check that both password fields match.
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    // Require an administrator invitation code.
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

      // Clear the password and invitation code fields after registration.
      setInviteCode('');
      setPassword('');
      setConfirmPassword('');
      setSuccess(true);
    } catch (err) {
      // Display the backend error or a default registration error message.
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

        {/* Platform branding and link to the home page */}
        <Link to="/" className="auth-brand">
          <Newspaper size={30} />
          <span>NEWS.MEDIA</span>
        </Link>

        {/* Administrator registration heading and description */}
        <div className="auth-heading">
          <h1>Admin Registration</h1>
          <p>
            Create an administrator account to manage and publish
            news on NEWS.MEDIA.
          </p>
        </div>

        {/* Identify the page as administrator registration */}
        <div className="admin-login-label">
          <ShieldCheck size={18} />
          <span>ADMINISTRATOR REGISTRATION</span>
        </div>

        {/* Show a success message after registration, or display the form */}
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

            {/* Full name input */}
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

            {/* Administrator email input */}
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

            {/* Password input with a visibility toggle */}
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

            {/* Confirm password input with a separate visibility toggle */}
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

            {/* Administrator invitation code input with a visibility toggle */}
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

            {/* Display registration errors when present */}
            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            {/* Disable submission while the registration request is pending */}
            <button
              type="submit"
              className="auth-submit"
              disabled={submitting}
            >
              {submitting ? 'Creating Account...' : 'Create Admin Account'}
            </button>
          </form>
        )}

        {/* Show the sign-in link while the registration form is visible */}
        {!success && (
          <p className="auth-switch">
            Already have an administrator account?{' '}
            <Link to="/login">Sign in</Link>
          </p>
        )}

        {/* Link to return to the home page */}
        <Link to="/" className="auth-back-home">
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default AdminRegister;