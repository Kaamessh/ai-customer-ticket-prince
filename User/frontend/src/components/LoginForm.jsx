import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE, TOKEN_KEY } from '../config.js';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // OAuth2PasswordRequestForm expects application/x-www-form-urlencoded
      const body = new URLSearchParams({ username: email, password }).toString();
      const res = await fetch(`${API_BASE}/users/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
      if (!res.ok) {
        const t = await res.text();
        try {
            const j = JSON.parse(t);
            if (j.detail) throw new Error(j.detail);
        } catch {}
        throw new Error('Login failed');
      }
      const json = await res.json();
      localStorage.setItem(TOKEN_KEY, json.access_token);
      navigate('/home');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="form" onSubmit={onSubmit}>
      {error && <div className="error">{error}</div>}
      <label className="label">Email
        <input
          className="input"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label className="label">Password
        <div className="password-field">
          <input
            className="input"
            type="password"
            placeholder="•••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
      </label>
      <button type="submit" className="submit" disabled={loading}>
        {loading ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
