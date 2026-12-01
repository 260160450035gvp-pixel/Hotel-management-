import { useState } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch.js';
import api, { errorMessage, imageUrl } from '../../services/api.js';
import { useNotify } from '../../context/NotificationContext.jsx';
import { Loader, ErrorState, EmptyState, Pagination, StatusBadge, Modal, Field } from '../../components/Ui.jsx';
import BookingDetails from '../../components/BookingDetails.jsx';
import { BOOKING_STATUSES, dateInput, formatDate, money } from '../../services/format.js';

export default function MyBookings() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState(null);
  const { data, loading, error, reload } = useFetch('/bookings', { page, status, limit: 5 });
  const notify = useNotify();

  const canCancel = (b) => ['Pending', 'Confirmed'].includes(b.bookingStatus) && b.checkIn.slice(0, 10) >= dateInput();

  const cancel = async (b) => {
    if (!(await notify.confirm(`Cancel booking ${b.bookingId}?`))) return;
    try {
      await api.put(`/bookings/${b._id}`, { bookingStatus: 'Cancelled' });
      notify.success('Booking cancelled');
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
      <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
        <h2>My Bookings</h2>
        <Field className="mb-0" label="Status" as="select" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All</option>
          {BOOKING_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </Field>
      </div>
      {loading && <Loader />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && data?.data.length === 0 && (
        <EmptyState title="No bookings found"><Link to="/rooms" className="btn btn-gold mt-2">Browse rooms</Link></EmptyState>
      )}
      {!loading && data?.data.map((b) => (
        <div key={b._id} className="panel booking-row mb-3">
          <img src={imageUrl(b.roomId?.images?.[0])} alt="" />
          <div className="flex-grow-1">
            <h5 className="mb-1">{b.roomSnapshot.name}</h5>
            <div className="small text-muted">{b.bookingId} · Room {b.roomSnapshot.roomNumber}</div>
            <div>{formatDate(b.checkIn)} → {formatDate(b.checkOut)}</div>
            <div><strong>{money(b.totalAmount)}</strong> <StatusBadge status={b.bookingStatus} /> <StatusBadge status={b.paymentStatus} /></div>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-navy btn-sm" onClick={() => view(b._id)}>Details</button>
            {canCancel(b) && <button className="btn btn-outline-danger btn-sm" onClick={() => cancel(b)}>Cancel</button>}
          </div>
        </div>
      ))}
      <Pagination info={data?.pagination} onChange={setPage} />
      {selected && <Modal title="Booking details" onClose={() => setSelected(null)}><BookingDetails booking={selected} /></Modal>}
    </>
  );
}
