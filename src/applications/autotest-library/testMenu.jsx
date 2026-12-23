import { useState } from 'react';

import EditIcon from '@mui/icons-material/EditOutlined';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import MoreIcon from '@mui/icons-material/MoreVert';

// The actions that need their names written out, for phones.
export default function TestMenu({ canEdit, onEditCopy }) {
  const [anchor, setAnchor] = useState(null);

  return (
    <>
      <IconButton
        aria-expanded={Boolean(anchor)}
        aria-haspopup="menu"
        aria-label="More actions"
        color="primary"
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        <MoreIcon />
      </IconButton>
      <Menu
        anchorEl={anchor}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        onClose={() => setAnchor(null)}
        open={Boolean(anchor)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
      >
        <MenuItem component="a" disabled={!canEdit} href="#/autotest-map" onClick={onEditCopy}>
          <ListItemIcon>
            <EditIcon />
          </ListItemIcon>
          <ListItemText>Edit a copy</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}
