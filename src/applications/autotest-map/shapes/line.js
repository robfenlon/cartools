import { fabric } from 'fabric';

const makeLine = coords => {
  return new fabric.Line(coords, {
    fill: 'black',
    stroke: 'black',
    strokeWidth: 2,
    evented: false,
  });
};

export default makeLine;