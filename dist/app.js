import { ISS, CLIENT_ID, SCOPES, CATEGORIES } from './config.js';
import { normalizeResource, summarizePatient, formatDate, packetRecords, sortNewestFirst, groupResults } from './model.js';
import { SAMPLE_PATIENT, SAMPLE_RESOURCES } from './sample.js';
import { assertAuthorized, fetchCategory, fetchPatient, grantedScopes, scopeDifference, clearSmartSession } from './connection.js';

const app = document.querySelector('#app');
const paths = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  record: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  share: '<path d="M12 3v12m-4-8 4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  link: '<path d="m10 13 4-4M8 16l-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 1 1-1a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0"/>',
  shield: '<path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6z"/><path d="m8 12 3 3 5-6"/>',
  heart: '<path d="M20 5a5 5 0 0 0-7 0l-1 1-1-1a5 5 0 0 0-7 7l8 8 8-8a5 5 0 0 0 0-7Z"/><path d="M4 12h4l2-4 3 8 2-4h5"/>',
  pill: '<path d="m9 4-5 5a6 6 0 0 0 8 8l5-5a6 6 0 0 0-8-8Z"/><path d="m7 7 8 8"/>',
  chart: '<path d="M4 3v17h17M8 14v3m5-9v9m5-13v13"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.2"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>',
  print: '<path d="M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7zM16 11h1"/>',
  refresh: '<path d="M20 7v5h-5M4 17v-5h5M6 7a7 7 0 0 1 12-1l2 6M4 12l2 6a7 7 0 0 0 12-1"/>'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.record}</svg>`;
const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[char]));
let state = { view:'overview', mode:null, phase:'idle', patient:null, categories:{}, selected:new Set(), expanded:new Set(), filter:'all', search:'', identity:false, error:'', client:null, granted:'', fetchedAt:null };
let modal = null;
let modalTrigger = null;
let connectionGeneration = 0;
let smartPending = false;
const abandonedSmartKeys = new Set();
let retrievalController = null;
const pendingReads = new Set();
const records = () => CATEGORIES.flatMap(c => sortNewestFirst((state.categories[c.key]?.records || []).map(normalizeResource).filter(Boolean)));
const selectedRecords = () => packetRecords(records(), state.selected);
const isConnected = () => state.mode === 'live' && state.phase === 'ready';
const announce = message => { document.querySelector('#announcer').textContent = message; };

function navigation() {
  const items = [['overview','grid','Overview'],['records','record','Health record'],['packet','share','Review packet'],['connection','link','Connection']];
  return items.map(([id,img,label]) => `<button data-action="navigate" data-view="${id}" class="${state.view===id?'active':''}" ${state.view===id?'aria-current="page"':''}>${icon(img)}<span>${label}</span>${id==='packet'&&state.selected.size?`<span class="count">${state.selected.size}</span>`:''}</button>`).join('');
}
function sourcePill() {
  const label=state.mode==='sample'?'Fictional sample':isConnected()?'Synthetic data · Connected':'Synthetic data only';
  return `<span class="pill ${state.mode==='sample'?'sample':''}">${label}</span>`;
}
function render() {
  const summary = state.patient ? summarizePatient(state.patient) : null;
  app.innerHTML = `<div class="shell"><aside class="sidebar"><a class="brand" href="./" aria-label="PatientShare home"><img src="./mark.svg" alt="">PatientShare</a><nav class="nav" aria-label="Main navigation">${navigation()}</nav></aside><div class="workspace"><header class="topbar"><span class="workspace-label">Patient workspace</span><div class="topbar-right">${sourcePill()}${state.mode==='live'&&state.client?`<button class="button small" data-action="disconnect">Switch patient</button>`:''}${summary?`<div class="avatar" aria-hidden="true">${e(summary.initials)}</div>`:''}</div></header><main id="main" tabindex="-1">${state.error?`<div role="alert" class="banner error"><strong>We couldn’t complete that connection</strong>${e(state.error)} <button class="text-button" data-action="connect" ${smartPending?'disabled':''}>Connect again</button></div>`:''}${state.phase==='loading'?loading():content()}<footer class="footer"><span>For demonstration only. Not a clinical record or medical advice.</span><span class="footer-actions"><button data-action="privacy">About your data</button><span>PatientShare · v0.1.3</span></span></footer></main></div></div>${modal?modalMarkup():''}<div class="print-area">${printMarkup()}</div>`;
}
function content() {
  if (state.view==='connection') return connectionView();
  if (!state.patient) return landing();
  if (state.view==='records') return recordView();
  if (state.view==='packet') return packetView();
  return overview();
}
function loading() { return `<div class="loading" role="status"><div class="spinner" aria-hidden="true"></div><h1>${state.patient?'Retrieving your records':'Connecting your record'}</h1><p>Loading the synthetic patient and the categories you permitted.</p></div>`; }
function landing() {
  return `<div class="page-head"><div><h1>Your health record</h1><p>Review your records and prepare a summary.</p></div></div><section class="welcome"><div class="welcome-content"><h2>Connect a record</h2><p>Select a synthetic patient in the SMART Health IT sandbox. You’ll be asked to approve read-only access.</p><button class="button primary" data-action="connect" ${smartPending?'disabled':''}>${icon('link')}Connect a sandbox record</button></div><div class="welcome-details"><h3>Available information</h3><ul>${CATEGORIES.map(c=>`<li>${c.label}</li>`).join('')}</ul><span class="small-copy">Read-only access to the selected patient</span></div></section><div class="landing-grid"><section class="panel connect-panel"><h2>Fictional sample</h2><p>Explore the workspace with a fictional record, without connecting.</p><button class="text-button" data-action="sample">Explore a fictional sample</button></section><section class="panel connect-panel"><h2>Connection details</h2><p>View access permissions and the status of each retrieval.</p><button class="text-button" data-action="navigate" data-view="connection">View connection details</button></section></div>`;
}
function patientCard() {
  const p = summarizePatient(state.patient);
  return `<section class="panel patient-card" aria-label="Selected patient"><div class="patient-avatar" aria-hidden="true">${e(p.initials)}</div><div><h2 class="patient-name">${e(p.name)}</h2><div class="patient-meta"><span>Born ${e(p.dob)}</span><span>Administrative gender: ${e(p.gender)}</span></div></div>${state.mode==='live'?`<div class="patient-status"><p>Retrieved ${e(state.fetchedAt?.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}))}</p></div>`:''}</section>`;
}
function categoryState(c) {
  const result=state.categories[c.key];
  if (!result) return 'Not loaded';
  if (result.state==='failed') return 'Could not retrieve';
  if (result.state==='unavailable') return 'Unavailable';
  if (result.state==='empty') return 'No records returned';
  return `${result.records.length}${result.partial?'+':''} ${result.records.length===1?c.singular:c.singular==='observation'?'observations':'records'}`;
}
function overview() {
  return `<div class="page-head"><div><h1>Overview</h1></div><div class="actions"><button class="button" data-action="navigate" data-view="records">${icon('record')}View health record</button></div></div>${patientCard()}<div class="section-heading"><h2>Record summary</h2></div><div class="category-grid">${CATEGORIES.map(c=>`<button class="panel category-card" data-action="category" data-category="${c.key}"><div class="category-top"><span class="category-icon">${icon(c.icon)}</span><span class="category-number">${state.categories[c.key]?.state==='ready'?`${state.categories[c.key].records.length}${state.categories[c.key].partial?'+':''}`:'—'}</span></div><h3>${c.label}</h3><p>${e(categoryState(c))}</p></button>`).join('')}</div>`;
}
function recordView() {
  const visible=records().filter(r=>(state.filter==='all'||r.category===state.filter)&&`${r.title} ${r.subtitle} ${r.status}`.toLowerCase().includes(state.search.toLowerCase()));
  return `<div class="page-head"><div><h1>Health record</h1><p>Select records to include in your review packet.</p></div></div><div class="tabs" role="group" aria-label="Filter records"><button class="tab ${state.filter==='all'?'active':''}" data-action="filter" data-category="all" aria-pressed="${state.filter==='all'}">All records</button>${CATEGORIES.map(c=>`<button class="tab ${state.filter===c.key?'active':''}" data-action="filter" data-category="${c.key}" aria-pressed="${state.filter===c.key}">${c.label}</button>`).join('')}</div><div class="toolbar"><input class="search" id="record-search" type="search" placeholder="Search your records" aria-label="Search your records" value="${e(state.search)}"><div class="small-copy">${visible.length} shown · ${state.selected.size} selected</div></div>${CATEGORIES.filter(c=>state.filter==='all'||state.filter===c.key).map(c=>categoryRecords(c,visible.filter(r=>r.category===c.key))).join('')}${!visible.length&&state.search?`<div class="panel empty"><h2>No records match your search</h2><p>Try a different name, result, or status.</p><button class="button" data-action="clear-search">Clear search</button></div>`:''}<div class="selection-bar"><p><strong>${state.selected.size} ${state.selected.size===1?'record':'records'} selected</strong></p><button class="button" data-action="navigate" data-view="packet">Review your packet</button></div>`;
}
function categoryRecords(c,visible) {
  const data=state.categories[c.key];
  if (!data) return '';
  if (!visible.length && state.search && !['unavailable','failed'].includes(data.state)) return '';
  return `<section aria-label="${c.label}" style="margin-bottom:26px"><div class="section-heading"><h2>${c.label}</h2><span class="small-copy">${e(categoryState(c))}</span></div>${data.partial?'<div class="banner">Showing the first five pages. More records may be available in the sandbox. This is not a complete record.</div>':''}${['unavailable','failed'].includes(data.state)?`<div class="panel empty"><h3>${data.state==='failed'?'We couldn’t retrieve these records':'These records are unavailable'}</h3><p>${e(data.message)}</p>${isConnected()?`<button class="button small" data-action="retry" data-category="${c.key}">${icon('refresh')}Try again</button>`:''}</div>`:data.state==='empty'?`<div class="panel empty"><h3>No ${c.label.toLowerCase()} returned</h3><p>${e(data.message)}</p></div>`:`<div class="record-list">${c.key==='observations'?groupResults(visible).map(resultGroup).join(''):visible.map(r=>recordRow(r)).join('')}</div>`}</section>`;
}
function resultGroup(group) {
  if(!group.others.length) return recordRow(group.lead);
  const open=state.expanded.has(group.key);
  const chosen=group.others.filter(r=>state.selected.has(r.key)).length;
  const id=`results-${group.lead.key.replace(/[^A-Za-z0-9_-]/g,'-')}`;
  const label=`${open?'Hide':'Show'} ${group.others.length} other ${group.others.length===1?'result':'results'}`;
  const footer=`<div class="result-history">${sparkline(group.trend)}<button class="text-button" data-action="toggle-group" data-group="${e(group.key)}" aria-expanded="${open}" aria-controls="${e(id)}">${label}<span class="sr-only"> for ${e(group.lead.title)}</span></button>${chosen?`<span class="small-copy">${chosen} selected</span>`:''}</div>`;
  return `<div class="result-group">${recordRow(group.lead,footer)}<div class="result-others" id="${e(id)}" ${open?'':'hidden'}>${open?group.others.map(r=>recordRow(r)).join(''):''}</div></div>`;
}
function sparkline(points) {
  if(!points) return '';
  const width=132,height=36,pad=4;
  const all=points.flatMap(p=>p.values);
  const low=Math.min(...all),high=Math.max(...all);
  // Keep at least a 10% scale so small, ordinary variation is not drawn as a steep change.
  const span=Math.max(high-low,Math.abs(high+low)/2*.1)||1;
  const base=(high+low)/2-span/2;
  const start=points[0].time,length=points.at(-1).time-start;
  const x=time=>(pad+(time-start)/length*(width-2*pad)).toFixed(1);
  const y=value=>(height-pad-(value-base)/span*(height-2*pad)).toFixed(1);
  const lines=points[0].values.map((_,i)=>{const last=points.at(-1);return `<polyline points="${points.map(p=>`${x(p.time)},${y(p.values[i])}`).join(' ')}"/><circle cx="${x(last.time)}" cy="${y(last.values[i])}" r="2.6"/>`;}).join('');
  return `<svg class="sparkline" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true">${lines}</svg>`;
}
function recordRow(r,footer='') {
  return `<article class="panel record-row${r.category==='observations'?' observation-row':''}"><input class="selectbox" type="checkbox" data-select="${e(r.key)}" aria-label="Include ${e(r.title)} in review packet" ${state.selected.has(r.key)?'checked':''}><div class="record-main"><button class="record-title" data-action="detail" data-key="${e(r.key)}">${e(r.title)}</button><p class="record-subtitle">${e(r.subtitle)}</p><div class="record-bottom"><span class="tag">${e(r.status)}</span><span>${e(formatDate(r.date))}</span></div>${footer}</div></article>`;
}
function packetView() {
  const selected=selectedRecords();
  return `<div class="page-head"><div><h1>Review packet</h1><p>Check your selected records before saving.</p></div><div class="actions"><button class="button" data-action="navigate" data-view="records">Edit selections</button></div></div>${!selected.length?`<div class="panel empty" style="padding:70px 25px"><div class="category-icon" style="margin:0 auto 20px">${icon('share')}</div><h2>No records selected</h2><p>Choose records from your health record to create a summary.</p><button class="button primary" data-action="navigate" data-view="records">Choose records</button></div>`:`<div class="packet-grid"><div class="panel">${CATEGORIES.map(c=>{const subset=selected.filter(r=>r.category===c.key);return subset.length?`<section class="packet-category"><h2>${c.label} <span class="muted" style="font-size:.9rem">(${subset.length})</span></h2>${subset.map(r=>`<article class="packet-item"><div><strong>${e(r.title)}</strong><p>${e(r.subtitle)}</p><p>${e(r.status)} · ${e(formatDate(r.date))}</p></div><button class="remove" data-action="remove" data-key="${e(r.key)}" aria-label="Remove ${e(r.title)}">Remove</button></article>`).join('')}</section>`:''}).join('')}</div><aside class="panel packet-summary"><h2>${selected.length} ${selected.length===1?'record':'records'} selected</h2><label><input class="selectbox" type="checkbox" id="include-identity" ${state.identity?'checked':''}><span><strong>Include patient details</strong><span class="identity-hint">Name, birth date and administrative gender</span></span></label><div class="divider"></div><div class="export-actions"><button class="button primary" data-action="print">${icon('print')}Print or save as PDF</button><button class="button" data-action="download">${icon('download')}Download text copy</button></div><p class="export-note">Local, unencrypted copies. Nothing is sent to a provider.</p><p class="export-note">Omitting patient details does not de-identify source text or notes. Choose Save as PDF in the print window to save a local PDF.</p><button class="text-button" data-action="clear-selection">Clear all selections</button></aside></div>`}`;
}
function connectionView() {
  const connected=isConnected();
  return `<div class="page-head"><div><h1>Connection</h1><p>Access permissions and retrieval details.</p></div><div class="actions">${connected?`<button class="button" data-action="reload">${icon('refresh')}Refresh records</button><button class="button" data-action="disconnect">Disconnect</button>`:`<button class="button primary" data-action="connect" ${smartPending?'disabled':''}>${icon('link')}Connect to sandbox</button>`}</div></div><div class="connection-grid"><div class="panel"><div class="panel-head"><h2>SMART on FHIR · R4</h2></div><div class="panel-body"><dl class="definition"><dt>Launch type</dt><dd>Patient standalone · Public client</dd><dt>Authorization</dt><dd>Authorization code with S256 PKCE</dd><dt>Client ID</dt><dd><code>${CLIENT_ID}</code></dd><dt>Redirect URI</dt><dd><code>${e(new URL('index.html',location.href).href)}</code></dd><dt>Issuer (iss)</dt><dd><code>${e(ISS)}</code></dd><dt>Session</dt><dd>${connected?'Access token and patient context received':state.mode==='sample'?'Sample mode · No authorization performed':'Not connected'}</dd></dl><div class="divider"></div><h3 style="margin-bottom:12px">Requested permissions</h3><div class="scope-list">${SCOPES.map(s=>e(s)).join('<br>')}</div><p class="small-copy" style="margin-top:14px">Only patient context and read access to the five displayed resource types. No write, offline access, or identity scopes.</p>${connected?`<div class="divider"></div><h3 style="margin-bottom:12px">Granted permissions</h3><p class="scope-list">${state.granted?state.granted.split(/\s+/).map(e).join('<br>'):'The sandbox did not return a scope list. Each request still reports its result.'}</p>${state.granted&&scopeDifference(state.granted).length?'<div class="banner" style="margin-top:16px">Granted scopes differ from the request. Categories without read permission are marked unavailable.</div>':''}`:''}</div></div><div><section class="panel connection-help"><h2>Connecting a record</h2><ol class="help-list"><li>Choose a synthetic patient in the SMART sandbox.</li><li>Click Login. No personal account is needed.</li><li>Review the requested access and approve.</li><li>Return here to review retrieved records.</li></ol><p class="small-copy">Switch patient disconnects this app and clears its record and packet. It does not sign you out of the sandbox or revoke access. Reconnect to use the sandbox’s patient picker when offered.</p><p>The official sandbox simulates identity and permits open data access. PatientShare still requires its authorization-code and access-token exchange before making requests. This demonstrates the protocol, not production access enforcement.</p></section>${state.patient?`<section class="panel connection-help" style="margin-top:24px"><h2>Retrieval status</h2><p>${state.mode==='sample'?'Fictional local sample. These are not retrieval results.':'Each category loads independently, so one failed request won’t hide the others.'}</p><div class="status-row"><span>Patient</span><strong>${state.mode==='sample'?'Sample':'Retrieved'}</strong></div>${CATEGORIES.map(c=>`<div class="status-row"><span>${c.label}<br><code class="resource-type">${c.type}</code></span><strong style="text-align:right">${state.mode==='sample'?'Sample':e(categoryState(c))}</strong></div>`).join('')}</section>`:''}</div></div>`;
}
function modalMarkup() {
  if(modal==='privacy') return `<div class="modal-backdrop" data-backdrop><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-head"><h2 id="modal-title">About your data</h2><button class="close" data-action="close-modal" aria-label="Close">${icon('close')}</button></div><div class="modal-body"><h3>Synthetic records only</h3><p>PatientShare connects exclusively to the official SMART Health IT R4 sandbox. The fictional sample is stored locally and performs no SMART authorization or retrieval.</p><h3>Source information</h3><p>Records reflect the source as retrieved. Medication orders may be historical, and missing records don’t mean a condition or allergy is absent. Open a record to see its details.</p><h3>In your browser</h3><p>Records and packet selections stay in this page’s memory. The SMART client keeps authorization state, including the access token, in this tab’s session storage. Disconnect removes that state and clears records and selections. It does not revoke the sandbox token or sign you out of the sandbox. Reconnect to choose another synthetic patient when its picker is offered.</p><h3>Local exports</h3><p>There are no app analytics, advertising tools, or server record storage. The hosting service and sandbox have their own infrastructure logs. The interface font is served locally with the app. A downloaded summary is an unencrypted file; a printed summary goes through your browser and chosen printer.</p><p>No link is created by an export. The summary is not a SMART Health Link or an IPS document.</p><p>For demonstration only. Not a clinical record or medical advice.</p><button class="button" data-action="close-modal">Got it</button></div></section></div>`;
  const r=records().find(item=>item.key===modal);
  if(!r) return '';
  return `<div class="modal-backdrop" data-backdrop><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-head"><div><p class="eyebrow muted" style="margin-bottom:10px">${e(CATEGORIES.find(c=>c.key===r.category).label)}</p><h2 id="modal-title">${e(r.title)}</h2></div><button class="close" data-action="close-modal" aria-label="Close details">${icon('close')}</button></div><div class="modal-body"><dl class="definition">${r.details.map(d=>`<dt>${e(d.label)}</dt><dd>${e(d.value)}</dd>`).join('')}</dl><div class="divider"></div><p>Shown as recorded by the source. “Not recorded” means the field was missing. It does not confirm that an issue is absent or a treatment is current.</p><button class="button ${state.selected.has(r.key)?'':'primary'}" data-action="toggle-detail" data-key="${e(r.key)}">${state.selected.has(r.key)?'Remove from packet':'Include in packet'}</button><p class="small-copy" style="margin:20px 0 0">${state.mode==='sample'?'Fictional sample':`Source: ${e(r.raw.resourceType)} / ${e(r.raw.id || 'No identifier')}`}</p></div></section></div>`;
}
function printMarkup() {
  if(!state.patient) return '';
  const p=summarizePatient(state.patient);
  const prepared=new Intl.DateTimeFormat('en',{month:'short',day:'numeric',year:'numeric'}).format(new Date());
  const selected=selectedRecords();
  const article=r=>`<article><header><h3>${e(r.title)}</h3><p>${e(r.status)} · ${e(formatDate(r.date))}</p></header><dl>${r.details.map(d=>`<dt class="${d.label==='Value as recorded'?'source-value':''}">${e(d.label)}</dt><dd class="${d.label==='Value as recorded'?'source-value':''}">${e(d.value)}</dd>`).join('')}</dl></article>`;
  return `<header class="print-head"><img src="./mark.svg" alt=""><div><h1>PatientShare · Review summary</h1><p>${state.mode==='sample'?'Fictional sample preview':'SMART Health IT synthetic sandbox record'} · Prepared ${e(prepared)}</p></div></header>${state.identity?`<div class="print-patient"><h2>${e(p.name)}</h2><p>Birth date: ${e(p.dob)} · Administrative gender: ${e(p.gender)}</p></div>`:'<p class="print-patient">Patient header omitted by choice. Source record text is unchanged and may contain identifying details.</p>'}<div class="print-note">Selected by the patient for review. Synthetic demonstration data only. Not a complete record, clinical document, SMART Health Link, or IPS. Source entries may be historical. No medical advice.</div>${CATEGORIES.map(c=>{const items=selected.filter(r=>r.category===c.key).map(article);return items.length?`<section><table class="print-category"><thead><tr><th scope="col"><h2>${c.label}</h2></th></tr></thead><tbody>${items.map(item=>`<tr><td>${item}</td></tr>`).join('')}</tbody></table></section>`:''}).join('')}<p class="print-foot">Empty categories were not selected for this packet. Missing fields are labelled Not recorded. Nothing has been sent to a provider.</p>`;
}
function downloadSummary() {
  const patient=summarizePatient(state.patient);
  const lines=['PATIENTSHARE · REVIEW SUMMARY',state.mode==='sample'?'FICTIONAL SAMPLE PREVIEW':'SMART HEALTH IT SYNTHETIC SANDBOX RECORD',`Prepared: ${new Date().toISOString()}`,'','Synthetic demonstration data only. Not a complete record or a clinical document.','Not a SMART Health Link or IPS. No medical advice. Source entries may be historical.',''];
  if(state.identity) lines.push(`Patient: ${patient.name}`,`Birth date: ${patient.dob}`,`Administrative gender: ${patient.gender}`,'');
  else lines.push('Patient header omitted by choice. Source record text is unchanged and may contain identifying details.','');
  for(const c of CATEGORIES){const items=selectedRecords().filter(r=>r.category===c.key);if(!items.length)continue;lines.push(c.label.toUpperCase(),'');for(const r of items){lines.push(r.title,...r.details.map(d=>`  ${d.label}: ${d.value}`),'');}}
  lines.push('Only deliberately selected records are included. Missing fields: Not recorded.','Nothing has been sent to a provider. This is an unencrypted local file.');
  const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a'); link.href=url;link.download='PatientShare-review-summary.txt';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);announce('Your selected review summary was downloaded.');
}
let restorePrintTitle = null;
function printSummary() {
  if(restorePrintTitle) return;
  const title=document.title;
  const restore=()=>{document.title=title;window.removeEventListener('afterprint',restore);restorePrintTitle=null;};
  restorePrintTitle=restore;
  document.title='PatientShare review summary';
  window.addEventListener('afterprint',restore,{once:true});
  try { window.print(); }
  catch { restore(); announce('The print window could not be opened. You can download a text copy instead.'); }
}
function openModal(id,trigger){modalTrigger=trigger;modal=id;render();document.querySelector('.modal .close')?.focus();}
function closeModal(){const action=modalTrigger?.dataset?.action;const key=modalTrigger?.dataset?.key;modal=null;render();const candidates=[...document.querySelectorAll('[data-action]')];(candidates.find(el=>el.dataset.action===action&&el.dataset.key===key)||document.querySelector('main'))?.focus();}
function navigate(view) {state.view=view;state.search='';render();document.querySelector('#main')?.focus();window.scrollTo({top:0,behavior:'instant'});}
function reset(){
  connectionGeneration++;
  retrievalController?.abort();retrievalController=null;
  const ownedKey=clearSmartSession();
  if(smartPending&&ownedKey)abandonedSmartKeys.add(ownedKey);
  modal=null;modalTrigger=null;
  restorePrintTitle?.();
  state={view:'overview',mode:null,phase:'idle',patient:null,categories:{},selected:new Set(),expanded:new Set(),filter:'all',search:'',identity:false,error:'',client:null,granted:'',fetchedAt:null};
}
function readRequest(operation){
  const pending=operation();
  pendingReads.add(pending);
  return pending.finally(()=>pendingReads.delete(pending));
}
async function smartOperation(operation,generation){
  // Serialize SDK operations: an abandoned SDK result may still write its own session state.
  smartPending=true;
  try{return await operation();}
  finally{
    const abandoned=generation!==connectionGeneration;
    if(abandoned)clearSmartSession(abandonedSmartKeys);
    abandonedSmartKeys.clear();
    smartPending=false;
    if(abandoned)render();
  }
}
async function connect() {
  if(smartPending)return;
  reset();const generation=connectionGeneration;state.phase='loading';render();
  try {
    // A retired SDK request can clear session storage on 401. Drain it before a new launch.
    await Promise.allSettled([...pendingReads]);
    if(generation!==connectionGeneration)return;
    if(!window.FHIR?.oauth2) throw new Error('client');
    sessionStorage.setItem('patientshare.pending','true');
    // The official client discovers .well-known/smart-configuration and handles state + PKCE.
    await smartOperation(()=>window.FHIR.oauth2.authorize({clientId:CLIENT_ID,iss:ISS,redirectUri:new URL('index.html',location.href).href,scope:SCOPES.join(' '),pkceMode:'required'}),generation);
  } catch { if(generation!==connectionGeneration)return;clearSmartSession();state.phase='idle';state.error='The SMART sandbox could not be opened. Check your connection and allow tab session storage, then try again.';render(); }
}
async function loadLive(client){
  const generation=++connectionGeneration;
  retrievalController?.abort();retrievalController=new AbortController();
  const signal=retrievalController.signal;
  state.phase='loading';state.error='';state.mode='live';state.client=client;state.selected.clear();state.identity=false;state.categories={};render();
  try {
    const patientId=assertAuthorized(client);
    const patient=await readRequest(()=>fetchPatient(client,patientId,signal));
    if(generation!==connectionGeneration)return;
    state.patient=patient;state.granted=grantedScopes(client);render();
    const results=await Promise.all(CATEGORIES.map(async c=>[c.key,await readRequest(()=>fetchCategory(client,c.type,patientId,state.granted,signal))]));
    if(generation!==connectionGeneration)return;
    state.categories=Object.fromEntries(results);state.phase='ready';state.fetchedAt=new Date();sessionStorage.removeItem('patientshare.pending');
    history.replaceState(null,'',new URL('index.html',location.href).pathname);
    render();announce('Your sandbox record is ready to review.');
  } catch {if(generation!==connectionGeneration)return;reset();state.error='The sandbox did not return a usable authorized patient session. This can happen if access is declined, the connection expires, or the sandbox is unavailable. Connect again to choose a patient.';render();}
}
function sample(){reset();state.mode='sample';state.phase='ready';state.patient=SAMPLE_PATIENT;state.categories=Object.fromEntries(CATEGORIES.map(c=>[c.key,{state:'ready',records:SAMPLE_RESOURCES.filter(r=>r.resourceType===c.type),partial:false}]));navigate('overview');announce('Fictional sample preview opened. No authorization was performed.');}
app.addEventListener('click',async event=>{
  if(event.target.matches('[data-backdrop]')){closeModal();return;}
  const target=event.target.closest('[data-action]');if(!target)return;
  const action=target.dataset.action;
  if(action==='navigate')navigate(target.dataset.view);
  if(action==='connect')await connect();
  if(action==='sample')sample();
  if(action==='category'){state.filter=target.dataset.category;navigate('records');}
  if(action==='filter'){state.filter=target.dataset.category;render();document.querySelector(`[data-action="filter"][data-category="${state.filter}"]`)?.focus();}
  if(action==='toggle-group'){const key=target.dataset.group;if(state.expanded.has(key))state.expanded.delete(key);else state.expanded.add(key);render();document.querySelector(`[data-action="toggle-group"][data-group="${CSS.escape(key)}"]`)?.focus({preventScroll:true});}
  if(action==='detail')openModal(target.dataset.key,target);
  if(action==='privacy')openModal('privacy',target);
  if(action==='close-modal')closeModal();
  if(action==='remove'||action==='toggle-detail'){const key=target.dataset.key;if(action==='toggle-detail'&&!state.selected.has(key))state.selected.add(key);else state.selected.delete(key);render();announce(`${state.selected.size} records selected.`);if(modal)document.querySelector('[data-action="toggle-detail"]')?.focus();}
  if(action==='clear-selection'){state.selected.clear();render();announce('All records removed from the packet.');}
  if(action==='download'&&state.selected.size)downloadSummary();
  if(action==='print'&&state.selected.size)printSummary();
  if(action==='clear-search'){state.search='';render();document.querySelector('#record-search')?.focus();}
  if(action==='disconnect'){reset();navigate('connection');announce('Disconnected from PatientShare. Records and selections cleared. Connect to choose a synthetic patient. Sandbox sign-in is unchanged.');}
  if(action==='reload'&&state.client)await loadLive(state.client);
  if(action==='retry'&&state.client){
    const category=CATEGORIES.find(c=>c.key===target.dataset.category);
    const generation=connectionGeneration,client=state.client;
    target.disabled=true;target.textContent='Retrieving…';
    try {
      const patientId=assertAuthorized(client);
      const result=await readRequest(()=>fetchCategory(client,category.type,patientId,state.granted,retrievalController?.signal));
      if(generation!==connectionGeneration||state.client!==client)return;
      state.categories[category.key]=result;render();announce(`${category.label}: ${categoryState(category)}`);
    } catch {
      if(generation!==connectionGeneration)return;
      reset();state.error='Your sandbox session is no longer usable. Connect again to review a patient.';render();
    }
  }
});
app.addEventListener('change',event=>{
  if(event.target.matches('[data-select]')){const key=event.target.dataset.select;if(event.target.checked)state.selected.add(key);else state.selected.delete(key);render();document.querySelector(`[data-select="${CSS.escape(key)}"]`)?.focus();announce(`${state.selected.size} records selected.`);}
  if(event.target.id==='include-identity'){state.identity=event.target.checked;render();document.querySelector('#include-identity')?.focus();}
});
app.addEventListener('input',event=>{
  if(event.target.id==='record-search'){const start=event.target.selectionStart;state.search=event.target.value;render();const input=document.querySelector('#record-search');input?.focus();if(start!==null)input?.setSelectionRange(start,start);}
});
document.addEventListener('keydown',event=>{
  if(!modal)return;
  if(event.key==='Escape'){closeModal();return;}
  if(event.key==='Tab'){const elements=[...document.querySelectorAll('.modal button,.modal a,.modal input,[tabindex="0"]')].filter(el=>!el.disabled);const first=elements[0],last=elements.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}}
});
const startupGeneration=connectionGeneration;
render();
if(!window.FHIR) await new Promise(resolve=>window.addEventListener('load',resolve,{once:true}));
if(startupGeneration===connectionGeneration)try{
  const params=new URLSearchParams(location.search);
  const hasCallback=params.has('code')||params.has('state')||params.has('error');
  const hasSession=sessionStorage.getItem('SMART_KEY');
  if(hasCallback||hasSession){state.phase='loading';render();const client=await smartOperation(()=>window.FHIR.oauth2.ready(),startupGeneration);if(startupGeneration===connectionGeneration)await loadLive(client);}
  else if(sessionStorage.getItem('patientshare.pending')){clearSmartSession();state.error='Authorization was not completed. Connect again when you’re ready.';render();}
}catch{if(startupGeneration===connectionGeneration){clearSmartSession();history.replaceState(null,'',new URL('index.html',location.href).pathname);state.phase='idle';state.error='Authorization was declined or could not be completed. No patient record has been loaded. Connect again to try the sandbox.';render();}}
