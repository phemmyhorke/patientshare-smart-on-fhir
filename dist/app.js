import { ISS, CLIENT_ID, SCOPES, CATEGORIES } from './config.js';
import { normalizeResource, summarizePatient, formatDate, packetRecords } from './model.js';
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
let state = { view:'overview', mode:null, phase:'idle', patient:null, categories:{}, selected:new Set(), filter:'all', search:'', identity:false, error:'', client:null, granted:'', fetchedAt:null };
let modal = null;
let modalTrigger = null;
let connectionGeneration = 0;
const records = () => CATEGORIES.flatMap(c => (state.categories[c.key]?.records || []).map(normalizeResource).filter(Boolean));
const selectedRecords = () => packetRecords(records(), state.selected);
const isConnected = () => state.mode === 'live' && state.phase === 'ready';
const announce = message => { document.querySelector('#announcer').textContent = message; };

function navigation() {
  const items = [['overview','grid','Overview'],['records','record','Health record'],['packet','share','Review packet'],['connection','link','Connection']];
  return items.map(([id,img,label]) => `<button data-action="navigate" data-view="${id}" class="${state.view===id?'active':''}" ${state.view===id?'aria-current="page"':''}>${icon(img)}<span>${label}</span>${id==='packet'&&state.selected.size?`<span class="count">${state.selected.size}</span>`:''}</button>`).join('');
}
function sourcePill() {
  return state.mode==='sample'?'<span class="pill sample">Sample preview</span>':isConnected()?'<span class="pill">SMART sandbox connected</span>':'<span class="pill">Synthetic data only</span>';
}
function render() {
  const summary = state.patient ? summarizePatient(state.patient) : null;
  const viewName = {overview:'Overview',records:'Health record',packet:'Review packet',connection:'Connection'}[state.view];
  app.innerHTML = `<div class="shell"><aside class="sidebar"><a class="brand" href="./" aria-label="PatientShare home"><img src="./mark.svg" alt="">PatientShare</a><div class="sidebar-label">Your workspace</div><nav class="nav" aria-label="Main navigation">${navigation()}</nav><div class="sidebar-bottom"><div class="sandbox-note"><strong>Built for your review</strong>You choose the records to include. Nothing is sent to a provider.</div><div class="sidebar-footer">HL7 Break the Code project<br>Femi Oke · Sandbox edition</div></div></aside><div class="workspace"><header class="topbar"><div class="breadcrumb"><span class="path-home muted">Your workspace</span><span class="path-sep muted">/</span><span>${viewName}</span></div><div class="topbar-right">${sourcePill()}${summary?`<div class="avatar" aria-hidden="true">${e(summary.initials)}</div>`:''}</div></header><main id="main" tabindex="-1">${state.error?`<div role="alert" class="banner error"><strong>We couldn’t complete that connection</strong>${e(state.error)} <button class="text-button" data-action="connect">Connect again</button></div>`:''}${state.mode==='sample'?`<div class="banner"><strong>You’re exploring a fictional sample.</strong>This preview did not use SMART authorization or retrieve records. <button class="text-button" data-action="connect">Connect to the sandbox</button> to try the working flow.</div>`:''}${state.phase==='loading'?loading():content()}<footer class="footer"><span>Synthetic sandbox data. For demonstration only.<br>Not a clinical record or medical advice.</span><span><button data-action="privacy">About your data</button><br>PatientShare · v0.1.1</span></footer></main></div></div>${modal?modalMarkup():''}<div class="print-area">${printMarkup()}</div>`;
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
  return `<div class="page-head"><div><div class="eyebrow muted" style="margin-bottom:12px">A little clarity. More control.</div><h1>Your health, in your hands.</h1><p>Understand your record. Choose what comes with you.</p></div></div><section class="welcome"><div><div class="eyebrow">The patient comes first</div><h2>A clearer picture.<br>A more prepared conversation.</h2><p>Bring your health information together in one calm space, then build a review packet around what matters to you.</p><button class="button" data-action="connect">${icon('link')}Connect a sandbox record</button></div><div class="welcome-art" aria-hidden="true"><div class="record-stack">${icon('record')}<b>Your health record</b><span>Reviewed by you</span><div class="mini-line"></div><div class="mini-line short"></div><div class="mini-line"></div></div></div></section><div class="landing-grid"><section class="panel connect-panel"><h2>One record. Your choices.</h2><p>Review medications, allergies, conditions, and results from a synthetic patient record.</p><ul class="connect-list"><li>${icon('check')}<span><strong>Connect with SMART on FHIR</strong><br>Choose a sandbox patient and approve read-only access.</span></li><li>${icon('check')}<span><strong>Make sense of the source</strong><br>See recorded values, dates, and missing information clearly.</span></li><li>${icon('check')}<span><strong>Prepare a review packet</strong><br>Select individual records, then review and download a summary.</span></li></ul><button class="text-button" data-action="sample">Explore a fictional sample</button></section><section class="panel connect-panel"><div class="category-icon" style="margin-bottom:20px">${icon('shield')}</div><h2>A safe place to explore</h2><p>PatientShare is a learning project connected only to the official SMART Health IT R4 sandbox. No personal health information is needed.</p><div class="intro-note"><strong>What to expect</strong><p>The sandbox opens a patient selector and permission screen. Choose a synthetic patient, click Login, then approve access. You don’t need a personal account.</p></div><button class="text-button" data-action="navigate" data-view="connection" style="margin-top:18px">View connection details</button></section></div>`;
}
function patientCard() {
  const p = summarizePatient(state.patient);
  return `<section class="panel patient-card" aria-label="Selected patient"><div class="patient-avatar" aria-hidden="true">${e(p.initials)}</div><div><h2 class="patient-name">${e(p.name)}</h2><div class="patient-meta"><span>Born ${e(p.dob)}</span><span>Administrative gender: ${e(p.gender)}</span></div></div><div class="patient-status">${sourcePill()}<p>${state.mode==='live'?`Retrieved ${e(state.fetchedAt?.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}))}`:'Fictional records for exploring the interface'}</p></div></section>`;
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
  return `<div class="page-head"><div><h1>Your health overview</h1><p>A view of the information in your selected record.</p></div><div class="actions"><button class="button" data-action="navigate" data-view="records">${icon('record')}Explore health record</button></div></div>${patientCard()}<div class="overview-grid"><div><div class="section-heading"><h2>Inside your record</h2><span class="small-copy">Four areas to review</span></div><div class="category-grid">${CATEGORIES.map(c=>`<button class="panel category-card" data-action="category" data-category="${c.key}"><div class="category-top"><span class="category-icon">${icon(c.icon)}</span><span class="category-number">${state.categories[c.key]?.state==='ready'?`${state.categories[c.key].records.length}${state.categories[c.key].partial?'+':''}`:'—'}</span></div><h3>${c.label}</h3><p>${e(categoryState(c))}</p></button>`).join('')}</div><div class="source-note">${icon('info')}<span>Records reflect the source as retrieved. Medication orders may be historical, and missing records don’t mean a condition or allergy is absent. Open a record to see its details.</span></div></div><aside class="panel aside-card" style="margin-top:65px">${icon('share')}<h2>Take the relevant<br>details with you.</h2><p>A visit starts with your story. Choose individual records to prepare a concise summary for your own review.</p><button class="button primary" data-action="navigate" data-view="records">Choose records</button><div class="aside-foot">Selections start empty. You stay in control of every item in your packet.</div></aside></div>`;
}
function recordView() {
  const visible=records().filter(r=>(state.filter==='all'||r.category===state.filter)&&`${r.title} ${r.subtitle} ${r.status}`.toLowerCase().includes(state.search.toLowerCase()));
  return `<div class="page-head"><div><h1>A closer look at your record</h1><p>Open a record for details. Select only what you want in your packet.</p></div></div><div class="tabs" role="group" aria-label="Filter records"><button class="tab ${state.filter==='all'?'active':''}" data-action="filter" data-category="all" aria-pressed="${state.filter==='all'}">All records</button>${CATEGORIES.map(c=>`<button class="tab ${state.filter===c.key?'active':''}" data-action="filter" data-category="${c.key}" aria-pressed="${state.filter===c.key}">${c.label}</button>`).join('')}</div><div class="toolbar"><input class="search" id="record-search" type="search" placeholder="Search your records" aria-label="Search your records" value="${e(state.search)}"><div class="small-copy">${visible.length} shown · ${state.selected.size} selected</div></div>${CATEGORIES.filter(c=>state.filter==='all'||state.filter===c.key).map(c=>categoryRecords(c,visible.filter(r=>r.category===c.key))).join('')}${!visible.length&&state.search?`<div class="panel empty"><h2>No records match your search</h2><p>Try a different name, result, or status.</p><button class="button" data-action="clear-search">Clear search</button></div>`:''}<div class="selection-bar"><p><strong>${state.selected.size} ${state.selected.size===1?'record':'records'} selected</strong><br>Nothing is shared automatically.</p><button class="button" data-action="navigate" data-view="packet">Review your packet</button></div>`;
}
function categoryRecords(c,visible) {
  const data=state.categories[c.key];
  if (!data) return '';
  if (!visible.length && state.search && !['unavailable','failed'].includes(data.state)) return '';
  return `<section aria-label="${c.label}" style="margin-bottom:26px"><div class="section-heading"><h2>${c.label}</h2><span class="small-copy">${e(categoryState(c))}</span></div>${data.partial?'<div class="banner">Showing the first five pages. More records may be available in the sandbox. This is not a complete record.</div>':''}${['unavailable','failed'].includes(data.state)?`<div class="panel empty"><h3>${data.state==='failed'?'We couldn’t retrieve these records':'These records are unavailable'}</h3><p>${e(data.message)}</p>${isConnected()?`<button class="button small" data-action="retry" data-category="${c.key}">${icon('refresh')}Try again</button>`:''}</div>`:data.state==='empty'?`<div class="panel empty"><h3>No ${c.label.toLowerCase()} returned</h3><p>${e(data.message)}</p></div>`:`<div class="record-list">${visible.map(recordRow).join('')}</div>`}</section>`;
}
function recordRow(r) {
  return `<article class="panel record-row"><input class="selectbox" type="checkbox" data-select="${e(r.key)}" aria-label="Include ${e(r.title)} in review packet" ${state.selected.has(r.key)?'checked':''}><div class="record-main"><button class="record-title" data-action="detail" data-key="${e(r.key)}">${e(r.title)}</button><p class="record-subtitle">${e(r.subtitle)}</p><div class="record-bottom"><span class="tag">${e(r.status)}</span><span>${e(formatDate(r.date))}</span></div></div></article>`;
}
function packetView() {
  const selected=selectedRecords();
  return `<div class="page-head"><div><h1>Your review packet</h1><p>A summary of the records you chose. Take a moment to check every item.</p></div><div class="actions"><button class="button" data-action="navigate" data-view="records">Edit selections</button></div></div>${!selected.length?`<div class="panel empty" style="padding:70px 25px"><div class="category-icon" style="margin:0 auto 20px">${icon('share')}</div><h2>Start with what matters to you</h2><p>Your packet is empty. Choose individual records from your health record to create a summary.</p><button class="button primary" data-action="navigate" data-view="records">Choose records</button></div>`:`<div class="packet-grid"><div class="panel">${CATEGORIES.map(c=>{const subset=selected.filter(r=>r.category===c.key);return subset.length?`<section class="packet-category"><h2>${c.label} <span class="muted" style="font-size:.9rem">(${subset.length})</span></h2>${subset.map(r=>`<article class="packet-item"><div><strong>${e(r.title)}</strong><p>${e(r.subtitle)}</p><p>${e(r.status)} · ${e(formatDate(r.date))}</p></div><button class="remove" data-action="remove" data-key="${e(r.key)}" aria-label="Remove ${e(r.title)}">Remove</button></article>`).join('')}</section>`:''}).join('')}</div><aside class="panel packet-summary"><h2>${selected.length} ${selected.length===1?'record':'records'}, chosen by you</h2><label><input class="selectbox" type="checkbox" id="include-identity" ${state.identity?'checked':''}><span>Include a patient header with name, birth date, and administrative gender</span></label><div class="divider"></div><button class="button primary" data-action="download">${icon('download')}Download summary</button><button class="button" data-action="print">${icon('print')}Print summary</button><p>Omitting the patient header does not de-identify source text or notes.</p><p>This is a local, unencrypted summary for your review. Downloading creates a file on this device. Printing may use a connected printer.</p><p>No link is created and nothing is sent to a provider. This is not a SMART Health Link or an IPS document.</p><button class="text-button" data-action="clear-selection">Clear all selections</button></aside></div>`}`;
}
function connectionView() {
  const connected=isConnected();
  return `<div class="page-head"><div><h1>Your sandbox connection</h1><p>Clear settings, explicit permissions, and a record of what loaded.</p></div><div class="actions">${connected?`<button class="button" data-action="reload">${icon('refresh')}Refresh records</button><button class="button" data-action="disconnect">Disconnect</button>`:`<button class="button primary" data-action="connect">${icon('link')}Connect to sandbox</button>`}</div></div><div class="connection-grid"><div class="panel"><div class="panel-head"><h2>SMART on FHIR · R4</h2>${sourcePill()}</div><div class="panel-body"><dl class="definition"><dt>Launch type</dt><dd>Patient standalone · Public client</dd><dt>Authorization</dt><dd>Authorization code with S256 PKCE</dd><dt>Client ID</dt><dd><code>${CLIENT_ID}</code></dd><dt>Redirect URI</dt><dd><code>${e(new URL('index.html',location.href).href)}</code></dd><dt>Issuer (iss)</dt><dd><code>${e(ISS)}</code></dd><dt>Session</dt><dd>${connected?'Access token and patient context received':state.mode==='sample'?'Sample mode · No authorization performed':'Not connected'}</dd></dl><div class="divider"></div><h3 style="margin-bottom:12px">Requested permissions</h3><div class="scope-list">${SCOPES.map(s=>e(s)).join('<br>')}</div><p class="small-copy" style="margin-top:14px">Only patient context and read access to the five displayed resource types. No write, offline access, or identity scopes.</p>${connected?`<div class="divider"></div><h3 style="margin-bottom:12px">Granted permissions</h3><p class="scope-list">${state.granted?state.granted.split(/\s+/).map(e).join('<br>'):'The sandbox did not return a scope list. Each request still reports its result.'}</p>${state.granted&&scopeDifference(state.granted).length?'<div class="banner" style="margin-top:16px">Granted scopes differ from the request. Categories without read permission are marked unavailable.</div>':''}`:''}</div></div><div><section class="panel connection-help"><h2>What happens when you connect</h2><ol class="help-list"><li>Choose a synthetic patient in the SMART sandbox.</li><li>Click Login. No personal account is needed.</li><li>Review the requested access and approve.</li><li>Return here to review retrieved records.</li></ol><p>The official sandbox simulates identity and permits open data access. PatientShare still requires its authorization-code and access-token exchange before making requests. This demonstrates the protocol, not production access enforcement.</p></section>${state.patient?`<section class="panel connection-help" style="margin-top:24px"><h2>Retrieval status</h2><p>${state.mode==='sample'?'Fictional local sample. These are not retrieval results.':'Each category loads independently, so one failed request won’t hide the others.'}</p><div class="status-row"><span>Patient</span><strong>${state.mode==='sample'?'Sample':'Retrieved'}</strong></div>${CATEGORIES.map(c=>`<div class="status-row"><span>${c.label}<br><code class="resource-type">${c.type}</code></span><strong style="text-align:right">${state.mode==='sample'?'Sample':e(categoryState(c))}</strong></div>`).join('')}</section>`:''}</div></div>`;
}
function modalMarkup() {
  if(modal==='privacy') return `<div class="modal-backdrop" data-backdrop><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-head"><h2 id="modal-title">About your data</h2><button class="close" data-action="close-modal" aria-label="Close">${icon('close')}</button></div><div class="modal-body"><p>Use synthetic records only. PatientShare connects exclusively to the official SMART Health IT R4 sandbox. Sample preview records are fictional and are labelled separately.</p><p>Records and packet selections stay in this page’s memory. The SMART client keeps authorization state, including the access token, in this tab’s session storage. Disconnect removes that state and clears records and selections. It does not revoke the sandbox token upstream.</p><p>There are no app analytics, advertising tools, or server record storage. The hosting service and sandbox have their own infrastructure logs. The interface font is served locally with the app. A downloaded summary is an unencrypted file; a printed summary goes through your browser and chosen printer.</p><p>This project does not provide medical advice or make clinical, privacy compliance, or production security claims.</p><button class="button" data-action="close-modal">Got it</button></div></section></div>`;
  const r=records().find(item=>item.key===modal);
  if(!r) return '';
  return `<div class="modal-backdrop" data-backdrop><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-head"><div><p class="eyebrow muted" style="margin-bottom:10px">${e(CATEGORIES.find(c=>c.key===r.category).label)}</p><h2 id="modal-title">${e(r.title)}</h2></div><button class="close" data-action="close-modal" aria-label="Close details">${icon('close')}</button></div><div class="modal-body"><dl class="definition">${r.details.map(d=>`<dt>${e(d.label)}</dt><dd>${e(d.value)}</dd>`).join('')}</dl><div class="divider"></div><p>Shown as recorded by the source. “Not recorded” means the field was missing. It does not confirm that an issue is absent or a treatment is current.</p><button class="button ${state.selected.has(r.key)?'':'primary'}" data-action="toggle-detail" data-key="${e(r.key)}">${state.selected.has(r.key)?'Remove from packet':'Include in packet'}</button><p class="small-copy" style="margin:20px 0 0">${state.mode==='sample'?'Fictional sample':`Source: ${e(r.raw.resourceType)} / ${e(r.raw.id || 'No identifier')}`}</p></div></section></div>`;
}
function printMarkup() {
  if(!state.patient) return '';
  const p=summarizePatient(state.patient);
  return `<h1>PatientShare · Review summary</h1><p>${state.mode==='sample'?'Fictional sample preview':'SMART Health IT synthetic sandbox record'} · Prepared ${e(new Date().toLocaleDateString())}</p><div class="print-note">Selected by the patient for review. Synthetic demonstration data only. Not a complete record, clinical document, SMART Health Link, or IPS. Source entries may be historical. No medical advice.</div>${state.identity?`<h2>${e(p.name)}</h2><p>Birth date: ${e(p.dob)} · Administrative gender: ${e(p.gender)}</p>`:'<p>Patient header omitted by choice. Source record text is unchanged and may contain identifying details.</p>'}${CATEGORIES.map(c=>{const items=selectedRecords().filter(r=>r.category===c.key);return items.length?`<h2>${c.label}</h2>${items.map(r=>`<article><strong>${e(r.title)}</strong><ul>${r.details.map(d=>`<li>${e(d.label)}: ${e(d.value)}</li>`).join('')}</ul></article>`).join('')}`:''}).join('')}<p>Empty categories were not selected for this packet. Missing fields are labelled Not recorded. Nothing has been sent to a provider.</p>`;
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
function openModal(id,trigger){modalTrigger=trigger;modal=id;render();document.querySelector('.modal .close')?.focus();}
function closeModal(){const action=modalTrigger?.dataset?.action;const key=modalTrigger?.dataset?.key;modal=null;render();const candidates=[...document.querySelectorAll('[data-action]')];(candidates.find(el=>el.dataset.action===action&&el.dataset.key===key)||document.querySelector('main'))?.focus();}
function navigate(view) {state.view=view;state.search='';render();document.querySelector('#main')?.focus();window.scrollTo({top:0,behavior:'instant'});}
function reset(){connectionGeneration++;clearSmartSession();state={...state,mode:null,phase:'idle',patient:null,categories:{},selected:new Set(),identity:false,error:'',client:null,granted:'',fetchedAt:null};}
async function connect() {
  reset();state.phase='loading';render();
  try {
    if(!window.FHIR?.oauth2) throw new Error('client');
    sessionStorage.setItem('patientshare.pending','true');
    // The official client discovers .well-known/smart-configuration and handles state + PKCE.
    await window.FHIR.oauth2.authorize({clientId:CLIENT_ID,iss:ISS,redirectUri:new URL('index.html',location.href).href,scope:SCOPES.join(' '),pkceMode:'required'});
  } catch { clearSmartSession();state.phase='idle';state.error='The SMART sandbox could not be opened. Check your connection and allow tab session storage, then try again.';render(); }
}
async function loadLive(client){
  const generation=++connectionGeneration;
  state.phase='loading';state.error='';state.mode='live';state.client=client;state.selected.clear();state.identity=false;state.categories={};render();
  try {
    const patientId=assertAuthorized(client);
    const patient=await fetchPatient(client,patientId);
    if(generation!==connectionGeneration)return;
    state.patient=patient;state.granted=grantedScopes(client);render();
    const results=await Promise.all(CATEGORIES.map(async c=>[c.key,await fetchCategory(client,c.type,patientId,state.granted)]));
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
  if(action==='detail')openModal(target.dataset.key,target);
  if(action==='privacy')openModal('privacy',target);
  if(action==='close-modal')closeModal();
  if(action==='remove'||action==='toggle-detail'){const key=target.dataset.key;if(action==='toggle-detail'&&!state.selected.has(key))state.selected.add(key);else state.selected.delete(key);render();announce(`${state.selected.size} records selected.`);if(modal)document.querySelector('[data-action="toggle-detail"]')?.focus();}
  if(action==='clear-selection'){state.selected.clear();render();announce('All records removed from the packet.');}
  if(action==='download'&&state.selected.size)downloadSummary();
  if(action==='print'&&state.selected.size)window.print();
  if(action==='clear-search'){state.search='';render();document.querySelector('#record-search')?.focus();}
  if(action==='disconnect'){reset();navigate('overview');announce('Disconnected. Records and selections cleared from this page.');}
  if(action==='reload'&&state.client)await loadLive(state.client);
  if(action==='retry'&&state.client){
    const category=CATEGORIES.find(c=>c.key===target.dataset.category);
    const generation=connectionGeneration,client=state.client;
    target.disabled=true;target.textContent='Retrieving…';
    try {
      const patientId=assertAuthorized(client);
      const result=await fetchCategory(client,category.type,patientId,state.granted);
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
render();
if(!window.FHIR) await new Promise(resolve=>window.addEventListener('load',resolve,{once:true}));
try{
  const params=new URLSearchParams(location.search);
  const hasCallback=params.has('code')||params.has('state')||params.has('error');
  const hasSession=sessionStorage.getItem('SMART_KEY');
  if(hasCallback||hasSession){state.phase='loading';render();await loadLive(await window.FHIR.oauth2.ready());}
  else if(sessionStorage.getItem('patientshare.pending')){clearSmartSession();state.error='Authorization was not completed. Connect again when you’re ready.';render();}
}catch{clearSmartSession();history.replaceState(null,'',new URL('index.html',location.href).pathname);state.phase='idle';state.error='Authorization was declined or could not be completed. No patient record has been loaded. Connect again to try the sandbox.';render();}
