/** Hand-authored fictional fixtures. These are never an authenticated sandbox response. */
export const SAMPLE_PATIENT = {
  resourceType: 'Patient', id: 'patientshare-sample',
  meta: { tag: [{ system: 'https://patientshare.example/tags', code: 'fictional-sample', display: 'Fictional sample data' }] },
  name: [{ use: 'official', family: 'Bennett', given: ['Alex'] }],
  gender: 'female', birthDate: '1987-06-12',
};

const subject = { reference: 'Patient/patientshare-sample', display: 'Alex Bennett (fictional)' };
const concept = (system, code, display) => ({ coding: [{ system, code, display }], text: display });
const snomed = (code, display) => concept('http://snomed.info/sct', code, display);
const loinc = (code, display) => concept('http://loinc.org', code, display);
const clinical = code => concept('http://terminology.hl7.org/CodeSystem/condition-clinical', code, code[0].toUpperCase() + code.slice(1));
const allergyClinical = code => concept('http://terminology.hl7.org/CodeSystem/allergyintolerance-clinical', code, code[0].toUpperCase() + code.slice(1));
const quantity = (value, unit, code = unit) => ({ value, unit, system: 'http://unitsofmeasure.org', code });

export const SAMPLE_RESOURCES = [
  {
    resourceType: 'MedicationRequest', id: 'sample-medication-1', status: 'active', intent: 'order', subject,
    medicationCodeableConcept: concept('http://www.nlm.nih.gov/research/umls/rxnorm', '314076', 'Lisinopril 10 mg tablet'),
    authoredOn: '2026-10-14', requester: { display: 'Jordan Lee, MD (fictional)' },
    dosageInstruction: [{ text: 'Take one tablet by mouth once daily. Synthetic example only.' }],
    note: [{ text: 'Fictional record for interface demonstration. Not treatment advice.' }],
  },
  {
    resourceType: 'MedicationRequest', id: 'sample-medication-2', status: 'completed', intent: 'order', subject,
    medicationCodeableConcept: concept('http://www.nlm.nih.gov/research/umls/rxnorm', '197361', 'Amlodipine 5 mg tablet'),
    authoredOn: '2026-03-05', requester: { display: 'Jordan Lee, MD (fictional)' },
    dosageInstruction: [{ text: 'Historical order. Synthetic example only.' }],
  },
  {
    resourceType: 'AllergyIntolerance', id: 'sample-allergy-1', patient: subject,
    code: snomed('764146007', 'Penicillin'), clinicalStatus: allergyClinical('active'),
    verificationStatus: concept('http://terminology.hl7.org/CodeSystem/allergyintolerance-verification', 'confirmed', 'Confirmed'),
    criticality: 'unable-to-assess', recordedDate: '2025-08-19',
    reaction: [{ manifestation: [snomed('271807003', 'Skin rash')], severity: 'moderate' }],
  },
  {
    resourceType: 'AllergyIntolerance', id: 'sample-allergy-2', patient: subject,
    code: snomed('111088007', 'Latex'), clinicalStatus: allergyClinical('active'), recordedDate: '2026-02-11',
    reaction: [{ manifestation: [snomed('418363000', 'Itching')], severity: 'mild' }],
  },
  {
    resourceType: 'Condition', id: 'sample-condition-1', subject,
    code: snomed('38341003', 'Hypertension'), clinicalStatus: clinical('active'),
    verificationStatus: concept('http://terminology.hl7.org/CodeSystem/condition-ver-status', 'confirmed', 'Confirmed'),
    onsetDateTime: '2024-05-16', recordedDate: '2024-05-16',
  },
  {
    resourceType: 'Condition', id: 'sample-condition-2', subject,
    code: snomed('37796009', 'Migraine'), clinicalStatus: clinical('inactive'),
    onsetDateTime: '2022-09', recordedDate: '2022-09-14',
  },
  {
    resourceType: 'Observation', id: 'sample-observation-bp', status: 'final', subject,
    code: loinc('85354-9', 'Blood pressure'), effectiveDateTime: '2026-11-18T09:15:00-06:00',
    component: [
      { code: loinc('8480-6', 'Systolic blood pressure'), valueQuantity: quantity(118, 'mmHg', 'mm[Hg]') },
      { code: loinc('8462-4', 'Diastolic blood pressure'), valueQuantity: quantity(76, 'mmHg', 'mm[Hg]') },
    ],
  },
  {
    resourceType: 'Observation', id: 'sample-observation-pulse', status: 'final', subject,
    code: loinc('8867-4', 'Heart rate'), effectiveDateTime: '2026-11-18T09:15:00-06:00',
    valueQuantity: quantity(72, 'beats/min', '/min'),
  },
  {
    resourceType: 'Observation', id: 'sample-observation-a1c', status: 'final', subject,
    code: loinc('4548-4', 'Hemoglobin A1c'), effectiveDateTime: '2026-11-18',
    valueQuantity: quantity(5.6, '%'), referenceRange: [{ text: '4.0–5.6% (fictional source range)' }],
  },
  {
    resourceType: 'Observation', id: 'sample-observation-height', status: 'final', subject,
    code: loinc('8302-2', 'Body height'), effectiveDateTime: '2026-11-18T09:15:00-06:00',
    valueQuantity: quantity(168, 'cm'),
  },
];
