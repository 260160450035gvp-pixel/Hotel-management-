import { useState } from 'react';
import useFetch from '../../hooks/useFetch.js';
import { FacilityCard } from '../../components/Cards.jsx';
import { Loader, ErrorState, EmptyState, PageBanner } from '../../components/Ui.jsx';

export default function Facilities() {
  const { data, loading, error, reload } = useFetch('/facilities');
  const [search, setSearch] = useState('');
  const list = (data?.data || []).filter((f) => `${f.name} ${f.description}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <PageBanner title="Facilities" subtitle="Everything you need during your stay" />
      <section className="section container">
        <input className="form-control mb-4" placeholder="Search facilities" value={search} onChange={(e) => setSearch(e.target.value)} />
        {loading && <Loader />}
        {error && <ErrorState message={error} onRetry={reload} />}
        {data && list.length === 0 && <EmptyState title="No facilities found" />}
        <div className="row g-4">
          {list.map((f) => <div key={f._id} className="col-sm-6 col-lg-4"><FacilityCard facility={f} /></div>)}
        </div>
      </section>
    </>
  );
}
