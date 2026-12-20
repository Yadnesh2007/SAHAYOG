import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { SERVICES_CATALOG } from './src/data/servicesData.js'
import { NEIGHBORHOODS } from './src/utils/distance.js'
import {
  formatIsoDate,
  generateRobotsTxt,
  generateSitemapXml,
  resolveSiteUrlFromEnv,
  resolveSiteUrlFromRequest,
} from './src/utils/seoFiles.js'

function createSeoMiddleware() {
  return (req, res, next) => {
    const pathname = (req.url || '').split('?')[0]
    if (pathname !== '/sitemap.xml' && pathname !== '/robots.txt') {
      next()
      return
    }

    const siteUrl = resolveSiteUrlFromRequest(req, process.env)
    const lastmod = formatIsoDate(new Date())

    if (pathname === '/sitemap.xml') {
      const xml = generateSitemapXml({
        siteUrl,
        services: SERVICES_CATALOG,
        neighborhoods: NEIGHBORHOODS,
        lastmod,
      })
      res.statusCode = 200
      res.setHeader('Content-Type', 'application/xml; charset=utf-8')
      res.setHeader('Cache-Control', 'no-store')
      res.end(xml)
      return
    }

    const txt = generateRobotsTxt({ siteUrl })
    res.statusCode = 200
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.end(txt)
  }
}

function dynamicSeoFilesPlugin() {
  let outDir = 'dist'
  return {
    name: 'sahayog-dynamic-seo-files',
    configResolved(config) {
      outDir = config.build.outDir || 'dist'
    },
    configureServer(server) {
      server.middlewares.use(createSeoMiddleware())
    },
    configurePreviewServer(server) {
      server.middlewares.use(createSeoMiddleware())
    },
    writeBundle(options) {
      const targetDir = resolve(options.dir || outDir)
      const siteUrl = resolveSiteUrlFromEnv(process.env)
      const lastmod = formatIsoDate(new Date())

      mkdirSync(targetDir, { recursive: true })
      writeFileSync(
        resolve(targetDir, 'sitemap.xml'),
        generateSitemapXml({
          siteUrl,
          services: SERVICES_CATALOG,
          neighborhoods: NEIGHBORHOODS,
          lastmod,
        }),
        'utf8'
      )
      writeFileSync(
        resolve(targetDir, 'robots.txt'),
        generateRobotsTxt({ siteUrl }),
        'utf8'
      )
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), dynamicSeoFilesPlugin()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
})
