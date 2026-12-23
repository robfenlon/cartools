import { act, render, screen } from '@testing-library/react';
import AutotestLibrary from './index';

vi.mock('./catalogue', async importOriginal => {
  const { getEvents } = await importOriginal();
  return {
    events: getEvents(
      {
        './events/winter-autotest/event.json': {
          name: 'Winter Autotest',
          date: '2026-12-27',
          location: 'The Airfield',
          description: 'Bring a coat.',
        },
      },
      ['./events/winter-autotest/test-1.json', './events/winter-autotest/test-2.json'],
    ),
    loadTest: async path => (path.includes('test-2') ? 'not JSON' : '{"objects":[]}'),
  };
});
// Drawing needs a real browser.
vi.mock('../autotest-map/renderMap', () => ({
  default: async () => 'data:image/png;base64,',
  pageSize: { width: 800, height: 1100 },
}));

const open = async route => {
  window.location.hash = `#/${route}`;
  await act(async () => render(<AutotestLibrary />));
};

afterEach(() => {
  window.location.hash = '';
});

test('lists events', async () => {
  await open('autotest-library');

  expect(screen.getByRole('link', { name: /Winter Autotest.*27 December 2026, The Airfield/ }))
    .toHaveAttribute('href', '#/autotest-library/winter-autotest');
});

test('shows an event, with a link to each test', async () => {
  await open('autotest-library/winter-autotest');

  expect(screen.getByRole('heading', { name: 'Winter Autotest' })).toBeInTheDocument();
  expect(screen.getByText('27 December 2026, The Airfield')).toBeInTheDocument();
  expect(screen.getByText('Bring a coat.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Test 1' }))
    .toHaveAttribute('href', '#/autotest-library/winter-autotest/test-1');
});

test('shows a test as a picture', async () => {
  await open('autotest-library/winter-autotest/test-1');

  expect(await screen.findByRole('img', { name: 'Diagram of Winter Autotest - Test 1' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Test 2' })).toBeInTheDocument();
});

test('says so if a file is broken', async () => {
  await open('autotest-library/winter-autotest/test-2');

  expect(await screen.findByText(/couldn't be opened/)).toBeInTheDocument();
});

test('shows the event for an unknown test', async () => {
  await open('autotest-library/winter-autotest/nope');

  expect(screen.getByRole('heading', { name: 'Winter Autotest' })).toBeInTheDocument();
});

test('shows the list for an unknown event', async () => {
  await open('autotest-library/nope/test-1');

  expect(screen.getByRole('heading', { name: 'Autotest Library' })).toBeInTheDocument();
});
