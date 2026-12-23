Selection of useful car tools
published at https://cartools.robfenlon.com

## Development

Needs Node 22.22.2 or later.

```sh
npm ci
npm start          # dev server on http://localhost:3000
npm test           # tests, re-run on change
npm test -- --run  # tests, run once
npm run lint
npm run build      # production build in build/
npm run preview    # serve the production build
```

## Adding autotest events

Each event in the Autotest Library is a folder. Its name is used in links, so stick to lowercase letters, numbers and hyphens:

```
src/applications/autotest-library/events/winter-autotest-2026/event.json
src/applications/autotest-library/events/winter-autotest-2026/test-1.json
src/applications/autotest-library/events/winter-autotest-2026/test-2.json
```

Save the tests from the Autotest Mapper, and describe the event in `event.json`:

```json
{
  "name": "Winter Autotest",
  "date": "2026-12-27",
  "location": "The Airfield",
  "description": "Anything else worth knowing." // optional
}
```

Everything in `event.json` is optional. The newest event is listed first.
The test files are readable enough to edit by hand. The format is described in `src/applications/autotest-map/mapFile.js`.

Anything pushed to `main` is public, so wait to push a test that competitors shouldn't see yet.
