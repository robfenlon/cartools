// Maps saved as events/<event name>/<test name>.json are listed in the library.
// Each is only downloaded when it's shown.
const files = import.meta.glob('./events/*/*.json', { query: '?raw', import: 'default' });

const compare = (a, b) => a.localeCompare(b, undefined, { numeric: true });

const toSlug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// "test-3.json" becomes "Test 3"
const toTestName = fileName => {
  const name = fileName.replace(/\.json$/, '').replace(/[-_]+/g, ' ');

  return name.charAt(0).toUpperCase() + name.slice(1);
};

// "2026-12-27 Winter Autotest" is an event called Winter Autotest, on that date
const parseFolder = folder => {
  const [, year, month, day, name] = folder.match(/^(\d{4})-(\d{2})-(\d{2})[ _-]+(.+)$/) ?? [];

  return name
    ? {
      name,
      date: new Date(year, month - 1, day)
        .toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
    }
    : { name: folder, date: '' };
};

// Groups file paths into events, newest first if their folders start with a date.
const getEvents = paths => {
  const folders = Map.groupBy(paths, path => path.split('/').at(-2));

  return [...folders]
    .sort(([a], [b]) => compare(b, a))
    .map(([folder, testPaths]) => ({
      ...parseFolder(folder),
      id: toSlug(folder),
      tests: testPaths.sort(compare).map(path => {
        const fileName = path.split('/').at(-1);
        const id = toSlug(fileName.replace(/\.json$/, ''));

        return { id, name: toTestName(fileName), path, route: `autotest-library/${toSlug(folder)}/${id}` };
      }),
    }));
};

const events = getEvents(Object.keys(files));

// the saved file's text
const loadTest = path => files[path]();

export { events, getEvents, loadTest };
