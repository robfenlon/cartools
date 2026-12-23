import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import EditIcon from '@mui/icons-material/EditOutlined';
import Paper from '@mui/material/Paper';
import PrintIcon from '@mui/icons-material/PrintOutlined';

import PageHeader from '../../components/PageHeader';
import { parseMap, stringifyMap } from '../autotest-map/mapFile';
import printMap from '../autotest-map/printMap';
import { sendCopy } from '../autotest-map/session';
import HighlightSwitch from './highlightSwitch';
import MapImage from './mapImage';
import useMapImage from './useMapImage';

export default function TestViewer({ event, test }) {
  const { canHighlight, failed, image, text } = useMapImage(test.path, 2);
  const title = `${event.name} - ${test.name}`;
  const index = event.tests.indexOf(test);
  const previous = event.tests[index - 1];
  const next = event.tests[index + 1];

  // the event's details may have changed since the test was saved
  const editCopy = () => sendCopy(stringifyMap({ ...parseMap(text), eventName: event.name }));

  return (
    <Box sx={{ maxWidth: 800 }}>
      <Button href={`#/${event.route}`} startIcon={<ArrowBackIcon />} sx={{ mb: 1, ml: -1 }}>
        {event.name}
      </Button>
      <PageHeader title={test.name} description={event.summary}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
          {canHighlight && <HighlightSwitch />}
          <Button
            disabled={!text}
            href="#/autotest-map"
            onClick={editCopy}
            startIcon={<EditIcon />}
          >
            Edit a copy
          </Button>
          <Button disabled={!image} onClick={() => printMap(image, title)} startIcon={<PrintIcon />} variant="contained">
            Print
          </Button>
        </Box>
      </PageHeader>
      <Paper sx={{ overflow: 'hidden' }}>
        <MapImage alt={`Diagram of ${title}`} failed={failed} image={image} />
      </Paper>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
        {previous
          ? <Button href={`#/${previous.route}`} startIcon={<ChevronLeftIcon />}>{previous.name}</Button>
          : <span />}
        {next && <Button endIcon={<ChevronRightIcon />} href={`#/${next.route}`}>{next.name}</Button>}
      </Box>
    </Box>
  );
}
