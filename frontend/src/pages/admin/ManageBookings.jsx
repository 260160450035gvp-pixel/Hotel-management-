import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch.js';
import api, { errorMessage } from '../../services/api.js';
import { useNotify } from '../../context/NotificationContext.jsx';
import { Loader, ErrorState, EmptyState, Pagination, StatusBadge, Modal } from '../../components/Ui.jsx';
import BookingDetails from '../../components/BookingDetails.jsx';
import { BOOKING_STATUSES, formatDate, money } from '../../services/format.js';

// Must match the rules in backend/utils/booking.js
const NEXT = { Pending: ['Confirmed', 'Rejected', 'Cancelled'], Confirmed: ['Completed', 'Cancelled'] };
const LABEL = { Confirmed: 'Confirm', Rejected: 'Reject', Cancelled: 'Cancel', Completed: 'Complete' };

export default function ManageBookings() {
  const [params] = useSearchParams();
  const [status, setStatus] = useState(params.get('status') || '');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const { data, loading, error, reload } = useFetch('/bookings', { status, search, page });
  const notify = useNotify();

  const update = async (booking, change, question) => {
    if (!(await notify.confirm(question))) return;
    try {
      await api.put(`/bookings/${booking._id}`, change);
      notify.success('Booking updated');
      reload();
    } catch (err) {
      notify.error(errorMessage(err));
    }
  };

  const remove = async (b) => {
    if (!(await notify.confirm(`Delete the record of ${b.bookingId}? This cannot be undone.`))) return;
    try {
      await api.delete(`/bookings/${b._id}`);
      notify.success('Booking record deleted');
      reload();
    } catch (err) {
      notify.error(errorMessage(err));
    }
  };

  const view = async (id) => {
    try {
      const res = await api.get(`/bookings/${id}`);
      setSelected(res.data.data);
    } catch (err) {
      notify.error(errorMessage(err));
    }
  };

  return (
    <>
      <h2>Bookings</h2>
      <div className="row g-2 mb-3">
        <div className="col-md-8">
          <input className="form-control" placeholder="Search booking ID, guest, email or room" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <div className="col-md-4">
          <select className="form-select" aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All statuses</option>
            {BOOKING_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      {loading && <Loader />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && data?.data.length === 0 && <EmptyState title="No bookings found" />}
      {!loading && data?.data.length > 0 && (
        <div className="panel table-responsive">
          <table className="table align-middle">
            <thead><tr><th>Booking</th><th>Guest</th><th>Room</th><th>Dates</th><th>Total</th><th>Status</th><th>Payment</th><th>Actions</th></tr></thead>
            <tbody>
              {data.data.map((b) => (
                <tr key={b._id}>
                  <td className="small">{b.bookingId}</td>
                  <td>{b.guestName}<div className="small text-muted">{b.guestPhone}</div></td>
                  <td>{b.roomSnapshot.roomNumber} · {b.roomSnapshot.name}</td>
                  <td className="small">{formatDate(b.checkIn)}<br />{formatDate(b.checkOut)}</td>
                  <td>{money(b.totalAmount)}</td>
                  <td><StatusBadge status={b.bookingStatus} /></td>
                  <td><StatusBadge status={b.paymentStatus} /></td>
                  <td className="actions">
                    <button className="btn btn-sm btn-outline-navy" onClick={() => view(b._id)}>View</button>
                    {(NEXT[b.bookingStatus] || []).map((s) => (
                      <button key={s} className={`btn btn-sm btn-outline-${s === 'Confirmed' || s === 'Completed' ? 'success' : 'danger'}`}
                        onClick={() => update(b, { bookingStatus: s }, `${LABEL[s]} booking ${b.bookingId}?`)}>{LABEL[s]}</button>
                    ))}
                    {b.paymentStatus === 'Unpaid' && !['Cancelled', 'Rejected'].includes(b.bookingStatus) && (
                      <button className="btn btn-sm btn-outline-secondary" onClick={() => update(b, { paymentStatus: 'Paid' }, `Record payment received at the hotel for ${b.bookingId}?`)}>Mark Paid</button>
                    )}
                    {b.paymentStatus === 'Paid' && ['Cancelled', 'Rejected'].includes(b.bookingStatus) && (
                      <button className="btn btn-sm btn-outline-secondary" onClick={() => update(b, { paymentStatus: 'Refunded' }, `Record a refund for ${b.bookingId}?`)}>Mark Refunded</button>
                    )}
                    {!NEXT[b.bookingStatus] && <button className="btn btn-sm btn-outline-danger" onClick={() => remove(b)}>Delete</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination info={data?.pagination} onChange={setPage} />
      {selected && <Modal title="Booking details" onClose={() => setSelected(null)}><BookingDetails booking={selected} /></Modal>}
    </>
  );
}
