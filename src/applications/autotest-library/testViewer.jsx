import { useEffect } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import EditIcon from '@mui/icons-material/EditOutlined';
import Paper from '@mui/material/Paper';
import PrintIcon from '@mui/icons-material/PrintOutlined';

import PageHeader from '../../components/PageHeader';
import printMap from '../autotest-map/printMap';
import { sendCopy } from '../autotest-map/session';
import MapImage from './mapImage';
import useMapImage from './useMapImage';

export default function TestViewer({ event, test }) {
  const { failed, image, text } = useMapImage(test.path, 2);
  const title = `${event.name} - ${test.name}`;
  const index = event.tests.indexOf(test);
  const previous = event.tests[index - 1];
  const next = event.tests[index + 1];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <Box sx={{ maxWidth: 800 }}>
      <Button href="#/autotest-library" startIcon={<ArrowBackIcon />} sx={{ mb: 1, ml: -1 }}>
        All events
      </Button>
      <PageHeader title={test.name} description={[event.name, event.date].filter(Boolean).join(', ')}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Button
            disabled={!text}
            href="#/autotest-map"
            onClick={() => sendCopy(text)}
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
