import { Group } from 'fabric';

import createGate from './gate.js';
import createPylon from './pylon.js';
import makeLine from './line.js';

const createCross = async () => {
  const [top, pylonA, pylonB, pylonC] = await Promise.all([
    createGate(80),
    createPylon(),
    createPylon(),
    createPylon(),
  ]);

  top.set({
    left: 130,
    top: 130,
  });

  pylonA.set({ left: 50, top: 130 });
  pylonB.set({ left: 130, top: 210 });
  pylonC.set({ left: 130, top: 50 });

  const lineA = makeLine([
    top.left + 8,
    top.top + 7,
    pylonA.left + 8,
    pylonA.top + 7,
  ]);
  const lineB = makeLine([
    top.left + 7,
    top.top + 8,
    pylonB.left + 7,
    pylonB.top + 8,
  ]);
  const lineC = makeLine([
    top.left + 7,
    top.top + 8,
    pylonC.left + 7,
    pylonC.top + 8,
  ]);

  const group = new Group([lineA, pylonA, lineB, pylonB, lineC, pylonC, top], {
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

export default createCross;
