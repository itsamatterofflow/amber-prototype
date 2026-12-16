import { useCallback, useEffect, useState } from 'react';
import { EVENT, load, save } from './storage.js';

// One store for the whole prototype. update(fn) gets a draft copy and saves it.
export default function useStore() {
  const [data, setData] = useState(load);
  useEffect(() => {
    const on = () => setData(load());
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = data.theme || 'light';
  }, [data.theme]);
  const update = useCallback((fn) => {
    const next = structuredClone(load());
    fn(next);
    save(next);
  }, []);
  return [data, update];
}
