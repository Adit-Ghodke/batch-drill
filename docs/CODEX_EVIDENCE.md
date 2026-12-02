# Codex Evidence Pack · BatchDrill

Solo project, updated 2 December 2026. Start with the [fixture and independent answer key](MVP.md). Once published, use the public permalink to this index at the submitted release commit.

## Stage index

| Stage | Status at this snapshot | Inspect now or link when ready |
|---|---|---|
| Understand | Research and synthetic desk calculation complete. Operator validation pending. | [Problem and source documents](PRD.md), [sample ledger](MVP.md) |
| Plan | Planning specifications written | [Contracts](TRD.md), [wireframes](UI_UX_PLAN.md), [schedule and rubric](BUILD_PLAN.md), [repository conventions](../AGENTS.md) |
| Build | First 90-minute slice implemented locally. File upload, working-copy corrections and export are pending. | [Bundled sample](../src/sample), [trace](../src/domain/trace.ts), [operator UI](../src/main.tsx) |
| Test | First-slice domain and browser checks passed. Correction, export and CI checks are pending. | [First red test](../tests/thane.test.ts), [CSV scenarios](../tests/sample.test.ts), [browser checks](../tests/browser/drill.spec.ts) |
| Review | Pending | Review against a specific diff, Adit's disposition, fix and test, or reason for declining |
| Document | Pending | Clean-install instructions, accessible demo, operator desk-test record or explicit pending status |
| Ship | Pending | Tagged runnable release or deployed URL, versioned setup and signed-out verification |
| Automate | Pending | Workflow definition plus successful and failed fixture-check run links |

## Actual sequence

The model family identified to this chat is GPT-6 (Codex). Exact model variant, actual effort selection and token telemetry were **not exposed**. No model switches were observed. Decisions below are Codex's working decisions within Adit's brief. Adit's acceptance of them is pending.

| Date | Stage and task/prompt | Actual model / effort | Tool or skill used | Reason | Result | Author's decision / status | Artifact |
|---|---|---|---|---|---|---|---|
| 2026-11-28 | Understand · “Execute” the attached planning brief | GPT-6, variant and effort not exposed | PowerShell, web research | Establish starting state and organizer requirements | Empty project folder, no Git checkout. Followed the organizer link to the form and read its required fields. | Use relative days until Adit supplies the workshop date. | [Submission and rubric](BUILD_PLAN.md) |
| 2026-11-28 | Understand · check the real-world workflow | Same | Web research | Check distribution records and downstream effects | Located FSSAI steps 6–7, the Cargill recall and Wherefour's tracker description. | Focus on demonstrating a missing consumption entry. Operator interview remains planned. | [Product brief](PRD.md) |
| 2026-11-28 | Plan · inspect available capabilities | Same | Plugin directory/permissions and skill-creator guidance | Plan repo review and a repeatable fixture skill | Found GitHub listing and read publisher setup, review and skill docs. | Use a repository-scoped recall-drill skill during implementation. | [Capability inventory](BUILD_PLAN.md) |
| 2026-11-28 | Understand revisited · reconcile fixture before traversal design | Same | Spreadsheets skill, bundled Node and in-memory artifact-tool worksheet | Check the hand-classified dispatch quantities independently | SUMIF across D1–D4 gave linked 36, 44, 36, 8, 8, 5 and checking 8, 0, 0, 0, 36, 0. | Keep the shipment ledger as the test oracle. Spreadsheet arithmetic sufficed. | [Ledger and scenario order](MVP.md) |
| 2026-11-28 | Plan · define contracts, views and release work | Same | Local Markdown editing and skill-creator guidance | Tie the correction to an exact cell and executable checks | Documented import, trace, repair, reset, export and failure cases. GitHub became installed and its read-only authenticated profile call succeeded. | Reserve repository publication, PR review, browser tests and recurring work for their stages. | [Technical design](TRD.md), [operator workspace](UI_UX_PLAN.md), [build plan](BUILD_PLAN.md) |
| 2026-12-02 | Build → Test → Build → Test · “Start with a failing test that traces 24 boxes to Thane through F-04” and extend to Vashi | GPT-6 (Codex), variant and effort not exposed | Node test runner, TypeScript, Papa Parse, React/Vite, Playwright with installed Edge | Verify hand-worked dispatches through the domain API, then exercise the shipped UI | Seven domain tests and two browser tests passed. Typecheck and production build passed. | Codex used Node's built-in runner on Node 24.12.0 and exposed only the sample workflow for this slice. Adit's review pending. | [Thane test](../tests/thane.test.ts), [CSV scenarios](../tests/sample.test.ts), [browser checks](../tests/browser/drill.spec.ts) |

