// Full details of one booking, used by both the user and admin pages.
import { formatDate, money } from '../services/format.js';
import { StatusBadge } from './Ui.jsx';

export default function BookingDetails({ booking: b }) {
  const rows = [
    ['Booking ID', b.bookingId],
    ['Room', `${b.roomSnapshot?.name} (No. ${b.roomSnapshot?.roomNumber}, ${b.roomSnapshot?.roomType})`],
    ['Guest', `${b.guestName}, ${b.guestEmail}, ${b.guestPhone}`],
    ['Account', b.userId?.email],
    ['Stay', `${formatDate(b.checkIn)} to ${formatDate(b.checkOut)} (${b.numberOfNights} night/s)`],
    ['Guests', b.guests],
    ['Rate per night', money(b.pricePerNight)],
    ['Room charges', money(b.subtotal)],
    ['Tax (12%)', money(b.taxAmount)],
    ['Service charge (5%)', money(b.serviceCharge)],
    ['Total', money(b.totalAmount)],
    ['Special requests', b.specialRequests || 'None'],
  ];
  return (
    <>
      <p><StatusBadge status={b.bookingStatus} /> <StatusBadge status={b.paymentStatus} /></p>
      <table className="table table-sm">
        <tbody>
          {rows.filter(([, v]) => v !== undefined).map(([k, v]) => (
            <tr key={k}><th>{k}</th><td>{v}</td></tr>
          ))}
        </tbody>
      </table>
      <h6>History</h6>
      <ul className="small mb-0">
        {b.history?.map((h, i) => (
          <li key={i}>{h.status} by {h.by} on {new Date(h.at).toLocaleString('en-IN')}</li>
        ))}
      </ul>
    </>
  );
}
