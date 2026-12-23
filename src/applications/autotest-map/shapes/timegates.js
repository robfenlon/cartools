import { FabricText, Group } from 'fabric';

import createGate from './gate.js';

const lineSpacing = 20;

// Parallel lines between pylons, with a label underneath.
const createTimegate = async (lines, label) => {
  const gates = await Promise.all(Array.from({ length: lines }, () => createGate(80)));
  const [first] = gates;
  gates.forEach((gate, i) => gate.set({ top: first.top + i * lineSpacing }));

  const text = new FabricText(label, {
    left: first.left + first.width / 2,
    top: first.top + lines * lineSpacing,
    originX: 'center',
    originY: 'top',
    fontFamily: 'Arial, sans-serif',
    fontSize: 20,
  });

  const group = new Group([...gates, text], {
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

export const createStart = () => createTimegate(2, 'S');
export const createFinish = () => createTimegate(1, 'F');
