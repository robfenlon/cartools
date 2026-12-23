import createHistory from './history';

test('steps back and forward', () => {
  const history = createHistory('a');
  history.commit('b');
  history.commit('c');

  expect(history.undo()).toBe('b');
  expect(history.undo()).toBe('a');
  expect(history.undo()).toBeUndefined();
  expect(history.redo()).toBe('b');
  expect(history.redo()).toBe('c');
  expect(history.redo()).toBeUndefined();
});

test('a new change clears redo', () => {
  const history = createHistory('a');
  history.commit('b');
  history.undo();
  history.commit('c');

  expect(history.canRedo()).toBe(false);
  expect(history.undo()).toBe('a');
});

test('ignores commits that change nothing', () => {
  const history = createHistory('a');
  history.commit('a');

  expect(history.canUndo()).toBe(false);
});

test('forgets the oldest steps', () => {
  const history = createHistory(0);
  Array.from({ length: 150 }, (_, i) => history.commit(i + 1));

  let steps = 0;
  while (history.undo() !== undefined) {
    steps++;
  }
  expect(steps).toBe(100);
});
