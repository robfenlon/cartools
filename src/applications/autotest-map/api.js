// The details sit alongside the canvas data in the saved file.
const toSavedMap = (canvasData, { eventName, testNumber }) => ({
  ...canvasData,
  eventName,
  testNumber: testNumber === '' ? null : Number(testNumber),
});

// Maps saved before these details were added won't have them.
const fromSavedMap = ({ eventName, testNumber, ...canvasData }) => ({
  canvasData,
  eventName: eventName ?? '',
  testNumber: testNumber ?? '',
});

const getPrintHeading = ({ eventName, testNumber }) =>
  [eventName.trim(), testNumber === '' ? '' : `Test ${testNumber}`].filter(Boolean).join(' - ');

const getFileName = testNumber => (testNumber === '' ? 'test.json' : `test-${testNumber}.json`);

const hasHighlights = ({ objects = [] }) => objects.some(object => object.highlights?.some(Boolean));

const withoutHighlights = canvasData => ({
  ...canvasData,
  objects: canvasData.objects?.map(object => (object.highlights ? { ...object, highlights: [] } : object)),
});

export { fromSavedMap, getFileName, getPrintHeading, hasHighlights, toSavedMap, withoutHighlights };
