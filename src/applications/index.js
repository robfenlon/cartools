import { lazy } from 'react';
import MapIcon from '@mui/icons-material/Map';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import MinorCrashIcon from '@mui/icons-material/MinorCrash';
import MotionPhotosOffIcon from '@mui/icons-material/MotionPhotosOff';
import TimerIcon from '@mui/icons-material/Timer';

// To add a tool, create its folder and add an entry here.
// The id is used in the URL (/#/id), so changing it breaks existing links.
export const applications = [
  {
    id: 'time-jogger',
    name: 'Time Card Jogging',
    description: 'Work out when any car is due from the first car\'s time.',
    Icon: TimerIcon,
    Component: lazy(() => import('./time-jogger')),
  },
  {
    id: 'headlight-aiming',
    name: 'Headlight Aiming',
    description: 'Find where your beams should land on the wall.',
    Icon: MinorCrashIcon,
    Component: lazy(() => import('./headlight-aiming')),
  },
  {
    id: 'tyre-size-calculator',
    name: 'Tyre Size Calculator',
    description: 'Compare the real dimensions of different tyre sizes.',
    Icon: MotionPhotosOffIcon,
    Component: lazy(() => import('./tyre-size-calculator')),
  },
  {
    id: 'autotest-map',
    name: 'Autotest Mapper',
    description: 'Draw a course with gates, pylons and driving lines.',
    Icon: MapIcon,
    Component: lazy(() => import('./autotest-map')),
  },
  {
    id: 'autotest-library',
    name: 'Autotest Library',
    description: 'Browse test diagrams from previous events.',
    Icon: MenuBookIcon,
    Component: lazy(() => import('./autotest-library')),
  },
];
