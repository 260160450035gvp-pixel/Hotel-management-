import { PageBanner, SectionTitle } from '../../components/Ui.jsx';
import { Reasons } from './Home.jsx';

const STATS = [['25+', 'Years of hospitality'], ['50,000+', 'Guests welcomed'], ['4.7/5', 'Average guest rating'], ['3', 'Regional tourism awards']];

export default function About() {
  return (
    <>
      <PageBanner title="About Us" subtitle="A family-run heritage hotel (fictional, for this demo)" />
      <section className="section container">
        <div className="row g-4 align-items-center">
          <div className="col-lg-6">
            <h2>Welcome to The Aurelia Grand</h2>
            <p>The Aurelia Grand combines the architecture of old Rajasthan with the comforts of a modern hotel: quiet rooms, thoughtful service and food worth staying in for.</p>
            <h5 className="mt-4">Our history</h5>
            <p>Opened in 1999 as a twelve-room guest house, the property was restored and expanded in 2012. Today it offers rooms, suites, dining, wellness and event spaces.</p>
          </div>
          <div className="col-lg-6"><img src="/images/about.svg" alt="Hotel exterior" className="img-fluid rounded-4 shadow" /></div>
        </div>
        <div className="row g-4 mt-2">
          <div className="col-md-6"><div className="panel h-100"><h5>Our mission</h5><p className="mb-0">To make every guest feel looked after, with honest pricing and warm, attentive service.</p></div></div>
          <div className="col-md-6"><div className="panel h-100"><h5>Our vision</h5><p className="mb-0">To be the most loved heritage stay in Jaipur, while caring for our city and its crafts.</p></div></div>
        </div>
        <div className="row g-3 mt-4">
          {['room-1', 'room-4', 'facility-pool'].map((name) => (
            <div key={name} className="col-md-4"><img src={`/images/${name}.svg`} alt="Inside the hotel" className="img-fluid rounded-3" /></div>
          ))}
        </div>
      </section>
      <section className="section bg-navy">
        <div className="container row g-4 text-center mx-auto">
          {STATS.map(([value, label]) => (
            <div key={label} className="col-6 col-md-3"><h2 className="text-gold">{value}</h2><p className="mb-0">{label}</p></div>
          ))}
        </div>
      </section>
      <section className="section container">
        <SectionTitle eyebrow="The difference" title="Why Choose Us" />
        <Reasons />
      </section>
    </>
  );
}
