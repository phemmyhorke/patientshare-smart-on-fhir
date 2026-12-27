import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as config from '../dist/config.js';
import * as model from '../dist/model.js';
import { SAMPLE_PATIENT, SAMPLE_RESOURCES } from '../dist/sample.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = path => process.env.PATIENTSHARE_SESSION_SOURCE_REF
  ? execFileSync('git', ['show', `${process.env.PATIENTSHARE_SESSION_SOURCE_REF}:${path}`], { cwd: root, encoding: 'utf8' })
  : readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const withoutImports = text => text.replace(/^import .*;\r?\n/gm, '');
const appSource = withoutImports(source('dist/app.js'));
const connectionSource = withoutImports(source('dist/connection.js')).replace(/^export /gm, '');
const bootstrap = appSource.lastIndexOf('\nrender();\n');
assert.notEqual(bootstrap, -1, 'the actual app bootstrap must be identifiable for private test hooks');

class MemoryStorage {
  constructor(entries = {}) { this.values = new Map(Object.entries(entries)); this.removed = []; this.failRemoval = new Set(); }
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, String(value)); }
  removeItem(key) { this.removed.push(key); if (this.failRemoval.has(key)) throw new Error('controlled storage failure'); this.values.delete(key); }
}
const deferred = () => { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; };
const flush = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };
const patient = id => ({ resourceType: 'Patient', id, name: [{ given: ['Fictional'], family: id }], birthDate: '2000-01-01' });
const client = id => ({ patient: { id }, getState: key => ({ serverUrl: config.ISS, 'tokenResponse.access_token': 'test-only-placeholder', expiresAt: Date.now() / 1000 + 300, 'tokenResponse.scope': config.SCOPES.join(' ') })[key] });
const category = (type, id) => ({ state: 'ready', records: [{ resourceType: type, id: `${id}-${type}`, subject: { reference: `Patient/${id}` } }], partial: false });

function harness({ storage = new MemoryStorage(), sdk = {}, missingSdk = false, search = '' } = {}) {
  const listeners = new Map();
  const focus = { focus() {} };
  const app = { innerHTML: '', addEventListener: (event, handler) => listeners.set(event, handler) };
  const announcer = { textContent: '' };
  const document = {
    title: 'PatientShare test', body: { append() {} },
    querySelector: selector => selector === '#app' ? app : selector === '#announcer' ? announcer : ['#main', 'main'].includes(selector) ? focus : null,
    querySelectorAll: () => [], addEventListener() {}, createElement: () => ({ click() {}, remove() {} })
  };
  let loadListener;
  const sdkApi = { oauth2: { ready: async () => client('default'), authorize: async () => {}, ...sdk } };
  const window = { FHIR: missingSdk ? undefined : sdkApi, addEventListener: (event, listener) => { if (event === 'load') loadListener = listener; }, removeEventListener() {}, scrollTo() {}, print() {} };
  const context = vm.createContext({ ...config, ...model, SAMPLE_PATIENT, SAMPLE_RESOURCES, document, window, sessionStorage: storage, location: { href: `https://example.test/index.html${search}`, search }, history: { replaceState() {} }, URL, URLSearchParams, Intl, Date, Set, Map, Promise, AbortController, setTimeout, clearTimeout, CSS: { escape: value => value }, Blob });
  const hooks = `\nconst sessionTestFetchPatient=fetchPatient,sessionTestFetchCategory=fetchCategory;globalThis.__sessionTest={get state(){return state;},get modal(){return modal;},get modalTrigger(){return modalTrigger;},setState:values=>{state={...state,...values};},setModal:(value,trigger)=>{modal=value;modalTrigger=trigger;},useRealFetches:()=>{fetchPatient=sessionTestFetchPatient;fetchCategory=sessionTestFetchCategory;},realFetchCategory:(...args)=>sessionTestFetchCategory(...args),reset:()=>reset(),print:()=>printSummary(),connect:()=>connect(),sample:()=>sample(),loadLive:value=>loadLive(value),clearSmartSession:()=>clearSmartSession(),render:()=>render(),setFetchPatient:fn=>{fetchPatient=fn;},setFetchCategory:fn=>{fetchCategory=fn;}};\n`;
  const script = connectionSource + '\n' + appSource.slice(0, bootstrap) + hooks + appSource.slice(bootstrap);
  const startup = vm.runInContext(`(async()=>{${script}\n})()`, context);
  const h = context.__sessionTest;
  assert.ok(h, 'hooks are injected into actual source before bootstrap, never production code');
  h.setFetchPatient(async (_, id) => patient(id));
  h.setFetchCategory(async (_, type, id) => category(type, id));
  return { h, app, storage, document, startup, finishScriptLoad: () => { window.FHIR = sdkApi; loadListener?.(); }, click: (action, extra = {}) => listeners.get('click')({ target: { dataset: { action, ...extra }, disabled: false, textContent: '', matches: () => false, closest() { return this; } } }) };
}
const assertPatient = (h, id) => { assert.equal(h.state.patient?.id, id); assert.equal(h.state.mode, 'live'); assert.equal(h.state.phase, 'ready'); };

