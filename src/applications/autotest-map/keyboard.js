const arrows = {
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
};

const isTyping = target =>
  target instanceof Element && target.closest('input, textarea, [contenteditable], [role="menu"]');

const getAction = (editor, state, { key, shiftKey, ctrlKey, metaKey }) => {
  const { hasSelection, tool } = state;
  const lowerKey = key.toLowerCase();

  if (ctrlKey || metaKey) {
    switch (lowerKey) {
      case 'z': return shiftKey ? editor.redo : editor.undo;
      case 'y': return editor.redo;
      case 'c': return hasSelection ? editor.copy : undefined;
      case 'v': return editor.paste;
      default: return undefined;
    }
  }

  if (tool && (key === 'Escape' || (tool === 'route' && key === 'Enter'))) {
    return editor.stopTool;
  }
  if (tool === 'route') {
    if (key === 'Backspace' || key === 'Delete') {
      return editor.undo;
    }
    return lowerKey === 'r' ? () => editor.setReversed(!state.reversed) : undefined;
  }
  if (!tool && hasSelection) {
    if (key === 'Backspace' || key === 'Delete') {
      return editor.deleteSelection;
    }
    if (arrows[key]) {
      const [x, y] = arrows[key].map(amount => amount * (shiftKey ? 10 : 1));
      return () => editor.nudge(x, y);
    }
  }
  return undefined;
};

export const handleKeyDown = (editor, state, event) => {
  const action = isTyping(event.target) ? undefined : getAction(editor, state, event);
  if (action) {
    event.preventDefault();
    action();
  }
};

export const handleKeyUp = (editor, state, event) => {
  if (arrows[event.key] && !state.tool && !isTyping(event.target)) {
    editor.commit();
  }
};
