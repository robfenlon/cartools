import { getEvents } from './catalogue';

const paths = [
  './events/2026-03-01 Spring Autotest/test-10.json',
  './events/2026-03-01 Spring Autotest/test-2.json',
  './events/2026-12-27 Winter Autotest/night_test.json',
];

test('lists the newest event first, with its tests in number order', () => {
  const events = getEvents(paths);

  expect(events.map(({ name, date }) => [name, date])).toEqual([
    ['Winter Autotest', '27 December 2026'],
    ['Spring Autotest', '1 March 2026'],
  ]);
  expect(events.map(({ tests }) => tests.map(({ name }) => name))).toEqual([
    ['Night test'],
    ['Test 2', 'Test 10'],
  ]);
});

test('gives each test its own address', () => {
  expect(getEvents(paths)[0].tests[0]).toEqual({
    id: 'night-test',
    name: 'Night test',
    path: paths[2],
    route: 'autotest-library/2026-12-27-winter-autotest/night-test',
  });
});

test('uses the whole folder name if it has no date', () => {
  expect(getEvents(['./events/Club Night/test-1.json'])[0]).toMatchObject({ name: 'Club Night', date: '' });
});

test('can be empty', () => {
  expect(getEvents([])).toEqual([]);
});
