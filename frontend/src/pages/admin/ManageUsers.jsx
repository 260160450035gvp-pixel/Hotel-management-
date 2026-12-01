import { useState } from 'react';
import useFetch from '../../hooks/useFetch.js';
import api, { errorMessage } from '../../services/api.js';
import { useNotify } from '../../context/NotificationContext.jsx';
import { Loader, ErrorState, EmptyState, Pagination, StatusBadge, Modal, Field } from '../../components/Ui.jsx';
import { formatDate, money } from '../../services/format.js';

export default function ManageUsers() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const { data, loading, error, reload } = useFetch('/users', { search, page });
  const notify = useNotify();

  // Runs an API call, then shows a message and refreshes the table.
  const run = async (request, message) => {
    try {
      await request();
      notify.success(message);
      reload();
      return true;
    } catch (err) {
      notify.error(errorMessage(err));
      return false;
    }
  };

  const view = async (id) => {
    try {
      const res = await api.get(`/users/${id}`);
      setViewing(res.data);
    } catch (err) {
      notify.error(errorMessage(err));
    }
  };

  const toggle = async (u) => {
    const action = u.isActive ? 'Deactivate' : 'Activate';
    if (!(await notify.confirm(`${action} the account of ${u.name}?`))) return;
    run(() => api.put(`/users/${u._id}`, { isActive: !u.isActive }), `Account ${action.toLowerCase()}d`);
  };

  const remove = async (u) => {
    if (!(await notify.confirm(`Permanently delete ${u.name}?`))) return;
    run(() => api.delete(`/users/${u._id}`), 'User deleted');
  };

  const save = async (e) => {
    e.preventDefault();
    const { name, email, phone } = editing;
    if (await run(() => api.put(`/users/${editing._id}`, { name, email, phone }), 'User updated')) setEditing(null);
  };
  const bind = (name) => ({ value: editing[name], required: true, onChange: (e) => setEditing({ ...editing, [name]: e.target.value }) });

  return (
    <>
      <h2>Users</h2>
      <input className="form-control mb-3" placeholder="Search name, email or phone" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      {loading && <Loader />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && data?.data.length === 0 && <EmptyState title="No users found" />}
      {!loading && data?.data.length > 0 && (
        <div className="panel table-responsive">
          <table className="table align-middle">
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              {data.data.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td><td>{u.email}</td><td>{u.phone}</td><td>{u.role}</td>
                  <td><StatusBadge status={u.isActive ? 'Active' : 'Inactive'} /></td>
                  <td>{formatDate(u.createdAt)}</td>
                  <td className="actions">
                    <button className="btn btn-sm btn-outline-navy" onClick={() => view(u._id)}>View</button>
                    <button className="btn btn-sm btn-outline-secondary" onClick={() => setEditing(u)}>Edit</button>
                    {u.role !== 'admin' && (
                      <>
                        <button className="btn btn-sm btn-outline-warning" onClick={() => toggle(u)}>{u.isActive ? 'Deactivate' : 'Activate'}</button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => remove(u)}>Delete</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination info={data?.pagination} onChange={setPage} />

      {viewing && (
        <Modal title={viewing.data.name} onClose={() => setViewing(null)}>
          <p>{viewing.data.email}<br />{viewing.data.phone}<br />Joined {formatDate(viewing.data.createdAt)}</p>
          <h6>Booking history</h6>
          {viewing.bookings.length === 0 && <p>No bookings.</p>}
          <ul className="list-group">
            {viewing.bookings.map((b) => (
              <li key={b._id} className="list-group-item">
                {b.bookingId}: {b.roomSnapshot.name}, {formatDate(b.checkIn)} - {formatDate(b.checkOut)}, {money(b.totalAmount)} <StatusBadge status={b.bookingStatus} />
              </li>
            ))}
          </ul>
        </Modal>
      )}
      {editing && (
        <Modal title="Edit user" onClose={() => setEditing(null)}>
          <form onSubmit={save}>
            <Field label="Name" {...bind('name')} />
            <Field label="Email" type="email" {...bind('email')} />
            <Field label="Phone" type="tel" {...bind('phone')} />
            <button className="btn btn-gold">Save</button>
          </form>
        </Modal>
      )}
    </>
  );
}
