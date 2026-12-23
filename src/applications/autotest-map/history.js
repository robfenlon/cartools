const maxSteps = 100;

// Undo and redo over snapshots, which can be anything comparable with ===.
export default function createHistory(initial) {
  let past = [];
  let present = initial;
  let future = [];

  return {
    getPresent: () => present,
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,

    commit(snapshot) {
      if (snapshot === present) {
        return;
      }
      past = [...past, present].slice(-maxSteps);
      present = snapshot;
      future = [];
    },

    // undo and redo return the snapshot to show, or undefined if there isn't one
    undo() {
      if (!past.length) {
        return undefined;
      }
      future = [present, ...future];
      present = past.at(-1);
      past = past.slice(0, -1);
      return present;
    },

    redo() {
      if (!future.length) {
        return undefined;
      }
      past = [...past, present];
      [present, ...future] = future;
      return present;
    },
  };
}
