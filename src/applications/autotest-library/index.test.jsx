import { act, fireEvent, render, screen } from '@testing-library/react';
import renderMap from '../autotest-map/renderMap';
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
      [
        './events/winter-autotest/test-1.json',
        './events/winter-autotest/test-2.json',
        './events/spring-autotest/test-1.json',
      ],
    ),
    // only the winter event's first test is highlighted
    loadTest: async path => {
      if (path.includes('test-2')) {
        return 'not JSON';
      }
      const highlights = path.includes('winter') ? [{ from: 0, to: 1, colour: '#ffe600' }] : undefined;
      return JSON.stringify({ formatVersion: 1, objects: [{ type: 'route', points: [[0, 0], [9, 9]], highlights }] });
    },
  };
});
// Drawing needs a real browser.
vi.mock('../autotest-map/renderMap', () => ({
  default: vi.fn(async () => 'data:image/png;base64,'),
  pageSize: { width: 800, height: 1100 },
}));

const open = async route => {
  window.location.hash = `#/${route}`;
  await act(async () => render(<AutotestLibrary />));
};

const drawnHighlights = () => renderMap.mock.lastCall[0][0].highlights?.[0].colour;
const getSwitch = () => screen.queryByRole('switch', { name: 'Highlighting' });

afterEach(() => {
  window.location.hash = '';
  window.localStorage.clear();
  renderMap.mockClear();
});

test('leaves highlighting off until it is switched on, and remembers that', async () => {
  await open('autotest-library/winter-autotest/test-1');

  expect(getSwitch()).not.toBeChecked();
  expect(drawnHighlights()).toBeUndefined();

  await act(async () => fireEvent.click(getSwitch()));

  expect(getSwitch()).toBeChecked();
  expect(drawnHighlights()).toBe('#ffe600');
  expect(window.localStorage.getItem('autotest-library.showHighlights')).toBe('true');
});

test('uses the remembered choice', async () => {
  window.localStorage.setItem('autotest-library.showHighlights', 'true');

  await open('autotest-library/winter-autotest/test-1');

  expect(getSwitch()).toBeChecked();
  expect(drawnHighlights()).toBe('#ffe600');
});

test('offers highlighting on an event that has some', async () => {
  await open('autotest-library/winter-autotest');

  expect(getSwitch()).toBeInTheDocument();
});

test.each(['autotest-library/spring-autotest', 'autotest-library/spring-autotest/test-1'])(
  'has no highlighting switch at %s, with nothing to highlight',
  async route => {
    await open(route);

    expect(getSwitch()).not.toBeInTheDocument();
  },
);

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

describe('on a phone', () => {
  beforeEach(() => {
    window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  });

  afterEach(() => {
    delete window.matchMedia;
  });

  test('a test has everything it has on a computer', async () => {
    await open('autotest-library/winter-autotest/test-1');

    expect(screen.getByRole('heading', { name: 'Test 1' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Winter Autotest' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Test 1' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Test 2' }))
      .toHaveAttribute('href', '#/autotest-library/winter-autotest/test-2');
    expect(screen.getByRole('button', { name: 'Print' })).toBeEnabled();
  });

  test('a copy can be edited from the menu', async () => {
    await open('autotest-library/winter-autotest/test-1');

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'More actions' })));

    expect(screen.getByRole('menuitem', { name: 'Edit a copy' })).toHaveAttribute('href', '#/autotest-map');
  });

  test('highlighting can be switched on', async () => {
    await open('autotest-library/winter-autotest/test-1');
    const button = screen.getByRole('button', { name: 'Highlighting' });

    expect(button).toHaveAttribute('aria-pressed', 'false');
    await act(async () => fireEvent.click(button));

    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(drawnHighlights()).toBe('#ffe600');
  });
});

describe('full screen', () => {
  beforeEach(() => {
    Element.prototype.scrollTo = vi.fn();
  });

  afterEach(() => {
    delete Element.prototype.scrollTo;
  });

  test('is linked to from a test', async () => {
    await open('autotest-library/winter-autotest/test-1');

    expect(screen.getByRole('link', { name: 'Full screen' }))
      .toHaveAttribute('href', '#/autotest-library/winter-autotest/test-1/full-screen');
  });

  test('moves between tests, and closes to the one being shown', async () => {
    await open('autotest-library/winter-autotest/test-1/full-screen');
    const click = name => act(async () => {
      fireEvent.click(screen.getByRole('button', { name }));
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });

    expect(screen.getByRole('heading', { name: 'Test 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous test' })).toBeDisabled();

    await click('Next test');
    expect(screen.getByRole('heading', { name: 'Test 2' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next test' })).toBeDisabled();

    await click('Close');
    expect(window.location.hash).toBe('#/autotest-library/winter-autotest/test-2');
  });
});
