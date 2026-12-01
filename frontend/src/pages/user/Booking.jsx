// Booking form. All prices come from the server (/bookings/quote and /bookings).
import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch.js';
import api, { errorMessage, imageUrl } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNotify } from '../../context/NotificationContext.jsx';
import { Loader, ErrorState, Field } from '../../components/Ui.jsx';
import { dateInput, money, isEmail, isPhone } from '../../services/format.js';

export default function Booking() {
  const { roomId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const notify = useNotify();
  const { user } = useAuth();
  const rooms = useFetch('/rooms', { limit: 100 }); // lets the guest switch rooms
  const room = useFetch(`/rooms/${roomId}`);

  const [form, setForm] = useState({
    checkIn: params.get('checkIn') || dateInput(1),
    checkOut: params.get('checkOut') || dateInput(2),
    guests: Number(params.get('guests')) || 1,
    guestName: user.name,
    guestEmail: user.email,
    guestPhone: user.phone,
    specialRequests: '',
  });
  const [errors, setErrors] = useState({});
  const [quote, setQuote] = useState({ data: null, error: '', loading: false });
  const [saving, setSaving] = useState(false);
  const bind = (name) => ({ value: form[name], error: errors[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  // Recalculate the price whenever the room, dates or guest count change.
  useEffect(() => {
    let ignore = false;
    setQuote({ data: null, error: '', loading: true });
    api
      .post('/bookings/quote', { roomId, checkIn: form.checkIn, checkOut: form.checkOut, guests: Number(form.guests) })
      .then((res) => !ignore && setQuote({ data: res.data.data, error: '', loading: false }))
      .catch((err) => !ignore && setQuote({ data: null, error: errorMessage(err), loading: false }));
    return () => { ignore = true; };
  }, [roomId, form.checkIn, form.checkOut, form.guests]);

  const submit = async (event) => {
    event.preventDefault();
    const e = {};
    if (form.guestName.trim().length < 2) e.guestName = 'Enter the guest name';
    if (!isEmail(form.guestEmail)) e.guestEmail = 'Enter a valid email';
    if (!isPhone(form.guestPhone)) e.guestPhone = 'Enter 10 to 14 digits';
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      const { data } = await api.post('/bookings', { ...form, roomId, guests: Number(form.guests) });
      notify.success(`Booking ${data.data.bookingId} submitted. Awaiting confirmation.`);
      navigate('/my-bookings');
    } catch (err) {
      notify.error(errorMessage(err));
      setSaving(false);
    }
  };

  if (room.loading || rooms.loading) return <Loader />;
  if (room.error) return <ErrorState message={room.error} onRetry={room.reload} />;
  const selected = room.data.data;

  return (
    <>
      <h2 className="mb-3">Complete your booking</h2>
      <form className="row g-4" onSubmit={submit} noValidate>
        <div className="col-lg-7">
          <div className="panel mb-3">
            <h5>Stay details</h5>
            <Field label="Room" as="select" value={roomId} onChange={(e) => navigate(`/booking/${e.target.value}?${new URLSearchParams({ checkIn: form.checkIn, checkOut: form.checkOut, guests: form.guests })}`, { replace: true })}>
              {rooms.data?.data.filter((r) => r.status === 'Available' || r._id === roomId).map((r) => (
                <option key={r._id} value={r._id}>{r.roomNumber} - {r.name} ({money(r.price)})</option>
              ))}
            </Field>
            <div className="row">
              <Field className="col-md-4 mb-3" label="Check-in" type="date" required min={dateInput()} {...bind('checkIn')} />
              <Field className="col-md-4 mb-3" label="Check-out" type="date" required min={dateInput(1, form.checkIn || undefined)} {...bind('checkOut')} />
              <Field className="col-md-4 mb-3" label={`Guests (max ${selected.capacity})`} type="number" min="1" max={selected.capacity} {...bind('guests')} />
            </div>
          </div>
          <div className="panel">
            <h5>Guest information</h5>
            <Field label="Full name" {...bind('guestName')} />
            <div className="row">
              <Field className="col-md-6 mb-3" label="Email" type="email" {...bind('guestEmail')} />
              <Field className="col-md-6 mb-3" label="Phone" type="tel" {...bind('guestPhone')} />
            </div>
            <Field label="Special requests (optional)" as="textarea" rows={3} maxLength={500} {...bind('specialRequests')} />
          </div>
        </div>
        <div className="col-lg-5">
          <div className="panel sticky-panel">
            <img src={imageUrl(selected.images[0])} alt={selected.name} className="img-fluid rounded-3 mb-3" />
            <h5>{selected.name}</h5>
            {quote.loading && <Loader text="Calculating price..." />}
            {quote.error && <div className="alert alert-warning">{quote.error}</div>}
            {quote.data && (
              <table className="table">
                <tbody>
                  <tr><td>{money(quote.data.pricePerNight)} × {quote.data.numberOfNights} night(s)</td><td className="text-end">{money(quote.data.subtotal)}</td></tr>
                  <tr><td>Tax (12%)</td><td className="text-end">{money(quote.data.taxAmount)}</td></tr>
                  <tr><td>Service charge (5%)</td><td className="text-end">{money(quote.data.serviceCharge)}</td></tr>
                  <tr className="fw-bold"><td>Total amount</td><td className="text-end">{money(quote.data.totalAmount)}</td></tr>
                </tbody>
              </table>
            )}
            <p className="small text-muted">No online payment is taken. Payment status stays <strong>Unpaid</strong> until you pay at the hotel.</p>
            <button className="btn btn-gold w-100" disabled={!quote.data || saving}>{saving ? 'Booking...' : 'Confirm Booking'}</button>
          </div>
        </div>
      </form>
    </>
  );
}
