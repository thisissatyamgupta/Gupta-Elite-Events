import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

const STATUS = { new: 'New', contacted: 'Contacted', booked: 'Booked', closed: 'Closed' };

export default function Enquiries() {
  const [list, setList] = useState(null);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  const nav = useNavigate();

  const load = useCallback(() => {
    api(`/enquiries${filter ? `?status=${filter}` : ''}`).then((d) => setList(d.enquiries)).catch((e) => setError(e.message));
  }, [filter]);
  useEffect(load, [load]);

  const patch = async (id, body) => {
    try {
      const d = await api(`/enquiries/${id}`, { method: 'PATCH', body });
      setList((l) => l.map((x) => (x._id === id ? d.enquiry : x)));
    } catch (e) {
      setError(e.message);
    }
  };
  const remove = async (id) => {
    if (!window.confirm('Delete this enquiry permanently?')) return;
    await api(`/enquiries/${id}`, { method: 'DELETE' });
    setList((l) => l.filter((x) => x._id !== id));
  };

  return (
    <>
      <div className="head">
        <h1>Enquiries</h1>
        <div className="chips">
          {['', ...Object.keys(STATUS)].map((s) => (
            <button key={s} className={filter === s ? 'is-on' : ''} onClick={() => setFilter(s)}>{s ? STATUS[s] : 'All'}</button>
          ))}
        </div>
      </div>
      {error && <p className="err">{error}</p>}
      {!list ? <p className="muted">Loading...</p> : list.length === 0 ? (
        <p className="muted">No enquiries here yet. New ones from the website contact form appear here.</p>
      ) : (
        <div className="cards">
          {list.map((q) => (
            <article key={q._id} className={`card ${q.status === 'new' ? 'card--new' : ''}`}>
              <header>
                <div>
                  <h3>{q.name}</h3>
                  <span className="muted">{new Date(q.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                </div>
                <select aria-label="Status" value={q.status} onChange={(e) => patch(q._id, { status: e.target.value })}>
                  {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </header>
              <dl>
                <dt>Event</dt><dd>{q.eventType}{q.eventDate ? `, ${q.eventDate}` : ''}</dd>
                {q.city && <><dt>City</dt><dd>{q.city}</dd></>}
                {q.guests && <><dt>Guests</dt><dd>{q.guests}</dd></>}
                <dt>Phone</dt><dd><a href={`tel:${q.phone}`}>{q.phone}</a> <a href={`https://wa.me/${q.phone.replace(/\D/g, '').replace(/^(\d{10})$/, '91$1')}`} target="_blank" rel="noreferrer">WhatsApp</a></dd>
                {q.email && <><dt>Email</dt><dd><a href={`mailto:${q.email}`}>{q.email}</a></dd></>}
              </dl>
              {q.message && <p className="msg">{q.message}</p>}
              <textarea
                aria-label="Your private note"
                placeholder="Private note (only you see this)"
                defaultValue={q.adminNote || ''}
                onBlur={(e) => e.target.value !== (q.adminNote || '') && patch(q._id, { adminNote: e.target.value })}
              />
              <footer>
                <button className="btn btn--ghost sm" onClick={() => nav('/admin/events/new', { state: { prefill: { clientName: q.name, phone: q.phone, eventType: q.eventType, city: q.city || '', guests: q.guests || '', eventDate: /^\d{4}-\d{2}-\d{2}$/.test(q.eventDate || '') ? q.eventDate : '' } } })}>
                  Make it an event
                </button>
                <button className="link-danger" onClick={() => remove(q._id)}>Delete</button>
              </footer>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
