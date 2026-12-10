import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../services/auth';
import { AuthLayout } from '../components/AuthLayout';

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const validateEmail = (emailValue) => {
    if (!emailValue) {
      setEmailError('');
      return false;
    }
    if (!EMAIL_REGEX.test(emailValue)) {
      setEmailError('Please enter a valid email address');
      return false;
    }
    setEmailError('');
    return true;
  };

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    if (value) validateEmail(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validate email before submission
    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    if (!password) {
      setError('Please enter your password');
      return;
    }

    setIsLoading(true);

    try {
      await loginUser(email, password);
      navigate('/dashboard');
    } catch (err) {
      // Provide more specific error messages
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        setError('The email or password you entered is incorrect.');
      } else if (err.code === 'auth/user-not-found') {
        setError('No account found with this email address.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Please try again later.');
      } else {
        setError(err.message || 'An error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Workside Signals" subtitle="Sign in to your workspace">
      <form onSubmit={handleSubmit} className="auth-form">
        {error && <div className="auth-error" role="alert">{error}</div>}
        <div>
          <label htmlFor="login-email">Email Address</label>
          <input id="login-email" name="email" type="email" autoComplete="username" required
            value={email} onChange={handleEmailChange} onBlur={() => validateEmail(email)}
            className="auth-input" placeholder="you@example.com" disabled={isLoading}
            aria-invalid={!!emailError} aria-describedby={emailError ? 'login-email-error' : undefined} />
          {emailError && <p id="login-email-error" className="auth-field-error">{emailError}</p>}
        </div>
        <div>
          <div className="auth-field-heading">
            <label htmlFor="login-password">Password</label>
            <Link to="/forgot-password" className="auth-link">Forgot Password?</Link>
          </div>
          <div className="auth-password">
            <input id="login-password" name="password" type={isPasswordVisible ? 'text' : 'password'}
              autoComplete="current-password" required value={password}
              onChange={e => setPassword(e.target.value)} className="auth-input"
              placeholder="••••••••" disabled={isLoading} />
            <button type="button" onClick={() => setIsPasswordVisible(visible => !visible)}
              aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
              aria-controls="login-password" aria-pressed={isPasswordVisible}
              title={isPasswordVisible ? 'Hide password' : 'Show password'}
              disabled={isLoading} className="auth-password-toggle">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {isPasswordVisible ? <path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.6 10.6 0 0 1 12 5c7 0 10 7 10 7a15.3 15.3 0 0 1-3.1 4.3M6.1 6.1A16.2 16.2 0 0 0 2 12s3 7 10 7a10.7 10.7 0 0 0 5.9-1.9" /> : <><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>}
              </svg>
            </button>
          </div>
        </div>
        <button type="submit" disabled={isLoading} className="auth-submit">
          {isLoading ? 'Signing In...' : 'Sign In'}
        </button>
      </form>
    </AuthLayout>
  );
};
