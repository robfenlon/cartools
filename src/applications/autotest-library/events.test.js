import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

// Checks the files in events/, which are edited by hand, before they go live.

dayjs.extend(customParseFormat);

const files = import.meta.glob('./events/**/*', { eager: true, query: '?raw', import: 'default' });

const isText = value => typeof value === 'string';
const isNumber = value => Number.isFinite(value);
const isSize = value => isNumber(value) && value > 0;
const isColour = value => /^#[0-9a-f]{6}$/i.test(value);
const isDate = value => isText(value) && dayjs(value, 'YYYY-MM-DD', true).isValid();
const isPoint = value => Array.isArray(value) && value.length === 2 && value.every(isNumber);
const isPoints = value => Array.isArray(value) && value.length > 1 && value.every(isPoint);
const isRange = (from, to, { points }) =>
  Number.isInteger(from) && Number.isInteger(to) && from >= 0 && from < to && to < points?.length;
const optional = check => (value, object) => value === undefined || check(value, object);

const position = { x: isNumber, y: isNumber, angle: optional(isNumber) };

const objectFields = {
  pylon: position,
  gate: { ...position, length: isSize },
  start: { ...position, length: isSize },
  finish: { ...position, length: isSize },
  line: { ...position, length: isSize },
  garage: { ...position, width: isSize, height: isSize },
  l: position,
  tripleLine: position,
  cross: position,
  rectangle: { ...position, width: isSize, height: isSize, corner: optional(isNumber), colour: optional(isColour) },
  circle: { ...position, radius: isSize, colour: optional(isColour) },
  route: {
    points: isPoints,
    reverse: optional((ranges, route) =>
      Array.isArray(ranges) && ranges.every(range => Array.isArray(range) && isRange(range[0], range[1], route))),
    highlights: optional((highlights, route) =>
      Array.isArray(highlights)
      && highlights.every(({ from, to, colour }) => isRange(from, to, route) && isColour(colour))),
  },
};

const mapFields = {
  formatVersion: value => value === 1,
  eventName: isText,
  testNumber: value => value === null || Number.isInteger(value),
  objects: Array.isArray,
};

const eventFields = {
  name: optional(isText),
  date: optional(isDate),
  location: optional(isText),
  description: optional(isText),
};

const checkFields = (object, fields, where) => [
  ...Object.keys(object)
    .filter(key => !Object.hasOwn(fields, key))
    .map(key => `${where}: unknown field "${key}"`),
  ...Object.entries(fields)
    .filter(([key, isValid]) => !isValid(object[key], object))
    .map(([key]) => `${where}: "${key}" is ${JSON.stringify(object[key]) ?? 'missing'}`),
];

const checkObject = ({ type, ...object }, i) => {
  const where = `object ${i + 1} (${type})`;

  return Object.hasOwn(objectFields, type)
    ? checkFields(object, objectFields[type], where)
    : [`${where}: unknown type`];
};

// Returns a list of what's wrong with a file.
const checkFile = (path, text) => {
  // these become links
  if (!/^\.\/events\/[a-z0-9-]+\/[a-z0-9-]+\.json$/.test(path)) {
    return ['should be events/<event>/<test>.json, in lowercase letters, numbers and hyphens'];
  }

  let content;
  try {
    content = JSON.parse(text);
  } catch (error) {
    return [`isn't valid JSON: ${error.message}`];
  }

  return path.endsWith('/event.json')
    ? checkFields(content, eventFields, 'event')
    : [
      ...checkFields(content, mapFields, 'map'),
      ...(Array.isArray(content.objects) ? content.objects.flatMap(checkObject) : []),
    ];
};

test.each(Object.keys(files))('%s has no mistakes', path => {
  expect(checkFile(path, files[path])).toEqual([]);
});

describe('mistakes that are caught', () => {
  const checkEvent = event => checkFile('./events/winter/event.json', JSON.stringify(event));
  const checkMap = (...objects) => checkFile(
    './events/winter/test-1.json',
    JSON.stringify({ formatVersion: 1, eventName: '', testNumber: 1, objects }),
  );
  const points = [[0, 0], [10, 0], [20, 0]];

  test.each([
    ['a misspelt field', checkEvent({ locaton: 'The Airfield' }), 'event: unknown field "locaton"'],
    ['a date in the wrong order', checkEvent({ date: '27-12-2026' }), 'event: "date" is "27-12-2026"'],
    ["a date that doesn't exist", checkEvent({ date: '2026-02-30' }), 'event: "date" is "2026-02-30"'],
    ['an unknown type', checkMap({ type: 'pylonn', x: 1, y: 1 }), 'object 1 (pylonn): unknown type'],
    ['a missing position', checkMap({ type: 'pylon', x: 1 }), 'object 1 (pylon): "y" is missing'],
    ['a number in quotes', checkMap({ type: 'pylon', x: '1', y: 1 }), 'object 1 (pylon): "x" is "1"'],
    ['reversing past the end', checkMap({ type: 'route', points, reverse: [[1, 3]] }), 'object 1 (route): "reverse" is [[1,3]]'],
  ])('%s', (_, problems, expected) => {
    expect(problems).toEqual([expected]);
  });

  test('broken JSON', () => {
    expect(checkFile('./events/winter/test-1.json', '{"objects": [},')).toEqual([expect.stringMatching(/valid JSON/)]);
  });

  test("a name that won't work as a link", () => {
    expect(checkFile('./events/Winter Autotest/test-1.json', '{}')).toEqual([expect.stringMatching(/lowercase/)]);
  });
});
