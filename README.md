# PatientShare

PatientShare is a patient review workspace for synthetic SMART on FHIR R4 records. Patients can review medications, allergies, conditions, and results; inspect source details; and deliberately choose individual records for a local review summary.

Built for Femi Oke’s HL7 International Break the Code Fall 2026 credential project. This is a separate project from his consent-aware FHIR research prototype.

**Synthetic demonstration data only. No medical advice, clinical-use, privacy-compliance, or production-security claims.**

## Project baseline and app-specific additions

PatientShare is a new static patient-review application using the official `fhirclient` 3.0.2 library, rather than an unchanged starter application. The library supplies SMART discovery, authorization, token exchange and FHIR-client transport. This repository adds the responsive patient workspace, normalization of five resource types, explicit missing/retrieval states, grouped result history with source precision, deliberate per-record selection and local review packet, and patient-switch session isolation. AI tools and libraries assisted development; this does not claim that Femi wrote the SDK or worked unaided. Femi must be able to explain the resulting app and his own contributions.

## v0.1.3 verified public checkpoint

Application [**0589613064742a337e1660c2735cab4ae8c6edb1**](https://github.com/phemmyhorke/patientshare-smart-on-fhir/commit/0589613064742a337e1660c2735cab4ae8c6edb1), deployed through [Pages workflow 52039384468](https://github.com/phemmyhorke/patientshare-smart-on-fhir/actions/runs/52039384468): **50 tests passed, 0 failed**, build and deployment succeeded. Both public entries and all 20 runtime files anonymously matched this source byte-for-byte. Later documentation-only changes preserve that runtime.

A compact **Switch patient** action is visible in the top bar while a live record is connected or retrieving. The existing **Connection → Disconnect** control remains. Either clears this app’s patient, retrieved categories, selections, packet, search/filter, expanded results and open details, then returns to **Connection**. Click **Connect to sandbox** to authorize another synthetic patient when the official sandbox offers its picker.

Disconnect is local: it does not revoke a token or sign out of the sandbox identity service. PatientShare does not add logout URLs or change its client ID, issuer, scopes, PKCE or callback. Abandoned FHIR work is cancelled and drained before another authorization; late SDK completion cannot restore the old record or leave its owned session state behind.

Local checks passed the static build, labelled controlled-session disconnect/focus and sample packet checks, and desktop/narrow layout checks. The 18 new session regressions reproduce 14 failures in the pinned v0.1.2 baseline. These controlled checks do not claim a live cancellation or 401 race.

The public v0.1.3 test used **Mr. Bret Abdul Hayes** through the official login/consent flow: 48 medication orders, no allergies returned, 43 conditions and 173 observations. After filtering/searching Body Weight, selecting the older **October 10, 2017 — 91 kg** result and checking patient details, the actual top-bar **Switch patient** returned to **Connection** with **Not connected** and removed Bret’s record and packet. It did not automatically authorize another patient.

A normal **Connect to sandbox → Patient Login → Aarav HTMA-Demo → Login → consent → Approve** returned to the clean callback with distinct Aarav demographics and no records returned in all four categories. Health record showed **All records**, blank search and zero selected; the packet showed **No records selected**, with no Bret record. No identity-checkbox state is claimed for that empty packet because the control is absent. **Refresh records** retained only Aarav and the empty categories; Switch patient remained available during loading. Browser reload restored Aarav’s connected display without another launch or prior Bret data.

The existing **Connection → Disconnect** also cleared Aarav’s session display and review state. Browser reload then returned to the unconnected landing page with no prior patient or packet. In a separate fresh tab, **Alex Bennett — Fictional sample** showed ten authored records (2 medications, 2 allergies, 2 conditions, 4 observations), no Switch patient control, and one deliberately selected lisinopril record with patient details unchecked. Connection labelled it sample mode with no authorization performed; reload returned to landing without the sample or packet. No completed native PDF, fresh public mobile result, forced sandbox picker, upstream logout or live cancellation/401 race is claimed.

The following v0.1.2 sections retain their verified historical checkpoint.

## v0.1.2 verified public checkpoint

Application code: [approved commit 2d208dd4708df88ebc112b2971220f291b4681e3](https://github.com/phemmyhorke/patientshare-smart-on-fhir/commit/2d208dd4708df88ebc112b2971220f291b4681e3). Verified deployed source: [commit f0f3438ca3896712df38243a35f403f6d5dcf3af](https://github.com/phemmyhorke/patientshare-smart-on-fhir/commit/f0f3438ca3896712df38243a35f403f6d5dcf3af), through [Pages workflow 52028037159](https://github.com/phemmyhorke/patientshare-smart-on-fhir/actions/runs/52028037159): **32 tests passed, 0 failed**, build and deployment succeeded. This documentation update changes no runtime files. Both public entries and all 20 deployed files anonymously matched the approved review ZIP.

- Fresh public **Connect → Patient Login → Mr. Adolfo Marquardt → Login → six-permission consent → Approve → clean final index.html** completed. Connection reported access token/patient context, patient-standalone public client, S256 PKCE and all six requested grants; no credential values or storage were inspected.
- Actual outcomes: **7 medication orders, 1 allergy, 7 conditions, 106 observations**. Displaying 106 observations exercises the requested 100-record page boundary; network payloads were not inspected. Counts can change.
- Body Weight showed its latest result on **June 9, 2020**, a visible flat trend line and **Show 9 other results**. Expanded oldest **April 19, 2011** displayed **77.2 kg** while **Value as recorded** retained **77.21813179534287 kg**. Only that older record was selected.
- Its one-item packet kept the patient header off. The inspected **766-byte text copy** contained exactly the selected older record and readable/exact values; no latest-2020/other clinical records, patient-name header or authorization material.
- Desktop client/document widths both measured **1348px**; Escape restored the Body Weight trigger's 3px focus outline. Public 390px rendering and a completed native PDF save were **not verified**. Separate local 390px review and controlled print-lifecycle probes passed; neither proves a completed PDF.

The supplied 28 tests plus four safety regressions total 32. Part 1 adds the exact-base paging allowance, precise source details, safe grouping/trends, **Print or save as PDF** and **Download text copy**. Doses/reference ranges are never rounded; config/auth settings and dependencies are unchanged. Part 2 is deferred. Earlier local callback/export-capture limits are historical, separate from this successful public SMART/text checkpoint.

## v0.1.1 public verification history

- Deployed application checkpoint: v0.1.1, public source commit [`918e49c98c8b712e6af5b657d17a127dce9ecf41`](https://github.com/phemmyhorke/patientshare-smart-on-fhir/commit/918e49c98c8b712e6af5b657d17a127dce9ecf41). The application files retain the earlier v0.1.1 baseline; the public snapshot adds licensing, documentation and the Pages workflow.
- [Pages workflow 52019278232](https://github.com/phemmyhorke/patientshare-smart-on-fhir/actions/runs/52019278232) passed clean installation, all 20 tests (20 passed, 0 failed in [build job 160839578483](https://github.com/phemmyhorke/patientshare-smart-on-fhir/actions/runs/52019278232/job/160839578483)), the static build and deployment. Anonymous checks of both entry points and all published app assets, including four fonts, returned HTTP 200 with bytes matching the approved package.
- A live launch from the canonical public URL was verified on **December 26, 2026 at approximately 22:30 UTC**: Connect, official sandbox consent, Approve, return to the exact callback, and **SMART sandbox connected**. The callback query was cleared. The sandbox proceeded directly to consent; the reason was not established.
- The Connection screen showed access token and patient context received, the expected configuration, and all six requested scopes granted. The app retrieved the synthetic Patient **Aarav HTMA-Demo**; MedicationRequest, AllergyIntolerance, Condition and Observation each showed **No records returned** for that session.
- A second, isolated public launch selected the exact **Patient** dropdown entry **Mr. Bret Abdul Hayes** (distinct from the also-listed **Bret Abdul Hayes**), then **Login → consent → Approve**. It returned to the clean final callback with a connected session and six matching grants. The app showed **48 medication orders**, **43 conditions**, **No records returned** for allergies and **Could not retrieve** for observations; no cause or populated-observation claim is made. A hydrochlorothiazide 25 mg order was inspected, selected as the only packet item with the patient header off, and downloaded. The 727-byte text summary was inspected: it contained exactly the selected order, omitted the patient header by choice and contained no authorization material.
- Public desktop and 390×844 mobile views were inspected without observed horizontal overflow. Keyboard focus on Refresh records showed the visible 3px outline. Earlier local sample checks covered details, selection/export and 390px/320px layouts.
- The fictional sample is explicitly labelled. Its ten authored records support a separate interface/packet demonstration; they do not establish SMART authorization or live clinical retrieval.
- No access-token values, authorization codes or session-storage contents were inspected or copied while collecting this checkpoint. License: Apache-2.0 for PatientShare code; third-party licenses remain in place.

## Reviewer starting URL

Public Pages entry: **https://phemmyhorke.github.io/patientshare-smart-on-fhir/**

Exact callback: **https://phemmyhorke.github.io/patientshare-smart-on-fhir/index.html**

Public source: **https://github.com/phemmyhorke/patientshare-smart-on-fhir**

Both public entries and all 20 v0.1.2 files were verified anonymously against the approved snapshot; source remains public. The actual SMART checkpoint is recorded above. Use the trailing-slash entry or explicit `index.html`. The app computes its callback from the actual origin and retains the repository prefix. The official synthetic sandbox accepts this public client without a client secret or production registration.

## Clinical typography update (v0.1.1)

IBM Plex Sans is served locally with four licensed weights and dependable system sans-serif fallbacks. Clinical descriptions use 16px text, record titles 17px, detail labels/values 15px, and routine statuses, dates, navigation labels and technical values at least 14px. Heading tracking is restrained; numeric fields use tabular numerals. Mobile layouts preserve these readable sizes. See [the typography verification record](docs/TYPOGRAPHY.md) for measured desktop/mobile and keyboard checks.

The typography update preserved the app's SMART configuration and review behavior. Its original checks used fictional sample data. The later public-origin verification is described above and in [the verification record](docs/VERIFICATION.md).

## Run locally

Prerequisites: Node.js 18 or later, npm, Python 3, and a modern browser with JavaScript and tab session storage enabled. Internet access is needed for SMART discovery, authorization, and FHIR retrieval. IBM Plex Sans is served locally; the interface does not contact a font CDN.

From the project directory:

~~~sh
npm ci --ignore-scripts
npm test
npm run build
python3 -m http.server 5173 --directory dist
~~~

Open **http://localhost:5173/**. The exact callback for this origin is **http://localhost:5173/index.html**. Use the HTTP server; opening the HTML through a file URL is unsupported.

The static source is in `dist/`; the build copies the pinned SMART client and its license into `dist/vendor/` and the pinned IBM Plex Sans fonts and OFL license into `dist/fonts/`. There is no framework compilation step or application backend.

## Launch the SMART sandbox flow (v0.1.2)

These steps reproduce the observed v0.1.2 flow. Sandbox data and session screens can change.

1. Open **https://phemmyhorke.github.io/patientshare-smart-on-fhir/**. No GitHub account is required.
2. Click **Connect a sandbox record**; use the actual connection for a SMART demonstration, not the fictional sample.
3. On **Patient Login**, choose exact **Mr. Adolfo Marquardt** from **Patient**, then **Login**. If consent appears directly, describe that observed behavior without inventing its cause.
4. Review six narrow permissions and **Approve**. Return to clean **https://phemmyhorke.github.io/patientshare-smart-on-fhir/index.html** and confirm **Synthetic data · Connected**.
5. Open **Connection**. The checkpoint retrieved Patient and all categories: 7 medications, 1 allergy, 7 conditions and 106 observations. Report current outcomes honestly; empty searches do not prove absent clinical history.
6. In **Health record → Results & vitals**, find **Body Weight**, **Show 9 other results** if still available, and open **April 19, 2011**. Compare the readable value with **Value as recorded**, then select that individual older record.
7. Open **Review packet**, confirm one selected record/header off, then **Download text copy**. The inspected file contained exactly that older record. **Print or save as PDF** invokes browser printing; a completed native PDF was not captured in verification.
8. **Disconnect** clears page records/selections and the app's SDK state; it does not revoke the sandbox token or sign out upstream.

For a separate deterministic example, Disconnect and **Explore a fictional sample**. Its ten authored records/banner remain labelled; this mode performs no SMART authorization or sandbox retrieval.

## Actual SMART configuration

Configuration: [dist/config.js](dist/config.js). Authorization/callback handling: [dist/app.js](dist/app.js). Authorized retrieval and safeguards: [dist/connection.js](dist/connection.js).

| Setting | Actual value or behavior |
|---|---|
| Launch type | Patient-facing standalone launch; public browser client |
| FHIR version | R4 |
| SDK | Official `fhirclient` package, pinned to `3.0.2`; locally served bundle |
| Client ID | `patientshare` |
| Client secret | None; this is a public client |
| Issuer / FHIR base URL | `https://launch.smarthealthit.org/v/r4/sim/WzMsIiIsIiIsIkFVVE8iLDAsMCwwLCIiLCIiLCIiLCIiLCIiLCIiLCIiLDAsMl0/fhir` |
| Redirect URI | `new URL('index.html', location.href).href`; public callback `https://phemmyhorke.github.io/patientshare-smart-on-fhir/index.html`; local callback `http://localhost:5173/index.html` |
| PKCE | `pkceMode: 'required'`; public Connection screen showed authorization code with S256 PKCE at the verified checkpoint |
| Refresh/offline access | No offline scope requested; retrieval disables refresh-token use |

The issuer is an official SMART Health IT launcher simulation configured for patient standalone launch with patient login and consent retained. The official test sandbox accepts the public client ID without dynamic client registration. This does not establish a production client registration. For another server, register the actual client ID and exact callback URL and assess its supported launch and scope configuration before changing the app.

Requested scopes:

~~~text
launch/patient
patient/Patient.read
patient/MedicationRequest.read
patient/AllergyIntolerance.read
patient/Condition.read
patient/Observation.read
~~~

`launch/patient` requests patient context. Each resource-specific `.read` scope requests read/search access to that resource for the authorized patient. The application requests no write, identity, wildcard, or offline scopes. The server may grant fewer or different scopes. The Connection screen shows the returned scope list; categories missing a returned read/search grant are marked unavailable. An explicitly absent Patient read grant stops demographic retrieval. If the server omits the list, individual request outcomes remain authoritative.

### Authorization sequence

1. `connect()` clears the prior app session and calls `FHIR.oauth2.authorize({ clientId, iss, redirectUri, scope, pkceMode: 'required' })`.
2. The SMART client discovers the issuer’s `.well-known/smart-configuration`, constructs the authorization request, manages OAuth state and PKCE, and redirects to the sandbox authorization server.
3. On the callback, `FHIR.oauth2.ready()` handles the response and the SDK’s authorization-code/access-token exchange.
4. Before retrieving records, `assertAuthorized()` requires the expected issuer, an access token, a valid patient ID, and a non-expired session when an expiry is supplied.
5. The app reads that Patient, checks its ID, and retrieves the four categories independently through the authorized SMART client.

The sandbox simulates identity and also permits open data access. PatientShare still requires an access token and patient context before its live retrieval path. A successful sandbox demonstration illustrates the protocol; it does not demonstrate production access enforcement. No open-server fallback is represented as authenticated.

## FHIR requests and use

All paths below are relative to the configured issuer; `{id}` comes from the authorized patient context.

| Request | Displayed information |
|---|---|
| `GET Patient/{id}` | Name, birth date, administrative gender |
| `GET MedicationRequest?patient={id}&_count=100` | Medication order, recorded instructions, status, intent, dates, prescriber, notes |
| `GET AllergyIntolerance?patient={id}&_count=100` | Allergy, manifestations, clinical/verification status, criticality, dates, notes |
| `GET Condition?patient={id}&_count=100` | Condition, source statuses, onset, recorded date, notes |
| `GET Observation?patient={id}&_count=100` | Results/vitals, units, components, source ranges/interpretation, status, dates, notes |

Search results must be R4 searchset Bundles. Only the requested resource type with a matching patient reference is displayed; included resources are excluded and IDs are deduplicated. Pagination is restricted to the configured issuer’s origin and FHIR path. Each category is limited to five pages of up to 100 requested entries; a visible notice identifies a partial result. Requests time out after 20 seconds. One failed category does not hide successful categories.

## Missing data, failures, and limitations

| Situation | Behavior |
|---|---|
| Missing field | **Not recorded**, or an explicit source absent-value reason |
| Successful search with no accepted records | **No records returned**; absence is not a clinical negative |
| Missing returned scope, HTTP 401/403, unsupported resource endpoint | **Unavailable**, with a safe explanation |
| Network/server failure, timeout, or invalid search response | **Could not retrieve**, with category retry when connected |
| Failed Patient/session validation | No usable patient record is shown; reconnect is offered |
| Five-page cap reached | Partial-result notice; the app does not claim completeness |

MedicationRequest is an order, not confirmation of current use or adherence. Recorded status and reference ranges are shown as source information. Unknown referenced medication/prescriber names remain references rather than fabricated labels. Dates preserve partial source precision and calendar day. PatientShare does not reconcile conflicting records, infer diagnoses, interpret results, resolve every FHIR reference, or display the full FHIR record.

The review summary contains only selected records and supported displayed fields. It is an unencrypted local text file or browser printout, not a complete clinical document. The patient header is off by default; omitting it does not de-identify free text or notes. No provider delivery, hosted sharing, encryption, QR code, revocation, SMART Health Link, or IPS is implemented.

## Data handling and responsible development

- Use synthetic sandbox or authored fictional sample data only. Do not enter or connect real patient information.
- Retrieved records and packet selections live in page memory. The SMART SDK stores authorization state, including its token, in tab-scoped `sessionStorage`. Do not inspect, copy, record, export, or commit that storage.
- Disconnect clears the app’s current SDK state and page data. It does not revoke a token upstream or delete downloaded/printed summaries.
- The app has no analytics, advertising, server-side record store, or secrets in its public configuration. Hosting, sandbox infrastructure, and chosen printers have their own data paths and logs.
- Do not include authorization URLs with codes/state, storage contents, token responses, passwords, or browser network payloads in screenshots, repositories, exports, or the demonstration video.
- AI tools assisted development, review, and documentation. Femi must personally understand, verify, and explain the submitted code and actual behavior. HL7 permits AI tools, libraries, and starter code; this statement does not imply that AI disclosure is a separate credential requirement.

## Credential requirement mapping (v0.1.3 evidence)

| Requirement | Evidence in this project | Status |
|---|---|---|
| 1. Working app and clear purpose | Patient review workspace, source details, grouped results, deliberate packet selection and Switch patient; library baseline/additions explained above | Implemented; public app, live selection and patient switching verified. Femi's recorded explanation is still required |
| 2. FHIR data retrieval and use | Patient plus four patient-scoped clinical searches and bounded pagination | Live v0.1.3 Patient, medication orders, conditions and observations retrieved; allergies returned empty. Positive allergy retrieval is documented in v0.1.2 history |
| 3. SMART workflow and settings | Official SDK, actual authorize/ready path, required PKCE, token/patient checks and six narrow requested scopes | Actual public authorization and patient context verified; Femi must show code and explain all seven mandatory SMART rows in his own words |
| 4. Accurate and understandable information | Source values/statuses, Not recorded, distinct empty/unavailable/failed states and historical/partial-record limitations | Live empty categories, missing source details and selected-record review verified; other failure and timing cases are controlled tests |
| 5. Responsible development | Synthetic-only boundary, limited reads, local state cleanup, no public secrets, documented limits | Implemented/documented and 50 tests passed; recording and final submitted materials must still be checked |

**Requirement 6: Not applicable.** The local review summary is not a validated Kill the Clipboard sharing implementation. No SMART Health Link or IPS claim is made.

These are development status statements, not a claim that the credential requirements are already satisfied. The final recording must itself show and explain requirements 1–5; this README supports it.

## Verification and source guide

The v0.1.3 source passes 50 Node tests; earlier v0.1.2 and v0.1.1 checkpoints ran 32 and 20. These cover normalization, source precision and absence, deliberate selection, issuer/token/patient and scope guards, patient filtering, pagination, timeout and retrieval states, plus session reset, stale SDK/FHIR responses, request cancellation and cleanup ordering. Controlled responses verify those cases; they do not replace the observed external SMART exchange.

The public source/deployment checkpoint, browser observations and remaining checks are recorded in [docs/VERIFICATION.md](docs/VERIFICATION.md). The latest public checkpoint covers v0.1.3; earlier v0.1.2 and v0.1.1 results remain labelled history. Public mobile/PDF and unobserved denial/expiry/partial-result scenarios must not be presented as verified. Reproduce the launch before recording, use the final source version, and describe unobserved denied-consent, expiry and partial-result scenarios as unverified or controlled tests rather than live results.

| File | Responsibility |
|---|---|
| `dist/app.js` | Interface, authorization entry/callback, session lifecycle, selection/export |
| `dist/config.js` | Issuer, client ID, scopes, categories, page cap |
| `dist/connection.js` | Authorized client checks and FHIR retrieval |
| `dist/model.js` | Safe source-to-display transformations |
| `dist/sample.js` | Authored fictional sample, separate from live retrieval |
| `dist/style.css` | Responsive layout, focus, print presentation |
| `tests/` | Unit checks |
| `docs/DEMO-REHEARSAL.md` | Current 7:20 rehearsal cues with pinned runtime code |
| `docs/VERIFICATION.md` | Verified source/deployment checkpoint, observed results and remaining checks |

## Submission preparation

The official deadline is **Sunday, December 27, 2026, 11:59 p.m. Eastern / 10:59 p.m. Central**. Required items are a working deployed application URL, accessible source repository matching the recording, a reproducible README, and an accessible YouTube demonstration. Aim for 6–8 minutes; the entire video must not exceed 10:00. Femi narrates and explains the actual app and code; camera is optional.

The v0.1.3 runtime is deployed, with public SMART retrieval, deliberate older-result selection and two-patient switching verified above. The inspected text-download result belongs to v0.1.2 history; it is not a new v0.1.3 download claim. This does not establish credential completion. Femi's narrated video, accessible YouTube link, unaided reviewer reproduction and explicit credential submission remain outstanding; no assignment has been submitted.

References: [Official credential requirements](https://confluence.hl7.org/spaces/HBC2C/pages/513541787/Week+12-13+Fall+2026+Credential+Requirements), [SMART JS client documentation](https://docs.smarthealthit.org/client-js/), [SMART Health IT launcher](https://launch.smarthealthit.org/), [official SDK source](https://github.com/smart-on-fhir/client-js).
