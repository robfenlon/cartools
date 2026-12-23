import { fabric } from 'fabric';

import createGate from './gate.js';
import createPylon from './pylon.js';
import makeLine from './line.js';

const createL = callback => {
  createGate(80, top => createPylon(pylon => {
    top.set({
      left: 50, top: 50
    });

    pylon.set({ left: 50, top: 130 });

    const line = makeLine([
      top.left + 7,
      top.top + 7,
      pylon.left + 7,
      pylon.top + 7
    ]);

    const group = new fabric.Group();
    group.addWithUpdate(line);
    group.addWithUpdate(pylon);
    group.addWithUpdate(top);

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

    callback(group);
  }));
};

export default createL;