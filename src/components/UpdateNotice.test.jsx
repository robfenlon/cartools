import { act, render, screen } from '@testing-library/react';
import UpdateNotice from './UpdateNotice';

let serviceWorker;

const start = controller => {
  serviceWorker = Object.assign(new EventTarget(), { controller });
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: serviceWorker });
  render(<UpdateNotice />);
};
const changeVersion = () => act(() => {
  serviceWorker.dispatchEvent(new Event('controllerchange'));
});
const getButton = () => screen.queryByRole('button', { name: 'Refresh' });

afterEach(() => {
  delete navigator.serviceWorker;
});

test('offers a refresh when there is a new version', () => {
  start({});
  expect(getButton()).not.toBeInTheDocument();

  changeVersion();
  expect(getButton()).toBeInTheDocument();
});

test('says nothing the first time the site is saved', () => {
  start(null);

  changeVersion();
  expect(getButton()).not.toBeInTheDocument();

  changeVersion();
  expect(getButton()).toBeInTheDocument();
});
