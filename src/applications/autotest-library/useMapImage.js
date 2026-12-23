import { useEffect, useState } from 'react';

import { hasHighlights, withoutHighlights } from '../autotest-map/api';
import { parseMap } from '../autotest-map/mapFile';
import renderMap from '../autotest-map/renderMap';
import { loadTest } from './catalogue';
import useShowHighlights from './useShowHighlights';

const readTest = async path => {
  const text = await loadTest(path);

  return { text, objects: parseMap(text).objects };
};

// Loads a test and draws it, returning the picture and the saved file's text.
export const loadMapImage = async (path, scale, showHighlights) => {
  const { text, objects } = await readTest(path);
  const image = await renderMap(showHighlights ? objects : withoutHighlights(objects), scale);

  return { image, text, canHighlight: hasHighlights(objects) };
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
      readTest(path).then(({ objects }) => hasHighlights(objects)).catch(() => false),
    )).then(results => isCurrent && setCanHighlight(results.some(Boolean)));

    return () => {
      isCurrent = false;
    };
  }, [tests]);

  return canHighlight;
}
