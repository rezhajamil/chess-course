// Checks the built app the way a phone uses it once installed: served from a
// subfolder address, then with the network switched off.
// Run after `npm run build`:  node scripts/check-offline.mjs
// Or against the published site:  node scripts/check-offline.mjs https://…/chess-course/
import { spawn } from 'node:child_process'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const PORT = 4199
const live = process.argv[2]
const URL = live ?? `http://localhost:${PORT}/catur/`
const server = live ? null : spawn('./node_modules/.bin/vite', ['preview', '--base', '/catur/', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' })
const browser = await chromium.launch()
try {
  const page = await (await browser.newContext()).newPage()
  for (let i = 0; ; i++) {
    try { await page.goto(URL); break } catch (e) { if (i > 40) throw e; await new Promise((r) => setTimeout(r, 250)) }
  }
  const manifest = await page.evaluate(async () => {
    const href = document.querySelector('link[rel=manifest]').href
    const m = await (await fetch(href)).json()
    const icons = await Promise.all(m.icons.map(async (i) => (await fetch(new URL(i.src, href))).status))
    return { start: new URL(m.start_url, href).href, scope: new URL(m.scope, href).href, icons, display: m.display }
  })
  assert.equal(manifest.start, URL, 'app opens at its own address')
  assert.equal(manifest.scope, URL)
  assert.equal(manifest.display, 'standalone')
  assert.deepEqual(manifest.icons, manifest.icons.map(() => 200), 'every icon loads')

  // Wait until the offline copy is stored and in control of the page.
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)

  await page.context().setOffline(true)
  await page.reload()
  await page.getByTestId('btn-training').click()
  await page.getByTestId('card-puzzles').click()
  await page.getByTestId('band-0').waitFor() // the puzzle set is a separate file
  const engine = await page.evaluate(() => new Promise((resolve) => {
    const w = new Worker('./stockfish/stockfish-19-lite-single.js')
    w.onmessage = (e) => { if (String(e.data).includes('uciok')) resolve('uciok') }
    w.onerror = (e) => resolve('error: ' + e.message)
    w.postMessage('uci')
    setTimeout(() => resolve('timeout'), 15000)
  }))
  assert.equal(engine, 'uciok', 'the chess engine starts without internet')
  console.log('OK: installable from a subfolder address; app, puzzles and engine work offline')
} finally {
  await browser.close()
  server?.kill()
}
