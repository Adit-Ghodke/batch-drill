# BatchDrill · technical design

## In-memory architecture

One Vite page loads the React UI, pure TypeScript domain functions and the synthetic sample as local bundle assets. Use three file inputs for user files and Blobs for template downloads. Route the bundled CSV text through the same importer as user files. Validate a complete candidate dataset atomically. Successful imports create a new immutable session. A failed replacement displays its diagnostics and hides results until the operator fixes it or explicitly returns to the previous session.

Keep `parseCsv → validateAndIndex → applyOverlay → trace → groupByShop` independent of React. Tables, drill-down, CSV and print consume the same versioned result. Model raw and internal inputs as a discriminated union. Keep stable business keys separate from source locations and physical line numbers. Results carry the session ID, overlay revision, selected composite lot, import filenames and calculation time. Mark results stale after edits and prevent export until rerun.

## CSV contracts, version 1

Use UTF-8 with optional BOM, comma delimiter, quoted fields and doubled quotes, LF or CRLF. Accept any header order by name. Reject malformed quoting, duplicate/missing/unknown headers, extra cells, inaccessible files and invalid encoding. Ignore fully empty records. Track original field text, logical record number and starting physical line including the header. Preserve leading zeroes and case. Trim surrounding spaces for keys and report the normalized value in the preview. Use tuple keys or nested maps to avoid delimiter collisions.

All columns listed below must appear. **ID** is 1–64 ASCII letters, digits, hyphen or underscore. **Text** is 1–160 characters after trimming. **Date** is a real calendar date in ISO YYYY-MM-DD. **Boxes** is a base-ten integer from 1 through 1,000,000. Empty cells are accepted only where specified. A slip ID is an operator's source locator. Repeated slip IDs can refer to different lines of the same paper sheet.

| File / field | Type | Rule |
|---|---|---|
| receipts.csv / receipt_id | ID | Required primary key per receipt row. |
| supplier, ingredient, lot | ID each | All required. Together identify the raw material lot. Several receipt IDs may legitimately share a tuple. |
| received_on | Date | Required purchase/receipt date for the drill. |
| slip_id | ID | Required source slip. |
| batches.csv / input_id | ID | Required primary key per consumption row. |
| output_batch | ID | Required identity of the batch produced. Several input rows can describe one output. |
| product | Text | Required label for output, consistent across its rows. |
| kind | enum | Exactly `raw` or `batch`. |
| supplier, ingredient | ID each | Both required on raw rows. Both empty on internal rows. |
| lot | ID or empty | May be empty on raw rows when unknown. Must be empty on internal rows. Nonblank raw tuple must match a receipt. |
| parent_batch | ID or empty | Required on internal rows and must identify an output. Empty on raw rows. |
| slip_id | ID | Required production/consumption source. |
| dispatches.csv / dispatch_id | ID | Required primary key per shipment line. Split a multi-batch delivery into separately identified dispatch lines. |
| batch | ID | Required, references an output batch. |
| shop_id, shop_name | ID, Text | Both required. One stable name per shop ID across the import. Aggregate by ID. |
| sent_on, boxes, slip_id | Date, Boxes, ID | All required. Each dispatch supplies its own shipped count. |

The file roles are chosen in the UI. Preserve each actual basename in row citations. These are the complete proposed sample files. Download one file per role with these headers.

~~~csv
receipt_id,supplier,ingredient,lot,received_on,slip_id
R1,A,PB,PB-17,2026-01-05,REC-01
R2,A,PB,PB-18,2026-01-06,REC-02
R3,B,PB,PB-17,2026-01-05,REC-03
~~~

~~~csv
input_id,output_batch,product,kind,supplier,ingredient,lot,parent_batch,slip_id
I1,F-04,Filling,raw,A,PB,PB-17,,RUN-01
I2,C-21,Cookies,batch,,,,F-04,RUN-02
I3,B-08,Brownies,batch,,,,F-04,RUN-03
I4,B-09,Brownies,raw,A,PB,,,RUN-04
I5,C-22,Cookies,raw,B,PB,PB-17,,RUN-05
~~~

