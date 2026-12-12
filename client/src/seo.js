// Search engines aur AI assistants ke liye: page titles, descriptions, structured data,
// sitemap, robots.txt, llms.txt. Browser aur build-time prerender dono yahi file use karte hain.
import { site, services } from './data/site.js';
import { serviceContent, areaContent, generalFaqs } from './data/seoContent.js';

// Build ke time SITE_URL environment variable se bhi address de sakte ho.
export const siteUrl = () =>
  ((typeof process !== 'undefined' && process.env && process.env.SITE_URL) || site.url).replace(/\/$/, '');
export const abs = (p = '/') => siteUrl() + p;

export const servicePath = (slug) => `/services/${slug}`;
export const areaPath = (slug) => `/event-planner-in-${slug}`;

const home = {
  title: 'Gupta Elite Events | Wedding Planner, Decorator & Caterer in Dehradun',
  description:
    'Family-run event planners in Dehradun with 19+ years of experience. Weddings, engagements, birthdays, corporate events, decoration and catering in Dehradun, Mussoorie, Rishikesh and Haridwar.',
};

const staticPages = {
  '/': home,
  '/about': {
    title: 'About Gupta Elite Events | Family Event Planners in Dehradun',
    description:
      'Gupta Elite Events is a family business in Dehradun. Our family has organised weddings and functions for more than 19 years. Meet the team behind your celebration.',
  },
  '/services': {
    title: 'Event Services in Dehradun | Wedding, Decoration, Catering',
    description:
      'Wedding planning, engagement and reception, birthdays, corporate events, Terahvi and ceremonies, decoration and catering in Dehradun and nearby cities.',
  },
  '/packages': {
    title: 'Event Packages and Pricing in Dehradun | Gupta Elite Events',
    description:
      'See starting packages for birthdays, engagements, receptions, corporate events and weddings in Dehradun. Final quotes depend on guests, venue and date.',
  },
  '/gallery': {
    title: 'Event Gallery | Weddings and Celebrations by Gupta Elite Events',
    description:
      'Photos and videos of weddings, engagements, birthdays and corporate events planned by Gupta Elite Events in Dehradun and nearby cities.',
  },
  '/reviews': {
    title: 'Client Reviews | Gupta Elite Events, Dehradun',
    description: 'Read what families and companies say about events planned by Gupta Elite Events in Dehradun.',
  },
  '/contact': {
    title: 'Contact Gupta Elite Events | Get a Free Quote in Dehradun',
    description:
      'Call or message Gupta Elite Events for a free quote on your wedding, party, corporate event, decoration or catering in Dehradun. Open every day, 9 AM to 9 PM.',
  },
  '/faq': {
    title: 'Event Planning FAQ | Gupta Elite Events, Dehradun',
    description:
      'Answers to common questions about event planning, decoration, catering, pricing and booking in Dehradun. Also in Hindi.',
  },
};

// Jin pages ko Google ke index mein jaana hai (sitemap bhi inhi se banta hai)
export function allRoutes() {
  const list = Object.entries(staticPages).map(([path, m]) => ({ path, ...m }));
  services.forEach((s) => {
    const c = serviceContent[s.slug];
    if (c) list.push({ path: servicePath(s.slug), title: c.title, description: c.description });
  });
  site.areas.forEach((a) => {
    const slug = a.toLowerCase();
    const c = areaContent[slug];
    if (c) list.push({ path: areaPath(slug), title: c.title, description: c.description });
  });
  return list;
}

export function metaFor(path) {
  const clean = path.replace(/\/$/, '') || '/';
  if (clean.startsWith('/admin')) return { title: 'Admin | Gupta Elite Events', description: '', noindex: true };
  const hit = allRoutes().find((r) => r.path === clean);
  return hit || { ...home, noindex: false };
}

// ---------- structured data (JSON-LD) ----------
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function businessLd() {
  const sameAs = Object.values(site.social).filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': abs('/#business'),
    name: site.name,
    slogan: site.tagline,
    description: home.description,
    url: abs('/'),
    logo: abs('/logo-full.webp'),
    image: abs('/og-image.jpg'),
    telephone: site.phones[0].tel,
    ...(site.email ? { email: site.email } : {}),
    address: { '@type': 'PostalAddress', addressLocality: 'Dehradun', addressRegion: 'Uttarakhand', addressCountry: 'IN' },
    areaServed: site.areas.map((name) => ({ '@type': 'City', name })),
    contactPoint: site.phones.map((p) => ({
      '@type': 'ContactPoint',
      telephone: p.tel,
      contactType: 'customer service',
      areaServed: 'IN',
      availableLanguage: ['English', 'Hindi'],
    })),
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: DAYS, opens: '09:00', closes: '21:00' }],
    ...(sameAs.length ? { sameAs } : {}),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Event services',
      itemListElement: services.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.name, url: abs(servicePath(s.slug)) },
      })),
    },
  };
}

