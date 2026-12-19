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
      ...(data.edits && typeof data.edits === 'object' ? { edits: data.edits } : {}),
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
  allHotels = [],
  allPlacesList = [],
  cafeNotes = {},
  essentials = [],
  expenses = [],
  weatherText = '',
  nearbyNames = [],
  includeFullTrip = false,
  question = '',
  dateForDay,
  titleForDay,
  placeLabel,
  placeAreaLabel,
  statusLabel,
  t,
}) {
  const formatStop = (s, fullDetail = true) => {
    const via = s.via ? `｜交通：${t(s.via)}` : ''
    const st = statusLabel ? ` [${statusLabel(s.status)}]` : ''
    const head = `- ${s.time} (${s.zone || 'JST'}) ${t(s.title)}${st}｜地點：${placeLabel(s.place)}${via}`
    if (!fullDetail) return head
    const parts = [head]
    if (s.summary) parts.push(`  摘要：${t(s.summary)}`)
    if (s.detail) parts.push(`  詳情：${t(s.detail)}`)
    return parts.join('\n')
  }

  const formatDay = (idx) => {
    const list = days[idx] || []
    const lines = [
      `### 第 ${idx + 1} 日｜${dateForDay(idx)} · ${titleForDay(idx)}`,
      ...list.map((s) => formatStop(s, true)),
    ]
    if (notes[idx]) lines.push(`> 當日筆記：${notes[idx]}`)
    return lines.join('\n')
  }

  const sections = [
    '# 日本冬日之旅完整行程資料（平 & Hung，2 人｜2026 年 12 月 19–27 日）',
    '你係我哋（平同 Hung，共 2 人）嘅日本自由行專屬旅伴，請用簡潔、實用嘅香港廣東話回覆。',
    '## 重要飲食要求\n- **Hung 唔食牛**（包括牛肉、牛骨湯底、牛油／牛脂都唔食）。推介餐廳、翻譯餐牌或建議菜式時請務必特別標示邊啲無牛。',
  ]

  if (includeFullTrip) {
    if (allHotels.length) {
      sections.push(
        '## 全部住宿資料\n' +
          allHotels
            .map((h) => `- ${h.zhName}（${h.jpName}）｜地址：${h.jpAddr}｜備註：${t(h.note)}`)
            .join('\n'),
      )
    }
    if (essentials.length) {
      sections.push(
        '## 旅遊必備與票券注意事項\n' + essentials.map(([a, b]) => `- **${t(a)}**：${t(b)}`).join('\n'),
      )
    }
    if (weatherText) {
      sections.push(`## 當地天氣參考\n${weatherText}`)
    }
    sections.push(
      '## 完整 9 日行程（已包含最新揀好嘅方案、咖啡店同替換地點）\n' +
        days.map((_, i) => formatDay(i)).join('\n\n'),
    )
    if (Object.keys(cafeNotes).length) {
      sections.push(
        '## 動物咖啡店早前記錄時段與取消條款\n' +
          Object.entries(cafeNotes)
            .map(([id, lines]) => `- **${placeLabel(id)}**：${lines.map((l) => t(l)).join('；')}`)
            .join('\n'),
      )
    }
    if (allPlacesList.length) {
      sections.push(
        `## 全部儲存與備選地點清單（共 ${allPlacesList.length} 個，包括東京、栂池高原、白馬、松本及自訂地點）\n` +
          allPlacesList
            .map((p) => {
              const area = placeAreaLabel ? placeAreaLabel(p) : p.area
              const rating = p.rating ? ` ★${p.rating.toFixed(1)}` : ''
              return `- ${placeLabel(p.id)}（${area}${rating}）：${t(p.info)}`
            })
            .join('\n'),
      )
    }
    if (expenses.length) {
      sections.push(
        '## 目前已記錄支出\n' +
          expenses
            .map((x) => `- ${x.at} ${x.title}：¥${x.amount}（${x.payer === 'hung' ? 'Hung' : '平'}付，${x.split}）`)
            .join('\n'),
      )
    }
  } else {
    if (hotel) {
      sections.push(`## 當晚住宿\n${hotel.zhName}（${hotel.jpName}，${hotel.jpAddr}）`)
    }
    if (weatherText) {
      sections.push(`## 當地天氣參考\n${weatherText}`)
    }
    sections.push('## 今日完整行程詳情（已包含最新方案與替換地點）\n' + formatDay(d))
    if (nearbyNames.length) {
      sections.push(`## 附近名單備選餐廳／地點\n${nearbyNames.join('、')}`)
    }
  }

  sections.push(
    question.trim()
      ? `## 我而家想問\n${question.trim()}`
      : '收到以上完整資料後，請簡單確認你已記低所有細節；之後我會直接問你行程、交通、餐廳或者貼日文餐牌相畀你幫手！',
  )

  return sections.join('\n\n')
}
