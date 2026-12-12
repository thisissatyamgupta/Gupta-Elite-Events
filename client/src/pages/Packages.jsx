import { Link } from 'react-router-dom';
import { packages } from '../data/site.js';
import Reveal from '../components/Reveal.jsx';

export default function Packages() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <h1>Packages and pricing</h1>
          <p>Pick a starting point. Every event is customised, so the final quote depends on your guest count, venue and date.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="pkgs">
            {packages.map((p, i) => (
              <Reveal key={p.name} delay={i * 0.1} className={`pkg ${p.featured ? 'pkg--featured' : ''}`}>
                {p.featured && <span className="pkg__badge">Most booked</span>}
                <h3>{p.name}</h3>
                <p className="pkg__for">{p.for}</p>
                <div className="pkg__price">
                  <strong className="gold-text">{p.price}</strong>
                  <span>{p.note}</span>
                </div>
                <ul>
                  {p.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
                <Link to="/contact" className={`btn ${p.featured ? 'btn--gold' : 'btn--ghost'}`}>
                  Ask for a quote
                </Link>
              </Reveal>
            ))}
          </div>
          <p className="pkgs__note">Prices are starting rates and may change with season, venue and requirements.</p>
        </div>
      </section>
    </>
  );
}
