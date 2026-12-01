// Room list with search, filters, sorting and pagination (all done by the API).
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch.js';
import { RoomCard } from '../../components/Cards.jsx';
import { Loader, ErrorState, EmptyState, Pagination, PageBanner, Field } from '../../components/Ui.jsx';
import { ROOM_TYPES, ROOM_STATUSES, dateInput } from '../../services/format.js';

export default function Rooms() {
  const [params, setParams] = useSearchParams(); // filters live in the URL
  const values = Object.fromEntries(params);
  const [search, setSearch] = useState(values.search || '');

  // Send dates to the API only when both are chosen and in order.
  const query = { ...values };
  const datesReady = values.checkIn && values.checkOut && values.checkOut > values.checkIn;
  if (!datesReady) {
    delete query.checkIn;
    delete query.checkOut;
  }
  const { data, loading, error, reload } = useFetch('/rooms', query);

  const update = (name, value) => {
    const next = { ...values, [name]: value };
    if (name !== 'page') delete next.page;
    Object.keys(next).forEach((k) => !next[k] && delete next[k]);
    setParams(next);
  };
  const bind = (name) => ({ value: values[name] || '', onChange: (e) => update(name, e.target.value) });

  const stayQuery = datesReady
    ? `?${new URLSearchParams({ checkIn: values.checkIn, checkOut: values.checkOut, guests: values.guests || 1 })}`
    : '';

  return (
    <>
      <PageBanner title="Rooms & Suites" subtitle="Find the room that suits your stay" />
      <section className="section container">
        <div className="panel mb-4">
          <form className="d-flex gap-2 mb-3" onSubmit={(e) => { e.preventDefault(); update('search', search.trim()); }}>
            <input className="form-control" placeholder="Search by name, description or room number" value={search} onChange={(e) => setSearch(e.target.value)} />
            <button className="btn btn-navy">Search</button>
          </form>
          <div className="row g-2">
            <Field className="col-6 col-lg-3" label="Check-in" type="date" min={dateInput()} {...bind('checkIn')} />
            <Field className="col-6 col-lg-3" label="Check-out" type="date" min={dateInput(1, values.checkIn)} {...bind('checkOut')} />
            <Field className="col-6 col-lg-3" label="Room type" as="select" {...bind('type')}>
              <option value="">All types</option>
              {ROOM_TYPES.map((t) => <option key={t}>{t}</option>)}
            </Field>
            <Field className="col-6 col-lg-3" label="Guests" as="select" {...bind('guests')}>
              <option value="">Any</option>
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+</option>)}
            </Field>
            <Field className="col-6 col-lg-3" label="Max price per night" type="number" min="0" step="500" {...bind('maxPrice')} />
            <Field className="col-6 col-lg-3" label="Availability" as="select" {...bind('status')}>
              <option value="">All</option>
              {ROOM_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </Field>
            <Field className="col-6 col-lg-3" label="Sort by" as="select" {...bind('sort')}>
              <option value="">Room number</option>
              <option value="priceAsc">Price: low to high</option>
              <option value="priceDesc">Price: high to low</option>
              <option value="newest">Newest</option>
            </Field>
            <div className="col-6 col-lg-3 d-flex align-items-end">
              <button className="btn btn-outline-navy w-100" onClick={() => { setSearch(''); setParams({}); }}>Clear filters</button>
            </div>
          </div>
        </div>

        {loading && <Loader text="Finding rooms..." />}
        {error && <ErrorState message={error} onRetry={reload} />}
        {!loading && data && (
          <>
            <p className="text-muted">{data.pagination.total} room(s) found{datesReady && ' and free for your dates'}</p>
            {data.data.length === 0 && <EmptyState title="No rooms match your search">Try changing the filters.</EmptyState>}
            <div className="row g-4">
              {data.data.map((r) => <div key={r._id} className="col-md-6 col-lg-4"><RoomCard room={r} query={stayQuery} /></div>)}
            </div>
            <Pagination info={data.pagination} onChange={(p) => update('page', String(p))} />
          </>
        )}
      </section>
    </>
  );
}
