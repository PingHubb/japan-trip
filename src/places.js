import coords from './coordinates.json' with { type: 'json' }

// IDs 1–40 preserve the exact order and Google Maps place IDs of the saved list.
const saved = [
  [
    'Tokyu Plaza Shibuya',
    'Shibuya',
    'shop',
    3.9,
    'MUSINSA pop-up, 4F through Dec 27. Pair with Shibuya 109.|MUSINSA 期間店在 4 樓，開到 27 號。可以順路行埋 109。',
  ],
  [
    '純手打ち 麺と未来',
    'Shimokitazawa',
    'food',
    4,
    'Handmade ramen near the station. Choose this or Pizza Piu for lunch.|下北澤手打拉麵，同 Pizza Piu 二揀一。',
  ],
  [
    'Ramen MAIKAGURA',
    'Chitose-Funabashi',
    'food',
    4.2,
    'Take the Odakyu line from Shinjuku. Allow time for a detour west.|新宿搭小田急線到千歲船橋，要預時間轉去西面。',
  ],
  [
    '焼肉 禄 -ROKU-',
    'Roppongi',
    'food',
    4.8,
    'Beef only. Already ruled out for Hung.|全牛，Hung 唔食牛，已排除。',
  ],
  [
    'OS Drug 上野店',
    'Ueno',
    'shop',
    3.8,
    'Drugstore near the hotel. Pick up travel-size toiletries here.|酒店附近藥妝，補給旅行裝用品。',
  ],
  [
    '喜楽',
    'Tsugaike',
    'food',
    4.5,
    'A nearby dinner option after skiing. Check opening hours with the lodge.|滑雪後可以嚟食飯，先問旅館有冇開。',
  ],
  [
    'Tsugaike Park',
    'Tsugaike',
    'food',
    4,
    'Hung’s ski-area cafeteria pin. Check the lunch break with your instructor.|Hung 記低嘅雪場飯堂，先問教練午餐時間。',
  ],
  [
    'らぁ麺 はやし田 新宿店',
    'Shinjuku',
    'food',
    4.3,
    'Backup dinner for Dec 20 if you miss the early sushi seating.|20 號趕唔切食早場壽司，就去食拉麵。',
  ],
  [
    'Lumine Ikebukuro',
    'Ikebukuro',
    'shop',
    3.8,
    'Kastane on 5F for Hung. Use the west side of Ikebukuro Station.|Hung 想行嘅 Kastane 喺 5 樓，池袋站西口方向。',
  ],
  [
    'Udatsu Sushi 宇田津 鮨',
    'Nakameguro',
    'food',
    4.4,
    'A sit-down sushi date. Check reservations before making the trip.|中目黑壽司約會，出發前先查訂位。',
  ],
  [
    '小林養鶏 新橋店',
    'Shimbashi',
    'food',
    4.4,
    'Chicken dishes near Shimbashi, an alternative to yakiniku.|新橋雞料理，唔食燒肉可以嚟呢度。',
  ],
  [
    'Ushigoro Ginza',
    'Ginza',
    'food',
    4.4,
    'Beef-focused. Confirm non-beef choices for Hung before reserving.|主打牛肉，訂位前先問有冇非牛選擇。',
  ],
  [
    'Udon Shin 慎',
    'Yoyogi',
    'food',
    3.9,
    'Udon near the south side of Shinjuku. Leave room for a queue.|新宿南邊烏冬店，預時間排隊。',
  ],
  [
    'i2 cafe',
    'Otsuka pin',
    'cafe',
    4.8,
    'The saved pin is near Otsuka, but the list says Minami-Aoyama. Confirm the branch before going.|名單寫南青山，但儲存位置近大塚，去之前要核實分店。',
  ],
  [
    'pizza marumo',
    'Ebisu',
    'food',
    4.4,
    'Pizza for two in Ebisu. Pair with dessert in Daikanyama.|惠比壽薄餅，之後可到代官山食甜品。',
  ],
  [
    'Iruca Tokyo Roppongi',
    'Roppongi',
    'food',
    4,
    'Ramen stop in Roppongi. Check the broth before ordering.|六本木拉麵，記得問湯底。',
  ],
  [
    'Qu’il fait bon · Solamachi',
    'Oshiage',
    'cafe',
    4.1,
    'Hung’s fruit tart pick. Combine with the Oshiage capybaras.|Hung 想食嘅水果撻，同押上水豚一齊排。',
  ],
  [
    'Afternoon Tea LOVE & TABLE',
    'Omotesando',
    'cafe',
    4,
    'Dessert break near Omotesando Station.|表參道行街中途坐低食甜品。',
  ],
  [
    'THE BELCOMO',
    'Aoyama',
    'food',
    4.1,
    'Restaurant in Aoyama. Combine with Omotesando shopping.|青山餐廳，順路行表參道。',
  ],
  [
    '魚の旨い店 池袋店',
    'Ikebukuro',
    'food',
    3.9,
    'Seafood lunch near Lumine before the café.|池袋海鮮午餐，行完 Lumine 可以嚟。',
  ],
  [
    'Shibuya 109',
    'Shibuya',
    'shop',
    4,
    'Fashion stop opposite the scramble crossing.|澀谷十字路口附近行街買衫。',
  ],
  [
    'Kastane · LUMINE EST',
    'Shinjuku',
    'shop',
    null,
    '3F, above JR Shinjuku East Exit. Hung’s alternative to Ikebukuro.|新宿東口 LUMINE EST 3 樓，池袋以外嘅選擇。',
  ],
  [
    'すし処 二ノ宮 新宿本店',
    'Shinjuku',
    'food',
    4.8,
    'Special set ¥3,278 each, 20 per day. Reserve online for 17:00 or earlier. The 18:30 slot misses the offer.|特選御膳每人 ¥3,278，每日 20 份，要網上訂 17:00 或之前，18:30 冇優惠。',
  ],
  [
    'PREMIER MAI',
    'Tomigaya',
    'cafe',
    3.9,
    'Yoyogi Park Building 2F, 1-6-10 Tomigaya.|富ヶ谷 1-6-10 代々木公園ビル 2 樓。',
  ],
  [
    'Marunouchi Building',
    'Tokyo Station',
    'shop',
    null,
    'Saved stop on 1F across from Tokyo Station, Marunouchi side.|東京站丸之內出口對面，儲存位置喺一樓。',
  ],
  [
    'Qu’il fait bon · Aoyama',
    'Aoyama',
    'cafe',
    4.4,
    'The second fruit tart pin is in Minami-Aoyama, near Omotesando.|第二間水果撻分店喺南青山，近表參道。',
  ],
  [
    'UBCLINIC 新宿東口',
    'Shinjuku',
    'visit',
    4.3,
    'Dec 20 at 21:00 for both. Arrive at 20:55–21:00. No waiting room. Cash or credit card.|20 號兩位 21:00 預約，20:55–21:00 到，冇等候室，現金或信用卡。',
  ],
  [
    'Akihabara 秋葉原',
    'Akihabara',
    'visit',
    4.7,
    'Explore the electronics streets before or after Ochanomizu.|同御茶水一齊行，睇電器同動漫店。',
  ],
  [
    'Shiba Park 芝公園',
    'Minato',
    'visit',
    4.2,
    'For the Christmas market use the Onarimon plaza pin, north of this park marker.|聖誕市集喺北面御成門站前廣場，請用市集定位。',
  ],
  [
    'Hotel Sunroute Stellar Ueno',
    'Ueno',
    'stay',
    4,
    '台東区上野 7-7-1 · Dec 19–22. Near JR Ueno’s Asakusa exit. Laundry available. Check out by 11:00.|台東区上野 7-7-1，19–22 號。近 JR 上野站淺草口，有洗衣設備，11:00 前退房。',
  ],
  [
    'MENYA NAKAGAWA',
    'Ikebukuro',
    'food',
    4.3,
    'Ramen near the west side of Ikebukuro, 2-38-7 Ikebukuro.|池袋西面拉麵，池袋 2-38-7。',
  ],
  [
    'Beef Kitchen Shibuya',
    'Shibuya',
    'food',
    4.7,
    'Wagyu menu. Ask about pork, chicken or seafood first.|和牛燒肉，要先問豬、雞或海鮮選擇。',
  ],
  [
    'Sen',
    'Ikebukuro',
    'food',
    4.1,
    'Saved near Ikebukuro’s west side. Check the current menu at the pin.|儲存位置近池袋西面，先睇地圖上嘅最新餐牌。',
  ],
  [
    '麵散',
    'Harajuku',
    'food',
    3.9,
    'Noodles at 6-13-7 Jingumae, near the Omotesando shops.|神宮前 6-13-7，行完表參道可以食麵。',
  ],
  [
    '400℃ PIZZA Piu',
    'Shimokitazawa',
    'food',
    4.4,
    'At reload, 2F. Lunch alternative to Men to Mirai.|下北澤 reload 2 樓，唔食拉麵可以食薄餅。',
  ],
  [
    'Aidaya あいだや',
    'Ueno',
    'food',
    4.2,
    'Cash only, no reservations, about 10 seats. Queue at 10:15 for 10:30. Ping’s ¥2,300 set includes wagyu. Hung can order noodles with shrimp and pork-seafood dips, skipping the beef rice.|只收現金，約 10 位，冇得訂。10:15 排 10:30 第一輪。平揀 ¥2,300 和牛套餐，Hung 淨叫蝦湯＋豚骨魚介雙湯沾麵。',
  ],
  [
    'Mr. Crepy and Mrs. Galetti',
    'Daikanyama',
    'cafe',
    4.7,
    'Hung’s crêpe stop. 10:00–18:00, closed Tuesdays per your notes.|Hung 想食嘅可麗餅，筆記寫 10:00–18:00，星期二休息。',
  ],
  [
    'The Phat Packers',
    'Tsugaike',
    'stay',
    4.9,
    '小谷村千国乙 12840-1 · Dec 22–26. King bed, one towel each, laundry. Bring toothbrushes and sleepwear.|小谷村千国乙 12840-1，22–26 號，大床、每人一條毛巾、有洗衣設備。自備牙刷同睡衣。',
  ],
  [
    'Nagano Station East Exit',
    'Nagano',
    'transit',
    4.2,
    'Backup transfer point. Your booked train goes to Hakuba directly.|後備轉車點，已訂列車直去白馬。',
  ],
  [
    'NewDays KIOSK 6D',
    'Tokyo Station',
    'shop',
    3.6,
    'Inside the Shinkansen platform area. Skip unless travelling from that platform.|喺新幹線月台入面，唔搭新幹線唔使特登去。',
  ],
]
export const places = Object.fromEntries(
  saved.map(([name, area, kind, rating, info], i) => {
    const [lat, lng, cid] = coords[i]
    return [i + 1, { id: i + 1, name, area, kind, rating, info, point: [lat, lng], cid }]
  }),
)
function add(id, name, area, kind, lat, lng, query, info, url) {
  places[id] = { id, name, area, kind, point: [lat, lng], query, info, url }
}
add(
  'tko',
  'Tseung Kwan O',
  'Hong Kong',
  'transit',
  22.3072,
  114.2601,
  'Tseung Kwan O Station',
  'Area pin only. Check the nearest A29 stop before leaving.|地區定位，出門前查最近嘅 A29 車站。',
)
add(
  'hkg',
  'Hong Kong Airport T1',
  'Hong Kong',
  'transit',
  22.315,
  113.936,
  'Hong Kong International Airport Terminal 1',
  'HKG · Terminal 1 · UTC+8',
)
add(
  'tpe',
  'Taoyuan Airport T2',
  'Taipei',
  'transit',
  25.077,
  121.232,
  'Taiwan Taoyuan International Airport Terminal 2',
  'TPE · Terminal 2 · UTC+8',
)
add(
  'nrt',
  'Narita Airport T1',
  'Tokyo',
  'transit',
  35.7659,
  140.3863,
  'Narita Airport Terminal 1',
  'NRT · Terminal 1 · JST (UTC+9)',
  'https://www.keisei.co.jp/keisei/tetudou/skyliner/us/',
)
add(
  'hnd',
  'Haneda Airport T3',
  'Tokyo',
  'transit',
  35.5454,
  139.767,
  'Haneda Airport Terminal 3',
  'HND · Terminal 3 · JST (UTC+9)',
  'https://www.tokyo-haneda.com/en/access/train/index.html?tab=terminal3',
)
add(
  'tori',
  'Torikizoku 鳥貴族',
  'Ueno',
  'food',
  35.7102,
  139.775,
  '鳥貴族 上野駅',
  'Branch undecided. Search near Ueno and check last orders after landing.|分店未定，落機後搵上野站附近分店，留意最後落單時間。',
)
add(
  'cap',
  'CAPPINESS Shinjuku',
  'Takadanobaba',
  'cafe',
  35.712,
  139.695,
  'CAPPINESS 4-40-12 Takadanobaba Tokyo',
  '4-40-12 Takadanobaba, 9F. Walk 12 min from JR Takadanobaba. ¥4,000 each. Dec 20 choices included 15:00 and 15:45. Take 15:00 for early sushi.|高田馬場 4-40-12 9樓。JR 高田馬場站行 12 分鐘，每人 ¥4,000。20 號曾有 15:00／15:45，想食早場壽司就揀 15:00。',
  'https://cappiness.jp/reservation',
)
add(
  'oshi',
  'CAPPINESS Oshiage',
  'Oshiage',
  'cafe',
  35.7135,
  139.8103,
  'CAPPINESS Oshiage 3-43-10 Mukojima',
  '3-43-10 Mukojima, 5F. Walk 6 min from Oshiage A3. ¥4,000 per 40 min each. Combine with Solamachi.|向島 3-43-10 5 樓，押上 A3 行 6 分鐘，每位 40 分鐘 ¥4,000。順路食水果撻。',
  'https://cappiness.jp/capybara_cafe/cappiness_oshiage',
)
add(
  'asak',
  'cafe capyba ASAKUSA',
  'Asakusa',
  'cafe',
  35.718,
  139.791,
  'cafe capyba Asakusa 1-1-4 Senzoku',
  '1-1-4 Senzoku. Walk 5 min from TX Asakusa. ¥2,300 each for 30 min with a drink. Try Dec 21 at 14:00.|千束 1-1-4，TX 淺草站行 5 分鐘，30 分鐘包飲品每人 ¥2,300。可試 21 號 14:00。',
  'https://cspace.co.jp/our-shop/',
)
add(
  'owl',
  'Akiba Fukurou',
  'Akihabara',
  'cafe',
  35.7028,
  139.7754,
  'Akiba Fukurou 67 Kanda Neribeicho',
  '67 Kanda Neribeicho. Owl café, ¥3,800 each. Dec 20 at 11:00 or 13:00 had limited seats. Dec 21 was full.|神田練塀町 67，貓頭鷹咖啡店，每位 ¥3,800。20 號 11:00／13:00 曾有少量位，21 號已滿。',
  'https://akiba2960.com/access/',
)
add(
  'ocha',
  'Ochanomizu 御茶ノ水',
  'Ochanomizu',
  'visit',
  35.6995,
  139.7651,
  '御茶ノ水駅',
  'Hung’s pick. Browse the music and ski shops towards Kanda.|Hung 想行，向神田方向睇樂器同雪具舖。',
)
add(
  'market',
  'Tokyo Christmas Market',
  'Shiba Park',
  'visit',
  35.66065,
  139.7511,
  '御成門駅前広場 芝公園',
  'Onarimon Station plaza in Shiba Park. Go before the evening crowds. Check tickets and weather first.|芝公園御成門站前廣場。早啲去避開人潮，先查入場券同天氣。',
  'https://tokyochristmas.net/',
)
add(
  'gyu',
  'Gyu-Kaku 牛角',
  'Hamamatsucho',
  'food',
  35.6558,
  139.7535,
  '牛角 浜松町店 芝大門 2-1-2',
  '芝大門 2-1-2 · Pork or chicken, around ¥3,000–4,999 each. Walk-in plan.|芝大門 2-1-2，有豬同雞，每人約 ¥3,000–4,999，計劃即場排。',
  'https://map.reins.co.jp/gyukaku/detail/357332129',
)
add(
  'toraji',
  'Yakiniku Toraji',
  'Azabu-Juban',
  'food',
  35.656,
  139.736,
  '焼肉トラジ 麻布十番店 1-10-3',
  '麻布十番 1-10-3 · Pork or seafood, no chicken. Around ¥6,000–7,999 each.|麻布十番 1-10-3，有豬同海鮮、冇雞，每人約 ¥6,000–7,999。',
)
add(
  'sj',
  'Shinjuku Station',
  'Shinjuku',
  'transit',
  35.6896,
  139.7006,
  'JR Shinjuku Station',
  'JR · Allow extra time to find the limited express platform.|JR 站大，預時間搵特急月台。',
  'https://www.eki-net.com/',
)
add(
  'hak',
  'Hakuba Station',
  'Hakuba',
  'transit',
  36.6958,
  137.8633,
  'JR Hakuba Station',
  'JR 大糸線 · Meet your lodge shuttle outside on Dec 22.|JR 大糸線，22 號到站後出站等旅館接送。',
)
add(
  'ski',
  'Tsugaike Gondola',
  'Tsugaike',
  'visit',
  36.7485,
  137.8713,
  '栂池ゴンドラリフト イヴ 栂池高原駅',
  'Base station. Look for the Evergreen lesson flag, not the upper gondola terminal.|山腳站，搵 Evergreen 集合旗，唔好去山頂。',
  'https://www.evergreen-skischool.com/tsugaike/',
)
add(
  'mat',
  'Matsumoto Station',
  'Matsumoto',
  'transit',
  36.2309,
  137.9644,
  '松本駅',
  'Use the Castle Exit (お城口). The hotel bus stops to the right by the police box.|行お城口，右邊迴旋處近交番等酒店巴士。',
  'https://www.hotel-shoho.jp/access/',
)
add(
  'sho',
  'Hotel Shoho ホテル翔峰',
  'Matsumoto',
  'stay',
  36.241,
  138.003,
  '美ヶ原温泉 ホテル翔峰 松本市里山辺 527',
  '松本市里山辺 527 · Dec 26–27. Dinner and breakfast included. Check out by 10:00.|松本市里山辺 527，26–27 號，包早晚餐，10:00 前退房。',
  'https://www.hotel-shoho.jp/access/',
)
add(
  'castle',
  'Matsumoto Castle',
  'Matsumoto',
  'visit',
  36.2386,
  137.969,
  '松本城 黒門',
  'Enter via Kuromon. A moat-side photo walk also works if the keep has a long queue.|由黑門入場，天守排太耐可以沿護城河影相。',
  'https://www.matsumoto-castle.jp/eng/info',
)
add(
  'nawa',
  'Nawate Street',
  'Matsumoto',
  'visit',
  36.2352,
  137.9703,
  '縄手通り 松本',
  'A riverside detour for snacks between the castle and the station.|城堡返車站途中可以沿河搵小食。',
)

