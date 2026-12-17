// Save a standalone copy for computers without access to either host.
// Keep this private. All itinerary details are embedded in the resulting file.
import { readFileSync, writeFileSync } from 'node:fs'
const read = (path) => readFileSync('dist' + path)
const image = (path) => {
  const type = { svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2', png: 'image/png' }[
    path.split('.').pop()
  ]
  if (!type) throw Error('Unknown file type ' + path)
  return 'data:' + type + ';base64,' + read(path).toString('base64')
}
const built = read('/index.html').toString()
const path = (pattern) => built.match(pattern)[1]
const css = read(path(/href="(\/assets\/[^"]+\.css)"/))
  .toString()
  .replace(/url\((\/[^)]+)\)/g, (_, file) => 'url(' + image(file) + ')')
const js = read(path(/src="(\/assets\/[^"]+\.js)"/))
  .toString()
  .replaceAll('"/fuji.svg"', () => JSON.stringify(image('/fuji.svg')))
  .replaceAll('</script', '<\\/script')
writeFileSync(
  process.argv[2] || 'Japan-Trip.offline.html',
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><title>Japan Trip · Offline</title><style>' +
    css +
    '</style></head><body><div id="root"></div><script type="module">' +
    js +
    '</script></body></html>',
  { mode: 0o600 },
)
