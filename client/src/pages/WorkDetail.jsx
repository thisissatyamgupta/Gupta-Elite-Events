import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import ReviewForm from '../components/ReviewForm.jsx';
import ReviewList from '../components/ReviewList.jsx';

export default function WorkDetail() {
  const { id } = useParams();
  const [work, setWork] = useState(undefined); // undefined = loading, null = not found
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    api(`/works/${id}`)
      .then((d) => {
        setWork(d.work);
        document.title = `${d.work.title} | Gupta Elite Events`;
      })
      .catch(() => setWork(null));
    api(`/reviews?work=${id}`).then((d) => setReviews(d.reviews)).catch(() => {});
  }, [id]);

  if (work === undefined) return <section className="lost"><p className="muted-text">Loading...</p></section>;
  if (work === null) {
    return (
      <section className="lost">
        <div>
          <h1 className="gold-text">Not found</h1>
          <p>This event is no longer on the website.</p>
          <Link to="/gallery" className="btn btn--gold">Back to gallery</Link>
        </div>
      </section>
    );
  }

  const date = work.eventDate ? new Date(work.eventDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <Link to="/gallery" className="backlink">All events</Link>
          <h1>{work.title}</h1>
          <p>{[work.eventType, work.city, date].filter(Boolean).join(' | ')}</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          {work.description && <p className="work-desc">{work.description}</p>}
          <div className="media-grid">
            {work.media.map((m) =>
              m.kind === 'video' ? (
                <video key={m.url} src={m.url} controls preload="metadata" playsInline />
              ) : (
                <a key={m.url} href={m.url} target="_blank" rel="noreferrer"><img src={m.url} alt={work.title} loading="lazy" /></a>
              )
            )}
          </div>
        </div>
      </section>

      <section className="section section--panel">
        <div className="wrap reviews-wrap">
          <div>
            <div className="sec-head"><h2>What the family said</h2></div>
            {reviews.length === 0 ? <p className="muted-text">No reviews on this event yet.</p> : <ReviewList reviews={reviews} />}
          </div>
          <div>
            <p className="muted-text" style={{ marginBottom: '1.4rem' }}>Was this your event? Tell others how it went.</p>
            <ReviewForm workId={work._id} workTitle={work.title} />
          </div>
        </div>
      </section>
    </>
  );
}
