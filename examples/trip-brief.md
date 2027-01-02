# Completed brief · Two days by the harbour

[繁體中文](trip-brief.zh-TW.md) · [Blank brief](../docs/TRIP_BRIEF.md) · [Compare the finished trip.json](trip.json) · [Work with an AI assistant](../docs/AI_GUIDE.md)

This fictional schedule is for teaching. The dates and times help test the app. The places and coordinates come from the [MIT Portugal starter](../src/trip.json).

## 01 · Trip

- **Title in Traditional Chinese and English** 河港兩日散步 / Two days by the harbour
- **App name and new trip ID** Harbour Walks / `harbour-walk-2027`
- **Destination, start date and length** Portugal / 2027-09-18 / 2 days
- **One time zone for the whole trip** `Europe/Lisbon`. Use local time on a 24-hour clock.
- **Travellers and purpose** Two friends who enjoy photography want to walk down to the river each day and read photo tips offline.
- **Audience** Suitable for a public tutorial. Prepare a local preview first. Ask before uploading or publishing.

## 02 · Daily plan

| Date | City and local name | Theme | Transfer or reminder |
| --- | --- | --- | --- |
| 2027-09-18 | Lisbon / Lisboa | From red roofs to the Tagus | Photograph the same river from a distance and up close |
| 2027-09-19 | Porto / Porto | A train on the wall and boats on the river | Arrange travel between cities separately. The walk starts at 14:00. |

| Day | Time | Stop and local name | Latitude | Longitude | Detail to include | Image file |
| --- | --- | --- | --- | --- | --- | --- |
| D1 | 09:15 | Santa Luzia lookout / Miradouro de Santa Luzia | 38.7118 | -9.1301 | A glimpse of water between the red roofs | tiles.svg |
| D1 | 10:45 | Commerce Square / Praça do Comércio | 38.7076 | -9.1366 | The wake of a passing boat | lisbon.svg |
| D2 | 14:00 | São Bento station / Estação de São Bento | 41.1456 | -8.6109 | Modes of travel painted on tiles | tiles.svg |
| D2 | 16:00 | Ribeira waterfront / Cais da Ribeira | 41.1406 | -8.6131 | Sounds of boats by the quay | porto.svg |

## 03 · Writing and artwork

- **Format** Illustrated guide. Label the dates and times as examples on the home page. Add a short introduction to each day. Focus each stop on one detail in Traditional Chinese and carry the idea across naturally in English.
- **Expanded reading** Only São Bento station on day 2 needs a story, a practical tip and a photo idea. Write original copy and link to [Visit Portugal’s station guide](https://www.visitportugal.com/en/content/cp-comboios-de-portugal-estacao-de-sao-bento).
- **Image permissions** Use TripWeave’s existing MIT illustrations in `src/assets/`. Keep the copyright and licence notices. No photographs are needed.
- **Appearance and settings** Use `mark.svg` for the logo and `porto.svg` for the cover. Set the primary colour to `#155064` and the accent to `#99401e`. Use `assistant: null` and `weather: false`.

## 04 · Delivery and checks

Work in a copy of the MIT starter. Return the complete `src/trip.json`, a list of the illustrations and the test results. Leave out train times, prices and accommodation details.

- [ ] Two days with four stops. Walk from the lookout to the square on day 1 and from the station to the river on day 2. Check for two pins on each map.
- [ ] Search for `D2 Sao Bento` to find São Bento station. Open **A closer look** and switch to Traditional Chinese. The story should stay open.
- [ ] If you have project access, build and test the copy. Wait for **Saved offline**, disconnect and reopen the guide. Check that the artwork and station story load offline. The external reference needs a connection. List any checks you could not run.
- [ ] Use only the Portugal starter artwork. Include no private details or Central Europe showcase assets.
