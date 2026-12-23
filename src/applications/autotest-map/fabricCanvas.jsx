import { useEffect, useRef } from 'react';
import { fabric } from 'fabric';

// onReady must be stable (e.g. from useCallback), as a new one recreates the canvas.
export default function FabricCanvas({ onReady }) {
  const element = useRef(null);

  useEffect(() => {
    const canvas = new fabric.Canvas(element.current);
    onReady(canvas);

    return () => {
      canvas.dispose();
    };
  }, [onReady]);

  // Fabric wraps the canvas in its own element, so give it a parent React can remove.
  return (
    <div>
      <canvas ref={element} />
    </div>
  );
}
