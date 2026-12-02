# Working on BatchDrill

Build for one bakery rehearsing one supplier/ingredient/lot query. Begin with the [hand-worked fixture](docs/MVP.md), [CSV contracts](docs/TRD.md) and [build plan](docs/BUILD_PLAN.md).

- Cite source filename, stable row ID, column and slip wherever they explain a result. A receipt establishes availability. Proof of use requires a consumption entry and a path to a dispatch.
- Keep imported values immutable. Show the original, working value and source for each correction. Preserve unresolved paths even when another path proves the dispatch. Count packed boxes once per dispatch ID.
- Use “Linked by records” and “Needs checking”. Missing links describe the supplied records and cannot establish food safety. Withhold totals for invalid or incomplete imports.
- Establish expected dispatch IDs, statuses and counts before changing the engine. Exercise the actual importer with fresh keys, shuffled rows, alternate lots, duplicates, shared descendants and a supplier collision. Verify exported rows and the keyboard correction flow.
- Keep imports in browser memory. Use fresh synthetic data, slips, designs and assets in the repository, screenshots, traces and reports. Exclude credentials, customer, employer and participant account details.
- Keep meaningful commits. Record real prompts, tools, visible model/effort, decisions and reproducible results in [the evidence pack](docs/CODEX_EVIDENCE.md). Mark future work pending and hidden settings “not exposed”. Record revisits in execution order.
