import React, { useState } from 'react';
import './Auth.css';

const API_URL = '/api';

export default function Register({ onAuth }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('auth_user', JSON.stringify(data.user));
      onAuth({ token: data.token, user: data.user });
    } catch (err) {
      setError(err.message || 'Registration error');
    } finally {
      setLoading(false);
    }
  };

  if (!showForm) {
    return (
      <button 
        onClick={() => setShowForm(true)} 
        className="register-btn"
      >
        ✨ Register
      </button>
    );
  }

  return (
    <div className="auth-modal-backdrop">
      <div className="auth-modal-container">
        <h3 className="auth-modal-title">Create Account</h3>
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
              type="email"
              placeholder="Email Address" 
              value={email} 
              onChange={e => {
                setEmail(e.target.value);
                setError('');
              }}
              required
              className="auth-input"
              autoComplete="email"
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
              autoComplete="new-password"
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
              style={{
                background: loading ? 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' : 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
              }}
            >
              {loading ? (
                <>
                  <span className="loading-spinner"></span>
                  Creating...
                </>
              ) : (
                '✓ Register'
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
