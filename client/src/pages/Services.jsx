import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { services } from '../data/site.js';
import { servicePath } from '../seo.js';

export default function Services() {
  const [open, setOpen] = useState(services[0].slug);

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <h1>Services for every occasion</h1>
          <p>Tap a service to see what it includes.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="rows">
            {services.map((s) => {
              const isOpen = open === s.slug;
              return (
                <div key={s.slug} className={`row ${isOpen ? 'is-open' : ''}`}>
                  <button
                    className="row__head"
                    aria-expanded={isOpen}
                    aria-controls={`panel-${s.slug}`}
                    onClick={() => setOpen(isOpen ? null : s.slug)}
                  >
                    <span className="row__name">{s.name}</span>
                    <span className="row__line">{s.line}</span>
                    <span className="row__icon" aria-hidden="true" />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`panel-${s.slug}`}
                        className="row__body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
                      >
                        <div className="row__detail">
                          <p>{s.detail}</p>
                          <Link to={servicePath(s.slug)} className="btn btn--ghost">Read more about {s.name.toLowerCase()}</Link>
                          <Link to="/contact" className="btn btn--gold">Get a quote</Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
