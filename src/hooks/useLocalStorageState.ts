import { useCallback, useState } from 'react';

export function useLocalStorageState<T>(
  key: string,
  initialValue: T
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    try {
      const saved = window.localStorage.getItem(key);
      if (saved !== null) {
        return JSON.parse(saved) as T;
      }
    } catch {
      // Ignore corrupt localStorage entries and fall back to seed state
    }
    return initialValue;
  });

  const setPersistedState: React.Dispatch<React.SetStateAction<T>> = useCallback(
    (value) => {
      setState((prev) => {
        const next =
          typeof value === 'function'
            ? (value as (prevState: T) => T)(prev)
            : value;
        try {
          window.localStorage.setItem(key, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors gracefully
        }
        return next;
      });
    },
    [key]
  );

  return [state, setPersistedState];
}
