import React, { Fragment } from 'react';
import { Circle, Pattern, Rect, util } from 'fabric';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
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

export default function SceneryMenu({ editor }) {
  const onAddShape = async (shape, cb) => {
    typeof cb === 'function' && cb();

    const canvas = editor?.canvas;
    if (!canvas) {
      return;
    }

    const img = await util.loadImage(fillImage);
    if (canvas.disposed) {
      return;
    }

    const fillPattern = new Pattern({
      source: img,
      repeat: 'repeat',
    });

    let sceneryObject;
    let isDown = false;
    let origX;
    let origY;

    const offDown = canvas.on('mouse:down', o => {
      isDown = true;
      const pointer = o.scenePoint;
      origX = pointer.x;
      origY = pointer.y;

      sceneryObject = shape === 'rect'
        ? new Rect({
          left: origX,
          top: origY,
          originX: 'left',
          originY: 'top',
          width: 0,
          height: 0,
          angle: 0,
          fill: fillPattern,
          stroke: 'black',
          strokeWidth: 1,
          transparentCorners: false,
        })
        : new Circle({
          left: origX,
          top: origY,
          originX: 'center',
          originY: 'center',
          radius: 0,
          stroke: 'black',
          strokeWidth: 1,
          fill: fillPattern,
          hasControls: false,
        });
      canvas.add(sceneryObject);
    });

    const offMove = canvas.on('mouse:move', o => {
      if (!isDown) {
        return;
      }

      const pointer = o.scenePoint;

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
        sceneryObject.setControlsVisibility({
          mt: false,
          mb: false,
          ml: false,
          mr: false,
          bl: false,
          br: false,
          tl: false,
          tr: false,
          mtr: true,
        });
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
        <MenuItem onClick={() => onAddShape('rect', sceneryPopupState.close)}>Rectangle</MenuItem>
        <MenuItem onClick={() => onAddShape('circle', sceneryPopupState.close)}>Circle</MenuItem>
      </Menu>
    </Fragment>
  );
}
