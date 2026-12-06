/* All site content in one place. Facts come from Jason's onboarding (Nov 30, 2026). */

export const company = {
  name: 'Shield Electrical',
  legal: 'Shield Electrical LLC',
  tagline: 'Find the real problem. Fix it right.',
  owner: 'Jason Kohlscheen',
  phone: '(480) 392 1001',
  tel: '+14803921001',
  email: 'jasonk@shieldelectrical.com',
  address: '2225 W Pecos Rd, Suite 2',
  city: 'Chandler, AZ 85224',
  roc: 'ROC #366080',
  hours: 'Mon to Fri, 7am to 5pm', /* TODO confirm hours with Jason */
  open: { days: [1, 2, 3, 4, 5], from: 7, to: 17 }, /* Arizona time, no daylight saving */
  experience: 11, /* combined years, from onboarding */
  customers: 'Hundreds of satisfied customers', /* Jason's Instagram bio stat, approved by Ben 2026-12-05 */
  site: 'https://shieldelectrical.com',
  instagram: 'https://www.instagram.com/shieldele/',
};

/* Owners, from onboarding. Roles for the partners are not confirmed, so they read "Partner". */
export const team = [
  { name: 'Jason Kohlscheen', role: 'Founder and President', slot: 'jason', note: 'Jason moved to Arizona with no job, no contacts and almost no money. He has since started three businesses and sold one. Shield is the one he answers the phone for.' },
  { name: 'Matthew Richards', role: 'Partner', slot: 'matthew', note: '' },
  { name: 'Spencer Richards', role: 'Partner', slot: 'spencer', note: '' },
];

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services/' },
  { label: 'About', href: '/about/' },
  { label: 'Service areas', href: '/service-areas/' },
  { label: 'Blog', href: '/blog/' },
  { label: 'FAQ', href: '/faq/' },
  { label: 'Careers', href: '/careers/' },
];

/* Real job photos only. Drop a URL or a /media path into src when Jason sends them; CI turns them into WebP.
   An empty src renders a labeled placeholder. No generated imagery. */
export const media: Record<string, { src: string; alt: string; need?: string }> = {
  commercial: { src: '', need: 'Commercial electrical room', alt: 'A commercial electrical room with switchgear cabinets and conduit' },
  residential: { src: '', need: 'Finished home lighting', alt: 'A modern Arizona living room lit by warm recessed lighting' },
  panel: { src: '', need: 'Panel upgrade, after', alt: 'A new 200 amp service panel on a stucco wall' },
  ev: { src: '', need: 'EV charger install', alt: 'A Level 2 EV charger mounted in a garage' },
  lighting: { src: '', need: 'Landscape lighting at dusk', alt: 'A desert modern home with landscape lighting at dusk' },
  crew: { src: '', need: 'Crew on a job', alt: 'Electricians pulling wire through a commercial ceiling' },
  before1: { src: '', need: 'Old panel, before', alt: 'An old 100 amp panel before the upgrade' },
  'panel-work': { src: '', need: 'Panel upgrade in progress', alt: 'An electrician installing breakers in a new 200 amp panel' },
  'ba-before': { src: '', need: 'Old panel, before', alt: 'An old rusted 100 amp panel with tangled wiring before the upgrade' },
  'ba-after': { src: '', need: 'New panel, after', alt: 'A new 200 amp panel with labeled breakers and neat wiring after the upgrade' },
  after1: { src: '', need: 'New panel, after', alt: 'A new 200 amp panel after the upgrade' },
  project1: { src: '', need: 'Office tenant improvement', alt: 'Office tenant improvement lighting and power' },
  project2: { src: '', need: '200 amp service upgrade', alt: 'A 200 amp service upgrade' },
  project3: { src: '', need: 'Whole home lighting', alt: 'Whole home recessed lighting' },
  project4: { src: '', need: 'Garage EV charger', alt: 'A Level 2 EV charger in a garage' },
  project5: { src: '', need: 'Warehouse power', alt: 'Warehouse equipment circuits and LED lighting' },
  project6: { src: '', need: 'Desert landscape lighting', alt: 'Low voltage landscape lighting at dusk' },
  field1: { src: '', need: 'Crew on a job site', alt: 'The Shield crew working on a job site' },
  field2: { src: '', need: 'Jason at a panel', alt: 'Jason working inside an electrical panel' },
  field3: { src: '', need: 'Trucks and gear', alt: 'Shield Electrical service trucks loaded with gear' },
  field4: { src: '', need: 'EV charger install', alt: 'An electrician mounting an EV charger in a garage' },
  field5: { src: '', need: 'Commercial wire pull', alt: 'Electricians pulling wire in a commercial ceiling' },
  jason: { src: '', need: 'Portrait of Jason', alt: 'Jason Kohlscheen, founder of Shield Electrical' },
  matthew: { src: '', need: 'Portrait of Matthew', alt: 'Matthew Richards, partner at Shield Electrical' },
  spencer: { src: '', need: 'Portrait of Spencer', alt: 'Spencer Richards, partner at Shield Electrical' },
  troubleshooting: { src: '', need: 'Testing a circuit', alt: 'An electrician in safety glasses testing a wall outlet with a multimeter' },
  circuits: { src: '', need: 'New outlet or circuit', alt: 'A new dedicated outlet installed for an appliance' },
  construction: { src: '', need: 'Rough in wiring', alt: 'Rough in wiring in the open framing of a new build' },
  'commercial-buildout': { src: '', need: 'Commercial build out', alt: 'An electrician on a step ladder fastening conduit to a strut rack in an office build out with bare metal stud walls' },
};

