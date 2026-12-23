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
import CreateTimeGates from './shapes/timegates.js';
import CreateGarage from './shapes/garage.js';
import CreateL from './shapes/l.js';
import CreateTripleLine from './shapes/triple_line.js';
import CreateCross from './shapes/cross.js';

export default function ObjectsMenu({ changeLineMode, editor }) {
  const objectPlaceEvent = (canvas, object) => {
    changeLineMode(false);

    const offMove = canvas.on('mouse:move', mouseEvent => {
      object.set({
        left: mouseEvent.scenePoint.x,
        top: mouseEvent.scenePoint.y,
      });
      canvas.renderAll();
    });

    const offUp = canvas.on('mouse:up', mouseEvent => {
      object.set({
        left: mouseEvent.scenePoint.x,
        top: mouseEvent.scenePoint.y,
      });
      object.setCoords();
      canvas.renderAll();

      offMove();
      offUp();
    });
  };

  const onAddObject = async (fn, cb) => {
    typeof cb === 'function' && cb();

    const canvas = editor?.canvas;
    if (!canvas) {
      return;
    }

    const ob = await fn();
    if (canvas.disposed) {
      return;
    }

    canvas.setActiveObject(ob);
    canvas.add(ob);
    canvas.renderAll();

    objectPlaceEvent(canvas, ob);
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
        <MenuItem onClick={() => onAddObject(CreateTimeGates, gatesPopupState.close)}>Start/Finish</MenuItem>
      </Menu>
      <Button variant="contained" onClick={() => onAddObject(CreatePylon)}>Add Pylon</Button>
    </Fragment>
  );
}
