import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Typography from '@mui/material/Typography';

import { applications } from './applications';
import PageHeader from './components/PageHeader';

export default function Home() {
  return (
    <Box sx={{ maxWidth: 880 }}>
      <PageHeader title="Pick a tool" description="Handy sums and maps for the garage and the start line." />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))',
          gap: 2,
        }}
      >
        {applications.map(({ id, name, description, Icon }) => (
          <Card key={id}>
            <CardActionArea
              href={`#/${id}`}
              sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, p: 2.5, height: '100%' }}
            >
              <Icon color="primary" sx={{ fontSize: 36 }} />
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h6" component="h2">{name}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                  {description}
                </Typography>
              </Box>
            </CardActionArea>
          </Card>
        ))}
      </Box>
    </Box>
  );
}
