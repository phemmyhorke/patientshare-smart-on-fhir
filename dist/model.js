/** FHIR R4 presentation helpers. They describe source records; they do not infer diagnoses. */
export const NOT_RECORDED = 'Not recorded';

const text = value => typeof value === 'string' && value.trim() ? value.trim() : '';
const joined = (values, separator = ', ') => values.filter(Boolean).join(separator);
const scalar = value => value === 0 || value === false ? String(value) : text(value);

export function humanizeCode(value) {
  const input = text(value);
  if (!input) return NOT_RECORDED;
  return input.replace(/[-_]/g, ' ').replace(/^\w/, letter => letter.toUpperCase());
}

export function codeLabel(concept) {
  if (!concept || typeof concept !== 'object') return NOT_RECORDED;
  return text(concept.text) || concept.coding?.map(coding => text(coding.display)).find(Boolean)
    || concept.coding?.map(coding => text(coding.code)).find(Boolean) || NOT_RECORDED;
}

/** Preserve partial FHIR date precision and avoid local-time birthday shifts. */
export function formatDate(value) {
  const input = text(value);
  if (!input) return NOT_RECORDED;
  if (/^\d{4}$/.test(input)) return input;
  if (/^\d{4}-\d{2}$/.test(input)) {
    const month = Number(input.slice(5, 7));
    if (month >= 1 && month <= 12) return new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${input}-01T12:00:00Z`));
    return NOT_RECORDED;
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/.exec(input);
  if (!match) return NOT_RECORDED;
  if (input.includes('T') && !Number.isFinite(Date.parse(input))) return NOT_RECORDED;
  const date = new Date(`${match[1]}-${match[2]}-${match[3]}T12:00:00Z`);
  if (date.getUTCFullYear() !== Number(match[1]) || date.getUTCMonth() !== Number(match[2]) - 1 || date.getUTCDate() !== Number(match[3])) return NOT_RECORDED;
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(date);
}

function referenceLabel(reference) {
  return text(reference?.display) || (text(reference?.reference) ? `Referenced record: ${reference.reference}` : NOT_RECORDED);
}

function quantityLabel(quantity) {
  if (!quantity || quantity.value === undefined || quantity.value === null) return NOT_RECORDED;
  const value = scalar(quantity.value) || String(quantity.value);
  return joined([text(quantity.comparator), value, text(quantity.unit) || text(quantity.code)], ' ');
}

function valueLabel(resource) {
  if (resource.valueQuantity) return quantityLabel(resource.valueQuantity);
  if (resource.valueCodeableConcept) return codeLabel(resource.valueCodeableConcept);
  if (resource.valueString !== undefined) return scalar(resource.valueString) || NOT_RECORDED;
  if (resource.valueBoolean !== undefined) return resource.valueBoolean ? 'Yes' : 'No';
  if (resource.valueInteger !== undefined) return String(resource.valueInteger);
  if (resource.valueRange) return `${quantityLabel(resource.valueRange.low)} – ${quantityLabel(resource.valueRange.high)}`;
  if (resource.valueRatio) return `${quantityLabel(resource.valueRatio.numerator)} / ${quantityLabel(resource.valueRatio.denominator)}`;
  if (resource.valueDateTime) return formatDate(resource.valueDateTime);
  if (resource.valueTime) return text(resource.valueTime) || NOT_RECORDED;
  if (resource.valuePeriod) return periodLabel(resource.valuePeriod);
  if (resource.dataAbsentReason) return `Value unavailable: ${codeLabel(resource.dataAbsentReason)}`;
  return NOT_RECORDED;
}

function periodLabel(period) {
  if (!period) return NOT_RECORDED;
  if (period.start && period.end) return `${formatDate(period.start)} – ${formatDate(period.end)}`;
  if (period.start) return `From ${formatDate(period.start)}`;
  if (period.end) return `Until ${formatDate(period.end)}`;
  return NOT_RECORDED;
}

function notesLabel(notes) {
  return notes?.map(note => text(note.text)).filter(Boolean).join(' · ') || NOT_RECORDED;
}

function details(...rows) {
  return rows.map(([label, value]) => ({ label, value: value || NOT_RECORDED }));
}

export function summarizePatient(patient = {}) {
  const names = Array.isArray(patient.name) ? patient.name : [];
  const preferred = names.find(name => name.use === 'official') || names.find(name => name.use === 'usual') || names[0];
  const name = text(preferred?.text) || joined([joined(preferred?.given || [], ' '), text(preferred?.family)], ' ') || 'Name not recorded';
  const initials = name === 'Name not recorded' ? '—' : name.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  return {
    name,
    dob: formatDate(patient.birthDate),
    gender: humanizeCode(patient.gender),
    identifier: text(patient.id) || NOT_RECORDED,
    initials,
    // No address, telecom, identifiers, or other demographics are silently added to packets.
  };
}

/** Normalize only the resource types supported by PatientShare. Unknown types return null. */
export function normalizeResource(resource) {
  if (!resource || typeof resource !== 'object') return null;
  const type = resource.resourceType;
  const key = `${type}/${text(resource.id) || `unidentified:${JSON.stringify(resource)}`}`;
  let record;
  if (type === 'MedicationRequest') {
    const title = resource.medicationCodeableConcept ? codeLabel(resource.medicationCodeableConcept) : referenceLabel(resource.medicationReference);
    const instructions = resource.dosageInstruction?.map(dosage => text(dosage.text) || joined([dosage.doseAndRate?.map(dose => dose.doseQuantity ? quantityLabel(dose.doseQuantity) : '').filter(Boolean).join(', '), dosage.route ? codeLabel(dosage.route) : ''], ' · ')).filter(Boolean).join(' · ') || NOT_RECORDED;
    record = {
      category: 'medications', title, subtitle: instructions,
      status: humanizeCode(resource.status), date: resource.authoredOn || '',
      details: details(['Instructions', instructions], ['Order status', humanizeCode(resource.status)], ['Intent', humanizeCode(resource.intent)], ['Written', formatDate(resource.authoredOn)], ['Prescriber', referenceLabel(resource.requester)], ['Notes', notesLabel(resource.note)]),
    };
  } else if (type === 'AllergyIntolerance') {
    const reactions = resource.reaction?.flatMap(reaction => reaction.manifestation?.map(codeLabel) || []).filter(Boolean).join(', ') || NOT_RECORDED;
    record = {
      category: 'allergies', title: codeLabel(resource.code), subtitle: reactions === NOT_RECORDED ? 'Reaction not recorded' : reactions,
      status: resource.clinicalStatus ? codeLabel(resource.clinicalStatus) : NOT_RECORDED,
      date: resource.recordedDate || resource.onsetDateTime || '',
      details: details(['Reaction', reactions], ['Clinical status', resource.clinicalStatus ? codeLabel(resource.clinicalStatus) : NOT_RECORDED], ['Verification', resource.verificationStatus ? codeLabel(resource.verificationStatus) : NOT_RECORDED], ['Criticality', humanizeCode(resource.criticality)], ['Recorded', formatDate(resource.recordedDate)], ['Notes', notesLabel(resource.note)]),
    };
  } else if (type === 'Condition') {
    const onset = resource.onsetDateTime ? formatDate(resource.onsetDateTime) : resource.onsetAge ? quantityLabel(resource.onsetAge) : resource.onsetPeriod ? periodLabel(resource.onsetPeriod) : text(resource.onsetString) || NOT_RECORDED;
    record = {
      category: 'conditions', title: codeLabel(resource.code), subtitle: onset === NOT_RECORDED ? 'Onset not recorded' : `Onset: ${onset}`,
      status: resource.clinicalStatus ? codeLabel(resource.clinicalStatus) : NOT_RECORDED,
      date: resource.onsetDateTime || resource.recordedDate || '',
      details: details(['Clinical status', resource.clinicalStatus ? codeLabel(resource.clinicalStatus) : NOT_RECORDED], ['Verification', resource.verificationStatus ? codeLabel(resource.verificationStatus) : NOT_RECORDED], ['Onset', onset], ['Recorded', formatDate(resource.recordedDate)], ['Notes', notesLabel(resource.note)]),
    };
  } else if (type === 'Observation') {
    const components = resource.component?.map(component => ({ label: codeLabel(component.code), value: valueLabel(component) })) || [];
    const primaryValue = valueLabel(resource);
    const componentValue = components.map(component => `${component.label}: ${component.value}`).join(' · ');
    const value = components.length ? joined([primaryValue === NOT_RECORDED ? '' : primaryValue, componentValue], ' · ') : primaryValue;
    const ranges = resource.referenceRange?.map(range => text(range.text) || joined([range.low ? quantityLabel(range.low) : '', range.high ? quantityLabel(range.high) : ''], ' – ')).filter(Boolean).join('; ') || NOT_RECORDED;
    const date = resource.effectiveDateTime || resource.effectivePeriod?.start || resource.issued || '';
    record = {
      category: 'observations', title: codeLabel(resource.code), subtitle: value,
      status: humanizeCode(resource.status), date,
      details: details(['Result', value], ['Status', humanizeCode(resource.status)], ['Date', formatDate(date)], ['Reference range from source', ranges], ['Interpretation from source', resource.interpretation?.map(codeLabel).join(', ') || NOT_RECORDED], ['Notes', notesLabel(resource.note)]),
    };
  } else return null;
  return { key, ...record, raw: resource };
}

/** A new array containing only records the patient deliberately selected. */
export function packetRecords(records, selectedKeys) {
  const selected = selectedKeys instanceof Set ? selectedKeys : new Set(selectedKeys || []);
  return records.filter(record => record && selected.has(record.key));
}
