import { useCallback, useEffect, useState } from 'react';

import api from './api';

// Loads something from the server when a component appears, and again when the path
// changes. Use setData to update it after a change, without loading it all again.
// A path of null loads nothing.
export default function useApi(path) {
  const [result, setResult] = useState({ path: null, data: null, error: '' });

  useEffect(() => {
    if (!path) return undefined;
    // Answers can arrive out of order. Ignore one that isn't wanted anymore.
    let isCurrent = true;
    api.get(path).then(
      (data) => isCurrent && setResult({ path, data, error: '' }),
      (err) => isCurrent && setResult({ path, data: null, error: err.message }),
    );
    return () => {
      isCurrent = false;
    };
  }, [path]);

  const setData = useCallback((change) => {
    setResult((old) => ({ ...old, data: change(old.data) }));
  }, []);

  const isLoaded = result.path === path;
  return {
    data: isLoaded ? result.data : null,
    error: isLoaded ? result.error : '',
    isLoading: Boolean(path) && !isLoaded,
    setData,
  };
}
