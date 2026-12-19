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
  'animal',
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
  'animal',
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
  'animal',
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
  'animal',
  35.7028,
  139.7754,
  'Akiba Fukurou 67 Kanda Neribeicho',
  '67 Kanda Neribeicho. Owl café, ¥3,800 each. Reservation required; check live calendar on official site.|神田練塀町 67，貓頭鷹咖啡店，每位 ¥3,800。必須網上預約，撳「查空位」直入官網睇即時名額。',
  'https://akiba2960.com/reservation/',
)
add(
  'owlpark',
  'Owlpark Ikebukuro',
  'Ikebukuro',
  'animal',
  35.7302,
  139.7082,
  'Owlpark 3-30-11 Nishi-Ikebukuro Tokyo',
  '3-30-11 Nishi-Ikebukuro (near Lumine!). Owls & hedgehogs from ~¥1,700. Walk-ins accepted or reserve online.|西池袋 3-30-11（就喺池袋 Lumine 附近！），有貓頭鷹同刺蝟，約 ¥1,700 起。可即場 Walk-in 或網上預約。',
  'https://www.owlpark.tokyo/',
)
add(
  'mipig_ike',
  'mipig cafe Ikebukuro',
  'Ikebukuro',
  'animal',
  35.7289,
  139.7186,
  'mipig cafe Ikebukuro Sunshine City Tokyo',
  'Micro pigs in Ikebukuro (Sunshine City area). 25 min ¥3,300 / 55 min ¥4,950. Online reservation required.|池袋迷你豬咖啡店（近 Sunshine City），25 分鐘 ¥3,300／55 分鐘 ¥4,950。必須網上預約。',
  'https://mipig.cafe/',
)
add(
  'mipig_hara',
  'mipig cafe Harajuku',
  'Harajuku',
  'animal',
  35.6708,
  139.7042,
  'mipig cafe Harajuku 1-15-4 Jingumae Tokyo',
  '1-15-4 Jingumae, Harajuku. Friendly micro pigs on your lap. 25 min ¥3,300 / 55 min ¥4,950. Online reservation required.|原宿神宮前 1-15-4，迷你豬會主動爬上大髀！25 分鐘 ¥3,300／55 分鐘 ¥4,950。必須網上預約。',
  'https://mipig.cafe/',
)
add(
  'samoyed_hara',
  'Samoyed Cafe moffu Harajuku',
  'Harajuku',
  'animal',
  35.6695,
  139.7077,
  'Samoyed Cafe moffu Harajuku 3-21-21 Jingumae',
  'Aristo Harajuku B1, 3-21-21 Jingumae. Fluffy smiling Samoyed dogs (~¥3,500–4,665 w/ drinks). Check live TableCheck slots.|原宿神宮前 3-21-21 B1，超大隻微笑薩摩耶犬（約 ¥3,500–4,665 包飲品吧）。建議直接撳入 TableCheck 睇實時空位。',
  'https://www.tablecheck.com/en/shops/samoyed-cafe-moffu-harajuku/reserve',
)
add(
  'harry_hara',
  'HARRY Harajuku Terrace',
  'Harajuku',
  'animal',
  35.6672,
  139.7073,
  'HARRY Harajuku Terrace 4-26-5 Jingumae Tokyo',
  '4-26-5 Jingumae 3F. Hedgehogs, otters & chinchillas (~¥1,650 / 30 min). Walk-in OK if available or book online.|原宿神宮前 4-26-5 3樓，有刺蝟、水獺同龍貓（30 分鐘約 ¥1,650 起）。視空位可 Walk-in 或網上預約。',
  'https://harinezumi-cafe.com/',
)
add(
  'mameshiba_hara',
  'Mameshiba Cafe Harajuku',
  'Harajuku',
  'animal',
  35.6716,
  139.7044,
  'Mameshiba Cafe Harajuku 1-6-10 Jingumae Tokyo',
  '1-6-10 Jingumae 3F. Miniature Shiba Inu dogs (~¥1,300 w/ 1 drink). Same-day on-site tickets only (no online booking).|原宿神宮前 1-6-10 3樓，可愛迷你豆柴（約 ¥1,300 包一杯飲品）。不設網訂，需現場即場買當日時段飛。',
  'http://owls-cats-forest.com/',
)
add(
  'owlvillage',
  'Owl Village Harajuku',
  'Harajuku',
  'animal',
  35.6705,
  139.7031,
  'Owl Village Harajuku Tokyo',
  'Near JR Harajuku Station. Calm owl interaction café. Check live slots online or walk in if available.|JR 原宿站附近貓頭鷹咖啡店，可網上查空位預約，視情況亦接受即場入場。',
  'https://owlvillage.jp/harajuku/',
)
add(
  'mocha_sj',
  'Cat Cafe MOCHA Shinjuku',
  'Shinjuku',
  'animal',
  35.6914,
  139.7026,
  'Cat Cafe MOCHA Shinjuku 3-31-5 Shinjuku Tokyo',
  '3-31-5 Shinjuku 6F (steps from LUMINE EST!). Walk-in friendly, no booking needed (~¥220–270/10 min + drink bar).|新宿 3-31-5 6樓（就喺新宿 LUMINE EST 隔離！）。免預約隨時 Walk-in，每 10 分鐘約 ¥220–270＋飲品吧。',
  'https://catmocha.jp/',
)
add(
  'mocha_akiba',
  'Cat Cafe MOCHA Akihabara',
  'Akihabara',
  'animal',
  35.6997,
  139.7709,
  'Cat Cafe MOCHA Akihabara 4-4-3 Sotokanda Tokyo',
  '4-4-3 Sotokanda (near Akihabara Station). Walk-in friendly, no booking needed (~¥220–270/10 min + drink bar).|秋葉原外神田 4-4-3，免預約隨時 Walk-in 睇貓咪，每 10 分鐘約 ¥220–270＋飲品吧。',
  'https://catmocha.jp/',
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
add(
  'tsugabase',
  'TSUGA BASE',
  'Tsugaike',
  'cafe',
  36.7491,
  137.8715,
  'TSUGA BASE 栂池高原',
  'Popular café & bar by Tsugaike base with a warm footbath. Great for coffee or light bites after skiing; check burger fillings for non-beef.|栂池纜車山腳人氣足湯咖啡簡餐店，滑完雪可以邊浸腳邊飲咖啡；點漢堡前先問有冇非牛選擇。',
)
add(
  'furusato',
  'Furusato Soba そば処 ふるさと',
  'Tsugaike',
  'food',
  36.7464,
  137.8723,
  'そば処 ふるさと 小谷村千国乙',
  'Beloved family-run handmade Shinshu soba shop in Tsugaike, also famous for grilled lamb sets (great non-beef option).|栂池人氣手打信州蕎麥麵老店，亦有名物烤羊肉定食，唔食牛好啱食。',
)
add(
  'cloche',
  'Cloche クロッシュ',
  'Tsugaike',
  'food',
  36.7476,
  137.8732,
  'Cloche 栂池高原 小谷村千国乙',
  'Cozy wooden chalet restaurant & bar in Tsugaike serving teishoku, pizza, gratin and fruit liqueurs. Skip the beef bowl and pick non-beef dishes.|栂池溫馨小木屋餐廳，有定食、披薩、焗烤同果實酒；避開牛丼揀其他非牛菜式即可。',
)
add(
  'commons',
  'The Commons',
  'Tsugaike',
  'food',
  36.7472,
  137.8742,
  'The Commons Tsugaike Otari',
  'Stylish Tsugaike dining & craft beer bar with shareable small plates, fried chicken and roasted veggies. Reserve ahead in winter.|栂池高評分時尚餐酒館，有炸雞、烤蔬菜小皿同精釀啤酒。雪季好易滿座，建議提早訂位。',
)
add(
  'tengu',
  'Menya Tenguppara 麺屋 天狗腹',
  'Tsugaike',
  'food',
  36.7481,
  137.8726,
  '麺屋 天狗腹 栂池高原',
  'Warm, hearty ramen and fried chicken right in Tsugaike village. Confirm broth has no beef stock before ordering.|栂池當地拉麵同炸雞小店，滑完雪食碗熱麵好方便；點餐前先問湯底有冇牛。',
)
add(
  'ikoi',
  'Ikoi いこい',
  'Tsugaike',
  'food',
  36.7483,
  137.8718,
  'いこい 栂池高原',
  'Rustic local eatery near Tsugaike Gondola serving karaage fried chicken, pork tonkatsu and udon sets (non-beef friendly).|栂池纜車附近樸實小店，有炸雞定食、吉列豬排同烏龍麵，唔食牛好方便。',
)
add(
  'bigslice',
  'Big Slice Pizza',
  'Tsugaike',
  'food',
  36.7474,
  137.875,
  'Big Slice Pizza Tsugaike',
  '18-inch New York-style pizza by the slice or whole pie in Tsugaike. Easy casual dinner with margherita & non-beef toppings.|栂池 18 吋紐約風披薩，可單片或成個買，有瑪格麗特等非牛口味，輕鬆醫肚。',
)
add(
  'torico',
  'Tori Co. トリコ',
  'Wadano',
  'food',
  36.7144,
  137.8314,
  'Tori Co Hakuba',
  'Popular modern yakitori (charcoal-grilled chicken skewers) izakaya in Hakuba. Ideal for non-beef diners—book ahead!|白馬人氣炭火燒鳥（雞肉串燒）居酒屋，主打雞肉非常啱 Hung！記得提早預約。',
)
add(
  'blizzard',
  'Blizzard Pizza',
  'Happo',
  'food',
  36.6984,
  137.8351,
  'Blizzard Pizza Hakuba Happo',
  'Lively wood-fired pizza and pasta spot opposite Happo Gondola with plenty of non-beef options. Reserve in peak winter.|白馬八方纜車站對面人氣窯烤披薩同意粉，選擇多且非牛友善，雪季建議訂位。',
)
add(
  'maeda',
  'Maeda Soba そば処 まえだ',
  'Happo',
  'food',
  36.6991,
  137.8342,
  'そば処 まえだ 白馬八方',
  'Traditional handmade Shinshu soba in Happo Village. Very popular for lunch and can sell out early.|八方村地道手打信州蕎麥麵老店，午餐人氣高，賣完即止建議早啲去。',
)
add(
  'tottsuan',
  'Ramen Tottsuan らー麺 とっつあん',
  'Hakuba',
  'food',
  36.689,
  137.854,
  'らー麺 とっつあん 白馬',
  'Local favorite near Hakuba Station for rich pork-bone tonkotsu/miso ramen and karaage. Handy before or after the Azusa train.|白馬站附近人氣豚骨／味噌拉麵同炸雞，搭 Azusa 列車前後順路食好方便。',
)
add(
  'miyama',
  'Miyama Honten 深山本店',
  'Echoland',
  'food',
  36.6935,
  137.8405,
  'Miyama Honten Echoland Hakuba',
  'Well-known Echoland spot for crispy, juicy Japanese pork tonkatsu—a great non-beef dinner choice.|白馬 Echoland 知名日式吉列豬排店，外脆內嫩，唔食牛嘅絕佳晚餐選擇。',
)
add(
  'miuramisaki',
  'Miura Misakiko 三浦三崎港',
  'Ueno',
  'food',
  35.7105,
  139.7752,
  '廻転寿司まぐろ問屋 三浦三崎港 上野店 東京都台東区上野6-12-14',
  'Recommended conveyor-belt sushi in Ueno known for generous tuna and fresh seafood. Non-beef friendly!|👍 推薦！上野人氣高 CP 值迴轉壽司，主打吞拿魚同新鮮海鮮，無牛友善。',
)
add(
  'bouya',
  'Yakiniku Bouya 房家 焼肉',
  'Ueno',
  'food',
  35.7094,
  139.7754,
  '焼肉 房家 ホルモン館 上野六丁目店 東京都台東区上野6-6-6',
  'Whole-cow wagyu yakiniku in Ueno 6-chome. Beef-focused—check pork, chicken or seafood options for Hung.|一頭牛和牛燒肉名店（上野 6-6-6）。⚠️ 主打牛肉，Hung 唔食牛要先確認豬／雞／海鮮選擇。',
)
add(
  'noyaki',
  'Noyaki 野焼',
  'Ueno',
  'food',
  35.7107,
  139.7754,
  '野焼 上野店 東京都台東区上野6-12-5',
  'Classic charcoal skewer izakaya in Ueno (6-12-5). Great for pork and chicken skewers—skip any beef items.|上野地道炭火串燒居酒屋（上野 6-12-5），主打豬同雞串燒，落單避開牛肉即可。',
)
add(
  'kamotonegi',
  'Ramen Kamo to Negi 鴨to葱',
  'Ueno',
  'food',
  35.7088,
  139.7749,
  'らーめん 鴨to葱 東京都台東区上野6-4-15',
  'Famous duck & green onion ramen near Ueno/Okachimachi (6-4-15). 100% duck broth—completely beef-free for Hung! Expect a queue.|超人氣鴨湯拉麵（上野 6-4-15）！湯底只用鴨、蔥、水完全無牛，非常啱 Hung，通常要排隊。',
)
add(
  'sinsenan',
  'SinSenAn 心洗庵',
  'Ueno',
  'food',
  35.7082,
  139.775,
  '上野 心洗庵 東京都台東区上野6-1-6',
  'Handmade soba and Japanese sake dining near Ueno/Okachimachi (6-1-6 B1F). Non-beef friendly.|地酒同手打蕎麥麵和食店（上野 6-1-6 B1F），無牛友善，落單留意配菜即可。',
)
add(
  'yamada',
  'Yakiniku Yamada 焼肉 やまだ',
  'Ueno',
  'food',
  35.7085,
  139.772,
  '焼肉 やまだ 東京都台東区上野2-2-8',
  'Popular Ueno yakiniku spot (2-2-8). Beef-focused—confirm non-beef pork/chicken options for Hung.|上野人氣燒肉店（上野 2-2-8）。⚠️ 主打牛肉，Hung 唔食牛要先確認豬／雞等非牛品項。',
)
add(
  'takichi',
  'Yakiton Takichi やきとん多吉',
  'Ueno',
  'food',
  35.7077,
  139.7717,
  'やきとん多吉 上野広小路店 東京都文京区湯島3-39-11',
  'Lively yakiton (grilled pork skewers) izakaya near Ueno-Hirokoji (3-39-11 Yushima). Pork-focused and great for Hung.|上野廣小路人氣烤豬肉串燒居酒屋（湯島 3-39-11），主打豬肉串燒，非牛友善。',
)
add(
  'magurobito',
  'Magurobito 立喰い鮨 まぐろ人',
  'Ueno',
  'food',
  35.7084,
  139.7746,
  '立喰い鮨 まぐろ人 御徒町出張所 東京都台東区上野6-3-7',
  'Fresh, affordable standing sushi bar in Ameyoko (6-3-7, also a branch at 4-4-1). Non-beef friendly.|阿美橫丁平價新鮮立食壽司（上野 6-3-7，另有 4-4-1 廣小路分店），無牛友善。',
)
add(
  'edokko',
  'Kaiten Sushi Edokko 回転寿司 江戸ッ子',
  'Ueno',
  'food',
  35.7106,
  139.7752,
  '回転寿司 江戸ッ子 上野駅前店 東京都台東区上野6-12-12',
  'Conveyor-belt sushi under the JR tracks (6-12-12). Non-beef friendly. Note: rated average (普！).|JR 高架下迴轉壽司（上野 6-12-12），無牛友善（筆記：普！）。',
)
add(
  'tansuke',
  'Yakiniku Isshin Tansuke 焼肉一心たん助',
  'Ueno',
  'food',
  35.7091,
  139.7741,
  '焼肉一心たん助 上野本店 東京都台東区上野4-5-9',
  'Recommended thick-cut beef tongue all-you-can-eat in Ueno (4-5-9 3F). Beef-focused—check non-beef items for Hung!|👍 推薦！上野人氣厚切牛舌放題（上野 4-5-9 3F）。⚠️ 主打牛舌／牛肉，Hung 唔食牛要特別留意非牛菜單。',
)
add(
  'gochi',
  'Yakiniku Gochi 焼肉ごち',
  'Ueno',
  'food',
  35.7084,
  139.7736,
  '和牛焼肉 ごち 上野御徒町店 東京都台東区上野4-3-10',
  'Late-night wagyu yakiniku near Ueno/Okachimachi (4-3-10). Beef-focused—confirm non-beef choices for Hung.|上野御徒町深夜和牛燒肉（上野 4-3-10）。⚠️ 主打和牛，Hung 唔食牛要先問豬／雞選擇。',
)
add(
  'gyubee',
  'Gyubee 街角酒場 牛べぇ (24H)',
  'Ueno',
  'food',
  35.7083,
  139.7738,
  '街角酒場 牛べぇ 東京都台東区上野4-3-1',
  '24-hour izakaya in Ueno (4-3-1), handy for late-night eats. Pick non-beef skewers and dishes for Hung.|上野 24 小時營業居酒屋（上野 4-3-1），宵夜隨時有得食；記得避開牛肉料理。',
)
add(
  'kidori',
  'Kidori 喜どり',
  'Ueno',
  'food',
  35.7091,
  139.7751,
  '喜どり 御徒町店 東京都台東区上野6-5-7',
  'Popular yakitori (grilled chicken skewers) izakaya in Ueno/Okachimachi (6-5-7 B1F). Great non-beef pick for Hung!|上野御徒町人氣燒鳥居酒屋（上野 6-5-7 B1F），主打雞肉串燒，好啱唔食牛嘅 Hung！',
)
add(
  'jugemu',
  'Osaka Jugemu 大阪じゅげむ',
  'Ueno',
  'food',
  35.7098,
  139.7751,
  '大阪じゅげむ 上野御徒町店 東京都台東区上野6-9-1',
  'Osaka-style takoyaki street food in Ameyoko (6-9-1). Quick, tasty non-beef snack.|阿美橫丁人氣大阪章魚燒小食（上野 6-9-1），行街掃街一流（無牛）。',
)
add(
  'sushizanmai',
  'Sushi Zanmai すしざんまい 上野',
  'Ueno',
  'food',
  35.7098,
  139.7723,
  'すしざんまい 上野店 東京都台東区上野2-7-12',
  'Well-known sushi chain in Ueno (2-7-12) with long hours and a big menu. Non-beef friendly.|上野知名連鎖壽司店（上野 2-7-12），營業時間長、款式齊全，無牛友善。',
)
add(
  'torobocchi',
  'Torobocchi 仲卸直営 とろぼっち',
  'Shinjuku',
  'food',
  35.6946,
  139.6987,
  'Torobocchi オークラヤビル 1F 西新宿7-8-10',
  'Toyosu seafood wholesaler izakaya in Nishishinjuku (7-8-10 1F, 5 min from JR Shinjuku West Exit). Famous for sashimi, bluefin tuna and rare aji fry. 11:30–23:00. Great non-beef pick for Hung!|豐洲仲卸直營海鮮居酒屋（西新宿 7-8-10 1F，JR 新宿西口行 5 分鐘）。招牌本吞拿魚刺身、半生炸竹筴魚，營業 11:30–23:00，主打海鮮非常啱 Hung！',
)

export const allPlaces = Object.values(places)
const basePlaceIds = new Set(allPlaces.map((p) => String(p.id)))

export function parseGoogleMapsInput(raw = '') {
  const text = String(raw).trim()
  if (!text) return { point: null, name: '', shortLink: false }
  const shortLink = /maps\.app\.goo\.gl|goo\.gl\/maps/i.test(text)
  let lat = null,
    lng = null
  const bang = text.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/)
  const at = text.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/)
  const qp = text.match(/[?&](?:q|query|ll)=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/)
  const plain = text.match(/^\s*(-?\d+(?:\.\d+)?)\s*[,，\s]\s*(-?\d+(?:\.\d+)?)\s*$/)
  const m = bang || qp || at || plain
  if (m) {
    const a = Number(m[1]),
      b = Number(m[2])
    if (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180) {
      lat = a
      lng = b
    }
  }
  let name = ''
  const placeMatch = text.match(/\/maps\/place\/([^/@?]+)/)
  if (placeMatch) {
    try {
      name = decodeURIComponent(placeMatch[1].replace(/\+/g, ' ')).trim()
    } catch {
      name = placeMatch[1].replace(/\+/g, ' ').trim()
    }
  }
  return { point: lat != null && lng != null ? [lat, lng] : null, name, shortLink }
}

