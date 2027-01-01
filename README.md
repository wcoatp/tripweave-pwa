[繁體中文](README.zh-TW.md) · **English**

![TripWeave. Your journey, your app. An illustrated Lisbon tram overlooking the Tagus.](docs/cover.png)

# TripWeave

**Turn your itinerary into a bilingual travel guide you can install and read offline.** Build it once, send a link and let everyone bring their own copy. Travelers need only a browser.

[**Try the Portugal demo**](https://wcoatp.github.io/tripweave-pwa/) · [Get started](docs/QUICKSTART.md) · [Install on a phone](docs/USER_GUIDE.md) · [Download v1.0.0](https://github.com/wcoatp/tripweave-pwa/releases/tag/v1.0.0)

| Before you go | On the day | Find a stop |
| :---: | :---: | :---: |
| [<img src="docs/media/en/01.png" width="218" alt="Portugal overview, dates and countdown">](docs/media/en/01.png) | [<img src="docs/media/en/02.png" width="218" alt="Lisbon day plan with times and destinations">](docs/media/en/02.png) | [<img src="docs/media/en/05.png" width="218" alt="Porto route with a selected stop">](docs/media/en/05.png) |

[See all 12 screens in both languages](docs/SCREENSHOTS.md) · Watch [a day trip](docs/media/journey.gif), [the map with simulated location](docs/media/route.gif) or [installation help and an offline restart](docs/media/offline.gif).

## Take the guide with you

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

## License

[MIT](LICENSE) covers the code, documentation and Portugal sample here. Separate editorial materials and the character from the bespoke guide remain reserved and are excluded. Review [service terms and credits](THIRD_PARTY_NOTICES.md) before deployment. Disable the free live forecast for commercial use.
