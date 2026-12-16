/**
 * Seeds realistic demo sites so reviewers and first-time visitors always have
 * instant live examples (/s/demo-chai-house, /s/demo-glow-salon, /s/demo-care-clinic).
 */
const fs = require('fs');
const C = require('./catalog');
const R = require('./render');
const E = require('./engine');

const DEMO_PROFILES = [
  {
    slug: 'demo-chai-house',
    tpl: 'menu',
    views: 142,
    whatsappClicks: 38,
    qrScans: 27,
    profile: {
      industry: 'cafe',
      name: 'Sharma Chai House',
      city: 'Koregaon Park, Pune',
      address: 'Lane 5, Near Osho Garden, Koregaon Park, Pune',
      services: ['Coffee & Chai', 'Breakfast', 'Fresh Bakes'],
      vibe: 'warm',
      fulfillment: 'Walk-in & Local Delivery',
      special: ['Family run', 'Fair prices', 'Home-made / in-house'],
      signature: 'Kulhad Masala Chai',
      hours: 'Every day · 8 am – 10 pm',
      years: '5+ years',
      phone: '9822012345',
      notice: 'Monsoon Special: Free Bun Maska on orders above ₹199',
      products: C.cafe.starterItems
    }
  },
  {
    slug: 'demo-glow-salon',
    tpl: 'spotlight',
    views: 96,
    whatsappClicks: 24,
    qrScans: 14,
    profile: {
      industry: 'salon',
      name: 'Noor & Bloom Studio',
      city: 'Indiranagar, Bengaluru',
      address: '12th Main Road, HAL 2nd Stage, Indiranagar, Bengaluru',
      services: ['Haircut & Styling', 'Colour', 'Facial', 'Bridal Makeup'],
      vibe: 'modern',
      fulfillment: 'Walk-ins & Appointments',
      special: ['Women-led', 'Expert team', 'Hygiene first'],
      signature: 'Bridal Studio Makeup',
      hours: 'Tue–Sun · 11 am – 10 pm',
      years: '1–5 years',
      phone: '9845098765',
      products: C.salon.starterItems
    }
  },
  {
    slug: 'demo-care-clinic',
    tpl: 'classic',
    views: 78,
    whatsappClicks: 31,
    qrScans: 19,
    profile: {
      industry: 'clinic',
      name: 'Asha Family Clinic',
      city: 'Malviya Nagar, Jaipur',
      address: 'Sector 4, Main Market Road, Malviya Nagar, Jaipur',
      services: ['General Checkup', 'Child Care', 'Dental', 'Home Visits'],
      vibe: 'modern',
      fulfillment: 'Studio + Home Visits',
      special: ['Expert team', 'Hygiene first', 'Fair prices'],
      signature: 'Same-day Family Consult',
      hours: 'Mon–Sat · 9 am – 9 pm',
      years: '5+ years',
      phone: '9829054321',
      products: C.clinic.starterItems
    }
  }
];

async function ensureDemos(db) {
  db.sites ||= {};
  let changed = false;
  for (const d of DEMO_PROFILES) {
    if (!db.sites[d.slug]) {
      const c = E.synthesizeLocalCopy(d.profile, 'warm');
      db.sites[d.slug] = {
        html: R(d.profile, c, { tpl: d.tpl, slug: d.slug }),
        tpl: d.tpl,
        at: Date.now(),
        name: d.profile.name,
        industry: d.profile.industry,
        city: d.profile.city,
        signature: d.profile.signature,
        phone: d.profile.phone,
        hours: d.profile.hours,
        profile: d.profile,
        copy: c,
        copySource: c.source,
        ownerToken: 'demo-' + d.slug,
        views: d.views,
        whatsappClicks: d.whatsappClicks,
        qrScans: d.qrScans,
        recentEvents: []
      };
      changed = true;
    }
  }
  return changed;
}

if (require.main === module) {
  (async () => {
    const db = { sessions: {}, sites: {} };
    await ensureDemos(db);
    fs.mkdirSync('data', { recursive: true });
    fs.writeFileSync('data/db.json', JSON.stringify(db));
    console.log('seeded', Object.keys(db.sites).join(', '));
  })();
}

module.exports = { ensureDemos, DEMO_PROFILES };
