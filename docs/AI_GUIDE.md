# Build your own travel app with AI

[繁體中文](AI_GUIDE.zh-TW.md) · [Blank trip brief](TRIP_BRIEF.md) · [A completed brief](../examples/trip-brief.md)

**Start with the MIT-licensed Portugal project. Use Central Europe for design ideas.** The same core powers both guides. You can add a daily introduction, a different photo at each stop and an expandable story to your own copy of the starter.

| What would you like to do? | Where to start |
| --- | --- |
| Make an app for a trip | Use the starter ZIP below or get the source from the [main branch](https://github.com/wcoatp/tripweave-pwa). Keep the copyright and permission notices in [LICENSE](../LICENSE) and replace the Portugal itinerary. |
| See how it feels on a phone | Try search, maps and the journal in [Portugal](https://wcoatp.github.io/tripweave-pwa/). Open [Central Europe](https://wcoatp.github.io/tripweave-pwa/central-europe/) to see how the photographs and stories fit together. |
| Give your trip a magazine feel | Use the starter’s optional reading fields with your own photographs and writing. The simulated clock and Xiaoli’s poses are exclusive to the showcase. |

Xiaoli, the showcase stories and their appearances in screenshots and animations are reserved. Check each photo’s license, source and credit requirements separately. A useful design instruction for an AI is “Show a short introduction first. Let me expand it for the story, a practical tip and a camera angle.” Leave the display branch, character art and editorial text out of your project. See [Rights and services](../THIRD_PARTY_NOTICES.md).

## 1. Get an editable copy

The easiest option is [tripweave-starter-v1.7.0.zip](https://github.com/wcoatp/tripweave-pwa/releases/download/v1.7.0/tripweave-starter-v1.7.0.zip). [Verify the ZIP](DEPLOYMENT.md#verify-one-zip) against the line for its filename in `SHA256SUMS.txt`. Extract it and open `START-HERE.html` in a browser. This page comes only in the Starter ZIP and lets you choose a language and copy any of the four prompts offline.

Give the archive and your completed brief to an AI that can read ZIP files. Ask it to open [START-HERE.md](../START-HERE.md) first. If your assistant works with folders, open the extracted folder that contains `package.json`, `src/` and `scripts/`. Keep an untouched copy.

You can also select `main` on GitHub and choose **Code → Download ZIP**, or download **Source code (zip)** from the matching [release](https://github.com/wcoatp/tripweave-pwa/releases). Choose the full repository source if you want the GitHub Actions workflows. The similarly named `tripweave-pwa-v1.7.0.zip` is the ready-to-host Portugal website. Choose **starter** or the source archive when you want AI to customize the project.

## 2. Try a two-day walk

Compare the [brief for Two days by the harbour](../examples/trip-brief.md) with the [finished itinerary](../examples/trip.json). The example runs on 18–19 September 2027 in the `Europe/Lisbon` time zone. Day one takes you from the Santa Luzia viewpoint to Praça do Comércio in Lisbon. In Porto, day two starts at São Bento station and finishes by the river in Ribeira.

You can start with one small change.

> Use examples/trip.json as a starting point and save the result to src/trip.json in the working copy. Change the trip title to “A Weekend by the Water” in English and “沿著河岸過週末” in Traditional Chinese. Keep the dates, stop order and coordinates. Show me which fields changed.

For your own trip, start with a fresh copy of the template and fill out the [blank brief](TRIP_BRIEF.md). Enter a start date, one time zone for the whole journey and the cities, times, stops and verified coordinates for each day. Include filenames and rights information for your photos. While you’re still choosing pictures, try the starter illustrations and replace them before sharing.

**Send only material you can share.** For a tour itinerary, extract the dates, places and times yourself and write your own observations. Leave out names, booking codes, passports, ticket barcodes, private addresses and embedded photo locations. A public site exposes its itinerary and images. Keep personal details on your device and protect the device and any backups.

## 3. Give the AI a clear assignment

In either v1.7.0 guide, go to **More → Build with AI**. Choose **AI can edit my project** or **Chat only**, then **Simple itinerary** or **Illustrated guide**. Tap **Copy instructions** or **Save .txt**. Fill in the brackets after pasting the prompt into your AI, or attach your completed brief. The app never sends your trip to an AI service.

### If the AI can edit files and run commands

Open a working copy of the extracted project in the coding assistant. Supply the brief and any approved images. You can paste this prompt directly.

```text
Build my bilingual travel app from this MIT-licensed TripWeave source.
Read START-HERE.md, src/trip.json, src/core.js, docs/CUSTOMIZATION.md and THIRD_PARTY_NOTICES.md
alongside the attached brief. Summarize dates, time zone and stop counts for each day.
Flag missing details and ask me to confirm uncertainties. Never invent coordinates,
opening hours or usage rights.

Work only in this copy. Keep LICENSE and third-party notices. Leave the display branch,
Xiaoli and showcase stories out. Use a new trip id, set assistant to null and weather to false, and omit edition
and credits. After I confirm, update src/trip.json and only the necessary assets
under src/assets/. Preserve existing features and tests.
Write every stop in Traditional Chinese and English. Understand the purpose of the
original text before writing natural copy in the other language. Keep local names.

Follow the mode in my brief. For an illustrated guide, use my material to add
day introductions, expandable reading cards and verified sources. Record any
new image credits and permissions in THIRD_PARTY_NOTICES.md. In the project root,
run npm ci, npm run check:trip and npm run release. Preview with npm start.
Return the changes, full source, deployment ZIP, checksum and preview instructions. Separate actual results from untested steps
and open questions. Do not publish, upload or replace any existing site.
```

### If the AI only replies in chat

Attach the clean [sample trip.json](../src/trip.json), the [field guide](CUSTOMIZATION.md), a list of usable image filenames and your brief. If attachments are unavailable, paste the relevant text. Ask for just the itinerary.

```text
Create a complete trip.json using the attached TripWeave format.
Ask about missing required details before generating the file. If you cannot run
the checks, tell me during that first step. Once we agree on the details, return
only valid JSON in English and Traditional Chinese, with no comments, code fences
or omitted sections. Use a new trip id and only the image filenames I supplied.
Set assistant to null and weather to false, and omit edition and credits.
Write natural English that preserves the meaning of the Chinese, including names,
times and quantities. Deliver the itinerary only. Do not publish.
```

Save the answer as UTF-8 in your working copy at `src/trip.json`. If you cannot run the build, send the source folder, new JSON and approved images to a collaborator or coding assistant that can. Ask for the deliverables below. **A JSON file is an itinerary. You still need a built site and a web address to install the app.**

## 4. Build, check and share

Use Node.js 22.2 or later with npm in the source folder. These commands check the teaching example, then check and build the itinerary at `src/trip.json`.

```sh
npm ci
npm run check:trip -- examples/trip.json
npm run check:trip
npm run release
npm start
```

The example check uses the original illustrations. If you removed them, skip the second command. Checking the example leaves your current itinerary untouched. To preview the two-day walk, first replace `src/trip.json` in a working copy with [examples/trip.json](../examples/trip.json), then build. Search for `D2 Sao Bento`. Open São Bento station, expand **A closer look** and switch languages. The card should stay open.

| What you receive | How to check it |
| --- | --- |
| Itinerary and pictures | Check the dates, order, map positions and credits against your brief. A valid coordinate can still point to the wrong entrance. |
| Editable source and running preview | Open the [local preview](http://127.0.0.1:4173/) on the same computer. Check the first and last days. Try search and switch languages after selecting the second pin on a map. Press Ctrl+C to stop the server. |
| Built website | Look for the site in `dist/` and the deployment ZIP and `SHA256SUMS.txt` in `release/`. The build packages only the website. Keep your source separately for later changes. |
| A phone-ready link | After approving publication, use the [deployment guide](DEPLOYMENT.md) to host the contents of `dist/` at your own HTTPS address. Install the app on a phone. Wait for **Saved offline**, disconnect, reopen and read a stop. |

For an illustrated guide, add an optional daily `intro` and a `connection` when changing cities. Where you have enough material, add bilingual `story`, `tip` and `shot` fields plus an HTTPS `source` together. See the [customization guide](CUSTOMIZATION.md).

If a check fails, remove personal information from the error and relevant fields, then send them back with this request.

> Explain which day and stop the error refers to. For example, days[1].stops[0] means the first stop on day two. Fix only the necessary fields. Keep validation and tests in place. Rerun the failing check and build, then tell me what passed and what I still need to verify.
