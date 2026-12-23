import { Group } from 'fabric';

import createGate from './gate.js';
import makeLine from './line.js';

const createGarage = async () => {
  const [top, bottom] = await Promise.all([createGate(80), createGate(80)]);

  top.set({
    left: 50,
    top: 50,
  });
  bottom.set({
    left: top.left,
    top: top.top + 80,
  });

  const leftLine = makeLine([
    top.top + 8,
    top.left + 8,
    bottom.left + 8,
    bottom.top + 8,
  ]);

  const rightLine = makeLine([
    top.top + 80 + 8,
    top.left + 8,
    bottom.left + 80 + 8,
    bottom.top + 8,
  ]);

  const group = new Group([leftLine, rightLine, top, bottom], {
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

export default createGarage;
