import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { eventTypes } from '../data/site.js';
import { toInput, dateText } from './format.js';

const blank = { title: '', eventType: 'Wedding', eventDate: '', city: 'Dehradun', description: '', published: true };

export default function Works() {
  const [works, setWorks] = useState(null);
  const [editing, setEditing] = useState(null); // null | 'new' | work
  const [form, setForm] = useState(blank);
  const [files, setFiles] = useState([]);
  const [remove, setRemove] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const load = () => api('/works?all=1').then((d) => setWorks(d.works)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const open = (w) => {
    setError('');
    setFiles([]);
    setRemove([]);
    if (fileRef.current) fileRef.current.value = '';
    if (w === 'new') setForm(blank);
    else setForm({ ...w, eventDate: toInput(w.eventDate) });
    setEditing(w);
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const fd = new FormData();
    ['title', 'eventType', 'eventDate', 'city', 'description'].forEach((k) => fd.append(k, form[k] || ''));
    fd.append('published', String(form.published));
    fd.append('removeMedia', JSON.stringify(remove));
    files.forEach((f) => fd.append('files', f));
    try {
      if (editing === 'new') await api('/works', { method: 'POST', form: fd });
      else await api(`/works/${editing._id}`, { method: 'PUT', form: fd });
      setEditing(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const del = async (w) => {
    if (!window.confirm(`Delete "${w.title}" with all its photos and videos?`)) return;
    await api(`/works/${w._id}`, { method: 'DELETE' });
    load();
  };

  const togglePublish = async (w) => {
    const fd = new FormData();
    fd.append('published', String(!w.published));
    await api(`/works/${w._id}`, { method: 'PUT', form: fd });
    load();
  };

  if (editing) {
    const current = editing === 'new' ? [] : editing.media.filter((m) => !remove.includes(m.url));
    return (
      <>
        <div className="head"><h1>{editing === 'new' ? 'Post new work' : 'Edit post'}</h1></div>
        <form className="panel formgrid" onSubmit={save}>
          <div className="f full"><label htmlFor="wt">Title *</label><input id="wt" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Sharma family wedding, Dehradun" /></div>
          <div className="f"><label htmlFor="wy">Event type</label><select id="wy" value={form.eventType || ''} onChange={(e) => setForm({ ...form, eventType: e.target.value })}>{[...new Set([...eventTypes, form.eventType].filter(Boolean))].map((t) => <option key={t}>{t}</option>)}</select></div>
          <div className="f"><label htmlFor="wd">Event date</label><input id="wd" type="date" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} /></div>
          <div className="f"><label htmlFor="wc">City</label><input id="wc" value={form.city || ''} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
          <div className="f"><label htmlFor="wp">Show on website</label><select id="wp" value={String(form.published)} onChange={(e) => setForm({ ...form, published: e.target.value === 'true' })}><option value="true">Yes, visible</option><option value="false">No, keep hidden</option></select></div>
          <div className="f full"><label htmlFor="wde">What we did</label><textarea id="wde" value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short story: venue, theme, what you arranged" /></div>

          {current.length > 0 && (
            <div className="full">
              <p className="muted">Current photos and videos. Tick the cross to remove one.</p>
              <div className="thumbs">
                {current.map((m) => (
                  <div key={m.url} className="thumb">
                    {m.kind === 'video' ? <video src={m.url} muted preload="metadata" /> : <img src={m.url} alt="" />}
                    <button type="button" aria-label="Remove this file" onClick={() => setRemove([...remove, m.url])}>x</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="f full">
            <label htmlFor="wf">Add photos and videos (JPG, PNG, WebP, MP4, WebM, MOV; up to 12 files, 80 MB each)</label>
            <input id="wf" ref={fileRef} type="file" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime" onChange={(e) => setFiles([...e.target.files])} />
            {files.length > 0 && <small className="muted">{files.length} file(s) selected</small>}
          </div>

          {error && <p className="err full" role="alert">{error}</p>}
          <div className="actions full">
            <button className="btn btn--gold" disabled={busy}>{busy ? 'Uploading...' : 'Save post'}</button>
            <button type="button" className="btn btn--ghost" onClick={() => setEditing(null)} disabled={busy}>Cancel</button>
          </div>
        </form>
      </>
    );
  }

  return (
    <>
      <div className="head">
        <h1>Gallery posts</h1>
        <button className="btn btn--gold sm" onClick={() => open('new')}>Post new work</button>
      </div>
      <p className="muted">Each post appears on the website Gallery page. Customers can open a post and write a review on it.</p>
      {error && <p className="err">{error}</p>}
      {!works ? <p className="muted">Loading...</p> : works.length === 0 ? <p className="muted">Nothing posted yet. Click "Post new work" to add your first event with photos or video.</p> : (
        <div className="workgrid">
          {works.map((w) => {
            const cover = w.media.find((m) => m.kind === 'image');
            return (
              <article key={w._id} className="work">
                <div className="work__img">
                  {cover ? <img src={cover.url} alt="" /> : w.media[0] ? <video src={w.media[0].url} muted preload="metadata" /> : <span className="muted">No media</span>}
                  {!w.published && <span className="pill pill--cancelled work__tag">Hidden</span>}
                </div>
                <div className="work__body">
                  <h3>{w.title}</h3>
                  <span className="muted">{[w.eventType, w.city, dateText(w.eventDate)].filter(Boolean).join(' | ')}</span>
                  <span className="muted">{w.media.length} files | {w.reviewCount} reviews</span>
                  <div className="work__actions">
                    <button className="btn btn--ghost sm" onClick={() => open(w)}>Edit</button>
                    <button className="btn btn--ghost sm" onClick={() => togglePublish(w)}>{w.published ? 'Hide' : 'Show'}</button>
                    <button className="link-danger" onClick={() => del(w)}>Delete</button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
