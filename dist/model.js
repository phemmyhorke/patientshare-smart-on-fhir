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

/** The quantity exactly as the source sent it. */
function sourceQuantityLabel(quantity) {
  if (!quantity || quantity.value === undefined || quantity.value === null) return NOT_RECORDED;
  const value = scalar(quantity.value) || String(quantity.value);
  return joined([text(quantity.comparator), value, text(quantity.unit) || text(quantity.code)], ' ');
}

// Reading-friendly spellings for exact UCUM codes seen in results. Unlisted units are shown as sent.
const UNIT_LABELS = { 'mm[Hg]': 'mmHg', 'kg/m2': 'kg/m²', '10*3/uL': '×10³/µL', '10*6/uL': '×10⁶/µL', '{score}': '' };
const unitLabel = quantity => {
  const unit = text(quantity?.unit) || text(quantity?.code);
  return Object.hasOwn(UNIT_LABELS, unit) ? UNIT_LABELS[unit] : unit;
};

/** Shorten only long decimals (more than three places). Shorter source values are never changed. */
export function displayNumber(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return scalar(value) || String(value);
  const decimals = (String(value).split('.')[1] || '').length;
  if (decimals <= 3) return String(value);
  const size = Math.abs(value);
  if (size < 0.1) return String(Number(value.toPrecision(2)));
  return String(Number(value.toFixed(size >= 10 ? 1 : 2)));
}

/** For observation results only. Medication doses and reference ranges keep sourceQuantityLabel(). */
function displayQuantity(quantity) {
  if (!quantity || quantity.value === undefined || quantity.value === null) return NOT_RECORDED;
  return joined([text(quantity.comparator), displayNumber(quantity.value), unitLabel(quantity)], ' ');
}

const hasLoinc = (concept, code) => Boolean(concept?.coding?.some(coding => coding.system === 'http://loinc.org' && coding.code === code));

/** Systolic and diastolic, only when the source sends exactly that pair as plain mmHg numbers. */
function bloodPressure(resource) {
  if (resource.component?.length !== 2) return null;
  const roles = ['8480-6', '8462-4'].map(code => resource.component.filter(component => hasLoinc(component.code, code)));
  if (roles.some(matches => matches.length !== 1) || roles[0][0] === roles[1][0]) return null;
  const pair = roles.map(matches => matches[0].valueQuantity);
  const usable = pair.every(quantity => Number.isFinite(quantity?.value) && !quantity.comparator && unitLabel(quantity) === 'mmHg');
  return usable ? pair.map(quantity => quantity.value) : null;
}

/** Preserve source unit identity for comparisons; do not infer or convert coded units. */
function measurementUnitKey(quantity) {
  const system = text(quantity?.system), code = text(quantity?.code), unit = unitLabel(quantity);
  if (Boolean(system) !== Boolean(code) || (!unit && !code)) return null;
  return JSON.stringify([system, code, unit]);
}

/** Numbers that can be plotted. A value such as "<5" is not an exact point, so it returns null. */
function measurement(resource) {
  const pressure = bloodPressure(resource);
  if (pressure) {
    const units = resource.component.map(component => measurementUnitKey(component.valueQuantity));
    if (units.some(unit => !unit) || units[0] !== units[1]) return null;
    return { values: pressure, unit: 'mmHg', unitIdentity: units[0] };
  }
  const quantity = resource.valueQuantity;
  if (resource.component?.length || !Number.isFinite(quantity?.value) || quantity.comparator) return null;
  const unitIdentity = measurementUnitKey(quantity);
  return unitIdentity ? { values: [quantity.value], unit: unitLabel(quantity), unitIdentity } : null;
}

