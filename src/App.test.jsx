import { act, render, screen, within } from '@testing-library/react';
import App from './App';
import { applications } from './applications';

// The canvas needs a real browser, so only check that the mapper is mounted.
vi.mock('./applications/autotest-map/fabricCanvas', () => ({
  default: () => <div data-testid="canvas" />,
}));

vi.mock('./applications/autotest-map/renderMap', () => ({
  default: async () => 'data:image/png;base64,',
  pageSize: { width: 800, height: 1100 },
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

  test('renders the title and the home page', () => {
    render(<App />);

    expect(screen.getByRole('link', { name: 'Car Tools' })).toHaveAttribute('href', '#/');
    expect(screen.getByRole('heading', { name: 'Pick a tool' })).toBeInTheDocument();
  });

  test('links to every application from the menu and the home page', () => {
    render(<App />);
    const menu = within(screen.getByRole('navigation'));
    const page = within(screen.getByRole('main'));

    applications.forEach(({ id, name }) => {
      expect(menu.getByRole('link', { name })).toHaveAttribute('href', `#/${id}`);
      expect(page.getByRole('link', { name: new RegExp(name) })).toHaveAttribute('href', `#/${id}`);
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
    ['autotest-library', () => screen.findByRole('heading', { name: 'Autotest Library' })],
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
    expect(screen.getByRole('heading', { name: 'Pick a tool' })).toBeInTheDocument();
  });
});
