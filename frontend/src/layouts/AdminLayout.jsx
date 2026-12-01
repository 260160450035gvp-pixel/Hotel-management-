import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { FaBars, FaBed, FaCalendarCheck, FaChartLine, FaBellConcierge, FaEnvelope, FaRightFromBracket, FaUsers, FaGlobe } from 'react-icons/fa6';
import { useAuth } from '../context/AuthContext.jsx';

const MENU = [
  ['dashboard', 'Dashboard', FaChartLine],
  ['users', 'Users', FaUsers],
  ['rooms', 'Rooms', FaBed],
  ['bookings', 'Bookings', FaCalendarCheck],
  ['facilities', 'Facilities', FaBellConcierge],
  ['contacts', 'Messages', FaEnvelope],
];

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate('/admin/login');
    logout();
  };

  return (
    <div className="admin-shell">
      <aside className={`admin-side ${open ? 'open' : ''}`}>
        <div className="brand mb-3">Aurelia Admin</div>
        {MENU.map(([path, label, Icon]) => (
          <NavLink key={path} to={`/admin/${path}`} onClick={() => setOpen(false)}><Icon /> {label}</NavLink>
        ))}
        <Link to="/"><FaGlobe /> View website</Link>
        <button onClick={handleLogout}><FaRightFromBracket /> Logout</button>
      </aside>
      <section className="admin-main">
        <header className="admin-top">
          <button className="admin-toggle" aria-label="Menu" onClick={() => setOpen(!open)}><FaBars /></button>
          <span className="ms-auto">Signed in as <strong>{user.name}</strong></span>
        </header>
        <div className="p-3 p-md-4"><Outlet /></div>
      </section>
    </div>
  );
}
