import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';

const TABS = [['pending', 'Waiting'], ['approved', 'On website'], ['rejected', 'Rejected']];
export const Stars = ({ n }) => <span className="stars" aria-label={`${n} out of 5`}>{'★'.repeat(n)}<span className="off">{'★'.repeat(5 - n)}</span></span>;

export default function Reviews() {
  const [tab, setTab] = useState('pending');
  const [list, setList] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setList(null);
    api(`/reviews/admin/all?status=${tab}`).then((d) => setList(d.reviews)).catch((e) => setError(e.message));
  }, [tab]);
  useEffect(load, [load]);

  const setStatus = async (id, status) => {
    await api(`/reviews/${id}`, { method: 'PATCH', body: { status } });
    setList((l) => l.filter((r) => r._id !== id));
  };
  const del = async (id) => {
    if (!window.confirm('Delete this review permanently?')) return;
    await api(`/reviews/${id}`, { method: 'DELETE' });
    setList((l) => l.filter((r) => r._id !== id));
  };

  return (
    <>
      <div className="head">
        <h1>Reviews</h1>
        <div className="chips">
          {TABS.map(([k, v]) => <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}>{v}</button>)}
        </div>
      </div>
      <p className="muted">New reviews stay hidden until you approve them.</p>
      {error && <p className="err">{error}</p>}
      {!list ? <p className="muted">Loading...</p> : list.length === 0 ? <p className="muted">No reviews in this list.</p> : (
        <div className="cards">
          {list.map((r) => (
            <article key={r._id} className="card">
              <header>
                <div><h3>{r.name}</h3><Stars n={r.rating} /></div>
                <span className="muted">{new Date(r.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
              </header>
              {r.work && <p className="muted">On: {r.work.title}</p>}
              <p className="msg">{r.text}</p>
              <footer>
                {tab !== 'approved' && <button className="btn btn--gold sm" onClick={() => setStatus(r._id, 'approved')}>Show on website</button>}
                {tab !== 'rejected' && <button className="btn btn--ghost sm" onClick={() => setStatus(r._id, 'rejected')}>{tab === 'approved' ? 'Hide' : 'Reject'}</button>}
                <button className="link-danger" onClick={() => del(r._id)}>Delete</button>
              </footer>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
