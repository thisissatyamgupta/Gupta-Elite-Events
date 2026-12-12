import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { gallery as placeholders, site } from '../data/site.js';
import Stars from '../components/Stars.jsx';

const when = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : '');

export default function Gallery() {
  const [works, setWorks] = useState(null);

  useEffect(() => {
    api('/works').then((d) => setWorks(d.works)).catch(() => setWorks([]));
  }, []);

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <h1>Our work</h1>
          <p>Celebrations we have planned. Open any event to see more and to leave a review.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          {works && works.length > 0 ? (
            <div className="masonry">
              {works.map((w, i) => {
                const cover = w.media.find((m) => m.kind === 'image');
                const video = !cover && w.media[0];
                return (
                  <Link key={w._id} to={`/gallery/${w._id}`} className={`tile tile--link ${i % 3 === 0 ? 'tile--tall' : ''}`}>
                    {cover ? <img src={cover.url} alt={w.title} loading="lazy" /> : video ? <video src={video.url} muted preload="metadata" /> : (
                      <div className="tile__empty" aria-hidden="true"><img src={site.logoMark} alt="" /></div>
                    )}
                    {video && <span className="tile__badge">Video</span>}
                    <figcaption>
                      {w.title}
                      <small>
                        {[w.eventType, when(w.eventDate)].filter(Boolean).join(' | ')}
                        {w.reviewCount > 0 && <> <Stars n={w.reviewAvg} /></>}
                      </small>
                    </figcaption>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="masonry">
              {placeholders.map((g) => (
                <figure key={g.title} className={`tile ${g.tall ? 'tile--tall' : ''}`}>
                  <div className="tile__empty" aria-hidden="true"><img src={site.logoMark} alt="" /></div>
                  <figcaption>{g.title}</figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
