import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import logoImg from '../assets/logo-256.png';

export default function AdminLogin({ onSuccess }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    document.documentElement.dir = 'ltr';
    document.documentElement.lang = 'en';
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    const expected = import.meta.env.VITE_ADMIN_PASSWORD;
    if (expected && password === expected) {
      sessionStorage.setItem('admin_auth', '1');
      onSuccess();
    } else {
      setError(true);
      setShake(true);
      setPassword('');
      setTimeout(() => setShake(false), 500);
    }
  }

  return (
    <div className="admin-login">
      <form
        onSubmit={handleSubmit}
        className="card admin-login-card"
        style={{ animation: shake ? 'shake 0.4s ease' : 'none' }}
      >
        <img src={logoImg} alt="" width="56" height="56" />
        <div className="icon-tile" style={{ width: 56, height: 56 }}>
          <Lock size={24} />
        </div>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.4rem' }}>Admin Access</h1>
          <p style={{ marginTop: 6, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Enter the admin password to continue
          </p>
        </div>
        <div style={{ width: '100%' }}>
          <label className="form-label" htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(false); }}
            placeholder="Password"
            autoFocus
            autoComplete="current-password"
            aria-invalid={error}
          />
          {error && <span className="field-error">Incorrect password</span>}
        </div>
        <button type="submit" className="btn-primary btn-block">Sign In</button>
        <a href="/" className="back-link">Back to website</a>
      </form>
    </div>
  );
}
