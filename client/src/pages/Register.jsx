import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiPackage, FiUser, FiLock, FiMail, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import api from '../api/axios';

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.username.trim()) e.username = 'Username is required';
    else if (form.username.length < 3) e.username = 'Min 3 characters';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email format';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Min 6 characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    setErrors({}); setLoading(true); setAlert(null);
    try {
      const res = await api.post('/auth/register', {
        username: form.username, email: form.email,
        password: form.password, role: 'owner',
      });
      if (res.data.success) {
        setAlert({ type: 'success', msg: 'Registered! Redirecting to login...' });
        setTimeout(() => navigate('/login'), 1200);
      }
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Registration failed.' });
    } finally { setLoading(false); }
  };

  const field = (id, label, icon, type, key, placeholder) => (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <div className="input-wrapper">
        {icon}
        <input id={id} type={type} className={`form-input ${errors[key] ? 'error' : ''}`}
          placeholder={placeholder} value={form[key]}
          onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
      </div>
      {errors[key] && <p className="error-msg"><FiAlertCircle size={12} />{errors[key]}</p>}
    </div>
  );

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon"><FiPackage /></div>
          <h1>Create Account</h1>
          <p>Register as Owner to manage inventory</p>
        </div>

        {alert && (
          <div className={`alert-box ${alert.type}`}>
            {alert.type === 'success' ? <FiCheckCircle /> : <FiAlertCircle />}
            {alert.msg}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {field('reg-username', 'Username', <FiUser className="input-icon" />, 'text', 'username', 'Choose a username')}
          {field('reg-email', 'Email Address', <FiMail className="input-icon" />, 'email', 'email', 'your@email.com')}
          {field('reg-password', 'Password', <FiLock className="input-icon" />, 'password', 'password', 'Min 6 characters')}
          {field('reg-confirm', 'Confirm Password', <FiLock className="input-icon" />, 'password', 'confirm', 'Repeat password')}
          <button id="register-btn" type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Owner Account'}
          </button>
        </form>

        <div className="auth-links">
          <p>Already registered? <Link to="/login">Sign In</Link></p>
        </div>
      </div>
    </div>
  );
}
