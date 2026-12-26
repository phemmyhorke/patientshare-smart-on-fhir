# Verification status

## v0.1.2 source release — deployment verification pending

Approved application source: [commit `2d208dd4708df88ebc112b2971220f291b4681e3`](https://github.com/phemmyhorke/patientshare-smart-on-fhir/commit/2d208dd4708df88ebc112b2971220f291b4681e3), based on `48112974163aec18ca559ea7dec4d73458aa95c6`, published on `v0.1.2-fixes`. This release-note update is documentation only. No v0.1.2 workflow, deployment or final-origin live-verification result is claimed yet. Last verified deployed runtime: v0.1.1 at `918e49c98c8b712e6af5b657d17a127dce9ecf41`. Part 2 remains deferred.

| Check | Observed result and limit |
|---|---|
| Tests/build | Supplied patch: 28 passing tests. Four added regressions bring the approved application to **32 passed, 0 failed**. Release preflight reconfirmed 32 tests, static build and `git diff --check`; font-license mode was restored. |
| Public v0.1.2 verification | Pending manual Pages deployment, isolated final-origin SMART retrieval/paging/group expansion, and completed PDF/text export verification. |
| Source safeguards | Medication doses/reference ranges retain source precision; changed observation displays keep **Value as recorded**. Trend unit identities and visible-lead ordering are checked; BP roles must be distinct and short decimals remain unchanged. Config/client/issuer/scopes/PKCE/callback are unchanged; connection changes are limited to the one paging-boundary allowance. |
| Sample record/packet | BP **118/76 mmHg**, full component labels in source details, two-record BP/Lisinopril packet and patient-header default off verified. |
| Layout/keyboard | Desktop Before/After used matching viewports; the final 390×844 iframe with 375px content showed no horizontal overflow, including its two-record packet. Mobile patient name/avatar alignment and desktop Review packet count 2 fit were checked. Search/clear restored ten sample records; 3px focus, dialog Tab/Shift+Tab wrap and Escape restoration passed. |
| Local SMART | Patient Login selected **Mr. Bret Abdul Hayes**, then Login and consent. After Approve, browser URL policy blocked inspection of `chrome-error` navigation. Fresh canonical local `/index.html` showed landing; no positive connected session or live paging/group-expansion success was verified. No retry. |
| Print | Native print invoked and suggested PDF title changed; no completed PDF file was observable. Controlled lifecycle probes passed separately. |
| Text export | Download announcement observed; capture timed out, so current-browser file contents are unverified. The inspected 727-byte v0.1.1 summary below remains evidence only for v0.1.1. |

The paging test covers the supplied sandbox-style next-link format; it does not establish the cause of the historical observation failure or a successful live fix. Those claims require later observation on an approved deployed version. Private QA exports and input files do not belong in the tracked source package.

The following sections preserve **v0.1.1 history**.

## Source and public deployment (v0.1.1)

Application checkpoint: **PatientShare v0.1.1**, tested deployed commit [`918e49c98c8b712e6af5b657d17a127dce9ecf41`](https://github.com/phemmyhorke/patientshare-smart-on-fhir/commit/918e49c98c8b712e6af5b657d17a127dce9ecf41). The application files retain baseline `9e9b2ad111771f14e8a52639f89d820f90dc9a4b`; the public snapshot adds the approved Apache-2.0 license, notices, documentation and manual Pages workflow.

| Check | Verified result |
|---|---|
| Public source | New, separate `phemmyhorke/patientshare-smart-on-fhir` repository; existing research repositories were not modified. |
| Source integrity | All 34 remote snapshot files matched the approved package by Git blob SHA, without extra or missing files. Only fresh public history was used; private repository history was not imported. |
| Anonymous source access | The immutable-commit README returned HTTP 200 without authentication/cookies and matched the local approved bytes. |
| Build and deployment | [Workflow 52019278232](https://github.com/phemmyhorke/patientshare-smart-on-fhir/actions/runs/52019278232) completed successfully: clean installation with lifecycle scripts disabled, 20 tests, static build, artifact upload and Pages deployment. [Build job 160839578483](https://github.com/phemmyhorke/patientshare-smart-on-fhir/actions/runs/52019278232/job/160839578483) recorded 20 passed, 0 failed.  |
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
| Clinical categories | MedicationRequest, AllergyIntolerance, Condition and Observation each showed **No records returned**. This is an observed empty-search result, not a claim that clinical history is absent. This first checkpoint contained no returned clinical records. |
| Public layout | Desktop and 390×844 mobile views were inspected with no observed horizontal overflow. |
| Keyboard focus | Refresh records received the visible 3px solid keyboard-focus outline. |

No token values, authorization codes, raw token responses or session-storage contents were inspected or copied. This checkpoint verifies the observed app flow and its truthful result states; it is not a production identity, access-enforcement or clinical-conformance assessment.

## Second live checkpoint: populated synthetic patient

A separate isolated cloud-browser test used the normal public entry and sandbox flow on **December 26, 2026**. It did not change the application or retry failed requests.

| Step | Observed result |
|---|---|
| Patient Login | Selected the exact dropdown entry **Mr. Bret Abdul Hayes**, distinct from the also-listed **Bret Abdul Hayes**, and clicked **Login**. |
| Consent and return | Approved the six narrow permissions, returned to the clean final `/index.html`, and confirmed a connected session guard with exactly six grants. |
| Patient and categories | Patient **Bret Abdul Hayes**; 48 MedicationRequest records and 43 Condition records; allergies **No records returned**; observations **Could not retrieve**. No observation values or cause of failure were established, and no retry was made. |
| Source detail | Opened a hydrochlorothiazide 25 mg order: **Completed**, intent **Order**, written **November 19, 2024**; source `MedicationRequest/2a89ee40-606f-4df2-f56c-d845bec0b0c4`. Historical order status was shown rather than inferred current use. |
| Deliberate packet | Selected exactly that one order; Review packet contained only that order and the patient header remained off. |
| Download | Download completed. The **727-byte** text summary, prepared `2026-12-26T22:41:22.847Z`, was inspected: exactly the selected hydrochlorothiazide order, the patient-header omission statement with no patient header name, and no authorization material. |

Synthetic downloaded summaries and browser screenshots remain private and are not added to the public source repository.

## Separate sample and controlled checks

The explicitly labelled fictional sample contains ten authored records for Alex Bennett. Earlier local checks covered desktop and 390px/320px layouts, record details, search, deliberate selection, local download contents and dialog focus. These checks demonstrate sample presentation and packet behavior; they do not substitute for authenticated clinical retrieval.

The 20 automated tests use controlled responses for normalization, selection, scope/session/patient validation, patient filtering, pagination boundaries/cap, timeout and distinct retrieval states. A synthetic `error=access_denied` callback previously verified the declined banner, no loaded patient and query cleanup. That was an injected error-path check, not an observed click on the sandbox's Deny control.

## Still to verify or complete

- Populated observation rendering remains unverified. Live medication/condition retrieval, one-order selection and the downloaded summary contents were verified.
- Actual sandbox Deny/interrupted consent, expiry/reconnect, and partial-result scenarios. The observation failure above was observed without establishing its cause. Controlled tests already cover selected failure logic; do not present them as observed live responses.
- Broader keyboard, accessibility and responsive coverage beyond the observed screens/devices; print preview has not been checked.
- Final documentation/source version freeze after the remaining verification, matching Library package and unaided README reproduction.
- Femi's narrated 6–8 minute video, accessible YouTube link and separately authorized credential submission. No assignment has been submitted.

The local summary is unencrypted and is neither a SMART Health Link nor an IPS document. **Requirement 6 remains Not applicable.**
