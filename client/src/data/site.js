// ============================================================
//  SAARA CONTENT YAHAN SE BADLEGA
//  Naam, phone, rates, services, gallery: sab isi ek file mein hai.
//  Isko edit karo, website apne aap update ho jaayegi.
// ============================================================

export const site = {
  name: 'Gupta Elite Events',

  // ZAROORI: apni asli website ka address yahan likho (jab domain le lo).
  // Isi se sitemap, canonical link aur Google ka structured data banta hai.
  url: 'https://www.guptaeliteevents.com',
  // Google Search Console se milne wala verification code (khali chhod sakte ho)
  googleVerification: '',

  short: 'GE',
  tagline: 'Creating Celebrations Beyond Ordinary',

  // Logo files client/public/ folder mein rakhi hain.
  // logoFull = poora logo (hero, footer), logoMark = sirf GE monogram (navbar).
  logoFull: '/logo-full.webp',
  logoMark: '/logo-mark.webp',

  // Pehla number WhatsApp button par use hota hai.
  phones: [
    { display: '80771 45483', tel: '+918077145483' },
    { display: '97199 67281', tel: '+919719967281' },
    { display: '94101 35400', tel: '+919410135400' },
  ],
  whatsapp: '918077145483',
  email: '', // Email ho to yahan likho, nahi to khali chhodo.
  address: 'Dehradun, Uttarakhand', // Poora address ho to yahan likho.
  hours: 'Every day, 9 AM to 9 PM',

  // Social links abhi khali hain. Link daalte hi icons footer mein dikhne lagenge.
  social: {
    instagram: '',
    facebook: '',
    youtube: '',
  },

  areas: ['Dehradun', 'Mussoorie', 'Rishikesh', 'Haridwar', 'Roorkee', 'Vikasnagar'],
  experienceYears: 19,
};

export const services = [
  {
    slug: 'wedding-planner-dehradun',
    name: 'Wedding Planning',
    line: 'From the first roka to the last vidaai, one team handles every function.',
    detail:
      'Mehendi, haldi, sangeet, baraat, pheras and reception. We plan the venue, decor, food, music and guest comfort so your family can enjoy every ritual.',
  },
  {
    slug: 'engagement-and-reception-planner',
    name: 'Engagement and Reception',
    line: 'Elegant stages and evenings built around your two families.',
    detail:
      'Ring ceremonies, roka, sagai and reception dinners with stage design, lighting, floral work and a smooth guest flow.',
  },
  {
    slug: 'birthday-party-planner',
    name: 'Birthday and Anniversary',
    line: 'Intimate or grand, planned down to the last candle.',
    detail:
      'Themed birthdays, milestone celebrations and anniversary dinners with decoration, cake table, entertainment and catering.',
  },
  {
    slug: 'corporate-event-management',
    name: 'Corporate Events',
    line: 'Launches, annual days and conferences that run on time.',
    detail:
      'Product launches, dealer meets, award nights and team celebrations, with stage, sound, seating and hospitality managed end to end.',
  },
  {
    slug: 'terahvi-and-ceremony-arrangements',
    name: 'Terahvi and Family Ceremonies',
    line: 'Calm, respectful arrangements for important family occasions.',
    detail:
      'Terahvi, pooja, havan, kirtan and other religious or family ceremonies. We take care of seating, shamiyana, prasad and food so the family can focus on the day.',
  },
  {
    slug: 'event-decorators-dehradun',
    name: 'Decoration',
    line: 'Flowers, lights, mandaps and stages, booked on their own too.',
    detail:
      'Floral design, lighting, stage and mandap work, entrance gates and theme decor for weddings, parties and corporate events.',
  },
  {
    slug: 'event-catering-dehradun',
    name: 'Catering',
    line: 'Vegetarian and multi-cuisine menus for any guest count.',
    detail:
      'Menu planning, live counters, buffet or served meals, and a trained team on the day. Available with an event or on its own.',
  },
];

// RATES SIRF PLACEHOLDER HAIN. Apne asli rates se badal dena.
export const packages = [
  {
    name: 'Essential',
    price: '₹25,000',
    note: 'starting from',
    for: 'Birthdays, small functions and house ceremonies',
    items: [
      'Event planning and coordination',
      'Basic decoration and stage',
      'Up to 50 guests',
      'On-site team on the day',
    ],
  },
  {
    name: 'Signature',
    price: '₹1,50,000',
    note: 'starting from',
    for: 'Engagements, receptions and corporate events',
    featured: true,
    items: [
      'Full planning and vendor management',
      'Theme decoration with lighting',
      'Up to 250 guests',
      'Sound, DJ and anchor arrangement',
      'Catering coordination',
    ],
  },
  {
    name: 'Royal',
    price: 'Custom',
    note: 'quoted after consultation',
    for: 'Weddings and multi-day celebrations',
    items: [
      'Every function planned together',
      'Premium floral and mandap design',
      'Guest hospitality and travel support',
      'Photography and video coordination',
      'A dedicated event manager',
    ],
  },
];

// Gallery: jab apni photos ho, unhe client/public/gallery/ mein rakho
// aur har item mein  src: '/gallery/photo1.jpg'  likh do.
export const gallery = [
  { title: 'Wedding stage', tall: true, src: '' },
  { title: 'Mehendi setup', src: '' },
  { title: 'Reception evening', src: '' },
  { title: 'Floral mandap', tall: true, src: '' },
  { title: 'Birthday decor', src: '' },
  { title: 'Corporate launch', src: '' },
  { title: 'Engagement ceremony', src: '' },
  { title: 'Table styling', tall: true, src: '' },
  { title: 'Lighting and entrance', src: '' },
];

export const eventTypes = [
  'Wedding',
  'Engagement',
  'Reception',
  'Birthday',
  'Anniversary',
  'Corporate Event',
  'Terahvi / Family Ceremony',
  'Decoration only',
  'Catering only',
  'Other',
];
