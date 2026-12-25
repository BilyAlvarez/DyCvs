import { useCallback, useReducer, useRef } from 'react';

interface History<T> {
  past: T[];
  present: T;
  future: T[];
}

type Action<T> =
  | { type: 'set'; value: T; merge: boolean }
  | { type: 'reset'; value: T }
  | { type: 'undo' }
  | { type: 'redo' };

const LIMIT = 100;
const MERGE_WINDOW_MS = 800;

function reducer<T>(state: History<T>, action: Action<T>): History<T> {
  switch (action.type) {
    case 'set':
      if (Object.is(action.value, state.present)) return state;
      if (action.merge && state.past.length) return { ...state, present: action.value, future: [] };
      return { past: [...state.past, state.present].slice(-LIMIT), present: action.value, future: [] };
    case 'reset':
      return { past: [], present: action.value, future: [] };
    case 'undo':
      if (!state.past.length) return state;
      return { past: state.past.slice(0, -1), present: state.past[state.past.length - 1], future: [state.present, ...state.future] };
    case 'redo':
      if (!state.future.length) return state;
      return { past: [...state.past, state.present], present: state.future[0], future: state.future.slice(1) };
  }
}

export function useHistory<T>(initial: () => T) {
  const [state, dispatch] = useReducer(reducer<T>, undefined, () => ({ past: [], present: initial(), future: [] }));
  const lastGroup = useRef<{ key: string; at: number } | null>(null);

  const set = useCallback((value: T, group?: string) => {
    const now = Date.now();
    const prev = lastGroup.current;
    const merge = Boolean(group && prev && prev.key === group && now - prev.at < MERGE_WINDOW_MS);
    lastGroup.current = group ? { key: group, at: now } : null;
    dispatch({ type: 'set', value, merge });
  }, []);

  const replace = useCallback((value: T) => {
    lastGroup.current = null;
    dispatch({ type: 'set', value, merge: false });
  }, []);

  const reset = useCallback((value: T) => {
    lastGroup.current = null;
    dispatch({ type: 'reset', value });
  }, []);

  const undo = useCallback(() => {
    lastGroup.current = null;
    dispatch({ type: 'undo' });
  }, []);

  const redo = useCallback(() => {
    lastGroup.current = null;
    dispatch({ type: 'redo' });
  }, []);

  return {
    value: state.present,
    set,
    replace,
    reset,
    undo,
    redo,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  };
}