### 2 December · first slice results

| Run in execution order | Observed result |
|---|---|
| First `npm test`, red commit `18de63f` | Exit 1, zero passed, one failed. Expected D1 / Thane / 24 / Linked by records, received an empty shipment list. |
| Same Thane test after implementing the trace | Exit 0, one passed. The ordered citations were dispatches.csv D1 / SHIP-01, batches.csv I2 / RUN-02, batches.csv I1 / RUN-01 and receipts.csv R1 / REC-01. |
| Added full sample, ran `node --test tests/sample.test.ts` | Two passed, three failed. The linked-only implementation omitted D3. Added propagation for a matching raw input with an empty lot and kept its citation when a second path proved a dispatch. |
| Final `npm test` and `npm run build` | Seven passed, zero failed. Thane 24 plus Dadar 12 gave 36 linked. Vashi had 8 to check at batches.csv · I4 · lot · RUN-04. Supplier B's Fort shipment stayed outside the A trace. Strict TypeScript and Vite both exited 0. |
| Browser verification | The sandboxed Edge process closed during startup. An initial retry encountered the earlier preview port in use. The headless Edge run on a dedicated preview port passed both checks. The desktop test loaded the sample, inspected both trails and restored keyboard focus with subsequent network requests blocked. The narrow-screen check passed at 320 CSS pixels. |

To reproduce on Node 24, run `npm ci`, `npm test` and `npm run dev` from the project root. Choose **Load sample**, then **View trail** for Thane or Vashi. For the automated UI checks, run `npx playwright install chromium` and `npm run test:e2e`. On a Windows machine with Edge, set `$env:BATCHDRILL_BROWSER_CHANNEL='msedge'` in PowerShell to use that browser instead. The E2E command builds and serves the production bundle locally.

### 28 November · independent arithmetic

**Reproduce the arithmetic.** Put D1–D4 in A2:A5 and their box counts 24, 12, 8, 5 in B2:B5. For columns C:H use the classifications below in dispatch order. L = linked, C = checking, O = outside. Sum amounts by class using `=SUMIF(C2:C5,"L",$B$2:$B$5)` and repeat with C as the criterion. Copy both formulas across. The worksheet was evaluated in memory before implementation.

| Column | C baseline | D MIX-17 | E MIX-18 select 17 | F MIX-18 select 18 | G hide I1 after MIX-17 | H supplier B |
|---|---|---|---|---|---|---|
| D1, D2, D3, D4 | L L C O | L L L O | L L O O | O O L O | C C L O | O O O L |

## Adding evidence

Append one dated row per real session in execution order, including revisits. Use the columns above, give the actual prompt or an accurate short excerpt, name the setting visible to Adit and capture the reason for escalating or keeping a simpler pass. Link a commit, diff, screenshot, trace, expected/actual comparison or workflow run at a stable revision. Record Adit's decision separately from the model's suggestion. If it fails, preserve the observed failure, fix and rerun. Avoid reconstructing a red run after a green result.

Suggested commit boundaries are planning, first trace, uncertain branch, import validation, correction UI, export tests, review fix, release instructions and automation. Use only boundaries that correspond to genuine working changes. For a public pack, inspect traces, downloaded rows, terminal output and screenshots for personal details and secrets before sharing.
