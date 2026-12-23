import { Group } from 'fabric';

import createPylon from './pylon.js';
import makeLine from './line.js';

const createGate = async width => {
  const pylon = await createPylon();
  const pylonB = await pylon.clone();
  pylonB.set({
    left: pylon.left + width,
    top: pylon.top,
  });
  pylonB.setCoords();

  const line = makeLine([
    pylon.getCenterPoint().x,
    pylon.getCenterPoint().y - 1,
    pylonB.getCenterPoint().x,
    pylonB.getCenterPoint().y - 1,
  ]);
  const group = new Group([pylon, line, pylonB], {
    originX: 'left',
    originY: 'top',
  });

  group.setControlsVisibility({
    mt: false,
    mb: false,
    ml: false,
    mr: false,
    bl: false,
    br: false,
    tl: false,
    tr: false,
    mtr: true,
  });

  return group;
};

export default createGate;
