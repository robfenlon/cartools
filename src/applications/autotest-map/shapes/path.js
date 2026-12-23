import { fabric } from 'fabric';

const angle = (originX, originY, targetX, targetY) => {
  const dx = originX - targetX;
  const dy = originY - targetY;

  let theta = Math.atan2(-dy, -dx); // [0, Ⲡ] then [-Ⲡ, 0]; clockwise; 0° = east
  theta *= 180 / Math.PI;           // [0, 180] then [-180, 0]; clockwise; 0° = east
  if (theta < 0) theta += 360;      // [0, 360]; clockwise; 0° = east

  return theta;
}

const registerPathEvents = (canvas, lineDirection) => {
  canvas.on('before:path:created', opt => {
    const path = opt.path;
    if (lineDirection.current === -1) {
      path.strokeDashArray = [5, 5];
    }

    const pathInfo = fabric.util.getPathSegmentsInfo(path.path);
    path.segmentsInfo = pathInfo;

    // remove first element
    pathInfo.shift();

    let trammel = 0;
    let distanceBetweenArrows = 80;

    const arrowPoints = [];

    for (let i = 0; i < pathInfo.length - 1; i++) {
      // if we can traverse this segment without stopping, check first
      if (trammel + pathInfo[i].length < distanceBetweenArrows) {
        trammel += pathInfo[i].length;
        continue;
      }

      const A1 = { x: pathInfo[i].x, y: pathInfo[i].y };
      const A2 = { x: pathInfo[i + 1].x, y: pathInfo[i + 1].y };

      // travel until we hit the distance
      const travelDistance = distanceBetweenArrows - trammel;
      // Find Slope of the line
      var slope = (A2.y - A1.y) / (A2.x - A1.x);
      // Find angle of line
      var theta = Math.atan(slope);

      // the coordinates of the traveled Point
      arrowPoints.push({
        x: A1.x + travelDistance * Math.cos(theta),
        y: A1.y + travelDistance * Math.sin(theta),
        angle: angle(A1.x, A1.y, A2.x, A2.y)
      });
      trammel = pathInfo[i].length - travelDistance;
    }

    const group = new fabric.Group();
    group.addWithUpdate(path);

    arrowPoints.forEach(arrow => {
      const arrowTipEndA = {
        x: arrow.x + 10 * Math.cos((arrow.angle + 150) * (Math.PI / 180)),
        y: arrow.y + 10 * Math.sin((arrow.angle + 150) * (Math.PI / 180))
      };

      const arrowTipEndB = {
        x: arrow.x + 10 * Math.cos((arrow.angle - 150) * (Math.PI / 180)),
        y: arrow.y + 10 * Math.sin((arrow.angle - 150) * (Math.PI / 180))
      };

      const lineA = new fabric.Line([arrow.x, arrow.y, arrowTipEndA.x, arrowTipEndA.y], {
        fill: 'black',
        stroke: 'black',
        strokeWidth: 1,
        evented: false,
      });

      const lineB = new fabric.Line([arrow.x, arrow.y, arrowTipEndB.x, arrowTipEndB.y], {
        fill: 'black',
        stroke: 'black',
        strokeWidth: 1,
        evented: false,
      });

      group.addWithUpdate(lineA);
      group.addWithUpdate(lineB);
    });

    group.hasControls = false;

    canvas.add(group).renderAll();
  });

  canvas.on('path:created', opt => {
    canvas.remove(opt.path);
  })
};

export default registerPathEvents;