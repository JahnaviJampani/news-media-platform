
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

function AdminLogin() {
  const navigate = useNavigate();
  const { user, login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const data = await authService.login({ email, password });

      if (data.user?.role !== 'admin') {
  await authService.logout();
  setError('Access denied. Administrator credentials are required.');
  return;
}

      login(data.user, data.token);
      navigate('/admin/dashboard');
    } catch (err) {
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
        <Link to="/" className="auth-brand">
          <Newspaper size={30} />
          <span>NEWS.MEDIA</span>
        </Link>

        <div className="auth-heading">
          <h1>Administrator Login</h1>
          <p>
            Sign in to access the NEWS.MEDIA editorial dashboard
            and manage news content.
          </p>
        </div>

        <div className="admin-login-label">
          <ShieldCheck size={18} />
          <span>ADMINISTRATOR ACCESS</span>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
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

          <div className="auth-label-row">
            <label htmlFor="admin-password">Password</label>
            <Link to="/forgot-password?role=admin" className="auth-forgot-link">
              Forgot password?
            </Link>
          </div>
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

          {error && <p className="auth-error">{error}</p>}

          <button
            type="submit"
            className="auth-submit"
            disabled={submitting}
          >
            {submitting ? 'Signing In...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <p className="auth-switch">
          Need an administrator account?{' '}
          <Link to="/admin/register">Register here</Link>
        </p>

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
