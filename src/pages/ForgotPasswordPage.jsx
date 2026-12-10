import { useState } from 'react';
import { Link } from 'react-router-dom';
import { sendPasswordResetEmail } from 'firebase/auth';
import { getAuthInstance } from '../config/firebase';
import { AuthLayout } from '../components/AuthLayout';

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = (emailValue) => {
    if (!emailValue) {
      setEmailError('Email is required');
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
    setSuccess(false);

    if (!validateEmail(email)) {
      return;
    }

    setIsLoading(true);

    try {
      await sendPasswordResetEmail(getAuthInstance(), email);
      setSuccess(true);
    } catch (err) {
      if (err.code === 'auth/user-not-found') {
        // For security, show success message even if user doesn't exist
        setSuccess(true);
      } else if (err.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Too many requests. Please try again later.');
      } else {
        setError('An error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Reset Password" subtitle="Get back to your workspace">
      {success ? (
        <div className="auth-success" role="status">
          <h2>Check Your Email</h2>
          <p className="auth-description">If an account exists for <strong>{email}</strong>, you'll receive a password reset link. Check your spam folder if it doesn't arrive.</p>
          <Link to="/login" className="auth-submit">Back to Sign In</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="auth-form">
          <p className="auth-description">Enter your email address and we'll send you a link to reset your password.</p>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <div>
            <label htmlFor="reset-email">Email Address</label>
            <input id="reset-email" name="email" type="email" autoComplete="email" required
              value={email} onChange={handleEmailChange} onBlur={() => email && validateEmail(email)}
              className="auth-input" placeholder="you@example.com" disabled={isLoading}
              aria-invalid={!!emailError} aria-describedby={emailError ? 'reset-email-error' : undefined} />
            {emailError && <p id="reset-email-error" className="auth-field-error">{emailError}</p>}
          </div>
          <button type="submit" disabled={isLoading} className="auth-submit">{isLoading ? 'Sending...' : 'Send Reset Link'}</button>
          <Link to="/login" className="auth-link auth-return">← Back to Sign In</Link>
        </form>
      )}
    </AuthLayout>
  );
};
