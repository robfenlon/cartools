import React, { useReducer, useRef, useState } from 'react';

import { FabricJSCanvas, useFabricJSEditor } from 'fabricjs-react';
import Button from '@mui/material/Button';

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
  const [lineMode, changeLineMode] = useState(false);
  const lineDirection = useRef(1);
  const [_ignored, forceUpdate] = useReducer(x => x + 1, 0);
  const { editor, onReady } = useFabricJSEditor();
  const inputFile = useRef(null)

  const readyUp = canvas => {
    parseInt(_ignored); // just to get rid of linter warning
    onReady(canvas);
    canvas.setWidth(800);
    canvas.setHeight(750);
    canvas.freeDrawingCursor = crosshairCursor;

    registerPathEvents(canvas, lineDirection);
  }

  const deleteActiveObject = () => {
    editor?.canvas.getActiveObjects().forEach(object => editor?.canvas.remove(object));
  }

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
  }

  const handleFileChange = event => {
    var reader = new FileReader();
    reader.onload = event => {
      var obj = JSON.parse(event.target.result);
      editor.canvas.loadFromJSON(obj, () => editor.canvas.renderAll());
    };
    reader.readAsText(event.target.files[0]);
  }

  const printCanvas = () => {
    var dataUrl = editor?.canvas.toDataURL(); //attempt to save base64 string to server using this var  
    var windowContent = '<!DOCTYPE html>';
    windowContent += '<html>'
    windowContent += '<head><title>Print canvas</title></head>';
    windowContent += '<body>'
    windowContent += '<img src="' + dataUrl + '" onload=window.print();window.close();>';
    windowContent += '</body>';
    windowContent += '</html>';
    var printWin = window.open('', '', 'width=1024,height=768');
    printWin.document.open();
    printWin.document.write(windowContent);
  }

  return (
    <div className="autotest-map">
      <SceneryMenu changeLineMode={changeLineMode} editor={editor} />
      <ObjectsMenu changeLineMode={changeLineMode} editor={editor} />
      <Button variant="contained" onClick={() => {
        editor.canvas.isDrawingMode = !lineMode;
        editor.canvas.freeDrawingBrush.decimate = 5;
        changeLineMode(!lineMode);
      }}>{lineMode ? 'Disable' : 'Enable'} Line Mode</Button>
      <Button variant="contained" onClick={() => {
        lineDirection.current = lineDirection.current * -1;
        forceUpdate();
      }}>Line Direction: {lineDirection.current > 0 ? 'F' : 'R'}</Button>
      <Button variant="contained" className="delete-button" onClick={deleteActiveObject}>X</Button>
      <Button variant="contained" onClick={saveCanvas}>Save</Button>
      <Button variant="contained" onClick={() => inputFile.current.click()}>Load</Button>
      <Button variant="contained" onClick={printCanvas}>Print</Button>
      <FabricJSCanvas className="sample-canvas" onReady={readyUp} />
      <input type='file' id='file' ref={inputFile}
        onChange={handleFileChange} style={{ display: 'none' }} />
    </div>
  );
}

export default AutotestMapper;