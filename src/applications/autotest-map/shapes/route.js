import { classRegistry, Control, controlsUtils, Point, Polyline, util } from 'fabric';

import * as curve from '../curve';

const green = '#00523c';

const defaults = {
  fill: '',
  stroke: 'black',
  strokeWidth: 2,
  strokeLineCap: 'round',
  reversed: [],
  highlights: [],
  // Arrows stick out past the bounds, where a cached image would cut them off.
  objectCaching: false,
  // A route surrounds most of the map, so only react to clicks on the line itself.
  perPixelTargetFind: true,
  padding: 8,
  hasBorders: false,
  cornerStyle: 'circle',
  cornerColor: green,
  cornerStrokeColor: '#fff',
  cornerSize: 12,
  transparentCorners: false,
};

const toViewport = (route, point) => new Point(point.x, point.y)
  .subtract(route.pathOffset)
  .transform(util.multiplyTransformMatrices(route.getViewportTransform(), route.calcTransformMatrix()));

const renderDot = (ctx, x, y, radius) => {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = green;
  ctx.lineWidth = 1.5;
  ctx.fill();
  ctx.stroke();
};

// A hollow dot halfway along a section. Dragging it adds a point there.
const createMidpointControl = section => {
  let inserted = false;

  return new Control({
    actionName: 'modifyPoly',
    cursorStyle: 'copy',
    sizeX: 12,
    sizeY: 12,
    // not on short sections, where it would crowd the dots at either end
    getVisibility: route => curve.distance(route.points[section], route.points[section + 1]) > 30,
    positionHandler: (dim, matrix, route) =>
      toViewport(route, curve.getPointAt(route.getSections()[section], 0.5)),
    render(ctx, x, y) {
      ctx.save();
      renderDot(ctx, x, y, 4);
      ctx.restore();
    },
    actionHandler(event, { target }, x, y) {
      const points = target.getScenePoints();
      const { reversed, highlights } = target;
      const route = { points, reversed, highlights };

      if (inserted) {
        points[section + 1] = { x, y };
        target.setRoute(route);
      } else {
        target.setRoute(curve.insertPoint(route, section, { x, y }));
        inserted = true;
      }
      return true;
    },
  });
};

// A plus just past the end of the route. Clicking it carries on drawing.
const createExtendControl = () => new Control({
  cursorStyle: 'pointer',
  sizeX: 18,
  sizeY: 18,
  positionHandler(dim, matrix, route) {
    const { start, endHandle, end } = route.getSections().at(-1);
    const from = curve.distance(endHandle, end) > 1 ? endHandle : start;
    const step = 26 / (curve.distance(from, end) || 1);
    const beyond = sign => toViewport(route, {
      x: end.x + sign * step * (end.x - from.x),
      y: end.y + sign * step * (end.y - from.y),
    });
    const ahead = beyond(1);
    const isOnMap = ahead.x > 9 && ahead.y > 9
      && ahead.x < route.canvas.width - 9 && ahead.y < route.canvas.height - 9;

    return isOnMap ? ahead : beyond(-1);
  },
  render(ctx, x, y) {
    ctx.save();
    renderDot(ctx, x, y, 8);
    ctx.beginPath();
    ctx.moveTo(x - 4, y);
    ctx.lineTo(x + 4, y);
    ctx.moveTo(x, y - 4);
    ctx.lineTo(x, y + 4);
    ctx.stroke();
    ctx.restore();
  },
  mouseUpHandler(event, { target }) {
    target.canvas.fire('route:extend', { target });
  },
});

// The car's path: a smooth line through `points`, dashed where `reversed`,
// over any `highlights`.
export default class Route extends Polyline {
  static type = 'Route';

  constructor(points, options = {}) {
    super(points, { ...defaults, ...options });
    this.refreshControls();
  }

  getSections() {
    return curve.getSections(this.points, this.reversed);
  }

  // Handles for each point and section, so call this when the number of points changes.
  refreshControls() {
    const controls = {};

    // where handles overlap, the ones added last win
    if (this.points.length > 1) {
      this.points.slice(1).forEach((_, i) => {
        controls[`m${i}`] = createMidpointControl(i);
      });
      controls.extend = createExtendControl();
    }
    this.controls = {
      ...controls,
      ...controlsUtils.createPolyControls(this, { cursorStyle: 'move' }),
    };
  }

  // The points' positions on the canvas, however the route has been moved.
  getScenePoints() {
    const matrix = this.calcTransformMatrix();
    const round = value => Math.round(value * 10000) / 10000;

    return this.points.map(point => {
      const { x, y } = new Point(point.x, point.y).subtract(this.pathOffset).transform(matrix);
      return { x: round(x), y: round(y) };
    });
  }

