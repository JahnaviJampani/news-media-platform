import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Newspaper,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import authService from '../../services/authService';

// Handle administrator login and navigation to the admin dashboard.
function AdminLogin() {
  const navigate = useNavigate();
  const { user, login } = useAuth();

  // Manage password visibility, form inputs, and submission state.
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Submit the login credentials and handle the authentication response.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const data = await authService.login({ email, password });

      // Reject login if the account does not have the admin role.
      if (data.user?.role !== 'admin') {
        await authService.logout();
        setError('Access denied. Administrator credentials are required.');
        return;
      }

      // Update the authentication context and open the admin dashboard.
      login(data.user, data.token);
      navigate('/admin/dashboard');
    } catch (err) {
      // Display the backend error or a default login error message.
      setError(
        err.response?.data?.message ||
          'Unable to sign in. Please check your credentials.'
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

        {/* Administrator login heading and description */}
        <div className="auth-heading">
          <h1>Administrator Login</h1>
          <p>
            Sign in to access the NEWS.MEDIA editorial dashboard
            and manage news content.
          </p>
        </div>

        {/* Identify the login page as administrator access */}
        <div className="admin-login-label">
          <ShieldCheck size={18} />
          <span>ADMINISTRATOR ACCESS</span>
        </div>

        {/* Administrator login form */}
        <form className="auth-form" onSubmit={handleSubmit}>

          {/* Email address input */}
          <label htmlFor="admin-email">Email Address</label>
          <div className="auth-input-wrapper">
            <Mail size={19} />
            <input
              id="admin-email"
              type="email"
              placeholder="Enter administrator email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError('');
              }}
              autoComplete="username"
              required
            />
          </div>

          {/* Password label and password recovery link */}
          <div className="auth-label-row">
            <label htmlFor="admin-password">Password</label>
            <Link to="/forgot-password?role=admin" className="auth-forgot-link">
              Forgot password?
            </Link>
          </div>

          {/* Password input with a visibility toggle */}
          <div className="auth-input-wrapper">
            <LockKeyhole size={19} />
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError('');
              }}
              autoComplete="current-password"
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

          {/* Display login errors when present */}
          {error && <p className="auth-error">{error}</p>}

          {/* Disable the submit button while the login request is pending */}
          <button
            type="submit"
            className="auth-submit"
            disabled={submitting}
          >
            {submitting ? 'Signing In...' : 'Sign In to Dashboard'}
          </button>
        </form>

        {/* Link to the administrator registration page */}
        <p className="auth-switch">
          Need an administrator account?{' '}
          <Link to="/admin/register">Register here</Link>
        </p>

        {/* Show the home link when a user is already authenticated */}
        {user && (
          <Link to="/" className="auth-back-home">
            Back to Home
          </Link>
        )}
      </div>
    </div>
  );
}

export default AdminLogin;