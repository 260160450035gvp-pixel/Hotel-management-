// Wraps the logged-in user pages with a welcome strip and quick links.
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function UserLayout() {
  const { user } = useAuth();
  return (
    <>
      <div className="user-strip">
        <div className="container d-flex flex-wrap justify-content-between gap-2">
          <span>Welcome, <strong>{user.name}</strong></span>
          <span className="d-flex gap-3">
            <NavLink to="/my-bookings">My Bookings</NavLink>
            <NavLink to="/profile">My Profile</NavLink>
            <NavLink to="/rooms">Book a Room</NavLink>
          </span>
        </div>
      </div>
      <div className="container py-4"><Outlet /></div>
    </>
  );
}
