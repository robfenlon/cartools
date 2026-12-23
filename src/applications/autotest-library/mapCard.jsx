import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import MapImage from './mapImage';
import useMapImage from './useMapImage';

const Thumbnail = ({ path }) => <MapImage alt="" {...useMapImage(path, 0.5)} />;

export const CardGrid = ({ children }) => (
  <Box
    sx={{
      alignItems: 'start',
      display: 'grid',
      gap: 2,
      gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    }}
  >
    {children}
  </Box>
);

// A link to an event or test, with a picture of the map at `path`.
export default function MapCard({ path, route, summary, title }) {
  return (
    <Card>
      <CardActionArea href={`#/${route}`}>
        {path && <Thumbnail path={path} />}
        <Box sx={{ borderTop: 1, borderColor: 'divider', px: 1.5, py: 1 }}>
          <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
          {summary && <Typography variant="body2" sx={{ color: 'text.secondary' }}>{summary}</Typography>}
        </Box>
      </CardActionArea>
    </Card>
  );
}
