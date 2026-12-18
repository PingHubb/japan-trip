export function encodeTripSync(payload) {
  const json = JSON.stringify(payload)
  const bytes = new TextEncoder().encode(json)
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodeTripSync(raw = '') {
  if (!raw) return null
  try {
    const pad = raw.replace(/-/g, '+').replace(/_/g, '/')
    const padded = pad + '='.repeat((4 - (pad.length % 4)) % 4)
    const bin = atob(padded)
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
    const data = JSON.parse(new TextDecoder().decode(bytes))
    if (!data || typeof data !== 'object') return null
    return {
      plan: data.plan && typeof data.plan === 'object' ? data.plan : {},
      swaps: data.swaps && typeof data.swaps === 'object' ? data.swaps : {},
      extras: data.extras && typeof data.extras === 'object' ? data.extras : {},
      customPlaces: Array.isArray(data.customPlaces) ? data.customPlaces : [],
      expenses: Array.isArray(data.expenses) ? data.expenses : [],
    }
  } catch {
    return null
  }
}
