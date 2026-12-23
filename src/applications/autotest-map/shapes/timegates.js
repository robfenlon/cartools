import { fabric } from 'fabric';

import createGate from './gate.js';

const createTimegates = callback => {
  createGate(80, startA => createGate(80, startB => createGate(80, finish => {
    startB.set({
      left: startA.left,
      top: startA.top + 20
    });
    finish.set({
      left: startA.left + 130,
      top: startA.top + 10
    });
    const group = new fabric.Group();
    group.addWithUpdate(startA);
    group.addWithUpdate(startB);
    group.addWithUpdate(finish);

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
  })))
};

export default createTimegates;