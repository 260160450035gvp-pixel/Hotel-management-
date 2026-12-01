import { Link } from 'react-router-dom';
import { FaUserGroup, FaBed, FaRulerCombined } from 'react-icons/fa6';
import { imageUrl } from '../services/api.js';
import { money } from '../services/format.js';
import { StatusBadge } from './Ui.jsx';

export function RoomCard({ room, query = '' }) {
  const available = room.status === 'Available';
  return (
    <article className="hotel-card h-100">
      <div className="card-img-wrap">
        <img src={imageUrl(room.images?.[0])} alt={room.name} />
        <span className="price-tag">{money(room.price)} <small>/ night</small></span>
      </div>
      <div className="p-3 d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between mb-1">
          <span className="eyebrow">{room.roomType}</span>
          <StatusBadge status={room.status} />
        </div>
        <h5>{room.name}</h5>
        <p className="text-muted small clamp">{room.description}</p>
        <div className="meta">
          <span><FaUserGroup /> {room.capacity} guests</span>
          <span><FaBed /> {room.bedType}</span>
          <span><FaRulerCombined /> {room.roomSize} sq ft</span>
        </div>
        <div className="my-2">
          {room.facilities.slice(0, 4).map((f) => <span key={f} className="chip">{f}</span>)}
        </div>
        <div className="d-flex gap-2 mt-auto">
          <Link className="btn btn-outline-navy btn-sm flex-fill" to={`/rooms/${room._id}${query}`}>View Details</Link>
          {available ? (
            <Link className="btn btn-gold btn-sm flex-fill" to={`/booking/${room._id}${query}`}>Book Now</Link>
          ) : (
            <button className="btn btn-secondary btn-sm flex-fill" disabled>Not bookable</button>
          )}
        </div>
      </div>
    </article>
  );
}

export function FacilityCard({ facility }) {
  return (
    <article className="hotel-card h-100">
      <div className="card-img-wrap"><img src={imageUrl(facility.image)} alt={facility.name} /></div>
      <div className="p-3">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <h5>{facility.name}</h5>
          <StatusBadge status={facility.status} />
        </div>
        <p className="text-muted small mb-0">{facility.description}</p>
      </div>
    </article>
  );
}