export function syncCustomPlaces(customList = []) {
  for (const key of Object.keys(places)) {
    if (!basePlaceIds.has(String(key))) delete places[key]
  }
  allPlaces.length = 0
  for (const key of basePlaceIds) {
    const k = /^\d+$/.test(key) ? Number(key) : key
    if (places[k]) allPlaces.push(places[k])
  }
  for (const item of customList) {
    if (!item?.id || !Array.isArray(item.point) || item.point.length !== 2) continue
    const entry = {
      id: item.id,
      name: item.name,
      area: item.area || 'Tokyo',
      kind: item.kind || 'visit',
      point: item.point,
      query: item.query || item.name,
      info: item.info || 'Custom saved place.|自訂新增地點。',
      url: item.url || undefined,
      mapsUrl: item.mapsUrl || undefined,
      customPlace: true,
    }
    places[entry.id] = entry
    allPlaces.push(entry)
  }
}
export const zhNames = {
  1: '東急廣場 澀谷 (Tokyu Plaza)',
  2: '純手打 麵與未來 (麺と未来)',
  3: '拉麵 MAIKAGURA',
  4: '燒肉 祿 -ROKU-',
  5: 'OS Drug 藥妝 上野店',
  6: '喜樂 (喜楽)',
  7: '栂池滑雪場飯堂',
  8: '拉麵 はやし田 新宿店',
  9: '池袋 Lumine',
  10: '宇田津 壽司 (Udatsu)',
  11: '小林養雞 新橋店',
  12: 'Ushigoro 燒肉 銀座',
  13: '烏龍麵 慎 (Udon Shin)',
  14: 'i2 cafe 咖啡店',
  15: 'pizza marumo 披薩',
  16: '入鹿東京拉麵 六本木',
  17: 'Qu’il fait bon 水果塔 · 晴空街道',
  18: 'Afternoon Tea 甜點（表參道）',
  19: 'THE BELCOMO 餐廳',
  20: '魚の旨い店 池袋店（海鮮）',
  21: '澀谷 109',
  22: 'Kastane · 新宿 LUMINE EST',
  23: '壽司處 二ノ宮 新宿本店',
  24: 'PREMIER MAI 咖啡店',
  25: '丸之內大廈',
  26: 'Qu’il fait bon 水果塔 · 青山',
  27: 'UBCLINIC 新宿東口',
  28: '秋葉原',
  29: '芝公園',
  30: '上野燦路都星辰酒店',
  31: '麵屋 中川 (MENYA NAKAGAWA)',
  32: 'Beef Kitchen 燒肉 澀谷',
  33: 'Sen 餐廳（池袋）',
  34: '麵散 烏龍麵（原宿）',
  35: '400℃ PIZZA Piu 披薩',
  36: 'あいだや 沾麵 (Aidaya)',
  37: 'Mr. Crepy 可麗餅（代官山）',
  38: 'The Phat Packers 旅館',
  39: '長野站 東口',
  40: 'NewDays 便利店 KIOSK 6D',
  tko: '將軍澳',
  hkg: '香港國際機場 第一航廈',
  tpe: '桃園國際機場 第二航廈',
  nrt: '成田國際機場 第一航廈',
  hnd: '羽田機場 第三航廈',
  tori: '鳥貴族 串燒（上野）',
  cap: 'CAPPINESS 水豚咖啡店（高田馬場）',
  oshi: 'CAPPINESS 水豚咖啡店（押上）',
  asak: 'cafe capyba 水豚咖啡店（淺草）',
  owl: '秋葉原貓頭鷹咖啡店 (Akiba Fukurou)',
  owlpark: '池袋貓頭鷹公園 (Owlpark)',
  mipig_ike: 'mipig 迷你豬咖啡店（池袋）',
  mipig_hara: 'mipig 迷你豬咖啡店（原宿）',
  samoyed_hara: 'moffu 薩摩耶犬咖啡店（原宿）',
  harry_hara: 'HARRY 刺蝟＆水獺咖啡店（原宿）',
  mameshiba_hara: '原宿豆柴咖啡店 (Mameshiba)',
  owlvillage: '原宿貓頭鷹之森 (Owl Village)',
  mocha_sj: 'MOCHA 貓咪咖啡店（新宿・免預約）',
  mocha_akiba: 'MOCHA 貓咪咖啡店（秋葉原・免預約）',
  ocha: '御茶之水',
  market: '東京聖誕市集（芝公園）',
  gyu: '牛角燒肉（濱松町）',
  toraji: '燒肉 Toraji（麻布十番）',
  sj: '新宿站',
  hak: '白馬站',
  ski: '栂池纜車山腳站',
  mat: '松本站',
  sho: '翔峰溫泉飯店 (Hotel Shoho)',
  castle: '松本城',
  nawa: '繩手通',
  tsugabase: 'TSUGA BASE 足湯咖啡簡餐',
  furusato: '蕎麥處 故鄉 (そば処 ふるさと)',
  cloche: 'Cloche 小木屋居酒屋',
  commons: 'The Commons 餐酒館',
  tengu: '麵屋 天狗腹 (拉麵)',
  ikoi: 'いこい 定食屋 (炸雞/豬排)',
  bigslice: 'Big Slice Pizza 紐約披薩',
  torico: 'Tori Co. 炭火燒鳥居酒屋',
  blizzard: 'Blizzard 窯烤披薩',
  maeda: '前田手打蕎麥麵 (Maeda Soba)',
  tottsuan: 'とっつあん 拉麵 (白馬)',
  miyama: '深山本店 炸豬排 (Echoland)',
  miuramisaki: '👍 三浦三崎港 迴轉壽司（上野）',
  bouya: '一頭牛燒肉 房家（上野）',
  noyaki: '野焼 串燒（上野）',
  kamotonegi: 'らーめん 鴨to葱 拉麵（上野）',
  sinsenan: '心洗庵 SinSenAn 蕎麥麵（上野）',
  yamada: '焼肉 やまだ（上野）',
  takichi: 'やきとん多吉 串燒（上野）',
  magurobito: '立喰い鮨 まぐろ人（上野）',
  edokko: '回転寿司 江戸ッ子（上野・普！）',
  tansuke: '👍 焼肉一心たん助 厚切牛舌放題（上野）',
  gochi: '焼肉ごち 深夜和牛（上野）',
  gyubee: '街角酒場 牛兵衛 牛べぇ（上野・24H）',
  kidori: '喜どり Kidori 燒鳥（上野）',
  jugemu: '大阪じゅげむ 章魚燒（上野）',
  sushizanmai: '壽司三昧 すしざんまい（上野）',
  torobocchi: '仲卸直營 とろぼっち 海鮮（西新宿）',
}
export const areaZh = {
  Shibuya: '澀谷',
  Shimokitazawa: '下北澤',
  'Chitose-Funabashi': '千歲船橋',
  Roppongi: '六本木',
  Ueno: '上野',
  Tsugaike: '栂池',
  Shinjuku: '新宿',
  Ikebukuro: '池袋',
  Nakameguro: '中目黑',
  Shimbashi: '新橋',
  Ginza: '銀座',
  Yoyogi: '代代木',
  'Otsuka pin': '大塚定位',
  Ebisu: '惠比壽',
  Oshiage: '押上',
  Omotesando: '表參道',
  Aoyama: '青山',
  Tomigaya: '富谷',
  'Tokyo Station': '東京車站',
  Akihabara: '秋葉原',
  Minato: '港區',
  Harajuku: '原宿',
  Daikanyama: '代官山',
  Nagano: '長野',
  'Hong Kong': '香港',
  Taipei: '台北',
  Tokyo: '東京',
  Takadanobaba: '高田馬場',
  Asakusa: '淺草',
  Ochanomizu: '御茶之水',
  'Shiba Park': '芝公園',
  Hamamatsucho: '濱松町',
  'Azabu-Juban': '麻布十番',
  Hakuba: '白馬',
  Happo: '白馬八方',
  Echoland: '白馬 Echoland',
  Wadano: '白馬和田野',
  Matsumoto: '松本',
}
export function placeName(p, t) {
  if (!p) return ''
  const zh = zhNames[p.id]
  return zh ? t(`${p.name}|${zh}`) : p.name
}
export function placeArea(p, t) {
  if (!p?.area) return ''
  const zh = areaZh[p.area]
  return zh ? t(`${p.area}|${zh}`) : p.area
}
export const kindNames = {
  food: 'Food|美食',
  cafe: 'Cafés|咖啡甜點',
  animal: 'Animal cafés|動物咖啡店',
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
                : { food: 4, cafe: 7, animal: 6, shop: 7, stay: 9, transit: 8, visit: 2 }[p.kind]
export const pinLink = (p) =>
  p.mapsUrl
    ? p.mapsUrl
    : p.cid
      ? 'https://www.google.com/maps?cid=' + p.cid
      : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.query)
