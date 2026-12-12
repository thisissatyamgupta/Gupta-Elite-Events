import { useState } from 'react';
import { site, eventTypes } from '../data/site.js';

const empty = { name: '', phone: '', email: '', eventType: '', eventDate: '', city: '', guests: '', message: '', website: '' };

export default function Contact() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | done | failed

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const er = {};
    if (!form.name.trim()) er.name = 'Enter your name.';
    if (!/^[+\d][\d\s-]{8,14}$/.test(form.phone.trim())) er.phone = 'Enter a valid phone number.';
    if (!form.eventType) er.eventType = 'Choose an event type.';
    return er;
  };

  const submit = async (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;

    setStatus('sending');
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('bad response');
      setStatus('done');
      setForm(empty);
    } catch {
      setStatus('failed');
    }
  };

  const field = (k, label, props = {}, required) => (
    <div className={`field ${errors[k] ? 'has-error' : ''} ${props.full ? 'field--full' : ''}`}>
      <label htmlFor={k}>
        {label}
        {required ? ' *' : ''}
      </label>
      <input id={k} value={form[k]} onChange={set(k)} aria-invalid={!!errors[k]} {...props.input} />
      {errors[k] && <span className="field__error">{errors[k]}</span>}
    </div>
  );

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <h1>Let us plan your event</h1>
          <p>Send the details below or call us directly. We will reply with a plan and a quote.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap contact">
          {status === 'done' ? (
            <div className="thanks" role="status">
              <h2 className="gold-text">Enquiry received</h2>
              <p>Thank you. Our team will call you soon. For anything urgent, call {site.phones[0].display}.</p>
              <button className="btn btn--ghost" onClick={() => setStatus('idle')}>Send another enquiry</button>
            </div>
          ) : (
            <form className="form" onSubmit={submit} noValidate>
              {field('name', 'Your name', { input: { autoComplete: 'name' } }, true)}
              {field('phone', 'Phone number', { input: { type: 'tel', autoComplete: 'tel', inputMode: 'tel' } }, true)}
              {field('email', 'Email', { input: { type: 'email', autoComplete: 'email' } })}
              <div className={`field ${errors.eventType ? 'has-error' : ''}`}>
                <label htmlFor="eventType">Event type *</label>
                <select id="eventType" value={form.eventType} onChange={set('eventType')} aria-invalid={!!errors.eventType}>
                  <option value="">Select</option>
                  {eventTypes.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                {errors.eventType && <span className="field__error">{errors.eventType}</span>}
              </div>
              {field('eventDate', 'Event date', { input: { type: 'date' } })}
              {field('city', 'City or venue', { input: { placeholder: 'e.g. Dehradun' } })}
              {field('guests', 'Approximate guests', { input: { type: 'number', min: 1, inputMode: 'numeric' } })}
              <div className="field field--full">
                <label htmlFor="message">Tell us more</label>
                <textarea id="message" value={form.message} onChange={set('message')} />
              </div>

              {/* Spam se bachne ke liye chhupa hua field: isse khali hi rehna chahiye */}
              <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={set('website')} name="website" />

              {status === 'failed' && (
                <div className="form__alert" role="alert">
                  Enquiry could not be sent. Please call <a href={`tel:${site.phones[0].tel}`}>{site.phones[0].display}</a> or message us on{' '}
                  <a href={`https://wa.me/${site.whatsapp}`}>WhatsApp</a>.
                </div>
              )}

              <div className="form__actions">
                <button className="btn btn--gold" type="submit" disabled={status === 'sending'}>
                  {status === 'sending' ? 'Sending...' : 'Send enquiry'}
                </button>
              </div>
            </form>
          )}

          <aside className="info">
            <div>
              <h3>Call us</h3>
              {site.phones.map((p) => (
                <a key={p.tel} href={`tel:${p.tel}`}>{p.display}</a>
              ))}
            </div>
            <div>
              <h3>WhatsApp</h3>
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer">Message {site.phones[0].display}</a>
            </div>
            <div>
              <h3>Location</h3>
              <p>{site.address}</p>
            </div>
            <div>
              <h3>Hours</h3>
              <p>{site.hours}</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
