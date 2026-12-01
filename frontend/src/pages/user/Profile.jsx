import { useState } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch.js';
import api, { errorMessage } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNotify } from '../../context/NotificationContext.jsx';
import { Field, Loader, ErrorState, StatusBadge } from '../../components/Ui.jsx';
import { formatDate, money, isEmail, isPhone, isStrongPassword } from '../../services/format.js';

const EMPTY_PASSWORD = { currentPassword: '', newPassword: '', confirm: '' };

export default function Profile() {
  const { user, setUser } = useAuth();
  const notify = useNotify();
  const history = useFetch(`/users/${user._id}`);
  const [profile, setProfile] = useState({ name: user.name, email: user.email, phone: user.phone, currentPassword: '' });
  const [password, setPassword] = useState(EMPTY_PASSWORD);
  const emailChanged = profile.email.trim().toLowerCase() !== user.email;

  const bindProfile = (name) => ({ value: profile[name], onChange: (e) => setProfile({ ...profile, [name]: e.target.value }) });
  const bindPassword = (name) => ({ type: 'password', value: password[name], onChange: (e) => setPassword({ ...password, [name]: e.target.value }) });

  const saveProfile = async (e) => {
    e.preventDefault();
    if (profile.name.trim().length < 2 || !isEmail(profile.email) || !isPhone(profile.phone)) {
      return notify.error('Check your name, email and phone number');
    }
    try {
      const res = await api.put(`/users/${user._id}`, profile);
      setUser(res.data.data);
      setProfile({ ...profile, currentPassword: '' });
      notify.success('Profile updated');
    } catch (err) {
      notify.error(errorMessage(err));
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (!isStrongPassword(password.newPassword)) return notify.error('New password needs 8+ characters with a letter and a number');
    if (password.newPassword !== password.confirm) return notify.error('New passwords do not match');
    try {
      const res = await api.put('/auth/password', password);
      setPassword(EMPTY_PASSWORD);
      notify.success(res.data.message);
    } catch (err) {
      notify.error(errorMessage(err));
    }
  };

  return (
    <>
      <h2 className="mb-3">My Profile</h2>
      <p className="text-muted">Member since {formatDate(user.createdAt)}</p>
      <div className="row g-4">
        <div className="col-lg-6">
          <form className="panel h-100" onSubmit={saveProfile} noValidate>
            <h5>Personal details</h5>
            <Field label="Name" {...bindProfile('name')} />
            <Field label="Email" type="email" {...bindProfile('email')} />
            <Field label="Phone" type="tel" {...bindProfile('phone')} />
            {emailChanged && <Field label="Current password (required to change email)" type="password" {...bindProfile('currentPassword')} />}
            <button className="btn btn-gold">Save changes</button>
          </form>
        </div>
        <div className="col-lg-6">
          <form className="panel h-100" onSubmit={savePassword} noValidate>
            <h5>Change password</h5>
            <Field label="Current password" autoComplete="current-password" {...bindPassword('currentPassword')} />
            <Field label="New password" autoComplete="new-password" {...bindPassword('newPassword')} />
            <Field label="Confirm new password" autoComplete="new-password" {...bindPassword('confirm')} />
            <button className="btn btn-navy">Change password</button>
          </form>
        </div>
      </div>
      <div className="panel mt-4">
        <h5>Booking history</h5>
        {history.loading && <Loader />}
        {history.error && <ErrorState message={history.error} onRetry={history.reload} />}
        {history.data?.bookings.length === 0 && <p>No bookings yet.</p>}
        {history.data?.bookings.length > 0 && (
          <div className="table-responsive">
            <table className="table align-middle">
              <thead><tr><th>Booking ID</th><th>Room</th><th>Dates</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {history.data.bookings.map((b) => (
                  <tr key={b._id}>
                    <td>{b.bookingId}</td><td>{b.roomSnapshot.name}</td>
                    <td>{formatDate(b.checkIn)} - {formatDate(b.checkOut)}</td>
                    <td>{money(b.totalAmount)}</td><td><StatusBadge status={b.bookingStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Link to="/my-bookings">Manage bookings</Link>
      </div>
    </>
  );
}
