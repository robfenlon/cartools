import { useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import PageHeader from '../../components/PageHeader';
import useHashRoute from '../../useHashRoute';
import { events } from './catalogue';
import EventPage from './eventPage';
import FullScreen from './fullScreen';
import MapCard, { CardGrid } from './mapCard';
import TestViewer from './testViewer';

// The address is autotest-library/<event id>/<test id>/full-screen
export default function AutotestLibrary() {
  const route = useHashRoute();
  const [, eventId, testId, view] = route.split('/');
  const event = events.find(({ id }) => id === eventId);
  const test = event?.tests.find(({ id }) => id === testId);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);

  if (test && view === 'full-screen') {
    return <FullScreen event={event} test={test} />;
  }
  if (test) {
    return <TestViewer event={event} key={route} test={test} />;
  }
  if (event) {
    return <EventPage event={event} />;
  }

  return (
    <Box sx={{ maxWidth: 1040 }}>
      <PageHeader title="Autotest Library" description="Test diagrams for upcoming and previous events." />
      {events.length === 0 && <Typography>No events have been added yet.</Typography>}
      <CardGrid>
        {events.map(({ id, name, route, summary, tests }) => (
          <MapCard key={id} path={tests[0]?.path} route={route} summary={summary} title={name} />
        ))}
      </CardGrid>
    </Box>
  );
}
