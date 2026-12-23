import { distance, getBounds, getSections } from './curve';

// Maps used to be saved as Fabric's own data, with every pylon's outline spelled out.
// This works out what each object was. Anything it doesn't recognise is kept as it is.

const round = value => Number(value.toFixed(1)) + 0;
const toDegrees = radians => radians * 180 / Math.PI;
const average = points => ({
  x: points.reduce((sum, { x }) => sum + x, 0) / points.length,
  y: points.reduce((sum, { y }) => sum + y, 0) / points.length,
});
const getAngle = (from, to) => toDegrees(Math.atan2(to.y - from.y, to.x - from.x));

const rotate = ({ x, y }, degrees) => {
  const angle = degrees * Math.PI / 180;

  return { x: x * Math.cos(angle) - y * Math.sin(angle), y: x * Math.sin(angle) + y * Math.cos(angle) };
};

const getCentre = ({ left, top, width, height, strokeWidth, scaleX, scaleY, angle, originX, originY }) => {
  const offset = rotate({
    x: originX === 'left' ? (width + strokeWidth) * scaleX / 2 : 0,
    y: originY === 'top' ? (height + strokeWidth) * scaleY / 2 : 0,
  }, angle);

  return { x: left + offset.x, y: top + offset.y };
};

const isPylon = ({ type, objects, width, scaleX }) =>
  type === 'Group' && objects.length === 2 && objects.every(part => part.type === 'Path')
  && Math.abs(width * scaleX - 16.8) < 1;

// Finds the pylons, lines and labels in a group, and where they are on the map.
const getParts = (group, toMap = point => point) => {
  const centre = getCentre(group);
  const fromGroup = ({ x, y }) => {
    const turned = rotate({ x: x * group.scaleX, y: y * group.scaleY }, group.angle);
    return toMap({ x: centre.x + turned.x, y: centre.y + turned.y });
  };
  const parts = { pylons: [], lines: 0, labels: [], others: 0 };

  group.objects.forEach(part => {
    if (isPylon(part)) {
      parts.pylons.push(fromGroup(getCentre(part)));
    } else if (part.type === 'Group') {
      const inner = getParts(part, fromGroup);
      parts.pylons.push(...inner.pylons);
      parts.lines += inner.lines;
      parts.labels.push(...inner.labels);
      parts.others += inner.others;
    } else if (part.type === 'Line') {
      parts.lines += 1;
    } else if (part.type === 'Text') {
      parts.labels.push(part.text);
    } else {
      parts.others += 1;
    }
  });

  return parts;
};

const place = (type, { x, y }, angle, details) => ({
  type,
  x: round(x),
  y: round(y),
  ...(round(angle) && { angle: round(angle) }),
  ...details,
});

const upgradeGarage = pylons => {
  const centre = average(pylons);
  let corners = pylons.toSorted((a, b) => getAngle(centre, a) - getAngle(centre, b));
  // start from the corner that means turning it the least
  while (Math.abs(getAngle(corners[0], corners[1])) > 45) {
    corners = [...corners.slice(1), corners[0]];
  }
  const [a, b, c, d] = corners;

  return place('garage', centre, getAngle(average([a, d]), average([b, c])), {
    width: round((distance(a, b) + distance(d, c)) / 2),
    height: round((distance(b, c) + distance(a, d)) / 2),
  });
};

const upgradeGroup = group => {
  const { pylons, lines, labels, others } = getParts(group);
  const label = labels.join();
  const [first, second] = pylons;
  const key = `${pylons.length} pylons, ${lines} lines${label && `, ${label}`}`;
  const row = type =>
    place(type, average([first, second]), getAngle(first, second), { length: round(distance(first, second)) });
  // the middle of a shape, before it was turned
  const place80 = type => {
    const unturned = pylons.map(pylon => rotate(pylon, -group.angle));
    const xs = unturned.map(({ x }) => x);
    const ys = unturned.map(({ y }) => y);
    const middle = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
    return place(type, rotate(middle, group.angle), group.angle);
  };

  if (others) {
    return undefined;
  }
  switch (key) {
    case '2 pylons, 1 lines': return row('gate');
    case '4 pylons, 2 lines, S': return row('start');
    case '2 pylons, 1 lines, F': return row('finish');
    case '4 pylons, 4 lines': return upgradeGarage(pylons);
    case '3 pylons, 2 lines': return place80('l');
    case '4 pylons, 3 lines': return place80('tripleLine');
    case '5 pylons, 4 lines': return place80('cross');
    default: return undefined;
  }
};

const upgradeRoute = route => {
  const { points, reversed = [], highlights = [], angle } = route;
  const bounds = getBounds(getSections(points, reversed));
  const middle = { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 };
  const reverse = [];
  const colours = [];

  points.slice(1).forEach((_, i) => {
    if (reversed[i]) {
      if (reverse.at(-1)?.[1] === i) {
        reverse.at(-1)[1] = i + 1;
      } else {
        reverse.push([i, i + 1]);
      }
    }
    const colour = highlights[i];
    const last = colours.at(-1);
    if (colour && last?.to === i && last.colour === colour) {
      last.to = i + 1;
    } else if (colour) {
      colours.push({ from: i, to: i + 1, colour });
    }
  });

  return {
    type: 'route',
    points: points.map(({ x, y }) => {
      const turned = rotate({ x: x - middle.x, y: y - middle.y }, angle);
      return [round(route.left + turned.x), round(route.top + turned.y)];
    }),
    ...(reverse.length && { reverse }),
    ...(colours.length && { highlights: colours }),
  };
};

const upgradeObject = object => {
  const { type, scaleX, scaleY, angle, width, height, rx, radius, fill } = object;
  const colour = typeof fill === 'string' ? { colour: fill } : {};

  if (isPylon(object)) {
    return place('pylon', getCentre(object), 0);
  }
  if (type === 'Group') {
    return upgradeGroup(object);
  }
  if (scaleX !== 1 || scaleY !== 1) {
    return undefined;
  }
  switch (type) {
    case 'Route':
      return upgradeRoute(object);
    case 'Rect':
      return place('rectangle', getCentre(object), angle, {
        ...(rx && { corner: rx }), ...colour, width: round(width), height: round(height),
      });
    case 'Circle':
      return place('circle', getCentre(object), 0, { ...colour, radius: round(radius) });
    case 'Line':
      return place('line', getCentre(object), angle + getAngle({ x: object.x1, y: object.y1 }, { x: object.x2, y: object.y2 }), {
        length: round(Math.hypot(width, height)),
      });
    default:
      return undefined;
  }
};

export default function upgradeObjects(objects) {
  return objects.map(object => upgradeObject(object) ?? { type: 'fabric', data: object });
}
