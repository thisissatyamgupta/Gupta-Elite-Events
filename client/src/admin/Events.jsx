import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { inr, dateText, EVENT_STATUS } from './format.js';

export default function Events() {
  const [year, setYear] = useState('');
  const [status, setStatus] = useState('');
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const thisYear = new Date().getFullYear();

  useEffect(() => {
    const q = new URLSearchParams();
    if (year) q.set('year', year);
    if (status) q.set('status', status);
    api(`/events?${q}`).then((d) => setList(d.events)).catch((e) => setError(e.message));
  }, [year, status]);

  const sum = (k) => (list || []).filter((e) => e.status !== 'cancelled').reduce((s, e) => s + e[k], 0);

  return (
    <>
      <div className="head">
        <h1>Events and accounts</h1>
        <Link className="btn btn--gold sm" to="/admin/events/new">Add event</Link>
      </div>
      <div className="filters">
        <div className="f f--inline">
          <label htmlFor="fy">Year</label>
          <select id="fy" value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">All years</option>
            {[thisYear + 1, thisYear, thisYear - 1, thisYear - 2, thisYear - 3].map((y) => <option key={y}>{y}</option>)}
          </select>
        </div>
        <div className="f f--inline">
          <label htmlFor="fs">Status</label>
          <select id="fs" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>
            {Object.entries(EVENT_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>
      {error && <p className="err">{error}</p>}
      {!list ? <p className="muted">Loading...</p> : list.length === 0 ? (
        <p className="muted">No events found. Click "Add event" to record your first one.</p>
      ) : (
        <div className="panel scroll">
          <table>
            <thead>
              <tr><th>Date</th><th>Client</th><th>Event</th><th>Venue</th><th>Status</th><th className="n">Deal</th><th className="n">Received</th><th className="n">Pending</th><th className="n">Expenses</th><th className="n">Profit / loss</th></tr>
            </thead>
            <tbody>
              {list.map((e) => (
                <tr key={e._id} className={e.status === 'cancelled' ? 'dim' : ''}>
                  <td>{dateText(e.eventDate)}</td>
                  <td><Link to={`/admin/events/${e._id}`}>{e.clientName}</Link></td>
                  <td>{e.eventType}</td>
                  <td>{[e.venue, e.city].filter(Boolean).join(', ')}</td>
                  <td><span className={`pill pill--${e.status}`}>{EVENT_STATUS[e.status]}</span></td>
                  <td className="n">{inr(e.totalAmount)}</td>
                  <td className="n">{inr(e.received)}</td>
                  <td className="n">{inr(e.pending)}</td>
                  <td className="n">{inr(e.expenseTotal)}</td>
                  <td className={`n ${e.profit >= 0 ? 'pos' : 'neg'}`}>{inr(e.profit)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td colSpan="5">Total (cancelled not counted)</td><td className="n">{inr(sum('totalAmount'))}</td><td className="n">{inr(sum('received'))}</td><td className="n">{inr(sum('pending'))}</td><td className="n">{inr(sum('expenseTotal'))}</td><td className="n">{inr(sum('profit'))}</td></tr>
            </tfoot>
          </table>
        </div>
      )}
    </>
  );
}
