import { useState, useRef, useCallback, useEffect } from 'react';

const MAX_STACK_SIZE = 100;
const DEBOUNCE_MS = 300;

export interface UseHistoryReturn {
  value: string;
  setValue: (newValue: string) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export function useHistory(initialValue: string): UseHistoryReturn {
  const [value, setValueInner] = useState(initialValue);
  const valueRef = useRef(initialValue);
  const stackRef = useRef([initialValue]);
  const indexRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const syncFlags = useCallback(() => {
    setCanUndo(indexRef.current > 0);
    setCanRedo(indexRef.current < stackRef.current.length - 1);
  }, []);

  const commit = useCallback(
    (val: string) => {
      const stack = stackRef.current;
      const idx = indexRef.current;
      if (stack[idx] === val) return;

      stackRef.current = stack.slice(0, idx + 1);
      stackRef.current.push(val);

      if (stackRef.current.length > MAX_STACK_SIZE) {
        stackRef.current = stackRef.current.slice(-MAX_STACK_SIZE);
      }

      indexRef.current = stackRef.current.length - 1;
      syncFlags();
    },
    [syncFlags],
  );

  const setValue = useCallback(
    (newVal: string) => {
      valueRef.current = newVal;
      setValueInner(newVal);

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => commit(newVal), DEBOUNCE_MS);
    },
    [commit],
  );

  const undo = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    commit(valueRef.current);

    if (indexRef.current <= 0) return;
    indexRef.current--;
    const restored = stackRef.current[indexRef.current];
    valueRef.current = restored;
    setValueInner(restored);
    syncFlags();
  }, [commit, syncFlags]);

  const redo = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    if (indexRef.current >= stackRef.current.length - 1) return;
    indexRef.current++;
    const restored = stackRef.current[indexRef.current];
    valueRef.current = restored;
    setValueInner(restored);
    syncFlags();
  }, [syncFlags]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return { value, setValue, undo, redo, canUndo, canRedo };
}