export type Service = {
  slug: string; n: string; title: string; short: string; lead: string; img: string;
  includes: string[]; specs: [string, string][]; faq: { q: string; a: string }[]; emergency?: boolean;
};

export const services: Service[] = [
  {
    slug: 'troubleshooting-repairs', n: '01', title: 'Troubleshooting and repairs', img: 'troubleshooting',
    short: 'Tripping breakers, dead outlets, flickering lights and power loss. We find the cause before we replace anything.',
    lead: 'A breaker that keeps tripping is a warning, not the problem. We test the circuit, find the cause and price the fix before we start.',
    includes: ['Breakers that keep tripping', 'Outlets and switches that stopped working', 'Flickering or dimming lights', 'Partial or full power loss', 'Warm switches and buzzing outlets', 'Faulty wiring and loose connections'],
    specs: [['First step', 'Find the cause before replacing parts'], ['Pricing', 'Quoted before any repair starts'], ['Testing', 'Fluke meters and circuit tracers'], ['When you are done', 'Tested, explained and cleaned up']],
    faq: [
      { q: 'My breaker keeps tripping. Do I just need a bigger breaker?', a: 'No. A breaker that keeps tripping is warning you about something, like an overloaded circuit, faulty wiring or a damaged appliance. A bigger breaker without checking the circuit can create a fire hazard.' },
      { q: 'Can you find the problem and give me a price before doing the work?', a: 'Yes, every time. We troubleshoot, show you what we found and give you a price. Nothing happens until you say yes.' },
    ],
  },
  {
    slug: 'residential', n: '02', title: 'Residential electrical', img: 'residential',
    short: 'Repairs, outlets, switches, lighting and upgrades for older homes, new homes, condos and rentals.',
    lead: 'One outlet or a list of fixes, small jobs get the same care as big ones. We show up when we say we will and leave the work area clean.',
    includes: ['Repairs and troubleshooting', 'Outlets and switches', 'Ceiling fans and fixtures', 'Smart switches and dimmers', 'Smoke and CO detectors', 'Home electrical upgrades'],
    specs: [['Pricing', 'Quoted before work starts'], ['Homes', 'Older, newer, condos and rentals'], ['Respect', 'Your home protected, work area cleaned'], ['After', 'We walk you through what we did']],
    faq: [
      { q: 'If an outlet still works, is it safe?', a: 'Not always. Outlets can have loose connections or damaged wiring and still work. Warm covers, buzzing or scorch marks mean it needs a look.' },
      { q: 'Is a small job worth a call?', a: 'Yes. Small problems are easier and cheaper to fix before they grow.' },
    ],
  },
  {
    slug: 'commercial', n: '03', title: 'Commercial electrical', img: 'commercial',
    short: 'Installations, repairs, tenant improvements, maintenance and build outs for shops and offices.',
    lead: 'We troubleshoot, repair and build out commercial spaces, and plan the work around how you operate.',
    includes: ['Tenant improvements', 'Commercial build outs', 'Repairs and troubleshooting', 'Lighting and LED upgrades', 'Dedicated equipment circuits', 'Ongoing maintenance'],
    specs: [['Spaces', 'Offices, shops and retail'], ['Pricing', 'Every job quoted'], ['Planning', 'Work scheduled around your business'], ['Materials', 'Square D, Siemens, Eaton and Leviton']],
    faq: [
      { q: 'Do you work on commercial build outs?', a: 'Yes. We handle tenant improvements and build outs, along with repairs and maintenance once you are open.' },
      { q: 'Can you plan around our hours?', a: 'Tell us how your business runs and we will plan the work and any shutdowns around it.' },
    ],
  },
  {
    slug: 'panel-upgrades', n: '04', title: 'Panel upgrades', img: 'panel-work',
    short: 'Panel replacements, service upgrades and breaker replacements when your home needs more capacity.',
    lead: 'Not every tripping breaker means a new panel. We check what your panel carries, then tell you honestly if you need an upgrade, a repair or nothing at all.',
    includes: ['Panel replacements', 'Service upgrades', 'Breaker replacements', 'More capacity for new appliances', 'Whole home surge protection', 'Generator connections and transfer switches'],
    specs: [['First step', 'Check the load before recommending anything'], ['Pricing', 'Quoted before work starts'], ['Equipment', 'Square D, Siemens and Eaton'], ['When you are done', 'Tested and walked through']],
    faq: [
      { q: 'How do I know if I need a panel upgrade?', a: 'Breakers that trip often, plans for an EV charger or a new large appliance are common reasons to check. Send a photo of your panel and we will tell you what we see.' },
      { q: 'Will you try to sell me a new panel?', a: 'No. If a repair fixes the problem, we will tell you. We recommend an upgrade only when your panel cannot carry what you need.' },
    ],
  },
  {
    slug: 'ev-charging', n: '05', title: 'EV charger installation', img: 'ev',
    short: 'Home and commercial EV chargers, with a check of your panel before we install.',
    lead: 'We check that your panel can carry a charger, then install it on its own circuit and test it with your car.',
    includes: ['Home Level 2 chargers', 'Commercial charging stations', 'Dedicated charger circuits', 'Panel capacity checks', 'Panel upgrades when needed', 'Charger outlets'],
    specs: [['First step', 'Check your panel capacity'], ['Homes and businesses', 'Residential and commercial'], ['Pricing', 'Quoted before work starts'], ['When you are done', 'Tested before we leave']],
    faq: [
      { q: 'Will my panel handle a charger?', a: 'Often it will. We check your panel first, and if it cannot carry a charger we explain your options before quoting anything.' },
      { q: 'Do you install commercial chargers?', a: 'Yes, for businesses as well as homes.' },
    ],
  },
  {
    slug: 'circuits-outlets', n: '06', title: 'Dedicated circuits and outlets', img: 'circuits',
    short: 'New circuits, appliance connections, extra outlets and specialty connections.',
    lead: 'New appliance, shop tools or a garage that needs more power? We add the circuit or outlet it needs so you stop overloading the ones you have.',
    includes: ['New dedicated circuits', 'Appliance connections', 'Additional outlets', 'Garage and shop power', 'Specialty connections', 'Surge protection'],
    specs: [['Why it matters', 'Stops overloaded circuits'], ['Pricing', 'Quoted before work starts'], ['Materials', 'Leviton devices, Southwire wire'], ['When you are done', 'Tested and labeled']],
    faq: [
      { q: 'Why does my breaker trip when two appliances run?', a: 'Often the circuit is carrying more than it was built for. A dedicated circuit for the big appliance is a common fix, after we confirm that is the cause.' },
    ],
  },
  {
    slug: 'lighting', n: '07', title: 'Lighting installation', img: 'lighting',
    short: 'Interior, exterior, recessed, LED and security lighting.',
    lead: 'Recessed, LED, exterior and security lighting for homes and businesses, plus the switches and sensors that control it.',
    includes: ['Recessed lighting', 'LED upgrades', 'Interior fixtures', 'Exterior and security lighting', 'Motion sensor lighting', 'Smart switches and dimmers'],
    specs: [['Inside and out', 'Interior and exterior'], ['Controls', 'Dimmers, smart switches and motion sensors'], ['Brands', 'Lutron and Leviton'], ['Pricing', 'Quoted before work starts']],
    faq: [
      { q: 'Are flickering lights a big deal?', a: 'Sometimes it is a loose bulb or a bad dimmer. If it keeps happening or affects several rooms, it can mean a loose connection or circuit problem and should be checked.' },
      { q: 'Do you install smart switches?', a: 'Yes, including Lutron and Leviton, set up and tested before we leave.' },
    ],
  },
  {
    slug: 'construction-remodels', n: '08', title: 'New construction and remodels', img: 'construction',
    short: 'Complete wiring, rough ins, finish work and installs for new builds and renovations.',
    lead: 'From the first rough in to the last switch plate, we wire new builds and remodels and keep the builder or homeowner informed the whole way.',
    includes: ['Complete wiring', 'Rough ins', 'Finish work', 'Panels and service for new builds', 'Lighting and fixture installs', 'Remodel and addition wiring'],
    specs: [['Projects', 'New builds and renovations'], ['Pricing', 'Every job quoted'], ['Communication', 'Kept informed at every stage'], ['Materials', 'Square D, Siemens, Eaton and Southwire']],
    faq: [
      { q: 'Do you work with builders and homeowners?', a: 'Both. We work with general contractors on new builds and directly with homeowners on remodels.' },
    ],
  },
];

