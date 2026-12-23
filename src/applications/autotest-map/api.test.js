import * as api from './api';

test('getFileName includes the test number, if there is one', () => {
  expect(api.getFileName('3')).toBe('test-3.json');
  expect(api.getFileName('')).toBe('test.json');
});

describe('getPrintHeading', () => {
  test.each([
    ['Winter Autotest', '3', 'Winter Autotest - Test 3'],
    ['Winter Autotest', '', 'Winter Autotest'],
    ['', 3, 'Test 3'],
    [' ', '', ''],
  ])('event %j, test %j gives %j', (eventName, testNumber, expected) => {
    expect(api.getPrintHeading({ eventName, testNumber })).toBe(expected);
  });
});

test('highlights can be left off a map', () => {
  const objects = [{ type: 'pylon' }, { type: 'route', highlights: [{ from: 0, to: 1, colour: '#ffe600' }] }];

  expect(api.hasHighlights(objects)).toBe(true);
  expect(api.withoutHighlights(objects)).toEqual([{ type: 'pylon' }, { type: 'route' }]);
  expect(api.hasHighlights(api.withoutHighlights(objects))).toBe(false);
});
