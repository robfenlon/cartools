import { parseMap, stringifyMap } from './mapFile';

const objects = [
  { type: 'gate', x: 120, y: 300, angle: 45, length: 80 },
  { type: 'route', points: [[75, 990], [80, 700], [90, 600]], reverse: [[0, 1]] },
];

test('a map is the same after saving and opening', () => {
  const map = { objects, eventName: 'Winter "Autotest"', testNumber: 3 };

  expect(parseMap(stringifyMap(map))).toEqual(map);
  expect(parseMap(stringifyMap({ ...map, testNumber: '3' }))).toEqual(map);
});

test('details can be blank, and the map empty', () => {
  const map = { objects: [], eventName: '', testNumber: '' };

  expect(JSON.parse(stringifyMap(map)).testNumber).toBeNull();
  expect(parseMap(stringifyMap(map))).toEqual(map);
});

test('has one object per line', () => {
  const lines = stringifyMap({ objects, eventName: '', testNumber: '' }).split('\n');

  expect(lines).toContain('    {"type":"gate","x":120,"y":300,"angle":45,"length":80},');
});

test("won't open a map from a newer version", () => {
  expect(() => parseMap('{"formatVersion":2,"objects":[]}')).toThrow(/newer version/);
});

describe('maps saved as Fabric data', () => {
  const base = { left: 0, top: 0, width: 0, height: 0, strokeWidth: 0, scaleX: 1, scaleY: 1, angle: 0, originX: 'center', originY: 'center' };
  const pylon = (left, top) =>
    ({ ...base, type: 'Group', left, top, width: 840, height: 840, scaleX: 0.02, scaleY: 0.02, objects: [{ type: 'Path' }, { type: 'Path' }] });
  const group = (options, ...parts) => ({ ...base, type: 'Group', ...options, objects: parts });
  const line = { ...base, type: 'Line' };
  const upgrade = object => parseMap(JSON.stringify({ version: '7.4.0', objects: [object] })).objects[0];

  test('turn into pylons and gates', () => {
    expect(upgrade({ ...pylon(100, 50), originX: 'left', originY: 'top' })).toEqual({ type: 'pylon', x: 108.4, y: 58.4 });
    expect(upgrade(group({ left: 200, top: 100, angle: 90 }, pylon(-40, 0), line, pylon(40, 0))))
      .toEqual({ type: 'gate', x: 200, y: 100, angle: 90, length: 80 });
  });

  test('turn into garages, whichever corner comes first', () => {
    const corners = [pylon(50, 30), pylon(-50, 30), pylon(-50, -30), pylon(50, -30)];

    expect(upgrade(group({ left: 200, top: 100, angle: 30 }, ...corners, line, line, line, line)))
      .toEqual({ type: 'garage', x: 200, y: 100, angle: 30, width: 100, height: 60 });
  });

  test('keep the route, its directions and highlights', () => {
    const points = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 200, y: 0 }, { x: 300, y: 0 }];

    expect(upgrade({ ...base, type: 'Route', left: 160, top: 5, points, reversed: [false, true, true], highlights: ['pink', 'pink', null] }))
      .toEqual({
        type: 'route',
        points: [[10, 5], [110, 5], [210, 5], [310, 5]],
        reverse: [[1, 3]],
        highlights: [{ from: 0, to: 2, colour: 'pink' }],
      });
  });

  test('keep anything unknown as it was', () => {
    const freehand = group({}, { ...base, type: 'Path' });

    expect(upgrade(freehand)).toEqual({ type: 'fabric', data: freehand });
  });
});
