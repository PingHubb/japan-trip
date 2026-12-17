# Japan Trip

A nine-day travel planner for two. English and Traditional Chinese, with Cantonese notes. Open a date, tap a stop for the journey, or tap the timeline icon to check it off. Plans on days 2, 3, 7 and 9 control the optional schedules. Use Places to find other stops, filter the original 40 pins, or add a timed visit.

## Local development

Use Node 22.12+ or 24 with npm.

```sh
npm ci
npm test
npm run dev
npm run build
npm run preview
```

Run the production build over HTTPS or localhost for offline caching. After the first online load, the service worker stores app files, local flight geography, and itinerary data. A browser may evict this cache. Street tiles, location lookups, sign-in and external navigation require network access. The device browser stores favorites, selected plans, extra stops, notes, packing checks and completion. It does not sync across phones. Anyone with the link can open the full site without signing in. Share a plain text snapshot to include your choices and notes.

## Data and assumptions

- The itinerary, original place list and packing list come from the December trip archive. Booking confirmations, IDs, QR codes and payment documents are excluded. Keep the original archive separately on both devices.
- Saved pins 1–40 use the coordinates and place IDs from the linked Google Maps list. Additional markers are approximate, with Maps searches by name or address. Distances use the haversine formula. Lines are schematic. Times for optional visits, ground transfers and hotel arrivals are suggestions. The original prices and availability are historical. No API books or changes tickets.
- Default suggestions include indoor shopping first, early sushi, Gyu-Kaku, a quiet Christmas, and the earlier Azusa 46. Matsumoto Castle and Nawate Street are optional additions.
- Reference links include [JR East](https://www.jreast.co.jp/nagano/suica-matsumoto/), [Keisei](https://www.keisei.co.jp/keisei/tetudou/skyliner/us/directions/ueno.php), [Haneda Airport](https://www.tokyo-haneda.com/en/access/train/index.html?tab=terminal3), [Evergreen](https://www.evergreen-skischool.com/pre-arrival-information-before-you-arrive/), [Hotel Shoho](https://www.hotel-shoho.jp/access/), [Tokyo Christmas Market](https://tokyochristmas.net/), [Cappiness](https://cappiness.jp/faq), [cafe capyba](https://cspace.co.jp/our-shop/) and [Akiba Fukurou](https://akiba2960.com/access/).
- Flight geography is a simplified regional extract of Natural Earth via world-atlas. Ground maps use Leaflet and [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Illustrations are generated travel art, not venue photographs. DM Sans and Fraunces are bundled via Fontsource.
