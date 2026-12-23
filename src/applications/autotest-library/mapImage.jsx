import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

import { pageSize } from '../autotest-map/renderMap';

// Takes up the same space while loading, so the page doesn't jump.
export default function MapImage({ alt, failed, image }) {
  return (
    <Box sx={{ aspectRatio: `${pageSize.width} / ${pageSize.height}`, bgcolor: '#fff', width: '100%' }}>
      {image && <Box component="img" alt={alt} src={image} sx={{ display: 'block', width: '100%' }} />}
      {failed && <Typography sx={{ p: 2 }}>This diagram couldn't be opened.</Typography>}
      {!image && !failed && <Skeleton height="100%" variant="rectangular" />}
    </Box>
  );
}
