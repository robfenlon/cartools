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

import { createObject } from './mapObjects';

const gates = [
  { name: 'Regular', shape: { type: 'gate', length: 80 } },
  { name: 'Wide', shape: { type: 'gate', length: 160 } },
  { name: 'L', shape: { type: 'l' } },
  { name: 'Triple Line', shape: { type: 'tripleLine' } },
  { name: 'Cross', shape: { type: 'cross' } },
  { name: 'Garage', shape: { type: 'garage', width: 80, height: 80 } },
  { name: 'Start', shape: { type: 'start', length: 80 } },
  { name: 'Finish', shape: { type: 'finish', length: 80 } },
];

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

  const onAddObject = async (shape, cb) => {
    typeof cb === 'function' && cb();

    if (!editor) {
      return;
    }

    const object = await createObject(shape);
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
        {gates.map(({ name, shape }) => (
          <MenuItem key={name} onClick={() => onAddObject(shape, gatesPopupState.close)}>{name}</MenuItem>
        ))}
      </Menu>
      <Button variant="contained" onClick={() => onAddObject({ type: 'pylon' })}>Add Pylon</Button>
    </Fragment>
  );
}
