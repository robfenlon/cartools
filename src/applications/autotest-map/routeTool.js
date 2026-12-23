import crosshairCursor from './crosshair';
import { distance } from './curve';
import Route from './shapes/route';

// Adds a point per click, with a preview of the next section following the mouse.
// Given a route, carries on from its end. Otherwise starts a new one.
export default function createRouteTool({ canvas, isReversed, onFinish, route = new Route([]) }) {
  let points = route.getScenePoints();
  let reversed = points.slice(1).map((_, i) => Boolean(route.reversed[i]));
  let { highlights } = route;
  let preview = null;

  const update = () => {
    const withPreview = preview && points.length > 0;
    route.setRoute({
      points: withPreview ? [...points, preview] : points,
      reversed: withPreview ? [...reversed, isReversed()] : reversed,
      highlights,
    });
    canvas.requestRenderAll();
  };

  const addPoint = ({ x, y }) => {
    const last = points.at(-1);
    preview = null;

    // the second click of a double-click lands on the first
    if (!last || distance(last, { x, y }) > 4) {
      if (last) {
        reversed = [...reversed, isReversed()];
      }
      points = [...points, { x, y }];
    }
    update();
  };

  const previousDefaults = {
    defaultCursor: canvas.defaultCursor,
    selection: canvas.selection,
    skipTargetFind: canvas.skipTargetFind,
  };
  canvas.discardActiveObject();
  canvas.set({ defaultCursor: crosshairCursor, selection: false, skipTargetFind: true });
  canvas.setCursor(crosshairCursor);
  route.showPoints = true;
  if (!canvas.getObjects().includes(route)) {
    canvas.add(route);
  }
  canvas.requestRenderAll();

  const listeners = [
    canvas.on('mouse:down', ({ scenePoint }) => addPoint(scenePoint)),
    canvas.on('mouse:move', ({ scenePoint }) => {
      preview = { x: scenePoint.x, y: scenePoint.y };
      update();
    }),
    canvas.on('mouse:out', ({ target }) => {
      if (!target) {
        preview = null;
        update();
      }
    }),
    canvas.on('mouse:dblclick', () => onFinish()),
  ];

  return {
    kind: 'route',
    update,

    removeLastPoint() {
      points = points.slice(0, -1);
      reversed = reversed.slice(0, Math.max(points.length - 1, 0));
      highlights = highlights.slice(0, reversed.length);
      update();
      return points.length;
    },

    // Keeps what's been drawn so far, if it's enough to make a line.
    stop() {
      listeners.forEach(removeListener => removeListener());
      canvas.set(previousDefaults);
      canvas.setCursor(canvas.defaultCursor);
      preview = null;
      update();
      route.showPoints = false;

      if (points.length < 2) {
        canvas.remove(route);
      } else {
        canvas.setActiveObject(route);
      }
      canvas.requestRenderAll();
    },
  };
}
