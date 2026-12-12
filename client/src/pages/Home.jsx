import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { site, services } from '../data/site.js';
import { servicePath, areaPath } from '../seo.js';
import Reveal from '../components/Reveal.jsx';
import Counter from '../components/Counter.jsx';
import ReviewList from '../components/ReviewList.jsx';
import { api } from '../api.js';

export default function Home() {
  const [reviews, setReviews] = useState([]);
  useEffect(() => {
    api('/reviews').then((d) => setReviews(d.reviews.slice(0, 3))).catch(() => {});
  }, []);

  const wa = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent('Hello Gupta Elite Events, I would like to plan an event.')}`;

  return (
    <>
      <section className="hero">
        <div className="wrap hero__inner">
          <motion.div
            className="hero__logo"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <img src={site.logoFull} alt={`${site.name}: ${site.tagline}`} />
            <div className="hero__shine" style={{ '--logo-url': `url(${site.logoFull})` }} aria-hidden="true" />
          </motion.div>

          <motion.h1
            className="hero__sub"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.8 }}
          >
            Wedding planners, decorators and caterers in Dehradun. Weddings, engagements, birthdays, corporate events and family ceremonies, in Dehradun and nearby cities.
          </motion.h1>

          <motion.div
            className="hero__cta"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.8 }}
          >
            <Link to="/contact" className="btn btn--gold">Get a free quote</Link>
            <a href={wa} target="_blank" rel="noreferrer" className="btn btn--ghost">Chat on WhatsApp</a>
          </motion.div>
        </div>
        <span className="hero__scroll" aria-hidden="true" />
      </section>

      <section className="section">
        <div className="wrap intro">
          <Reveal>
            <div className="years gold-text">
              <Counter to={site.experienceYears} className="years__num" />
              <span className="years__plus">+</span>
            </div>
            <p className="years__label">years of family experience</p>
          </Reveal>
          <Reveal delay={0.15} className="intro__text">
            <h2>Planned by a family that has done this for generations of weddings.</h2>
            <p>
              Our work started with the late Mr. Gupta, who spent over {site.experienceYears} years organising weddings and
              family functions in Dehradun. Today the next generation carries it forward with the same care, and with fresh ideas.
            </p>
            <p>You get one team for the whole event, from the first meeting to the last guest leaving.</p>
            <p lang="hi">देहरादून में शादी, सगाई, जन्मदिन, कॉर्पोरेट इवेंट, डेकोरेशन और कैटरिंग के लिए गुप्ता एलीट इवेंट्स।</p>
            <Link to="/about" className="btn btn--ghost">Read our story</Link>
          </Reveal>
        </div>
      </section>

      <section className="section section--panel">
        <div className="wrap">
          <Reveal className="sec-head">
            <h2>Every kind of celebration</h2>
            <p>Weddings, birthdays, corporate events, Terahvi and more. If it is an occasion, we plan it.</p>
          </Reveal>
          <div className="rows">
            {services.map((s) => (
              <Link key={s.slug} to={servicePath(s.slug)} className="row row--link">
                <div className="row__head">
                  <span className="row__name">{s.name}</span>
                  <span className="row__line">{s.line}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {reviews.length > 0 && (
        <section className="section">
          <div className="wrap">
            <Reveal className="sec-head">
              <h2>Kind words from our clients</h2>
            </Reveal>
            <ReviewList reviews={reviews} />
            <p style={{ marginTop: '2rem' }}><Link to="/reviews" className="btn btn--ghost">Read all reviews</Link></p>
          </div>
        </section>
      )}

      <section className="section" id="areas">
        <div className="wrap">
          <Reveal className="sec-head">
            <h2>Where we work</h2>
            <p>Based in Dehradun. We travel to nearby cities for weddings and events.</p>
          </Reveal>
          <Reveal className="areas">
            {site.areas.map((a) => (
              <span key={a}><Link to={areaPath(a.toLowerCase())}>{a}</Link></span>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="cta-band">
        <Reveal className="wrap">
          <h2>Tell us the date. We will take care of the rest.</h2>
          <p>Call us or send an enquiry. We will get back to you with a plan and a quote.</p>
          <div className="cta-band__actions">
            <Link to="/contact" className="btn btn--gold">Send an enquiry</Link>
            <a href={`tel:${site.phones[0].tel}`} className="btn btn--ghost">Call {site.phones[0].display}</a>
          </div>
        </Reveal>
      </section>
    </>
  );
}
