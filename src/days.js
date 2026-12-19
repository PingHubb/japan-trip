import { places, zhNames, areaZh } from './places.js'

export const weekdays = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const locations = [
  'Tokyo|東京',
  'Tokyo|東京',
  'Tokyo|東京',
  'Hakuba|白馬',
  'Tsugaike|栂池',
  'Tsugaike|栂池',
  'Hakuba|白馬',
  'Matsumoto|松本',
  'Hong Kong|香港',
]
export const titles = [
  'Hong Kong to Tokyo|香港飛東京',
  'A day in Tokyo|東京散策',
  'Noodles & Christmas lights|沾麵與聖誕燈飾',
  'Tokyo to Hakuba|東京到白馬',
  'First tracks at Tsugaike|栂池滑雪初體驗',
  'Christmas Eve on skis|平安夜滑雪',
  'Christmas in Hakuba|白馬過聖誕',
  'Hakuba to Matsumoto|白馬到松本',
  'Matsumoto to Hong Kong|松本返香港',
]
export const statuses = {
  booked: 'Booked|已預訂',
  plan: 'Planned|計劃中',
  option: 'Optional|可選',
  todo: 'Reminder|提提你',
  open: 'Not booked|未預訂',
}
export const choices = {
  tokyo: [
    'Dec 20 & 21 · Tokyo|12 月 20、21 日 · 東京',
    'Indoor first|先行室內',
    'Shinjuku LUMINE & capybaras on Sunday. Ochanomizu and Akihabara on Monday.|星期日新宿 LUMINE 同水豚，星期一御茶水同秋葉原。',
    'Owl café first|先睇貓頭鷹',
    'Akihabara & Ochanomizu on Sunday. Ikebukuro on Monday.|星期日秋葉原同御茶水，星期一池袋。',
  ],
  dinner: [
    'Dec 20 · Shinjuku|12 月 20 日 · 新宿',
    'Early sushi|早場壽司',
    '17:00 · Ninomiya · ¥3,278 each. Reserve online first.|17:00 二ノ宮 · 每人 ¥3,278，先上網訂。',
    'Ramen|拉麵',
    '18:30 · Hayashida. More time for shopping.|18:30 はやし田，可以行耐啲。',
  ],
  bbq: [
    'Dec 21 · Yakiniku|12 月 21 日 · 燒肉',
    'Gyu-Kaku|牛角',
    'Pork & chicken · ¥3,000–4,999 pp|豬同雞 · 每人 ¥3,000–4,999',
    'Toraji|トラジ',
    'Pork & seafood · ¥6,000–7,999 pp|豬同海鮮 · 每人 ¥6,000–7,999',
  ],
  xmas: [
    'Dec 25 · Free day|12 月 25 日 · 自由日',
    'Slow Christmas|悠閒聖誕',
    'Village walk, hot drinks and a quiet evening.|村內散步、飲熱飲、早啲休息。',
    'More snow|再玩雪',
    'Optional extra mountain time. Check conditions, rental and new lift tickets first.|睇雪況再決定，先確認雪具同額外雪票。',
  ],
  train: [
    'Dec 27 · Return train|12 月 27 日 · 回程列車',
    'Azusa 46',
    '16:30–19:06 · More time to get to Haneda. ¥6,730 pp.|16:30–19:06 · 去羽田更鬆動，每人 ¥6,730。',
    'Azusa 50',
    '17:20–20:08 · Tighter airport transfer. ¥6,730 pp.|17:20–20:08 · 去機場較趕，每人 ¥6,730。',
  ],
}
export const options = [[], ['tokyo', 'dinner'], ['tokyo', 'bbq'], [], [], [], ['xmas'], [], ['train']]
export const animalCafes = [
  {
    id: 'cap',
    art: 6,
    title: 'Meet the capybaras|見水豚',
    summary: 'CAPPINESS · Takadanobaba · ¥4,000 pp|CAPPINESS · 高田馬場 · 每人 ¥4,000',
    note: 'Takadanobaba · ¥4,000 pp · Dec 20 had 15:00 / 15:45|高田馬場 · 每人 ¥4,000 · 20 號曾有 15:00／15:45',
  },
  {
    id: 'owl',
    art: 7,
    title: 'Akiba Fukurou|秋葉原貓頭鷹',
    summary: 'Owl café · Akihabara · ¥3,800 each|貓頭鷹咖啡店 · 秋葉原 · 每人 ¥3,800',
    note: 'Akihabara · ¥3,800 pp · Dec 20 had 11:00 / 13:00|秋葉原 · 每人 ¥3,800 · 20 號曾有 11:00／13:00',
  },
  {
    id: 'oshi',
    art: 6,
    title: 'CAPPINESS Oshiage|押上水豚咖啡店',
    summary: 'Capybara café · Oshiage · ¥4,000 pp|水豚咖啡店 · 押上 · 每人 ¥4,000',
    note: 'Oshiage · ¥4,000 pp · Dec 20 had 11:00–17:15 slots|押上 · 每人 ¥4,000 · 20 號曾有 11:00–17:15 時段',
  },
  {
    id: 'asak',
    art: 6,
    title: 'cafe capyba ASAKUSA|淺草水豚咖啡店',
    summary: 'Capybara café · Asakusa · ¥2,300 pp|水豚咖啡店 · 淺草 · 每人 ¥2,300',
    note: 'Asakusa · ¥2,300 pp · Note: Dec 20 was full (check again)|淺草 · 每人 ¥2,300 · 註：20 號曾滿座（請再查）',
  },
]
const cafeById = Object.fromEntries(animalCafes.map((c) => [c.id, c]))
const stop = (
  time,
  place,
  icon,
  art,
  title,
  summary,
  detail,
  status = 'plan',
  from = null,
  via = '',
  zone = 'JST',
  url,
) => ({
  time,
  place,
  icon,
  art,
  title,
  summary,
  detail,
  status,
  from,
  via,
  zone,
  url,
  id: time + '-' + place + '-' + icon,
})
const withChoice = (choice, s) => ({ ...s, choice })
const train = 'https://www.eki-net.com/'
const flightInfo =
  'Online check-in complete. Checked bags go through to Narita. Allow 23 kg checked and 7 kg cabin each.|已網上辦理登機，行李直掛成田。每人寄艙 23 kg，手提 7 kg。'
