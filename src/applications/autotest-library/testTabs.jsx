import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

// Links to each of an event's tests. They're separate pages, so to a screen
// reader or keyboard they're links rather than tabs.
export default function TestTabs({ selected, tests }) {
  return (
    <Tabs
      aria-label="Tests"
      role="navigation"
      slotProps={{ list: { role: undefined } }}
      sx={{ mb: { xs: 0, sm: 2 } }}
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
  );
}
