# PatientShare demonstration rehearsal

**Target length: 7:20. Strict uploaded-video maximum: 10:00.**

Femi should narrate the real behavior in his own words, show readable code, and be able to explain every component. AI, starter code, and library use are permitted; understanding the resulting app is required. Camera is optional. Use OBS Studio for screen and microphone, then review the complete uploaded YouTube recording for readability, audio, duration, and access.

## Recording gate

This is a rehearsal outline, not a completion claim. Do not record a credential-ready success narrative until a fresh launch on the final deployed origin has confirmed:

- The actual SMART authorization-code/access-token exchange and callback.
- A usable authorized patient context and actual Patient retrieval.
- Authorized category requests with truthful success, empty, unavailable, or failed outcomes.
- Working reviewer access, matching source version, and tested README instructions.

At the current checkpoint, browser QA reached synthetic patient login and consent with S256 PKCE. After Approve, the local test navigated to a Chrome error protocol page that browser policy prevented inspecting; callback/token/data retrieval remains unverified. No workaround or retry on that local session is planned. The earlier owner-private preview deployed successfully, but that receipt does not establish public Pages deployment or final-origin behavior. Public source publication and Pages hosting are approved; GitHub account authentication in the authorized browser is currently unavailable. Repository creation, Pages deployment, and a fresh final-origin SMART authorization-code/token exchange and authenticated FHIR retrieval remain pending. See [VERIFICATION.md](VERIFICATION.md). The fictional sample workflow was checked and cannot substitute for SMART evidence. A controlled synthetic `error=access_denied` callback also verified the declined banner, no patient data, and query removal; identify it as an injected error-path test rather than an observed sandbox Deny.

## Before pressing Record

1. Use synthetic data only. Close unrelated tabs and personal notifications.
2. Use the approved deployed start URL, not an expired development tunnel. Test the README from a fresh tab first.
3. Keep the submitted code version open at `dist/config.js`, `dist/app.js`, and `dist/connection.js`. Increase text size until readable in a trial recording.
4. Prepare a synthetic patient that the final verified sandbox actually offers. Do not promise fixed counts or particular clinical results.
5. Do not show session storage, tokens, token responses, callback URLs containing codes/state, or sensitive browser network payloads.
6. Rehearse the selection/download using synthetic content. Downloads are unencrypted; they should contain only deliberately selected records.
7. If a failure or unavailable category is demonstrated with a test fixture, identify it as a controlled test. Do not describe simulated behavior as an observed live sandbox response.

## Timed walkthrough

| Time | Screen/action | Explanation to cover |
|---|---|---|
| 0:00–0:40 | Start page and app purpose | PatientShare helps a patient understand selected records and prepare a deliberate review packet. Synthetic learning project; no clinical advice or provider delivery. Name Femi’s own contributions: patient review interface, source-aware details, selection, retrieval handling, and local packet. |
| 0:40–2:00 | Click Connect; choose verified synthetic patient; Login; Approve; return | Patient standalone launch through the official R4 sandbox. No real patient credentials. Show the actual authorization round trip only after it has been verified. Explain the simulated identity/open-data limits of this sandbox. |
| 2:00–3:15 | Overview, one or two record details, Connection retrieval status | Show actual returned Patient and category outcomes. Explain a patient-scoped request such as `MedicationRequest?patient={id}&_count=100` and how the result appears. Orders may be historical. Do not equate an empty allergy search with no allergies. |
| 3:15–5:20 | Actual configuration and authorization/retrieval code | Cover launch type, issuer and discovery, public client ID versus secret/token, every requested scope, granted-scope differences, exact redirect URI, `FHIR.oauth2.authorize()`, required S256 PKCE, `FHIR.oauth2.ready()` and SDK code/token exchange, then token/patient checks before FHIR requests. |
| 5:20–6:15 | Missing field and retrieval-state examples | Show **Not recorded**, actual empty/unavailable/failed cases where available, and explain tested cases that were not observed live. Describe independent categories, retry, 20-second timeout, and five-page partial-result limit. |
| 6:15–7:20 | Select records, Review packet, download; About your data | Selections and patient header start empty/off. Explain exactly what is in the unencrypted local file, that omitting the header does not de-identify notes, and that nothing is delivered to a provider. Explain synthetic source, token session storage, Disconnect limits, secret protection, and production limitations. State Requirement 6 is not applicable. |

## Code explanation prompts

Use the actual code on screen; avoid reading a prepared protocol claim that has not been verified.

- `dist/config.js`: Why this issuer? What does `launch/patient` supply? Why each of the five read scopes? Why no write/offline/identity scope?
- `connect()` in `dist/app.js`: Where is the redirect constructed? What does the SDK discover and manage? Why require PKCE?
- Callback section in `dist/app.js`: Why call `ready()`? Which exchange does the SDK complete? What does the application check afterward?
- `assertAuthorized()` and `fetchPatient()`: Why require the expected issuer, actual token, valid unexpired patient context, and matching returned Patient?
- `fetchCategory()`: Where is the patient ID inserted? What happens to another patient’s resource, pagination to another host, a denied category, or a timeout?
- `normalizeResource()`: How do missing values, source absent reasons, dates, units, and statuses remain accurate?
- `packetRecords()` and `downloadSummary()`: How does deliberate selection limit the exported summary? What does it omit? Why is it not a SMART Health Link or IPS?

## If the sandbox fails during rehearsal

Stop and describe the observed outcome accurately. Retry from the app’s entry point or reconnect after a session expiry. Preserve the blocker in development notes; do not use sample mode to imply a successful authorization. A usable sample demonstration can review the interface while the live-flow gate remains open.

## Final review

Watch the entire uploaded video. Confirm the app and code are readable, narration explains requirements 1–5, duration is within 10:00, no codes/tokens/secrets appear, and the YouTube link is accessible without an access request. Have someone follow the repository README and complete the same launch without help. Record the exact source commit/version and final app URL before submitting the four required items.
