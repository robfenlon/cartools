import crosshairCursor from './crosshair';
import { distance } from './curve';
import Route from './shapes/route';

const reach = 25;

// Highlights a route from one click to the next, or along a drag.
// It follows the route between the two, so lines it crosses aren't affected.
export default function createHighlightTool({ canvas, colour, onFinish }) {
  let hovered = null;
  // where the highlight starts: { route, index }
  let start = null;
  // where the mouse went down to choose the start, until it's released
  let pressedAt = null;

  const getNearest = scenePoint => canvas.getObjects()
    .filter(object => object instanceof Route)
    .map(route => ({ route, ...route.getNearestSection(scenePoint) }))
    .filter(found => (start ? found.route === start.route : found.distance <= reach))
    .sort((a, b) => a.distance - b.distance)[0];

  const showPreview = nearest => {
    if (hovered) {
      hovered.route.highlightPreview = null;
    }
    hovered = nearest;
    if (hovered) {
      hovered.route.highlightPreview = { from: (start ?? hovered).index, to: hovered.index, colour };
    }
    canvas.requestRenderAll();
  };

  const previousDefaults = {
    defaultCursor: canvas.defaultCursor,
    selection: canvas.selection,
    skipTargetFind: canvas.skipTargetFind,
  };
  canvas.discardActiveObject();
  canvas.set({ defaultCursor: crosshairCursor, selection: false, skipTargetFind: true });
  canvas.requestRenderAll();

  const listeners = [
    canvas.on('mouse:move', ({ scenePoint }) => showPreview(getNearest(scenePoint))),
    canvas.on('mouse:down', ({ scenePoint }) => {
      showPreview(getNearest(scenePoint));
      if (!start && hovered) {
        start = hovered;
        pressedAt = scenePoint;
      }
    }),
    canvas.on('mouse:up', ({ scenePoint }) => {
      const isFirstClick = pressedAt && distance(pressedAt, scenePoint) < 10;
      pressedAt = null;
      if (!start || isFirstClick) {
        return;
      }
      const { route, index } = getNearest(scenePoint);
      route.highlight({ from: start.index, to: index, colour });
      stop();
      onFinish();
    }),
  ];

  const stop = () => {
    listeners.forEach(removeListener => removeListener());
    showPreview(null);
    canvas.set(previousDefaults);
    canvas.setCursor(canvas.defaultCursor);
  };

  return { kind: 'highlight', stop };
}
