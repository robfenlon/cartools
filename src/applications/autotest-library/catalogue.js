import dayjs from 'dayjs';

// Each event is a folder: events/<event id>/event.json describes it, and the
// other files are its tests. The ids are used in links.
const manifests = import.meta.glob('./events/*/event.json', { eager: true, import: 'default' });

// Each test is only downloaded when it's shown.
const tests = import.meta.glob(
  ['./events/*/*.json', '!./events/*/event.json'],
  { query: '?raw', import: 'default' },
);

const compare = (a, b) => a.localeCompare(b, undefined, { numeric: true });

const getFolder = path => path.split('/').at(-2);

// "test-3" becomes "Test 3"
const toTitle = id => {
  const title = id.replaceAll('-', ' ');

  return title.charAt(0).toUpperCase() + title.slice(1);
};

// Combines events' details with their tests, newest event first.
const getEvents = (manifests, testPaths) => {
  const details = new Map(Object.entries(manifests).map(([path, manifest]) => [getFolder(path), manifest]));
  const ids = new Set([...details.keys(), ...testPaths.map(getFolder)]);

  return [...ids]
    .map(id => {
      const { name = toTitle(id), date = '', location = '', description = '' } = details.get(id) ?? {};
      const route = `autotest-library/${id}`;

      return {
        id,
        name,
        date,
        // for showing under the name
        summary: [date && dayjs(date).format('D MMMM YYYY'), location].filter(Boolean).join(', '),
        description,
        route,
        tests: testPaths.filter(path => getFolder(path) === id).sort(compare).map(path => {
          const testId = path.split('/').at(-1).replace(/\.json$/, '');

          return { id: testId, name: toTitle(testId), path, route: `${route}/${testId}` };
        }),
      };
    })
    .sort((a, b) => compare(b.date, a.date) || compare(a.name, b.name));
};

const events = getEvents(manifests, Object.keys(tests));

// the saved file's text
const loadTest = path => tests[path]();

export { events, getEvents, loadTest };
