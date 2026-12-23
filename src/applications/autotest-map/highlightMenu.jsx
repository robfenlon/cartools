import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import HighlightIcon from '@mui/icons-material/BorderColorOutlined';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import {
  usePopupState,
  bindTrigger,
  bindMenu,
} from 'material-ui-popup-state/hooks';

const colours = [
  { name: 'Yellow', value: '#ffe600' },
  { name: 'Pink', value: '#ff4fa3' },
  { name: 'Green', value: '#3ddc4b' },
  { name: 'Blue', value: '#2fb4ff' },
  { name: 'Orange', value: '#ff9a1f' },
];

export default function HighlightMenu({ disabled, editor }) {
  const popupState = usePopupState({ variant: 'popover', popupId: 'highlightMenu' });
  const start = colour => {
    popupState.close();
    editor.startHighlight(colour);
  };

  return (
    <>
      <Button
        disabled={disabled}
        endIcon={<ArrowDropDownIcon />}
        startIcon={<HighlightIcon />}
        sx={{ bgcolor: 'background.paper' }}
        variant="outlined"
        {...bindTrigger(popupState)}
      >
        Highlight
      </Button>
      <Menu {...bindMenu(popupState)}>
        {colours.map(({ name, value }) => (
          <MenuItem key={name} onClick={() => start(value)}>
            <Box sx={{ bgcolor: value, borderRadius: 0.5, height: 18, mr: 1.5, opacity: 0.6, width: 28 }} />
            {name}
          </MenuItem>
        ))}
        <MenuItem onClick={() => start(null)} sx={{ borderTop: 1, borderColor: 'divider' }}>
          Remove Highlight
        </MenuItem>
      </Menu>
    </>
  );
}
