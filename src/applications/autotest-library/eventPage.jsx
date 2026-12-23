import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import PrintIcon from '@mui/icons-material/PrintOutlined';
import Typography from '@mui/material/Typography';

import PageHeader from '../../components/PageHeader';
import HighlightSwitch from './highlightSwitch';
import { printMaps } from '../autotest-map/printMap';
import MapCard, { CardGrid } from './mapCard';
import { loadMapImage, useCanHighlight } from './useMapImage';
import useShowHighlights from './useShowHighlights';

export default function EventPage({ event }) {
  const [showHighlights] = useShowHighlights();
  const canHighlight = useCanHighlight(event.tests);
  const printTests = () => printMaps(
    Promise.all(event.tests.map(async ({ name, path }) => ({
      heading: `${event.name} - ${name}`,
      image: (await loadMapImage(path, 2, showHighlights)).image,
    }))),
    event.name,
  );

  return (
    <Box sx={{ maxWidth: 1040 }}>
      <Button href="#/autotest-library" startIcon={<ArrowBackIcon />} sx={{ mb: 1, ml: -1 }}>
        All events
      </Button>
      <PageHeader title={event.name} description={event.summary}>
        {event.tests.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
            {canHighlight && <HighlightSwitch />}
            <Button onClick={printTests} startIcon={<PrintIcon />} variant="contained">Print all tests</Button>
          </Box>
        )}
      </PageHeader>
      {event.description && <Typography sx={{ maxWidth: 640, mb: 3 }}>{event.description}</Typography>}
      {event.tests.length === 0 && <Typography>No tests have been added yet.</Typography>}
      <CardGrid>
        {event.tests.map(({ id, name, path, route }) => (
          <MapCard key={id} path={path} route={route} title={name} />
        ))}
      </CardGrid>
    </Box>
  );
}
