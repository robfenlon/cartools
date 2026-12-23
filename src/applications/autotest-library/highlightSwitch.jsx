import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';

import useShowHighlights from './useShowHighlights';

export default function HighlightSwitch() {
  const [showHighlights, setShowHighlights] = useShowHighlights();

  return (
    <FormControlLabel
      control={<Switch checked={showHighlights} onChange={(event, checked) => setShowHighlights(checked)} />}
      label="Highlighting"
      sx={{ mr: 1 }}
    />
  );
}
