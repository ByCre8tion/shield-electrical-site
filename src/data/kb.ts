/* What the website assistant knows. Add onboarding answers, Instagram captions and video transcripts to `notes`. */
import { company, services, steps, faqGroups, areas, values } from './site';

export const notes: string[] = [
  'Owners: Jason Kohlscheen (Founder and President) with partners Matthew Richards and Spencer Richards. Shield Electrical LLC is a licensed Arizona electrical contractor, ROC #366080, serving homes and businesses from Scottsdale across the Valley, with its office in Chandler.',
  '11 years of combined experience and hundreds of satisfied customers. Every job is quoted before work starts. We find the actual cause before replacing parts and recommend only the work that is needed.',
  'Urgent problems: call and we will tell you how soon we can come. If anything is sparking, smoking or smells like burning, leave the area and call 911 first.',
  'Never promise a response time, a specific price, a guarantee or that work is permitted. Never recommend DIY work inside a panel.',
  'Hours: Monday to Friday, 7am to 5pm Arizona time.',
];

/* Customer safe facts from Jason's onboarding (Nov 30, 2026). Left out on purpose: competitors, the
   ideal client persona, and everything on the onboarding never list. */
export const onboarding: string[] = [
  'What Shield does: residential and commercial electrical service calls, troubleshooting, repairs and installations, from a dead outlet or a tripping breaker up to panel upgrades and larger improvements. Small service calls get the same care as big projects.',
  'Add ons: surge protection and whole home surge protectors, smart switches and dimmers, motion sensor lighting, security and exterior lighting, smoke and carbon monoxide detector installation, electrical safety evaluations, generator connections and transfer switches.',
  'Pricing: every job is quoted. We look at the problem, explain what we found and give the price before any work. We do not give repair prices without seeing the job, because the cause and the conditions decide the price.',
  'How a job goes: you call, text or message us about the problem. We ask questions to understand it, talk through scheduling and the service call, and you pick a time that works for you. We arrive at the scheduled time, find the cause, explain it and give recommendations and the price before any extra work. Once you approve, we do the work, test it, clean up, walk you through what was done and follow up afterwards to make sure everything works.',
  'Travel: we will travel more than 100 miles for the right job. The cities listed under service areas are where most work happens.',
  'Products we install: Square D, Siemens, Eaton, Leviton, Lutron and Southwire. Testing is done with professional meters and circuit tracers.',
  'What we believe: electrical service should solve the problem, not sell more work. Not every issue needs a major repair or an expensive upgrade. The first job is always finding the actual cause.',
  'Common myths: a breaker that keeps tripping does not need a bigger breaker, and putting one in without checking the circuit can create a fire hazard. An outlet that still works can still have a loose connection or damaged wiring. Lights that flicker now and then can be simple, but persistent or widespread flicker can mean a loose connection and should be checked.',
  'Instagram: @shieldele.',
  'What customers worry about: being overcharged, paying for a visit and then getting an expensive estimate, being pushed into repairs they do not need, someone inexperienced making it worse, and a small problem turning into a big one. What settles it: clear communication, upfront service call pricing expectations, plain explanations, a licensed contractor, and knowing what was found, what it needs, what it costs and the next steps before approving any work.',
  'What customers care about besides price: doing it once properly, speed, and being kept informed. Common words they use: "My breaker keeps tripping and I cannot figure out why", "I just need an electrician I can trust to come out and fix it right", "I do not want this small problem turning into something bigger".',
  'Mistakes we help customers avoid: ignoring warning signs like flickering lights, buzzing outlets, warm switches and breakers that keep tripping; attempting repairs from online videos; hiring only on the lowest price; and replacing parts without finding the actual problem.',
  'Jason moved to Arizona as a young man with no job, no contacts and little money, and has since started three businesses and sold one.',
  'Never criticize other electrical contractors, never exaggerate hazards or use scare tactics, never guarantee a system is completely safe or that a repair prevents every future problem, and never claim work is code compliant or permitted unless verified for that job.',
];

export const pages = [
  { label: 'Home', href: '/', about: 'overview, services, reviews, service areas' },
  { label: 'Services', href: '/services/', about: 'all eight services and add ons' },
  ...services.map((s) => ({ label: s.title, href: `/services/${s.slug}/`, about: s.short })),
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
  'FROM THE ONBOARDING:', ...onboarding,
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
  /* Added Dec 12 2026 from the onboarding document (Nov 30 2026), client facing parts only */
  { q: 'Why choose us', a: 'We find the actual cause before replacing anything, recommend only the work you need, explain the problem and the price before we start, and give a small service call the same care as a big job. We show up when we say, keep you informed and leave the work area clean.', k: 'why choose different difference better than other others special unique compare' },
  { q: 'Values', a: 'Integrity, quality workmanship, reliability and safety first. In practice that means honest recommendations, showing up when promised, explaining options and pricing before moving forward, and standing behind the work.', k: 'values value stand for believe belief mission integrity honest honesty transparency accountability' },
  { q: 'Trust', a: 'Fair question when someone is coming into your home. Shield is a licensed Arizona electrical contractor, ROC #366080. We explain what we found, what it needs and what it costs before any work, and you decide.', k: 'trust trustworthy reliable legit legitimate scam reviews proof qualified experienced upsell sell oversell unnecessary overcharge overcharged' },
  { q: 'Generator', a: 'Yes. We handle generator connections and transfer switches, quoted after we look at your panel and what you want the generator to run. [Schedule service](/contact/).', k: 'generator transfer switch backup power outage standby portable' },
  { q: 'Add ons', a: 'Along with repairs and installs we add surge protection and whole home surge protectors, smart switches and dimmers, motion sensor and security lighting, smoke and carbon monoxide detectors, generator connections and transfer switches, and electrical safety evaluations.', k: 'surge protector protection whole home generator transfer switch smoke carbon monoxide detector detectors safety evaluation inspection add ons extras' },
  { q: 'Safety check', a: 'Yes. We do electrical safety evaluations, a good idea for an older home, a new purchase or anything that just does not seem right. We tell you what we find and what, if anything, needs attention.', k: 'safety evaluation inspection check inspect older home buying house safe wiring' },
  { q: 'Brands', a: 'We install trusted brands like Square D, Siemens, Eaton, Leviton, Lutron and Southwire, and test with professional meters and circuit tracers.', k: 'brand brands products materials parts square siemens eaton leviton lutron southwire equipment tools' },
  { q: 'Experience', a: 'Shield is run by Jason Kohlscheen, Founder and President, with partners Matthew and Spencer Richards. Together the team has 11 years of combined experience and hundreds of satisfied customers.', k: 'experience years how long owner owners who team jason matthew spencer partners founder president company own run' },
  { q: 'After the job', a: 'Once you approve the work we do it, test it, clean up, walk you through what was done and follow up afterwards to make sure everything is working. You can call us again whenever something else comes up.', k: 'after done finish finished clean cleanup test follow walkthrough payment complete' },
  { q: 'Guarantee', a: 'We stand behind our work, but no honest electrician can promise a system will never have another problem. What we can promise is a proper diagnosis, an honest recommendation and the work done right.', k: 'guarantee guaranteed warranty promise safe forever never again' },
  { q: 'Jason', a: 'Jason moved to Arizona as a young man with no job, no contacts and little money. He has since started three businesses and sold one, and runs Shield with partners Matthew and Spencer Richards.', k: 'jason story founder background personal arizona moved' },
  { q: 'Instagram', a: 'Follow along on Instagram at @shieldele.', k: 'instagram social follow ig facebook' },
];
