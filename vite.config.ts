import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readdirSync } from 'node:fs'

/** Génère sw.js avec la liste exacte des fichiers du build, pour le mode hors ligne. */
function serviceWorker(): Plugin {
  return {
    name: 'escale-sw',
    apply: 'build',
    generateBundle(_, bundle) {
      const files = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png']
      for (const name of readdirSync('public/photos')) if (name.endsWith('.jpg')) files.push('./photos/' + name)
      for (const name of Object.keys(bundle)) if (name !== 'index.html') files.push('./' + name)
      const html = Object.values(bundle).map((b) => ('code' in b ? b.code : String(b.source))).join('')
      const version = createHash('sha1').update('sw2' + files.join() + html).digest('hex').slice(0, 10)
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `const CACHE = 'escale-${version}'
const FILES = ${JSON.stringify(files)}
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('escale-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()))
})
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  e.respondWith(caches.match(e.request, { ignoreSearch: true, ignoreVary: true }).then((hit) =>
    hit || fetch(e.request).catch(() => e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
})
`,
      })
    },
  }
}

export default defineConfig({ base: './', plugins: [react(), serviceWorker()] })
