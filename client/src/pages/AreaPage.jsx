import { Link, useLocation } from 'react-router-dom';
import { site, services } from '../data/site.js';
import { areaContent } from '../data/seoContent.js';
import { servicePath, areaPath } from '../seo.js';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Faq from '../components/Faq.jsx';
import NotFound from './NotFound.jsx';

export default function AreaPage({ slug }) {
  const { pathname } = useLocation();
  const a = areaContent[slug];
  if (!a) return <NotFound />;

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <Breadcrumbs path={pathname} />
          <h1>{a.h1}</h1>
          <p>Weddings, parties, corporate events, decoration and catering by a family-run team.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap prose-grid">
          <div className="prose">
            {a.intro.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <div className="prose__cta">
              <Link to="/contact" className="btn btn--gold">Get a free quote</Link>
              <a href={`tel:${site.phones[0].tel}`} className="btn btn--ghost">Call {site.phones[0].display}</a>
            </div>
          </div>
          <aside className="includes">
            <h2>What we plan in {a.name}</h2>
            <ul>
              {services.map((s) => (
                <li key={s.slug}><Link to={servicePath(s.slug)}>{s.name}</Link></li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      <section className="section section--panel">
        <div className="wrap">
          <div className="sec-head"><h2>Common questions</h2></div>
          <Faq items={a.faqs} />
          <p className="links-line" style={{ marginTop: '2.5rem' }}>
            {site.areas.filter((x) => x.toLowerCase() !== slug).map((x) => (
              <Link key={x} to={areaPath(x.toLowerCase())}>Event planner in {x}</Link>
            ))}
          </p>
        </div>
      </section>
    </>
  );
}
