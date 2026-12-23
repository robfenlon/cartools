import { Group } from 'fabric';

import createGate from './gate.js';

const createTimegates = async () => {
  const [startA, startB, finish] = await Promise.all([
    createGate(80),
    createGate(80),
    createGate(80),
  ]);

  startB.set({
    left: startA.left,
    top: startA.top + 20,
  });
  finish.set({
    left: startA.left + 130,
    top: startA.top + 10,
  });

  const group = new Group([startA, startB, finish], {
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

export default createTimegates;