export const allPlaces = Object.values(places)
export const kindNames = {
  food: 'Food|美食',
  cafe: 'Cafés|咖啡甜點',
  shop: 'Shopping|購物',
  visit: 'Sights|景點',
  stay: 'Stays|住宿',
  transit: 'Transit|交通',
}
export const picks = [9, 17, 22, 26, 37, 'ocha']
export const artFor = (p) =>
  [10, 20, 23].includes(p.id)
    ? 5
    : ['cap', 'oshi', 'asak'].includes(p.id)
      ? 6
      : p.id === 'castle'
        ? 12
        : p.id === 'ski'
          ? 11
          : p.id === 'sho'
            ? 13
            : p.id === 30
              ? 2
              : [4, 6, 11, 12, 32, 'toraji', 'gyu', 'tori'].includes(p.id)
                ? 3
                : { food: 4, cafe: 7, shop: 7, stay: 9, transit: 8, visit: 2 }[p.kind]
export const pinLink = (p) =>
  p.cid
    ? 'https://www.google.com/maps?cid=' + p.cid
    : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.query)
export function directions(p, from, mode = 'transit') {
  const args = new URLSearchParams({ api: '1', destination: p.query || p.point.join(','), travelmode: mode })
  if (from) args.set('origin', from.query || from.point.join(','))
  return 'https://www.google.com/maps/dir/?' + args
}
export function km(a, b) {
  const [lat, lng] = a,
    [y, x] = b,
    r = Math.PI / 180
  return (
    12742 *
    Math.asin(
      Math.sqrt(
        Math.sin(((y - lat) * r) / 2) ** 2 +
          Math.cos(lat * r) * Math.cos(y * r) * Math.sin(((x - lng) * r) / 2) ** 2,
      ),
    )
  )
}
export const distance = (d) =>
  d < 1
    ? Math.round(d * 1000) + ' m'
    : (d < 10 ? d.toFixed(1) : Math.round(d).toLocaleString('en-US')) + ' km'
