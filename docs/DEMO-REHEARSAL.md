# PatientShare demonstration rehearsal

**Target length: 7:20. Strict uploaded-video maximum: 10:00.**

Femi should narrate the real behavior in his own words, show readable code, and be able to explain every component. AI, starter code, and library use are permitted; understanding the resulting app is required. Camera is optional. Use OBS Studio for screen and microphone, then review the complete uploaded YouTube recording for readability, audio, duration, and access.

## v0.1.2 source release and recording gate

The approved v0.1.2 application source is published as [commit `2d208dd4708df88ebc112b2971220f291b4681e3`](https://github.com/phemmyhorke/patientshare-smart-on-fhir/commit/2d208dd4708df88ebc112b2971220f291b4681e3). Its release preflight passed **32 tests** and the static build: the supplied 28 tests plus four safety regressions. Deployment and final-origin live verification are pending. Part 2 is deferred; do not film a v0.1.2 success narrative until the actual deployed flow is verified.

Sample BP/source details, selection/header default, search, keyboard and narrow layout were checked. Local Login/consent was reached, but the Approve return was blocked from inspection by browser URL policy; successful v0.1.2 authorization, paging and live group expansion remain unverified. Print was invoked without an observable completed PDF; text capture timed out, so current-browser export contents are unverified.

Earlier public results below remain **v0.1.1 history**. The code explanation links now pin the published v0.1.2 application commit; they show implementation, not hosted-verification evidence. Source publication is approved. Record the deployed version and actual SMART, grouped-result and export outcomes before filming; no v0.1.2 workflow result is claimed here.

## Verified checkpoint and recording gate (v0.1.1 history)

This is a rehearsal outline, not a credential-completion claim. The public checkpoint on December 26, 2026 at approximately 22:30 UTC confirmed the canonical app entry, official consent/Approve/callback, **SMART sandbox connected**, access token/patient context reported by the app, matching requested/granted scopes and actual Patient retrieval. The observed synthetic patient **Aarav HTMA-Demo** had **No records returned** in each of the four clinical categories. The sandbox proceeded directly to consent; the reason was not established.

A second isolated live test selected **Mr. Bret Abdul Hayes → Login → consent → Approve**, returned cleanly, and showed 48 medication orders, 43 conditions, empty allergies and a failed observation retrieval. A historical hydrochlorothiazide 25 mg order was inspected, selected alone with the patient header off, and downloaded. The downloaded 727-byte text was inspected: exactly that selected order, the patient-header omission statement with no patient header name, and no authorization material. This is live sandbox behavior, separate from the authored sample.

Before recording, reproduce that launch on the final public origin and use the matching source version. The video must distinguish:

- The real SMART launch and actual Patient/clinical-search outcomes.
- The explicitly labelled authored sample used to demonstrate record details and packet selection when live categories are empty.
- Controlled unit/error-path tests versus live failures actually observed.

No populated observation rendering, actual sandbox Deny, expiry or partial-result scenario is claimed. The observed observation failure has no established cause. See [VERIFICATION.md](VERIFICATION.md). Do not show token values, callback codes/state, raw responses or browser storage to establish authorization.

## Before pressing Record

1. Use synthetic data only. Close unrelated tabs and personal notifications.
2. Use https://phemmyhorke.github.io/patientshare-smart-on-fhir/ and test the README from a fresh tab first. If **Patient Login** appears, choose **Mr. Bret Abdul Hayes** from the **Patient** dropdown, then **Login**; a distinct **Bret Abdul Hayes** entry is also listed. If consent appears directly, review it and **Approve**; do not infer why the selector was skipped.
3. Keep the submitted code version open at `dist/config.js`, `dist/app.js`, and `dist/connection.js`. Increase text size until readable in a trial recording.
4. Check which synthetic patient the sandbox actually returns. The populated checkpoint used **Mr. Bret Abdul Hayes**; do not promise fixed counts, available observations or a particular future sandbox response. If needed, plan a clearly separated switch to the fictional sample for packet presentation.
5. Do not show session storage, tokens, token responses, callback URLs containing codes/state, or sensitive browser network payloads.
6. Rehearse the selection/download using synthetic content. Downloads are unencrypted; they should contain only deliberately selected records.
7. If a failure or unavailable category is demonstrated with a test fixture, identify it as a controlled test. Do not describe simulated behavior as an observed live sandbox response.

## Timed walkthrough

| Time | Screen/action | Explanation to cover |
|---|---|---|
| 0:00–0:40 | Start page and app purpose | PatientShare helps a patient understand selected records and prepare a deliberate review packet. Synthetic learning project; no clinical advice or provider delivery. Explain the patient review interface, source-aware details, selection, retrieval handling and local packet. Describe your actual contributions and AI assistance accurately. |
| 0:40–2:00 | Click Connect; select/Login if presented; Approve; return | Patient standalone launch through the official R4 sandbox. The sandbox may present Patient Login or consent directly. For the populated demonstration select **Mr. Bret Abdul Hayes** exactly. The first checkpoint went directly to consent for an unestablished reason; the second showed Patient Login. Show the actual callback and connected state without exposing its query. Explain simulated identity/open-data limits. |
| 2:00–3:15 | Actual patient overview and Connection retrieval status | Show actual Patient retrieval and the four category results. Explain a patient-scoped request such as `MedicationRequest?patient={id}&_count=100`. Empty searches are valid observed outcomes; do not equate an empty allergy search with no allergies. Inspect the historical hydrochlorothiazide 25 mg order without claiming current use or completeness. |
| 3:15–5:20 | Actual configuration and authorization/retrieval code | Cover launch type, issuer and discovery, public client ID versus secret/token, every requested scope, granted-scope differences, exact redirect URI, `FHIR.oauth2.authorize()`, required S256 PKCE, `FHIR.oauth2.ready()` and SDK code/token exchange, then token/patient checks before FHIR requests. |
| 5:20–6:15 | Retrieval states; labelled sample details if live categories are empty | Explain the observed empty allergy result and observation retrieval failure without inventing a cause; distinguish unobserved scenarios from controlled tests. If needed, Disconnect and choose **Explore a fictional sample**, explicitly naming the mode switch. Show source details/**Not recorded** in that sample. Describe independent categories, retry, timeout and page cap. |
| 6:15–7:20 | Select records in the identified live/sample mode; packet/download; About your data | State the source mode. Selections and patient header start empty/off. Explain the unencrypted local file, unchanged source notes, no provider delivery, synthetic-only scope, token session storage, Disconnect limits and production limitations. A sample packet proves only sample behavior. State Requirement 6 is not applicable. |

## Code explanation prompts

Use the actual code on screen; avoid reading a prepared protocol claim that has not been verified. The links below pin the approved v0.1.2 application commit `2d208dd4708df88ebc112b2971220f291b4681e3`. They remain valid when later commits change documentation only. Public deployment and live outcomes still require verification.

- [Configuration and scopes](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/2d208dd4708df88ebc112b2971220f291b4681e3/dist/config.js#L3-L12): Why this issuer? What does `launch/patient` supply? Why each of the five read scopes? Why no write/offline/identity scope?
- [`connect()` / `authorize()`](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/2d208dd4708df88ebc112b2971220f291b4681e3/dist/app.js#L155-L163): Where is the redirect constructed? What does the SDK discover and manage? Why require PKCE?
- [Callback / `ready()`](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/2d208dd4708df88ebc112b2971220f291b4681e3/dist/app.js#L227-L235) and [`loadLive()`](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/2d208dd4708df88ebc112b2971220f291b4681e3/dist/app.js#L164-L178): Why call `ready()`? Which exchange does the SDK complete? What does the application check afterward?
- [Session guards](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/2d208dd4708df88ebc112b2971220f291b4681e3/dist/connection.js#L3-L11) and [Patient retrieval](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/2d208dd4708df88ebc112b2971220f291b4681e3/dist/connection.js#L75-L81): Why require the expected issuer, actual token, valid unexpired patient context, and matching returned Patient?
- [Clinical retrieval / `fetchCategory()`](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/2d208dd4708df88ebc112b2971220f291b4681e3/dist/connection.js#L39-L73): Where is the patient ID inserted? What happens to another patient’s resource, pagination to another host, a denied category, or a timeout?
- [Observation display/source details](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/2d208dd4708df88ebc112b2971220f291b4681e3/dist/model.js#L194-L208) and [`displayNumber()`](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/2d208dd4708df88ebc112b2971220f291b4681e3/dist/model.js#L57-L64): How are long observation decimals shortened while full source values, medication doses and reference ranges remain precise?
- [Sorting/grouping](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/2d208dd4708df88ebc112b2971220f291b4681e3/dist/model.js#L213-L244) and [trend exclusions](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/2d208dd4708df88ebc112b2971220f291b4681e3/dist/model.js#L247-L254): How do valid visible leads, source unit identity, exact values and usable dates control presentation?
- [Text export](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/2d208dd4708df88ebc112b2971220f291b4681e3/dist/app.js#L130-L139), [print markup](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/2d208dd4708df88ebc112b2971220f291b4681e3/dist/app.js#L122-L129) and [print lifecycle](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/2d208dd4708df88ebc112b2971220f291b4681e3/dist/app.js#L140-L150): How does deliberate selection limit the summary? What is omitted, and why is this neither a SMART Health Link nor IPS?

## If the sandbox fails during rehearsal

Stop and describe the observed outcome accurately. Retry from the app’s entry point or reconnect after a session expiry. Preserve the blocker in development notes; do not use sample mode to imply a successful authorization. A labelled sample demonstration can review the interface, but cannot replace the actual SMART launch and Patient retrieval in the credential explanation.

## Final review

Watch the entire uploaded video. Confirm the app and code are readable, narration explains requirements 1–5, duration is within 10:00, no codes/tokens/secrets appear, and the YouTube link is accessible without an access request. Have someone follow the repository README and complete the same launch without help. Record the exact source commit/version and final app URL before submitting the four required items.
