import { useState } from 'react';
import { FaEnvelope, FaLocationDot, FaPhone } from 'react-icons/fa6';
import api, { errorMessage } from '../../services/api.js';
import { useNotify } from '../../context/NotificationContext.jsx';
import { Field, PageBanner } from '../../components/Ui.jsx';
import { HOTEL } from '../../components/Footer.jsx';
import { isEmail, isPhone } from '../../services/format.js';

const EMPTY = { name: '', email: '', phone: '', subject: '', message: '' };

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const notify = useNotify();
  const bind = (name) => ({ name, value: form[name], error: errors[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Enter your name';
    if (!isEmail(form.email)) e.email = 'Enter a valid email';
    if (!isPhone(form.phone)) e.phone = 'Enter 10 to 14 digits';
    if (form.subject.trim().length < 3) e.subject = 'Subject needs at least 3 characters';
    if (form.message.trim().length < 10) e.message = 'Message needs at least 10 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const { data } = await api.post('/contacts', form);
      notify.success(data.message);
      setForm(EMPTY);
    } catch (err) {
      notify.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageBanner title="Contact Us" subtitle="Questions about your stay? Write to us." />
      <section className="section container">
        <div className="row g-4">
          <div className="col-lg-7">
            <form className="panel" onSubmit={submit} noValidate>
              <div className="row">
                <Field className="col-md-6 mb-3" label="Name" {...bind('name')} />
                <Field className="col-md-6 mb-3" label="Email" type="email" {...bind('email')} />
                <Field className="col-md-6 mb-3" label="Phone number" type="tel" {...bind('phone')} />
                <Field className="col-md-6 mb-3" label="Subject" maxLength={120} {...bind('subject')} />
              </div>
              <Field label="Message" as="textarea" rows={5} maxLength={2000} {...bind('message')} />
              <button className="btn btn-gold" disabled={saving}>{saving ? 'Sending...' : 'Send Message'}</button>
            </form>
          </div>
          <div className="col-lg-5">
            <div className="panel mb-3">
              <p><FaLocationDot /> {HOTEL.address}</p>
              <p><FaEnvelope /> {HOTEL.email}</p>
              <p className="mb-0"><FaPhone /> {HOTEL.phone}</p>
            </div>
            <iframe title="Map of Civil Lines, Jaipur" className="map" loading="lazy" src="https://www.google.com/maps?q=Civil+Lines+Jaipur&output=embed" />
          </div>
        </div>
      </section>
    </>
  );
}
