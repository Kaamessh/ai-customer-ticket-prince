import { useState } from 'react';
import { API_BASE } from '../config.js';

export default function RegistrationForm({ onSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [accept, setAccept] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const emailOk = /[^@\s]+@[^@\s]+\.[^@\s]+/.test(email);
    const phoneOk = /^[+]?\d[\d\s-]{7,}$/.test(phone.trim());
    if (!name || !email || !phone || !password || !confirm) {
      setError('Please fill out all fields.');
      return;
    }
    if (!emailOk) {
      setError('Please enter a valid email.');
      return;
    }
    if (!phoneOk) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (!accept) {
      setError('You must accept the terms & conditions.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone }),
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(t || `Registration failed (${res.status})`);
      }
      // Success: redirect to login section
      if (onSuccess) {
        onSuccess();
      } else {
        alert('Registered successfully. Please sign in.');
      }
    } catch (err) {
      setError(err.message || 'Registration failed');
    }
  };

  return (
    <form className="form" onSubmit={onSubmit}>
      <button type="button" className="google-btn">
        <img src="/google.svg" alt="Google" />
        <span>Sign up with Google</span>
      </button>

      <div className="divider">
        <span>OR</span>
      </div>

      {error && <div className="error">{error}</div>}

      <label className="label">Name
        <input
          className="input"
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>

      <label className="label">Email
        <input
          className="input"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>

      <label className="label">Phone Number
        <input
          className="input"
          type="tel"
          inputMode="tel"
          placeholder="e.g. +1 555 123 4567"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </label>

      <label className="label">Password
        <div className="password-field">
          <input
            className="input"
            type={showPwd ? 'text' : 'password'}
            placeholder="•••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="button" className="toggle" onClick={() => setShowPwd((s) => !s)} aria-label="Toggle password visibility">
            {showPwd ? 'Hide' : 'Show'}
          </button>
        </div>
      </label>

      <label className="label">Retype Password
        <div className="password-field">
          <input
            className="input"
            type={showConfirm ? 'text' : 'password'}
            placeholder="•••••••"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          <button type="button" className="toggle" onClick={() => setShowConfirm((s) => !s)} aria-label="Toggle confirm visibility">
            {showConfirm ? 'Hide' : 'Show'}
          </button>
        </div>
      </label>

      <label className="checkbox">
        <input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} />
        <span>I accepted all <a href="#">terms & conditions</a>.</span>
      </label>

      <button type="submit" className="submit" disabled={!accept}>Sign in</button>

      <p className="footnote">Already have an account? <a href="#">Sign in</a></p>
    </form>
  );
}
