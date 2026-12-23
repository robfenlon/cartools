import { useEffect, useState } from 'react';

import { fromSavedMap } from '../autotest-map/api';
import renderMap from '../autotest-map/renderMap';
import { loadTest } from './catalogue';

// Loads a test and draws it, returning the picture and the saved file's text.
export const loadMapImage = async (path, scale) => {
  const text = await loadTest(path);
  const image = await renderMap(fromSavedMap(JSON.parse(text)).canvasData, scale);

  return { image, text };
};

// The same for a component: empty until it's ready, or { failed: true }.
export default function useMapImage(path, scale) {
  const [result, setResult] = useState({});

  useEffect(() => {
    let isCurrent = true;

    loadMapImage(path, scale)
      .catch(() => ({ failed: true }))
      .then(loaded => isCurrent && setResult(loaded));

    return () => {
      isCurrent = false;
    };
  }, [path, scale]);

  return result;
}
