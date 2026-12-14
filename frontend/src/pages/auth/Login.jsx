
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Newspaper, LockKeyhole, Mail } from 'lucide-react';

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    // Backend authentication will be connected later.
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-brand">
          <Newspaper size={30} />
          <span>NEWS.MEDIA</span>
        </Link>

        <div className="auth-heading">
          <h1>Welcome Back</h1>
          <p>Sign in to continue to NEWS.MEDIA.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email Address</label>
          <div className="auth-input-wrapper">
            <Mail size={19} />
            <input
              id="login-email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <label htmlFor="login-password">Password</label>
          <div className="auth-input-wrapper">
            <LockKeyhole size={19} />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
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

          <button type="submit" className="auth-submit">
            Sign In
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Create an account</Link>
        </p>

        <Link to="/" className="auth-back-home">
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default Login;
