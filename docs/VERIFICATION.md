# Verification status

## v0.1.3 verified public checkpoint

Runtime/source [**0589613064742a337e1660c2735cab4ae8c6edb1**](https://github.com/phemmyhorke/patientshare-smart-on-fhir/commit/0589613064742a337e1660c2735cab4ae8c6edb1), deployed through [workflow 52039384468](https://github.com/phemmyhorke/patientshare-smart-on-fhir/actions/runs/52039384468). Its build/deploy succeeded with **50 tests, 50 passed, 0 failed**. At **2026-12-27T01:41:41Z**, all 21 anonymous URLs covering both entries and all 20 runtime files returned HTTP 200 and exact source bytes. Later documentation-only commits preserve that runtime.

This release adds the connected top-bar **Switch patient** shortcut and preserves **Connection → Disconnect**. It clears patient-specific state and returns to Connection. Disconnect aborts retired FHIR reads; a new authorization waits for their SDK cleanup. SDK authorize/ready operations are serialized, stale completions are ignored, and only owned session keys are cleared. The configured issuer, client, scopes, PKCE and callback are unchanged; no SDK or dependency update was made.

- **50/50 tests passed**, including 18 new actual-source session regressions. The same 18 tests against pinned `06f4405cc8ccdec1c218cb64f7fffe0b640faee6` produced 4 passes and 14 failures. Controlled tests cover delayed Patient/category/retry responses, stale SDK writes and callbacks, malformed state, request cancellation, late-401 cleanup ordering, and stopping old pagination.
- Static build and diff checks passed. Config, SDK, model, authored fixtures and existing tests match the prior source. Project version changes to 0.1.3; dependency inputs remain unchanged.
- At the actual candidate starting page, the labelled fictional sample still displayed ten records and supported deliberate one-record packet selection with the patient header off.
- A separate, clearly labelled internal controlled-session fixture (no SMART authorization) displayed the new button. Clicking it after searching/selecting a BP record returned Connection, removed the patient and print packet, and focused main. Keyboard focus on Switch patient used the existing 3px outline. Desktop content width/scrollWidth were 1333/1333. The 390px iframe had 375px content and no overflow; the 320px iframe had 305px content and wrapped the control without overflow. The live-patient status row was corrected to take a full narrow-screen row so it did not compress the name. No fixture code is included in production.
- A separate public v0.1.2 normal flow tested **Adolfo → Disconnect → Connect → Mr. Bret Abdul Hayes**. The official picker appeared again; Bret returned distinct demographics, 48 medication orders, 43 conditions, 173 observations and no allergies returned, with empty search/default filter/no selected packet. Available fixtures changed between launches. This is evidence for the unchanged sandbox flow, not a completed v0.1.3 test.

The public v0.1.3 normal-flow checkpoint on December 27, 2026 UTC observed:

| Check | Observed outcome |
|---|---|
| Patient A | Official Patient Login/consent returned **Mr. Bret Abdul Hayes** with 48 medication orders, no allergies returned, 43 conditions and 173 observations. |
| Deliberate old state | Results & vitals filter, Body Weight search and nine older results expanded. Selected **October 10, 2017 — 91 kg**, enabled patient details, opened its details and closed with Escape. |
| Actual top-bar Switch patient | Returned to Connection: synthetic-data status, **Not connected**, Connect to sandbox. Prior patient rows/name, packet badge, grants/retrieval display and detail dialog absent. No automatic authorization. |
| Patient B | Normal next Connect opened Patient Login; exact **Aarav HTMA-Demo → Login → consent → Approve** returned to the clean callback. Distinct Aarav patient, all four categories **No records returned**. |
| New review context | All records filter, blank search, zero shown/selected and no dialog. Packet **No records selected**, with no Bret/2017 weight. The empty packet has no identity checkbox, so its UI checkbox state is not claimed; controlled tests cover internal reset. |
| Refresh and reload | Refresh retained only Aarav and four empty categories; Switch patient stayed available during loading. Browser reload restored Aarav without a new launch or prior Bret data. |
| Existing Connection → Disconnect | Immediate Not connected display with patient/grants/retrieval sections and selections removed. Reload returned to the landing page: no selected patient region, Switch patient control, prior patient name, packet badge or automatically restored session. |
| Separate fictional sample | Fresh public tab showed Alex Bennett, labelled Fictional sample, and ten records (2 medications, 2 allergies, 2 conditions, 4 observations), with no Switch patient button. One lisinopril record selected; packet patient-details checkbox unchecked. Connection showed sample mode/no authorization performed and sample category labels. Reload returned to landing with no sample patient or packet. |

No completed native PDF or fresh public mobile result is claimed. The cancellation/late-401 checks are controlled regressions, not live race observations. The app does not force the sandbox picker or sign out upstream.


## v0.1.2 verified public checkpoint

Application [**2d208dd4708df88ebc112b2971220f291b4681e3**](https://github.com/phemmyhorke/patientshare-smart-on-fhir/commit/2d208dd4708df88ebc112b2971220f291b4681e3); verified deployed source [**f0f3438ca3896712df38243a35f403f6d5dcf3af**](https://github.com/phemmyhorke/patientshare-smart-on-fhir/commit/f0f3438ca3896712df38243a35f403f6d5dcf3af). Later documentation-only commits preserve that runtime. No token values, authorization codes, raw responses or storage were inspected or copied.

| Check | Observed result and limit |
|---|---|
| Build/deployment | [Workflow 52028037159](https://github.com/phemmyhorke/patientshare-smart-on-fhir/actions/runs/52028037159) succeeded at B. Build job 160867535007: **32 tests, 32 passed, 0 failed**, static build ready. Deploy job 160867621740 succeeded. Supplied patch 28 plus four regressions explains 32. |
| Source/access | A matched the 34-file approved ZIP; B changed only three docs. At December 26, 23:58:36 UTC, both entries/all 20 files (21 URLs; four fonts/SDK/licenses included) returned HTTP 200 and matched approved bytes anonymously, without sandbox requests. |
| SMART | Fresh public Connect → Patient Login → exact **Mr. Adolfo Marquardt** → Login → six-permission consent → Approve → clean final index.html. Connection reported token/patient context, patient-standalone public client, S256 PKCE and six requested/granted scopes. |
| Retrieval | Synthetic Patient **Adolfo Marquardt**; **7 MedicationRequest, 1 AllergyIntolerance, 7 Condition, 106 Observation**. UI count 106 exercises requested 100/page boundary; no network-payload inspection. |
| Group/source | Body Weight lead **June 9, 2020**, visible flat sparkline, **Show 9 other results**; expanded nine older results. Oldest **April 19, 2011**: **77.2 kg** displayed, **77.21813179534287 kg** recorded; source Observation/da08fb28-6d66-43f9-af68-a624f26a2b0f. |
| Older selection/text | Selected that old record only; one-item packet/header off by default. Inspected **766-byte** text prepared **2026-12-27T00:00:31.132Z**: exactly old record and readable/exact values, no latest-2020/other records, Adolfo/name header or authorization material. Header omission does not de-identify free text. |
| Desktop/keyboard | Client/document **1348px/1348px**, no horizontal overflow. Escape restored the Body Weight trigger with **3px solid** focus. |
| Public limits | Public 390px viewport control was unavailable, so no public-mobile claim. Native PDF save was not captured; no completed-PDF validation. Actual Deny, expiry and partial-result scenarios remain unobserved. |

Earlier local review passed the 390px iframe/375px-content sample layout, two-record BP/Lisinopril packet, source details, search and modal focus. Its local callback inspection was blocked after Approve and export capture timed out. Those historical local limits are separate from the successful public SMART/text check. Controlled print-lifecycle probes passed; they do not prove a completed PDF.

No issuer/client/scopes/PKCE/callback or dependency changes; connection differs only by the authorized paging allowance. Doses/reference ranges retain precision; changed observation displays retain exact source details. Part 2 is deferred. The v0.1.1 observation failure remains history with its network cause uninspected. No clinical/security/compliance or credential-completion claim is made.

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
