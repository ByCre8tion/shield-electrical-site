/* sitemap.xml: every public page, so Google finds and re-reads them. Built with the site, so a new
   service or blog post is listed on the next build. The editor and the live post shell stay out. */
import type { APIRoute } from 'astro';
import { services } from '../data/site';
import published from '../data/posts.json';
import starters from '../data/starter-posts.json';

export const GET: APIRoute = ({ site }) => {
  const today = new Date().toISOString().slice(0, 10);
  const posts = [...published, ...starters.filter((s) => !published.some((p) => p.slug === s.slug))].filter((p) => p.slug !== 'post');
  const pages: { path: string; lastmod?: string }[] = [
    { path: '/' }, { path: '/services/' }, ...services.map((s) => ({ path: `/services/${s.slug}/` })),
    { path: '/service-areas/' }, { path: '/about/' }, { path: '/faq/' },
    { path: '/blog/' }, ...posts.map((p) => ({ path: `/blog/${p.slug}/`, lastmod: p.updated ? new Date(p.updated).toISOString().slice(0, 10) : p.date })),
    { path: '/careers/' }, { path: '/contact/' },
  ];
  const urls = pages.map((p) => `  <url><loc>${new URL(p.path, site).href}</loc><lastmod>${p.lastmod || today}</lastmod></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
