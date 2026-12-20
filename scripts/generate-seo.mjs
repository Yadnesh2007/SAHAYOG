import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SERVICES_CATALOG } from '../src/data/servicesData.js';
import { NEIGHBORHOODS } from '../src/utils/distance.js';
import {
  formatIsoDate,
  generateRobotsTxt,
  generateSitemapXml,
  resolveSiteUrlFromEnv,
} from '../src/utils/seoFiles.js';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = resolve(rootDir, 'public');

const siteUrl = resolveSiteUrlFromEnv(process.env);
const lastmod = formatIsoDate(new Date());

const sitemapXml = generateSitemapXml({
  siteUrl,
  services: SERVICES_CATALOG,
  neighborhoods: NEIGHBORHOODS,
  lastmod,
});

const robotsTxt = generateRobotsTxt({ siteUrl });

mkdirSync(publicDir, { recursive: true });
writeFileSync(resolve(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
writeFileSync(resolve(publicDir, 'robots.txt'), robotsTxt, 'utf8');

console.log(`Generated public/sitemap.xml and public/robots.txt for ${siteUrl} (lastmod: ${lastmod})`);
