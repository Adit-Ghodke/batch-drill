# BatchDrill · first release

A bakery operator should be able to take one uncertain shipment, find the exact blank lot cell, and use a mixing sheet to explain why eight boxes move between columns. This ledger is the hand-worked answer key for building that interaction.

## Sample ledger

All names, slips and records below are fictional. A, B and PB are literal template values. PB means peanut butter. Shop codes are stable identities. Display Thane, Dadar, Vashi and Fort as shop names. The sample represents one synthetic shop in each location.

| Receipt | Supplier | Ingredient | Lot | Delivery slip |
|---|---|---|---|---|
| R1 | A | PB | PB-17 | REC-01 |
| R2 | A | PB | PB-18 | REC-02 |
| R3 | B | PB | PB-17 | REC-03 |

| Input row | Output batch | Ingredient used or parent consumed | Original production slip |
|---|---|---|---|
| I1 | F-04 filling | A / PB / PB-17 | RUN-01 |
| I2 | C-21 cookies | F-04 | RUN-02 |
| I3 | B-08 brownies | F-04 | RUN-03 |
| I4 | B-09 brownies | A / PB / blank | RUN-04 |
| I5 | C-22 cookies | B / PB / PB-17 | RUN-05 |

| Dispatch | Batch | Shop | Boxes | Dispatch slip |
|---|---|---|---:|---|
| D1 | C-21 | Thane | 24 | SHIP-01 |
| D2 | B-08 | Dadar | 12 | SHIP-02 |
| D3 | B-09 | Vashi | 8 | SHIP-03 |
| D4 | C-22 | Fort | 5 | SHIP-04 |

Two mutually exclusive versions of a signed-off fictional mixing entry serve different fixtures. `MIX-17` reads “B-09 · input I4 · supplier A · peanut butter · PB-17”. `MIX-18` reads the same except for PB-18. In each exercise expose only its assigned sheet. Author the two slips as accessible text records embedded with their fixture. For user imports the operator supplies their own reference and transcribes the relevant entry.

## Expected shipments, worked before designing traversal

Select A / PB / PB-17 unless the row specifies another selection. Start from a fresh baseline for each variation except where stated. Foot the boxes from the named dispatch rows.

| Case | Linked dispatches | Needs checking | Linked boxes | Boxes to check |
|---|---|---|---:|---:|
| Original I4 blank | D1, D2 | D3 | 36 | 8 |
| Apply MIX-17 to I4 | D1, D2, D3 | none | 44 | 0 |
| Apply MIX-18 to I4 | D1, D2 | none | 36 | 0 |
| Same MIX-18 copy, select A / PB / PB-18 | D3 | none | 8 | 0 |
| Restore I4 blank, select A / PB / PB-17 | D1, D2 | D3 | 36 | 8 |
| From MIX-17 copy, hide I1 lot on F-04 | D3 | D1, D2 | 8 | 36 |
| Select B / PB / PB-17 in original | D4 | none | 5 | 0 |

I1 connects one filling to two batches. Their dispatch slips contribute 24 + 12. I4 establishes the supplier and ingredient for Vashi, but both receipts fit. The sheet supplies the missing lot. I5 names supplier B, so D4 stays outside every A trace. A shop may appear in both columns when different deliveries have different evidence.

## Release boundary

Ship one static React/TypeScript workspace, a one-click sample, downloadable templates with example rows, import of all three files, a selected-lot query, separate shop counts, row trails, a working-copy correction with a supporting reference, hide/restore any recorded raw lot, reset, dated shipment CSV and print. Bundle sample files and slips into the loaded app. Use browser memory and packed boxes. Keep OCR, custom spreadsheet mapping, inventory balances, notifications, accounts, feeds and runtime AI outside v1.

Prerequisites for implementation are the independent ledger above, a local Node/npm and Git environment, and agreement on the three schemas in [the technical plan](TRD.md). Access to GitHub is needed later to publish. Adit can begin the local slice before connecting it.

**Release blockers.** Stop release if Vashi changes status without supporting evidence, supplier B's shipment enters the A trace, two paths double-count a delivery, or an invalid import produces totals. A broken template download, missing source reference, mutated original, or a CSV that disagrees with the table also blocks the demo. Check the repair and export on a signed-out clean build using only synthetic data.

**First cuts.** Drop the optional lot diagram first, then comparison animations and optional automated failure triage. Keep the shipment table, text evidence trails, alternate-sheet rehearsal and reset usable by keyboard.

## First 90 minutes

| Minutes | Work | Exit check |
|---|---|---|
| 0–15 | Preserve planning files. Set up React/TS, a test runner and a real first commit. Copy receipt R1, I1, I2 and D1 from this ledger into a small fixture. | The expected slip and count exist independently of application code. |
| 15–40 | Write a failing test for A / PB / PB-17 reaching Thane through F-04. Implement the narrow typed trace. | D1 appears once with 24 boxes. Changing I1 to B and supplying its matching receipt excludes D1 from A. |
| 40–65 | Wire **Load sample** and the result table to the function. Show D1, I2, I1 and R1 with filenames on **View trail**. | A user follows the path from ingredient to shop and back to its inputs. |
| 65–90 | Add the remaining baseline records, an uncertainty test and an I4 drill-down. Run tests and capture the result. | Target 36 linked, 8 to check. If time expires, commit the working Thane path and record the specific pending test. |

Release blockers include supplier leakage, guesses for blanks, double-counted dispatches, a lost original value, totals for an invalid import, a broken signed-out entry point, or exports that disagree with the table. Cut the optional diagram, animations and dashboard styling first. Preserve the correction, counterexamples, import, export and keyboard path.