test('reset clears the patient, packet and transient review context', async () => {
  const { h, document, startup } = harness(); await startup;
  h.setState({ view: 'records', mode: 'live', phase: 'ready', patient: patient('old'), categories: { observations: category('Observation', 'old') }, selected: new Set(['Observation/old']), expanded: new Set(['old-group']), filter: 'observations', search: 'old search', identity: true, error: 'old error', client: client('old'), granted: 'old grant', fetchedAt: new Date() });
  h.setModal('Observation/old', { dataset: { action: 'detail' } });
  h.print(); assert.equal(document.title, 'PatientShare review summary');
  h.reset();
  assert.equal(document.title, 'PatientShare test');
  assert.equal(h.state.view, 'overview'); assert.equal(h.state.filter, 'all'); assert.equal(h.state.search, '');
  assert.equal(h.modal, null); assert.equal(h.modalTrigger, null);
  assert.equal(h.state.patient, null); assert.deepEqual(Object.keys(h.state.categories), []);
  assert.equal(h.state.selected.size, 0); assert.equal(h.state.expanded.size, 0); assert.equal(h.state.identity, false);
  assert.equal(h.state.mode, null); assert.equal(h.state.phase, 'idle'); assert.equal(h.state.error, '');
  assert.equal(h.state.client, null); assert.equal(h.state.granted, ''); assert.equal(h.state.fetchedAt, null);
});

test('a connected topbar provides a labelled patient-switch control', async () => {
  const { h, app, startup } = harness(); await startup; await h.loadLive(client('current'));
  const topbar = app.innerHTML.match(/<header class="topbar">([\s\S]*?)<\/header>/)?.[1];
  assert.ok(topbar); assert.match(topbar, /<button\b[^>]*data-action="[^"]+"[^>]*>[\s\S]*?Switch patient[\s\S]*?<\/button>/);
});

test('Disconnect clears the record and opens Connection with a fresh connect control', async () => {
  const { h, app, startup, click } = harness(); await startup; await h.loadLive(client('current'));
  h.state.selected.add('old-selection'); await click('disconnect');
  assert.equal(h.state.view, 'connection'); assert.equal(h.state.patient, null); assert.equal(h.state.selected.size, 0);
  assert.match(app.innerHTML, /<h1>Connection<\/h1>/); assert.match(app.innerHTML, /data-action="connect"/);
});

test('a late Patient response cannot replace a newer patient or packet', async () => {
  const { h, startup } = harness(); await startup;
  const old = deferred(), a = client('a'), b = client('b');
  h.setFetchPatient((c, id) => c === a ? old.promise : Promise.resolve(patient(id)));
  const pending = h.loadLive(a); await h.loadLive(b); h.state.selected.add('new-selection');
  old.resolve(patient('a')); await pending;
  assertPatient(h, 'b'); assert.equal(h.state.client, b); assert.equal(h.state.selected.has('new-selection'), true);
});

test('late category responses cannot replace a newer patient record', async () => {
  const { h, startup } = harness(); await startup;
  const old = deferred(), a = client('a'), b = client('b');
  h.setFetchCategory((c, type, id) => c === a ? old.promise : Promise.resolve(category(type, id)));
  const pending = h.loadLive(a); await flush(); await h.loadLive(b);
  old.resolve(category('Observation', 'a')); await pending;
  assertPatient(h, 'b'); assert.equal(h.state.categories.medications.records[0].id, 'b-MedicationRequest');
});

test('a late category retry cannot overwrite the newer patient', async () => {
  const { h, startup, click } = harness(); await startup;
  const a = client('a'), b = client('b'); await h.loadLive(a);
  const old = deferred(); h.setFetchCategory((c, type, id) => c === a ? old.promise : Promise.resolve(category(type, id)));
  const retry = click('retry', { category: 'medications' }); await flush(); await h.loadLive(b);
  old.resolve(category('MedicationRequest', 'a')); await retry;
  assertPatient(h, 'b'); assert.equal(h.state.categories.medications.records[0].id, 'b-MedicationRequest');
});

test('a stale authorize rejection cannot replace a newer sample state', async () => {
  const old = deferred(); const { h, startup } = harness({ sdk: { authorize: () => old.promise } }); await startup;
  const connecting = h.connect(); await flush(); h.sample(); old.reject(new Error('controlled old launch failure')); await connecting;
  assert.equal(h.state.mode, 'sample'); assert.equal(h.state.phase, 'ready'); assert.equal(h.state.patient, SAMPLE_PATIENT); assert.equal(h.state.error, '');
});

