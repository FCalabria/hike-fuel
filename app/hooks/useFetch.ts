import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchJson } from '~/utils/api';

interface UseFetchState<T> {
  data: T | null;
  isLoading: boolean;
  error: Error | null;
}

export function useFetch<T>() {
  const [state, setState] = useState<UseFetchState<T>>({
    data: null,
    isLoading: false,
    error: null,
  });

  const abortControllerRef = useRef<AbortController | null>(null);

  const abort = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
  }, []);

  useEffect(() => abort, [abort]);

  const execute = useCallback(
    async (
      input: RequestInfo | URL,
      init?: RequestInit
    ): Promise<T | null | undefined> => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        const data = await fetchJson<T>(input, {
          ...init,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setState({ data, isLoading: false, error: null });
        }
        return data;
      } catch (err) {
        if ((err as Error).name === 'AbortError') {
          if (!controller.signal.aborted) {
            setState((prev) => ({ ...prev, isLoading: false }));
          }
          return undefined;
        }
        const error = err instanceof Error ? err : new Error(String(err));
        if (!controller.signal.aborted) {
          setState({ data: null, isLoading: false, error });
        }
        return undefined;
      }
    },
    []
  );

  const reset = useCallback(() => {
    abort();
    setState({ data: null, isLoading: false, error: null });
  }, [abort]);

  return {
    ...state,
    execute,
    abort,
    reset,
  };
}
