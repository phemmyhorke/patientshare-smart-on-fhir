// Official SMART Health IT R4 launcher: patient standalone, public client,
// patient login and consent retained, PKCE required. Synthetic sandbox only.
export const ISS = 'https://launch.smarthealthit.org/v/r4/sim/WzMsIiIsIiIsIkFVVE8iLDAsMCwwLCIiLCIiLCIiLCIiLCIiLCIiLCIiLDAsMl0/fhir';
export const CLIENT_ID = 'patientshare';
export const SCOPES = [
  'launch/patient',
  'patient/Patient.read',
  'patient/MedicationRequest.read',
  'patient/AllergyIntolerance.read',
  'patient/Condition.read',
  'patient/Observation.read'
];
export const CATEGORIES = [
  { key: 'medications', type: 'MedicationRequest', label: 'Medications', singular: 'medication order', icon: 'pill', description: 'Prescription orders from your record' },
  { key: 'allergies', type: 'AllergyIntolerance', label: 'Allergies', singular: 'allergy record', icon: 'shield', description: 'Recorded allergies and reactions' },
  { key: 'conditions', type: 'Condition', label: 'Conditions', singular: 'condition record', icon: 'heart', description: 'Conditions documented in your record' },
  { key: 'observations', type: 'Observation', label: 'Results & vitals', singular: 'observation', icon: 'chart', description: 'Measurements and results from the source' }
];
export const MAX_PAGES = 5;
