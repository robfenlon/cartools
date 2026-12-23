import FormControlLabel from '@mui/material/FormControlLabel';
import HighlightIcon from '@mui/icons-material/BorderColorOutlined';
import IconButton from '@mui/material/IconButton';
import Switch from '@mui/material/Switch';

import { signGreen, signYellow } from '../../theme';
import useShowHighlights from './useShowHighlights';

// `compact` is for phones, where it's a button that stays pressed.
export default function HighlightSwitch({ compact }) {
  const [showHighlights, setShowHighlights] = useShowHighlights();

  if (compact) {
    const pressed = { bgcolor: signYellow, color: signGreen };

    return (
      <IconButton
        aria-label="Highlighting"
        aria-pressed={showHighlights}
        color="primary"
        onClick={() => setShowHighlights(!showHighlights)}
        sx={showHighlights ? { ...pressed, '&:hover': pressed } : undefined}
      >
        <HighlightIcon />
      </IconButton>
    );
  }

  return (
    <FormControlLabel
      control={<Switch checked={showHighlights} onChange={(event, checked) => setShowHighlights(checked)} />}
      label="Highlighting"
      sx={{ mr: 1 }}
    />
  );
}
