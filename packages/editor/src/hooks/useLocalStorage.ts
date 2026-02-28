import { useState, useEffect, useCallback } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T) => {
      setStoredValue(value);
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // ignore quota errors
      }
    },
    [key],
  );

  return [storedValue, setValue];
}

export function useAutoSave(key: string, value: string, delay = 1000) {
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(key, value);
      } catch {
        // ignore
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [key, value, delay]);

  return () => {
    try {
      return localStorage.getItem(key) ?? '';
    } catch {
      return '';
    }
  };
}
