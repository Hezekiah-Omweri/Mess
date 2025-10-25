import { useState, useCallback } from 'react';

export const useHistory = <T>(initialState: T) => {
  const [history, setHistory] = useState<T[]>([initialState]);
  const [historyPointer, setHistoryPointer] = useState(0);

  const setState = useCallback((newState: T | ((prevState: T) => T)) => {
    const resolvedState = typeof newState === 'function' ? (newState as (prevState: T) => T)(history[historyPointer]) : newState;
    
    const newHistory = history.slice(0, historyPointer + 1);
    newHistory.push(resolvedState);

    setHistory(newHistory);
    setHistoryPointer(newHistory.length - 1);
  }, [history, historyPointer]);

  const undo = useCallback(() => {
    if (historyPointer > 0) {
      setHistoryPointer(prev => prev - 1);
    }
  }, [historyPointer]);

  const redo = useCallback(() => {
    if (historyPointer < history.length - 1) {
      setHistoryPointer(prev => prev + 1);
    }
  }, [historyPointer, history.length]);

  const clear = useCallback((newState: T) => {
    setHistory([newState]);
    setHistoryPointer(0);
  }, []);

  const canUndo = historyPointer > 0;
  const canRedo = historyPointer < history.length - 1;

  return { state: history[historyPointer], setState, undo, redo, canUndo, canRedo, clear };
};