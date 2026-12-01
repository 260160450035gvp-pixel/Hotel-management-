// Loads data from the API and tracks loading and error states.
import { useCallback, useEffect, useState } from 'react';
import api, { errorMessage } from '../services/api.js';

export default function useFetch(url, params) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const [version, setVersion] = useState(0);
  const query = JSON.stringify(params || {});

  useEffect(() => {
    let ignore = false; // ignore answers from outdated requests
    setState((s) => ({ ...s, loading: true, error: '' }));
    api
      .get(url, { params: JSON.parse(query) })
      .then((res) => !ignore && setState({ data: res.data, loading: false, error: '' }))
      .catch((err) => !ignore && setState({ data: null, loading: false, error: errorMessage(err) }));
    return () => {
      ignore = true;
    };
  }, [url, query, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { ...state, reload };
}
