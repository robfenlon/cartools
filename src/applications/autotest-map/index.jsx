import React, { useCallback, useMemo, useReducer, useRef, useState } from 'react';

import { PencilBrush } from 'fabric';
import Button from '@mui/material/Button';

import FabricCanvas from './fabricCanvas';
import ObjectsMenu from './objectsMenu';
import SceneryMenu from './sceneryMenu';
import registerPathEvents from './shapes/path.js';
import './index.css';

// The system crosshair can be white, which is invisible on the canvas.
// Black with a white edge, so it also shows up over black lines.
const crosshairSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="25" height="25">
  <path d="M12.5 0V25M0 12.5H25" stroke="white" stroke-width="3"/>
  <path d="M12.5 0V25M0 12.5H25" stroke="black"/>
</svg>`;
const crosshairCursor = `url("data:image/svg+xml,${encodeURIComponent(crosshairSvg)}") 12 12, crosshair`;

function AutotestMapper() {
  const [lineMode, setLineModeState] = useState(false);
  const lineDirection = useRef(1);
  const [, forceUpdate] = useReducer(x => x + 1, 0);
  const [canvas, setCanvas] = useState(null);
  const editor = useMemo(() => canvas ? { canvas } : undefined, [canvas]);
  const inputFile = useRef(null);

  const changeLineMode = useCallback(enabled => {
    if (canvas) {
      canvas.isDrawingMode = enabled;
    }
    setLineModeState(enabled);
  }, [canvas]);

  const readyUp = useCallback(canvas => {
    setCanvas(canvas);
    canvas.setDimensions({ width: 800, height: 750 });

    const brush = new PencilBrush(canvas);
    brush.decimate = 5;
    canvas.freeDrawingBrush = brush;
    canvas.freeDrawingCursor = crosshairCursor;

    registerPathEvents(canvas, lineDirection);
  }, []);

  const deleteActiveObject = () => {
    if (!editor?.canvas) {
      return;
    }
    editor.canvas.getActiveObjects().forEach(object => editor.canvas.remove(object));
    editor.canvas.discardActiveObject();
    editor.canvas.requestRenderAll();
  };

  const saveCanvas = () => {
    const serialized = JSON.stringify(editor?.canvas);
    const bytes = new TextEncoder().encode(serialized);
    const blob = new Blob([bytes], {
      type: "application/json;charset=utf-8"
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      'test.json',
    );

    // Append to html link element page
    document.body.appendChild(link);

    // Start download
    link.click();

    // Clean up and remove the link
    link.parentNode.removeChild(link);
  };

  const handleFileChange = event => {
    const file = event.target.files?.[0];
    if (!file || !editor?.canvas) {
      return;
    }
    const targetCanvas = editor.canvas;
    const reader = new FileReader();
    reader.onload = async loadEvent => {
      const obj = JSON.parse(loadEvent.target.result);
      await targetCanvas.loadFromJSON(obj);
      if (!targetCanvas.disposed) {
        targetCanvas.renderAll();
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const printCanvas = () => {
    var dataUrl = editor?.canvas.toDataURL(); //attempt to save base64 string to server using this var
    var windowContent = '<!DOCTYPE html>';
    windowContent += '<html>';
    windowContent += '<head><title>Print canvas</title></head>';
    windowContent += '<body>';
    windowContent += '<img src="' + dataUrl + '" onload=window.print();window.close();>';
    windowContent += '</body>';
    windowContent += '</html>';
    var printWin = window.open('', '', 'width=1024,height=768');
    printWin.document.open();
    printWin.document.write(windowContent);
  };

  return (
    <div className="autotest-map">
      <SceneryMenu changeLineMode={changeLineMode} editor={editor} />
      <ObjectsMenu changeLineMode={changeLineMode} editor={editor} />
      <Button variant="contained" onClick={() => changeLineMode(!lineMode)}>
        {lineMode ? 'Disable' : 'Enable'} Line Mode
      </Button>
      <Button variant="contained" onClick={() => {
        lineDirection.current = lineDirection.current * -1;
        forceUpdate();
      }}>Line Direction: {lineDirection.current > 0 ? 'F' : 'R'}</Button>
      <Button variant="contained" className="delete-button" onClick={deleteActiveObject}>X</Button>
      <Button variant="contained" onClick={saveCanvas}>Save</Button>
      <Button variant="contained" onClick={() => inputFile.current.click()}>Load</Button>
      <Button variant="contained" onClick={printCanvas}>Print</Button>
      <FabricCanvas onReady={readyUp} />
      <input type='file' id='file' ref={inputFile}
        onChange={handleFileChange} style={{ display: 'none' }} />
    </div>
  );
}

export default AutotestMapper;
