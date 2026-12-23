import { StaticCanvas } from 'fabric';

import { createObject } from './mapObjects';

// Roughly the shape of an A4 page, less its margins and heading.
export const pageSize = { width: 800, height: 1100 };

// Draws a map's objects as a picture, returning its data URL.
export default async function renderMap(objects, scale) {
  const canvas = new StaticCanvas(undefined, { ...pageSize, renderOnAddRemove: false });

  try {
    canvas.add(...await Promise.all(objects.map(createObject)));
    return canvas.toDataURL({ multiplier: scale });
  } finally {
    await canvas.dispose();
  }
}
