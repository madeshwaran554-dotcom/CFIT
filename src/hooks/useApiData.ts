import { useCallback, useEffect, useState } from 'react';
import { axiosInstance } from '../api/axiosInstance';
import { getApiErrorMessage } from '../api/cfitApi';

export function useApiCollection<T>(path: string | null) {
  const [generation, setGeneration] = useState(0);
  const [result, setResult] = useState<{
    path: string;
    generation: number;
    data: T[];
    error: string | null;
  } | null>(null);
  const reload = useCallback(() => setGeneration(value => value + 1), []);

  useEffect(() => {
    if (!path) return;
    let active = true;
    axiosInstance.get<T[]>(path)
      .then(response => {
        if (active) setResult({ path, generation, data: response.data, error: null });
      })
      .catch(requestError => {
        if (active) setResult({ path, generation, data: [], error: getApiErrorMessage(requestError) });
      });
    return () => { active = false; };
  }, [path, generation]);

  const isCurrent = path !== null && result?.path === path && result.generation === generation;
  return {
    data: isCurrent ? result.data : [],
    loading: path !== null && !isCurrent,
    error: isCurrent ? result.error : null,
    reload,
  };
}

export function useApiResource<T>(path: string | null) {
  const [generation, setGeneration] = useState(0);
  const [result, setResult] = useState<{
    path: string;
    generation: number;
    data: T | null;
    error: string | null;
  } | null>(null);
  const reload = useCallback(() => setGeneration(value => value + 1), []);

  useEffect(() => {
    if (!path) return;
    let active = true;
    axiosInstance.get<T>(path)
      .then(response => {
        if (active) setResult({ path, generation, data: response.data, error: null });
      })
      .catch(requestError => {
        if (active) setResult({ path, generation, data: null, error: getApiErrorMessage(requestError) });
      });
    return () => { active = false; };
  }, [path, generation]);

  const isCurrent = result?.path === path && result.generation === generation;
  return {
    data: isCurrent ? result.data : null,
    loading: path !== null && !isCurrent,
    error: isCurrent ? result.error : null,
    reload,
  };
}
