import * as curve from './curve';

const corner = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }];

const cross = (a, b, c) => (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);

describe('getSections', () => {
  test('passes through every point', () => {
    const sections = curve.getSections(corner, [false, false]);

    expect(sections.map(({ start }) => start)).toEqual(corner.slice(0, 2));
    expect(sections.map(({ end }) => end)).toEqual(corner.slice(1));
  });

  test.each([
    ['going forward', [false, false]],
    ['changing to reverse', [false, true]],
    ['changing to forward', [true, false]],
  ])('is smooth when %s', (_, reversed) => {
    const [a, b] = curve.getSections(corner, reversed);

    expect(cross(a.endHandle, a.end, b.startHandle)).toBeCloseTo(0);
    expect([a.reversed, b.reversed]).toEqual(reversed);
  });

  test('copes with points on top of each other', () => {
    const sections = curve.getSections([corner[0], corner[0], corner[1]], [false, false]);

    sections.forEach(({ startHandle, endHandle }) => {
      [startHandle.x, startHandle.y, endHandle.x, endHandle.y].forEach(value =>
        expect(Number.isFinite(value)).toBe(true));
    });
  });

  test('has none until there are two points', () => {
    expect(curve.getSections([], [])).toEqual([]);
    expect(curve.getSections([corner[0]], [])).toEqual([]);
  });
});

test('getBounds includes curves that bulge past the points', () => {
  const { left, top, width, height } = curve.getBounds(curve.getSections(corner, [false, false]));

  expect(left).toBeCloseTo(0);
  expect(top).toBeLessThan(0);
  expect(width).toBeGreaterThan(100);
  expect(top + height).toBeCloseTo(100);
});

test('getArrows spaces arrows evenly across sections, pointing along the route', () => {
  const line = [{ x: 0, y: 0 }, { x: 0, y: 90 }, { x: 0, y: 250 }];
  const arrows = curve.getArrows(curve.getSections(line, [false, true]), 80);

  expect(arrows.map(({ y }) => Math.round(y))).toEqual([40, 120, 200]);
  arrows.forEach(({ angle }) => expect(angle).toBeCloseTo(Math.PI / 2));
});

test('insertPoint splits a section, keeping its direction', () => {
  const { points, reversed } = curve.insertPoint(corner, [false, true], 1, { x: 120, y: 50 });

  expect(points).toEqual([corner[0], corner[1], { x: 120, y: 50 }, corner[2]]);
  expect(reversed).toEqual([false, true, true]);
});

test.each([
  ['the first', 0, [true, false]],
  ['a middle', 1, [false, false]],
  ['the last', 3, [false, true]],
])('removePoint can remove %s point', (_, index, expected) => {
  const four = [...corner, { x: 0, y: 100 }];
  const { points, reversed } = curve.removePoint(four, [false, true, false], index);

  expect(points).toEqual(four.filter((point, i) => i !== index));
  expect(reversed).toEqual(expected);
});

test('getNearestPoint finds the closest point', () => {
  expect(curve.getNearestPoint(corner, { x: 90, y: 10 })).toBe(1);
});

test('getNearestSection finds the section by a point', () => {
  const sections = curve.getSections(corner, [false, false]);

  expect(curve.getNearestSection(sections, { x: 40, y: 5 })).toBe(0);
  expect(curve.getNearestSection(sections, { x: 95, y: 60 })).toBe(1);
});
