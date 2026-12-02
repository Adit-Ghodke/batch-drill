# BatchDrill · four-week solo build plan

Start with the [product brief](PRD.md), [release boundary and hand-worked shipments](MVP.md), [technical contracts](TRD.md) and [operator walkthrough](UI_UX_PLAN.md). Follow [repository conventions](../AGENTS.md) and log work as it happens in the [Codex Evidence Pack](CODEX_EVIDENCE.md).

## Workshop window and submission

The organizer's event page describes the workshop. Its access-code page gives the five scoring weights, three deliverables and a one-month deadline measured from the participant's workshop. Following **Submit Your Build** led to the participant form, which requires a new individual project, source, tests and all eight named stages. The checked requirements agree with the supplied brief. The participant's webinar note emphasizes skills and plugins. The published rubric scores capability use and fit, and the form welcomes skills, automation and PR reviews. Neither source specifies a plugin count. Sources checked 28 November 2026. [Event](https://www.geeksforgeeks.org/build-with-codex) · [Rules and scoring](https://www.geeksforgeeks.org/build-with-codex-access-code) · [Official submission form](https://docs.google.com/forms/d/e/1FAIpQLScmhNGybHj5MBDIqfYy_u_bZWBR7xec9_VbiInaSVbRYESVjg/viewform)

Day 1 is the workshop day. Adit should enter the actual date from the invitation, calculate the one-calendar-month deadline and check the form again before submission. If already partway through the window, compress optional work first. Target submission on day 26, with days 27–28 for access or form issues. Schedule the stages in the order below. Return to any earlier stage when a test or review warrants it and append that revisit to the evidence log.

## Capabilities in this workspace

| Capability and state on 28 November | What was exercised | Next action, success check or fallback |
|---|---|---|
| Native web research · available and exercised | Opened organizer pages and followed their form, read FSSAI, FDA, Wherefour and publisher docs. | Recheck the organizer link on submission day. Preserve date and changed requirement if any. |
| Spreadsheets · bundled skill, exercised | Read guidance, loaded the bundled runtime and evaluated an in-memory worksheet independently of any engine. | Keep the hand ledger in version control and reproduce the SUMIF check from the evidence pack. |
| Interface planning · Markdown fallback used | Labeled wireframes plus a keyboard path in the UI plan. | Implement the real table and inspect it with the browser tool. A design-service account adds no dependency to this slice. |
| Skill Creator · installed, guidance exercised | Inspected the skill format, validation and usage guidance. | Author recall-drill in the repository during Build, then invoke it twice during Test. Verify discovery from a new project chat if needed. Direct npm invocation remains available. |
| Codex browser control · exposed, future UI use pending | Browser selection, DOM interaction and screenshot actions are available through the desktop browser tool. There is no app to drive yet. | Open localhost, load sample, correct, rerun, download, compare CSV and save a synthetic screenshot. If unavailable, record fallback and use Playwright's repository test. |
| Playwright Test · planned repo dependency | Read Trace Viewer docs. | Install into the project, run a real test with tracing, open the saved trace and inspect the download. This library provides repeatable CI checks. |
| GitHub by OpenAI · installed, authenticated read exercised | Directory originally returned available/uninstalled. A subsequent check reported installed, the connector appeared and an authenticated profile read succeeded. App permission inherits “Allow low-risk actions”. Directory lists Interactive and Write. | Adit chooses or creates the future public repo and grants access to that repository. Verify by reading its metadata. Exact per-repo permissions and hosted reviews still need checking there. If repo access is unavailable, review the local diff and use GitHub's web UI for release with Adit's authorization. |
| GitHub PR review · hosted configuration pending | Read the publisher's setup. No repository or PR exists here yet. | Enable Code Review for the chosen repository in Codex settings. After authorization, request `@codex review` on the tracing PR and inspect the returned review. Capture actual findings or the actual no-findings result. |
| Automations and GitHub Actions · future use | Workflow and desktop scheduling capabilities identified. | Prefer a deterministic fixture check in Actions. If Adit enables a Codex triage task later, verify it produces a diagnosis for a failed run. No standing job is needed during planning. |

