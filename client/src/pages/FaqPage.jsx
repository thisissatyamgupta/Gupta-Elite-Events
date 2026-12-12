import { Link, useLocation } from 'react-router-dom';
import { site } from '../data/site.js';
import { generalFaqs } from '../data/seoContent.js';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Faq from '../components/Faq.jsx';

export default function FaqPage() {
  const { pathname } = useLocation();
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <Breadcrumbs path={pathname} />
          <h1>Questions we are often asked</h1>
          <p>About planning, pricing and booking. Hindi answers are below the English ones.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Faq items={generalFaqs} />
          <div className="sec-head" style={{ marginTop: '4rem' }}>
            <h2 lang="hi">हिंदी में</h2>
          </div>
          <div lang="hi">
            <Faq items={generalFaqs.map((f) => ({ q: f.hi.q, a: f.hi.a }))} />
          </div>
          <p className="prose__cta" style={{ marginTop: '3rem' }}>
            <Link to="/contact" className="btn btn--gold">Get a free quote</Link>
            <a href={`tel:${site.phones[0].tel}`} className="btn btn--ghost">Call {site.phones[0].display}</a>
          </p>
        </div>
      </section>
    </>
  );
}
