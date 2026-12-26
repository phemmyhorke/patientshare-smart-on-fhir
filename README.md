# PatientShare

PatientShare is a patient review workspace for synthetic SMART on FHIR R4 records. Patients can review medications, allergies, conditions, and results; inspect source details; and deliberately choose individual records for a local review summary.

Built for Femi Oke’s HL7 International Break the Code Fall 2026 credential project. This is a separate project from his consent-aware FHIR research prototype.

**Synthetic demonstration data only. No medical advice, clinical-use, privacy-compliance, or production-security claims.**

## v0.1.2 source release — deployment verification pending

The approved v0.1.2 application source is published as [commit `2d208dd4708df88ebc112b2971220f291b4681e3`](https://github.com/phemmyhorke/patientshare-smart-on-fhir/commit/2d208dd4708df88ebc112b2971220f291b4681e3) on `v0.1.2-fixes`, based on `48112974163aec18ca559ea7dec4d73458aa95c6`. This release-note update changes documentation only. Deployment and final-origin SMART, paging, grouped-result and export verification are pending. The last verified deployed runtime is **v0.1.1**, commit `918e49c98c8b712e6af5b657d17a127dce9ecf41`.

Part 1 adds the exact-FHIR-base paging allowance, observation display numbers with full **Value as recorded** details, dated result groups/trends, and **Print or save as PDF** with a secondary text copy. Medication doses and reference ranges are never rounded. Source unit conflicts suppress trends; retracted results do not lead a group when a usable result exists. BP compaction requires distinct systolic/diastolic components and preserves short decimal precision. SMART configuration and authorization settings are unchanged; no dependencies or app network calls were added. Part 2 is deferred.

The supplied patch passed **28 tests**. Four regression tests—coded unit identity, visible-lead group order, distinct BP roles and BP decimal precision—bring the approved application to **32 passed, 0 failed**. Release preflight reconfirmed all 32 tests, static build and `git diff --check`; the build-only font-license mode change was restored. The published application files match the approved review ZIP exactly.

Local sample checks confirmed **118/76 mmHg**, full source component labels in details, a two-record BP/Lisinopril packet with the patient header off, search/clear restoring ten sample records, visible 3px focus, dialog Tab/Shift+Tab containment and Escape focus restoration. Desktop and a 390px iframe (375px content after its classic scrollbar) showed no horizontal overflow.

The new local SMART attempt reached **Mr. Bret Abdul Hayes → Login → consent**. After Approve, browser URL policy blocked inspection of a `chrome-error` protocol navigation; a fresh canonical local `/index.html` showed the landing page. No positive connected-session evidence, successful v0.1.2 paging or live grouped-result expansion was verified. The blocked attempt was not retried; v0.1.1 live results do not establish v0.1.2 success.

The print action was invoked and its suggested PDF title changed, but no completed PDF was observable. Text download was announced, but capture timed out; current-browser export contents remain unverified. Controlled print-lifecycle probes passed separately. Source publication is approved. No v0.1.2 workflow or deployment result is claimed yet; final-origin SMART and export checks must precede a credential-ready success narrative.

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

Both entry points and the source README were verified accessible without account authentication for v0.1.1. The v0.1.2 deployment and final-origin behavior remain pending. Use the trailing-slash entry or explicit `index.html`. The app computes its callback from the actual origin and retains the repository prefix. The official synthetic sandbox accepts this public client without a client secret or production registration.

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

## Launch the SMART sandbox flow (v0.1.1 verified history)

These steps describe the public flow verified at the checkpoint above. Sandbox sessions and available synthetic records can change.

1. Open the canonical Pages starting URL above, or http://localhost:5173/ for local development. The public app does not require a GitHub account.
2. Click **Connect a sandbox record**. Do not choose the fictional sample for an authorization demonstration.
3. If the official SMART Health IT R4 sandbox shows **Patient Login**, choose a synthetic patient from the **Patient** dropdown and click **Login**. If it shows consent directly, review that screen and continue with **Approve**. For the populated-patient demonstration, choose the exact dropdown label **Mr. Bret Abdul Hayes**, not the separately listed **Bret Abdul Hayes**. The first checkpoint proceeded directly to consent for an unestablished reason; the second displayed Patient Login. No personal patient account or real health information is needed.
4. Review the six requested permissions and click **Approve**.
5. Return to **https://phemmyhorke.github.io/patientshare-smart-on-fhir/index.html**. A successful launch shows **SMART sandbox connected**, a patient header, and independent retrieval results. Open **Connection** to confirm the selected patient was retrieved, the configuration, granted permissions and category results. The first observed patient was **Aarav HTMA-Demo**, with all four clinical categories empty. The second patient, **Bret Abdul Hayes**, returned medications and conditions, empty allergies and a failed observation retrieval. Availability and counts can change; empty searches do not establish an absence of clinical history.
6. When clinical records are available, open **Health record**, inspect a record, select it, and open **Review packet**. Check each selected item, optionally enable the patient header, then download the local summary. If the chosen live patient has no returned clinical records, the live packet remains empty; do not substitute sample records into that session.
7. **Refresh records** repeats the authorized retrieval. **Disconnect** clears this page's records/selections and the SDK session state used by the app. It does not sign out of the sandbox or revoke its token. Do not assume which sandbox screen a later connection will present.

For a deterministic, separate packet demonstration, open **Connection**, choose **Disconnect** if connected, then choose **Explore a fictional sample** from the starting screen. It contains ten authored fictional records for Alex Bennett. The sample banner and source labels remain visible; this mode performs no SMART authorization or sandbox retrieval.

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

## Credential requirement mapping (v0.1.1 evidence)

| Requirement | Evidence in this project | Status |
|---|---|---|
| 1. Working app and clear purpose | Patient workspace, record details, deliberate selections, local review packet | Public app/live connection, one-order packet selection/download and downloaded text contents verified |
| 2. FHIR data retrieval and use | Five resource types, patient-scoped requests, pagination and retrieval states | Actual Patient, medications and conditions retrieved; live empty allergies and failed observations also observed |
| 3. SMART workflow and settings | Official SDK, actual configuration, authorize/ready, required PKCE, token/patient checks | Public consent/Approve/callback completed; app reported token and patient context; six requested scopes matched grants |
| 4. Accurate and understandable information | Explicit missing/empty/unavailable/failed states; historical and partial-record warnings | Live medication details, empty and failed-category states checked; other failure cases remain controlled tests |
| 5. Responsible development | Synthetic-only scope, limited reads, local data handling, secret protection, documented limits | Implemented/documented; final materials must be checked |

**Requirement 6: Not applicable.** The local review summary is not a validated Kill the Clipboard sharing implementation. No SMART Health Link or IPS claim is made.

These are development status statements, not a claim that the credential requirements are already satisfied. The final recording must itself show and explain requirements 1–5; this README supports it.

## Verification and source guide

The v0.1.2 source passes 32 Node tests; the preceding v0.1.1 checkpoint ran 20. These cover normalization, zero/false values, dates, source absent reasons, selection precision, issuer/token/patient checks, explicit Patient/category scope restrictions, patient filtering, pagination boundaries/cap, timeout, and distinct retrieval states. Mocked unit responses verify behavior; they do not prove the external SMART exchange.

The public source/deployment checkpoint, browser observations and remaining checks are recorded in [docs/VERIFICATION.md](docs/VERIFICATION.md). The verified public-origin launches described there are v0.1.1 history, not v0.1.2 success. The v0.1.2 public deployment and live checks remain pending. Reproduce the launch before recording, use the final source version, and describe unobserved denied-consent, expiry and partial-result scenarios as unverified or controlled tests rather than live results.

| File | Responsibility |
|---|---|
| `dist/app.js` | Interface, authorization entry/callback, session lifecycle, selection/export |
| `dist/config.js` | Issuer, client ID, scopes, categories, page cap |
| `dist/connection.js` | Authorized client checks and FHIR retrieval |
| `dist/model.js` | Safe source-to-display transformations |
| `dist/sample.js` | Authored fictional sample, separate from live retrieval |
| `dist/style.css` | Responsive layout, focus, print presentation |
| `tests/` | Unit checks |
| `docs/DEMO-REHEARSAL.md` | Gated 7:20 rehearsal plan |
| `docs/VERIFICATION.md` | Verified source/deployment checkpoint, observed results and remaining checks |

## Submission preparation

The official deadline is **Sunday, December 27, 2026, 11:59 p.m. Eastern / 10:59 p.m. Central**. Required items are a working deployed application URL, accessible source repository matching the recording, a reproducible README, and an accessible YouTube demonstration. Aim for 6–8 minutes; the entire video must not exceed 10:00. Femi narrates and explains the actual app and code; camera is optional.

The public repository now includes the approved v0.1.2 source; its deployment and final-origin verification remain pending. The public-origin SMART/Patient checkpoints above are verified v0.1.1 history. This does not establish credential completion. Femi's narrated video, accessible YouTube link, unaided reviewer reproduction and explicit credential submission remain outstanding; no assignment has been submitted.

References: [Official credential requirements](https://confluence.hl7.org/spaces/HBC2C/pages/513541787/Week+12-13+Fall+2026+Credential+Requirements), [SMART JS client documentation](https://docs.smarthealthit.org/client-js/), [SMART Health IT launcher](https://launch.smarthealthit.org/), [official SDK source](https://github.com/smart-on-fhir/client-js).