Verified setup references, checked 28 November 2026. [Plugin configuration](https://learn.chatgpt.com/docs/plugins) · [GitHub listing and publisher](https://chatgpt.com/plugins/github) · [Repository review setup](https://developers.openai.com/codex/integrations/github/) · [Skill authoring](https://developers.openai.com/codex/skills/) · [Trace Viewer](https://playwright.dev/docs/trace-viewer)

**Model use.** This session identifies Codex as GPT-6. The exact variant, selected effort and usage telemetry were not exposed. The stages below propose low, standard or high workloads. At the start of each actual stage, use the available model picker if present, choose the matching visible setting, and record its exact label and outcome. If it is hidden, record “not exposed” and keep the prompt scoped. Escalate on the stated trigger. A passing simple test or adequate low-effort edit is a result worth recording.

## Work sequence

### 1. Understand · week 1, days 1–2

1. Verify workshop window, read organizer requirements and the three domain sources in the PRD. Walk D1–D4 on paper, including the second supplier.
2. Freeze the expected table. Arrange the planned operator exercise and a fresh paired benchmark. Keep recruitment and participant details private.
3. Confirm that choosing PB-18 changes which shipment is linked. Record remaining assumptions if an operator is unavailable.

Dependency is the supplier-call scenario. Files are `docs/PRD.md` and `docs/MVP.md`. Use web research and a spreadsheet with standard effort for source interpretation. Escalate if evidence about consumption or the rules conflicts. Gate: one can identify the unclear cell, alternate receipt and exact box counts by hand. Evidence: dated sources, frozen ledger and later anonymized validation.

> Read PRD and MVP, verify the organizer form, then trace each sample dispatch by hand. Record what would change the Vashi answer and which assumptions still need an operator.

### 2. Plan · week 1, days 3–4

1. Lock headers, source identity and missing-context failures in `docs/TRD.md`. Trace by hand a mixed shop and a dispatch reached twice.
2. Rehearse the UI plan by keyboard on paper. Define the comparison, reset, empty and invalid states. Confirm the release boundary and time box.
3. Outline the skill below and preserve the planning files in a first meaningful commit when implementation starts.

Dependency is the independent ledger. Use local editing and Skill Creator guidance, standard effort for layout, high effort if two paths or stale revisions give different counts. Gate: an implementer can predict every acceptance vector without running code. Evidence: this plan, conventions and wireframes.

> Walk the CSV examples through the TRD acceptance vectors. Check which cell fixes Vashi and how the screen explains two paths to one delivery. Record any change to the spec.

### 3. Build · week 1 days 5–7 and week 2 days 8–12

1. Run the 90-minute slice from MVP. Create `src/domain/trace.ts`, fixture CSVs and the shop table. Establish expected IDs before the first implementation test.
2. Implement `src/import/` validation, source locations and immutable overlays. Add parent splits, uncertainty, deduplication and supplier isolation in separate working increments.
3. Add sample and custom file import, repair and mask controls in `src/ui/`, export and print, and the two sample slip versions. Use the production importer for samples and file uploads.
4. Add `.agents/skills/recall-drill/SKILL.md` and a thin fixture-check command. Bundle sample assets, then test the static build locally.

Dependency is the schema and independent expectations. Use Codex local editing with standard effort for implementation, low for fixture boilerplate, high when a reference is ambiguous or a dispatch can occur twice. Gate: a new upload can reproduce each scenario without sample IDs in domain logic. Evidence: first slice and later repair commits, actual prompt/setting and output diff.

> Implement the first 90-minute slice in MVP.md using the TRD contracts. Start with the independent D1 test, show its row trail, then extend to the baseline 36 linked and 8 needing checking. Run the tests and record the actual results.

### 4. Test · week 2 days 13–14 and week 3 days 15–16

1. Run parser, graph, overlays and export tests. Invoke recall-drill on both different fixtures below. Run seeded ID remapping and row permutation through CSV entry points.
2. Drive the actual sample with the Codex browser tool through correction and export. Parse the downloaded file and compare its IDs, counts, statuses and source fields to the oracle. Save a synthetic screenshot.
3. Add `tests/e2e/drill.spec.ts` and `playwright.config.ts` for the same full path, alternate slip, file import, reset and mobile keyboard checks. Capture one passing trace and retain failure artifacts. Record the TRD performance measurement and network-blocked rehearsal.

Dependency is a running UI. Use browser control for observed interaction and Playwright for repeatable checks. Standard effort for normal tests, high if counts depend on row order or a symptom disappears on rerun. Gate: reproduce both hide/restore directions and correctly reject invalid imports. Evidence: real red and green output for a change, trace, CSV and normalized diff.

> Drive the built app as a clerk, correct I4 and compare the downloaded dispatch rows with MVP.md. Then run the alternate slip, masked filling and fresh-ID cases. Keep a trace and the actual differences.

### 5. Review · week 3 days 17–18

1. Inspect the importer/trace/export diff against AGENTS.md. Request the authorized hosted review on the tracing PR once enabled. A local independent Codex review against the same base is the fallback.
2. Ask specifically about duplicate totals, missing identities, graph cycles, mutation of originals and untrusted CSV text. Reproduce credible findings with a regression test.
3. Return to Build and Test for fixes, log their evidence, then resolve or document each review finding with Adit's rationale.

Dependency is a tested diff and a known base/head. Use high effort for reasoning across paths and an independent review. A small text-only fix can use low effort. Gate: reviewed release candidate has passing checks and no unresolved correctness blocker. Evidence: PR review permalink or dated local review and fix commit.

> Review the current diff against AGENTS.md. Look for a delivery counted twice or a receipt mistaken for use. For each finding give the source rows, impact and smallest regression test.

### 6. Document · week 3 days 19–21

1. Write `README.md` with clean setup, CSV headers and drill walkthrough. Describe the synthetic scope, uncertainty and public evidence. Add a print example.
2. Run the planned operator exercise if available. Time the manual paired exercise. Document observed errors and separate planned targets from measurements.
3. Rehearse instructions from a fresh checkout. Update evidence entries for actual tools, revisits and model choices.

Dependency is a reviewed candidate. Use low effort for labels and formatting. Escalate to standard if a new reader cannot reproduce the correction or setup. Gate: fresh checkout works and a reader can locate MIX-17 and the alternate case. Evidence: README permalink, clean-install output and actual validation status.

> Follow the draft README from a fresh checkout, record any missing step, and repair it. Ensure a reader can find the exact evidence for Vashi and tell measured outcomes from planned targets.

### 7. Ship · week 4 days 22–23

1. With Adit's publication authorization, create or select the public repository, push genuine history, run CI on the candidate and tag the passing commit. Bind the GitHub connector only to the intended repo.
2. Publish the static artifact using the Pages path below or attach a runnable release and setup to the tag. Record version and canonical URL.
3. Check the release in a signed-out session, including sample → repair → exported D1/D2/D3. Restore the previous green artifact if the deployed version fails.

Dependency is a passing clean-install and reviewed release. Use GitHub and standard effort for deployment configuration, high only if local/hosted behavior diverges. Gate: a judge can run the submitted revision. Evidence: release, deployment log, signed-out check.

> Verify the tagged candidate from a clean install. When publication is authorized, ship its static build and verify the Vashi correction and download signed out. Record the exact commit and URL.

### 8. Automate · week 4 days 24–25

1. Promote the existing CI fixture check to a manually dispatchable and weekly synthetic recall rehearsal at `.github/workflows/drill.yml`. Run the same locked dependencies and commands as local Test.
2. On an isolated test branch exercise a deliberate oracle mismatch, capture its failed run and difference report, then restore and capture a green run. Keep the release oracle frozen.
3. Update the evidence pack with run permalinks. If this changes the release revision, revisit Review and Ship, run all checks, and update the submitted tag/links. Reserve day 26 for Adit's submission.

Dependency is a reproducible shipped build plus a repository authorized for Actions. Use standard effort for CI wiring and low for report formatting. Escalate if local and CI disagree. Gate: a wrong dispatch makes the job exit nonzero and its expected/actual diff is visible on the Actions run. Evidence: workflow commit, failed run, successful run. Optional future Codex triage reads failed synthetic logs and returns a diagnosis in a chat; Adit decides whether to act.

> Add the planned synthetic drill workflow, run it manually, and demonstrate that it catches a changed dispatch expectation on a test branch. Link the observed failure and green rerun.

## Repository skill specification

The future skill `recall-drill` accepts a fixture directory containing the three CSVs, selection/overlay instructions and a separately authored expected shipment file. Expected rows specify dispatch ID, shop ID, boxes, class and relevant open cell or evidence ID. Freeze these rows from the manual ledger before running the engine. Reject absent or malformed expectations. Do not regenerate the oracle to make a failing run green.

Implement a local `npm run drill -- --fixture <directory>` script using the production importer/engine/exporter. Compare normalized, sorted dispatch records, counts and diagnostics to the independently committed expectations. Output a per-dispatch missing/extra/changed diff plus totals and exit status. Use 0 for match, 1 for mismatch and 2 for invalid fixture setup. Keep synthetic expected/actual files and run summary as CI artifacts. The skill describes when to use the command and how to interpret its output. Validate its frontmatter and test discovery plus two real invocations.

| Future invocation | Concrete command | Independent expectation |
|---|---|---|
| `$recall-drill Check the alternate B-09 sheet for both selected lots.` | `npm run drill -- --fixture fixtures/alternate-sheet` | A/PB-17 D1+D2 = 36, no unresolved. A/PB-18 D3 = 8, no unresolved. |
| `$recall-drill Rehearse loss of the filling lot in the corrected sample.` | `npm run drill -- --fixture fixtures/masked-filling` | D3 = 8 linked. D1+D2 = 36 to check, both cite I1.lot. |

## Commands, CI and delivery

**Observed locally during planning.** PowerShell read the XML and listed an empty project folder. `git rev-parse --show-toplevel` reported no repository. A command lookup found Git, Node and npm. The bundled spreadsheet runtime evaluated the worksheet. At the start of planning there was no package manifest, lockfile, app, npm script or deployment. All app and release commands below are proposed.

**Initial bootstrap, inside the existing BatchDrill folder.** Install Git and a supported Node LTS runtime (target Node 24, pin the working version in the repo and CI). Verify `git --version`, `node --version` and `npm --version`. Initialize in place with `git init` and `npm init -y`. Install React and React DOM, then dev dependencies for Vite, its React plugin, TypeScript, React types, Vitest and Playwright Test. Add explicit scripts below, entrypoint, Vite/TS configs and a lockfile. Use a CSV parser with quote, encoding and location handling verified against TRD tests. Commit only original source, fixtures and intended project files.

~~~sh
npm install react react-dom papaparse
npm install -D vite @vitejs/plugin-react typescript @types/react @types/react-dom @types/papaparse vitest @playwright/test tsx
~~~

**Fresh machine, after publication.** Replace REPO_URL with the submitted repository URL and RELEASE_TAG with its documented tag. Start in a new empty parent folder. If Windows PowerShell blocks npm.ps1, run npm.cmd and npx.cmd.

~~~sh
git clone REPO_URL BatchDrill
cd BatchDrill
git checkout RELEASE_TAG
npm ci
npx playwright install chromium
npm run typecheck
npm test
npm run drill -- --fixture fixtures/alternate-sheet
npm run drill -- --fixture fixtures/masked-filling
npm run test:e2e -- --trace on
npm run build
npm run preview
~~~

Map `dev` to `vite`, `typecheck` to `tsc --noEmit` with a config including app sources, `test` to `vitest run` excluding E2E, `drill` to the fixture runner through `tsx`, `test:e2e` to `playwright test` and `build` / `preview` to `vite build` / `vite preview`. Configure Playwright's webServer to launch the app on a known local port. On Linux CI install Chromium with `npx playwright install --with-deps chromium`. Check the preview URL printed by Vite. Inspect the saved test artifact with `npx playwright show-trace PATH_TO_TRACE_ZIP`. [Playwright Trace Viewer](https://playwright.dev/docs/trace-viewer)

Run typecheck, unit, fixture, E2E and build on pushes/PRs in `.github/workflows/ci.yml`. Upload expected/actual shipment diffs and traces on failures, plus one sanitized passing trace for judging. The exit status appears on the PR and Actions run. Keep deployment separate from PR tests. For GitHub Pages set the repo's Pages source to GitHub Actions, build with `base` matching the actual repo subpath, and deploy the tested `dist/`. Give only the deploy job Pages write and ID-token permissions. Test asset paths and sample downloads at the real URL. Retain the green tag, lockfile and artifact for rollback. A release with clear clone/install/build/preview instructions is the fallback. [Vite static deployment guide](https://vite.dev/guide/static-deploy.html)

**If time slips:** cut the optional visual graph, then extra styling and optional Codex triage. Keep the table, evidence-backed repair, import checks, counterexamples, export, clean release and signed-out verification. Block release for false proof, double-counts, lost source rows, mutation of originals, network-dependent demos or public evidence containing real data.

## Judging evidence and final handoff

Destinations name the future public link to collect. There is no published project URL at this snapshot.

| Published category | Weight | Inspectable work and eventual link | Acceptance check |
|---|---:|---|---|
| Lifecycle coverage and depth | 30 | Public evidence-pack permalink at the release SHA, dated stage entries and revisits | Each of eight stages links to an actual artifact, decision and outcome. |
| Codex capability use and fit | 25 | Evidence entries linking the source check, worksheet arithmetic, skill runs, actual UI trace and review | A judge can identify why each capability was chosen, reproduce its contribution and distinguish fallbacks. |
| Model and reasoning-effort discipline | 20 | Model/effort columns at the same evidence permalink, with real prompt excerpts and escalation decisions | Exact observed settings or “not exposed” for every session, plus concrete reasons for simple and difficult passes. |
| Working result and engineering craft | 15 | Live/release URL, CI and fixture-test permalinks | Signed-out sample repair gives 44/0, alternate sheet 36/0 for PB-17, hidden filling 8/36, export matches source dispatches. |
| Problem worth solving and originality | 10 | Public PRD permalink, original fixture and operator exercise notes when run | Sources support the problem, one missing entry changes a real UI result, validation status and any timings are accurately labeled. |

On day 26 Adit opens a fresh signed-out browser and checks each submitted destination separately:

1. **Public GitHub repo.** Open the root, commit history, source, tests and AGENTS.md. Confirm public access and genuine incremental commits.
2. **Shareable Evidence Pack.** Open the public permalink to CODEX_EVIDENCE.md, follow its release/commit links and check the evidence is accessible. Where an Actions artifact expires or requires sign-in, provide a sanitized durable copy of the relevant diff or screenshot in the public release.
3. **Live project or runnable release.** Open the direct URL signed out. Run the demonstration or follow the tagged fresh-machine instructions. Verify the export, reset and absence of account/API-key prompts.
4. Adit supplies the form's name, registered email, workshop attendance date, project title and the three verified links. Review and submit personally before the actual workshop-relative deadline. Keep the confirmation private. [Official form](https://docs.google.com/forms/d/e/1FAIpQLScmhNGybHj5MBDIqfYy_u_bZWBR7xec9_VbiInaSVbRYESVjg/viewform)