export const shortDistance = (d) =>
  d < 1 ? Math.round(d * 1000) + 'm' : (d < 10 ? d.toFixed(1) : Math.round(d)) + 'km'
export const kindColors = {
  food: '#c86a17',
  cafe: '#a84b6c',
  shop: '#d9483b',
  visit: '#1f7a64',
  stay: '#7252a3',
  transit: '#2c64a0',
}
export function estimateTravel(d) {
  const walkMin = Math.max(1, Math.round(((d * 1.28) / 4.5) * 60))
  const transitMin = Math.max(5, Math.round(d * 2.3 + 7))
  const preferWalk = d <= 1.5
  const local = d <= 30
  return {
    walkMin,
    transitMin,
    preferWalk,
    local,
    mode: preferWalk ? 'walking' : 'transit',
    label: preferWalk
      ? `~${walkMin} min walk|步約 ${walkMin} 分鐘`
      : local
        ? `~${transitMin} min transit|搭車約 ${transitMin} 分鐘`
        : `${distance(d)} away|相距 ${distance(d)}`,
  }
}
export function nearbyPlaces(originPoint, { excludeId, maxKm = Infinity, kind = 'all', hearts = [], hideIds = [], includeExcluded = false } = {}) {
  const hidden = new Set(hideIds)
  return allPlaces
    .filter((p) => {
      if (p.id === excludeId) return false
      if (!includeExcluded && p.id === 4) return false
      if (hidden.has(p.id)) return false
      if (kind === 'liked') return hearts.includes(p.id)
      if (kind !== 'all' && p.kind !== kind) return false
      return true
    })
    .map((p) => {
      const dist = km(originPoint, p.point)
      return { ...p, dist, travel: estimateTravel(dist) }
    })
    .filter((p) => p.dist <= maxKm)
    .sort((a, b) => a.dist - b.dist)
}
export function defaultRadiusFor(originPoint, excludeId) {
  const nearest = nearbyPlaces(originPoint, { excludeId })
  if (nearest.filter((p) => p.dist <= 3).length >= 3) return 3
  if (nearest.filter((p) => p.dist <= 8).length >= 2) return 8
  return 0
}
