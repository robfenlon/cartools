import { useSyncExternalStore } from 'react';

const subscribe = onChange => {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
};

const getRoute = () => window.location.hash.replace(/^#\/?/, '');

// Returns the current route, e.g. 'time-jogger' for /#/time-jogger
export default function useHashRoute() {
  return useSyncExternalStore(subscribe, getRoute);
}
