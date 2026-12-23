import { useEffect, useState } from 'react';

import { fromSavedMap } from '../autotest-map/api';
import renderMap from '../autotest-map/renderMap';
import { loadTest } from './catalogue';

// Loads a test and draws it: { image, text } when ready, or { failed: true }.
export default function useMapImage(path, scale) {
  const [result, setResult] = useState({});

  useEffect(() => {
    let isCurrent = true;
    const load = async () => {
      const text = await loadTest(path);
      const image = await renderMap(fromSavedMap(JSON.parse(text)).canvasData, scale);
      return { image, text };
    };

    load()
      .catch(() => ({ failed: true }))
      .then(loaded => isCurrent && setResult(loaded));

    return () => {
      isCurrent = false;
    };
  }, [path, scale]);

  return result;
}
