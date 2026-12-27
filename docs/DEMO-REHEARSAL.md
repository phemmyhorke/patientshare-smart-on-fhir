# PatientShare demonstration rehearsal

**Target length: 7:20. Strict uploaded-video maximum: 10:00.**

Femi should narrate the real behavior in his own words, show readable code, and be able to explain every component. AI, starter code, and library use are permitted; understanding the resulting app is required. Camera is optional. Use OBS Studio for screen and microphone, then review the complete uploaded YouTube recording for readability, audio, duration, and access.

## v0.1.3 verified recording checkpoint

Use application [**0589613064742a337e1660c2735cab4ae8c6edb1**](https://github.com/phemmyhorke/patientshare-smart-on-fhir/commit/0589613064742a337e1660c2735cab4ae8c6edb1), deployed through [workflow 52039384468](https://github.com/phemmyhorke/patientshare-smart-on-fhir/actions/runs/52039384468): **50/50 tests**, build and deployment success. All current code links below pin this runtime; later documentation-only commits do not change it.

The verified live sequence used **Mr. Bret Abdul Hayes** because Adolfo was absent from the current picker. Bret returned 48 medication orders, no allergies returned, 43 conditions and 173 observations. An older Body Weight result (**October 10, 2017 — 91 kg**) was selected and patient details were enabled. **Switch patient** returned to **Connection**, removed the prior record and packet, and showed **Not connected** without automatically starting another authorization.

A normal **Connect to sandbox → Patient Login → Aarav HTMA-Demo → Login → consent → Approve** then returned to the clean callback with a distinct patient and **No records returned** in all four categories. Search was blank, the filter was All records and the packet was empty. Refresh and reload restored only Aarav. The existing **Connection → Disconnect**, followed by reload, returned to the unconnected landing page. A separate fresh-tab fictional sample remained clearly labelled and isolated.

Reproduce the actual results before filming. The picker and records are mutable; no patient, count, date or value is promised. Disconnect clears this app’s session and review state, not upstream sign-in or token validity. Cancellation/late-401 behavior is covered by controlled tests, not a live failure injection. Public mobile and completed native PDF output remain unverified; the inspected text export below belongs to the historical v0.1.2 checkpoint. Pointing out or demonstrating the switch fits the existing walkthrough; a second-patient launch is optional, not an added recording requirement.

## v0.1.2 populated-patient checkpoint (history)

The earlier application [**2d208dd4708df88ebc112b2971220f291b4681e3**](https://github.com/phemmyhorke/patientshare-smart-on-fhir/commit/2d208dd4708df88ebc112b2971220f291b4681e3), verified on deployed [**f0f3438ca3896712df38243a35f403f6d5dcf3af**](https://github.com/phemmyhorke/patientshare-smart-on-fhir/commit/f0f3438ca3896712df38243a35f403f6d5dcf3af) through [workflow 52028037159](https://github.com/phemmyhorke/patientshare-smart-on-fhir/actions/runs/52028037159): **32/32 tests**, build and deployment success. These application/deployment links identify that historical checkpoint; current code explanation links below use v0.1.3.

Fresh **Mr. Adolfo Marquardt** Login/consent/Approve returned cleanly with six grants: **7 medications, 1 allergy, 7 conditions, 106 observations**. Body Weight expanded nine older results; only April 19, 2011 was selected. The inspected 766-byte text retained 77.2 kg and exact 77.21813179534287 kg, omitted the optional name header and contained no authorization material.

These are historical results, not an expected current patient or response. The following checklist and walkthrough use v0.1.3.

## Earlier v0.1.1 observations (history)

This is a rehearsal outline, not a credential-completion claim. The public checkpoint on December 26, 2026 at approximately 22:30 UTC confirmed the canonical app entry, official consent/Approve/callback, **SMART sandbox connected**, access token/patient context reported by the app, matching requested/granted scopes and actual Patient retrieval. The observed synthetic patient **Aarav HTMA-Demo** had **No records returned** in each of the four clinical categories. The sandbox proceeded directly to consent; the reason was not established.

A second isolated live test selected **Mr. Bret Abdul Hayes → Login → consent → Approve**, returned cleanly, and showed 48 medication orders, 43 conditions, empty allergies and a failed observation retrieval. A historical hydrochlorothiazide 25 mg order was inspected, selected alone with the patient header off, and downloaded. The downloaded 727-byte text was inspected: exactly that selected order, the patient-header omission statement with no patient header name, and no authorization material. This is live sandbox behavior, separate from the authored sample.

These observations describe v0.1.1 only. The populated observation results above were verified in later versions. See [VERIFICATION.md](VERIFICATION.md) for the separate checkpoints and remaining limits.

## Before pressing Record (v0.1.3)

1. Use synthetic data only. Close unrelated tabs and personal notifications.
2. Use https://phemmyhorke.github.io/patientshare-smart-on-fhir/ and test the README from a fresh tab first. If **Patient Login** appears, choose a currently available synthetic patient from **Patient**, then **Login**. If consent appears directly, review it and **Approve**; describe the actual screens without inferring why the selector was skipped.
3. Keep the submitted code version open at `dist/config.js`, `dist/app.js`, and `dist/connection.js`. Use the runtime pins below and increase text size until readable in a trial recording.
4. Check the returned patient and category outcomes. The v0.1.3 checkpoint used Bret and then Aarav; Adolfo was not offered. Do not promise those names or counts. If using **Switch patient**, reconnect deliberately and verify the second identity and empty packet. The fictional sample remains a separate, explicitly labelled presentation option.
5. Do not show session storage, tokens, token responses, callback URLs containing codes/state, or sensitive browser network payloads.
6. Rehearse the selection/download using synthetic content. Downloads are unencrypted; they should contain only deliberately selected records. Inspect the file actually produced rather than attributing the historical v0.1.2 export to v0.1.3.
7. If a failure or unavailable category is demonstrated with a test fixture, identify it as a controlled test. Do not describe simulated behavior as an observed live sandbox response.

## Timed walkthrough (v0.1.3)

| Time | Screen/action | Explanation to cover |
|---|---|---|
| 0:00–0:40 | Start page and app purpose | PatientShare helps a patient understand selected records and prepare a deliberate review packet. Synthetic learning project; no clinical advice or provider delivery. Explain the patient review interface, source-aware details, selection, retrieval handling and local packet. Describe your actual contributions and AI assistance accurately. |
| 0:40–2:00 | Connect; available synthetic patient; Login if shown; consent; Approve; return | Patient-standalone R4 sandbox. Show the clean callback and **Synthetic data · Connected** status. Explain six requested scopes and the grants actually returned, without code/token values. Describe the observed screens and simulated identity/open-data limits. |
| 2:00–3:15 | Patient overview and Connection | Show the returned patient and actual category outcomes. The verified Bret checkpoint had 48 medication orders, no allergies returned, 43 conditions and 173 observations; these are not promised results. Explain patient-scoped requests and the requested 100-record page size without implying network inspection or a complete record. |
| 3:15–5:20 | Actual configuration and authorization/retrieval code | Cover launch type, issuer and discovery, public client ID versus secret/token, every requested scope, granted-scope differences, exact redirect URI, `FHIR.oauth2.authorize()`, required S256 PKCE, `FHIR.oauth2.ready()` and SDK code/token exchange, then token/patient checks before FHIR requests. Use the v0.1.3 line links below. |
| 5:20–6:15 | Available result history and individual detail | Expand an available result group and inspect an individual older result. In the v0.1.3 test this was Bret’s October 10, 2017 Body Weight result, 91 kg; do not expect it to remain available. Compare the displayed value with source details, including **Value as recorded** when present, then select deliberately. Grouping is not clinical interpretation. |
| 6:15–7:20 | Packet; text copy; Switch patient/Disconnect and limits | Review only the selected records and the patient-details choice. Inspect the text actually downloaded. Point out the top-bar **Switch patient** and existing Connection **Disconnect**: local state clears and another authorization is deliberate. A second-patient launch is optional; the verified Bret → Aarav empty-record sequence is documented above. Explain unencrypted output and header-omission limits. Native PDF remains unverified. Requirement 6: Not applicable. |

## Code explanation prompts

Use the actual code on screen; avoid reading a prepared protocol claim that has not been verified. All links below pin the deployed v0.1.3 runtime `0589613064742a337e1660c2735cab4ae8c6edb1`. Later documentation-only commits preserve these code lines. Keep historical results and controlled failure tests distinct from current live observations.

- [Configuration and scopes](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/0589613064742a337e1660c2735cab4ae8c6edb1/dist/config.js#L3-L12): Why this issuer? What does `launch/patient` supply? Why each of the five read scopes? Why no write/offline/identity scope?
- [`connect()` / `authorize()`](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/0589613064742a337e1660c2735cab4ae8c6edb1/dist/app.js#L184-L196): Where is the redirect constructed? What does the SDK discover and manage? Why require PKCE?
- [Callback / `ready()`](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/0589613064742a337e1660c2735cab4ae8c6edb1/dist/app.js#L262-L271) and [`loadLive()`](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/0589613064742a337e1660c2735cab4ae8c6edb1/dist/app.js#L197-L213): Why call `ready()`? Which exchange does the SDK complete? What does the application check afterward?
- [Session guards](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/0589613064742a337e1660c2735cab4ae8c6edb1/dist/connection.js#L3-L11) and [Patient retrieval](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/0589613064742a337e1660c2735cab4ae8c6edb1/dist/connection.js#L79-L86): Why require the expected issuer, actual token, valid unexpired patient context, and matching returned Patient?
- [Clinical retrieval / `fetchCategory()`](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/0589613064742a337e1660c2735cab4ae8c6edb1/dist/connection.js#L42-L77): Where is the patient ID inserted? What happens to another patient’s resource, pagination to another host, a denied category, or a timeout?
- [Observation display/source details](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/0589613064742a337e1660c2735cab4ae8c6edb1/dist/model.js#L194-L208) and [`displayNumber()`](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/0589613064742a337e1660c2735cab4ae8c6edb1/dist/model.js#L57-L64): How are long observation decimals shortened while full source values, medication doses and reference ranges remain precise?
- [Sorting/grouping](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/0589613064742a337e1660c2735cab4ae8c6edb1/dist/model.js#L213-L244) and [trend exclusions](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/0589613064742a337e1660c2735cab4ae8c6edb1/dist/model.js#L247-L254): How do valid visible leads, source unit identity, exact values and usable dates control presentation?
- [Text export](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/0589613064742a337e1660c2735cab4ae8c6edb1/dist/app.js#L134-L143), [print markup](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/0589613064742a337e1660c2735cab4ae8c6edb1/dist/app.js#L126-L133) and [print lifecycle](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/0589613064742a337e1660c2735cab4ae8c6edb1/dist/app.js#L144-L154): How does deliberate selection limit the summary? What is omitted, and why is this neither a SMART Health Link nor IPS?

- Optional switch explanation: [reset/read tracking/SDK cleanup](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/0589613064742a337e1660c2735cab4ae8c6edb1/dist/app.js#L158-L196), [Disconnect handler](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/0589613064742a337e1660c2735cab4ae8c6edb1/dist/app.js#L233-L234), and [owned session-key cleanup](https://github.com/phemmyhorke/patientshare-smart-on-fhir/blob/0589613064742a337e1660c2735cab4ae8c6edb1/dist/connection.js#L98-L109). Why cancel and drain retired reads before another authorization? Why is local disconnect different from revocation or identity-provider sign-out? The late-response/401 cases are controlled tests, not induced live failures.

## If the sandbox fails during rehearsal

Stop and describe the observed outcome accurately. Retry from the app’s entry point or reconnect after a session expiry. Preserve the blocker in development notes; do not use sample mode to imply a successful authorization. A labelled sample demonstration can review the interface, but cannot replace the actual SMART launch and Patient retrieval in the credential explanation.

## Final review

Watch the entire uploaded video. Confirm the app and code are readable, narration explains requirements 1–5, duration is within 10:00, no codes/tokens/secrets appear, and the YouTube link is accessible without an access request. Have someone follow the repository README and complete the same launch without help. Record the exact source commit/version and final app URL before submitting the four required items.
