import { ActiveSelection } from 'fabric';

import createHighlightTool from './highlightTool';
import createHistory from './history';
import { createObject, describeObject, preventStretching } from './mapObjects';
import { pageSize } from './renderMap';
import createRouteTool from './routeTool';
import Route from './shapes/route';

// Everything the toolbar and keyboard can do to the map.
// onChange is given the state the toolbar shows, whenever it changes.
export default function createEditor(canvas, onChange) {
  canvas.setDimensions(pageSize);
  canvas.setTargetFindTolerance(8);

  const getObjects = () => canvas.getObjects().map(describeObject);
  const takeSnapshot = () => JSON.stringify(getObjects());
  const history = createHistory(takeSnapshot());
  let reversed = false;
  // What the mouse is being used for, if not for selecting: { kind, stop }
  let tool = null;
  let toolCompletedAt = -Infinity;
  let clipboard = null;
  let restoring = Promise.resolve();

  const notify = () => onChange({
    canRedo: history.canRedo(),
    canUndo: history.canUndo() || Boolean(tool),
    hasRoute: canvas.getObjects().some(object => object instanceof Route),
    hasSelection: canvas.getActiveObjects().length > 0,
    isRouteSelected: canvas.getActiveObject() instanceof Route,
    reversed,
    tool: tool?.kind,
  });

  const commit = () => {
    history.commit(takeSnapshot());
    notify();
  };

  const show = objects => {
    // one at a time, so holding down undo can't show them out of order
    restoring = restoring.catch(() => {}).then(async () => {
      // all of them first, so a broken file leaves the map as it was
      const created = await Promise.all(objects.map(createObject));
      if (!canvas.disposed) {
        canvas.clear();
        canvas.add(...created);
        canvas.renderAll();
        notify();
      }
    });
    return restoring;
  };

  const stopTool = () => {
    const stopped = tool;
    tool = null;
    stopped?.stop();
    if (stopped?.kind === 'route') {
      commit();
    }
    notify();
  };

  // carries on from the end of `route`, or starts a new one
  const startRoute = route => {
    stopTool();
    if (route) {
      reversed = Boolean(route.reversed.at(-1));
    }
    tool = createRouteTool({ canvas, isReversed: () => reversed, onFinish: stopTool, route });
    notify();
  };

  const step = snapshot => {
    if (snapshot !== undefined) {
      show(JSON.parse(snapshot));
    }
    notify();
  };

  const editor = {
    canvas,
    commit,
    // the map as of the last finished change
    getSnapshot: history.getPresent,
    getObjects,
    stopTool,

    // Takes over the mouse. `stop` must undo anything unfinished.
    startTool(newTool) {
      stopTool();
      tool = newTool;
      notify();
    },

    // For a tool to call when it has done its job, instead of being stopped.
    completeTool() {
      tool = null;
      toolCompletedAt = performance.now();
      commit();
    },

    toggleRoute() {
      if (tool?.kind === 'route') {
        stopTool();
      } else {
        startRoute();
      }
    },

    // no colour removes highlights instead
    startHighlight(colour) {
      stopTool();
      editor.startTool(createHighlightTool({ canvas, colour, onFinish: editor.completeTool }));
    },

    setReversed(value) {
      reversed = value;
      if (tool?.kind === 'route') {
        tool.update();
      }
      notify();
    },

    undo() {
      if (tool?.kind === 'route') {
        if (tool.removeLastPoint() === 0) {
          stopTool();
        }
      } else if (tool) {
        stopTool();
      } else {
        step(history.undo());
      }
    },

    redo() {
      if (!tool) {
        step(history.redo());
      }
    },

    async load(objects) {
      stopTool();
      await show(objects);
      if (!canvas.disposed) {
        commit();
      }
    },

    deleteSelection() {
      stopTool();
      const objects = canvas.getActiveObjects();
      canvas.discardActiveObject();
      canvas.remove(...objects);
      canvas.requestRenderAll();
      commit();
    },

    copy() {
      const objects = canvas.getActiveObjects().map(describeObject);
      if (objects.length) {
        clipboard = { objects, offset: 0 };
      }
    },

    async paste() {
      if (!clipboard || tool) {
        return;
      }
      // offset each paste, so it doesn't hide what it was copied from
      clipboard.offset += 20;
      const { objects, offset } = clipboard;
      const pasted = await Promise.all(objects.map(createObject));
      if (canvas.disposed) {
        return;
      }
      pasted.forEach(object => {
        object.set({ left: object.left + offset, top: object.top + offset });
        object.setCoords();
      });
      canvas.discardActiveObject();
      canvas.add(...pasted);
      canvas.setActiveObject(pasted.length > 1 ? new ActiveSelection(pasted, { canvas }) : pasted[0]);
      canvas.requestRenderAll();
      commit();
    },

    // Doesn't commit, so holding down an arrow key is one step to undo.
    nudge(x, y) {
      const object = canvas.getActiveObject();
      object.set({ left: object.left + x, top: object.top + y });
      object.setCoords();
      canvas.requestRenderAll();
    },
  };

  canvas.on('object:modified', () => {
    if (!tool) {
      commit();
    }
  });
  canvas.on('mouse:down', () => {
    // so that keys act on the map, not on the last field or button used
    document.activeElement?.blur();
  });
  canvas.on('mouse:dblclick', ({ target, scenePoint }) => {
    // the first click may have been the last one of a tool
    const isFromTool = tool || performance.now() - toolCompletedAt < 500;
    if (!isFromTool && target instanceof Route) {
      if (!target.removePointAt(scenePoint)) {
        target.switchDirectionAt(scenePoint);
      }
      canvas.requestRenderAll();
      commit();
    }
  });
  canvas.on('route:extend', ({ target }) => startRoute(target));
  const handleSelection = () => {
    const active = canvas.getActiveObject();
    if (active instanceof ActiveSelection) {
      preventStretching(active);
    }
    notify();
  };
  canvas.on('selection:created', handleSelection);
  canvas.on('selection:updated', handleSelection);
  canvas.on('selection:cleared', handleSelection);

  return editor;
}
