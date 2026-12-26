import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeResource, summarizePatient, formatDate, packetRecords, codeLabel, displayNumber, sortNewestFirst, groupResults } from '../dist/model.js';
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
  assert.equal(bp.subtitle, '118/76 mmHg');
  const recorded = bp.details.find(detail => detail.label === 'Value as recorded').value;
  assert.match(recorded, /Systolic blood pressure: 118 mmHg/);
  assert.match(recorded, /Diastolic blood pressure: 76 mmHg/);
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

const loincCode = (code, text) => ({ coding: [{ system: 'http://loinc.org', code }], text });
const weight = (id, date, value, extra = {}) => normalizeResource({ resourceType: 'Observation', id, status: 'final', code: loincCode('29463-7', 'Body Weight'), effectiveDateTime: date, valueQuantity: { value, unit: 'kg' }, ...extra });

test('only long decimals are shortened for display', () => {
  assert.equal(displayNumber(81.2568495484982), '81.3');
  assert.equal(displayNumber(6.340953809650581), '6.34');
  assert.equal(displayNumber(0.012345), '0.012');
  assert.equal(displayNumber(1.025), '1.025');
  assert.equal(displayNumber(5.6), '5.6');
  assert.equal(displayNumber(0), '0');
});

test('a shortened result keeps the exact source value in its details', () => {
  const record = weight('w', '2020-01-01', 81.2568495484982);
  assert.equal(record.subtitle, '81.3 kg');
  assert.equal(record.details.find(detail => detail.label === 'Value as recorded').value, '81.2568495484982 kg');
  assert.ok(!weight('w2', '2020-01-01', 81.2).details.some(detail => detail.label === 'Value as recorded'));
});

test('medication doses are never shortened', () => {
  const dose = normalizeResource({ resourceType: 'MedicationRequest', id: 'dose', dosageInstruction: [{ doseAndRate: [{ doseQuantity: { value: 0.12345, unit: 'mg' } }] }] });
  assert.equal(dose.subtitle, '0.12345 mg');
});

test('blood pressure reads systolic first, and other component shapes keep their labels', () => {
  const part = (code, text, value, extra) => ({ code: loincCode(code, text), valueQuantity: { value, unit: 'mm[Hg]', ...extra } });
  const reading = component => normalizeResource({ resourceType: 'Observation', id: 'bp', component }).subtitle;
  assert.equal(reading([part('8462-4', 'Diastolic', 71.02175856), part('8480-6', 'Systolic', 111.39251303)]), '111.4/71 mmHg');
  assert.equal(reading([part('8480-6', 'Systolic', 111)]), 'Systolic: 111 mmHg');
  assert.equal(reading([part('8480-6', 'Systolic', 240, { comparator: '>' }), part('8462-4', 'Diastolic', 90)]), 'Systolic: > 240 mmHg · Diastolic: 90 mmHg');
});

test('records sort newest first with undated records last', () => {
  const records = [weight('old', '2010-05', 1), weight('none', undefined, 1), weight('new', '2020-01-01T10:00:00Z', 1), weight('mid', '2015', 1)];
  assert.deepEqual(sortNewestFirst(records).map(record => record.raw.id), ['new', 'mid', 'old', 'none']);
});

test('repeated results group by source code without losing any record', () => {
  const uncoded = id => normalizeResource({ resourceType: 'Observation', id, valueInteger: 1 });
  const records = sortNewestFirst([weight('a', '2018-01-01', 70), weight('b', '2020-01-01', 72), weight('c', '2019-01-01', 71), uncoded('x'), uncoded('y')]);
  const groups = groupResults(records);
  assert.equal(groups.length, 3);
  assert.equal(groups[0].lead.raw.id, 'b');
  assert.deepEqual(groups[0].others.map(record => record.raw.id), ['c', 'a']);
  assert.deepEqual(groups[0].trend.map(point => point.values[0]), [70, 71, 72]);
  assert.equal(groups.flatMap(group => [group.lead, ...group.others]).length, records.length);
});

test('trend lines are withheld when they could mislead, and retracted results never lead', () => {
  const base = [weight('a', '2020-01-01', 70), weight('b', '2019-01-01', 71)];
  const trendWith = record => groupResults(sortNewestFirst([...base, record]))[0].trend;
  assert.equal(groupResults(base)[0].trend, null);
  assert.equal(trendWith(weight('lb', '2018-01-01', 150, { valueQuantity: { value: 150, unit: 'lb' } })), null);
  assert.equal(trendWith(weight('lt', '2018-01-01', 5, { valueQuantity: { value: 5, unit: 'kg', comparator: '<' } })), null);
  const group = groupResults(sortNewestFirst([...base, weight('c', '2018-01-01', 72), weight('bad', '2021-01-01', 700, { status: 'entered-in-error' })]))[0];
  assert.equal(group.lead.raw.id, 'a');
  assert.equal(group.trend.length, 3);
  assert.ok(group.others.some(record => record.raw.id === 'bad'));
});

