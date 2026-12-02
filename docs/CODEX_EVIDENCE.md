# Codex Evidence Pack · BatchDrill

Solo project, planning snapshot dated 28 November 2026. Start with the [fixture and independent answer key](MVP.md). Once published, use the public permalink to this index at the submitted release commit. Replace planned destinations below with working links as work actually occurs.

## Stage index

| Stage | Status at this snapshot | Inspect now or link when ready |
|---|---|---|
| Understand | Research and synthetic desk calculation complete. Operator validation pending. | [Problem and source documents](PRD.md), [sample ledger](MVP.md) |
| Plan | Planning specifications written | [Contracts](TRD.md), [wireframes](UI_UX_PLAN.md), [schedule and rubric](BUILD_PLAN.md), [repository conventions](../AGENTS.md) |
| Build | Pending | First working slice commit, then correction and importer commits |
| Test | Pending | Red/green results for the same regression, independent expected CSV, actual export, browser trace and CI run |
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

**Reproduce the arithmetic.** Put D1–D4 in A2:A5 and their box counts 24, 12, 8, 5 in B2:B5. For columns C:H use the classifications below in dispatch order. L = linked, C = checking, O = outside. Sum amounts by class using `=SUMIF(C2:C5,"L",$B$2:$B$5)` and repeat with C as the criterion. Copy both formulas across. The worksheet was evaluated in memory. The app importer and engine are future deliverables.

| Column | C baseline | D MIX-17 | E MIX-18 select 17 | F MIX-18 select 18 | G hide I1 after MIX-17 | H supplier B |
|---|---|---|---|---|---|---|
| D1, D2, D3, D4 | L L C O | L L L O | L L O O | O O L O | C C L O | O O O L |

## Adding evidence

Append one dated row per real session in execution order, including revisits. Use the columns above, give the actual prompt or an accurate short excerpt, name the setting visible to Adit and capture the reason for escalating or keeping a simpler pass. Link a commit, diff, screenshot, trace, expected/actual comparison or workflow run at a stable revision. Record Adit's decision separately from the model's suggestion. If it fails, preserve the observed failure, fix and rerun. Avoid reconstructing a red run after a green result.

Suggested commit boundaries are planning, first trace, uncertain branch, import validation, correction UI, export tests, review fix, release instructions and automation. Use only boundaries that correspond to genuine working changes. For a public pack, inspect traces, downloaded rows, terminal output and screenshots for personal details and secrets before sharing.
