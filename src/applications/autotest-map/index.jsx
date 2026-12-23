import React, { useCallback, useMemo, useReducer, useRef, useState } from 'react';

import { PencilBrush } from 'fabric';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import DeleteIcon from '@mui/icons-material/DeleteOutlined';
import FolderOpenIcon from '@mui/icons-material/FolderOpenOutlined';
import GestureIcon from '@mui/icons-material/Gesture';
import Paper from '@mui/material/Paper';
import PrintIcon from '@mui/icons-material/PrintOutlined';
import SaveIcon from '@mui/icons-material/SaveOutlined';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import * as api from './api';
import FabricCanvas from './fabricCanvas';
import ObjectsMenu from './objectsMenu';
import SceneryMenu from './sceneryMenu';
import registerPathEvents from './shapes/path.js';
import PageHeader from '../../components/PageHeader';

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
  const [eventName, setEventName] = useState('');
  const [testNumber, setTestNumber] = useState('');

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
    if (!editor?.canvas) {
      return;
    }
    const serialized = JSON.stringify(
      api.toSavedMap(editor.canvas.toObject(), { eventName, testNumber })
    );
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
      const saved = api.fromSavedMap(JSON.parse(loadEvent.target.result));
      await targetCanvas.loadFromJSON(saved.canvasData);
      if (!targetCanvas.disposed) {
        targetCanvas.renderAll();
        setEventName(saved.eventName);
        setTestNumber(saved.testNumber);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const printCanvas = () => {
    if (!editor?.canvas) {
      return;
    }
    const printWin = window.open('', '', 'width=1024,height=768');
    const doc = printWin.document;
    const heading = api.getPrintHeading({ eventName, testNumber });
    doc.title = heading || 'Autotest map';

    // With no page margin, the browser has nowhere to print its own header
    // and footer (date, address, page number), so pad the body instead.
    const pageStyle = doc.createElement('style');
    pageStyle.textContent = '@page { margin: 0; } body { margin: 0; padding: 10mm; }';
    doc.head.append(pageStyle);

    if (heading) {
      const title = doc.createElement('h1');
      title.textContent = heading;
      title.style.cssText = 'font: bold 24px sans-serif; margin: 0 0 12px; overflow-wrap: anywhere;';
      doc.body.append(title);
    }

    const image = doc.createElement('img');
    // leave room for the heading, so both fit on one page
    image.style.cssText = 'display: block; max-width: 100%; max-height: 80vh;';
    image.onload = () => {
      printWin.print();
      printWin.close();
    };
    image.src = editor.canvas.toDataURL();
    doc.body.append(image);
  };

  return (
    <>
      <PageHeader title="Autotest Mapper" description="Add gates and pylons, then draw the route in line mode." />
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
        <TextField
          label="Event Name"
          onChange={e => setEventName(e.target.value)}
          size="small"
          sx={{ bgcolor: 'background.paper', width: 360, maxWidth: '100%' }}
          value={eventName}
        />
        <TextField
          error={testNumber < 0}
          label="Test Number"
          onChange={e => setTestNumber(e.target.value)}
          size="small"
          slotProps={{ htmlInput: { min: 1 } }}
          sx={{ bgcolor: 'background.paper', width: 130 }}
          type="number"
          value={testNumber}
        />
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 3, rowGap: 1.5, mb: 2 }}>
        <ToolGroup>
          <SceneryMenu changeLineMode={changeLineMode} editor={editor} />
          <ObjectsMenu changeLineMode={changeLineMode} editor={editor} />
        </ToolGroup>
        <ToolGroup>
          <Button
            aria-pressed={lineMode}
            onClick={() => changeLineMode(!lineMode)}
            startIcon={<GestureIcon />}
            sx={lineMode ? undefined : { bgcolor: 'background.paper' }}
            variant={lineMode ? 'contained' : 'outlined'}
          >
            Line Mode
          </Button>
          <ToggleButtonGroup
            aria-label="Line direction"
            color="primary"
            exclusive
            onChange={(event, direction) => {
              if (direction) {
                lineDirection.current = direction;
                forceUpdate();
              }
            }}
            size="small"
            sx={{ bgcolor: 'background.paper', '& .MuiToggleButton-root': { py: 0.5, px: 1.5 } }}
            value={lineDirection.current}
          >
            <ToggleButton value={1}>Forward</ToggleButton>
            <ToggleButton value={-1}>Reverse</ToggleButton>
          </ToggleButtonGroup>
        </ToolGroup>
        <ToolGroup>
          <Button color="error" onClick={deleteActiveObject} startIcon={<DeleteIcon />}>Delete</Button>
          <Button onClick={saveCanvas} startIcon={<SaveIcon />}>Save</Button>
          <Button onClick={() => inputFile.current.click()} startIcon={<FolderOpenIcon />}>Load</Button>
          <Button onClick={printCanvas} startIcon={<PrintIcon />}>Print</Button>
        </ToolGroup>
      </Box>
      <Paper sx={{ width: 'fit-content', maxWidth: '100%', overflow: 'auto' }}>
        <FabricCanvas onReady={readyUp} />
      </Paper>
      <input type='file' id='file' ref={inputFile}
        onChange={handleFileChange} style={{ display: 'none' }} />
    </>
  );
}

const ToolGroup = ({ children }) =>
  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>{children}</Box>;

export default AutotestMapper;
