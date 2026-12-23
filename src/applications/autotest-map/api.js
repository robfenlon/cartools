const getPrintHeading = ({ eventName, testNumber }) =>
  [eventName.trim(), testNumber === '' ? '' : `Test ${testNumber}`].filter(Boolean).join(' - ');

const getFileName = testNumber => (testNumber === '' ? 'test.json' : `test-${testNumber}.json`);

const hasHighlights = objects => objects.some(({ highlights }) => highlights?.length > 0);

const withoutHighlights = objects => objects.map(({ highlights, ...object }) => object);

export { getFileName, getPrintHeading, hasHighlights, withoutHighlights };
