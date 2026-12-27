# PatientShare demonstration rehearsal

**Target length: 7:20. Strict uploaded-video maximum: 10:00.**

Femi should narrate the real behavior in his own words, show readable code, and be able to explain every component. AI, starter code, and library use are permitted; understanding the resulting app is required. Camera is optional. Use OBS Studio for screen and microphone, then review the complete uploaded YouTube recording for readability, audio, duration, and access.

## v0.1.2 verified recording checkpoint

Use application [**2d208dd4708df88ebc112b2971220f291b4681e3**](https://github.com/phemmyhorke/patientshare-smart-on-fhir/commit/2d208dd4708df88ebc112b2971220f291b4681e3), verified on deployed [**f0f3438ca3896712df38243a35f403f6d5dcf3af**](https://github.com/phemmyhorke/patientshare-smart-on-fhir/commit/f0f3438ca3896712df38243a35f403f6d5dcf3af) through [workflow 52028037159](https://github.com/phemmyhorke/patientshare-smart-on-fhir/actions/runs/52028037159): **32/32 tests**, build and deployment success. Code links remain pinned to A when later commits change documentation only.

Fresh **Mr. Adolfo Marquardt** Login/consent/Approve returned cleanly with six grants: **7 medications, 1 allergy, 7 conditions, 106 observations**. Body Weight expanded nine older results; only April 19, 2011 was selected. The inspected 766-byte text retained 77.2 kg and exact 77.21813179534287 kg, omitted the optional name header and contained no authorization material.

Reproduce current results before filming; counts can change. Public 390px and completed native PDF output remain unverified. Explain the verified text export; show PDF success only after actually checking it. Earlier results below are v0.1.1 history; the following checklist/walkthrough use v0.1.2 and Adolfo.

## Verified checkpoint and recording gate (v0.1.1 history)

This is a rehearsal outline, not a credential-completion claim. The public checkpoint on December 26, 2026 at approximately 22:30 UTC confirmed the canonical app entry, official consent/Approve/callback, **SMART sandbox connected**, access token/patient context reported by the app, matching requested/granted scopes and actual Patient retrieval. The observed synthetic patient **Aarav HTMA-Demo** had **No records returned** in each of the four clinical categories. The sandbox proceeded directly to consent; the reason was not established.

A second isolated live test selected **Mr. Bret Abdul Hayes → Login → consent → Approve**, returned cleanly, and showed 48 medication orders, 43 conditions, empty allergies and a failed observation retrieval. A historical hydrochlorothiazide 25 mg order was inspected, selected alone with the patient header off, and downloaded. The downloaded 727-byte text was inspected: exactly that selected order, the patient-header omission statement with no patient header name, and no authorization material. This is live sandbox behavior, separate from the authored sample.

Before recording, reproduce that launch on the final public origin and use the matching source version. The video must distinguish:

- The real SMART launch and actual Patient/clinical-search outcomes.
- The explicitly labelled authored sample used to demonstrate record details and packet selection when live categories are empty.
- Controlled unit/error-path tests versus live failures actually observed.

No populated observation rendering, actual sandbox Deny, expiry or partial-result scenario is claimed. The observed observation failure has no established cause. See [VERIFICATION.md](VERIFICATION.md). Do not show token values, callback codes/state, raw responses or browser storage to establish authorization.

## Before pressing Record (v0.1.2)

1. Use synthetic data only. Close unrelated tabs and personal notifications.
2. Use https://phemmyhorke.github.io/patientshare-smart-on-fhir/ and test the README from a fresh tab first. If **Patient Login** appears, choose exact **Mr. Adolfo Marquardt** from **Patient**, then **Login**. If consent appears directly, review it and **Approve**; do not infer why the selector was skipped.
3. Keep the submitted code version open at `dist/config.js`, `dist/app.js`, and `dist/connection.js`. Increase text size until readable in a trial recording.
4. Check which synthetic patient the sandbox actually returns. The v0.1.2 checkpoint used **Mr. Adolfo Marquardt** and loaded all four categories; do not promise fixed counts or a future response. If needed, plan a clearly separated switch to the fictional sample for packet presentation.
5. Do not show session storage, tokens, token responses, callback URLs containing codes/state, or sensitive browser network payloads.
6. Rehearse the selection/download using synthetic content. Downloads are unencrypted; they should contain only deliberately selected records.
7. If a failure or unavailable category is demonstrated with a test fixture, identify it as a controlled test. Do not describe simulated behavior as an observed live sandbox response.

## Timed walkthrough (v0.1.2)

| Time | Screen/action | Explanation to cover |
|---|---|---|
| 0:00–0:40 | Start page and app purpose | PatientShare helps a patient understand selected records and prepare a deliberate review packet. Synthetic learning project; no clinical advice or provider delivery. Explain the patient review interface, source-aware details, selection, retrieval handling and local packet. Describe your actual contributions and AI assistance accurately. |
| 0:40–2:00 | Connect; exact Mr. Adolfo Marquardt; Login; consent; Approve; return | Patient-standalone R4 sandbox. Show clean callback, connected state and six grants without code/token values. Describe actual screens and simulated identity/open-data limits. |
| 2:00–3:15 | Patient overview and Connection | Show current category outcomes. Checkpoint: 7 medications, 1 allergy, 7 conditions, 106 observations. Explain patient scoping/requested 100-record page boundary without implying network inspection or complete records. |
| 3:15–5:20 | Actual configuration and authorization/retrieval code | Cover launch type, issuer and discovery, public client ID versus secret/token, every requested scope, granted-scope differences, exact redirect URI, `FHIR.oauth2.authorize()`, required S256 PKCE, `FHIR.oauth2.ready()` and SDK code/token exchange, then token/patient checks before FHIR requests. |
| 5:20–6:15 | Body Weight history/oldest detail | Latest June 9, 2020, trend line, Show 9 other results if still present. Open April 19, 2011; compare 77.2 kg with recorded 77.21813179534287 kg. Select that older result; grouping keeps individual choices and is not clinical interpretation. |
| 6:15–7:20 | One-item packet; Download text copy; limits | Confirm only older record/header off. Inspect text against selection; checkpoint file 766 bytes, no latest/other records or authorization material. Explain unencrypted output and header-omission limits. Native PDF remains unverified. Requirement 6: Not applicable. |

## Code explanation prompts

Use the actual code on screen; avoid reading a prepared protocol claim that has not been verified. The links below pin the approved v0.1.2 application commit `2d208dd4708df88ebc112b2971220f291b4681e3`. They remain valid when later commits change documentation only. The public v0.1.2 checkpoint is above; remaining public-mobile/PDF and unobserved failure cases must not be claimed as verified.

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
