import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

import { FullScreenButton } from './fullScreen';

// Links to each of an event's tests. They're separate pages, so to a screen
// reader or keyboard they're links rather than tabs.
export default function TestTabs({ selected, tests }) {
  return (
    <Box sx={{ alignItems: 'center', display: 'flex', mb: { xs: 0, sm: 2 }, mr: -1 }}>
      <Tabs
        aria-label="Tests"
        role="navigation"
        slotProps={{ list: { role: undefined } }}
        sx={{ flexGrow: 1, minWidth: 0 }}
        value={selected.id}
        variant="scrollable"
      >
        {tests.map(({ id, name, route }) => (
          <Tab
            aria-current={id === selected.id ? 'page' : undefined}
            aria-selected={undefined}
            component="a"
            href={`#/${route}`}
            key={id}
            label={name}
            role={undefined}
            tabIndex={0}
            value={id}
          />
        ))}
      </Tabs>
      <FullScreenButton test={selected} />
    </Box>
  );
}
