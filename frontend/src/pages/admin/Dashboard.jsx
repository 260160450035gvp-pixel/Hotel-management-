import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch.js';
import { Loader, ErrorState, StatusBadge } from '../../components/Ui.jsx';
import BarChart from '../../components/BarChart.jsx';
import { formatDate, money } from '../../services/format.js';

const compact = (v) => new Intl.NumberFormat('en-IN', { notation: 'compact' }).format(v);

export default function Dashboard() {
  const { data, loading, error, reload } = useFetch('/admin/dashboard');
  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const { stats: s, chart, recentBookings, recentUsers } = data.data;

  const cards = [
    ['Total Users', s.totalUsers], ['Total Rooms', s.totalRooms], ['Available Today', s.availableRooms], ['Total Bookings', s.totalBookings],
    ['Pending', s.pendingBookings], ['Confirmed', s.confirmedBookings], ['Cancelled', s.cancelledBookings], ['Total Revenue', money(s.totalRevenue)],
  ];

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
        <h2>Dashboard</h2>
        <div className="d-flex flex-wrap gap-2 align-items-center">
          <Link to="/admin/rooms?new=1" className="btn btn-gold btn-sm">Add Room</Link>
          <Link to="/admin/facilities?new=1" className="btn btn-navy btn-sm">Add Facility</Link>
          <Link to="/admin/bookings?status=Pending" className="btn btn-outline-navy btn-sm">Review Pending</Link>
          <Link to="/admin/contacts" className="btn btn-outline-navy btn-sm">Messages ({s.unreadMessages} unread)</Link>
          <button className="btn btn-outline-secondary btn-sm" onClick={reload}>Refresh</button>
        </div>
      </div>
      <div className="row g-3">
        {cards.map(([label, value]) => (
          <div key={label} className="col-6 col-xl-3"><div className="stat-card"><span>{label}</span><strong>{value}</strong></div></div>
        ))}
      </div>
      <p className="small text-muted mt-2">Revenue is the value of confirmed and completed bookings. Marked as paid so far: {money(s.collectedRevenue)}.</p>
      <div className="row g-3 mb-3">
        <div className="col-lg-6"><BarChart title="Bookings created (last 6 months)" data={chart} valueKey="bookings" /></div>
        <div className="col-lg-6"><BarChart title="Revenue by booking month (₹)" data={chart} valueKey="revenue" format={compact} /></div>
      </div>
      <div className="row g-3">
        <div className="col-xl-8">
          <div className="panel">
            <h6>Recent bookings</h6>
            <div className="table-responsive">
              <table className="table table-sm align-middle">
                <thead><tr><th>ID</th><th>Guest</th><th>Room</th><th>Check-in</th><th>Total</th><th>Status</th></tr></thead>
                <tbody>
                  {recentBookings.map((b) => (
                    <tr key={b._id}>
                      <td>{b.bookingId}</td><td>{b.guestName}</td><td>{b.roomSnapshot.name}</td>
                      <td>{formatDate(b.checkIn)}</td><td>{money(b.totalAmount)}</td><td><StatusBadge status={b.bookingStatus} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {recentBookings.length === 0 && <p>No bookings yet.</p>}
            <Link to="/admin/bookings">View all bookings</Link>
          </div>
        </div>
        <div className="col-xl-4">
          <div className="panel">
            <h6>Recently registered users</h6>
            {recentUsers.map((u) => (
              <div key={u._id} className="border-bottom py-2">
                <strong>{u.name}</strong>
                <div className="small text-muted">{u.email} · {formatDate(u.createdAt)}</div>
              </div>
            ))}
            {recentUsers.length === 0 && <p>No users yet.</p>}
            <Link to="/admin/users">View all users</Link>
          </div>
        </div>
      </div>
    </>
  );
}
