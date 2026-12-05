# Shield Electrical website

Astro static site, hosted on Firebase Hosting (project `shield-electrical-az`).
Design rules live in `DESIGN.md`. Content lives in `src/data/site.ts` (search for TODO).

- `npm run dev`: local preview
- `npm run build`: static build to `dist/`
- Push to `main`: GitHub Actions (keyless Workload Identity Federation) fetches photos and posts, builds and deploys to https://shield-electrical-az.web.app. A nightly rebuild turns new blog posts into pages.

Waiting on Jason: business hours, insurance, Shield's own Google reviews (`src/data/reviews.json` still holds placeholders, so ratings and the reviews section stay hidden), partner roles, job and owner photos, the official BBB seal code (`src/components/BbbSeal.astro`, hidden until pasted), careers benefits, the form, SMS and AI backends, and social links other than Instagram (empty links are not shown).
