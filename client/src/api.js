const JSON_HEADERS = { Accept: 'application/json', 'Content-Type': 'application/json' };

async function request(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: { ...JSON_HEADERS, ...(options.headers || {}) },
  });

  if (res.status === 401) {
    const redirectTo = window.location.pathname + window.location.search;
    window.location.href = `/login?redirectURL=${encodeURIComponent(redirectTo)}`;
    // Never resolves
    return new Promise(() => {});
  }

  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      // Non-JSON bodies (HTML/proxy errors) — fall through to status-based message
    }
  }

  if (!res.ok) {
    const message = data?.message || data?.error || `Request failed (${res.status})`;
    throw new Error(message);
  }

  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body: body !== undefined ? JSON.stringify(body) : undefined }),
  put: (path, body) => request(path, { method: 'PUT', body: body !== undefined ? JSON.stringify(body) : undefined }),
  del: (path) => request(path, { method: 'DELETE' }),
};
