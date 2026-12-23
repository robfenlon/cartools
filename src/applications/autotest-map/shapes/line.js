import { Line } from 'fabric';

const makeLine = coords => {
  return new Line(coords, {
    fill: 'black',
    stroke: 'black',
    strokeWidth: 2,
    evented: false,
    originX: 'left',
    originY: 'top',
  });
};

export default makeLine;
