import { fabric } from 'fabric';

import createGate from './gate.js';
import createPylon from './pylon.js';
import makeLine from './line.js';

const createCross = callback => {
  createGate(80, top => createPylon(pylonA => createPylon(pylonB => createPylon(pylonC => {
    top.set({
      left: 130, top: 130
    });

    pylonA.set({ left: 50, top: 130 });
    pylonB.set({ left: 130, top: 210 });
    pylonC.set({ left: 130, top: 50 });

    const lineA = makeLine([
      top.left + 8,
      top.top + 7,
      pylonA.left + 8,
      pylonA.top + 7
    ]);
    const lineB = makeLine([
      top.left + 7,
      top.top + 8,
      pylonB.left + 7,
      pylonB.top + 8
    ]);
    const lineC = makeLine([
      top.left + 7,
      top.top + 8,
      pylonC.left + 7,
      pylonC.top + 8
    ]);

    const group = new fabric.Group();
    group.addWithUpdate(lineA);
    group.addWithUpdate(pylonA);
    group.addWithUpdate(lineB);
    group.addWithUpdate(pylonB);
    group.addWithUpdate(lineC);
    group.addWithUpdate(pylonC);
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
  }))));
};

export default createCross;