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

In the Autotest Mapper, save each test, then put the files in a folder named after the event:

```
src/applications/autotest-library/events/2026-12-27 Winter Autotest/test-1.json
src/applications/autotest-library/events/2026-12-27 Winter Autotest/test-2.json
```

They're shown in the Autotest Library. Start the folder name with the date to list the newest first.
Anything pushed to `main` is public, so wait to push a test that competitors shouldn't see yet.
