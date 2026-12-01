import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNotify } from '../../context/NotificationContext.jsx';
import { errorMessage } from '../../services/api.js';
import { Field } from '../../components/Ui.jsx';
import { isEmail, isPhone, isStrongPassword } from '../../services/format.js';

export default function Register() {
  const { user, register } = useAuth();
  const notify = useNotify();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const bind = (name) => ({ name, value: form[name], error: errors[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  if (user) return <Navigate to={location.state?.from || '/'} replace />;

  const submit = async (event) => {
    event.preventDefault();
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Enter your full name';
    if (!isEmail(form.email)) e.email = 'Enter a valid email';
    if (!isPhone(form.phone)) e.phone = 'Enter 10 to 14 digits';
    if (!isStrongPassword(form.password)) e.password = 'At least 8 characters with a letter and a number';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      await register(form);
      notify.success('Account created. Welcome!');
    } catch (err) {
      notify.error(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <section className="auth-wrap">
      <form className="panel auth-card" onSubmit={submit} noValidate>
        <h3>Create account</h3>
        <Field label="Full name" autoComplete="name" {...bind('name')} />
        <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
        <Field label="Phone number" type="tel" autoComplete="tel" {...bind('phone')} />
        <Field label="Password" type="password" autoComplete="new-password" {...bind('password')} />
        <Field label="Confirm password" type="password" autoComplete="new-password" {...bind('confirmPassword')} />
        <button className="btn btn-gold w-100" disabled={saving}>{saving ? 'Creating...' : 'Register'}</button>
        <p className="text-center mt-3 mb-0">Already registered? <Link to="/login" state={location.state}>Login</Link></p>
      </form>
    </section>
  );
}
