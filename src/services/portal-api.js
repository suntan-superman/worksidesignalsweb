export async function portalRequest(path, { method = 'GET', body, csrf, signal } = {}) {
  const response = await fetch(`/api/portal${path}`, {
    method, credentials: 'same-origin', cache: 'no-store', signal,
    headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(csrf ? { 'X-Portal-CSRF': csrf } : {}) },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.error?.message || result.message || 'The request could not be completed. Please try again.');
    error.status = response.status;
    throw error;
  }
  return result;
}
