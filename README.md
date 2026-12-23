# Car Tools

A handful of tools for the garage and the start line, published at https://cartools.robfenlon.com.

- [The tools](#the-tools)
- [Drawing a test](#drawing-a-test)
- [The Autotest Library](#the-autotest-library)
- [Adding an event](#adding-an-event)
- [Map file format](#map-file-format)
- [Development](#development)
- [Deployment](#deployment)

## The tools

| Tool | What it does |
| --- | --- |
| **Time Card Jogging** | Works out when a car is due from the first car's time, with cars leaving at one-minute intervals. Can start from car 0, and use a 12 or 24 hour clock. |
| **Headlight Aiming** | Takes the distance to a wall, the lamp height and the distance between the lamps, and shows where the beams should land. They dip 1.25% of the distance, and move 1% of it to the left. |
| **Tyre Size Calculator** | Compares tyre sizes side by side: sidewall, radius, diameter, circumference and revolutions per km or mile. |
| **Autotest Mapper** | Draws autotest diagrams with gates, pylons, scenery and the route. |
| **Autotest Library** | Shows the test diagrams from previous events. |

## Drawing a test

1. Add gates, pylons and scenery from the toolbar. Gates and pylons follow the mouse until you click. Scenery is drawn by dragging.
2. Choose **Draw Route**, then click along the path the car takes. Switch between **Forward** and **Reverse** as you go; reversing is drawn dashed. Double-click to finish.
3. Optionally, **Highlight** parts of the route. Pick a colour, then click where it should start and where it should end.
4. Fill in the event name and test number, then **Save** or **Print**.

With the route selected:

- drag a dot to reshape it
- drag a hollow dot to add a point
- double-click a dot to remove it
- double-click the line to reverse that section
- click **+** to carry on drawing

| Key | Action |
| --- | --- |
| `Ctrl+Z` | Undo |
| `Ctrl+Y` or `Ctrl+Shift+Z` | Redo |
| `Ctrl+C`, `Ctrl+V` | Copy and paste |
| `Delete` or `Backspace` | Delete the selection, or the last point while drawing a route |
| Arrow keys | Nudge the selection, further with `Shift` |
| `R` | Switch between forward and reverse while drawing |
| `Enter` | Finish the route |
| `Esc` | Finish the route, or cancel what you're placing |

**Save** downloads the map as a `.json` file, and **Load** opens one again. A drawing is kept while you use other tools, but is lost if you refresh or close the page.

## The Autotest Library

Each event has its own page, and so does each test, so either can be shared as a link.

- **Print** a single test, or **Print all tests** for an event, one to an A4 page.
- **Highlighting** shows or hides the coloured sections, including on prints. It's off to begin with, and the browser remembers your choice.
- **Edit a copy** opens a test in the mapper without changing the original.
- **Full screen** shows just the diagram. Swipe, or use the arrow keys, to move between tests.

### Without a signal

The first visit saves the whole site in the browser, including every event, so it then works offline. Open it once with a connection before relying on it. Safari may clear it after a week without a visit, unless the site has been added to the home screen.

## Adding an event

Each event is a folder. Its name and the file names are used in links, so stick to lowercase letters, numbers and hyphens:

```
src/applications/autotest-library/events/winter-autotest-2026/event.json
src/applications/autotest-library/events/winter-autotest-2026/test-1.json
src/applications/autotest-library/events/winter-autotest-2026/test-2.json
```

1. Draw each test in the mapper and **Save** it. The file is named after the test number.
2. Put the files in the event's folder.
3. Describe the event in `event.json`:

   ```json
   {
     "name": "Winter Autotest",
     "date": "2026-12-27",
     "location": "The Airfield",
     "description": "Anything else worth knowing."
   }
   ```

   Every field is optional. The date is written year-month-day, and the newest event is listed first.
4. Run `npm run check`, then commit and push.

To correct a test, use **Edit a copy**, save it, and replace the file in the event's folder.

> Anything pushed to `main` is public, so wait to push a test that competitors shouldn't see yet.

## Map file format

Saved tests list what's on the map, one object to a line, so they can be edited by hand:

```json
{
  "formatVersion": 1,
  "eventName": "Winter Autotest",
  "testNumber": 1,
  "objects": [
    {"type":"start","x":140,"y":990,"length":80},
    {"type":"pylon","x":175,"y":234},
    {"type":"gate","x":520,"y":590,"angle":90,"length":80},
    {"type":"route","points":[[140,990],[150,700],[300,500]],"reverse":[[1,2]],"highlights":[{"from":0,"to":1,"colour":"#3ddc4b"}]}
  ]
}
```

The page is 800 wide by 1100 tall. `x` and `y` are the middle of an object, measured from the top left, and `angle` is in degrees clockwise. For a start or finish, they're the middle of its first line.

| Type | Fields, besides `x`, `y` and `angle` |
| --- | --- |
| `pylon`, `l`, `tripleLine`, `cross` | none |
| `gate`, `start`, `finish`, `line` | `length` |
| `garage` | `width`, `height` |
| `rectangle` | `width`, `height`, and optionally `corner` (rounding) and `colour` |
| `circle` | `radius`, and optionally `colour` |

`angle` can be left out if it's 0. Scenery without a `colour` is hatched. Colours look like `#b3262e`.

A `route` has a list of `points`. `reverse` and `highlights` are optional, and each runs from one point to a later one, counting from 0.

Maps saved in the older format still load, and are converted when saved again. The library only accepts the current one, so redraw any freehand lines before adding an old map.

## Development

Built with React, Material UI, Fabric (the drawing canvas), Vite and Vitest. Needs Node 22.22.2 or later.

```sh
npm ci
npm start          # dev server on http://localhost:3000
npm test           # tests, re-run on change
npm test -- --run  # tests, run once
npm run lint
npm run check      # lint and tests, as run before each push and deploy
npm run build      # production build in build/
npm run preview    # serve the production build
```

`npm ci` also sets up a git hook that runs the checks before each push. To push anyway, use `git push --no-verify`; GitHub will still run them.

### Layout

```
src/
  applications/        one folder per tool, listed in index.js
    autotest-map/      the mapper, and the code that reads and draws maps
    autotest-library/  the library, with its events/
  components/          shared between tools
  App.jsx              menu and navigation
  theme.js             colours and fonts
offline/               saves the site in the browser, for use without a signal
```

### Adding a tool

Create a folder under `src/applications/` whose `index.jsx` default-exports a component, then add an entry to `src/applications/index.js`. That puts it in the menu and on the home page, at `/#/<id>`. Add it to the list in `src/App.test.jsx` to check that it opens.

### Good to know

- Each event is checked by `src/applications/autotest-library/events.test.js`. A new field or object type has to be added there too.
- Fabric can also draw in Node, using the `canvas` package, which needs compiling. The app only draws in the browser, so `stubs/canvas` stands in for it.

## Deployment

A push to `main` goes live. GitHub Actions runs the checks, and if they pass, builds the app, copies it to an S3 bucket and clears the CloudFront cache. Pull requests are checked but not deployed.

Browsers show their saved copy of the site first, and download a new version in the background. Anyone with the site open is then offered a **Refresh**; otherwise they'll get it the next time they open it. This only happens in builds, not on the dev server.

The workflow is in `.github/workflows/workflow.yml`, and needs these repository secrets:

- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_S3_BUCKET`
- `CLOUDFRONT_DISTRIBUTION_ID`
