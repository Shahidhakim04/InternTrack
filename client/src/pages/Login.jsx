import { useState } from 'react';
import { Eye, EyeOff, MoveRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { getApiError } from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/dashboard');
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <Link className="auth-brand" to="/login">
          <span className="brand-mark">I</span>
          <span>InternTrack</span>
        </Link>
        <div className="auth-heading">
          <p className="eyebrow">WELCOME BACK</p>
          <h1>Your next opportunity starts here.</h1>
          <p>Sign in to pick up where your internship search left off.</p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Email address</span>
            <input
              type="email"
              name="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>
          <label className="form-field">
            <span>Password</span>
            <span className="password-input">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                minLength={8}
                required
              />
              <button
                className="password-toggle"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in…' : 'Sign in'} <MoveRight size={17} aria-hidden="true" />
          </button>
        </form>
        <p className="auth-switch">New to InternTrack? <Link to="/register">Create an account</Link></p>
        <p className="auth-disclaimer">Your account is securely verified by InternTrack.</p>
      </section>
      <aside className="auth-aside">
        <div className="auth-aside-orb" />
        <p className="eyebrow">YOUR CAREER, IN FOCUS</p>
        <h2>Small steps today. Big things tomorrow.</h2>
        <p>Keep every application, interview, and follow-up organized in one calm workspace.</p>
        <div className="auth-aside-note"><span className="note-dot" /> One place for every possibility</div>
      </aside>
    </main>
  );
}
