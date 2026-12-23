import printMap, { printMaps } from './printMap';

let printWin;

beforeEach(() => {
  printWin = {
    document: document.implementation.createHTMLDocument(),
    print: vi.fn(),
    close: vi.fn(),
  };
  vi.spyOn(window, 'open').mockReturnValue(printWin);
  // jsdom doesn't load images
  HTMLImageElement.prototype.decode = async () => {};
});

afterEach(() => {
  delete HTMLImageElement.prototype.decode;
  vi.restoreAllMocks();
});

const getHeadings = () => [...printWin.document.querySelectorAll('h1')].map(({ textContent }) => textContent);

test('prints a map under its heading', async () => {
  await printMap('data:,', 'Winter Autotest - Test 1');

  expect(getHeadings()).toEqual(['Winter Autotest - Test 1']);
  expect(printWin.document.title).toBe('Winter Autotest - Test 1');
  expect(printWin.print).toHaveBeenCalledOnce();
});

test('opens the window straight away, then prints every map once they are ready', async () => {
  const { promise, resolve } = Promise.withResolvers();
  const printed = printMaps(promise, 'Winter Autotest');

  expect(window.open).toHaveBeenCalled();
  expect(printWin.print).not.toHaveBeenCalled();

  resolve([{ heading: 'Test 1', image: 'data:,1' }, { heading: 'Test 2', image: 'data:,2' }]);
  await printed;

  expect(getHeadings()).toEqual(['Test 1', 'Test 2']);
  expect(printWin.document.querySelectorAll('section')).toHaveLength(2);
  expect(printWin.print).toHaveBeenCalledOnce();
});

test("says so instead of printing if a map can't be opened", async () => {
  await printMaps(Promise.reject(new Error()), 'Winter Autotest');

  expect(printWin.document.body.textContent).toMatch(/couldn't be printed/);
  expect(printWin.print).not.toHaveBeenCalled();
});
