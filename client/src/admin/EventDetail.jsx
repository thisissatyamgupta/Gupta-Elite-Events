import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { eventTypes } from '../data/site.js';
import { inr, dateText, toInput, today, EVENT_STATUS, PAY_MODES } from './format.js';

const blank = { clientName: '', phone: '', eventType: 'Wedding', eventDate: '', venue: '', city: 'Dehradun', guests: '', menu: '', decoration: '', notes: '', status: 'upcoming', totalAmount: '' };

export default function EventDetail() {
  const { id } = useParams();
  const isNew = id === 'new';
  const nav = useNavigate();
  const { state } = useLocation();

  const [form, setForm] = useState({ ...blank, ...(isNew ? state?.prefill : {}) });
  const [ev, setEv] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [cats, setCats] = useState([]);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [pay, setPay] = useState({ date: today(), amount: '', mode: 'Cash', note: '' });
  const [exp, setExp] = useState({ date: today(), category: 'Decoration', amount: '', vendor: '', note: '' });

  const load = useCallback(async () => {
    const d = await api(`/events/${id}`);
    setEv(d.event);
    setExpenses(d.expenses);
    setForm({ ...d.event, eventDate: toInput(d.event.eventDate) });
  }, [id]);

  useEffect(() => {
    api('/expenses/categories').then((d) => setCats(d.categories)).catch(() => {});
    if (!isNew) load().catch((e) => setError(e.message));
  }, [isNew, load]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(''), 2500); };

  const save = async (e) => {
    e.preventDefault();
    setError('');
    const body = { ...form, guests: form.guests === '' ? undefined : Number(form.guests), totalAmount: Number(form.totalAmount) || 0 };
    try {
      if (isNew) {
        const d = await api('/events', { method: 'POST', body });
        nav(`/admin/events/${d.event._id}`, { replace: true });
      } else {
        await api(`/events/${id}`, { method: 'PUT', body });
        await load();
        flash('Saved');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async () => {
    if (!window.confirm('Delete this event and all its expenses? This cannot be undone.')) return;
    await api(`/events/${id}`, { method: 'DELETE' });
    nav('/admin/events');
  };

  const addPayment = async (e) => {
    e.preventDefault();
    try {
      await api(`/events/${id}/payments`, { method: 'POST', body: { ...pay, amount: Number(pay.amount) } });
      setPay({ ...pay, amount: '', note: '' });
      await load();
    } catch (err) { setError(err.message); }
  };
  const delPayment = async (pid) => {
    if (!window.confirm('Remove this payment entry?')) return;
    await api(`/events/${id}/payments/${pid}`, { method: 'DELETE' });
    await load();
  };
  const addExpense = async (e) => {
    e.preventDefault();
    try {
      await api('/expenses', { method: 'POST', body: { ...exp, amount: Number(exp.amount), event: id } });
      setExp({ ...exp, amount: '', vendor: '', note: '' });
      await load();
    } catch (err) { setError(err.message); }
  };
  const delExpense = async (xid) => {
    if (!window.confirm('Remove this expense entry?')) return;
    await api(`/expenses/${xid}`, { method: 'DELETE' });
    await load();
  };

  return (
    <>
      <div className="head">
        <div>
          <Link to="/admin/events" className="back">All events</Link>
          <h1>{isNew ? 'New event' : form.clientName}</h1>
        </div>
        {!isNew && <button className="link-danger" onClick={remove}>Delete event</button>}
      </div>
      {error && <p className="err" role="alert">{error}</p>}

      {ev && (
        <div className="stats stats--sm">
          <div className="stat"><span className="stat__label">Deal amount</span><strong>{inr(ev.totalAmount)}</strong></div>
          <div className="stat"><span className="stat__label">Received</span><strong>{inr(ev.received)}</strong></div>
          <div className={`stat ${ev.pending > 0 ? 'warn' : ''}`}><span className="stat__label">Pending</span><strong>{inr(ev.pending)}</strong></div>
          <div className="stat"><span className="stat__label">Expenses</span><strong>{inr(ev.expenseTotal)}</strong></div>
          <div className={`stat ${ev.profit >= 0 ? 'good' : 'bad'}`}><span className="stat__label">{ev.profit >= 0 ? 'Profit' : 'Loss'}</span><strong>{inr(Math.abs(ev.profit))}</strong></div>
        </div>
      )}

      <form className="panel formgrid" onSubmit={save}>
        <h2>Event details</h2>
        <div className="f"><label htmlFor="clientName">Client name *</label><input id="clientName" required value={form.clientName} onChange={set('clientName')} /></div>
        <div className="f"><label htmlFor="phone">Client phone</label><input id="phone" value={form.phone || ''} onChange={set('phone')} /></div>
        <div className="f">
          <label htmlFor="eventType">Event type *</label>
          <select id="eventType" value={form.eventType} onChange={set('eventType')}>
            {[...new Set([...eventTypes, form.eventType])].map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="f"><label htmlFor="eventDate">Event date *</label><input id="eventDate" type="date" required value={form.eventDate} onChange={set('eventDate')} /></div>
        <div className="f"><label htmlFor="venue">Venue / place</label><input id="venue" value={form.venue || ''} onChange={set('venue')} placeholder="e.g. Hotel name, banquet, home" /></div>
        <div className="f"><label htmlFor="city">City</label><input id="city" value={form.city || ''} onChange={set('city')} /></div>
        <div className="f"><label htmlFor="guests">Guests</label><input id="guests" type="number" min="0" value={form.guests ?? ''} onChange={set('guests')} /></div>
        <div className="f">
          <label htmlFor="status">Status</label>
          <select id="status" value={form.status} onChange={set('status')}>
            {Object.entries(EVENT_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div className="f"><label htmlFor="totalAmount">Deal amount (₹) *</label><input id="totalAmount" type="number" min="0" required value={form.totalAmount} onChange={set('totalAmount')} placeholder="Total agreed with client" /></div>
        <div className="f full"><label htmlFor="menu">Menu</label><textarea id="menu" value={form.menu || ''} onChange={set('menu')} placeholder="Starters, main course, sweets... or write: no catering" /></div>
        <div className="f full"><label htmlFor="decoration">Decoration</label><textarea id="decoration" value={form.decoration || ''} onChange={set('decoration')} placeholder="Stage, flowers, lights... or write: no decoration" /></div>
        <div className="f full"><label htmlFor="notes">Other notes</label><textarea id="notes" value={form.notes || ''} onChange={set('notes')} /></div>
        <div className="actions full">
          <button className="btn btn--gold">{isNew ? 'Create event' : 'Save changes'}</button>
          {msg && <span className="ok" role="status">{msg}</span>}
        </div>
      </form>

      {isNew ? <p className="muted">Save the event first. Then you can add payments and expenses.</p> : ev && (
        <div className="two">
          <section className="panel">
            <h2>Money received from client</h2>
            <form className="inline-form" onSubmit={addPayment}>
              <input aria-label="Payment date" type="date" required value={pay.date} onChange={(e) => setPay({ ...pay, date: e.target.value })} />
              <input aria-label="Amount" type="number" min="1" required placeholder="Amount ₹" value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} />
              <select aria-label="Mode" value={pay.mode} onChange={(e) => setPay({ ...pay, mode: e.target.value })}>{PAY_MODES.map((m) => <option key={m}>{m}</option>)}</select>
              <input aria-label="Note" placeholder="Note (advance, final...)" value={pay.note} onChange={(e) => setPay({ ...pay, note: e.target.value })} />
              <button className="btn btn--ghost sm">Add payment</button>
            </form>
            {ev.payments.length === 0 ? <p className="muted">No payment recorded yet.</p> : (
              <table>
                <thead><tr><th>Date</th><th>Mode</th><th>Note</th><th className="n">Amount</th><th /></tr></thead>
                <tbody>
                  {ev.payments.map((p) => (
                    <tr key={p._id}><td>{dateText(p.date)}</td><td>{p.mode}</td><td>{p.note}</td><td className="n">{inr(p.amount)}</td><td><button className="link-danger" onClick={() => delPayment(p._id)}>Remove</button></td></tr>
                  ))}
                </tbody>
                <tfoot><tr><td colSpan="3">Total received</td><td className="n">{inr(ev.received)}</td><td /></tr></tfoot>
              </table>
            )}
          </section>

          <section className="panel">
            <h2>Expenses on this event</h2>
            <form className="inline-form" onSubmit={addExpense}>
              <input aria-label="Expense date" type="date" required value={exp.date} onChange={(e) => setExp({ ...exp, date: e.target.value })} />
              <select aria-label="Category" value={exp.category} onChange={(e) => setExp({ ...exp, category: e.target.value })}>{cats.map((c) => <option key={c}>{c}</option>)}</select>
              <input aria-label="Amount" type="number" min="1" required placeholder="Amount ₹" value={exp.amount} onChange={(e) => setExp({ ...exp, amount: e.target.value })} />
              <input aria-label="Paid to" placeholder="Paid to (vendor)" value={exp.vendor} onChange={(e) => setExp({ ...exp, vendor: e.target.value })} />
              <input aria-label="Note" placeholder="Note" value={exp.note} onChange={(e) => setExp({ ...exp, note: e.target.value })} />
              <button className="btn btn--ghost sm">Add expense</button>
            </form>
            {expenses.length === 0 ? <p className="muted">No expense recorded yet.</p> : (
              <table>
                <thead><tr><th>Date</th><th>Category</th><th>Paid to</th><th className="n">Amount</th><th /></tr></thead>
                <tbody>
                  {expenses.map((x) => (
                    <tr key={x._id}><td>{dateText(x.date)}</td><td>{x.category}{x.note ? <small className="muted"> {x.note}</small> : null}</td><td>{x.vendor}</td><td className="n">{inr(x.amount)}</td><td><button className="link-danger" onClick={() => delExpense(x._id)}>Remove</button></td></tr>
                  ))}
                </tbody>
                <tfoot><tr><td colSpan="3">Total expenses</td><td className="n">{inr(ev.expenseTotal)}</td><td /></tr></tfoot>
              </table>
            )}
          </section>
        </div>
      )}
    </>
  );
}