/* Extras customers add to a visit */
export const addons = ['Surge protection', 'Whole home surge protectors', 'Smart switches and dimmers', 'Motion sensor lighting', 'Security and exterior lighting', 'Smoke and CO detectors', 'Electrical safety evaluations', 'Generator connections and transfer switches'];

/* How a service call works, from the onboarding journey */
export const steps = [
  { t: 'You reach out', d: 'Call, text or send the form. A photo helps.' },
  { t: 'We ask the right questions', d: 'We learn about the problem and set a time that fits your schedule.' },
  { t: 'We find the cause', d: 'We troubleshoot, explain what we found and give you a price before any repair.' },
  { t: 'We fix it right', d: 'Once you approve, we fix it, test it, clean up and walk you through it.' },
  { t: 'We follow up', d: 'We check that everything is still working.' },
];

/* What customers say, in their own words (from onboarding). "Sound familiar?" shows the first 6 */
export const problems = [
  { q: 'My breaker keeps tripping and I cannot figure out why.', a: 'It is a warning. We find out what it is warning you about.' },
  { q: 'My lights keep flickering.', a: 'Sometimes it is simple. When it keeps happening, it needs a look.' },
  { q: 'The lights dim every time the AC kicks on.', a: 'A small dip can be normal. A big or growing one is worth checking.' },
  { q: 'An outlet stopped working, or it feels warm.', a: 'Working is not the same as safe. We check the connection behind it.' },
  { q: 'The bathroom outlet keeps shutting off.', a: 'That outlet is reacting to something. We find out what.' },
  { q: 'Half the house lost power, but nothing looks tripped.', a: 'Partial power loss has a cause we can trace. We start at the panel.' },
  { q: 'I want an EV charger. Can my panel handle it?', a: 'We check your panel first, so you know before you buy.' },
  { q: 'The house is older and I am not sure the wiring is safe.', a: 'We look at what you have and tell you plainly what needs work.' },
  { q: 'I do not want a small problem turning into something bigger.', a: 'Neither do we. Small jobs get the same care as big ones.' },
];

