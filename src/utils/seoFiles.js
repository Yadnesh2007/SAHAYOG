// Pure ESM generator for dynamic sitemap.xml and robots.txt

export const DEFAULT_SITE_URL = 'https://sahayog-cooperative.example';

export const SUPPORTED_LANGUAGES = ['en', 'hi', 'mr'];

export const DEFAULT_DISALLOW_PATHS = ['/admin', '/worker', '/login', '/api/'];

const HOST_HEADER_PATTERN = /^[a-zA-Z0-9.-]+(?::\d{1,5})?$/;

/**
 * Validates and normalizes a base site URL, rejecting unsafe schemes or CRLF characters.
 */
export function normalizeSiteUrl(rawUrl, fallback = DEFAULT_SITE_URL) {
  if (typeof rawUrl !== 'string') return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed || /[\r\n]/.test(trimmed)) return fallback;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return fallback;
    }
    return `${parsed.protocol}//${parsed.host}${parsed.pathname.replace(/\/+$/, '')}`;
  } catch {
    return fallback;
  }
}

/**
 * Resolves the canonical site URL from environment variables with safe fallback.
 */
export function resolveSiteUrlFromEnv(env = typeof process !== 'undefined' ? process.env : {}) {
  if (!env) return DEFAULT_SITE_URL;
  return normalizeSiteUrl(env.SITE_URL || env.VITE_SITE_URL || env.APP_URL, DEFAULT_SITE_URL);
}

/**
 * Resolves the active request origin safely for dynamic dev/preview middleware responses.
 */
export function resolveSiteUrlFromRequest(req, env = typeof process !== 'undefined' ? process.env : {}) {
  const explicit = env?.SITE_URL || env?.VITE_SITE_URL;
  if (explicit) {
    return normalizeSiteUrl(explicit, DEFAULT_SITE_URL);
  }

  const headers = req?.headers || {};
  const rawHostHeader = String(headers['x-forwarded-host'] || headers.host || '')
    .split(',')[0]
    .trim();

  if (rawHostHeader && HOST_HEADER_PATTERN.test(rawHostHeader)) {
    const rawProtoHeader = String(headers['x-forwarded-proto'] || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    const isLocal = rawHostHeader.startsWith('localhost') || rawHostHeader.startsWith('127.0.0.1');
    const proto = rawProtoHeader === 'https' || rawProtoHeader === 'http'
      ? rawProtoHeader
      : isLocal
        ? 'http'
        : 'https';
    return normalizeSiteUrl(`${proto}://${rawHostHeader}`, DEFAULT_SITE_URL);
  }

  return resolveSiteUrlFromEnv(env);
}

/**
 * Escapes XML special characters for safe sitemap output.
 */
export function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

/**
 * Produces a lowercase URL-safe slug for dynamic service or locality entries.
 */
export function slugifySeoSegment(value) {
  return String(value ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Formats a Date or date-like string into W3C YYYY-MM-DD format.
 */
export function formatIsoDate(dateInput = new Date()) {
  const parsed = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  return parsed.toISOString().slice(0, 10);
}

/**
 * Builds structured sitemap URL entries from live service catalog and ward presets.
 */
export function buildSitemapEntries({
  siteUrl = DEFAULT_SITE_URL,
  services = [],
  neighborhoods = {},
  lastmod = formatIsoDate(),
} = {}) {
  const base = normalizeSiteUrl(siteUrl, DEFAULT_SITE_URL);
  const dateStr = formatIsoDate(lastmod);

  const langAlternates = [
    { hreflang: 'en', href: `${base}/` },
    { hreflang: 'hi', href: `${base}/?lang=hi` },
    { hreflang: 'mr', href: `${base}/?lang=mr` },
    { hreflang: 'x-default', href: `${base}/` },
  ];

  const entries = [
    {
      loc: `${base}/`,
      lastmod: dateStr,
      changefreq: 'daily',
      priority: '1.0',
      alternates: langAlternates,
    },
    {
      loc: `${base}/?lang=hi`,
      lastmod: dateStr,
      changefreq: 'weekly',
      priority: '0.9',
      alternates: langAlternates,
    },
    {
      loc: `${base}/?lang=mr`,
      lastmod: dateStr,
      changefreq: 'weekly',
      priority: '0.9',
      alternates: langAlternates,
    },
    {
      loc: `${base}/#dashboard-about`,
      lastmod: dateStr,
      changefreq: 'monthly',
      priority: '0.8',
    },
    {
      loc: `${base}/#dashboard-services`,
      lastmod: dateStr,
      changefreq: 'weekly',
      priority: '0.9',
    },
    {
      loc: `${base}/#dashboard-reviews`,
      lastmod: dateStr,
      changefreq: 'daily',
      priority: '0.8',
    },
    {
      loc: `${base}/#dashboard-faq`,
      lastmod: dateStr,
      changefreq: 'weekly',
      priority: '0.8',
    },
    {
      loc: `${base}/#dashboard-contact`,
      lastmod: dateStr,
      changefreq: 'monthly',
      priority: '0.8',
    },
  ];

  for (const service of services) {
    const slug = slugifySeoSegment(service?.name || service?.id);
    if (!slug) continue;
    entries.push({
      loc: `${base}/?service=${encodeURIComponent(slug)}`,
      lastmod: dateStr,
      changefreq: 'weekly',
      priority: '0.8',
    });
  }

  for (const key of Object.keys(neighborhoods || {})) {
    const slug = slugifySeoSegment(key);
    if (!slug) continue;
    entries.push({
      loc: `${base}/?ward=${encodeURIComponent(slug)}`,
      lastmod: dateStr,
      changefreq: 'weekly',
      priority: '0.7',
    });
  }

  return entries;
}

/**
 * Serializes sitemap entries into a standards-compliant XML document with hreflang links.
 */
export function generateSitemapXml(options = {}) {
  const entries = buildSitemapEntries(options);
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ];

  for (const entry of entries) {
    lines.push('  <url>');
    lines.push(`    <loc>${escapeXml(entry.loc)}</loc>`);
    if (entry.lastmod) {
      lines.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
    }
    if (entry.changefreq) {
      lines.push(`    <changefreq>${escapeXml(entry.changefreq)}</changefreq>`);
    }
    if (entry.priority) {
      lines.push(`    <priority>${escapeXml(entry.priority)}</priority>`);
    }
    if (Array.isArray(entry.alternates)) {
      for (const alt of entry.alternates) {
        lines.push(
          `    <xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang)}" href="${escapeXml(alt.href)}" />`
        );
      }
    }
    lines.push('  </url>');
  }

  lines.push('</urlset>');
  return `${lines.join('\n')}\n`;
}

/**
 * Generates a standards-compliant robots.txt with an absolute Sitemap directive.
 */
export function generateRobotsTxt({
  siteUrl = DEFAULT_SITE_URL,
  disallowPaths = DEFAULT_DISALLOW_PATHS,
} = {}) {
  const base = normalizeSiteUrl(siteUrl, DEFAULT_SITE_URL);
  const safeDisallows = disallowPaths
    .map((p) => String(p ?? '').trim())
    .filter((p) => p.startsWith('/') && !/[\r\n]/.test(p));

  const lines = [
    'User-agent: *',
    'Allow: /',
    ...safeDisallows.map((path) => `Disallow: ${path}`),
    '',
    `Sitemap: ${base}/sitemap.xml`,
  ];

  return `${lines.join('\n')}\n`;
}
