import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Small data-fetching hook with loading / error states and a manual refresh.
 * `immediate: false` lets a page wait until the user triggers the request.
 */
export function useFetch(fetcher, deps = [], { immediate = true } = {}) {
  const [state, setState] = useState({ data: null, loading: immediate, error: null });
  const [tick, setTick] = useState(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const immediateRef = useRef(immediate);
  immediateRef.current = immediate;

  useEffect(() => {
    if (!immediateRef.current) return undefined;
    let active = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    Promise.resolve()
      .then(() => fetcherRef.current())
      .then((data) => {
        if (active) setState({ data, loading: false, error: null });
      })
      .catch((err) => {
        if (active) setState((prev) => ({ ...prev, loading: false, error: err }));
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  const setData = useCallback((updater) => {
    setState((prev) => ({
      ...prev,
      data: typeof updater === 'function' ? updater(prev.data) : updater,
    }));
  }, []);

  return { ...state, refresh, setData };
}
