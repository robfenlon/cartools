import { useEffect, useState } from 'react';

import { fromSavedMap, hasHighlights, withoutHighlights } from '../autotest-map/api';
import renderMap from '../autotest-map/renderMap';
import { loadTest } from './catalogue';
import useShowHighlights from './useShowHighlights';

const readTest = async path => {
  const text = await loadTest(path);

  return { text, canvasData: fromSavedMap(JSON.parse(text)).canvasData };
};

// Loads a test and draws it, returning the picture and the saved file's text.
export const loadMapImage = async (path, scale, showHighlights) => {
  const { text, canvasData } = await readTest(path);
  const image = await renderMap(showHighlights ? canvasData : withoutHighlights(canvasData), scale);

  return { image, text, canHighlight: hasHighlights(canvasData) };
};

// The same for a component: empty until it's ready, or { failed: true }.
export default function useMapImage(path, scale) {
  const [showHighlights] = useShowHighlights();
  const [result, setResult] = useState({});

  useEffect(() => {
    let isCurrent = true;

    loadMapImage(path, scale, showHighlights)
      .catch(() => ({ failed: true }))
      .then(loaded => isCurrent && setResult(loaded));

    return () => {
      isCurrent = false;
    };
  }, [path, scale, showHighlights]);

  return result;
}

// Whether any of an event's tests have highlighting.
export function useCanHighlight(tests) {
  const [canHighlight, setCanHighlight] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    Promise.all(tests.map(({ path }) =>
      readTest(path).then(({ canvasData }) => hasHighlights(canvasData)).catch(() => false),
    )).then(results => isCurrent && setCanHighlight(results.some(Boolean)));

    return () => {
      isCurrent = false;
    };
  }, [tests]);

  return canHighlight;
}