/* How every job goes: four standards, said as what you get */
export const promises = [
  { t: 'Only the work that fixes it', d: 'We find the cause and recommend what solves it. Nothing extra.' },
  { t: 'The price before we start', d: 'You see the number before any repair begins, so there are no surprises.' },
  { t: 'Small jobs get full care', d: 'One outlet gets the same attention as a full panel.' },
  { t: 'Your home left clean', d: 'We protect your space while we work and clean up before we go.' },
];

export const areas = ['Scottsdale', 'Paradise Valley', 'Phoenix', 'Fountain Hills', 'Cave Creek', 'Rio Verde', 'Anthem', 'Tempe', 'Chandler', 'Gilbert', 'Mesa', 'Peoria', 'Glendale', 'Gold Canyon', 'Coolidge'];

export const values = [
  { t: 'Integrity', d: 'Honest answers and only the work you need.' },
  { t: 'Transparency', d: 'The problem, the options and the price, before we start.' },
  { t: 'Safety first', d: 'Your family, property and business come before speed.' },
  { t: 'Quality workmanship', d: 'Every job done right, big or small.' },
  { t: 'Reliability', d: 'We show up when we say we will and follow through.' },
  { t: 'Respect for your property', d: 'We treat your space with care and leave it clean.' },
  { t: 'Accountability', d: 'We own the work we do and the calls we make.' },
  { t: 'Always learning', d: 'We stay current on codes, tools and technology.' },
];

