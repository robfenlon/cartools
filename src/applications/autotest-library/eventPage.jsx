import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import PageHeader from '../../components/PageHeader';
import MapCard, { CardGrid } from './mapCard';

export default function EventPage({ event }) {
  return (
    <Box sx={{ maxWidth: 1040 }}>
      <Button href="#/autotest-library" startIcon={<ArrowBackIcon />} sx={{ mb: 1, ml: -1 }}>
        All events
      </Button>
      <PageHeader title={event.name} description={event.summary} />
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
