// Injects the server-rendered app into built HTML files and inlines the
// stylesheet, so the first paint needs no extra request.
// Usage:
//   node scripts/prerender.mjs <html file> <ssr entry> [page]     one page
//   node scripts/prerender.mjs --all <dist dir> <ssr entry>       every page in PAGES (entry-server.tsx)
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const args = process.argv.slice(2)
const all = args[0] === '--all'
const entry = all ? args[2] : args[1]
const { render, PAGES } = await import(pathToFileURL(resolve(entry)).href)

function prerender(htmlPath, page) {
  let html = readFileSync(htmlPath, 'utf8')
  if (!html.includes('<div id="root"></div>')) throw new Error(`No empty #root in ${htmlPath}`)
  html = html.replace('<div id="root"></div>', `<div id="root">${render(page)}</div>`)

  // <link rel="stylesheet" href=".../assets/x.css"> → <style>…</style>
  html = html.replace(/<link rel="stylesheet"[^>]*href="[^"]*\/(assets\/[^"]+\.css)"[^>]*>/g, (tag, file) => {
    // assets/ sits at the dist root, whatever the page's folder depth
    let dir = dirname(htmlPath)
    while (!existsSync(join(dir, file)) && dirname(dir) !== dir) dir = dirname(dir)
    const path = join(dir, file)
    return existsSync(path) ? `<style>${readFileSync(path, 'utf8')}</style>` : tag
  })

  writeFileSync(htmlPath, html)
  console.log(`prerendered ${htmlPath}`)
}

if (all) {
  for (const [file, page] of PAGES) prerender(join(args[1], file), page)
} else {
  prerender(args[0], args[2] ?? 'home')
}
