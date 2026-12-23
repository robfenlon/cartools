import React, { Fragment } from 'react';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import {
  usePopupState,
  bindTrigger,
  bindMenu,
} from 'material-ui-popup-state/hooks';

import CreatePylon from './shapes/pylon.js';
import CreateGate from './shapes/gate.js';
import { createFinish, createStart } from './shapes/timegates.js';
import CreateGarage from './shapes/garage.js';
import CreateL from './shapes/l.js';
import CreateTripleLine from './shapes/triple_line.js';
import CreateCross from './shapes/cross.js';

export default function ObjectsMenu({ editor }) {
  // The object follows the mouse until the next click.
  const placeObject = object => {
    const { canvas } = editor;
    const moveTo = ({ scenePoint }) => {
      object.set({ left: scenePoint.x, top: scenePoint.y });
      object.setCoords();
      canvas.renderAll();
    };
    const removeListeners = () => {
      offMove();
      offUp();
    };

    const offMove = canvas.on('mouse:move', moveTo);
    const offUp = canvas.on('mouse:up', mouseEvent => {
      moveTo(mouseEvent);
      removeListeners();
      editor.completeTool();
    });

    editor.startTool({
      kind: 'place',
      stop() {
        removeListeners();
        canvas.discardActiveObject();
        canvas.remove(object);
      },
    });
    canvas.add(object);
    canvas.setActiveObject(object);
    canvas.renderAll();
  };

  const onAddObject = async (fn, cb) => {
    typeof cb === 'function' && cb();

    if (!editor) {
      return;
    }

    const object = await fn();
    if (!editor.canvas.disposed) {
      placeObject(object);
    }
  };

  const gatesPopupState = usePopupState({ variant: 'popover', popupId: 'gatesMenu' });

  return (
    <Fragment>
      <Button variant="contained" endIcon={<ArrowDropDownIcon />} {...bindTrigger(gatesPopupState)}>
        Add Gate
      </Button>
      <Menu {...bindMenu(gatesPopupState)}>
        <MenuItem onClick={() => onAddObject(() => CreateGate(80), gatesPopupState.close)}>Regular</MenuItem>
        <MenuItem onClick={() => onAddObject(() => CreateGate(160), gatesPopupState.close)}>Wide</MenuItem>
        <MenuItem onClick={() => onAddObject(CreateL, gatesPopupState.close)}>L</MenuItem>
        <MenuItem onClick={() => onAddObject(CreateTripleLine, gatesPopupState.close)}>Triple Line</MenuItem>
        <MenuItem onClick={() => onAddObject(CreateCross, gatesPopupState.close)}>Cross</MenuItem>
        <MenuItem onClick={() => onAddObject(CreateGarage, gatesPopupState.close)}>Garage</MenuItem>
        <MenuItem onClick={() => onAddObject(createStart, gatesPopupState.close)}>Start</MenuItem>
        <MenuItem onClick={() => onAddObject(createFinish, gatesPopupState.close)}>Finish</MenuItem>
      </Menu>
      <Button variant="contained" onClick={() => onAddObject(CreatePylon)}>Add Pylon</Button>
    </Fragment>
  );
}
