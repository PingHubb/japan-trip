import React, { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import list from './packing.json'
const en = [
  'Check rentals for jackets, pants, gloves, goggles and helmets. Bring missing gear.',
  'Install Ping’s eSIM. Keep data roaming off until Japan.',
  'SPF 50+ sunscreen and SPF lip balm for both',
  'Passport, credit cards, yen and coins',
  'Visit Japan Web QR screenshot and paper backup',
  'Phone, cable, power bank (cabin only) and earphones',
  'Top up Suica or PASMO for the separate Azusa base fare',
  '2 sets of thermal layers',
  'Underwear',
  'Socks',
  '4 tops or sweaters and 2 pairs of trousers',
  'Down jacket or fleece and waterproof shell',
  'Wear waterproof shoes and pack slippers',
  'Sleepwear for The Phat Packers',
  'Ski jacket and pants',
  'Hip and knee protection',
  'Ski goggles',
  'Face cover, 2 pairs of ski socks, gloves and beanie',
  'Sunscreen, moisturiser, B5+, lip balm and face masks',
  'Personal items',
  'Razor and shaving supplies',
  'Nail clippers',
  'Cotton buds',
  'Regular medicines, pain relief, stomach medicine and blister plasters',
  'Passport, credit cards and yen',
  'Visit Japan Web QR screenshot and paper backup',
  'Physical SIM, APN sheet, pin and old SIM pouch. Insert on arrival.',
  'Phone, cable, power bank (cabin only) and earphones',
  '2 sets of thermal layers',
  '4 tops, 3 bottoms and 5 sets of underwear and socks',
  'Down jacket, waterproof shell and scarf',
  'Waterproof boots or trainers and slippers',
  'Sleepwear for The Phat Packers',
  '2 pairs of ski socks, beanie, gaiter and hair ties',
  'Sunscreen, moisturiser, lip balm, makeup and remover',
  'Regular medicines, personal supplies and plasters',
  '2 Type A adapters and a multi-port charger',
  '2 compact umbrellas, waterproof phone pouch and wet bags',
  'Toothbrushes and toothpaste for the lodge',
  'Laundry and dirty clothes bags. Ueno and Tsugaike have laundry.',
  'Hand warmers, wet wipes, tissues and snacks',
  'Leave room for souvenirs. Return limit is 20 kg each plus a personal item.',
  'Save outbound and return flight details',
  'Save Japanese addresses and numbers for all 3 hotels',
  'Azusa 83 has no QR. Prepare eki-net login and separate base fare.',
  'Save all 4 Tsugaike lift QR codes',
  'Save the Evergreen meeting point at the gondola base, 09:30',
  'Save UBCLINIC address for Dec 20 at 21:00',
  'Save travel insurance documents',
]
const groups = ['Before you go|出發前', 'Ping|平', 'Hung', 'Shared bag|共用', 'Offline copies|離線備份']
const group = (id) => ({ p: 1, h: 2, s: 3, o: 4 })[id.split('-')[0]] ?? 0
export function Packing({ t, zh, checks, setChecks, customPacking = [], setCustomPacking, notify }) {
  const [todo, filter] = useState(false)
  const [newLabel, setNewLabel] = useState('')
  const [newGroup, setNewGroup] = useState(3)
  const baseItems = list.map(([id, label, checked], i) => ({
    id,
    label: zh ? label : en[i],
    checked: checks[id] ?? checked,
    group: group(id),
    custom: false,
  }))
  const extraItems = customPacking.map((item) => ({
    ...item,
    checked: checks[item.id] ?? false,
    custom: true,
  }))
  const items = [...baseItems, ...extraItems]
  const n = items.filter((i) => i.checked).length

  function addItem(e) {
    e.preventDefault()
    const clean = newLabel.trim()
    if (!clean || !setCustomPacking) return
    const id = 'c-' + Date.now()
    setCustomPacking([...customPacking, { id, label: clean, group: Number(newGroup) }])
    setNewLabel('')
    notify?.('Added to packing list|已加入行李清單')
  }

  function removeItem(id) {
    if (!setCustomPacking) return
    setCustomPacking(customPacking.filter((item) => item.id !== id))
    notify?.('Item removed|已刪除項目')
  }

  return (
    <section className="sub packing">
      <div className="row">
        <h1>{t('Packing list|行李清單')}</h1>
        <strong>
          {n} / {items.length}
        </strong>
      </div>
      <progress max={items.length} value={n} />
      <div className="row">
        <p className="fine">
          {t('Started with your saved checkmarks. Edits stay on this device.|沿用原本剔號，更改會存喺本機。')}
        </p>
        <button className="btn" aria-pressed={todo} onClick={() => filter(!todo)}>
          {t(todo ? 'Show all|睇全部' : 'Unpacked only|只睇未執')}
        </button>
      </div>
      {setCustomPacking && (
        <form className="pack-add" onSubmit={addItem}>
          <input
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder={t('Add an item (e.g. hand warmers, charger)…|加自訂項目（例如：暖包、轉插頭）…')}
          />
          <select value={newGroup} onChange={(e) => setNewGroup(Number(e.target.value))} aria-label={t('Bag group|分類')}>
            {groups.map((name, i) => (
              <option key={i} value={i}>
                {t(name)}
              </option>
            ))}
          </select>
          <button className="btn pack-add-btn" disabled={!newLabel.trim()}>
            <Plus size={17} />
            {t('Add|加入')}
          </button>
        </form>
      )}
      <div className="packing-grid">
        {groups.map((name, i) => {
          const g = items.filter((item) => item.group === i),
            remaining = g.filter((item) => !item.checked)
          return (
            <section key={i}>
              <h3>
                {t(name)}
                <small>
                  {g.length - remaining.length} / {g.length}
                </small>
              </h3>
              {(todo ? remaining : g).map(({ id, label, checked, custom }) => (
                <div className="pack-row" key={id}>
                  <label className={checked ? 'checked' : ''}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => setChecks({ ...checks, [id]: !checked })}
                    />
                    {label}
                  </label>
                  {custom && (
                    <button
                      type="button"
                      className="pack-del"
                      aria-label={t('Delete|刪除') + ' ' + label}
                      onClick={() => removeItem(id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              ))}
              {!remaining.length && todo && <p>{t('All packed!|執齊晒！')}</p>}
            </section>
          )
        })}
      </div>
      <p>
        {t(
          'Save space · Leave the hair dryer, large toiletries and extra towels at home. The lodge provides one towel each.|慳位 · 唔使帶風筒、大支洗護用品同額外毛巾。旅館每人提供一條毛巾。',
        )}
      </p>
    </section>
  )
}
