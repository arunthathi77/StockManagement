import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiPackage, FiUser, FiLock, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.username.trim()) e.username = 'Username is required';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 4) e.password = 'Password too short';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    setErrors({}); setLoading(true); setAlert(null);
    try {
      const res = await api.post('/auth/login', form);
      if (res.data.success) {
        login(res.data.token, res.data.user);
        setAlert({ type: 'success', msg: 'Login successful! Redirecting...' });
        setTimeout(() => navigate('/dashboard'), 800);
      }
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Login failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon"><FiPackage /></div>
          <h1>Owner Panel</h1>
          <p>Smart Inventory Management System</p>
        </div>

        {alert && (
          <div className={`alert-box ${alert.type}`}>
            {alert.type === 'success' ? <FiCheckCircle /> : <FiAlertCircle />}
            {alert.msg}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-username">Username</label>
            <div className="input-wrapper">
              <FiUser className="input-icon" />
              <input
                id="login-username"
                type="text"
                className={`form-input ${errors.username ? 'error' : ''}`}
                placeholder="Enter your username"
                value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                autoComplete="username"
              />
            </div>
            {errors.username && <p className="error-msg"><FiAlertCircle size={12} />{errors.username}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <div className="input-wrapper">
              <FiLock className="input-icon" />
              <input
                id="login-password"
                type="password"
                className={`form-input ${errors.password ? 'error' : ''}`}
                placeholder="Enter your password"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                autoComplete="current-password"
              />
            </div>
            {errors.password && <p className="error-msg"><FiAlertCircle size={12} />{errors.password}</p>}
          </div>

          <button id="login-btn" type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In to Owner Panel'}
          </button>
        </form>

        <div className="auth-links">
          <p><Link to="/login">Forgot Password?</Link></p>
          <p>Not registered? <Link to="/register">Create Account</Link></p>
        </div>
      </div>
    </div>
  );
}
