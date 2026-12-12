import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { inr, dateText, MONTHS, EVENT_STATUS } from './format.js';

function Stat({ label, value, tone, hint }) {
  return (
    <div className={`stat ${tone || ''}`}>
      <span className="stat__label">{label}</span>
      <strong>{value}</strong>
      {hint && <small>{hint}</small>}
    </div>
  );
}

// Mahine ke hisaab se turnover aur kharcha, ek hi scale par
function MonthlyChart({ data }) {
  const max = Math.max(1, ...data.flatMap((m) => [m.turnover, m.expenses]));
  const W = 720, H = 220, L = 8, B = 26, T = 10, bw = 16, gap = (W - L) / 12;
  const y = (v) => T + (H - T - B) * (1 - v / max);
  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Monthly turnover and expenses">
        {[0, 0.5, 1].map((f) => (
          <line key={f} x1={L} x2={W} y1={y(max * f)} y2={y(max * f)} stroke="var(--line)" strokeWidth="1" />
        ))}
        {data.map((m, i) => {
          const x = L + i * gap + gap / 2;
          return (
            <g key={i}>
              <rect x={x - bw - 1} y={y(m.turnover)} width={bw} height={H - B - y(m.turnover)} fill="var(--gold)" rx="1" />
              <rect x={x + 1} y={y(m.expenses)} width={bw} height={H - B - y(m.expenses)} fill="#c0604a" rx="1" />
              <text x={x} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--muted)">{MONTHS[i]}</text>
            </g>
          );
        })}
      </svg>
      <div className="legend">
        <span><i style={{ background: 'var(--gold)' }} /> Turnover (by event date)</span>
        <span><i style={{ background: '#c0604a' }} /> Expenses</span>
        <span className="muted">Tallest bar = {inr(max)}</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [r, setR] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    api(`/reports/summary?year=${year}`).then(setR).catch((e) => setError(e.message));
  }, [year]);

  if (error) return <p className="err">{error}</p>;
  if (!r) return <p className="muted">Loading...</p>;
  const t = r.totals;
  const maxCat = Math.max(1, ...r.byCategory.map((c) => c.amount));

  return (
    <>
      <div className="head">
        <h1>Dashboard</h1>
        <div className="f f--inline">
          <label htmlFor="year">Year</label>
          <select id="year" value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {r.years.map((y) => <option key={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {(r.alerts.newEnquiries > 0 || r.alerts.pendingReviews > 0) && (
        <div className="alerts">
          {r.alerts.newEnquiries > 0 && <Link to="/admin/enquiries">{r.alerts.newEnquiries} new enquiries waiting for a reply</Link>}
          {r.alerts.pendingReviews > 0 && <Link to="/admin/reviews">{r.alerts.pendingReviews} reviews waiting for approval</Link>}
        </div>
      )}

      <div className="stats">
        <Stat label={`Turnover ${year}`} value={inr(t.turnover)} hint={`${t.eventsCount} events`} />
        <Stat label="Received" value={inr(t.received)} hint="paid by clients" />
        <Stat label="Pending from clients" value={inr(t.pending)} tone={t.pending > 0 ? 'warn' : ''} />
        <Stat label="Total expenses" value={inr(t.expenses)} hint={`Events ${inr(t.eventExpenses)} + office ${inr(t.generalExpenses)}`} />
        <Stat label={t.profit >= 0 ? 'Profit' : 'Loss'} value={inr(Math.abs(t.profit))} tone={t.profit >= 0 ? 'good' : 'bad'} hint="Turnover minus expenses" />
        <Stat label="Cash in hand" value={inr(t.cashInHand)} tone={t.cashInHand >= 0 ? '' : 'bad'} hint="Received minus expenses" />
      </div>

      <section className="panel">
        <h2>Month by month</h2>
        <MonthlyChart data={r.monthly} />
      </section>

      <div className="two">
        <section className="panel">
          <h2>Where the money went</h2>
          {r.byCategory.length === 0 ? <p className="muted">No expenses added for {year}.</p> : (
            <ul className="bars">
              {r.byCategory.map((c) => (
                <li key={c.category}>
                  <span>{c.category}</span>
                  <div><i style={{ width: `${(c.amount / maxCat) * 100}%` }} /></div>
                  <b>{inr(c.amount)}</b>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <h2>Upcoming events</h2>
          {r.upcoming.length === 0 ? <p className="muted">Nothing booked ahead.</p> : (
            <ul className="plain">
              {r.upcoming.map((e) => (
                <li key={e._id}>
                  <Link to={`/admin/events/${e._id}`}><b>{e.clientName}</b></Link>
                  <span>{e.eventType}{e.city ? `, ${e.city}` : ''}</span>
                  <span className="muted">{dateText(e.eventDate)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="panel">
        <h2>Every event in {year}</h2>
        {r.perEvent.length === 0 ? (
          <p className="muted">No events yet. <Link to="/admin/events/new">Add your first event</Link>.</p>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr><th>Date</th><th>Client</th><th>Type</th><th>Status</th><th className="n">Deal</th><th className="n">Received</th><th className="n">Pending</th><th className="n">Expenses</th><th className="n">Profit / loss</th></tr>
              </thead>
              <tbody>
                {r.perEvent.map((e) => (
                  <tr key={e._id}>
                    <td>{dateText(e.eventDate)}</td>
                    <td><Link to={`/admin/events/${e._id}`}>{e.clientName}</Link></td>
                    <td>{e.eventType}</td>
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
                <tr><td colSpan="4">Total</td><td className="n">{inr(t.turnover)}</td><td className="n">{inr(t.received)}</td><td className="n">{inr(t.pending)}</td><td className="n">{inr(r.perEvent.reduce((s, e) => s + e.expenseTotal, 0))}</td><td className="n">{inr(r.perEvent.reduce((s, e) => s + e.profit, 0))}</td></tr>
              </tfoot>
            </table>
          </div>
        )}
        <p className="note">Profit = deal amount minus that event's expenses. Office expenses (rent, salary) are only in the top Profit figure. Cancelled events are not counted.</p>
      </section>
    </>
  );
}
