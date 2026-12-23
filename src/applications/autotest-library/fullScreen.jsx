import { useCallback, useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import CloseIcon from '@mui/icons-material/Close';
import Dialog from '@mui/material/Dialog';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import IconButton from '@mui/material/IconButton';
import NextIcon from '@mui/icons-material/ChevronRight';
import PreviousIcon from '@mui/icons-material/ChevronLeft';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

import { pageSize } from '../autotest-map/renderMap';
import HighlightSwitch from './highlightSwitch';
import MapImage from './mapImage';
import useMapImage, { useCanHighlight } from './useMapImage';

// It has its own address, so a phone's back button closes it.
const getRoute = test => `#/${test.route}/full-screen`;

// the test whose page it was opened from
let openedFrom = null;

export function FullScreenButton({ test }) {
  return (
    <IconButton
      aria-label="Full screen"
      color="primary"
      href={getRoute(test)}
      onClick={() => { openedFrom = test.id; }}
      title="Full screen"
    >
      <FullscreenIcon />
    </IconButton>
  );
}

// Shows one test at a time, scrolling sideways to the others.
export default function FullScreen({ event, test }) {
  const { tests } = event;
  const index = tests.indexOf(test);
  const canHighlight = useCanHighlight(tests);
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const scroller = useRef(null);
  const firstIndex = useRef(index);
  // set while scrolling to a test that's already been chosen
  const isMoving = useRef(false);
  const timer = useRef();

  // starts at the right test
  const attachScroller = useCallback(element => {
    scroller.current = element;
    if (element) {
      element.scrollLeft = firstIndex.current * element.clientWidth;
    }
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Replaces the address, so going back doesn't step through every test.
  const show = newIndex => {
    if (newIndex !== index && tests[newIndex]) {
      window.location.replace(getRoute(tests[newIndex]));
    }
  };

  const move = step => {
    if (tests[index + step]) {
      isMoving.current = true;
      show(index + step);
      scroller.current.scrollTo({
        behavior: reduceMotion ? 'auto' : 'smooth',
        left: (index + step) * scroller.current.clientWidth,
      });
    }
  };

  const showNearest = () => {
    const { clientWidth, scrollLeft } = scroller.current;
    show(Math.round(scrollLeft / clientWidth));
  };

  // A swipe changes test once it's over half way.
  const handleScroll = () => {
    if (!isMoving.current) {
      showNearest();
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      isMoving.current = false;
      showNearest();
    }, 100);
  };

  const handleKeyDown = event => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step) {
      event.preventDefault();
      move(step);
    }
  };

  const close = () => {
    if (openedFrom === test.id) {
      window.history.back();
    } else {
      window.location.replace(`#/${test.route}`);
    }
    openedFrom = null;
  };

  return (
    <Dialog aria-labelledby="full-screen-title" fullScreen onClose={close} onKeyDown={handleKeyDown} open transitionDuration={0}>
      <Box sx={{ alignItems: 'center', borderBottom: 1, borderColor: 'divider', display: 'flex', gap: 0.5, p: 0.5 }}>
        <IconButton aria-label="Close" color="primary" onClick={close}>
          <CloseIcon />
        </IconButton>
        <Typography component="h1" id="full-screen-title" noWrap sx={{ flexGrow: 1 }} variant="h6">
          {test.name}
        </Typography>
        {canHighlight && <HighlightSwitch compact />}
        <IconButton aria-label="Previous test" color="primary" disabled={index === 0} onClick={() => move(-1)}>
          <PreviousIcon />
        </IconButton>
        <IconButton aria-label="Next test" color="primary" disabled={index === tests.length - 1} onClick={() => move(1)}>
          <NextIcon />
        </IconButton>
      </Box>
      <Box
        onScroll={handleScroll}
        ref={attachScroller}
        sx={{
          display: 'flex',
          flexGrow: 1,
          minHeight: 0,
          overflowX: 'auto',
          overflowY: 'hidden',
          scrollbarWidth: 'none',
          scrollSnapType: 'x mandatory',
        }}
      >
        {tests.map(item => <Slide event={event} key={item.id} test={item} />)}
      </Box>
    </Dialog>
  );
}

// As big as fits, whichever way round the screen is.
function Slide({ event, test }) {
  const { failed, image } = useMapImage(test.path, 2);

  return (
    <Box
      sx={{
        containerType: 'size',
        display: 'grid',
        flex: '0 0 100%',
        placeItems: 'center',
        scrollSnapAlign: 'start',
        scrollSnapStop: 'always',
      }}
    >
      <Box sx={{ width: `min(100cqw, 100cqh * ${pageSize.width / pageSize.height})` }}>
        <MapImage alt={`Diagram of ${event.name} - ${test.name}`} failed={failed} image={image} />
      </Box>
    </Box>
  );
}
