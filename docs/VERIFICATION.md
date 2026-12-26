# Verification status

## Source and public deployment

Application checkpoint: **PatientShare v0.1.1**, published commit [`f25c9a7270c4c7e5b1be771f6109a3444a90139f`](https://github.com/phemmyhorke/patientshare-smart-on-fhir/commit/f25c9a7270c4c7e5b1be771f6109a3444a90139f). The application files retain baseline `9e9b2ad111771f14e8a52639f89d820f90dc9a4b`; the public snapshot adds the approved Apache-2.0 license, notices, documentation and manual Pages workflow.

| Check | Verified result |
|---|---|
| Public source | New, separate `phemmyhorke/patientshare-smart-on-fhir` repository; existing research repositories were not modified. |
| Source integrity | All 34 remote snapshot files matched the approved package by Git blob SHA, without extra or missing files. Fresh history contained the public initial license commit and the reviewed snapshot. |
| Anonymous source access | The immutable-commit README returned HTTP 200 without authentication/cookies and matched the local approved bytes. |
| Build and deployment | [Workflow 52018152625](https://github.com/phemmyhorke/patientshare-smart-on-fhir/actions/runs/52018152625) completed successfully: clean installation with lifecycle scripts disabled, 20 tests, static build, artifact upload and Pages deployment. [Build job 160835993117](https://github.com/phemmyhorke/patientshare-smart-on-fhir/actions/runs/52018152625/job/160835993117) recorded 20 passed, 0 failed.  |
| Public entry | `https://phemmyhorke.github.io/patientshare-smart-on-fhir/` and explicit `index.html` both returned HTTP 200 anonymously. |
| Asset integrity | At 22:30:19 UTC on December 26, 2026, 21 anonymous requests covering both entry points and all app assets, including the SDK, four fonts and notices/licenses, matched the approved package byte-for-byte. These checks requested no sandbox or authorization endpoints. |

## Live public SMART checkpoint

The following observations came from the actual public app entry in Chrome on **December 26, 2026 at approximately 22:30 UTC**. Only the official synthetic sandbox was used.

| Step | Observed result |
|---|---|
| Entry and Connect | Opened the canonical public trailing-slash entry and clicked **Connect a sandbox record**. |
| Sandbox consent | Official sandbox consent requested the six configured narrow permissions. The sandbox proceeded directly to consent; the reason was not established. No personal account or real health information was entered. |
| Approve and callback | Clicked **Approve** and returned to `/patientshare-smart-on-fhir/index.html`; callback query cleared. |
| Session | UI showed **SMART sandbox connected**. Connection reported **Access token and patient context received**. The implemented live path requires those checks before retrieval. |
| Configuration | Connection showed patient standalone/public client, authorization code with S256 PKCE, client ID `patientshare`, the exact final callback and expected issuer. |
| Permissions | Six requested scopes matched six granted scopes: patient context plus Patient, MedicationRequest, AllergyIntolerance, Condition and Observation read access. |
| Patient | Synthetic patient **Aarav HTMA-Demo** appeared with retrieved demographics; Connection showed **Patient: Retrieved**. |
| Clinical categories | MedicationRequest, AllergyIntolerance, Condition and Observation each showed **No records returned**. This is an observed empty-search result, not a claim that clinical history is absent. Nonempty live clinical rendering remains unverified at this checkpoint. |
| Public layout | Desktop and 390×844 mobile views were inspected with no observed horizontal overflow. |
| Keyboard focus | Refresh records received the visible 3px solid keyboard-focus outline. |

No token values, authorization codes, raw token responses or session-storage contents were inspected or copied. This checkpoint verifies the observed app flow and its truthful result states; it is not a production identity, access-enforcement or clinical-conformance assessment.

## Separate sample and controlled checks

The explicitly labelled fictional sample contains ten authored records for Alex Bennett. Earlier local checks covered desktop and 390px/320px layouts, record details, search, deliberate selection, local download contents and dialog focus. These checks demonstrate sample presentation and packet behavior; they do not substitute for authenticated clinical retrieval.

The 20 automated tests use controlled responses for normalization, selection, scope/session/patient validation, patient filtering, pagination boundaries/cap, timeout and distinct retrieval states. A synthetic `error=access_denied` callback previously verified the declined banner, no loaded patient and query cleanup. That was an injected error-path check, not an observed click on the sandbox's Deny control.

## Still to verify or complete

- Nonempty live clinical-category rendering and selection, using available synthetic sandbox records.
- Actual sandbox Deny/interrupted consent, expiry/reconnect, and applicable live category-failure or partial-result scenarios. Controlled tests already cover selected failure logic; do not present them as observed live responses.
- Broader keyboard, accessibility and responsive coverage beyond the observed screens/devices; print preview has not been checked.
- Final documentation/source version freeze after the remaining verification, matching Library package and unaided README reproduction.
- Femi's narrated 6–8 minute video, accessible YouTube link and separately authorized credential submission. No assignment has been submitted.

The local summary is unencrypted and is neither a SMART Health Link nor an IPS document. **Requirement 6 remains Not applicable.**