const faqLd = (faqs) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export const crumbs = (path) => {
  const clean = path.replace(/\/$/, '') || '/';
  const trail = [{ name: 'Home', path: '/' }];
  if (clean.startsWith('/services/')) {
    const s = services.find((x) => servicePath(x.slug) === clean);
    trail.push({ name: 'Services', path: '/services' }, { name: s?.name || 'Service', path: clean });
  } else if (clean.startsWith('/event-planner-in-')) {
    const a = areaContent[clean.replace('/event-planner-in-', '')];
    trail.push({ name: 'Areas we serve', path: '/#areas' }, { name: a?.name || 'Area', path: clean });
  } else if (clean !== '/') {
    const m = staticPages[clean];
    trail.push({ name: (m?.title || clean).split('|')[0].trim(), path: clean });
  }
  return trail;
};

const breadcrumbLd = (path) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs(path).map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })),
});

export function jsonLdFor(path) {
  const clean = path.replace(/\/$/, '') || '/';
  const out = [businessLd()];
  if (clean === '/') {
    out.push({ '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: abs('/') });
    return out;
  }
  out.push(breadcrumbLd(clean));
  if (clean === '/faq') {
    out.push(faqLd([...generalFaqs.map((f) => ({ q: f.q, a: f.a })), ...generalFaqs.map((f) => ({ q: f.hi.q, a: f.hi.a }))]));
  }
  const s = services.find((x) => servicePath(x.slug) === clean);
  if (s) {
    const c = serviceContent[s.slug];
    out.push({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: c.h1,
      description: c.description,
      url: abs(clean),
      provider: { '@id': abs('/#business') },
      areaServed: site.areas.map((name) => ({ '@type': 'City', name })),
    });
    out.push(faqLd(c.faqs));
  }
  if (clean.startsWith('/event-planner-in-')) {
    const a = areaContent[clean.replace('/event-planner-in-', '')];
    if (a) {
      out.push({
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: a.h1,
        description: a.description,
        url: abs(clean),
        provider: { '@id': abs('/#business') },
        areaServed: { '@type': 'City', name: a.name },
      });
      out.push(faqLd(a.faqs));
    }
  }
  return out;
}

// ---------- files for crawlers ----------
export function buildSitemap() {
  const day = new Date().toISOString().slice(0, 10);
  const urls = allRoutes()
    .map((r) => `  <url><loc>${abs(r.path)}</loc><lastmod>${day}</lastmod></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

// Search engines aur AI assistants ke crawlers ko jaan-boojhkar ijazat di gayi hai.
export function buildRobots() {
  const bots = ['*', 'Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended'];
  return `${bots.map((b) => `User-agent: ${b}`).join('\n')}\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${abs('/sitemap.xml')}\n`;
}

// llms.txt: AI assistants ke liye business ka chhota, saaf saar
export function buildLlms() {
  const lines = [
    `# ${site.name}`,
    '',
    `> ${home.description}`,
    '',
    '## Services',
    ...services.map((s) => `- [${s.name}](${abs(servicePath(s.slug))}): ${s.line}`),
    '',
    '## Areas we serve',
    ...site.areas.map((a) => `- [${a}](${abs(areaPath(a.toLowerCase()))})`),
    '',
    '## Key pages',
    `- [About](${abs('/about')})`,
    `- [Packages and pricing](${abs('/packages')})`,
    `- [Gallery](${abs('/gallery')})`,
    `- [Reviews](${abs('/reviews')})`,
    `- [FAQ](${abs('/faq')})`,
    `- [Contact](${abs('/contact')})`,
    '',
    '## Contact',
    `- Phone: ${site.phones.map((p) => p.display).join(', ')}`,
    `- Hours: ${site.hours}`,
    `- Location: ${site.address}`,
    '',
  ];
  return lines.join('\n');
}
