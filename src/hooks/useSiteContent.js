import { useEffect, useState } from 'react';

export function useSiteContent() {
  const [state, setState] = useState({ faqs: [], testimonials: [], loading: true, error: '' });
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/public/content', { signal: controller.signal, cache: 'no-store', credentials: 'omit' })
      .then(response => { if (!response.ok) throw new Error('Content is temporarily unavailable. Please try again.'); return response.json(); })
      .then(result => setState({ ...result, loading: false, error: '' }))
      .catch(error => { if (error.name !== 'AbortError') setState({ faqs: [], testimonials: [], loading: false, error: error.message }); });
    return () => controller.abort();
  }, [refresh]);
  return { ...state, retry: () => { setState(current => ({ ...current, loading: true })); setRefresh(value => value + 1); } };
}
