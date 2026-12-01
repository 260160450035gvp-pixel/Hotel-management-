import { Link } from 'react-router-dom';
import { FaAward, FaBellConcierge, FaMapLocationDot, FaShieldHalved, FaStar } from 'react-icons/fa6';
import SearchBar from '../../components/SearchBar.jsx';
import { RoomCard, FacilityCard } from '../../components/Cards.jsx';
import { Loader, ErrorState, EmptyState, SectionTitle } from '../../components/Ui.jsx';
import useFetch from '../../hooks/useFetch.js';

export const REASONS = [
  [FaMapLocationDot, 'Central location', 'Minutes from the old city, markets and the railway station.'],
  [FaBellConcierge, 'Round-the-clock service', 'Our reception and room service never close.'],
  [FaShieldHalved, 'Safe and secure', 'CCTV, key-card access and trained security staff.'],
  [FaAward, 'Honest pricing', 'Taxes and charges are shown before you confirm.'],
];

export const Reasons = () => (
  <div className="row g-4">
    {REASONS.map(([Icon, title, text]) => (
      <div key={title} className="col-sm-6 col-lg-3">
        <div className="feature h-100"><Icon /><h6>{title}</h6><p>{text}</p></div>
      </div>
    ))}
  </div>
);

const REVIEWS = [
  ['Ananya R.', 'The suite was spotless and the staff remembered our anniversary.'],
  ['Mohit K.', 'Booking online was quick and the price matched the bill exactly.'],
  ['Sara D.', 'Lovely pool and excellent breakfast. We would stay again.'],
];

const OFFERS = [
  ['Long Stay', 'Stay 3 nights or more and ask the front desk for complimentary breakfast.'],
  ['Family Weekend', 'Family Residence guests can request a late check-out, subject to availability.'],
  ['Celebrations', 'Tell us your occasion in the special requests box for a room decoration.'],
];

export default function Home() {
  const rooms = useFetch('/rooms', { status: 'Available', sort: 'priceDesc', limit: 3 });
  const facilities = useFetch('/facilities');

  return (
    <>
      <header className="hero">
        <div className="container">
          <span className="eyebrow">Jaipur · Rajasthan</span>
          <h1>The Aurelia Grand</h1>
          <p>Heritage charm and modern luxury. Wake up to the pink city and unwind in rooms designed for rest.</p>
          <Link to="/rooms" className="btn btn-gold btn-lg me-2">Explore Rooms</Link>
          <Link to="/about" className="btn btn-outline-light btn-lg">Our Story</Link>
        </div>
      </header>

      <div className="container search-overlap"><SearchBar /></div>

      <section className="section container">
        <SectionTitle eyebrow="Stay with us" title="Featured Rooms" />
        {rooms.loading && <Loader />}
        {rooms.error && <ErrorState message={rooms.error} onRetry={rooms.reload} />}
        {rooms.data?.data.length === 0 && <EmptyState title="No rooms yet">Run the seed script to add sample rooms.</EmptyState>}
        <div className="row g-4">
          {rooms.data?.data.map((r) => <div key={r._id} className="col-md-6 col-lg-4"><RoomCard room={r} /></div>)}
        </div>
      </section>

      <section className="section bg-soft">
        <div className="container">
          <SectionTitle eyebrow="Amenities" title="Hotel Facilities" />
          {facilities.loading && <Loader />}
          {facilities.error && <ErrorState message={facilities.error} onRetry={facilities.reload} />}
          <div className="row g-4">
            {facilities.data?.data.slice(0, 4).map((f) => <div key={f._id} className="col-sm-6 col-lg-3"><FacilityCard facility={f} /></div>)}
          </div>
          <div className="text-center mt-4"><Link to="/facilities" className="btn btn-outline-navy">All facilities</Link></div>
        </div>
      </section>

      <section className="section container">
        <SectionTitle eyebrow="The difference" title="Why Choose Our Hotel" />
        <Reasons />
      </section>

      <section className="section bg-navy">
        <div className="container">
          <SectionTitle eyebrow="For our guests" title="Special Offers" />
          <div className="row g-4">
            {OFFERS.map(([title, text]) => (
              <div key={title} className="col-md-4">
                <div className="offer h-100"><h5>{title}</h5><p>{text}</p><Link to="/rooms" className="btn btn-outline-gold btn-sm">See rooms</Link></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section container">
        <SectionTitle eyebrow="Sample reviews" title="What Guests Say" />
        <div className="row g-4">
          {REVIEWS.map(([name, text]) => (
            <div key={name} className="col-md-4">
              <blockquote className="review h-100">
                <div className="stars">{[1, 2, 3, 4, 5].map((n) => <FaStar key={n} />)}</div>
                <p>“{text}”</p>
                <footer>{name}</footer>
              </blockquote>
            </div>
          ))}
        </div>
      </section>

      <section className="cta text-center">
        <div className="container">
          <h2>Your room is waiting</h2>
          <p>Check live availability and send your booking request in minutes.</p>
          <Link to="/rooms" className="btn btn-gold btn-lg">Book Your Stay</Link>
        </div>
      </section>
    </>
  );
}
