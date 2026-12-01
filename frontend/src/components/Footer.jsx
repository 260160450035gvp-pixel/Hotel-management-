import { Link } from 'react-router-dom';
import { FaEnvelope, FaLocationDot, FaPhone } from 'react-icons/fa6';

export const HOTEL = {
  address: '12 Heritage Road, Civil Lines, Jaipur, Rajasthan 302006',
  email: 'stay@aureliagrand.example',
  phone: '+91 00000 00000',
};

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-5">
            <h5>The Aurelia Grand</h5>
            <p>Timeless Rajasthani hospitality with modern comfort in the heart of Jaipur.</p>
          </div>
          <div className="col-6 col-md-3">
            <h6>Explore</h6>
            {[['/rooms', 'Rooms'], ['/facilities', 'Facilities'], ['/about', 'About us'], ['/contact', 'Contact'], ['/admin/login', 'Staff login']].map(
              ([to, label]) => <Link key={to} to={to} className="d-block">{label}</Link>
            )}
          </div>
          <div className="col-md-4">
            <h6>Reach us</h6>
            <p><FaLocationDot /> {HOTEL.address}</p>
            <p><FaPhone /> {HOTEL.phone}</p>
            <p><FaEnvelope /> {HOTEL.email}</p>
          </div>
        </div>
        <hr />
        <p className="text-center small mb-0">Student demo project. The hotel and its details are fictional.</p>
      </div>
    </footer>
  );
}
