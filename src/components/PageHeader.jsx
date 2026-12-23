import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

// Title for a page, with optional controls (children) on the right.
export default function PageHeader({ title, description, children }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: 2,
        mb: 3,
      }}
    >
      <div>
        <Typography variant="h4" component="h1">{title}</Typography>
        <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>{description}</Typography>
      </div>
      {children}
    </Box>
  );
}
