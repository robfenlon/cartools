import React, { Fragment } from 'react';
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
  const objectPlaceEvent = object => {
    changeLineMode(false);

    const mouseMoveEvent = mouseEvent => {
      object.set({
        left: mouseEvent.pointer.x,
        top: mouseEvent.pointer.y
      });
      editor?.canvas.renderAll();
    };

    const mouseUpEvent = mouseEvent => {
      object.set({
        left: mouseEvent.pointer.x,
        top: mouseEvent.pointer.y
      })
        .setCoords();

      editor?.canvas.renderAll();

      editor?.canvas.off("mouse:move", mouseMoveEvent);
      editor?.canvas.off("mouse:up", mouseUpEvent);
    };

    editor?.canvas.on("mouse:move", mouseMoveEvent);
    editor?.canvas.on("mouse:up", mouseUpEvent);
  }

  const onAddObject = (fn, cb) => {
    fn(ob => {
      editor?.canvas.setActiveObject(ob);
      editor?.canvas.add(ob).renderAll();

      objectPlaceEvent(ob);
    });

    typeof cb === 'function' && cb();
  };

  const gatesPopupState = usePopupState({ variant: 'popover', popupId: 'gatesMenu' })

  return (
    <Fragment>
      <Button variant="contained" {...bindTrigger(gatesPopupState)}>
        Add Gate {gatesPopupState.isOpen ? '⮝' : '⮟'}
      </Button>
      <Menu {...bindMenu(gatesPopupState)}>
        <MenuItem onClick={() => onAddObject(CreateGate.bind(this, 80), gatesPopupState.close)}>Regular</MenuItem>
        <MenuItem onClick={() => onAddObject(CreateGate.bind(this, 160), gatesPopupState.close)}>Wide</MenuItem>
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