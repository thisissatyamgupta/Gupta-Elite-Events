import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="lost">
      <div>
        <h1 className="gold-text">Page not found</h1>
        <p>This page does not exist or has moved.</p>
        <Link to="/" className="btn btn--gold">Go to home</Link>
      </div>
    </section>
  );
}