~~~csv
dispatch_id,batch,shop_id,shop_name,sent_on,boxes,slip_id
D1,C-21,S1,Thane,2026-01-08,24,SHIP-01
D2,B-08,S2,Dadar,2026-01-08,12,SHIP-02
D3,B-09,S3,Vashi,2026-01-08,8,SHIP-03
D4,C-22,S4,Fort,2026-01-08,5,SHIP-04
~~~

## Import decisions

Limit each role to 2 MiB and 10,000 data records, including repeats. Enforce byte limits before reading and record limits during parsing. Empty or missing files yield “Choose a populated file for each of the three roles.” Block totals and exports on structural errors, including missing supplier/ingredient, invalid types, unmatched explicit lots, unresolved parents, unknown dispatched batches and cycles anywhere in the graph. A fully populated validated dataset means only that the supplied files passed these checks. Operators may have omitted real-world records.

| Candidate condition | Diagnostic and outcome |
|---|---|
| Wrong header or limit exceeded | “dispatches.csv · missing column boxes” or “batches.csv exceeds 10,000 data rows”. Reject the candidate. |
| I4 lacks ingredient | “batches.csv · I4 · ingredient · enter the ingredient from RUN-04”. Withhold totals for the candidate. |
| I4 has supplier A and PB but no lot | “batches.csv · I4 · lot · check RUN-04 for B-09”. Valid partial evidence. Include its descendants as possible for each selected matching supplier/ingredient. |
| I2 references F-99 | “batches.csv · I2 · parent_batch · F-99 has no output record”. Reject, list referring line. |
| Duplicate key, identical normalized fields | Count once, warn with both file positions and retain both original source locations. Conflicting fields reject, e.g. “dispatches.csv · D1 · boxes differs on lines 2 and 6”. |
| I1 consumes C-21 and I2 consumes F-04 | Report a concrete cycle “F-04 → C-21 → F-04” and the two input IDs/lines. Reject self-loops too. |
| Bad date, zero or fractional boxes | Cite file, ID or record number, field, received value and allowed format. Withhold quantities and export. |

Use strongly connected components or a cycle witness after topological-sort failure to distinguish cycle members from downstream dependents. Missing row IDs can still be located by file and line. Parse all roles before resolving forward references.

## Evidence and calculation

A frozen import owns original raw values. Store a working revision as a list of edits keyed by session, input ID and column. Each correction includes previous effective value, original imported value, new value, source reference, transcribed entry and timestamp. Validate that a lot exists for the input's supplier and ingredient. Verify the sample slip matches the targeted row and lot. For user data, display the operator's transcription and reference as operator-supplied evidence. Never infer consumption from the existence of a receipt.

Hiding a recorded raw lot adds a rehearsal mask above the current working copy. Unhide restores the previous effective value, including an earlier correction. Reset drill discards all edits and masks and reruns against the import. A new import gets a new session. Preserve the before/after result for the same selection, computed from the previous and current revision. A new selection starts a new comparison.

~~~text
validate and index the whole import or return diagnostics without totals
for each output batch in parent-before-child order:
    start with proven = false, possible = false
    for each raw input that has the selected supplier and ingredient:
        exact effective lot -> set proven and cite input + matching receipt IDs
        blank effective lot -> set possible and cite input ID + lot column
        different lot       -> contributes no path
    for each internal input:
        inherit both flags from its parent, citing this input and parent
    keep witnesses as predecessor references, including competing evidence
for each unique dispatch:
    inspect its batch flags
    if proven: classify linked, retain any unresolved secondary evidence
    else if possible: classify needs checking
    else: omit from selected shipment list
    add its boxes once to its shop's column for the chosen class
~~~

