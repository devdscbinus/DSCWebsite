// /sitemap.xml: every indexable page. Static pages come from the files in src/pages
// (minus /assets); entries are the published ones the routes build, Profiles only when
// `indexable`. docs/ARCHITECTURE.md#seo
import type { APIRoute } from 'astro';
import { getPublished } from '../lib/content';
import { getArticles } from '../lib/articles';
import { getProjects } from '../lib/projects';
import { getPublications } from '../lib/research';
import { getDepartments, getPeople } from '../lib/people';
import { sitemapPaths, sitemapXml, staticRoutes } from '../lib/seo';

export const GET: APIRoute = async ({ site }) => {
  const pages = Object.keys(import.meta.glob('./**/*.astro'));
  const [events, articles, projects, publications, departments, people] = await Promise.all([
    getPublished('events'),
    getArticles(),
    getProjects(),
    getPublications(),
    getDepartments(),
    getPeople(),
  ]);
  const paths = sitemapPaths(staticRoutes(pages), {
    events,
    articles,
    projects,
    publications,
    departments,
    people,
  });
  return new Response(sitemapXml(paths, site!), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
