import * as api from './api';

const canvasData = { version: '7.4.0', objects: [{ type: 'Rect' }] };

describe('saved maps', () => {
  test('keep the event name and test number', () => {
    const saved = api.toSavedMap(canvasData, { eventName: 'Winter Autotest', testNumber: '3' });

    expect(saved).toEqual({ ...canvasData, eventName: 'Winter Autotest', testNumber: 3 });
    expect(api.fromSavedMap(saved)).toEqual({
      canvasData,
      eventName: 'Winter Autotest',
      testNumber: 3,
    });
  });

  test('can have blank details', () => {
    const saved = api.toSavedMap(canvasData, { eventName: '', testNumber: '' });

    expect(saved.testNumber).toBeNull();
    expect(api.fromSavedMap(saved)).toEqual({ canvasData, eventName: '', testNumber: '' });
  });

  test('from before the details existed load as blank', () => {
    expect(api.fromSavedMap(canvasData)).toEqual({ canvasData, eventName: '', testNumber: '' });
  });
});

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
  const canvasData = { version: '7', objects: [{ type: 'Rect' }, { type: 'Route', highlights: [null, '#ffe600'] }] };

  expect(api.hasHighlights(canvasData)).toBe(true);
  expect(api.hasHighlights(api.withoutHighlights(canvasData))).toBe(false);
  expect(api.withoutHighlights(canvasData).version).toBe('7');
  expect(canvasData.objects[1].highlights).toEqual([null, '#ffe600']);
});
