// "Search rooms" box on the home page. It sends the choices to the Rooms page.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Field } from './Ui.jsx';
import { dateInput } from '../services/format.js';

export default function SearchBar() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ checkIn: dateInput(1), checkOut: dateInput(2), guests: 2 });

  const change = (e) => {
    const { name, value } = e.target;
    setForm((f) => {
      const next = { ...f, [name]: value };
      if (name === 'checkIn' && value >= f.checkOut) next.checkOut = dateInput(1, value);
      return next;
    });
  };

  const submit = (e) => {
    e.preventDefault();
    navigate(`/rooms?${new URLSearchParams(form)}`);
  };

  return (
    <form className="search-bar row g-3 align-items-end" onSubmit={submit}>
      <Field className="col-md-3" label="Check-in" type="date" name="checkIn" required min={dateInput()} value={form.checkIn} onChange={change} />
      <Field className="col-md-3" label="Check-out" type="date" name="checkOut" required min={dateInput(1, form.checkIn || undefined)} value={form.checkOut} onChange={change} />
      <Field className="col-md-3" label="Guests" as="select" name="guests" value={form.guests} onChange={change}>
        {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
      </Field>
      <div className="col-md-3"><button className="btn btn-gold w-100">Search Rooms</button></div>
    </form>
  );
}
