import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import EditIcon from '@mui/icons-material/EditOutlined';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import PrintIcon from '@mui/icons-material/PrintOutlined';
import useMediaQuery from '@mui/material/useMediaQuery';

import PageHeader from '../../components/PageHeader';
import { parseMap, stringifyMap } from '../autotest-map/mapFile';
import printMap from '../autotest-map/printMap';
import { sendCopy } from '../autotest-map/session';
import HighlightSwitch from './highlightSwitch';
import MapImage from './mapImage';
import TestMenu from './testMenu';
import TestTabs from './testTabs';
import useMapImage from './useMapImage';

// The selected tab shows the name, but screen readers still need a heading.
const visuallyHidden = {
  clipPath: 'inset(50%)',
  height: '1px',
  m: 0,
  overflow: 'hidden',
  position: 'absolute',
  whiteSpace: 'nowrap',
  width: '1px',
};

export default function TestViewer({ event, test }) {
  // the same width as the menu is hidden at
  const isPhone = useMediaQuery('(max-width: 599.95px)');
  const { canHighlight, failed, image, text } = useMapImage(test.path, 2);
  const title = `${event.name} - ${test.name}`;

  // the event's details may have changed since the test was saved
  const editCopy = () => sendCopy(stringifyMap({ ...parseMap(text), eventName: event.name }));
  const print = () => printMap(image, title);

  const backLink = (
    <Button
      href={`#/${event.route}`}
      startIcon={<ArrowBackIcon />}
      sx={{ minWidth: 0, ml: -1, textAlign: 'left' }}
    >
      {event.name}
    </Button>
  );
  const diagram = <MapImage alt={`Diagram of ${title}`} failed={failed} image={image} />;

  // The diagram gets the full width, and as much of the height as possible.
  if (isPhone) {
    return (
      <Box sx={{ mt: -2 }}>
        <Box component="h1" sx={visuallyHidden}>{test.name}</Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
          {backLink}
          <Box sx={{ display: 'flex', flexShrink: 0, gap: 0.5, mr: -1 }}>
            {canHighlight && <HighlightSwitch compact />}
            <IconButton aria-label="Print" color="primary" disabled={!image} onClick={print}>
              <PrintIcon />
            </IconButton>
            <TestMenu canEdit={Boolean(text)} onEditCopy={editCopy} />
          </Box>
        </Box>
        <TestTabs selected={test} tests={event.tests} />
        <Box sx={{ borderColor: 'divider', borderStyle: 'solid', borderWidth: '1px 0', mx: -3 }}>
          {diagram}
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 800 }}>
      <Box sx={{ mb: 1 }}>{backLink}</Box>
      <PageHeader title={test.name} description={event.summary}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
          {canHighlight && <HighlightSwitch />}
          <Button disabled={!text} href="#/autotest-map" onClick={editCopy} startIcon={<EditIcon />}>
            Edit a copy
          </Button>
          <Button disabled={!image} onClick={print} startIcon={<PrintIcon />} variant="contained">
            Print
          </Button>
        </Box>
      </PageHeader>
      <TestTabs selected={test} tests={event.tests} />
      <Paper sx={{ overflow: 'hidden' }}>{diagram}</Paper>
    </Box>
  );
}
