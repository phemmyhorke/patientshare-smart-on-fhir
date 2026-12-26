import test from 'node:test';
import assert from 'node:assert/strict';
import { ISS, MAX_PAGES } from '../dist/config.js';
import { assertAuthorized, fetchCategory, fetchPatient, errorState, scopeDifference, withRequestTimeout } from '../dist/connection.js';
const patientId = 'test-patient';
const makeClient = (values={}) => ({patient:{id:patientId}, getState:key=>({'serverUrl':ISS,'tokenResponse.access_token':'test-only-placeholder','expiresAt':Date.now()/1000+300,...values})[key]});
const bundle = (entries=[],next) => ({resourceType:'Bundle',type:'searchset',entry:entries.map(resource=>({resource})),link:next?[{relation:'next',url:next}]:[]});
const med = id => ({resourceType:'MedicationRequest',id,subject:{reference:`Patient/${patientId}`}});
test('authorization requires the intended issuer, actual token and patient context',()=>{
 assert.equal(assertAuthorized(makeClient()),patientId);
 assert.throws(()=>assertAuthorized(makeClient({'tokenResponse.access_token':''})),/access token/);
 assert.throws(()=>assertAuthorized(makeClient({'serverUrl':'https://example.test/fhir'})),/Unexpected/);
 assert.throws(()=>assertAuthorized(makeClient({'expiresAt':Date.now()/1000-1})),/expired/);
 assert.throws(()=>assertAuthorized({...makeClient(),patient:{id:'../other'}}),/patient context/);
});
test('missing grant prevents request instead of relying on open sandbox data',async()=>{
 const result=await fetchCategory({request:()=>assert.fail('should not fetch')},'MedicationRequest',patientId,'launch/patient patient/Patient.read');
 assert.equal(result.state,'unavailable');
});
test('patient searches are scoped, paginated and filter wrong patients',async()=>{
 const calls=[];const client={request:async options=>{calls.push(options.url);return calls.length===1?bundle([med('one'),{...med('wrong'),subject:{reference:'Patient/other'}}],`${ISS}/MedicationRequest?page=2`):bundle([med('one'),med('two')]);}};
 const result=await fetchCategory(client,'MedicationRequest',patientId,'patient/MedicationRequest.read');
 assert.equal(result.state,'ready');assert.equal(result.records.length,2);assert.equal(result.pages,2);assert.equal(result.partial,false);
 assert.match(calls[0],/patient=test-patient/);
});
test('pagination never sends access to an unexpected host',async()=>{
 let calls=0;const result=await fetchCategory({request:async()=>{calls++;return bundle([med('one')],'https://other.example/fhir/next');}},'MedicationRequest',patientId,'patient/MedicationRequest.read');
 assert.equal(calls,1);assert.equal(result.state,'failed');assert.equal(result.records.length,0);
});
test('page cap marks limited results as partial',async()=>{
 let calls=0;const result=await fetchCategory({request:async()=>{calls++;return bundle([med(String(calls))],`${ISS}/MedicationRequest?page=${calls+1}`);}},'MedicationRequest',patientId,'patient/MedicationRequest.read');
 assert.equal(calls,MAX_PAGES);assert.equal(result.partial,true);assert.equal(result.records.length,MAX_PAGES);
});
test('empty, denied, unavailable and failed states stay distinct',async()=>{
 assert.equal((await fetchCategory({request:async()=>bundle()},'Condition',patientId,'patient/Condition.read')).state,'empty');
 assert.equal(errorState({status:403}).state,'unavailable');assert.equal(errorState({status:404}).state,'unavailable');assert.equal(errorState({status:500}).state,'failed');assert.equal(errorState(new Error('sensitive body')).message.includes('sensitive'),false);
 const invalid=await fetchCategory({request:async()=>({resourceType:'OperationOutcome'})},'Condition',patientId,'patient/Condition.read');assert.equal(invalid.state,'failed');
});
test('patient identity must match the authorized context',async()=>{
 await assert.rejects(()=>fetchPatient({getState:()=>'',request:async()=>({resourceType:'Patient',id:'other'})},patientId),/different patient/);
});
test('granted scopes are compared explicitly',()=>{
 assert.deepEqual(scopeDifference('launch/patient patient/Patient.read'),['patient/MedicationRequest.read','patient/AllergyIntolerance.read','patient/Condition.read','patient/Observation.read']);
});

test('a stalled request times out and aborts without blocking other categories',async()=>{let signal;await assert.rejects(()=>withRequestTimeout(s=>{signal=s;return new Promise(()=>{});},5),/timed out/);assert.equal(signal.aborted,true);});

test('explicitly missing Patient permission prevents demographics retrieval',async()=>{await assert.rejects(()=>fetchPatient({getState:()=> 'launch/patient',request:()=>assert.fail('should not fetch')},patientId),/permission/);});
test('pagination accepts the sandbox base-path link but not a sibling path',async()=>{
 const run=async next=>{let calls=0;const result=await fetchCategory({request:async()=>{calls++;return calls===1?bundle([med('one')],next):bundle([med('two')]);}},'MedicationRequest',patientId,'patient/MedicationRequest.read');return [calls,result.state,result.records.length];};
 assert.deepEqual(await run(`${ISS}?_getpages=abc&_getpagesoffset=100&_count=100`),[2,'ready',2]);
 assert.deepEqual(await run(`${ISS}-other?_getpages=abc`),[1,'failed',0]);
 assert.deepEqual(await run(`${ISS}/../?_getpages=abc`),[1,'failed',0]);
});
