// GitHub Pages receives only the distributable build. The shared URL fragment
// stays in the browser. Keep the same local key to keep existing links valid.
import { createCipheriv, randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'
import { build } from 'vite'

const keyFile = '.env.pages-key'
if (!existsSync(keyFile))
  writeFileSync(keyFile, randomBytes(16).toString('base64url'), { flag: 'wx', mode: 0o600 })
const key = Buffer.from(readFileSync(keyFile, 'utf8').trim(), 'base64url')
if (key.length !== 16) throw new Error('Incorrect link key length')
const prefix = '/japan-trip/'
const outDir = 'dist-pages'
await build({ base: prefix, build: { outDir, emptyOutDir: true } })
const modules = readdirSync(outDir + '/assets').filter((name) => name.endsWith('.js'))
if (modules.length !== 1) throw new Error('Recheck encryption for split chunks')
const path = outDir + '/assets/' + modules[0]
const iv = randomBytes(12)
const cipher = createCipheriv('aes-128-gcm', key, iv)
const sealed = Buffer.concat([iv, cipher.update(readFileSync(path)), cipher.final(), cipher.getAuthTag()])
function startPage(data) {
  const root = document.getElementById('root')
  const storage = 'winter26:link'
  const message = (title, body) => {
    const box = document.createElement('section')
    box.style.cssText = 'max-width:440px;margin:12vh auto;padding:24px;line-height:1.7'
    const heading = document.createElement('h1')
    heading.textContent = title
    box.append(heading, document.createElement('br'), document.createTextNode(body))
    root.replaceChildren(box)
  }
  async function openTrip() {
    let token = location.hash.slice(1)
    try {
      token ||= localStorage.getItem(storage)
    } catch {}
    if (!token || !/^[A-Za-z0-9_-]{22}$/.test(token)) {
      message(
        'Winter in Japan',
        'Open the complete link shared with you, including the part after #. No login is needed. 請開啟完整網址，包括 # 後面的部分，毋須登入。',
      )
      return
    }
    if (!window.crypto?.subtle) {
      message('Open in your browser', 'Please open the full HTTPS link in Safari, Chrome, Firefox or Edge.')
      return
    }
    const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
    const keyData = bytes(token.replaceAll('-', '+').replaceAll('_', '/') + '==')
    const key = await crypto.subtle.importKey('raw', keyData, 'AES-GCM', false, ['decrypt'])
    const packed = bytes(data)
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: packed.subarray(0, 12) },
      key,
      packed.subarray(12),
    )
    try {
      localStorage.setItem(storage, token)
    } catch {}
    if (!location.hash) history.replaceState(null, '', location.pathname + location.search + '#' + token)
    const entry = document.createElement('script')
    entry.type = 'module'
    entry.textContent = new TextDecoder().decode(plain)
    document.head.append(entry)
  }
  window.addEventListener('hashchange', () => location.reload())
  openTrip().catch(() =>
    message(
      'Please reopen the full link',
      'The link appears incomplete. Try the original link or scan the QR code. 請重新開啟完整連結或掃描 QR 碼。',
    ),
  )
}
writeFileSync(path, '(' + startPage.toString() + ')("' + sealed.toString('base64') + '")')
writeFileSync(outDir + '/.nojekyll', '')