const skiInfo =
  'Arrive at the Evergreen flag at 09:30. Check in by 09:55. Late arrivals may lose the lesson without a refund.|09:30 到 Evergreen 旗集合，09:55 前報到。遲到可能冇得上堂亦冇退款。'
const skiing = (second) => [
  stop(
    '08:15',
    38,
    'bag',
    9,
    'Get ready for the slopes|準備雪具',
    'Layers, gloves, goggles & lift passes|防水外層、手套、雪鏡同雪票',
    'Check the rental kit and dress before heading out. Bring the four QR codes saved separately and redeem the passes you need at SKIOSK.|確認租借裝備，著好衫先出去。帶齊另外儲存嘅四個 QR 碼，到 SKIOSK 換當日所需雪票。',
  ),
  stop(
    '09:30',
    'ski',
    'pin',
    11,
    'Meet at the gondola base|纜車山腳集合',
    'Evergreen flag · Check in by 09:55|Evergreen 旗 · 09:55 前報到',
    skiInfo,
    'booked',
    38,
    'Walk · allow 15 min in snow|步行 · 雪地預 15 分鐘',
  ),
  stop(
    '10:00',
    'ski',
    'ski',
    10,
    second ? 'Evergreen · Level 1' : 'Evergreen · First Timer',
    'Group lesson until 15:30|小組課至 15:30',
    '¥64,000 paid for both days. Check with the school if weather changes. Your notes list a 100% charge inside seven days. Ask your instructor about lunch at Tsugaike Park.|兩日已付 ¥64,000。天氣有變先問學校，筆記寫七日內取消收全費。午餐先問教練可唔可以去栂池飯堂。',
    'booked',
  ),
  stop(
    '15:45',
    38,
    'stay',
    9,
    'Warm up at the lodge|返旅館休息',
    'Dry your gear and take a break|晾乾裝備，抖一抖',
    second
      ? 'Check when rentals are due back before planning another day on the mountain.|想聽日再玩雪，先查還裝備時間。'
      : 'Recheck seats on Azusa 38 and 46 or 50 for Dec 26–27. These are still unbooked.|再查 26、27 號 Azusa 38 同 46 或 50 空位，仲未訂。',
    'plan',
    'ski',
    'Walk · 10–15 min|步行 · 10–15 分鐘',
  ),
  stop(
    '18:00',
    6,
    'food',
    3,
    second ? 'Christmas Eve dinner|平安夜晚餐' : 'Dinner at 喜楽|喜楽晚餐',
    'Nearby dinner idea · check opening|附近晚餐選擇，先查營業時間',
    'Ask about non-beef dishes for Hung. If it is closed, ask the lodge for another nearby option.|問吓有冇非牛菜式，冇開就問旅館仲有咩選擇。',
    'option',
    38,
    'Walk · 10–15 min|步行 · 10–15 分鐘',
  ),
]
export function itinerary({ tokyo, cafe, dinner, bbq, xmas, train: late } = {}) {
  const restaurant = dinner ? 8 : 23
  const yakiniku = bbq ? 'toraji' : 'gyu'
  const chosenCafe = cafeById[cafe] || cafeById[tokyo ? 'owl' : 'cap']
  const cafeId = chosenCafe.id
  return [
    [
      stop(
        '07:45',
        'hkg',
        'bus',
        0,
        'Head to the airport|出發去機場',
        'A29 · Tseung Kwan O to HKG|A29 巴士 · 將軍澳到香港機場 T1',
        'Leave between 07:45 and 08:00. Aim to reach Terminal 1 by 09:30 for bag drop. The origin pin represents the area. Check the exact A29 stop closest to you.|07:45–08:00 出門，目標 09:30 到一號客運大樓寄艙。起點係地區定位，先睇最近嘅 A29 站。',
        'plan',
        'tko',
        'A29 · 1h 45m|A29 · 1 小時 45 分',
        'HKT',
      ),
      stop(
        '11:20',
        'tpe',
        'flight',
        1,
        'Hong Kong to Taipei|香港飛台北',
        'EVA Air BR852 · HKG T1 – TPE T2',
        'Board 10:50 · Seats 40A / 40B · Land 13:05. ' +
          flightInfo.split('|')[0] +
          '|10:50 登機，座位 40A／40B，13:05 到。' +
          flightInfo.split('|')[1],
        'booked',
        'hkg',
        'Flight · 1h 45m|飛行 · 1 小時 45 分',
        'HKT',
      ),
      stop(
        '15:20',
        'nrt',
        'flight',
        2,
        'Taipei to Tokyo|台北飛東京',
        'EVA Air BR196 · TPE T2 – NRT T1',
        '2h 15m connection in T2. Board 14:50 · Seats 24D / 24E. Land at 19:20 Japan time, one hour ahead of Taipei.|T2 轉機有 2 小時 15 分。14:50 登機，24D／24E，19:20 日本時間到，比台北快一小時。',
        'booked',
        'tpe',
        'Flight · 3h|飛行 · 3 小時',
        'TPE',
      ),
      stop(
        '19:20',
        'nrt',
        'pin',
        7,
        'Arrive at Narita|抵達成田',
        'Immigration, baggage & SIMs|入境、領行李同開 SIM 卡',
        'Use each traveller’s saved Visit Japan QR. Enable roaming on Ping’s Japan eSIM only. Insert Hung’s physical SIM now and keep the old SIM and APN sheet.|用各自嘅 Visit Japan QR。平開日本 eSIM 漫遊，Hung 而家先插實體 SIM，收好原卡同 APN 紙。',
      ),
      stop(
        '21:30',
        30,
        'stay',
        2,
        'Check in at Ueno|上野酒店入住',
        'Hotel Sunroute Stellar Ueno · 3 nights|上野燦路都星辰酒店 · 3 晚',
        'Suggested arrival, depending on immigration. Take the Keisei Skyliner to Keisei-Ueno, then walk towards JR Ueno’s Asakusa exit. Buy a train ticket after landing.|時間視乎過關。落機買京成 Skyliner 車票到京成上野，步行向 JR 上野淺草口。',
        'booked',
        'nrt',
        'Skyliner + walk · 55–70 min|Skyliner 加步行 · 55–70 分鐘',
        'JST',
        places.nrt.url,
      ),
      stop(
        '22:00',
        'tori',
        'food',
        3,
        'Late yakitori dinner|宵夜食串燒',
        'Torikizoku · branch undecided|鳥貴族 · 分店未定',
        places.tori.info,
        'open',
        30,
        'Walk · check branch|步行 · 先確認分店',
      ),
    ],
    [
      stop(
        '09:30',
        30,
        'todo',
        2,
        'Tax-free QR setup|整退稅 QR',
        'Visit Japan Web · both passports|Visit Japan Web · 兩本護照',
        'Use the entry stickers after immigration. Take waterproof jackets and shoes if it is snowing or wet.|用入境貼紙整退稅 QR。落雨雪就著防水外套同鞋。',
        'todo',
      ),
      ...(tokyo
        ? [
            stop(
              '10:45',
              28,
              'shop',
              7,
              'Akihabara morning|秋葉原早上散步',
              'Electronics, shops & an early lunch|電器、行街同早午餐',
              places[28].info,
              'plan',
              30,
              'JR Yamanote · 15–20 min|JR 山手線 · 15–20 分鐘',
            ),
            {
              ...stop(
                '13:00',
                cafeId,
                'cafe',
                chosenCafe.art,
                chosenCafe.title,
                chosenCafe.summary,
                places[cafeId].info,
                'open',
                28,
                cafeId === 'owl'
                  ? 'Walk · 5–10 min|步行 · 5–10 分鐘'
                  : 'Train + walk · check live route|搭車加步行 · 請查即時路線',
              ),
              cafeStop: true,
            },
            stop(
              '14:30',
              'ocha',
              'shop',
              7,
              'Ochanomizu|御茶水',
              'Hung’s shopping pick|Hung 想行嘅街',
              places.ocha.info,
              'plan',
              cafeId,
              cafeId === 'owl'
                ? 'JR Chuo-Sobu · 15–20 min|JR 中央總武線 · 15–20 分鐘'
                : 'Train + walk · check live route|搭車加步行 · 請查即時路線',
            ),
          ]
        : [
            stop(
              '10:45',
              22,
              'shop',
              7,
              'LUMINE EST Shinjuku|新宿 LUMINE EST',
              'Kastane · 3F · opens 10:30 Sun|Kastane · 3 樓 · 星期日 10:30 開',
              places[22].info,
              'plan',
              30,
              'JR Yamanote · 25–35 min|JR 山手線 · 25–35 分鐘',
            ),
            stop(
              '12:45',
              13,
              'food',
              4,
              'Udon Shin lunch|烏冬 慎 午餐',
              'Udon Shin · Shinjuku South|烏龍麵 慎 · 新宿南口（非牛）',
              places[13].info,
              'option',
              22,
              'Walk · 7–10 min|步行 · 7–10 分鐘',
            ),
            {
              ...stop(
                '15:00',
                cafeId,
                'cafe',
                chosenCafe.art,
                chosenCafe.title,
                chosenCafe.summary,
                places[cafeId].info,
                'open',
                13,
                cafeId === 'cap'
                  ? 'JR Yamanote + walk · 20–25 min|JR 山手線加步行 · 20–25 分鐘'
                  : 'Train + walk · check live route|搭車加步行 · 請查即時路線',
              ),
              cafeStop: true,
            },
          ]
      ).map((s) => withChoice('tokyo', s)),
      withChoice(
        'dinner',
        stop(
          dinner ? '18:30' : '17:00',
          restaurant,
          'food',
          dinner ? 4 : 5,
          dinner ? 'Shinjuku ramen|新宿拉麵' : 'Early sushi dinner|早場壽司',
          places[restaurant].name,
          places[restaurant].info,
          'open',
          tokyo ? 'ocha' : cafeId,
          tokyo
            ? 'JR Chuo + walk · 25–35 min|JR 中央線加步行 · 25–35 分鐘'
            : cafeId === 'cap'
              ? 'Walk + JR Yamanote · 35–45 min|步行加 JR 山手線 · 35–45 分鐘'
              : 'Train + walk · check live route|搭車加步行 · 請查即時路線',
        ),
      ),
      stop(
        dinner ? '19:40' : '18:45',
        22,
        'shop',
        7,
        tokyo ? 'LUMINE EST Shinjuku|新宿 LUMINE EST' : 'Shinjuku shopping & break|新宿行街休息',
        tokyo ? 'Kastane · 3F' : 'LUMINE / East Exit before UBCLINIC|飯後行街或坐低抖吓',
        places[22].info,
        'option',
        restaurant,
        'Walk · 5–10 min|步行 · 5–10 分鐘',
      ),
      stop(
        '21:00',
        27,
        'pin',
        2,
        'Shinjuku appointment|新宿預約',
        'UBCLINIC · arrive 20:55–21:00|UBCLINIC · 20:55–21:00 到',
        places[27].info,
        'booked',
        22,
        'Walk · allow 10 min|步行 · 預 10 分鐘',
      ),
      stop(
        '22:15',
        30,
        'stay',
        2,
        'Return to Ueno|返上野',
        'After the appointment|完成後返酒店',
        'Departure is flexible. Check the live train timetable after your appointment.|完成後再查實際班次。',
        'plan',
        27,
        'JR Yamanote · 35–45 min|JR 山手線 · 35–45 分鐘',
      ),
    ],
    [
      stop(
        '10:15',
        36,
        'food',
        4,
        'Queue at Aidaya|排隊食あいだや',
        'Tsukemen · cash only · opens 10:30|沾麵 · 只收現金 · 10:30 開',
        places[36].info,
        'plan',
        30,
        'Walk · 10–15 min|步行 · 10–15 分鐘',
      ),
      ...(tokyo
        ? [
            stop(
              '12:30',
              9,
              'shop',
              7,
              'Lumine Ikebukuro|池袋 Lumine',
              'Kastane · 5F',
              places[9].info,
              'plan',
              36,
              'JR Yamanote · 30–40 min|JR 山手線 · 30–40 分鐘',
            ),
          ]
        : [
            stop(
              '12:15',
              'ocha',
              'shop',
              7,
              'Ochanomizu|御茶水',
              'Music & winter sports shops|樂器同雪具舖',
              places.ocha.info,
              'plan',
              36,
              'JR via Akihabara · 20–30 min|JR 秋葉原轉車 · 20–30 分鐘',
            ),
            stop(
              '14:15',
              28,
              'shop',
              7,
              'Akihabara|秋葉原',
              'Electronics and arcades|電器同遊戲機中心',
              places[28].info,
              'plan',
              'ocha',
              'Walk · 15–20 min|步行 · 15–20 分鐘',
            ),
          ]
      ).map((s) => withChoice('tokyo', s)),
      stop(
        '16:30',
        'market',
        'pin',
        2,
        'Christmas market|聖誕市集',
        'Shiba Park · Onarimon plaza|芝公園 · 御成門站前廣場',
        places.market.info,
        'plan',
        tokyo ? 9 : 28,
        'JR to Sugamo or Suidobashi + Mita line · 35–50 min|JR 巢鴨或水道橋轉三田線 · 35–50 分鐘',
      ),
      withChoice(
        'bbq',
        stop(
          '20:30',
          yakiniku,
          'food',
          3,
          bbq ? 'Yakiniku Toraji|焼肉トラジ' : 'Gyu-Kaku dinner|牛角晚餐',
          bbq
            ? 'Azabu-Juban · pork & seafood|麻布十番 · 豬同海鮮'
            : 'Hamamatsucho · pork & chicken|浜松町 · 豬同雞',
          places[yakiniku].info,
          'open',
          'market',
          bbq
            ? 'Walk to Daimon + Oedo · 25–35 min|行去大門轉大江戶線 · 25–35 分鐘'
            : 'Walk · 10–15 min|步行 · 10–15 分鐘',
        ),
      ),
      stop(
        '22:00',
        30,
        'stay',
        2,
        'Pack for Hakuba|執行李去白馬',
        'Early checkout tomorrow|聽朝提早退房',
        'Prepare train tickets and top up your IC cards for the base fare.|準備車票同增值 IC 卡俾基本車費。',
        'plan',
        yakiniku,
        bbq
          ? 'Oedo to Ueno-okachimachi · 35–45 min|大江戶線到上野御徒町 · 35–45 分鐘'
          : 'JR from Hamamatsucho · 25–35 min|浜松町搭 JR · 25–35 分鐘',
      ),
    ],
    [
      stop(
        '08:15',
        30,
        'bag',
        9,
        'Check out in Ueno|上野退房',
        'Leave early for your 10:02 train|提早出發趕 10:02 火車',
        'Check out well before the 11:00 deadline. Collect bags, top up IC cards and keep eki-net handy.|唔好等到 11:00 先退房。拎齊行李、增值 IC 卡、準備登入 eki-net。',
      ),
      stop(
        '09:15',
        'sj',
        'rail',
        8,
        'Find the Azusa platform|搵 Azusa 月台',
        'Shinjuku Station · JR limited express|JR 新宿站 · 特急列車',
        'Look for the 10:02 Hakuba service on the boards. Confirm the base fare is covered by your IC balance or a separate basic ticket.|睇顯示板搵 10:02 白馬班次，確認 IC 卡餘額足夠或另買基本車票。',
        'plan',
        30,
        'JR Yamanote · allow 45 min|JR 山手線 · 預 45 分鐘',
        'JST',
        'https://www.jreast.co.jp/nagano/suica-matsumoto/',
      ),
      stop(
        '10:02',
        'hak',
        'rail',
        8,
        'Azusa 83 to Hakuba|Azusa 83 去白馬',
        'Car 2 · Seats 3C / 3D · Arrive 14:10|2 號車 · 3C／3D · 14:10 到',
        'Limited express supplement only. Pay the basic fare separately with a valid IC card or paper ticket. No QR. Open eki-net My Page for inspection if asked.|只包特急券，基本車費另用有效 IC 卡或紙票。冇 QR，職員需要時開 eki-net My Page。',
        'booked',
        'sj',
        'Limited express · 4h 08m|特急 · 4 小時 08 分',
        'JST',
        train,
      ),
      stop(
        '14:10',
        38,
        'bus',
        9,
        'Meet the lodge shuttle|旅館接送',
        'Wait outside Hakuba Station|白馬站外等車',
        'Free pickup by The Phat Packers. If the train runs late, contact the lodge using your confirmation.|The Phat Packers 免費接送。誤點就用確認信聯絡旅館。',
        'plan',
        'hak',
        'Lodge shuttle · allow 20–30 min|接送 · 預 20–30 分鐘',
      ),
      stop(
        '15:00',
        38,
        'stay',
        9,
        'The Phat Packers|入住 The Phat Packers',
        '4 nights · King room · ¥112,000 paid|4 晚 · 大床 · 已付 ¥112,000',
        places[38].info,
        'booked',
      ),
      stop(
        '16:00',
        'ski',
        'bag',
        11,
        'Check ski rentals|確認雪具',
        'Locate the base and check the rental desk|認路同確認租借內容',
        'Ask about jacket, pants, helmet, gloves and goggles. Find the SKIOSK and tomorrow’s flag before dark if possible.|問清楚有冇雪褸、雪褲、頭盔、手套、雪鏡。盡量天黑前搵定 SKIOSK 同集合旗。',
        'todo',
        38,
        'Walk · 10–15 min|步行 · 10–15 分鐘',
      ),
    ],
    skiing(false),
    skiing(true),
    [
      stop(
        '09:30',
        38,
        'cafe',
        14,
        'Christmas morning|聖誕早上',
        'Breakfast and a weather check|早餐同睇天氣',
        'No fixed daytime bookings. Ask the lodge about snow conditions and confirm transport to Hakuba Station tomorrow.|日頭冇預約。問旅館雪況同確認明天點去白馬站。',
      ),
      withChoice(
        'xmas',
        stop(
          '10:30',
          'ski',
          xmas ? 'ski' : 'pin',
          xmas ? 10 : 11,
          xmas ? 'Another day on the slopes|再玩一日雪' : 'Snowy village walk|雪村散步',
          xmas
            ? 'Extra lift pass and rental required|另需確認額外雪票同租借'
            : 'Gondola base & photos together|纜車山腳影合照',
          xmas
            ? 'Only if lifts and suitable runs are open and you feel ready. No lesson or ticket is assumed today.|確認雪道同纜車開放及適合自己程度先去。今日未有已確認課堂或雪票。'
            : 'Stay around the village and take a café break. If it snows heavily, swap this for a quiet morning inside.|喺村附近影相飲咖啡，落大雪就留喺室內休息。',
          'option',
          38,
          'Walk · 10–15 min|步行 · 10–15 分鐘',
        ),
      ),
      stop(
        '12:30',
        7,
        'food',
        4,
        'Lunch at Tsugaike Park|栂池午餐',
        'Hung’s cafeteria pick|Hung 儲低嘅雪場飯堂',
        places[7].info,
        'option',
        'ski',
        'Walk · check snow access|步行 · 先查雪場通道',
      ),
      stop(
        '16:00',
        38,
        'bag',
        9,
        'Return gear & pack|還雪具同執行李',
        'Check the rental deadline|確認還裝備時間',
        'Dry clothing and confirm tomorrow’s ride. Keep both passports ready for tonight.|晾乾衫，確認聽日交通，準備兩本護照。',
        'plan',
        7,
        'Walk · 10–15 min|步行 · 10–15 分鐘',
      ),
      stop(
        '23:55',
        38,
        'todo',
        15,
        'HK Express check-in|HK Express 網上登機',
        'UO623 · online check-in opens|UO623 · 開始網上辦理登機',
        'Check both passengers in and download boarding passes if issued. Recheck the baggage allowance.|幫兩位辦理登機，如有登機證就下載，再查行李限額。',
        'todo',
        null,
        '',
        'JST',
        'https://www.hkexpress.com/',
      ),
    ],
    [
      stop(
        '10:00',
        38,
        'bag',
        9,
        'Check out of the lodge|旅館退房',
        'Confirm checkout and luggage storage|先查退房時間同寄存',
        'Suggested time. Settle rentals and ask the lodge to confirm your transfer. A return shuttle is not assumed.|建議時間，先確認還雪具同交通，未確認有回程接送。',
      ),
      stop(
        '12:45',
        'hak',
        'bus',
        11,
        'Back to Hakuba Station|返白馬站',
        'Arrange a ride in advance|提前安排車',
        'Arrange a taxi or confirm a lodge ride in advance. Leave time to buy tickets before the 13:43 departure.|先約的士或同旅館確認有車，預時間買 13:43 班次車票。',
        'open',
        38,
        'Taxi · allow 30 min in snow|的士 · 雪地預 30 分鐘',
      ),
      stop(
        '13:43',
        'mat',
        'rail',
        8,
        'Azusa 38 to Matsumoto|Azusa 38 去松本',
        'Arrive 14:47 · about ¥2,250 each|14:47 到 · 每人約 ¥2,250',
        'No seats reserved. Verify departure time and availability before leaving the lodge.|未訂位，離開旅館前確認班次同空位。',
        'open',
        'hak',
        'Limited express · 1h 04m|特急 · 1 小時 04 分',
        'JST',
        train,
      ),
      stop(
        '16:00',
        'sho',
        'bus',
        13,
        'Shoho shuttle|翔峰接駁車',
        'Free bus · backup at 17:00|免費巴士 · 後備 17:00',
        'Leave Matsumoto Station by the Castle Exit (お城口). Turn right to the roundabout near the police box. There is also a 17:00 bus.|松本站出お城口右轉，去迴旋處近交番上車。趕唔切仲有 17:00 班車。',
        'plan',
        'mat',
        'Hotel shuttle · allow 30 min|酒店接送 · 預 30 分鐘',
      ),
      stop(
        '16:30',
        'sho',
        'stay',
        13,
        'Hotel Shoho|入住酒店翔峰',
        'Onsen, dinner & breakfast · 1 night|溫泉、晚餐同早餐 · 一晚',
        'Paid HK$3,592.09. Confirm your dinner sitting at check-in, then enjoy the hot spring together. Return buses leave at 09:00 and 10:00.|已付 HK$3,592.09。入住時確認晚飯時間，再去浸溫泉。回程車 09:00 同 10:00。',
        'booked',
      ),
    ],
    [
      stop(
        '08:00',
        'sho',
        'food',
        13,
        'Breakfast at Shoho|翔峰早餐',
        'Included · check out by 10:00|已包早餐 · 10:00 前退房',
        'Confirm breakfast time and settle the room before the shuttle. Check both suitcases against the 20 kg allowance.|先確認早餐時間，上車前退房。每件寄艙行李留意 20 kg 限額。',
      ),
      stop(
        '09:00',
        'mat',
        'bus',
        8,
        'Shuttle to Matsumoto|酒店接駁到松本站',
        'Backup bus at 10:00|後備車 10:00',
        'Store bags near Matsumoto Station. Ask Shoho about storage at Ace Inn Matsumoto or use station lockers.|問翔峰可唔可以喺站旁 Ace Inn Matsumoto 寄存行李，或者用車站儲物櫃。',
        'plan',
        'sho',
        'Hotel shuttle · allow 30 min|酒店接送 · 預 30 分鐘',
      ),
      stop(
        '10:30',
        'castle',
        'pin',
        12,
        'Matsumoto Castle|松本城',
        'Castle grounds & moat photos|城堡同護城河影相',
        places.castle.info,
        'option',
        'mat',
        'Walk · 20 min|步行 · 20 分鐘',
      ),
      stop(
        '12:30',
        'nawa',
        'cafe',
        14,
        'Nawate Street|繩手通',
        'Lunch and riverside shops|午餐同行河邊小店',
        places.nawa.info,
        'option',
        'castle',
        'Walk · 10 min|步行 · 10 分鐘',
      ),
      stop(
        '15:30',
        'mat',
        'bag',
        8,
        'Collect bags & tickets|拎行李同車票',
        'Leave time for the platform|預時間入月台',
        'Pick up all bags. If trains are disrupted, prioritise getting to Haneda early.|拎齊行李。如列車受阻，優先提早去羽田。',
        'plan',
        'nawa',
        'Walk · 15 min|步行 · 15 分鐘',
      ),
      withChoice(
        'train',
        stop(
          late ? '17:20' : '16:30',
          'sj',
          'rail',
          8,
          late ? 'Azusa 50 to Shinjuku|Azusa 50 去新宿' : 'Azusa 46 to Shinjuku|Azusa 46 去新宿',
          (late ? '20:08' : '19:06') +
            ' · Shinjuku · ~¥6,730 pp|' +
            (late ? '20:08' : '19:06') +
            ' 到新宿 · 每人約 ¥6,730',
          late
            ? 'Later train with less room for delays. Go straight to Haneda on arrival.|較遲班次，誤點緩衝較少，落車直去羽田。'
            : 'Earlier option leaves more airport time. Confirm seats and schedule.|早班有更多時間去機場，要再查座位同班次。',
          'open',
          'mat',
          late
            ? 'Limited express · 2h 48m|特急 · 2 小時 48 分'
            : 'Limited express · 2h 36m|特急 · 2 小時 36 分',
          'JST',
          train,
        ),
      ),
      stop(
        late ? '20:15' : '19:20',
        'hnd',
        'rail',
        2,
        'Transfer to Haneda T3|轉車去羽田 T3',
        'JR to Shinagawa, then Keikyu|JR 到品川轉京急',
        'Take the JR Yamanote line towards Shibuya and Shinagawa. At Shinagawa change for a Keikyu train serving Haneda Airport Terminal 3. Allow extra time with luggage.|JR 山手線往澀谷、品川，品川轉京急去羽田空港第 3 航站樓。拖行李預多啲時間。',
        'plan',
        'sj',
        'JR + Keikyu · 50–70 min|JR 加京急 · 50–70 分鐘',
      ),
      stop(
        late ? '21:25' : '20:45',
        'hnd',
        'todo',
        7,
        'Before bag drop|寄艙前',
        'Customs & tax-free purchases|海關同退稅購物',
        'If you bought tax-free items, keep them accessible. Both travellers should follow the customs instructions before checking bags. Recheck the airline cutoff.|如有退稅購物，貨品要方便取出。兩人寄艙前按海關指示用護照辦理手續，留意截寄艙時間。',
        'todo',
      ),
      stop(
        '23:55',
        'hkg',
        'flight',
        15,
        'Fly home to Hong Kong|飛返香港',
        'HK Express UO623 · HND T3 – HKG T1',
        'Land Dec 28 at 04:15 Hong Kong time. 20 kg checked each. Cabin allowance is a personal item only.|香港時間 28 號 04:15 到。每人寄艙 20 kg，手提只包隨身物品。',
        'booked',
        'hnd',
        'Flight · 5h 20m|飛行 · 5 小時 20 分',
        'JST',
        'https://www.hkexpress.com/',
      ),
    ],
  ]
}

