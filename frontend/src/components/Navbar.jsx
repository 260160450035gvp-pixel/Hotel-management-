import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FaBars, FaHotel, FaXmark } from 'react-icons/fa6';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotify } from '../context/NotificationContext.jsx';

const LINKS = [['/', 'Home'], ['/rooms', 'Rooms'], ['/facilities', 'Facilities'], ['/about', 'About'], ['/contact', 'Contact']];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const close = () => setOpen(false);

  const handleLogout = () => {
    close();
    navigate('/');
    logout();
    notify.success('You have been logged out');
  };

  const item = ([to, label]) => (
    <NavLink key={to} to={to} end={to === '/'} className="nav-item-link" onClick={close}>{label}</NavLink>
  );

  return (
    <nav className="site-nav">
      <div className="container nav-inner">
        <Link to="/" className="brand" onClick={close}><FaHotel /> The Aurelia Grand</Link>
        <button className="nav-toggle" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <FaXmark /> : <FaBars />}
        </button>
        <div className={`nav-menu ${open ? 'open' : ''}`}>
          {LINKS.map(item)}
          {user && !isAdmin && [['/my-bookings', 'My Bookings'], ['/profile', 'Profile']].map(item)}
          {isAdmin && item(['/admin/dashboard', 'Admin Panel'])}
          {user ? (
            <button className="btn btn-outline-gold btn-sm" onClick={handleLogout}>Logout</button>
          ) : (
            <>
              {item(['/login', 'Login'])}
              <Link to="/register" className="btn btn-gold btn-sm" onClick={close}>Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
