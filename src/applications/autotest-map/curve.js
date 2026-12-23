// Turns a route's points into smooth curves. Section i joins point i to point i + 1,
// reversed[i] says whether the car drives that section in reverse, and highlights[i]
// is the colour it's highlighted in, if any.

const samplesPerSection = 24;

const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const reflect = (point, centre) => ({ x: 2 * centre.x - point.x, y: 2 * centre.y - point.y });

// Bezier handle next to `point`, for a centripetal Catmull-Rom curve heading to `next`.
// Centripetal curves don't overshoot or knot up when points are unevenly spaced.
const getHandle = (previous, point, next) => {
  const before = Math.sqrt(distance(previous, point));
  const after = Math.sqrt(distance(point, next));

  if (before === 0 || after === 0) {
    return point;
  }

  const handle = axis =>
    (before ** 2 * next[axis]
      - after ** 2 * previous[axis]
      + (2 * before ** 2 + 3 * before * after + after ** 2) * point[axis])
    / (3 * before * (before + after));

  return { x: handle('x'), y: handle('y') };
};

const getSections = (points, reversed) =>
  points.slice(1).map((end, i) => {
    const start = points[i];
    // the ends of the route have no neighbour to curve towards, so mirror one
    const previous = points[i - 1] ?? reflect(end, start);
    const next = points[i + 2] ?? reflect(start, end);

    return {
      start,
      startHandle: getHandle(previous, start, end),
      endHandle: getHandle(next, end, start),
      end,
      reversed: Boolean(reversed[i]),
    };
  });

const getPointAt = ({ start, startHandle, endHandle, end }, t) => {
  const u = 1 - t;
  const along = axis =>
    u ** 3 * start[axis]
    + 3 * u ** 2 * t * startHandle[axis]
    + 3 * u * t ** 2 * endHandle[axis]
    + t ** 3 * end[axis];

  return { x: along('x'), y: along('y') };
};

const sampleSection = section =>
  Array.from({ length: samplesPerSection + 1 }, (_, i) => getPointAt(section, i / samplesPerSection));

const getBounds = sections => {
  const samples = sections.flatMap(sampleSection);
  const xs = samples.map(({ x }) => x);
  const ys = samples.map(({ y }) => y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);

  return { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top };
};

// Evenly spaced positions along the whole route, with the direction of travel in radians.
const getArrows = (sections, spacing = 80) => {
  const arrows = [];
  let untilNext = spacing / 2;

  sections.forEach(section => {
    const samples = sampleSection(section);

    samples.slice(1).forEach((to, i) => {
      const from = samples[i];
      const length = distance(from, to);
      let travelled = 0;

      while (length - travelled >= untilNext && length > 0) {
        travelled += untilNext;
        untilNext = spacing;
        arrows.push({
          x: from.x + (to.x - from.x) * travelled / length,
          y: from.y + (to.y - from.y) * travelled / length,
          angle: Math.atan2(to.y - from.y, to.x - from.x),
        });
      }
      untilNext -= length - travelled;
    });
  });

  return arrows;
};

const getDistanceTo = (section, point) =>
  Math.min(...sampleSection(section).map(sample => distance(sample, point)));

const getNearestSection = (sections, point) => {
  const distances = sections.map(section => getDistanceTo(section, point));

  return distances.indexOf(Math.min(...distances));
};

const getNearestPoint = (points, to) => {
  const distances = points.map(point => distance(point, to));

  return distances.indexOf(Math.min(...distances));
};

// Both halves of the split section keep its direction and highlight.
const insertPoint = ({ points, reversed, highlights }, section, point) => ({
  points: points.toSpliced(section + 1, 0, point),
  reversed: reversed.toSpliced(section + 1, 0, Boolean(reversed[section])),
  highlights: highlights.toSpliced(section + 1, 0, highlights[section] ?? null),
});

// The joined section takes after the one before the removed point.
const removePoint = ({ points, reversed, highlights }, index) => {
  const section = Math.min(index, points.length - 2);

  return {
    points: points.toSpliced(index, 1),
    reversed: reversed.toSpliced(section, 1),
    highlights: highlights.toSpliced(section, 1),
  };
};

// Highlights the sections from one to another, in either order. No colour removes it.
const highlightSections = (highlights, count, { from, to, colour }) =>
  Array.from({ length: count }, (_, i) =>
    (i >= Math.min(from, to) && i <= Math.max(from, to) ? colour : highlights[i]) ?? null);

export {
  distance,
  getArrows,
  getBounds,
  getDistanceTo,
  getNearestPoint,
  getNearestSection,
  getPointAt,
  getSections,
  highlightSections,
  insertPoint,
  removePoint,
};
