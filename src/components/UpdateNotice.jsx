import { useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';

// The site is saved for offline use, so an open page is out of date once a
// newer version has been downloaded. See offline/serviceWorker.js.
export default function UpdateNotice() {
  const [isOutdated, setIsOutdated] = useState(false);

  useEffect(() => {
    const { serviceWorker } = navigator;
    if (!serviceWorker) {
      return undefined;
    }

    // the first one is the site being saved, rather than updated
    let isSaved = Boolean(serviceWorker.controller);
    const handleChange = () => {
      if (isSaved) {
        setIsOutdated(true);
      }
      isSaved = true;
    };
    // phones can keep a page open for days
    const checkForUpdate = async () => {
      if (document.visibilityState === 'visible') {
        const registration = await serviceWorker.getRegistration();
        // fails when offline
        registration?.update().catch(() => {});
      }
    };

    serviceWorker.addEventListener('controllerchange', handleChange);
    document.addEventListener('visibilitychange', checkForUpdate);

    return () => {
      serviceWorker.removeEventListener('controllerchange', handleChange);
      document.removeEventListener('visibilitychange', checkForUpdate);
    };
  }, []);

  return (
    <Snackbar
      action={<Button color="inherit" onClick={() => window.location.reload()}>Refresh</Button>}
      message="There's a new version. Save any drawing before refreshing."
      open={isOutdated}
    />
  );
}
