[繁體中文](README.zh-TW.md) · **English**

# TripWeave

**Turn an itinerary into a bilingual travel guide you can install and read offline.** Join Xiaoli at 41 stops in seven towns and cities across three countries, from Budapest to Prague. Then build your own guide with the Portugal starter.

[**Explore 14 days in Central Europe**](https://wcoatp.github.io/tripweave-pwa/central-europe/) · [Try the Portugal starter](https://wcoatp.github.io/tripweave-pwa/) · [Get started](docs/QUICKSTART.md) · [Download v1.2.0](https://github.com/wcoatp/tripweave-pwa/releases/tag/v1.2.0)

| Central Europe by the water | Meet Xiaoli | A roof above Vienna |
| :---: | :---: | :---: |
| [<img src="https://wcoatp.github.io/tripweave-pwa/central-europe/screens/en-home.png" width="210" alt="Budapest at night and a choice of three trip previews">](https://wcoatp.github.io/tripweave-pwa/central-europe/) | [<img src="https://wcoatp.github.io/tripweave-pwa/central-europe/screens/en-helper.png" width="210" alt="Six travel tools in Xiaoli’s menu">](https://wcoatp.github.io/tripweave-pwa/central-europe/) | [<img src="https://wcoatp.github.io/tripweave-pwa/central-europe/screens/en-story.png" width="210" alt="The tiled roof of St Stephen’s Cathedral and its Vienna story">](https://wcoatp.github.io/tripweave-pwa/central-europe/#/place/6/0) |

Photo credits for resized and cropped images · Danube by [Florian Fèvre](https://commons.wikimedia.org/wiki/File:Danube_and_Hungarian_Parliament_Building_by_night.jpg) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)) · cathedral roof by [Trafoberk~commonswiki](https://commons.wikimedia.org/wiki/File:Stephansdom_Wien_Roof.jpg) ([CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)). [All photo credits](https://wcoatp.github.io/tripweave-pwa/central-europe/#/credits) · [Rights to Xiaoli and the stories](THIRD_PARTY_NOTICES.md)

## v1.2.0 · A minute in Vienna

Open [day 7 on the road](https://wcoatp.github.io/tripweave-pwa/central-europe/?lang=en&demo=during&day=7#/home). Set the clock to **10:58** and see where you're heading in two minutes. Search for **Stephansdom** to find St Stephen’s Cathedral, then choose **Copy link to this page** to send someone the same stop.

Xiaoli changes poses as you explore. Opening a public stop in LINE can bring up an illustrated, seven-step guide to Safari or Chrome. You can skip it for the day. Prefer a plain **+** button? Hide Xiaoli under **More → Reading & display**. Portugal uses the same tools with a **+** from the start.

[Watch the 12-second tour](https://wcoatp.github.io/tripweave-pwa/central-europe/screens/en-tour.gif) · [24 mobile screenshots](docs/SCREENSHOTS.md) · [Check offline files](https://wcoatp.github.io/tripweave-pwa/central-europe/#/offline) · [Install guide](https://wcoatp.github.io/tripweave-pwa/central-europe/#/install)

## Try three moments from the same trip

Open the [Central Europe showcase](https://wcoatp.github.io/tripweave-pwa/central-europe/) and switch between previews. Each of the 41 stops has a story in English and Traditional Chinese. Dates, times and weather are simulated.

1. **Before** · Choose **Check offline access** and wait for **Saved offline**.
2. **On the road** · Choose any day and time, or open [day 7 in Vienna](https://wcoatp.github.io/tripweave-pwa/central-europe/#/day/6). Tap Xiaoli for the [route map](https://wcoatp.github.io/tripweave-pwa/central-europe/#/map/6), then visit the first stop to read about the cathedral roof. Tap **繁中** to switch languages without losing your place.
3. **Back home** · Choose **Write about Prague** and try a sample journal entry about the last afternoon by the river. Notes and photos stay in this browser. Keep your own backup of anything important.

[Day plan screenshot](https://wcoatp.github.io/tripweave-pwa/central-europe/screens/en-day.png) · [Map screenshot](https://wcoatp.github.io/tripweave-pwa/central-europe/screens/en-map.png) · [Install on a phone](docs/USER_GUIDE.md)

## Portugal by rail · MIT starter

[Explore Lisbon, Sintra and Porto](https://wcoatp.github.io/tripweave-pwa/) over three days. This is the guide included in the source and the deployment ZIP. You can replace its stories, dates, colours and artwork with your own.

![TripWeave. Your journey, your app. An illustrated Lisbon tram overlooking the Tagus.](docs/cover.png)

| Before you go | On the day | Find a stop |
| :---: | :---: | :---: |
| [<img src="docs/media/en/01.png" width="218" alt="Portugal overview, dates and countdown">](docs/media/en/01.png) | [<img src="docs/media/en/02.png" width="218" alt="Lisbon day plan with times and destinations">](docs/media/en/02.png) | [<img src="docs/media/en/05.png" width="218" alt="Porto route with a selected stop">](docs/media/en/05.png) |

**v1.0.0 archive** · [24 screenshots in two languages](docs/SCREENSHOTS.md) and three walkthroughs of [a day trip](docs/media/journey.gif), [the map with simulated location](docs/media/route.gif) and [installation help with an offline restart](docs/media/offline.gif).

### Take the Portugal guide with you

1. Open the demo in Safari or Chrome. Choose **Lisbon** and tap the first stop. Try **繁中** to see the same page in Traditional Chinese.
2. Check **More → Offline access**. Once it says **Saved offline**, try reopening the guide in airplane mode. On trip dates, a fresh launch opens today's plan in the itinerary's time zone.
3. Use the map to explore the order of stops. Check the weather on request. Add a photo or a note to a day's journal. Your entries stay in this browser.

The route is a diagram. External directions and live weather need a connection. Use fictional notes in the shared demo and keep your own copies of important photos. [Privacy and storage](docs/PRIVACY.md)

## Make your own

Use Node.js 22.2+ (24 recommended). There are no runtime dependencies, accounts or API keys required for the sample.

```sh
git clone https://github.com/wcoatp/tripweave-pwa.git
cd tripweave-pwa
npm ci
npm run build
npm test
npm start
```

Open [the local guide](http://127.0.0.1:4173/). Download starter settings in **More → Make it yours**. Replace [src/trip.json](src/trip.json), edit your stops, choose a fresh trip ID and rebuild. Run `npm run release` to make the static site ZIP and checksum.

| I want to… | Start here |
| --- | --- |
| Try a feature or troubleshoot installation | [Features](docs/FEATURES.md) · [Traveler guide](docs/USER_GUIDE.md) |
| Replace the sample with my itinerary | [Customization](docs/CUSTOMIZATION.md) · [Quick start](docs/QUICKSTART.md) |
| Host a guide on Pages, Firebase or another HTTPS server | [Deployment](docs/DEPLOYMENT.md) |
| Understand changes and limitations | [Editions](docs/VERSIONS.md) · [Changelog](CHANGELOG.md) · [Roadmap](docs/ROADMAP.md) |
| Help improve the project | [Contributing](CONTRIBUTING.md) · [Report a security issue](SECURITY.md) |

## License scope

[MIT](LICENSE) covers the code, documentation text and Portugal starter. A separate branch serves the Central Europe showcase assets. They are excluded from `main` and the deployment ZIP. Rights to Xiaoli and the Central Europe stories are reserved for viewing in the guide, online and offline. These materials and the photos in the linked screenshots fall outside MIT. [Individual photo terms](https://wcoatp.github.io/tripweave-pwa/central-europe/#/credits) apply.

Review [rights and services](THIRD_PARTY_NOTICES.md) before deployment. For commercial use, disable the free live forecast or arrange appropriate service access.
