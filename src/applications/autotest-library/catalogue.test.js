import { events, getEvents, loadTest } from './catalogue';

const savedTests = events.flatMap(({ tests }) => tests);

const manifests = {
  './events/spring-autotest/event.json': { name: 'Spring Autotest', date: '2026-03-01' },
  './events/winter-autotest/event.json': {
    name: 'Winter Autotest',
    date: '2026-12-27',
    location: 'The Airfield',
    description: 'Bring a coat.',
  },
};
const paths = [
  './events/club-night/test-1.json',
  './events/spring-autotest/test-10.json',
  './events/spring-autotest/test-2.json',
  './events/winter-autotest/test-1.json',
];

test('lists the newest event first, with undated ones last', () => {
  expect(getEvents(manifests, paths).map(({ name }) => name))
    .toEqual(['Winter Autotest', 'Spring Autotest', 'Club night']);
});

test('describes an event', () => {
  expect(getEvents(manifests, paths)[0]).toMatchObject({
    summary: '27 December 2026, The Airfield',
    description: 'Bring a coat.',
    route: 'autotest-library/winter-autotest',
  });
});

test('leaves out missing details', () => {
  const [, spring, clubNight] = getEvents(manifests, paths);

  expect(spring.summary).toBe('1 March 2026');
  expect(clubNight.summary).toBe('');
});

test('lists tests in number order, each with its own address', () => {
  const { tests } = getEvents(manifests, paths)[1];

  expect(tests.map(({ name }) => name)).toEqual(['Test 2', 'Test 10']);
  expect(tests[0].route).toBe('autotest-library/spring-autotest/test-2');
});

test('can list an event before it has tests', () => {
  expect(getEvents(manifests, [])[0].tests).toEqual([]);
});

test.each(savedTests)('$route is in the current format', async ({ path }) => {
  const { formatVersion, objects } = JSON.parse(await loadTest(path));

  expect(formatVersion).toBe(1);
  expect(objects.filter(({ type }) => type === 'fabric')).toEqual([]);
});
