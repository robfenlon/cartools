// Kept while the page is open, so drawings survive a visit to another tool.
let draft = null;
let copy = null;

// the drawing in progress, as a saved file's text
export const keepDraft = text => {
  draft = text;
};

// a map for the mapper to open next time it's shown, as a saved file's text
export const sendCopy = text => {
  copy = text;
};

export const clearCopy = () => {
  copy = null;
};

// The copy opens on top of the draft, so undo gets the draft back.
export const getMapsToOpen = () => [draft, copy].filter(Boolean);
