import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeResource, summarizePatient, formatDate, packetRecords, codeLabel } from '../dist/model.js';
import { SAMPLE_PATIENT, SAMPLE_RESOURCES } from '../dist/sample.js';

test('sample fixtures normalize every supported resource and retain source', () => {
  const records = SAMPLE_RESOURCES.map(normalizeResource);
  assert.equal(records.length, 10);
  assert.ok(records.every(record => record && record.title && record.details.length));
  assert.equal(new Set(records.map(record => record.key)).size, records.length);
  assert.equal(records[0].raw, SAMPLE_RESOURCES[0]);
  assert.equal(records.filter(record => record.category === 'medications').length, 2);
});

test('missing source values are explicitly not recorded, not clinical negatives', () => {
  const allergy = normalizeResource({ resourceType: 'AllergyIntolerance', id: 'missing' });
  assert.equal(allergy.title, 'Not recorded');
  assert.equal(allergy.status, 'Not recorded');
  assert.equal(allergy.subtitle, 'Reaction not recorded');
  assert.equal(allergy.details.find(detail => detail.label === 'Verification').value, 'Not recorded');
  assert.equal(normalizeResource({ resourceType: 'Procedure' }), null);
  assert.equal(normalizeResource(null), null);
});

test('quantity zero and boolean false remain valid observation values', () => {
  assert.equal(normalizeResource({ resourceType: 'Observation', id: 'zero', valueQuantity: { value: 0, unit: 'mg' } }).subtitle, '0 mg');
  assert.equal(normalizeResource({ resourceType: 'Observation', id: 'false', valueBoolean: false }).subtitle, 'No');
  assert.equal(normalizeResource({ resourceType: 'Observation', id: 'int', valueInteger: 0 }).subtitle, '0');
});

test('blood pressure component values retain labels and units', () => {
  const bp = normalizeResource(SAMPLE_RESOURCES.find(resource => resource.id === 'sample-observation-bp'));
  assert.match(bp.subtitle, /Systolic blood pressure: 118 mmHg/);
  assert.match(bp.subtitle, /Diastolic blood pressure: 76 mmHg/);
  assert.equal(bp.status, 'Final');
});

test('dates preserve FHIR partial precision and local calendar day', () => {
  assert.equal(formatDate('1987-06-12'), 'Jun 12, 1987');
  assert.equal(formatDate('2026-11-18T23:45:00-06:00'), 'Nov 18, 2026');
  assert.equal(formatDate('2022-09'), 'September 2022');
  assert.equal(formatDate('2022'), '2022');
  assert.equal(formatDate('2026-02-30'), 'Not recorded');
  assert.equal(formatDate('2026-13'), 'Not recorded');
  assert.equal(formatDate('bad'), 'Not recorded');
  assert.equal(formatDate('2026-11-18Tbad'), 'Not recorded');
  assert.equal(formatDate(), 'Not recorded');
});

test('patient summary prefers official name and avoids extra demographic disclosure', () => {
  const summary = summarizePatient({ ...SAMPLE_PATIENT, telecom: [{ value: 'private' }], name: [{ use: 'nickname', text: 'A' }, ...SAMPLE_PATIENT.name] });
  assert.equal(summary.name, 'Alex Bennett');
  assert.equal(summary.initials, 'AB');
  assert.equal(summary.dob, 'Jun 12, 1987');
  assert.equal(summary.identifier, 'patientshare-sample');
  assert.ok(!JSON.stringify(summary).includes('private'));
  assert.equal(summarizePatient().name, 'Name not recorded');
});

test('text fallback and source status do not infer medication adherence', () => {
  const medication = normalizeResource({ resourceType: 'MedicationRequest', id: 'ref', medicationReference: { reference: 'Medication/123' }, status: 'stopped' });
  assert.equal(medication.title, 'Referenced record: Medication/123');
  assert.equal(medication.status, 'Stopped');
  assert.equal(medication.subtitle, 'Not recorded');
  assert.equal(codeLabel({ coding: [{ code: 'Z00.0' }] }), 'Z00.0');
});

test('absent observation values preserve explicit source absent reason', () => {
  const record = normalizeResource({ resourceType: 'Observation', dataAbsentReason: { coding: [{ code: 'not-asked', display: 'Not asked' }] } });
  assert.equal(record.subtitle, 'Value unavailable: Not asked');
});

test('packet starts empty and contains exactly deliberately selected records', () => {
  const records = SAMPLE_RESOURCES.map(normalizeResource);
  assert.deepEqual(packetRecords(records, []), []);
  const selected = new Set([records[0].key, records[6].key, 'not-in-records']);
  assert.deepEqual(packetRecords(records, selected), [records[0], records[6]]);
  assert.equal(records.length, 10);
});


test('observations preserve both a primary value and components when source supplies both', () => {
  const record = normalizeResource({ resourceType: 'Observation', valueString: 'Source summary', component: [{ code: { text: 'Component' }, valueInteger: 2 }] });
  assert.equal(record.subtitle, 'Source summary · Component: 2');
});
