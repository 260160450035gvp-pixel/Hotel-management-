import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { FaCircleCheck } from 'react-icons/fa6';
import useFetch from '../../hooks/useFetch.js';
import api, { errorMessage, imageUrl } from '../../services/api.js';
import { Loader, ErrorState, Field, StatusBadge } from '../../components/Ui.jsx';
import { dateInput, money } from '../../services/format.js';

export default function RoomDetails() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useFetch(`/rooms/${id}`);
  const [active, setActive] = useState(0);
  const [checkIn, setCheckIn] = useState(params.get('checkIn') || dateInput(1));
  const [checkOut, setCheckOut] = useState(params.get('checkOut') || dateInput(2));
  const [result, setResult] = useState(null);

  if (loading) return <Loader />;
  if (error) return <div className="container py-5"><ErrorState message={error} onRetry={reload} /></div>;
  const room = data.data;

  const check = async () => {
    try {
      const res = await api.get(`/rooms/${id}/availability`, { params: { checkIn, checkOut } });
      setResult(res.data.available
        ? { type: 'success', text: 'Available for these dates' }
        : { type: 'warning', text: 'Not available for these dates' });
    } catch (err) {
      setResult({ type: 'danger', text: errorMessage(err) });
    }
  };

  const book = (e) => {
    e.preventDefault();
    navigate(`/booking/${id}?${new URLSearchParams({ checkIn, checkOut, guests: params.get('guests') || 1 })}`);
  };

  return (
    <section className="container py-4">
      <Link to="/rooms">&larr; Back to rooms</Link>
      <div className="row g-4 mt-1">
        <div className="col-lg-8">
          <img className="gallery-main" src={imageUrl(room.images[active])} alt={room.name} />
          <div className="d-flex gap-2 mt-2 flex-wrap">
            {room.images.map((img, i) => (
              <button key={img} className={`thumb ${i === active ? 'selected' : ''}`} onClick={() => setActive(i)} aria-label={`Show image ${i + 1}`}>
                <img src={imageUrl(img)} alt="" />
              </button>
            ))}
          </div>
          <div className="mt-4">
            <span className="eyebrow">{room.roomType} · Room {room.roomNumber}</span>
            <h2>{room.name}</h2>
            <p>{room.description}</p>
            <div className="row g-2 mb-3">
              {[['Bed type', room.bedType], ['Capacity', `${room.capacity} guests`], ['Room size', `${room.roomSize} sq ft`]].map(([k, v]) => (
                <div key={k} className="col-sm-4"><div className="panel text-center"><small className="text-muted">{k}</small><h6 className="mb-0">{v}</h6></div></div>
              ))}
            </div>
            <h5>Facilities</h5>
            <div className="row">
              {room.facilities.map((f) => <div key={f} className="col-sm-6 col-md-4 mb-2"><FaCircleCheck className="text-gold" /> {f}</div>)}
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <form className="panel sticky-panel" onSubmit={book}>
            <h3 className="mb-0">{money(room.price)}</h3>
            <p className="text-muted">per night, before taxes</p>
            <p>Availability: <StatusBadge status={room.status} /></p>
            <Field label="Check-in" type="date" required min={dateInput()} value={checkIn} onChange={(e) => { setCheckIn(e.target.value); setResult(null); }} />
            <Field label="Check-out" type="date" required min={dateInput(1, checkIn || undefined)} value={checkOut} onChange={(e) => { setCheckOut(e.target.value); setResult(null); }} />
            {result && <div className={`alert alert-${result.type} py-2`}>{result.text}</div>}
            <button type="button" className="btn btn-outline-navy w-100 mb-2" onClick={check}>Check Availability</button>
            <button className="btn btn-gold w-100" disabled={room.status !== 'Available'}>Book Now</button>
          </form>
        </div>
      </div>
    </section>
  );
}
