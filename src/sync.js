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

export function buildGeminiPrompt({
  d,
  days,
  notes = {},
  hotel,
  weatherText = '',
  nearbyNames = [],
  includeFullTrip = false,
  question = '',
  dateForDay,
  titleForDay,
  placeLabel,
  t,
}) {
  const formatDay = (idx) => {
    const list = days[idx] || []
    const lines = [
      `【第 ${idx + 1} 日｜${dateForDay(idx)} · ${titleForDay(idx)}】`,
      ...list.map((s) => {
        const via = s.via ? `（交通：${t(s.via)}）` : ''
        return `- ${s.time} ${t(s.title)}｜${placeLabel(s.place)}${via}`
      }),
    ]
    if (notes[idx]) lines.push(`當日筆記：${notes[idx]}`)
    return lines.join('\n')
  }

  const sections = [
    '你係我哋（平同 Hung，共 2 人）嘅日本自由行即時旅伴，請用簡潔、實用嘅香港廣東話回覆。',
    '重要飲食要求：Hung 唔食牛（包括牛肉、牛骨湯底、牛油／牛脂都唔食），推薦餐廳或翻譯餐牌時請特別留意並標示。',
  ]

  if (hotel) {
    sections.push(`當晚住宿：${hotel.zhName}（${hotel.jpName}，${hotel.jpAddr}）`)
  }
  if (weatherText) {
    sections.push(`當地天氣參考：${weatherText}`)
  }

  if (includeFullTrip) {
    sections.push('以下係我哋最新嘅完整 9 日行程（已包含最新揀好嘅方案／替換地點）：\n' + days.map((_, i) => formatDay(i)).join('\n\n'))
  } else {
    sections.push('以下係我哋今日最新行程（已包含我最新揀好嘅方案／替換地點）：\n' + formatDay(d))
  }

  if (nearbyNames.length) {
    sections.push(`我哋名單入面附近嘅備選餐廳／地點：${nearbyNames.join('、')}`)
  }

  sections.push(
    question.trim()
      ? `我而家想問：${question.trim()}`
      : '收到以上行程後，請簡單確認你已記低重點；我下一句會問問題或者貼日文餐牌相畀你幫手！',
  )

  return sections.join('\n\n')
}