function valueLabel(resource, quantityLabel = sourceQuantityLabel) {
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

function observationValue(resource, quantityLabel) {
  const primaryValue = valueLabel(resource, quantityLabel);
  if (!resource.component?.length) return primaryValue;
  const componentValue = resource.component.map(component => `${codeLabel(component.code)}: ${valueLabel(component, quantityLabel)}`).join(' · ');
  return joined([primaryValue === NOT_RECORDED ? '' : primaryValue, componentValue], ' · ');
}

/** Results share a group only when the source gives them the same coded test. */
function observationGroupKey(resource) {
  const coding = resource.code?.coding?.find(item => text(item.system) && text(item.code));
  return coding ? `${coding.system}|${coding.code}` : '';
}

/** Normalize only the resource types supported by PatientShare. Unknown types return null. */
export function normalizeResource(resource) {
  if (!resource || typeof resource !== 'object') return null;
  const type = resource.resourceType;
  const key = `${type}/${text(resource.id) || `unidentified:${JSON.stringify(resource)}`}`;
  let record;
  if (type === 'MedicationRequest') {
    const title = resource.medicationCodeableConcept ? codeLabel(resource.medicationCodeableConcept) : referenceLabel(resource.medicationReference);
    const instructions = resource.dosageInstruction?.map(dosage => text(dosage.text) || joined([dosage.doseAndRate?.map(dose => dose.doseQuantity ? sourceQuantityLabel(dose.doseQuantity) : '').filter(Boolean).join(', '), dosage.route ? codeLabel(dosage.route) : ''], ' · ')).filter(Boolean).join(' · ') || NOT_RECORDED;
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
    const onset = resource.onsetDateTime ? formatDate(resource.onsetDateTime) : resource.onsetAge ? sourceQuantityLabel(resource.onsetAge) : resource.onsetPeriod ? periodLabel(resource.onsetPeriod) : text(resource.onsetString) || NOT_RECORDED;
    record = {
      category: 'conditions', title: codeLabel(resource.code), subtitle: onset === NOT_RECORDED ? 'Onset not recorded' : `Onset: ${onset}`,
      status: resource.clinicalStatus ? codeLabel(resource.clinicalStatus) : NOT_RECORDED,
      date: resource.onsetDateTime || resource.recordedDate || '',
      details: details(['Clinical status', resource.clinicalStatus ? codeLabel(resource.clinicalStatus) : NOT_RECORDED], ['Verification', resource.verificationStatus ? codeLabel(resource.verificationStatus) : NOT_RECORDED], ['Onset', onset], ['Recorded', formatDate(resource.recordedDate)], ['Notes', notesLabel(resource.note)]),
    };
  } else if (type === 'Observation') {
    const sourceValue = observationValue(resource, sourceQuantityLabel);
    const pressure = bloodPressure(resource);
    const primaryValue = valueLabel(resource, displayQuantity);
    const value = pressure
      ? joined([primaryValue === NOT_RECORDED ? '' : primaryValue, `${pressure.map(displayNumber).join('/')} mmHg`], ' · ')
      : observationValue(resource, displayQuantity);
    const ranges = resource.referenceRange?.map(range => text(range.text) || joined([range.low ? sourceQuantityLabel(range.low) : '', range.high ? sourceQuantityLabel(range.high) : ''], ' – ')).filter(Boolean).join('; ') || NOT_RECORDED;
    const date = resource.effectiveDateTime || resource.effectivePeriod?.start || resource.issued || '';
    record = {
      category: 'observations', title: codeLabel(resource.code), subtitle: value,
      status: humanizeCode(resource.status), date,
      groupKey: observationGroupKey(resource), measurement: measurement(resource),
      details: details(['Result', value], ...(value === sourceValue ? [] : [['Value as recorded', sourceValue]]), ['Status', humanizeCode(resource.status)], ['Date', formatDate(date)], ['Reference range from source', ranges], ['Interpretation from source', resource.interpretation?.map(codeLabel).join(', ') || NOT_RECORDED], ['Notes', notesLabel(resource.note)]),
    };
  } else return null;
  return { key, ...record, raw: resource };
}

const recordTime = record => {
  const time = formatDate(record.date) === NOT_RECORDED ? NaN : Date.parse(record.date);
  return Number.isNaN(time) ? -Infinity : time;
};

/** Newest first. Records without a usable date go last, and ties keep the source order. */
export function sortNewestFirst(records) {
  return records.map(record => [recordTime(record), record]).sort((a, b) => (a[0] === b[0] ? 0 : b[0] - a[0])).map(item => item[1]);
}

const RETRACTED = new Set(['entered-in-error', 'cancelled']);
const isRetracted = record => RETRACTED.has(record.raw?.status);

/**
 * Collect repeats of the same coded result. Expects newest-first records and drops none of them.
 * `lead` is the newest result the source has not retracted; `others` holds the rest.
 */
export function groupResults(records) {
  const groups = new Map();
  for (const record of records) {
    const key = record.groupKey || record.key;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(record);
  }
  return [...groups].map(([key, items]) => {
    const lead = items.find(record => !isRetracted(record)) || items[0];
    return { key, lead, others: items.filter(record => record !== lead), trend: trendPoints(items) };
  }).sort((a, b) => {
    const first = recordTime(a.lead), second = recordTime(b.lead);
    return first === second ? 0 : second - first;
  });
}

/** Oldest-first points for a small trend line, or null when a line could mislead. */
function trendPoints(items) {
  const usable = items.filter(record => !isRetracted(record));
  if (usable.length < 3 || usable.some(record => !record.measurement || recordTime(record) === -Infinity)) return null;
  const { unit, unitIdentity, values } = usable[0].measurement;
  if (usable.some(record => record.measurement.unit !== unit || record.measurement.unitIdentity !== unitIdentity || record.measurement.values.length !== values.length)) return null;
  const points = usable.map(record => ({ time: recordTime(record), values: record.measurement.values })).reverse();
  return points[0].time === points.at(-1).time ? null : points;
}

/** A new array containing only records the patient deliberately selected. */
export function packetRecords(records, selectedKeys) {
  const selected = selectedKeys instanceof Set ? selectedKeys : new Set(selectedKeys || []);
  return records.filter(record => record && selected.has(record.key));
}