Receipts corroborate existence and identify candidate delivery slips. Multiple receipts of the same tuple do not prove which delivery was consumed. Distinguish that list from the batch input that proves use. Store predecessor edges by row ID, share them between descendants and expand trails on demand. Avoid eagerly enumerating every path through a split/rejoin. Sort shops by display name then ID, dispatches by date then ID, evidence by ID for stable comparisons. Track both statuses per shop. Aggregate exact integers only over dispatches, never over receipts, inputs or paths. No ingredient-weight allocation, stock balance, returns or conversion between boxes and pieces.

## Acceptance vectors and layers

| Change to baseline | Exact result for A / PB / PB-17 unless specified |
|---|---|
| Baseline, MIX-17, MIX-18, undo and hide I1 | Respectively 36/8, 44/0, 36/0, 36/8, 8/36 (linked/check). Use [the dispatch answer key](MVP.md) for IDs, fixture starting states and alternate selections. |
| Send D3 to S1/Thane | Thane 24 linked and 8 to check in separate rows D1 and D3. Dadar 12 linked. Global 36/8. |
| Add I6 to C-21 consuming B-09, keep I2 | D1 reached via F-04 and possible via B-09. Count its 24 once as linked and expose I4 as unresolved. Totals 36/8. After MIX-17 two proven paths to D1 still yield 44/0. |
| Reverse row order and repeat D1 verbatim | Same dispatch IDs and 36/8, duplicate warning names both lines. Rename all keys bijectively and rerun via CSV import. Expect identical membership under that mapping. |
| Change repeated D1 to 25 boxes | Reject both conflicting locations, no candidate totals and no export. |
| Add R4 for A / PB / PB-19 and apply MIX-17 | Selecting PB-19 yields 0/0. The receipt alone supplies no consumption edge. |
| Fresh IDs and topology | Create two raw inputs in a new output, one matching and one unrelated. Send 7 and 9 boxes to two shops. The independently written oracle is 16/0. Mask matching input, expect 0/16. |

Unit-test parser and validations, typed graph and immutable overlays. Integration-test all vectors through CSV text and parse the resulting shipment export. Component-test stale revisions, focus and reset. Exercise the browser with keyboard, mobile viewport, file chooser, download and print preview. Use new fixtures with fresh keys in CI. Assert the loaded app works with all subsequent network requests blocked.

## Export, privacy and operation

CSV columns in order are `drill_label,run_at,revision,supplier,ingredient,lot,dispatch_id,shop_id,shop_name,batch,sent_on,boxes,status,source_rows,open_cells,correction_refs`. Use ISO timestamps with offset or Z and a filename such as `batchdrill-2026-01-08-r1.csv`. Serialize one linked or possible dispatch per line, including secondary open cells when linked takes precedence. Source references use basename, ID and field. Quote text, double embedded quotes and use CRLF. Neutralize spreadsheet formulas in every untrusted text field, including basenames, by prefixing an apostrophe if the first meaningful character is =, +, -, @ or the field begins with a tab or newline. Test numbers separately as validated integers and round-trip names containing Unicode, quotes and commas. Render values as text in the UI and print. Distinguish a valid empty export (headers only, print states zero recorded links) from blocked export.

Keep data in memory. Reload clears the session. Package templates, fonts if used and slips locally. No analytics, remote uploads, service worker retention or browser storage for records. Downloads and prints are explicit local actions. Publish only synthetic traces. Print uses the same result snapshot and includes corrections with old/new values, refs, both status definitions and the warning about limits of records.

Performance target, unmeasured: parse, validate, trace and group three 10,000-row files under their byte limits in under 2 seconds median over five warm runs on a 4-core, 8 GB laptop in current Chromium. Record machine/browser/version, timings and UI responsiveness. Include a deep chain and a branching/rejoining case. Index maps and traverse iteratively. Paginate shipment/detail rows and expand one trail at a time. Profile before moving pure work into a Web Worker.

Build one static `dist/`, configure Vite base for the repository subpath, preview locally and test with the network disabled after load. On release failure, redeploy the last green tagged artifact, verify its sample and export signed out, and record both release identifiers. Detailed commands and ownership are in [the build plan](BUILD_PLAN.md).
