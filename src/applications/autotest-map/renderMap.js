import { StaticCanvas } from 'fabric';

import './shapes/route'; // so that saved routes can be drawn

// Roughly the shape of an A4 page, less its margins and heading.
export const pageSize = { width: 800, height: 1100 };

// Draws a saved map as a picture, returning its data URL.
export default async function renderMap(canvasData, scale) {
  const canvas = new StaticCanvas(undefined, { ...pageSize, renderOnAddRemove: false });

  try {
    await canvas.loadFromJSON(canvasData);
    return canvas.toDataURL({ multiplier: scale });
  } finally {
    await canvas.dispose();
  }
}
