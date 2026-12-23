import { Circle, FabricText, Group, Line } from 'fabric';

const lineSpacing = 20;

const row = (length, y) => [[-length / 2, y], [length / 2, y]];

// The lines that make up each shape, around its position on the map. There's a
// pylon at every end. Start and finish are positioned by the middle of their first line.
const layouts = {
  pylon: () => ({ pylons: [[0, 0]] }),
  gate: ({ length }) => ({ lines: [row(length, 0)] }),
  start: ({ length }) => ({ lines: [row(length, 0), row(length, lineSpacing)], label: 'S' }),
  finish: ({ length }) => ({ lines: [row(length, 0)], label: 'F' }),
  garage: ({ width, height }) => {
    const [top, bottom] = [row(width, -height / 2), row(width, height / 2)];
    return { lines: [top, bottom, [top[0], bottom[0]], [top[1], bottom[1]]] };
  },
  l: () => ({ lines: [[[-40, -40], [40, -40]], [[-40, -40], [-40, 40]]] }),
  tripleLine: () => ({ lines: [[[-80, -40], [0, -40]], [[0, -40], [80, -40]], [[0, -40], [0, 40]]] }),
  cross: () => ({ lines: [[[-80, 0], [0, 0]], [[0, 0], [80, 0]], [[0, -80], [0, 0]], [[0, 0], [0, 80]]] }),
};

const createRing = ([left, top], radius) => new Circle({
  left,
  top,
  radius,
  originX: 'center',
  originY: 'center',
  fill: '',
  stroke: 'black',
  strokeWidth: 1.3,
});

export const createLine = ([from, to]) => new Line([...from, ...to], {
  originX: 'center',
  originY: 'center',
  left: (from[0] + to[0]) / 2,
  top: (from[1] + to[1]) / 2,
  stroke: 'black',
  strokeWidth: 2,
});

export const isMarker = type => Object.hasOwn(layouts, type);

export function createMarker(shape) {
  const { lines = [], pylons = lines.flat(), label } = layouts[shape.type](shape);
  const uniquePylons = [...new Map(pylons.map(pylon => [pylon.join(), pylon])).values()];
  const parts = [
    ...lines.map(createLine),
    ...uniquePylons.flatMap(pylon => [createRing(pylon, 7.35), createRing(pylon, 4.6)]),
  ];

  if (label) {
    parts.push(new FabricText(label, {
      left: 0,
      top: lines.at(-1)[0][1] + 12,
      originX: 'center',
      originY: 'top',
      fontFamily: 'Arial, sans-serif',
      fontSize: 20,
    }));
  }

  const marker = new Group(parts, { originX: 'left', originY: 'top' });
  // the shape's position on the map, relative to the middle of the group
  marker.anchor = marker.getCenterPoint().multiply({ x: -1, y: -1 });

  return marker;
}
