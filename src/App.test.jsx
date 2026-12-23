import { act, render, screen } from '@testing-library/react';
import App from './App';
import { applications } from './applications';

// The canvas needs a real browser, so only check that the mapper is mounted.
vi.mock('fabricjs-react', () => ({
  FabricJSCanvas: () => <div data-testid="canvas" />,
  useFabricJSEditor: () => ({ editor: undefined, onReady: () => { } }),
}));

// Compile every tool up front, so lazy loading can't outlast a findBy timeout.
import.meta.glob('./applications/*/index.jsx', { eager: true });

const goTo = hash => act(() => {
  window.location.hash = hash;
  window.dispatchEvent(new HashChangeEvent('hashchange'));
});

describe('App', () => {
  beforeEach(() => {
    window.location.hash = '';
  });

  test('renders the title and prompts for a tool', () => {
    render(<App />);

    expect(screen.getByText(/🚗 Car Tools 🚗/i)).toBeInTheDocument();
    expect(screen.getByText(/Select a tool from the menu/)).toBeInTheDocument();
  });

  test('links to every application', () => {
    render(<App />);

    applications.forEach(({ id, name }) => {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', `#/${id}`);
    });
  });

  test('application ids are unique', () => {
    expect(new Set(applications.map(({ id }) => id)).size).toBe(applications.length);
  });

  test.each([
    ['time-jogger', () => screen.findByLabelText('Car Number')],
    ['headlight-aiming', () => screen.findByLabelText('Distance (mm)')],
    ['tyre-size-calculator', () => screen.findByText('Circumference')],
    ['autotest-map', () => screen.findByTestId('canvas')],
  ])('opens %s from the URL', async (id, findContent) => {
    window.location.hash = `#/${id}`;
    render(<App />);

    expect(await findContent()).toBeInTheDocument();
  });

  test('follows URL changes and handles unknown tools', async () => {
    render(<App />);

    goTo('#/time-jogger');
    expect(await screen.findByLabelText('Car Number')).toBeInTheDocument();

    goTo('#/nope');
    expect(screen.getByText(/Select a tool from the menu/)).toBeInTheDocument();
  });
});
