import { Link } from 'react-router-dom';
import { site } from '../data/site.js';
import Reveal from '../components/Reveal.jsx';

const promises = [
  { t: 'One team, start to finish', p: 'Venue, decor, food, music and guest comfort are handled by one team, so you do not have to chase ten vendors.' },
  { t: 'Clear rates', p: 'You get a written quote before we begin. What we agree on is what you pay.' },
  { t: 'Family first', p: 'We treat your event the way we would treat our own family function: on time and with respect for every ritual.' },
];

export default function About() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <h1>A family business, now in its next chapter</h1>
          <p>{site.name} plans celebrations in Dehradun and across Uttarakhand.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap story">
          <Reveal className="story__text">
            <p>
              For over {site.experienceYears} years, the late Mr. Gupta organised weddings, receptions and family ceremonies across
              Dehradun. Families trusted him because he was present at every event and solved problems before guests noticed them.
            </p>
            <p>
              {site.name} continues that work. We have added modern decor, lighting and planning, but the way we work is the same:
              listen to the family, plan carefully and be there on the day.
            </p>
            <p>
              We handle weddings, engagements, birthdays, anniversaries, corporate events and religious ceremonies such as Terahvi.
              Big or small, every event gets the same attention.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <blockquote className="story__quote gold-text">{site.tagline}</blockquote>
          </Reveal>
        </div>
      </section>

      <section className="section section--panel">
        <div className="wrap">
          <Reveal className="sec-head">
            <h2>How we work</h2>
          </Reveal>
          <div className="promises">
            {promises.map((x, i) => (
              <Reveal key={x.t} delay={i * 0.1} className="promise">
                <h3>{x.t}</h3>
                <p>{x.p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="wrap">
          <h2>Planning an event?</h2>
          <p>Share your date and idea. We will respond with a plan.</p>
          <div className="cta-band__actions">
            <Link to="/contact" className="btn btn--gold">Get a free quote</Link>
          </div>
        </div>
      </section>
    </>
  );
}