  // Replaces the points, which are positions on the canvas.
  setRoute({ points, reversed, highlights }) {
    const isNewLength = points.length !== this.points.length;

    this.points = points;
    this.reversed = reversed;
    this.highlights = highlights;
    this.set({ angle: 0, scaleX: 1, scaleY: 1, skewX: 0, skewY: 0, flipX: false, flipY: false });
    if (isNewLength) {
      this.refreshControls();
    }
    this.setBoundingBox(true);
    this.setCoords();
  }

  // Removes the point at a position, returning false if there isn't one there.
  removePointAt(scenePoint) {
    const points = this.getScenePoints();
    const index = curve.getNearestPoint(points, scenePoint);

    if (curve.distance(points[index], scenePoint) > 9) {
      return false;
    }
    if (points.length > 2) {
      const { reversed, highlights } = this;
      this.setRoute(curve.removePoint({ points, reversed, highlights }, index));
    }
    return true;
  }

  // The section closest to a position on the canvas, and how far away it is.
  getNearestSection(scenePoint) {
    const local = util
      .sendPointToPlane(scenePoint, undefined, this.calcTransformMatrix())
      .add(this.pathOffset);
    const sections = this.getSections();
    const index = curve.getNearestSection(sections, local);

    return { index, distance: curve.getDistanceTo(sections[index], local) };
  }

  // Highlights a range of sections: { from, to, colour }
  highlight(range) {
    this.highlights = curve.highlightSections(this.highlights, this.points.length - 1, range);
  }

  switchDirectionAt(scenePoint) {
    const { index } = this.getNearestSection(scenePoint);

    this.reversed = this.points.slice(1).map((_, i) => Boolean(this.reversed[i]) !== (i === index));
  }

  _calcDimensions() {
    const sections = this.getSections();
    const bounds = sections.length
      ? curve.getBounds(sections)
      : { left: this.points[0]?.x ?? 0, top: this.points[0]?.y ?? 0, width: 0, height: 0 };

    return {
      ...bounds,
      pathOffset: new Point(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2),
      strokeOffset: new Point(),
      strokeDiff: new Point(),
    };
  }

  _renderHighlights(ctx, sections) {
    const highlights = this.highlightPreview
      ? curve.highlightSections(this.highlights, sections.length, this.highlightPreview)
      : this.highlights;

    ctx.save();
    ctx.globalAlpha *= 0.45;
    ctx.lineWidth = 18;
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    sections.forEach(({ start, startHandle, endHandle, end }, i) => {
      const colour = highlights[i];
      if (!colour) {
        return;
      }
      // one line per run of a colour, as overlapping ends would look darker
      if (highlights[i - 1] !== colour) {
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
      }
      ctx.bezierCurveTo(startHandle.x, startHandle.y, endHandle.x, endHandle.y, end.x, end.y);
      if (highlights[i + 1] !== colour || i === sections.length - 1) {
        ctx.strokeStyle = colour;
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  _render(ctx) {
    const sections = this.getSections();
    ctx.translate(-this.pathOffset.x, -this.pathOffset.y);
    // Fabric draws here to see what was clicked, which should only be the line itself
    if (ctx !== this.canvas?.pixelFindContext) {
      this._renderHighlights(ctx, sections);
    }
    ctx.strokeStyle = this.stroke;
    ctx.fillStyle = this.stroke;
    ctx.lineWidth = this.strokeWidth;
    ctx.lineCap = this.strokeLineCap;
    ctx.lineJoin = 'round';

    [false, true].forEach(reversed => {
      ctx.setLineDash(reversed ? [8, 7] : []);
      ctx.beginPath();
      sections.forEach((section, i) => {
        if (section.reversed !== reversed) {
          return;
        }
        if (sections[i - 1]?.reversed !== reversed) {
          ctx.moveTo(section.start.x, section.start.y);
        }
        const { startHandle, endHandle, end } = section;
        ctx.bezierCurveTo(startHandle.x, startHandle.y, endHandle.x, endHandle.y, end.x, end.y);
      });
      ctx.stroke();
    });

    ctx.setLineDash([]);
    ctx.beginPath();
    curve.getArrows(sections).forEach(({ x, y, angle }) => {
      const side = offset => [x + 10 * Math.cos(angle + offset), y + 10 * Math.sin(angle + offset)];
      ctx.moveTo(...side(Math.PI * 5 / 6));
      ctx.lineTo(x, y);
      ctx.lineTo(...side(-Math.PI * 5 / 6));
    });
    ctx.stroke();

    // while drawing, as the handles only appear once it's finished
    if (this.showPoints) {
      this.points.forEach(({ x, y }) => {
        ctx.beginPath();
        ctx.arc(x, y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  toObject(propertiesToInclude = []) {
    return {
      ...super.toObject(propertiesToInclude),
      reversed: [...this.reversed],
      highlights: [...this.highlights],
    };
  }
}

classRegistry.setClass(Route);
