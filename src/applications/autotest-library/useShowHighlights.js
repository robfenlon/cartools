import { useSyncExternalStore } from 'react';

const key = 'autotest-library.showHighlights';
const listeners = new Set();
// used if the browser won't let us store anything
let unsaved = false;

const getValue = () => {
  try {
    return window.localStorage.getItem(key) === 'true';
  } catch {
    return unsaved;
  }
};

const setValue = value => {
  unsaved = value;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // it'll last until the page is closed
  }
  listeners.forEach(listener => listener());
};

const subscribe = listener => {
  listeners.add(listener);
  // changes made in other tabs
  window.addEventListener('storage', listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
};

// Whether the library shows highlighting, which is remembered by the browser.
export default function useShowHighlights() {
  return [useSyncExternalStore(subscribe, getValue), setValue];
}
