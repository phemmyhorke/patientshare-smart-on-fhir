# PatientShare — SMART on FHIR

A patient-facing workspace for reviewing health records, understanding what the source actually says, and choosing individual records for a local review packet.

**Femi Oke | HL7 International Break the Code · Fall 2026 | v0.1.3 (submitted application)**

| Review materials | Link |
|---|---|
| **Launch the working app** | [Open PatientShare](https://phemmyhorke.github.io/patientshare-smart-on-fhir/) |
| **Source repository** | [View source code on GitHub](https://github.com/phemmyhorke/patientshare-smart-on-fhir) |
| **Submitted demonstration** | [Watch the 7:28 video on YouTube](https://youtu.be/e4m8zqFdG5I) |
| Verified application checkpoint | [Runtime commit](https://github.com/phemmyhorke/patientshare-smart-on-fhir/commit/0589613064742a337e1660c2735cab4ae8c6edb1) · [Passing build and deployment](https://github.com/phemmyhorke/patientshare-smart-on-fhir/actions/runs/52039384468) |

![PatientShare v0.1.3 showing connected synthetic patient record counts, including empty allergies](docs/patientshare-v013-overview.jpg)

*The submitted v0.1.3 interface during a verified SMART sandbox session. All patient information shown is synthetic; counts may vary between sessions.*

> **Demonstration only.** Do not connect or enter real patient data. This is not a clinical record, a clinical decision-support tool, a production sharing service, or a claim of privacy or regulatory compliance.

## Launch and try it

No installation or GitHub account is required for the hosted app.

### SMART sandbox (requirements 1–5)

1. Open [PatientShare](https://phemmyhorke.github.io/patientshare-smart-on-fhir/) and click **Connect a sandbox record**.
2. On the official SMART Health IT sandbox's **Patient Login** screen, select the exact synthetic patient **Mr. Bret Abdul Hayes**, then click **Login**. If an existing sandbox session takes you directly to consent, proceed with the synthetic patient offered by the sandbox.
3. Review the six requested permissions and click **Approve**. The browser returns to [the app callback](https://phemmyhorke.github.io/patientshare-smart-on-fhir/index.html). Confirm **Synthetic data · Connected**.
4. On **Overview**, inspect the patient and four record categories; open **Connection** to see the SMART settings, granted scopes and retrieval status.
5. **First action:** open **Health record → Results & vitals**, search for **Body Weight**, expand other results if present, and open an older observation. Select that individual record using **Include in packet**. In the verified session, the older October 10, 2017 result was 91 kg.
6. Open **Review packet** and confirm the chosen observation is the only selected record. The patient-details option is off by default. Use **Download text copy** or **Print or save as PDF** for local output.
7. Use **Switch patient** (top bar) or **Connection → Disconnect** to clear the current review. From Connection, click **Connect to sandbox** to start another authorization.

Sandbox fixtures and screens can change. If a category contains no returned records, inspect that state rather than treating it as proof of a clinical negative.

### Quick interface preview (fictional sample)

From the landing page, choose **Explore a fictional sample**. Open **Medications**, select **Lisinopril 10 mg tablet**, then open **Review packet**. You should see one selected record, not the entire chart. The fictional Alex Bennett example contains ten authored records. It demonstrates the interface independently of the sandbox; it does **not** demonstrate authorization or live FHIR retrieval.

## Requirement 1: Working app and clear purpose

PatientShare is designed for a patient preparing to review records for a discussion or appointment. Instead of presenting raw FHIR JSON, the app organizes medications, allergies, conditions and results into a readable review workspace. A user can locate a particular record, inspect its date and source details, and select only what is relevant to a local summary.

The four principal views are:

| View | Purpose |
|---|---|
| Overview | Patient context and category-level record counts/retrieval states |
| Health record | Search/filter records, inspect details and expand grouped result history |
| Review packet | Deliberate record selection, optional patient header, local text/print output |
| Connection | SMART configuration, authorization context, grants, retrieval status and disconnect |

The official SMART JS client library handles discovery, authorization, token exchange and FHIR transport. PatientShare adds its own responsive interface, five-resource normalization, explicit missing/retrieval states, grouped observations with source precision, per-record selection, local review packet and patient-switch cleanup. It is not an unchanged starter application. AI tools and libraries assisted development, review and documentation; the submitted demonstration explains the application and its implementation.

## Requirement 2: FHIR data retrieval and use

The application retrieves **FHIR R4** data through the authorized SMART client. The patient identifier comes from the SMART launch context. Requests are relative to the configured FHIR issuer.

| FHIR request | What PatientShare presents |
|---|---|
| `GET Patient/{id}` | Patient name, birth date and administrative gender |
| `GET MedicationRequest?patient={id}&_count=100` | Medication order, recorded instructions, status, intent, dates, prescriber and notes |
| `GET AllergyIntolerance?patient={id}&_count=100` | Allergy, manifestations, clinical/verification status, criticality, dates and notes |
| `GET Condition?patient={id}&_count=100` | Condition, source statuses, onset, recorded date and notes |
| `GET Observation?patient={id}&_count=100` | Results/vitals, values, units, components, reference ranges, interpretation, status and dates |

The verified v0.1.3 public session returned **48 medication orders, 43 conditions, 173 observations and no allergy records** for Mr. Bret Abdul Hayes. Earlier v0.1.2 verification returned one allergy record for Mr. Adolfo Marquardt, alongside medication, condition and observation records. These are observed synthetic results, not fixed fixtures or real clinical findings.

Each search must return a FHIR R4 searchset Bundle. The app checks the resource type and patient reference, excludes included resources, deduplicates identifiers, and follows pagination only within the configured issuer's origin and FHIR path. It limits each category to five pages of up to 100 requested entries, displays a partial-result notice if the cap is reached, and times out requests after 20 seconds. Categories retrieve independently.

Implementation: [dist/connection.js](dist/connection.js) · [dist/model.js](dist/model.js)

## Requirement 3: SMART workflow and settings

| Setting | Submitted application configuration |
|---|---|
| Launch type | Patient-facing standalone launch; public browser client |
| FHIR version | R4 |
| Issuer (FHIR base URL) | `https://launch.smarthealthit.org/v/r4/sim/WzMsIiIsIiIsIkFVVE8iLDAsMCwwLCIiLCIiLCIiLCIiLCIiLCIiLCIiLDAsMl0/fhir` |
| Client ID | `patientshare` |
| Client secret | None (public client) |
| Public redirect URI | `https://phemmyhorke.github.io/patientshare-smart-on-fhir/index.html` |
| Local redirect URI | `http://localhost:5173/index.html` |
| SMART library | Official `fhirclient` 3.0.2, pinned and served locally |
| Authorization | OAuth 2.0 authorization code flow, required PKCE (S256 observed) |
| Refresh/offline access | No offline scope requested; retrieval disables refresh-token use |

**Requested scopes**

```text
launch/patient
patient/Patient.read
patient/MedicationRequest.read
patient/AllergyIntolerance.read
patient/Condition.read
patient/Observation.read
```

The first scope requests patient context; the other five request narrowly scoped read/search access to the corresponding resource. No writes, wildcard scopes, identity scopes or offline access are requested. The Connection view reports actual returned grants; a missing explicit category-read grant prevents retrieval of that category.

**How the flow works**

1. The app clears the prior review context and calls `FHIR.oauth2.authorize()` with the configured client ID, issuer, callback, scopes and `pkceMode: 'required'`.
2. The SDK discovers the issuer's SMART configuration, constructs the authorization request, handles OAuth state and PKCE, and redirects the browser for login/consent.
3. On return, `FHIR.oauth2.ready()` handles the response and the SDK exchanges the authorization code for the access token.
4. `assertAuthorized()` checks the expected issuer, access token, valid patient ID and expiry when supplied.
5. The app reads the authorized Patient, confirms the returned ID, then retrieves the four clinical categories through the authorized client.

The redirect URI is computed relative to the app's actual origin/path, preserving the GitHub Pages repository prefix. The SMART Health IT test launcher accepts this public client ID without a production registration or secret. The simulator also permits open access to synthetic data; PatientShare's live path still requires token and patient context. The sandbox demonstration establishes the observed SMART flow, not production enforcement.

Implementation: [dist/config.js](dist/config.js) · [dist/app.js](dist/app.js) · [dist/connection.js](dist/connection.js)

## Requirement 4: Accurate and understandable information

PatientShare shows recorded values, units, dates, statuses and available source detail. Related observations are grouped into a dated history; a user can inspect and select a specific older result rather than automatically including the latest or all results. The app preserves source precision, including exact recorded values in details where the display is rounded. Doses and reference ranges are not rounded.

| Source or retrieval situation | Display behavior |
|---|---|
| Missing field | **Not recorded**, or explicit source absent-value reason |
| Successful search returning no accepted record | **No records returned** |
| Missing scope, HTTP 401/403 or unsupported endpoint | **Unavailable**, with an explanation |
| Network/server failure, timeout or invalid response | **Could not retrieve**, with category retry when connected |
| Failed Patient/session validation | No usable patient record displayed; reconnect offered |
| Pagination cap reached | Partial-result notice; no claim of completeness |

A MedicationRequest is an order, not proof that the patient currently takes the drug. A missing allergy record is not proof of no allergy. Source ranges and interpretations are shown as recorded, not generated as diagnoses. Partial dates retain source precision, unknown references are not assigned invented names, and conflicting clinical information is not reconciled or interpreted by the app.

## Requirement 5: Responsible development

- Use only synthetic sandbox and clearly labelled fictional data. The app is read-only; it never writes to the FHIR server.
- Live retrieval requires a valid patient context and token. The SMART SDK keeps authorization state in tab-scoped session storage; patient records and review selections are held in page memory.
- **Switch patient** and **Disconnect** clear the local review and owned SMART session state, cancel outstanding retrieval and prevent late responses from restoring a retired patient context.
- Disconnect does not revoke a token upstream or sign out of the sandbox identity provider. The app does not contain secrets, analytics, advertising or a server-side patient-record store.
- The local review packet includes only deliberately selected supported fields. The patient header is optional and off by default; omitting it is not de-identification. Exports are unencrypted text or browser print output. Downloaded or printed copies remain outside app control.
- Do not publish credentials, access tokens, authorization codes, state values, or real patient information in screenshots or exports. Hosting, sandbox and printing systems have their own data paths.

The public v0.1.3 verification observed a transition from Bret to a different synthetic patient, **Aarav HTMA-Demo**, after switching and re-authorizing. The new review contained no prior patient records or selections. The controlled tests also cover late responses and cleanup ordering; they are not claims of observed live security races. Detailed findings and limitations are preserved in [the verification record](docs/VERIFICATION.md).

## Requirement 6: Not applicable

The selected-record summary is a local review aid, not a validated **Kill the Clipboard** implementation. This version does not provide hosted sharing, SMART Health Links, IPS, QR sharing, encryption or withdrawal of access to previously exported copies.

## Run locally and inspect the code

Prerequisites: Node.js 18+, npm, Python 3 and a modern browser with JavaScript and tab session storage enabled. Internet access is required for the live SMART flow.

```sh
git clone https://github.com/phemmyhorke/patientshare-smart-on-fhir.git
cd patientshare-smart-on-fhir
npm ci --ignore-scripts
npm test
npm run build
python3 -m http.server 5173 --directory dist
```

On Windows, use `py -3 -m http.server 5173 --directory dist` if Python is installed through the Windows launcher. Open [http://localhost:5173/](http://localhost:5173/). Do not open the HTML as a file URL. The build copies pinned SMART JS and IBM Plex Sans assets/licenses into the static app; no application backend or framework compilation is needed.

| Source | Responsibility |
|---|---|
| [dist/app.js](dist/app.js) | Views, SMART entry/callback, session lifecycle, selection and export |
| [dist/config.js](dist/config.js) | Issuer, client ID, scopes, categories and page limits |
| [dist/connection.js](dist/connection.js) | Authorized client validation and retrieval |
| [dist/model.js](dist/model.js) | Source-to-display transformations |
| [dist/sample.js](dist/sample.js) | Labelled fictional sample |
| [dist/style.css](dist/style.css) | Responsive layout, typography, keyboard focus and print presentation |
| [tests/](tests/) | Automated regression/behavior tests |

## Verification and limitations

**50 automated tests passed, 0 failed** in the submitted v0.1.3 application checkpoint. Tests cover normalization, missing fields, precision, deliberate selection, issuer/token/patient/scope checks, patient filtering, bounded paging, timeout/failure handling, session reset and stale responses. Eighteen session regressions were added for v0.1.3; fourteen failed against the pinned prior baseline. The public SMART run separately verified real synthetic retrieval and two-patient switching.

- [Detailed verification history](docs/VERIFICATION.md): observed v0.1.3, v0.1.2 and v0.1.1 results, tests, source and deployment evidence.
- [Typography verification](docs/TYPOGRAPHY.md): earlier design and readability work.
- [Demo rehearsal guide](docs/DEMO-REHEARSAL.md): implementation walkthrough.
- [Original pre-revision README](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/5479efca934b77a953b1141853864ceb4f1692bb/README.md): complete historical documentation.

A completed native PDF save, a fresh public v0.1.3 mobile viewport test, and live cancellation/401 race behavior were not verified. Earlier historical and controlled tests are separately labelled. This repository documents the submitted application; the credential decision remains with HL7.

## References and license

[HL7 credential requirements](https://confluence.hl7.org/spaces/HBC2C/pages/513541787/Week+12-13+Fall+2026+Credential+Requirements) · [HL7 README example](https://confluence.hl7.org/spaces/HBC2C/pages/515411650/An+Example+of+a+Stalwart+README+Submission) · [SMART JS client documentation](https://docs.smarthealthit.org/client-js/) · [SMART Health IT launcher](https://launch.smarthealthit.org/) · [FHIR R4](https://hl7.org/fhir/R4/)

PatientShare code is licensed under Apache-2.0. Third-party library and font licenses remain in place. This application is separate from Femi Oke's consent-aware FHIR research prototype.