export const homes = ['tko', 30, 30, 30, 38, 38, 38, 38, 'sho']
const kindToIcon = {
  food: 'food',
  cafe: 'cafe',
  animal: 'animal',
  shop: 'shop',
  stay: 'stay',
  transit: 'rail',
  visit: 'pin',
}
export function buildDays(plan, extras, swaps = {}, edits = {}) {
  return itinerary(plan).map((day, d) => {
    const daySwaps = swaps?.[d] || {}
    const hiddenSet = new Set(edits?.hidden?.[d] || [])
    const customOrder = Array.isArray(edits?.order?.[d]) ? edits.order[d] : null
    const swappedDay = day.map((s) => {
      const replacementId = daySwaps[s.id]
      const np = replacementId != null ? places[replacementId] : null
      if (!np || String(np.id) === String(s.place)) return s
      const zhName = zhNames[np.id] || np.name
      const zhArea = areaZh[np.area] || np.area
      return {
        ...s,
        place: np.id,
        icon: kindToIcon[np.kind] || 'pin',
        title: `${np.name}|${zhName}`,
        summary: `${np.area}|${zhArea}`,
        detail: np.info,
        status: 'option',
        via: s.from ? 'Check live route|查看即時路線' : s.via,
        swapped: true,
        originalTitle: s.title,
      }
    })
    const custom = (extras[d] || []).map(({ place, time }) => ({
      ...stop(time, place, 'pin', null, places[place].name, places[place].area, places[place].info, 'option'),
      custom: true,
    }))
    let merged = [...swappedDay, ...custom]
      .filter((s) => !hiddenSet.has(s.id))
      .sort((a, b) => a.time.localeCompare(b.time))

    if (customOrder && customOrder.length) {
      const rank = new Map(customOrder.map((id, idx) => [id, idx]))
      merged = [...merged].sort((a, b) => {
        const ra = rank.has(a.id) ? rank.get(a.id) : 9999
        const rb = rank.has(b.id) ? rank.get(b.id) : 9999
        if (ra !== rb) return ra - rb
        return a.time.localeCompare(b.time)
      })
    }

    const hasEdits = hiddenSet.size > 0 || !!(customOrder && customOrder.length)
    return merged.map((s, i, list) => {
      const zone = d === 0 ? (s.time < '13:05' ? 'HKT' : s.time < '19:20' ? 'TPE' : 'JST') : 'JST'
      if (s.custom) s = { ...s, zone }
      if (!i) {
        if (!s.custom && !hasEdits) return s
        if (hasEdits && s.icon !== 'flight') return { ...s, from: null, via: '' }
        return s
      }
      const prev = list[i - 1]
      const from = prev?.place || homes[d]
      const nextFrom = from === s.place ? null : from
      const isFixedRail = s.icon === 'rail' && s.title.includes('Azusa')
      if (
        s.custom ||
        ((prev?.custom || prev?.swapped || hasEdits) && s.icon !== 'flight' && !isFixedRail)
      ) {
        const changedOrigin = String(nextFrom ?? '') !== String(s.from ?? '')
        return {
          ...s,
          from: nextFrom,
          via: changedOrigin || s.custom || prev?.custom || prev?.swapped ? 'Check live route|查看即時路線' : s.via,
        }
      }
      return s
    })
  })
}