test('late SDK authorize writes are cleared even after reset removed their early pointer', async () => {
  const old = deferred(); const storage = new MemoryStorage({ unrelated: 'keep' });
  const { h, startup } = harness({ storage, sdk: { authorize: async () => { storage.setItem('SMART_KEY', JSON.stringify('sdk-late')); await old.promise; storage.setItem('sdk-late', '{}'); } } }); await startup;
  const connecting = h.connect(); await flush(); h.sample(); old.resolve(); await connecting;
  assert.equal(h.state.mode, 'sample'); assert.equal(h.state.phase, 'ready'); assert.equal(h.state.patient, SAMPLE_PATIENT);
  assert.equal(storage.getItem('sdk-late'), null); assert.equal(storage.getItem('SMART_KEY'), null); assert.equal(storage.getItem('unrelated'), 'keep');
});

test('a stale startup ready success cannot restore an old patient', async () => {
  const old = deferred(); const storage = new MemoryStorage({ SMART_KEY: JSON.stringify('sdk-old'), 'sdk-old': '{}' });
  const { h, startup } = harness({ storage, sdk: { ready: () => old.promise } });
  let requests = 0; h.setFetchPatient(async () => { requests++; return patient('old'); });
  h.sample(); old.resolve(client('old')); await startup;
  assert.equal(requests, 0); assert.equal(h.state.mode, 'sample'); assert.equal(h.state.phase, 'ready'); assert.equal(h.state.patient, SAMPLE_PATIENT); assert.equal(h.state.error, '');
});

test('a stale startup ready rejection cannot clear a newer sample state', async () => {
  const old = deferred(); const storage = new MemoryStorage({ SMART_KEY: JSON.stringify('sdk-old'), 'sdk-old': '{}' });
  const { h, startup } = harness({ storage, sdk: { ready: () => old.promise } });
  h.sample(); old.reject(new Error('controlled old callback failure')); await startup;
  assert.equal(h.state.mode, 'sample'); assert.equal(h.state.phase, 'ready'); assert.equal(h.state.patient, SAMPLE_PATIENT); assert.equal(h.state.error, '');
});

test('SDK auth stays exclusive through late writes and permits a fresh explicit connection afterward', async () => {
  const old = deferred(); const storage = new MemoryStorage({ SMART_KEY: JSON.stringify('sdk-old'), 'sdk-old': '{}' });
  let launches = 0, oldStateAtLaunch;
  const { h, app, startup } = harness({ storage, sdk: { ready: async () => { const result = await old.promise; storage.setItem('sdk-old', '{}'); storage.setItem('SMART_KEY', JSON.stringify('sdk-old')); return result; }, authorize: async () => { launches++; oldStateAtLaunch = storage.getItem('sdk-old'); } } });
  h.reset(); h.render(); assert.match(app.innerHTML, /data-action="connect"[^>]*disabled/);
  await h.connect(); await flush(); assert.equal(launches, 0, 'SDK auth operations must not overlap');
  old.resolve(client('old')); await startup;
  assert.equal(launches, 0); assert.equal(h.state.patient, null); assert.equal(storage.getItem('sdk-old'), null);
  await h.connect();
  assert.equal(launches, 1); assert.equal(oldStateAtLaunch, null, 'stale SDK state is cleaned before the fresh launch starts'); assert.equal(h.state.patient, null);
});

test('a reset during SDK script loading prevents the old callback bootstrap from starting', async () => {
  let readyCalls = 0;
  const { h, startup, finishScriptLoad } = harness({ missingSdk: true, search: '?state=test-only-fixture', sdk: { ready: async () => { readyCalls++; return client('old'); } } });
  h.sample(); finishScriptLoad(); await startup;
  assert.equal(readyCalls, 0); assert.equal(h.state.mode, 'sample'); assert.equal(h.state.phase, 'ready'); assert.equal(h.state.patient, SAMPLE_PATIENT);
});

test('session cleanup removes only the SDK pointer, its state and the app pending marker', () => {
  const storage = new MemoryStorage({ SMART_KEY: JSON.stringify('sdk-owned'), 'sdk-owned': '{}', 'patientshare.pending': 'true', unrelated: 'keep' });
  // Use a separate actual-source closure so startup cannot consume this fixture.
  const c = vm.createContext({ ...config, sessionStorage: storage, AbortController, setTimeout, clearTimeout });
  vm.runInContext(connectionSource + '\nclearSmartSession();', c);
  assert.equal(storage.getItem('sdk-owned'), null); assert.equal(storage.getItem('SMART_KEY'), null); assert.equal(storage.getItem('patientshare.pending'), null); assert.equal(storage.getItem('unrelated'), 'keep');
});

