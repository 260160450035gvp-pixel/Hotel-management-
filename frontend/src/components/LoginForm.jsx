// Shared by the guest login and the admin login pages.
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotify } from '../context/NotificationContext.jsx';
import { errorMessage } from '../services/api.js';
import { isEmail } from '../services/format.js';
import { Field } from './Ui.jsx';

export default function LoginForm({ asAdmin = false }) {
  const { login } = useAuth();
  const notify = useNotify();
  const [form, setForm] = useState({ email: '', password: '', remember: false });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const e = {};
    if (!isEmail(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Enter your password';
    setErrors(e);
    setMessage('');
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      const user = await login(form.email, form.password, form.remember, asAdmin);
      notify.success(`Welcome, ${user.name}`);
    } catch (err) {
      setMessage(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      {message && <div className="alert alert-danger py-2">{message}</div>}
      <Field label="Email" type="email" autoComplete="username" value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <Field label="Password" type="password" autoComplete="current-password" value={form.password} error={errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <label className="form-check mb-3">
        <input type="checkbox" className="form-check-input" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} />
        <span className="form-check-label">Remember me on this device</span>
      </label>
      <button className="btn btn-gold w-100" disabled={saving}>{saving ? 'Signing in...' : 'Login'}</button>
    </form>
  );
}
