import { Link, useLocation } from 'react-router-dom';
import { site, services } from '../data/site.js';
import { serviceContent } from '../data/seoContent.js';
import { servicePath, areaPath } from '../seo.js';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Faq from '../components/Faq.jsx';
import NotFound from './NotFound.jsx';

export default function ServicePage({ slug }) {
  const { pathname } = useLocation();
  const s = services.find((x) => x.slug === slug);
  const c = serviceContent[slug];
  if (!s || !c) return <NotFound />;
  const others = services.filter((x) => x.slug !== slug);

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <Breadcrumbs path={pathname} />
          <h1>{c.h1}</h1>
          <p>{s.line}</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap prose-grid">
          <div className="prose">
            {c.intro.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <div className="prose__cta">
              <Link to="/contact" className="btn btn--gold">Get a free quote</Link>
              <a href={`tel:${site.phones[0].tel}`} className="btn btn--ghost">Call {site.phones[0].display}</a>
            </div>
          </div>
          <aside className="includes">
            <h2>What is included</h2>
            <ul>
              {c.includes.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      <section className="section section--panel">
        <div className="wrap">
          <div className="sec-head"><h2>Common questions</h2></div>
          <Faq items={c.faqs} />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2>Where we do this</h2></div>
          <p className="links-line">
            {site.areas.map((a) => (
              <Link key={a} to={areaPath(a.toLowerCase())}>{a}</Link>
            ))}
          </p>
          <div className="sec-head" style={{ marginTop: '3rem' }}><h2>Our other services</h2></div>
          <p className="links-line">
            {others.map((o) => (
              <Link key={o.slug} to={servicePath(o.slug)}>{o.name}</Link>
            ))}
          </p>
        </div>
      </section>
    </>
  );
}
