import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { inr, dateText, today } from './format.js';

export default function Expenses() {
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(String(thisYear));
  const [scope, setScope] = useState('all'); // all | general | event
  const [list, setList] = useState(null);
  const [cats, setCats] = useState([]);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState('');
  const [f, setF] = useState({ date: today(), category: 'Office rent', amount: '', vendor: '', note: '', event: '' });

  const load = useCallback(() => {
    const q = new URLSearchParams();
    if (year) q.set('year', year);
    if (scope === 'general') q.set('general', '1');
    api(`/expenses?${q}`).then((d) => setList(scope === 'event' ? d.expenses.filter((x) => x.event) : d.expenses)).catch((e) => setError(e.message));
  }, [year, scope]);

  useEffect(load, [load]);
  useEffect(() => {
    api('/expenses/categories').then((d) => setCats(d.categories));
    api('/events').then((d) => setEvents(d.events));
  }, []);

  const add = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api('/expenses', { method: 'POST', body: { ...f, amount: Number(f.amount) } });
      setF({ ...f, amount: '', vendor: '', note: '' });
      load();
    } catch (err) { setError(err.message); }
  };
  const del = async (id) => {
    if (!window.confirm('Remove this expense entry?')) return;
    await api(`/expenses/${id}`, { method: 'DELETE' });
    load();
  };

  const total = (list || []).reduce((s, x) => s + x.amount, 0);

  return (
    <>
      <div className="head"><h1>Expenses</h1></div>
      <form className="panel formgrid" onSubmit={add}>
        <h2>Add an expense</h2>
        <div className="f"><label htmlFor="xd">Date</label><input id="xd" type="date" required value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></div>
        <div className="f"><label htmlFor="xc">Category</label><select id="xc" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{cats.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div className="f"><label htmlFor="xa">Amount (₹)</label><input id="xa" type="number" min="1" required value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></div>
        <div className="f"><label htmlFor="xv">Paid to</label><input id="xv" value={f.vendor} onChange={(e) => setF({ ...f, vendor: e.target.value })} /></div>
        <div className="f">
          <label htmlFor="xe">For which event</label>
          <select id="xe" value={f.event} onChange={(e) => setF({ ...f, event: e.target.value })}>
            <option value="">No event (office / general)</option>
            {events.map((e) => <option key={e._id} value={e._id}>{e.clientName}, {e.eventType}, {dateText(e.eventDate)}</option>)}
          </select>
        </div>
        <div className="f"><label htmlFor="xn">Note</label><input id="xn" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></div>
        <div className="actions full"><button className="btn btn--gold">Add expense</button></div>
      </form>

      {error && <p className="err">{error}</p>}
      <div className="filters">
        <div className="f f--inline">
          <label htmlFor="ey">Year</label>
          <select id="ey" value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">All years</option>
            {[thisYear + 1, thisYear, thisYear - 1, thisYear - 2, thisYear - 3].map((y) => <option key={y}>{y}</option>)}
          </select>
        </div>
        <div className="chips">
          {[['all', 'All'], ['event', 'Event expenses'], ['general', 'Office / general']].map(([k, v]) => (
            <button key={k} className={scope === k ? 'is-on' : ''} onClick={() => setScope(k)} type="button">{v}</button>
          ))}
        </div>
      </div>

      {!list ? <p className="muted">Loading...</p> : list.length === 0 ? <p className="muted">No expenses found.</p> : (
        <div className="panel scroll">
          <table>
            <thead><tr><th>Date</th><th>Category</th><th>Paid to</th><th>Event</th><th>Note</th><th className="n">Amount</th><th /></tr></thead>
            <tbody>
              {list.map((x) => (
                <tr key={x._id}>
                  <td>{dateText(x.date)}</td><td>{x.category}</td><td>{x.vendor}</td>
                  <td>{x.event ? <Link to={`/admin/events/${x.event._id}`}>{x.event.clientName}</Link> : <span className="muted">Office</span>}</td>
                  <td>{x.note}</td><td className="n">{inr(x.amount)}</td>
                  <td><button className="link-danger" onClick={() => del(x._id)}>Remove</button></td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><td colSpan="5">Total</td><td className="n">{inr(total)}</td><td /></tr></tfoot>
          </table>
        </div>
      )}
    </>
  );
}
