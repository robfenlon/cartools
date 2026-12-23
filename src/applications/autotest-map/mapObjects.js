import { Circle, Pattern, Point, Rect, util } from 'fabric';

// inlined, so it's there as soon as it's needed
import fillImage from './fill.png?inline';
import Route from './shapes/route';
import { createLine, createMarker, isMarker } from './shapes/markers';

// Converts between what's in a saved map, described in mapFile.js, and Fabric's objects.

const round = (value, places = 1) => Number(value.toFixed(places)) + 0;

let hatching;
const getHatching = () => {
  hatching ??= util.loadImage(fillImage).then(source => new Pattern({ source, repeat: 'repeat' }));
  return hatching;
};

// Objects can be moved and rotated, but not stretched.
export const preventStretching = object => object.setControlsVisibility({
  mt: false, mb: false, ml: false, mr: false,
  tl: false, tr: false, bl: false, br: false,
  mtr: true,
});

// Sections with the same value become ranges of points: section i joins points i and i + 1.
const toRanges = values => values.reduce((ranges, value, i) => {
  const last = ranges.at(-1);

  if (value && last?.value === value && last.to === i) {
    last.to = i + 1;
  } else if (value) {
    ranges.push({ from: i, to: i + 1, value });
  }
  return ranges;
}, []);

const fromRanges = (ranges, count, empty) => Array.from({ length: count }, (_, i) =>
  ranges.find(({ from, to }) => i >= from && i < to)?.value ?? empty);

const createRoute = ({ points, reverse = [], highlights = [] }) => {
  const count = points.length - 1;

  return new Route(points.map(([x, y]) => ({ x, y })), {
    reversed: fromRanges(reverse.map(([from, to]) => ({ from, to, value: true })), count, false),
    highlights: fromRanges(highlights.map(({ from, to, colour }) => ({ from, to, value: colour })), count, null),
  });
};

const describeRoute = route => {
  const reverse = toRanges(route.reversed).map(({ from, to }) => [from, to]);
  const highlights = toRanges(route.highlights).map(({ from, to, value }) => ({ from, to, colour: value }));

  return {
    type: 'route',
    points: route.getScenePoints().map(({ x, y }) => [round(x), round(y)]),
    ...(reverse.length && { reverse }),
    ...(highlights.length && { highlights }),
  };
};

const sceneryStyle = async colour => ({
  fill: colour ?? await getHatching(),
  stroke: 'black',
  strokeWidth: 1,
});

const createShape = async shape => {
  const { type, width, height, corner = 0, radius, length, colour } = shape;

  if (isMarker(type)) {
    return createMarker(shape);
  }
  switch (type) {
    case 'rectangle':
      return new Rect({
        width, height, rx: corner, ry: corner, originX: 'left', originY: 'top', ...await sceneryStyle(colour),
      });
    case 'circle':
      return new Circle({ radius, originX: 'center', originY: 'center', ...await sceneryStyle(colour) });
    case 'line':
      return createLine([[-length / 2, 0], [length / 2, 0]]);
    default:
      throw new Error(`Unknown object: ${type}`);
  }
};

const getPosition = object => (object.anchor ?? new Point(0, 0)).transform(object.calcTransformMatrix());

export async function createObject(saved) {
  if (saved.type === 'route') {
    return createRoute(saved);
  }
  if (saved.type === 'fabric') {
    const [object] = await util.enlivenObjects([saved.data]);
    preventStretching(object);
    return object;
  }

  const { x = 0, y = 0, angle = 0, ...shape } = saved;
  const object = await createShape(shape);
  object.shape = shape;
  object.set({ angle });
  const position = getPosition(object);
  object.set({ left: object.left + x - position.x, top: object.top + y - position.y });
  // these look the same whichever way they're turned
  object.hasControls = shape.type !== 'pylon' && shape.type !== 'circle';
  preventStretching(object);
  object.setCoords();

  return object;
}

// for scenery, which is drawn to size
const describeSize = ({ type }, object) => {
  switch (type) {
    case 'rectangle': return { width: round(object.width), height: round(object.height) };
    case 'circle': return { radius: round(object.radius) };
    default: return {};
  }
};

export function describeObject(object) {
  if (object instanceof Route) {
    return describeRoute(object);
  }

  // where it is on the map, even while it's part of a selection
  const { translateX, translateY, ...transform } = util.qrDecompose(object.calcTransformMatrix());

  if (!object.shape) {
    const placement = { ...transform, left: translateX, top: translateY };
    Object.keys(placement).forEach(key => {
      placement[key] = round(placement[key], 3);
    });
    return {
      type: 'fabric',
      data: { ...object.toObject(), ...placement, originX: 'center', originY: 'center', flipX: false, flipY: false },
    };
  }

  const { type, ...details } = object.shape;
  const { x, y } = getPosition(object);
  const angle = object.hasControls ? round(transform.angle) : 0;

  return {
    type,
    x: round(x),
    y: round(y),
    ...(angle && { angle }),
    ...details,
    ...describeSize(object.shape, object),
  };
}