test('trends reject conflicting coded units even when their display labels match', () => {
  const ucum = 'http://unitsofmeasure.org';
  const result = (id, code, system = ucum) => normalizeResource({
    resourceType: 'Observation', id, status: 'final',
    code: loincCode('2345-7', 'Glucose'), effectiveDateTime: `2020-01-0${id}`,
    valueQuantity: { value: 100, unit: 'units', code, ...(system ? { system } : {}) },
  });
  const trend = records => groupResults(sortNewestFirst(records))[0].trend;
  assert.equal(trend([result('1', 'mg/dL'), result('2', 'mmol/L'), result('3', 'mg/dL')]), null);
  assert.equal(trend([result('1', 'mg/dL'), result('2', 'mg/dL', 'https://example.test/other-units'), result('3', 'mg/dL')]), null);
  assert.equal(trend([result('1', 'mg/dL'), result('2', 'mg/dL', ''), result('3', 'mg/dL')]), null);
  assert.equal(trend([result('1', 'mg/dL'), result('2', 'mg/dL'), result('3', 'mg/dL')]).length, 3);

  const pressure = (id, diastolicCode = 'mm[Hg]') => normalizeResource({
    resourceType: 'Observation', id, status: 'final',
    code: loincCode('85354-9', 'Blood pressure'), effectiveDateTime: `2020-01-0${id}`,
    component: [
      { code: loincCode('8480-6', 'Systolic'), valueQuantity: { value: 120, unit: 'mmHg', system: ucum, code: 'mm[Hg]' } },
      { code: loincCode('8462-4', 'Diastolic'), valueQuantity: { value: 80, unit: 'mmHg', system: ucum, code: diastolicCode } },
    ],
  });
  assert.equal(trend([pressure('1'), pressure('2', 'kPa'), pressure('3')]), null);
  assert.equal(trend([pressure('1'), pressure('2'), pressure('3')]).length, 3);
});

test('result groups sort by their visible lead after excluding retracted leaders', () => {
  for (const status of ['entered-in-error', 'cancelled']) {
    const records = sortNewestFirst([
      weight('retracted', '2026-01-01', 700, { status }),
      normalizeResource({ resourceType: 'Observation', id: 'height', status: 'final', code: loincCode('8302-2', 'Body height'), effectiveDateTime: '2025-01-01', valueQuantity: { value: 170, unit: 'cm' } }),
      weight('older-weight', '2018-01-01', 70),
    ]);
    const groups = groupResults(records);
    assert.deepEqual(groups.map(group => group.lead.raw.id), ['height', 'older-weight']);
    assert.deepEqual(groups[1].others.map(record => record.raw.id), ['retracted']);
    assert.equal(groups.flatMap(group => [group.lead, ...group.others]).length, records.length);
  }
});

test('blood pressure compaction rejects reused or multiply matched component roles', () => {
  const both = {
    code: { text: 'Ambiguous pressure', coding: [{ system: 'http://loinc.org', code: '8480-6' }, { system: 'http://loinc.org', code: '8462-4' }] },
    valueQuantity: { value: 120, unit: 'mmHg' },
  };
  const temperature = { code: loincCode('8310-5', 'Temperature'), valueQuantity: { value: 37, unit: 'Cel' } };
  const systolic = { code: loincCode('8480-6', 'Systolic'), valueQuantity: { value: 130, unit: 'mmHg' } };
  for (const [second, expected] of [
    [temperature, 'Ambiguous pressure: 120 mmHg · Temperature: 37 Cel'],
    [systolic, 'Ambiguous pressure: 120 mmHg · Systolic: 130 mmHg'],
  ]) {
    const record = normalizeResource({ resourceType: 'Observation', id: 'ambiguous-bp', component: [both, second] });
    assert.equal(record.subtitle, expected);
    assert.equal(record.details.find(detail => detail.label === 'Result').value, expected);
    assert.equal(record.measurement, null);
  }
});

test('blood pressure preserves short decimals and retains exact source values', () => {
  for (const [systolic, diastolic, displayed] of [
    [118.5, 76.5, '118.5/76.5 mmHg'],
    [123.456, 84.125, '123.456/84.125 mmHg'],
    [111.39251303, 71.02175856, '111.4/71 mmHg'],
  ]) {
    const record = normalizeResource({ resourceType: 'Observation', id: 'decimal-bp', component: [
      { code: loincCode('8480-6', 'Systolic'), valueQuantity: { value: systolic, unit: 'mmHg' } },
      { code: loincCode('8462-4', 'Diastolic'), valueQuantity: { value: diastolic, unit: 'mmHg' } },
    ] });
    assert.equal(record.subtitle, displayed);
    assert.equal(record.details.find(detail => detail.label === 'Value as recorded').value, `Systolic: ${systolic} mmHg · Diastolic: ${diastolic} mmHg`);
    assert.deepEqual(record.measurement.values, [systolic, diastolic]);
  }
});
