import upgradeObjects from './legacyMap';

// A saved map lists what's on it, in pixels from the top left of the page:
//
//   { "type": "gate", "x": 120, "y": 300, "angle": 45, "length": 80 }
//   { "type": "route", "points": [[75, 990], [80, 700]], "reverse": [[0, 1]] }
//
// x and y are the middle of the object, and angle is in degrees clockwise. A route's
// "reverse" and "highlights" go from one of its points to another, counting from 0.
const formatVersion = 1;

export function parseMap(text) {
  const saved = JSON.parse(text);
  const { objects = [], eventName, testNumber } = saved;

  if (saved.formatVersion > formatVersion) {
    throw new Error('This map was saved by a newer version of the Autotest Mapper');
  }

  return {
    // maps used to be saved as Fabric's own data
    objects: saved.formatVersion ? objects : upgradeObjects(objects),
    eventName: eventName ?? '',
    testNumber: testNumber ?? '',
  };
}

// One object per line, so that it's readable and changes are easy to see in git.
export function stringifyMap({ objects, eventName, testNumber }) {
  const details = {
    formatVersion,
    eventName,
    testNumber: testNumber === '' ? null : Number(testNumber),
  };
  const lines = Object.entries(details).map(([key, value]) => `  "${key}": ${JSON.stringify(value)},\n`);
  const objectLines = objects.map(object => `\n    ${JSON.stringify(object)}`);

  return `{\n${lines.join('')}  "objects": [${objectLines.join(',')}${objects.length ? '\n  ' : ''}]\n}\n`;
}