export function directions(p, from, mode = 'transit') {
  const args = new URLSearchParams({ api: '1', destination: p.query || p.point.join(','), travelmode: mode })
  if (from) args.set('origin', from.query || from.point.join(','))
  return 'https://www.google.com/maps/dir/?' + args
}
export function appleMapsDirections(p, mode = 'transit') {
  const dirflg = mode === 'walking' ? 'w' : mode === 'driving' ? 'd' : 'r'
  const args = new URLSearchParams({
    daddr: p.point.join(','),
    q: p.query || p.name,
    dirflg,
  })
  return 'https://maps.apple.com/?' + args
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
  animal: '#c84b85',
  shop: '#d9483b',
  visit: '#1f7a64',
  stay: '#7252a3',
  transit: '#2c64a0',
}
export function estimateTravel(d) {
  const walkMin = Math.max(1, Math.round(((d * 1.28) / 4.5) * 60))
  const transitMin = Math.max(5, Math.round(d * 2.3 + 7))
  const driveMin = Math.max(4, Math.round(d * 2.1 + 5))
  const preferWalk = d <= 1.5
  const local = d <= 30
  return {
    walkMin,
    transitMin,
    driveMin,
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

const yamanoteAreas = new Set([
  'Ueno',
  'Akihabara',
  'Ikebukuro',
  'Takadanobaba',
  'Shinjuku',
  'Harajuku',
  'Shibuya',
  'Ebisu',
  'Tokyo Station',
  'Shimbashi',
  'Hamamatsucho',
  'Otsuka pin',
  'Yoyogi',
])
const hakubaAreas = new Set(['Tsugaike', 'Hakuba', 'Happo', 'Echoland', 'Wadano'])

export function travelAdvice(from, to) {
  if (!from || !to) return null
  const d = km(from.point, to.point)
  const est = estimateTravel(d)
  const a = from.area || ''
  const b = to.area || ''
  const pair = [a, b]
  const has = (x) => pair.includes(x)

  if (d <= 0.12) {
    return {
      ...est,
      d,
      bestMode: 'walking',
      headline: 'Right nearby (~1–2 min walk)|就喺隔離（步行約 1–2 分鐘）',
      method: 'Walk|步行',
      walkText: '1–2 min walk|步行 1–2 分鐘',
      altText: '',
    }
  }

  if (hakubaAreas.has(a) && hakubaAreas.has(b)) {
    if (d <= 1.5) {
      const snowWalk = est.walkMin + 4
      return {
        ...est,
        d,
        bestMode: 'walking',
        headline: `Best: Walk (~${est.walkMin}–${snowWalk} min in snow)|建議步行（雪地約 ${est.walkMin}–${snowWalk} 分鐘）`,
        method: 'Walk|步行',
        walkText: `Walk ~${est.walkMin}–${snowWalk} min|步行約 ${est.walkMin}–${snowWalk} 分鐘`,
        altText: '',
      }
    }
    return {
      ...est,
      d,
      bestMode: 'driving',
      headline: `Best: Valley shuttle or taxi (~${est.driveMin} min)|建議搭白馬接駁巴士或的士（約 ${est.driveMin} 分鐘）`,
      method: 'Shuttle / Taxi|接駁巴士／的士',
      walkText: `Walk ~${est.walkMin} min (far in snow)|步行約 ${est.walkMin} 分鐘（雪地太遠）`,
      altText: `Taxi ~${est.driveMin} min|的士／巴士約 ${est.driveMin} 分鐘`,
    }
  }

  if (a === 'Matsumoto' && b === 'Matsumoto') {
    if (d <= 1.8) {
      return {
        ...est,
        d,
        bestMode: 'walking',
        headline: `Best: Walk (~${est.walkMin} min)|建議步行（約 ${est.walkMin} 分鐘）`,
        method: 'Walk|步行',
        walkText: `Walk ~${est.walkMin} min|步行約 ${est.walkMin} 分鐘`,
        altText: d > 0.9 ? `Taxi ~${est.driveMin} min|的士約 ${est.driveMin} 分鐘` : '',
      }
    }
    return {
      ...est,
      d,
      bestMode: 'driving',
      headline: `Best: Hotel shuttle or taxi (~${est.driveMin} min)|建議搭酒店接駁車或的士（約 ${est.driveMin} 分鐘）`,
      method: 'Shuttle / Taxi|接駁車／的士',
      walkText: `Walk ~${est.walkMin} min|步行約 ${est.walkMin} 分鐘`,
      altText: `Taxi ~${est.driveMin} min|車程約 ${est.driveMin} 分鐘`,
    }
  }

  if (d > 30) {
    return {
      ...est,
      d,
      bestMode: 'transit',
      headline: `Intercity train (JR Azusa / Shinkansen · ${distance(d)})|跨地區行程：建議搭 JR 特急／新幹線（相距 ${distance(d)}）`,
      method: 'JR Limited Express|JR 特急列車',
      walkText: '',
      altText: 'Check live JR timetable|請查 JR 實際班次',
    }
  }

  if (d <= 1.3) {
    return {
      ...est,
      d,
      bestMode: 'walking',
      headline: `Best: Walk (~${est.walkMin} min)|建議步行（約 ${est.walkMin} 分鐘）`,
      method: 'Walk|步行',
      walkText: `Walk ~${est.walkMin} min|步行約 ${est.walkMin} 分鐘`,
      altText: d >= 0.8 ? `Or 1-stop transit ~${est.transitMin} min|或搭車約 ${est.transitMin} 分鐘` : '',
    }
  }

  let line = 'JR / Tokyo Metro|JR 或東京地鐵'
  if (yamanoteAreas.has(a) && yamanoteAreas.has(b)) {
    line = 'JR Yamanote Line|JR 山手線'
  } else if (has('Ochanomizu') && (has('Akihabara') || has('Shinjuku') || has('Yoyogi'))) {
    line = 'JR Chuo-Sobu Line|JR 中央・總武線'
  } else if (has('Shimokitazawa') || has('Chitose-Funabashi')) {
    line = 'Odakyu Line (via Shinjuku)|小田急線（經新宿）'
  } else if (has('Daikanyama') || has('Nakameguro')) {
    line = 'Tokyu Toyoko Line (via Shibuya)|東急東橫線（經澀谷）'
  } else if (has('Asakusa') || has('Oshiage')) {
    line = 'Ginza / Asakusa Subway|東京地鐵銀座線／淺草線'
  } else if (has('Roppongi') || has('Azabu-Juban') || has('Shiba Park') || has('Minato')) {
    line = 'Toei Oedo / Mita Subway|都營大江戶線／三田線'
  } else if (has('Omotesando') || has('Aoyama') || has('Ginza')) {
    line = 'Tokyo Metro Ginza / Chiyoda|東京地鐵銀座線／千代田線'
  }

  return {
    ...est,
    d,
    bestMode: 'transit',
    headline: `Best: ${line.split('|')[0]} (~${est.transitMin} min)|建議搭 ${line.split('|')[1]}（約 ${est.transitMin} 分鐘）`,
    method: line,
    walkText:
      d <= 3.5
        ? `Walk ~${est.walkMin} min|行路約 ${est.walkMin} 分鐘`
        : `Too far to walk (~${est.walkMin} min)|唔建議行路（約 ${est.walkMin} 分鐘）`,
    altText: `Taxi ~${est.driveMin} min|的士約 ${est.driveMin} 分鐘`,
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
