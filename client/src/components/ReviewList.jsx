import Stars from './Stars.jsx';

export default function ReviewList({ reviews, showWork = false }) {
  return (
    <div className="rlist">
      {reviews.map((r) => (
        <figure key={r._id} className="review">
          <Stars n={r.rating} />
          <blockquote>{r.text}</blockquote>
          <figcaption>
            <b>{r.name}</b>
            {showWork && r.work?.title && <span>{r.work.title}</span>}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
