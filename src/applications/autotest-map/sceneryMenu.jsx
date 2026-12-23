import React, { Fragment } from 'react';
import { fabric } from 'fabric';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import {
  usePopupState,
  bindTrigger,
  bindMenu,
} from 'material-ui-popup-state/hooks';

// inlined, so saved maps don't link back to the server that made them
import fillImage from './fill.png?inline';

export default function SceneryMenu({ changeLineMode, editor }) {
  const onAddShape = (shape, cb) => {
    fabric.util.loadImage(fillImage, function (img) {
      const fillPattern = new fabric.Pattern({
        source: img,
        repeat: 'repeat'
      });

      var sceneryObject, isDown, origX, origY;
      typeof cb === 'function' && cb();
      changeLineMode(false);

      editor?.canvas.on('mouse:down', function (o) {
        editor.canvas.selection = false;
        isDown = true;
        var pointer = editor?.canvas.getPointer(o.e);
        origX = pointer.x;
        origY = pointer.y;
        
        sceneryObject = shape === 'rect'
          ? new fabric.Rect({
            left: origX,
            top: origY,
            originX: 'left',
            originY: 'top',
            width: pointer.x - origX,
            height: pointer.y - origY,
            angle: 0,
            fill: fillPattern,
            stroke: '1px solid black',
            transparentCorners: false
          })
          : new fabric.Circle({
            left: origX,
            top: origY,
            originX: 'center',
            originY: 'center',
            radius: Math.hypot(pointer.x - origX, pointer.y - origY),
            stroke: '1px solid black',
            fill: fillPattern
          });
        editor?.canvas.add(sceneryObject);
      });

      editor?.canvas.on('mouse:move', function (o) {
        if (!isDown) {
          return;
        }

        const pointer = editor?.canvas.getPointer(o.e);

        if (shape === 'rect') {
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

        editor?.canvas.renderAll();
      });

      editor?.canvas.on('mouse:up', function (o) {
        editor?.canvas.off('mouse:down').off('mouse:move').off('mouse:up')
        isDown = false;
        sceneryObject.setCoords();
        sceneryObject.setControlsVisibility({
          mt: false,
          mb: false,
          ml: false,
          mr: false,
          bl: false,
          br: false,
          tl: false,
          tr: false,
          mtr: shape === 'rect',
        });
        editor.canvas.selection = true;
      });
    });
  }

  const sceneryPopupState = usePopupState({ variant: 'popover', popupId: 'sceneryMenu' })

  return (
    <Fragment>
      <Button variant="contained" {...bindTrigger(sceneryPopupState)}>
        Add Scenery {sceneryPopupState.isOpen ? '⮝' : '⮟'}
      </Button>
      <Menu {...bindMenu(sceneryPopupState)}>
        <MenuItem onClick={() => onAddShape('rect', sceneryPopupState.close)}>Rectangle</MenuItem>
        <MenuItem onClick={() => onAddShape('circle', sceneryPopupState.close)}>Circle</MenuItem>
      </Menu>
    </Fragment>
  );

}