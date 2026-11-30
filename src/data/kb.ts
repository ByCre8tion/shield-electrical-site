/* What the website assistant knows. Add onboarding answers, Instagram captions and video transcripts to `notes`. */
import { company, services, steps, faqGroups, areas, values } from './site';

export const notes: string[] = [
  'Owners: Jason Kohlscheen (Founder and President) with partners Matthew Richards and Spencer Richards. Shield Electrical LLC is a licensed Arizona electrical contractor, ROC #366080, serving homes and businesses from Scottsdale across the Valley, with its office in Chandler.',
  '11 years of combined experience. Every job is quoted before work starts. We find the actual cause before replacing parts and recommend only the work that is needed.',
  'Urgent problems: call and we will tell you how soon we can come. If anything is sparking, smoking or smells like burning, leave the area and call 911 first.',
  'Never promise a response time, a specific price, a guarantee or that work is permitted. Never recommend DIY work inside a panel.',
  'Hours: Monday to Friday, 7am to 5pm Arizona time.',
];

export const pages = [
  { label: 'Home', href: '/', about: 'overview, services, reviews, service areas' },
  { label: 'Services', href: '/services/', about: 'all eight services and add ons' },
  ...services.map((s) => ({ label: s.title, href: `/services/${s.slug}/`, about: s.short })),
  { label: 'Gallery', href: '/gallery/', about: 'photos of recent work' },
  { label: 'About', href: '/about/', about: 'Jason, Matthew and Spencer, and what we stand for' },
  { label: 'Service areas', href: '/service-areas/', about: 'cities served' },
  { label: 'Blog', href: '/blog/', about: 'guides and news on panels, chargers, lighting and safety' },
  { label: 'FAQ', href: '/faq/', about: 'pricing, booking, licensing and common myths' },
  { label: 'Careers', href: '/careers/', about: 'open roles and how to apply' },
  { label: 'Contact', href: '/contact/', about: 'schedule service, phone, address' },
];

const faqs = faqGroups.flatMap((g) => g.items);

export const brief = [
  `COMPANY: ${company.name}, ${company.address}, ${company.city}. Phone ${company.phone}. Email ${company.email}. Hours ${company.hours}.`,
  ...notes,
  'SERVICES:',
  ...services.map((s) => `- ${s.title}: ${s.lead} Includes: ${s.includes.join('; ')}. ${s.faq.map((f) => `Q: ${f.q} A: ${f.a}`).join(' ')}`),
  'PROCESS:', ...steps.map((s, i) => `${i + 1}. ${s.t}: ${s.d}`),
  `SERVICE AREAS: ${areas.join(', ')}.`,
  `VALUES: ${values.map((v) => `${v.t}: ${v.d}`).join(' ')}`,
  'FAQ:', ...faqs.map((f) => `Q: ${f.q} A: ${f.a}`),
  'PAGES:', ...pages.map((p) => `- ${p.label} (${p.href}): ${p.about}`),
].join('\n');

export const local = [
  { q: 'Urgent', a: `If anything is smoking, sparking or smells like burning, leave the area and call 911 first. For any other urgent problem, call us at ${company.phone} and we will tell you how soon we can come.`, k: 'emergency urgent smoke smoking spark sparking burning smell fire hot outage power out no power' },
  { q: 'Breaker', a: 'A breaker that keeps tripping is a warning about something on that circuit. We find the cause before replacing anything. See [Troubleshooting and repairs](/services/troubleshooting-repairs/).', k: 'breaker tripping trip trips keeps flicker flickering outlet dead not working buzzing warm repair troubleshoot' },
  { q: 'Panel', a: 'We check what your panel carries first, then tell you honestly whether you need an upgrade, a repair or nothing. See [Panel upgrades](/services/panel-upgrades/).', k: 'panel upgrade replace service amp 100 200 main capacity' },
  { q: 'EV', a: 'We install home and commercial EV chargers after checking your panel. See [EV charger installation](/services/ev-charging/).', k: 'ev charger charging tesla car electric vehicle 14 50 level 2' },
  { q: 'Lighting', a: 'We install recessed, LED, interior, exterior and security lighting, plus dimmers, smart switches and motion sensors. See [Lighting installation](/services/lighting/).', k: 'lighting lights recessed can led exterior security motion dimmer smart switch fixture' },
  { q: 'Commercial', a: 'We handle commercial installs, repairs, tenant improvements, maintenance and build outs. See [Commercial electrical](/services/commercial/).', k: 'commercial office business retail shop tenant improvement ti build out' },
  ...faqs.map((f) => ({ q: f.q, a: f.a, k: f.q })),
  { q: 'Quote', a: `The fastest way to a price is the form on the [Contact](/contact/) page, or call ${company.phone}. Every job is quoted before work starts.`, k: 'quote estimate price cost book schedule appointment' },
  { q: 'Areas', a: `We serve ${areas.slice(0, 8).join(', ')} and more. See [Service areas](/service-areas/).`, k: 'area areas serve city cities where location near' },
  { q: 'Careers', a: 'Open roles are on the [Careers](/careers/) page, where you can apply.', k: 'job jobs hiring career careers apprentice journeyman work apply' },
  { q: 'Hours', a: `We are open ${company.hours}. Call ${company.phone}.`, k: 'hours open close time today weekend' },
];
