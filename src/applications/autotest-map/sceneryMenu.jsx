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

export default function SceneryMenu({ editor }) {
  const onAddShape = async (shape, cb) => {
    typeof cb === 'function' && cb();

    const canvas = editor?.canvas;
    if (!canvas) {
      return;
    }

    // sized as it's drawn
    const size = shape === 'rectangle' ? { width: 0, height: 0 } : { radius: 0 };
    const newObject = await createObject({ type: shape, ...size });
    if (canvas.disposed) {
      return;
    }

    let sceneryObject;
    let isDown = false;
    let origX;
    let origY;

    const offDown = canvas.on('mouse:down', o => {
      isDown = true;
      const pointer = o.scenePoint;
      origX = pointer.x;
      origY = pointer.y;

      sceneryObject = newObject;
      sceneryObject.set({ left: origX, top: origY });
      canvas.add(sceneryObject);
    });

    const offMove = canvas.on('mouse:move', o => {
      if (!isDown) {
        return;
      }

      const pointer = o.scenePoint;

      if (shape === 'rectangle') {
        if (origX > pointer.x) {
          sceneryObject.set({ left: Math.abs(pointer.x) });
        }
        if (origY > pointer.y) {
          sceneryObject.set({ top: Math.abs(pointer.y) });
        }
        sceneryObject.set({ width: Math.abs(origX - pointer.x) });
        sceneryObject.set({ height: Math.abs(origY - pointer.y) });
      } else {
        sceneryObject.set({ left: origX });
        sceneryObject.set({ top: origY });
        sceneryObject.set({ radius: Math.hypot(pointer.x - origX, pointer.y - origY) });
      }

      canvas.renderAll();
    });

    const stop = () => {
      offDown();
      offMove();
      offUp();
      canvas.set({ selection: true, skipTargetFind: false });
    };

    const offUp = canvas.on('mouse:up', () => {
      stop();
      if (sceneryObject) {
        sceneryObject.setCoords();
      }
      editor.completeTool();
    });

    editor.startTool({
      kind: 'scenery',
      stop() {
        stop();
        if (sceneryObject) {
          canvas.remove(sceneryObject);
        }
      },
    });
    canvas.discardActiveObject();
    // so that dragging draws, rather than moving or selecting what's already there
    canvas.set({ selection: false, skipTargetFind: true });
    canvas.requestRenderAll();
  };

  const sceneryPopupState = usePopupState({ variant: 'popover', popupId: 'sceneryMenu' });

  return (
    <Fragment>
      <Button variant="contained" endIcon={<ArrowDropDownIcon />} {...bindTrigger(sceneryPopupState)}>
        Add Scenery
      </Button>
      <Menu {...bindMenu(sceneryPopupState)}>
        <MenuItem onClick={() => onAddShape('rectangle', sceneryPopupState.close)}>Rectangle</MenuItem>
        <MenuItem onClick={() => onAddShape('circle', sceneryPopupState.close)}>Circle</MenuItem>
      </Menu>
    </Fragment>
  );
}
