import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Typography from '@mui/material/Typography';

import PageHeader from '../../components/PageHeader';
import useHashRoute from '../../useHashRoute';
import { events } from './catalogue';
import MapImage from './mapImage';
import TestViewer from './testViewer';
import useMapImage from './useMapImage';

function AutotestLibrary() {
  const route = useHashRoute();
  const event = events.find(({ tests }) => tests.some(test => test.route === route));

  if (event) {
    const test = event.tests.find(test => test.route === route);
    return <TestViewer event={event} key={route} test={test} />;
  }

  return (
    <Box sx={{ maxWidth: 1040 }}>
      <PageHeader title="Autotest Library" description="Test diagrams from previous events." />
      {events.length === 0 && <Typography>No events have been added yet.</Typography>}
      {events.map(({ date, id, name, tests }) => (
        <Box component="section" key={id} sx={{ mb: 5 }}>
          <Typography variant="h5" component="h2">{name}</Typography>
          <Typography sx={{ color: 'text.secondary' }}>{date}</Typography>
          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
              mt: 1.5,
            }}
          >
            {tests.map(test => <TestCard key={test.id} test={test} />)}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

const TestCard = ({ test }) => {
  const { failed, image } = useMapImage(test.path, 0.5);

  return (
    <Card>
      <CardActionArea href={`#/${test.route}`}>
        <MapImage alt="" failed={failed} image={image} />
        <Typography sx={{ borderTop: 1, borderColor: 'divider', fontWeight: 600, px: 1.5, py: 1 }}>
          {test.name}
        </Typography>
      </CardActionArea>
    </Card>
  );
};

export default AutotestLibrary;
