import { useEffect, useState } from 'react';
import { api } from '../api.js';
import ReviewForm from '../components/ReviewForm.jsx';
import ReviewList from '../components/ReviewList.jsx';
import Stars from '../components/Stars.jsx';

export default function Reviews() {
  const [reviews, setReviews] = useState(null);

  useEffect(() => {
    api('/reviews').then((d) => setReviews(d.reviews)).catch(() => setReviews([]));
  }, []);

  const avg = reviews?.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <h1>Reviews from our clients</h1>
          <p>
            {reviews?.length ? (
              <>
                <Stars n={avg} /> {avg.toFixed(1)} out of 5, from {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
              </>
            ) : (
              'Hear from the families we have worked with.'
            )}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap reviews-wrap">
          <div>
            {reviews === null ? <p className="muted-text">Loading...</p> : reviews.length === 0 ? (
              <p className="muted-text">No reviews yet. Be the first to share your experience.</p>
            ) : (
              <ReviewList reviews={reviews} showWork />
            )}
          </div>
          <div>
            <ReviewForm />
          </div>
        </div>
      </section>
    </>
  );
}