test('malformed SDK pointer does not prevent fixed-marker cleanup', () => {
  const storage = new MemoryStorage({ SMART_KEY: '{malformed', 'patientshare.pending': 'true', unrelated: 'keep' });
  vm.runInContext(connectionSource + '\nclearSmartSession();', vm.createContext({ ...config, sessionStorage: storage, AbortController, setTimeout, clearTimeout }));
  assert.equal(storage.getItem('SMART_KEY'), null); assert.equal(storage.getItem('patientshare.pending'), null); assert.equal(storage.getItem('unrelated'), 'keep');
});

test('one failed SDK-state removal does not skip reserved-marker cleanup', () => {
  const storage = new MemoryStorage({ SMART_KEY: JSON.stringify('sdk-owned'), 'sdk-owned': '{}', 'patientshare.pending': 'true', unrelated: 'keep' }); storage.failRemoval.add('sdk-owned');
  vm.runInContext(connectionSource + '\nclearSmartSession();', vm.createContext({ ...config, sessionStorage: storage, AbortController, setTimeout, clearTimeout }));
  assert.equal(storage.getItem('SMART_KEY'), null); assert.equal(storage.getItem('patientshare.pending'), null); assert.equal(storage.getItem('unrelated'), 'keep');
});


test('Disconnect aborts the actual SDK request signal before discarding its late Patient response', async () => {
  const { h, startup, click } = harness(); await startup; h.useRealFetches();
  const old = deferred(); let requestSignal;
  const a = { ...client('a'), request: options => { requestSignal = options.signal; return old.promise; } };
  const pending = h.loadLive(a); await flush(); assert.ok(requestSignal); assert.equal(requestSignal.aborted, false);
  await click('disconnect'); const abortedAtDisconnect = requestSignal.aborted;
  old.resolve(patient('a')); await pending;
  assert.equal(abortedAtDisconnect, true); assert.equal(h.state.patient, null); assert.equal(h.state.view, 'connection');
});

test('new authorization waits for retired SDK 401 cleanup and preserves the new stored session', async () => {
  const old = deferred(); const storage = new MemoryStorage({ unrelated: 'keep' }); let launches = 0, requestSignal;
  const { h, startup } = harness({ storage, sdk: { authorize: async () => { launches++; storage.setItem('sdk-b', '{}'); storage.setItem('SMART_KEY', JSON.stringify('sdk-b')); } } }); await startup; h.useRealFetches();
  storage.setItem('sdk-a', '{}'); storage.setItem('SMART_KEY', JSON.stringify('sdk-a'));
  const a = { ...client('a'), request: options => { requestSignal = options.signal; return old.promise.then(() => {
    // Match SDK3.0.2's late-401 cleanup: it removes the current pointer before rejecting.
    const key = JSON.parse(storage.getItem('SMART_KEY') || 'null'); if (key) storage.removeItem(key); storage.removeItem('SMART_KEY');
    throw Object.assign(new Error('controlled retired request'), { status: 401 });
  }); } };
  const pending = h.loadLive(a); await flush(); const connecting = h.connect(); await flush();
  const launchesBeforeRetiredCleanup = launches, abortedBeforeRetiredCleanup = requestSignal.aborted;
  old.resolve(); await pending; await connecting;
  assert.equal(launchesBeforeRetiredCleanup, 0); assert.equal(abortedBeforeRetiredCleanup, true); assert.equal(launches, 1);
  assert.equal(storage.getItem('SMART_KEY'), JSON.stringify('sdk-b')); assert.equal(storage.getItem('sdk-b'), '{}'); assert.equal(storage.getItem('unrelated'), 'keep'); assert.equal(h.state.patient, null);
});

test('an aborted actual category request never follows its returned next-page link', async () => {
  const { h, startup } = harness(); await startup;
  const old = deferred(), controller = new AbortController(); let calls = 0, requestSignal;
  const c = { request: options => { calls++; requestSignal = options.signal; return calls === 1 ? old.promise : Promise.resolve({ resourceType: 'Bundle', type: 'searchset', entry: [] }); } };
  const pending = h.realFetchCategory(c, 'Observation', 'a', 'patient/Observation.read', controller.signal); await flush();
  controller.abort(); const signalAborted = requestSignal.aborted;
  old.resolve({ resourceType: 'Bundle', type: 'searchset', entry: [{ resource: { resourceType: 'Observation', id: 'old-result', subject: { reference: 'Patient/a' } } }], link: [{ relation: 'next', url: `${config.ISS}/Observation?page=2` }] });
  const result = await pending;
  assert.equal(signalAborted, true); assert.equal(calls, 1); assert.equal(result.state, 'failed'); assert.equal(result.records.length, 0);
});
