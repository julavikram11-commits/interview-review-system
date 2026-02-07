import React, { useState } from 'react';
import './Auth.css';

const API_URL = '/api';

export default function Login({ onAuth }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('auth_user', JSON.stringify(data.user));
      onAuth({ token: data.token, user: data.user });
    } catch (err) {
      setError(err.message || 'Login error');
    } finally {
      setLoading(false);
    }
  };

  if (!showForm) {
    return (
      <button 
        onClick={() => setShowForm(true)} 
        className="login-btn"
      >
        🔐 Login
      </button>
    );
  }

  return (
    <div className="auth-modal-backdrop">
      <div className="auth-modal-container">
        <h3 className="auth-modal-title">Welcome Back</h3>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <input 
              type="text"
              placeholder="Username" 
              value={username} 
              onChange={e => {
                setUsername(e.target.value);
                setError('');
              }}
              required
              className="auth-input"
              autoComplete="username"
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <input 
              type="password" 
              placeholder="Password" 
              value={password} 
              onChange={e => {
                setPassword(e.target.value);
                setError('');
              }}
              required
              className="auth-input"
              autoComplete="current-password"
              disabled={loading}
            />
          </div>
          {error && (
            <div style={{ 
              color: '#f5576c', 
              fontSize: '13px', 
              marginBottom: '12px',
              padding: '8px 12px',
              backgroundColor: '#fff5f5',
              borderRadius: '6px',
              border: '1px solid #f5576c',
              animation: 'slideInLeft 0.3s ease-in-out'
            }}>
              ⚠️ {error}
            </div>
          )}
          <div className="auth-button-group">
            <button 
              type="submit" 
              disabled={loading}
              className="auth-submit-btn"
            >
              {loading ? (
                <>
                  <span className="loading-spinner"></span>
                  Logging in...
                </>
              ) : (
                '✓ Login'
              )}
            </button>
            <button 
              type="button"
              onClick={() => {
                setShowForm(false);
                setError('');
              }}
              disabled={loading}
              className="auth-cancel-btn"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
