import { useState } from 'react';
import useFetch from '../../hooks/useFetch.js';
import api, { errorMessage } from '../../services/api.js';
import { useNotify } from '../../context/NotificationContext.jsx';
import { Loader, ErrorState, EmptyState, Pagination, StatusBadge, Modal } from '../../components/Ui.jsx';
import { formatDate } from '../../services/format.js';

export default function ManageContacts() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [reading, setReading] = useState(null);
  const { data, loading, error, reload } = useFetch('/contacts', { status, page });
  const notify = useNotify();

  const setRead = async (message, value) => {
    try {
      await api.put(`/contacts/${message._id}`, { status: value });
      reload();
    } catch (err) {
      notify.error(errorMessage(err));
    }
  };

  const read = (message) => {
    setReading(message);
    if (message.status === 'Unread') setRead(message, 'Read');
  };

  const remove = async (message) => {
    if (!(await notify.confirm(`Delete the message from ${message.name}?`))) return;
    try {
      await api.delete(`/contacts/${message._id}`);
      notify.success('Message deleted');
      reload();
    } catch (err) {
      notify.error(errorMessage(err));
    }
  };

  return (
    <>
      <h2>Contact messages</h2>
      <select className="form-select mb-3 w-auto" aria-label="Filter messages" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
        <option value="">All</option><option>Unread</option><option>Read</option>
      </select>
      {loading && <Loader />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && data?.data.length === 0 && <EmptyState title="No messages" />}
      {!loading && data?.data.map((m) => (
        <div key={m._id} className="panel mb-2 d-flex flex-wrap justify-content-between gap-2">
          <div>
            <StatusBadge status={m.status} /> <strong>{m.subject}</strong>
            <div className="small text-muted">{m.name} · {m.email} · {formatDate(m.createdAt)}</div>
          </div>
          <div className="actions">
            <button className="btn btn-sm btn-outline-navy" onClick={() => read(m)}>Read</button>
            <button className="btn btn-sm btn-outline-secondary" onClick={() => setRead(m, m.status === 'Read' ? 'Unread' : 'Read')}>
              Mark as {m.status === 'Read' ? 'unread' : 'read'}
            </button>
            <button className="btn btn-sm btn-outline-danger" onClick={() => remove(m)}>Delete</button>
          </div>
        </div>
      ))}
      <Pagination info={data?.pagination} onChange={setPage} />
      {reading && (
        <Modal title={reading.subject} onClose={() => setReading(null)}>
          <p className="text-muted">{reading.name} · {reading.email} · {reading.phone}</p>
          <p className="pre-wrap">{reading.message}</p>
        </Modal>
      )}
    </>
  );
}
