import { useState } from 'react';
import { api } from '../api.js';

// Customer yahan se review bhejta hai. Admin approve karega tabhi website par dikhega.
export default function ReviewForm({ workId, workTitle }) {
  const [f, setF] = useState({ name: '', rating: 0, text: '', website: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | done
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setError('Enter your name.');
    if (!f.rating) return setError('Choose a star rating.');
    if (!f.text.trim()) return setError('Write a few words about your experience.');
    setError('');
    setStatus('sending');
    try {
      await api('/reviews', { method: 'POST', body: { ...f, work: workId || undefined } });
      setStatus('done');
    } catch (err) {
      setError(err.message);
      setStatus('idle');
    }
  };

  if (status === 'done') {
    return (
      <div className="thanks" role="status">
        <h3 className="gold-text">Thank you for your review</h3>
        <p>It will appear on the website after our team has seen it.</p>
      </div>
    );
  }

  return (
    <form className="rform" onSubmit={submit} noValidate>
      <h3>{workTitle ? `Review: ${workTitle}` : 'Write a review'}</h3>
      <div className="field">
        <label htmlFor="rv-name">Your name</label>
        <input id="rv-name" value={f.name} maxLength={80} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" />
      </div>
      <fieldset className="rate">
        <legend>Your rating</legend>
        <div>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              type="button"
              key={n}
              className={n <= f.rating ? 'on' : ''}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              aria-pressed={f.rating === n}
              onClick={() => setF({ ...f, rating: n })}
            >
              ★
            </button>
          ))}
        </div>
      </fieldset>
      <div className="field">
        <label htmlFor="rv-text">Your experience</label>
        <textarea id="rv-text" value={f.text} maxLength={1200} onChange={(e) => setF({ ...f, text: e.target.value })} />
      </div>
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} />
      {error && <p className="field__error" role="alert">{error}</p>}
      <button className="btn btn--gold" disabled={status === 'sending'}>{status === 'sending' ? 'Sending...' : 'Send review'}</button>
    </form>
  );
}
