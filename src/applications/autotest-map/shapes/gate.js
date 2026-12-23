import { fabric } from 'fabric';

import createPylon from './pylon.js';
import makeLine from './line.js';

const createGate = (width, callback) => {
  createPylon(pylon => {
    pylon.clone(pylonB => {
      pylonB.set({
        left: pylon.left + width,
        top: pylon.top
      });

      const line = makeLine([pylon.getCenterPoint().x, pylon.getCenterPoint().y - 1, pylonB.getCenterPoint().x, pylonB.getCenterPoint().y - 1]);
      const group = new fabric.Group();
      group.addWithUpdate(pylon);
      group.addWithUpdate(line);
      group.addWithUpdate(pylonB);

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
    });
  });
};

export default createGate;