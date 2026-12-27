import { ISS, SCOPES, MAX_PAGES } from './config.js';

export function assertAuthorized(client) {
  if (!client || client.getState('serverUrl')?.replace(/\/$/, '') !== ISS) throw new Error('Unexpected sandbox connection. Start a new connection from PatientShare.');
  if (!client.getState('tokenResponse.access_token')) throw new Error('Authorization did not return an access token. Connect again.');
  const id = client.patient?.id;
  if (typeof id !== 'string' || !/^[A-Za-z0-9\-.]{1,64}$/.test(id)) throw new Error('The sandbox did not return a valid patient context. Connect again.');
  const expires = client.getState('expiresAt');
  if (typeof expires === 'number' && expires * 1000 <= Date.now()) throw new Error('Your sandbox session has expired. Connect again.');
  return id;
}

export function errorState(error) {
  const status = Number(error?.status || error?.response?.status);
  if (status === 401) return { state: 'unavailable', message: 'Session expired or access was declined. Reconnect to try again.', status };
  if (status === 403) return { state: 'unavailable', message: 'The sandbox did not allow access to this category.', status };
  if ([404,405,501].includes(status)) return { state: 'unavailable', message: 'This category is unavailable from the sandbox.', status };
  return { state: 'failed', message: 'We could not retrieve this category. Your other records may still be available.', status: Number.isFinite(status) ? status : null };
}

export function hasReadScope(granted, type, search = true) {
  // SMART v1 scopes are requested. The exact v2 read/search equivalents are also accepted.
  return granted.some(scope => scope === `patient/${type}.read` || scope === 'patient/*.read' || scope === `patient/${type}.rs` || scope === 'patient/*.rs' || (!search && (scope === `patient/${type}.r` || scope === 'patient/*.r')));
}

export async function withRequestTimeout(operation, timeoutMs = 20000, signal) {
  const controller = new AbortController();
  let timer;
  const abort=()=>controller.abort();
  signal?.addEventListener('abort',abort,{once:true});
  try {
    if(signal?.aborted)throw new Error('Request cancelled');
    return await Promise.race([
      operation(controller.signal),
      new Promise((_, reject) => {
        timer = setTimeout(() => { controller.abort(); reject(new Error('Request timed out')); }, timeoutMs);
      })
    ]);
  } finally { clearTimeout(timer);signal?.removeEventListener('abort',abort); }
}

export async function fetchCategory(client, type, patientId, grantedScope, signal) {
  if (typeof grantedScope === 'string' && grantedScope && !hasReadScope(grantedScope.split(/\s+/), type)) {
    return { state: 'unavailable', records: [], message: 'Permission for this category was not granted.', pages: 0 };
  }
  const query = `${type}?patient=${encodeURIComponent(patientId)}&_count=100`;
  let next = query;
  const resources = new Map();
  let pages = 0;
  try {
    while (next && pages < MAX_PAGES) {
      const base = new URL(`${ISS}/`);
      const url = new URL(next, base);
      // The sandbox pages from the FHIR base itself (".../fhir?_getpages=..."), so allow that exact path too.
      const insideIssuer = url.pathname.startsWith(base.pathname) || `${url.pathname}/` === base.pathname;
      if (url.origin !== base.origin || !insideIssuer) throw new Error('Unexpected pagination destination');
      const bundle = await withRequestTimeout(signal => client.request({url: url.href, signal}, {useRefreshToken: false}),20000,signal);
      if(signal?.aborted)throw new Error('Request cancelled');
      if (bundle?.resourceType !== 'Bundle' || bundle.type !== 'searchset') throw new Error('Invalid search response');
      for (const entry of bundle.entry || []) {
        const resource = entry.resource;
        if (resource?.resourceType !== type || entry.search?.mode === 'include') continue;
        const ref = resource.subject?.reference || resource.patient?.reference;
        // Never show another patient's records, even if the sandbox returns a bad search page.
        if (!ref || !(ref === `Patient/${patientId}` || ref.endsWith(`/Patient/${patientId}`))) continue;
        resources.set(resource.id || JSON.stringify(resource), resource);
      }
      pages += 1;
      next = bundle.link?.find(link => link.relation === 'next')?.url;
    }
    const records = [...resources.values()];
    return { state: records.length ? 'ready' : 'empty', records, pages, partial: Boolean(next), query, message: records.length ? '' : 'No matching records were returned. This does not mean there are none.' };
  } catch (error) {
    // Do not export raw server errors; they may contain response bodies or credentials.
    return { ...errorState(error), records: [], pages, query };
  }
}

export async function fetchPatient(client, patientId, signal) {
  const scope = grantedScopes(client);
  if (scope && !hasReadScope(scope.split(/\s+/), 'Patient', false)) throw new Error('Patient read permission was not granted');
  const patient = await withRequestTimeout(signal => client.request({url: `Patient/${encodeURIComponent(patientId)}`, signal}, {useRefreshToken: false}),20000,signal);
  if(signal?.aborted)throw new Error('Request cancelled');
  if (patient?.resourceType !== 'Patient' || patient.id !== patientId) throw new Error('The sandbox returned a different patient. Connect again.');
  return patient;
}

export function grantedScopes(client) {
  const value = client.getState('tokenResponse.scope');
  return typeof value === 'string' ? value : '';
}

export function scopeDifference(granted) {
  const values = new Set(granted.split(/\s+/));
  return SCOPES.filter(scope => !values.has(scope));
}

export function clearSmartSession(ownedKeys = []) {
  // Remove only SDK state and our pending flag, even if its pointer is malformed.
  let key;
  try { key = JSON.parse(sessionStorage.getItem('SMART_KEY') || 'null'); }
  catch { /* An invalid pointer must not prevent reserved-key cleanup. */ }
  for (const name of new Set([typeof key === 'string' ? key : null, ...ownedKeys, 'SMART_KEY', 'patientshare.pending'])) {
    if (!name) continue;
    try { sessionStorage.removeItem(name); }
    catch { /* Storage may be disabled; never clear unrelated app data. */ }
  }
  return typeof key === 'string' ? key : null;
}
