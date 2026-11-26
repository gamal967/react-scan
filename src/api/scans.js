const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://scanapp.hostless.app';

async function request(path, options) {
  const response = await fetch(`${API_BASE_URL}${path}`, options);
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = body?.message || body?.errors?.map((item) => item.msg).join(', ');
    const error = new Error(detail || `Request failed (HTTP ${response.status})`);
    error.status = response.status;
    error.body = body;
    throw error;
  }
  return body;
}

export function createScan(payload) {
  const send = (body) => request('/post/scan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  return send(payload).catch(async (error) => {
    // Some deployed API versions still validate the original flat AWS payload.
    const legacyAwsValidation = error.status === 400 && error.body?.errors?.some((item) => ['accountId', 'scanId', 'findings'].includes(item.path));
    if (!legacyAwsValidation || !payload.aws || payload.docker) throw error;

    const response = await send(payload.aws);
    // Adapt the legacy { data: scanDocument } response to the current UI contract.
    if (response?.data?.type === 'aws') return { data: { aws: response.data, docker: null } };
    return response;
  });
}

export async function getScan(scanId) {
  const response = await request(`/scans/${encodeURIComponent(scanId)}`);
  return response?.data;
}
