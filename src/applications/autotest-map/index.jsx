import React, { useCallback, useEffect, useRef, useState } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import DeleteIcon from '@mui/icons-material/DeleteOutlined';
import FolderOpenIcon from '@mui/icons-material/FolderOpenOutlined';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import PrintIcon from '@mui/icons-material/PrintOutlined';
import RedoIcon from '@mui/icons-material/Redo';
import RouteIcon from '@mui/icons-material/RouteOutlined';
import SaveIcon from '@mui/icons-material/SaveOutlined';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import UndoIcon from '@mui/icons-material/Undo';

import * as api from './api';
import createEditor from './editor';
import FabricCanvas from './fabricCanvas';
import HighlightMenu from './highlightMenu';
import { handleKeyDown, handleKeyUp } from './keyboard';
import ObjectsMenu from './objectsMenu';
import printMap from './printMap';
import SceneryMenu from './sceneryMenu';
import { clearCopy, getMapsToOpen, keepDraft } from './session';
import PageHeader from '../../components/PageHeader';

const getHint = ({ isRouteSelected, tool }) => {
  switch (tool) {
    case 'route':
      return 'Click to add points. Double-click or press Enter to finish. Press R to switch between forward and reverse.';
    case 'highlight':
      return 'Click on the route where the highlight should start, then where it should end. Press Esc to cancel.';
    case 'place':
      return 'Click on the map to place it, or press Esc to cancel.';
    case 'scenery':
      return 'Drag on the map to draw it, or press Esc to cancel.';
    default:
      return isRouteSelected
        ? 'Drag a dot to reshape, or a hollow dot to add a point. Click + to draw more. Double-click a dot to remove it, or the line to reverse that section.'
        : 'Drag things to move them. Use the arrow keys to nudge, and Ctrl+C and Ctrl+V to copy.';
  }
};

function AutotestMapper() {
  const [editor, setEditor] = useState(null);
  const [editorState, setEditorState] = useState({ reversed: false });
  const inputFile = useRef(null);
  const [eventName, setEventName] = useState('');
  const [testNumber, setTestNumber] = useState('');
  const [isReady, setIsReady] = useState(false);
  const isDrawing = editorState.tool === 'route';

  const readyUp = useCallback(canvas => {
    setEditor(createEditor(canvas, setEditorState));
  }, []);

  useEffect(() => {
    if (!editor) {
      return undefined;
    }
    const onKeyDown = event => handleKeyDown(editor, editorState, event);
    const onKeyUp = event => handleKeyUp(editor, editorState, event);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [editor, editorState]);

  // shows the text of a saved file
  const openMap = useCallback(async text => {
    const saved = api.fromSavedMap(JSON.parse(text));
    await editor.load(saved.canvasData);
    setEventName(saved.eventName);
    setTestNumber(saved.testNumber);
  }, [editor]);

  // Pick up where we left off, and open any map sent from the library.
  useEffect(() => {
    if (!editor) {
      return;
    }
    const openMaps = async () => {
      for (const text of getMapsToOpen()) {
        await openMap(text);
      }
      clearCopy();
      setIsReady(true);
    };
    openMaps();
  }, [editor, openMap]);

  useEffect(() => {
    if (isReady) {
      keepDraft(JSON.stringify(
        api.toSavedMap(JSON.parse(editor.getSnapshot()), { eventName, testNumber })
      ));
    }
  }, [editor, editorState, eventName, isReady, testNumber]);

  const saveCanvas = () => {
    if (!editor) {
      return;
    }
    // so that a half-placed object isn't saved
    editor.stopTool();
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
      api.getFileName(testNumber),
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
    if (!file || !editor) {
      return;
    }
    const reader = new FileReader();
    reader.onload = loadEvent => openMap(loadEvent.target.result);
    reader.readAsText(file);
    event.target.value = '';
  };

  const printCanvas = () => {
    if (!editor) {
      return;
    }
    editor.stopTool();
    printMap(editor.canvas.toDataURL({ multiplier: 2 }), api.getPrintHeading({ eventName, testNumber }));
  };

  return (
    <>
      <PageHeader title="Autotest Mapper" description="Add gates and pylons, then draw the route through them." />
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
      <Box
        sx={{
          bgcolor: 'background.default',
          pb: 1.5,
          // keep the tools in reach, as the page is taller than most screens
          position: { md: 'sticky' },
          pt: 1,
          top: 0,
          zIndex: 2,
        }}
      >
        <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 3, rowGap: 1.5 }}>
          <ToolGroup>
            <SceneryMenu editor={editor} />
            <ObjectsMenu editor={editor} />
          </ToolGroup>
          <ToolGroup>
            <Button
              aria-pressed={isDrawing}
              onClick={() => editor?.toggleRoute()}
              startIcon={<RouteIcon />}
              sx={isDrawing ? undefined : { bgcolor: 'background.paper' }}
              variant={isDrawing ? 'contained' : 'outlined'}
            >
              {isDrawing ? 'Finish Route' : 'Draw Route'}
            </Button>
            <ToggleButtonGroup
              aria-label="Route direction"
              color="primary"
              exclusive
              onChange={(event, reversed) => {
                if (reversed !== null) {
                  editor?.setReversed(reversed);
                }
              }}
              size="small"
              sx={{ bgcolor: 'background.paper', '& .MuiToggleButton-root': { py: 0.5, px: 1.5 } }}
              value={editorState.reversed}
            >
              <ToggleButton value={false}>Forward</ToggleButton>
              <ToggleButton value={true}>Reverse</ToggleButton>
            </ToggleButtonGroup>
            <HighlightMenu disabled={!editorState.hasRoute} editor={editor} />
          </ToolGroup>
          <ToolGroup>
            <ToolIcon disabled={!editorState.canUndo} label="Undo" onClick={() => editor.undo()} shortcut="Ctrl+Z">
              <UndoIcon />
            </ToolIcon>
            <ToolIcon disabled={!editorState.canRedo} label="Redo" onClick={() => editor.redo()} shortcut="Ctrl+Y">
              <RedoIcon />
            </ToolIcon>
            <Button
              color="error"
              disabled={!editorState.hasSelection}
              onClick={() => editor.deleteSelection()}
              startIcon={<DeleteIcon />}
            >
              Delete
            </Button>
            <Button onClick={saveCanvas} startIcon={<SaveIcon />}>Save</Button>
            <Button onClick={() => inputFile.current.click()} startIcon={<FolderOpenIcon />}>Load</Button>
            <Button onClick={printCanvas} startIcon={<PrintIcon />}>Print</Button>
          </ToolGroup>
        </Box>
        {/* room for the longest hint, so the map doesn't jump when it changes */}
        <Typography variant="body2" sx={{ color: 'text.secondary', minHeight: { xs: '5.72em', md: '2.86em' }, mt: 1 }}>
          {getHint(editorState)}
        </Typography>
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

const ToolIcon = ({ children, disabled, label, onClick, shortcut }) =>
  <Tooltip title={`${label} (${shortcut})`}>
    {/* a disabled button can't trigger the tooltip itself */}
    <span>
      <IconButton aria-label={label} color="primary" disabled={disabled} onClick={onClick} size="small">
        {children}
      </IconButton>
    </span>
  </Tooltip>;

export default AutotestMapper;
