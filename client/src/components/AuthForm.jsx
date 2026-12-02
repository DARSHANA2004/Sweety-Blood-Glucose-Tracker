import React, { useEffect, useState } from 'react';
import { readingService, saveSession } from '../services/readingService';

export default function AuthForm({ initialMode = 'login', onBack, onLoginSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [seedSampleData, setSeedSampleData] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setNotice('');
  }, [initialMode]);

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setNotice('');
  }

  function fillDemoCredentials() {
    setMode('login');
    setEmail('demo@sweety.app');
    setPassword('demo1234');
    setError('');
    setNotice('Demo credentials filled. Click Log in to view sample history.');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (mode === 'register') {
      if (!cleanName) {
        setError('Please enter your name.');
        return;
      }
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setError('Please enter a valid email address.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
    } else if (!cleanEmail || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await readingService.register({
          name: cleanName,
          email: cleanEmail,
          password,
          seedSampleData,
        });
        setPassword('');
        setMode('login');
        setNotice('Account created! Please log in with your email and password.');
      } else {
        const data = await readingService.login({ email: cleanEmail, password });
        saveSession(data.token, data.user);
        onLoginSuccess(data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="card auth-card">
        {onBack && (
          <div style={{ marginBottom: '0.75rem' }}>
            <button type="button" className="link-btn small" onClick={onBack}>
              ← Back to home
            </button>
          </div>
        )}

        <div className="auth-brand">
          <div className="brand-mark">
            <span className="brand-dot" aria-hidden="true" />
            Sweety
          </div>
          <h1>Your glucose, your health</h1>
          <p className="muted small">
            Log up to 4 readings a day and follow your daily and monthly trends.
          </p>
        </div>

        <div className="tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Log in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => switchMode('register')}
          >
            Sign up
          </button>
        </div>

        {notice && (
          <div className="alert alert-success" role="status">
            {notice}
          </div>
        )}
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="stack">
          {mode === 'register' && (
            <div className="field">
              <label htmlFor="auth-name">Full name</label>
              <input
                id="auth-name"
                type="text"
                placeholder="e.g. Priya Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>

          <div className="field">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              placeholder={mode === 'register' ? 'At least 6 characters' : 'Enter your password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            />
          </div>

          {mode === 'register' && (
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={seedSampleData}
                onChange={(e) => setSeedSampleData(e.target.checked)}
              />
              <span>Include sample readings for previous dates</span>
            </label>
          )}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? mode === 'register'
                ? 'Creating account...'
                : 'Logging in...'
              : mode === 'register'
              ? 'Create account'
              : 'Log in'}
          </button>
        </form>

        {mode === 'login' && (
          <div className="demo-hint-box">
            <span className="muted small">
              Demo account: <code>demo@sweety.app</code> / <code>demo1234</code>
            </span>
            <button type="button" className="link-btn small" onClick={fillDemoCredentials}>
              Use demo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
