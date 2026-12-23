import { handleKeyDown } from './keyboard';

const createEditor = () => ({
  copy: vi.fn(),
  deleteSelection: vi.fn(),
  nudge: vi.fn(),
  paste: vi.fn(),
  redo: vi.fn(),
  setReversed: vi.fn(),
  stopTool: vi.fn(),
  undo: vi.fn(),
});

const press = (state, init, target = document.body) => {
  const editor = createEditor();
  const event = new KeyboardEvent('keydown', { cancelable: true, ...init });
  Object.defineProperty(event, 'target', { value: target });
  handleKeyDown(editor, state, event);
  const called = Object.keys(editor).filter(name => editor[name].mock.calls.length);
  return { called, editor, event };
};

const selected = { hasSelection: true };
const drawing = { hasSelection: false, reversed: false, tool: 'route' };

test.each([
  ['undo', {}, { key: 'z', ctrlKey: true }],
  ['undo', {}, { key: 'z', metaKey: true }],
  ['redo', {}, { key: 'Z', ctrlKey: true, shiftKey: true }],
  ['redo', {}, { key: 'y', ctrlKey: true }],
  ['copy', selected, { key: 'c', ctrlKey: true }],
  ['paste', {}, { key: 'v', ctrlKey: true }],
  ['deleteSelection', selected, { key: 'Delete' }],
  ['stopTool', drawing, { key: 'Enter' }],
  ['stopTool', drawing, { key: 'Escape' }],
  ['stopTool', { tool: 'place' }, { key: 'Escape' }],
  ['undo', drawing, { key: 'Backspace' }],
  ['setReversed', drawing, { key: 'r' }],
])('calls %s when %j and %j is pressed', (name, state, init) => {
  const { called, event } = press(state, init);

  expect(called).toEqual([name]);
  expect(event.defaultPrevented).toBe(true);
});

test('arrow keys nudge, and shift nudges further', () => {
  expect(press(selected, { key: 'ArrowLeft' }).editor.nudge).toHaveBeenCalledWith(-1, 0);
  expect(press(selected, { key: 'ArrowDown', shiftKey: true }).editor.nudge).toHaveBeenCalledWith(0, 10);
});

test('leaves keys alone with nothing selected, so the page still scrolls', () => {
  const { called, event } = press({ hasSelection: false }, { key: 'ArrowDown' });

  expect(called).toEqual([]);
  expect(event.defaultPrevented).toBe(false);
});

test('leaves keys alone while typing', () => {
  expect(press(selected, { key: 'Delete' }, document.createElement('input')).called).toEqual([]);
});
