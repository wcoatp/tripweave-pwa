# My travel app brief

[繁體中文](TRIP_BRIEF.zh-TW.md) · [See a completed brief](../examples/trip-brief.md) · [Work with an AI assistant](AI_GUIDE.md)

Copy the sections below and replace the brackets. Add one row per day and one per stop. Write “to confirm” for missing details. Remove names, phone numbers, booking references, ticket codes, private addresses and photo location metadata before sharing anything with an AI assistant.

## 01 · Trip

- **Title in Traditional Chinese and English** [Chinese] / [English, or ask the assistant to suggest a title that fits the trip]
- **App name and new trip ID** [short name on the phone] / [lowercase letters, digits and hyphens, e.g. harbour-walk-2027]
- **Destination, start date and length** [country or region] / [YYYY-MM-DD] / [number of days]
- **One time zone for the whole trip** [e.g. Europe/Lisbon]. Use a 24-hour clock. Day 1 is the start date.
- **Travellers and purpose** [Who will use the app? What should it help them do?]
- **Audience** [local preview only / suitable for public display]. Ask before uploading or publishing.

## 02 · Daily plan

| Date | City and local name | Theme | Transfer or reminder |
| --- | --- | --- | --- |
| [YYYY-MM-DD] | [city / local spelling] | [highlight] | [connection to check, time to allow] |

| Day | Time | Stop and local name | Latitude | Longitude | Detail to include | Image file |
| --- | --- | --- | --- | --- | --- | --- |
| D1 | [HH:MM] | [stop / local spelling] | [number] | [number] | [one thing to look for] | [filename] |

## 03 · Writing and artwork

- **Format** [Simple itinerary / Illustrated guide]. Write a short introduction to each stop in Traditional Chinese and English. Keep the meaning and let each language sound natural.
- **Expanded reading** [which stops?]. Include a story, a practical tip, a photo idea and one verified HTTPS source per selected stop. [Supply links or omit all four fields for now.]
- **Image permissions** [filename, use, creator, source, permitted audience and required credit]. If artwork is missing, use the MIT illustrations in the Portugal starter and identify them as illustrations.
- **Appearance and settings** [logo, cover and colours]. Default to no character and no live weather. [Describe any changes.]

## 04 · Delivery and checks

Start with the MIT starter on TripWeave’s default branch. List gaps and conflicts first. Ask about unverified coordinates and timetables. Put the bilingual itinerary in date order and keep the licence files.

- **AI with project access** After I confirm, update a copy of `src/trip.json` and any approved images. Record new image credits in `THIRD_PARTY_NOTICES.md`. Report the changes, actual test results and any checks you could not run.
- **Chat only** During the initial review, list the images I need, credits to add to `THIRD_PARTY_NOTICES.md` and checks I must run myself. After I confirm, reply with only the complete, valid JSON to save as `src/trip.json`. Leave out explanations, comments and Markdown fences.

### Checklist for whoever builds the app

- [ ] Check day and stop counts, sequence, time zone and the selected map stop against this brief.
- [ ] Search for [query] and find [expected stop]. Switch languages and stay on that stop.
- [ ] Build and test a copy. Check the artwork and reopen offline. Say which checks you could not run.
- [ ] Confirm that text and images can be used as intended and that the package contains no private information or unlicensed material.
