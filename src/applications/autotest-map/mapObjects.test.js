import { createObject, describeObject } from './mapObjects';

test.each([
  { type: 'pylon', x: 100, y: 200 },
  { type: 'gate', x: 100, y: 200, angle: 91.3, length: 120 },
  { type: 'garage', x: 100, y: 200, angle: -42, width: 240, height: 64 },
  { type: 'l', x: 100, y: 200, angle: 90 },
  { type: 'tripleLine', x: 100, y: 200, angle: 10 },
  { type: 'cross', x: 100, y: 200 },
  { type: 'line', x: 100, y: 200, angle: 90, length: 50 },
  { type: 'rectangle', x: 100, y: 200, angle: 20, corner: 18, colour: 'red', width: 80, height: 40 },
  { type: 'circle', x: 100, y: 200, colour: 'red', radius: 20 },
  {
    type: 'route',
    points: [[0, 0], [100, 0], [100.5, 100], [0, 100]],
    reverse: [[1, 2]],
    highlights: [{ from: 0, to: 2, colour: 'pink' }, { from: 2, to: 3, colour: 'blue' }],
  },
])('a $type is the same after drawing and saving', async saved => {
  expect(describeObject(await createObject(saved))).toEqual(saved);
});

test('is saved where it was moved to', async () => {
  const gate = await createObject({ type: 'gate', x: 100, y: 200, angle: 45, length: 80 });
  gate.set({ left: gate.left + 10, top: gate.top - 5 });

  expect(describeObject(gate)).toMatchObject({ x: 110, y: 195, angle: 45 });
});

test("can't draw something unknown", async () => {
  await expect(createObject({ type: 'hedge' })).rejects.toThrow('hedge');
});