export const faqGroups = [
  { g: 'Pricing and booking', items: [
    { q: 'How much do you charge to come out and look at a problem?', a: 'Every job is quoted. When you call or text, we ask about the problem and explain how the service call works before we schedule. We never quote a repair before we know the cause.' },
    { q: 'How soon can you get someone out?', a: 'It depends on the day and the problem. Call or text and we will give you the earliest time we can come.' },
    { q: 'Can you find the problem and give me a price before doing the work?', a: 'Yes, every time. We troubleshoot, explain what we found and give you a price. Nothing happens until you approve it.' },
    { q: 'Will you try to sell me work I do not need?', a: 'No. We recommend only the work that fixes the cause, and explain your options when there is more than one.' },
  ]},
  { g: 'Licensing and safety', items: [
    { q: 'Are you licensed?', a: `Yes. Shield Electrical LLC is a licensed Arizona electrical contractor, ROC #366080. You can check it on the Arizona Registrar of Contractors website.` },
    { q: 'Should I try to fix it myself?', a: 'Resetting a breaker once is fine. Anything inside the panel or near live wiring needs a licensed electrician. A fix that misses the real cause can create a fire hazard.' },
  ]},
  { g: 'Common myths', items: [
    { q: 'My breaker keeps tripping. Do I just need a bigger breaker?', a: 'No. A breaker that keeps tripping may be warning you about an overloaded circuit, faulty wiring or a damaged appliance. A bigger breaker without checking the circuit can create a serious fire hazard.', more: '/blog/why-does-my-breaker-keep-tripping/' },
    { q: 'If the outlet still works, is it safe?', a: 'Not always. Outlets can have loose connections or damaged wiring and still work.', more: '/blog/warm-outlet-or-switch-when-to-worry/' },
    { q: 'Are flickering lights a big deal?', a: 'Occasional flickering can have a simple cause. If it keeps happening or spreads across rooms, it may mean a loose connection or circuit problem.', more: '/blog/flickering-lights-when-to-worry/' },
    { q: 'Which warning signs should I not ignore?', a: 'Flickering lights, buzzing outlets, warm switches and breakers that keep tripping. Each can have a simple cause, but get it checked before it gets worse.' },
    { q: 'Is the cheapest electrician the best deal?', a: 'Price matters, but a repair that misses the cause costs more when the problem comes back. Ask how they will find the cause, and get the price before the work starts.' },
  ]},
];

export const roles = [
  { t: 'Journeyman electrician', type: 'Full time', d: 'Lead residential and light commercial jobs, mentor apprentices and keep job sites clean.', req: ['Arizona journeyman experience', 'Valid driver license', 'Own hand tools'] },
  { t: 'Apprentice electrician', type: 'Full time', d: 'Learn the trade on real jobs alongside experienced electricians.', req: ['Willing to learn', 'Reliable transportation', 'Enrolled or ready to enroll in an apprenticeship'] },
  { t: 'Service technician', type: 'Full time', d: 'Run service calls, troubleshoot and explain repairs to homeowners.', req: ['Troubleshooting experience', 'Clear communication', 'Valid driver license'] },
];
/* Jason to confirm roles, pay ranges and benefits */


export const projects = [
  { slug: 'p1', title: 'Troubleshooting and repairs', city: '', scope: 'Repairs', img: 'troubleshooting', spec: '', service: 'troubleshooting-repairs' },
  { slug: 'p2', title: 'Panel upgrade', city: '', scope: 'Panels', img: 'ba-after', spec: '', service: 'panel-upgrades' },
  { slug: 'p3', title: 'Lighting installation', city: '', scope: 'Lighting', img: 'lighting', spec: '', service: 'lighting' },
  { slug: 'p4', title: 'EV charger installation', city: '', scope: 'EV charging', img: 'ev', spec: '', service: 'ev-charging' },
  { slug: 'p5', title: 'Commercial build out', city: '', scope: 'Commercial', img: 'commercial-buildout', spec: '', service: 'commercial' },
  { slug: 'p6', title: 'New construction', city: '', scope: 'Construction', img: 'construction', spec: '', service: 'construction-remodels' },
];
/* Real Shield jobs only. Titles describe the slot; add city and detail once Jason sends the job.
   Shown as Our work on the Services page; service = the service page each photo opens. */

export const socials = [
  { key: 'google', label: 'Google Business Profile', href: '' },
  { key: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/shieldele/' },
  { key: 'facebook', label: 'Facebook', href: '' },
  { key: 'youtube', label: 'YouTube', href: '' },
  { key: 'tiktok', label: 'TikTok', href: '' },
  { key: 'x', label: 'X', href: '' },
  { key: 'houzz', label: 'Houzz', href: '' },
];
