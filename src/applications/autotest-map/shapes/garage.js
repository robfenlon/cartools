import { fabric } from 'fabric';

import createGate from './gate.js';
import makeLine from './line.js';

const createGarage = callback => {
  createGate(80, top => createGate(80, bottom => {
    top.set({
      left: 50, top: 50
    });
    bottom.set({
      left: top.left,
      top: top.top + 80
    });

    const leftLine = makeLine([
      top.top + 8,
      top.left + 8,
      bottom.left + 8,
      bottom.top + 8
    ]);

    const rightLine = makeLine([
      top.top + 80 + 8,
      top.left + 8,
      bottom.left + 80 + 8,
      bottom.top + 8
    ]);

    const group = new fabric.Group();
    group.addWithUpdate(leftLine);
    group.addWithUpdate(rightLine);
    group.addWithUpdate(top);
    group.addWithUpdate(bottom);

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

export default createGarage;