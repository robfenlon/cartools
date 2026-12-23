import { Group } from 'fabric';

import createGate from './gate.js';
import createPylon from './pylon.js';
import makeLine from './line.js';

const createL = async () => {
  const [top, pylon] = await Promise.all([createGate(80), createPylon()]);

  top.set({
    left: 50,
    top: 50,
  });

  pylon.set({ left: 50, top: 130 });

  const line = makeLine([
    top.left + 7,
    top.top + 7,
    pylon.left + 7,
    pylon.top + 7,
  ]);

  const group = new Group([line, pylon, top], {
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

export default createL;
