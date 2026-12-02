# BatchDrill · product brief

A supplier phones a wholesale bakery about peanut butter lot PB-17. The dispatch clerk has a receiving spreadsheet, production entries and delivery slips. The owner asks which shops received boxes made with that supplier's lot, which deliveries still need checking, and which entry would settle each question. BatchDrill lets the clerk rehearse that conversation using copies of the records.

## What supports the problem

FSSAI's 2017 recall guidance, steps 6–7 on printed PDF page 6, describes producing a lot-specific distribution list, identifying recipient accounts and maintaining traceability from purchased material to finished goods. A dispatch list and a traceable route to it are therefore reasonable rehearsal outputs. An actual recall also involves contacts, notification and follow-up outside this app. [FSSAI guidance, accessed 28 November 2026](https://fssai.gov.in/upload/uploadfiles/files/Guidelines_Food_Recall_28_11_2017.pdf)

On 23 May 2022 Cargill announced a downstream recall involving 795 eight-ounce boxes of confectionery made with recalled Jif peanut butter. The announcement identifies several finished products and lots, sold through a shop and online. This illustrates how one upstream ingredient can affect multiple finished products. The bakery records in this project are original fiction. [FDA-hosted company announcement](https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts/cargill-voluntarily-recalls-795-8oz-boxes-product-containing-jifr-peanut-butter-due-potential)

| Approach | How an operator gets a shop list | What happens at the Vashi gap |
|---|---|---|
| Spreadsheet desk exercise | Filter receipts by supplier, ingredient and lot. Cross-reference raw uses, follow filling and finished-batch IDs, match dispatches, then sum each distinct delivery. | Record I4 as an open question, locate the mixing sheet, then repeat the affected joins and box count. This is a proposed baseline workflow, pending observation. |
| Existing lot tracker | Wherefour describes tracking materials through finished goods to customers and listing lots and quantities shipped. | Its public product page describes traceability and production controls. We have no test result for how its product handles this specific missing cell. [Wherefour, accessed 28 November 2026](https://wherefour.com/traceability/) |
| BatchDrill | Copy three tables into templates, select a composite lot and open a delivery's trail. | Hide or restore a single production entry in memory. Compare the same dispatch IDs before and after applying evidence. |

The contribution is a spreadsheet-based rehearsal in which a missing entry has a visible consequence and the operator can demonstrate the correction. The open product question is whether a clerk can identify I4 and its supporting slip without Adit explaining the graph.

## User stories and acceptance targets

| As the person fielding the call, I need to… | Observable target for v1 |
|---|---|
| Practise before using my spreadsheets | One **Load sample** action opens A / PB / PB-17 with Thane 24, Dadar 12 and Vashi 8 to check. |
| See why my shop is listed | From the shop, reach the dispatch ID, batch input and exact filename/column. When proof exists, continue to receipt and source slip. |
| Resolve the Vashi delivery | Read MIX-17, type the lot, apply to the working copy and rerun. Vashi moves to linked, totals become 44 and 0, and the original blank is inspectable. |
| Test a different explanation | In the alternate fixture MIX-18 removes Vashi from the PB-17 result. Selecting PB-18 shows its eight boxes. |
| Rehearse with our own layout-conforming data | Import the three templates with fresh IDs and shuffled rows, hide a raw lot, inspect its descendants, then reset. |
| Hand over a dated result | CSV lists one line per in-scope dispatch and its status. Print includes units, selection, scope of records, evidence references and corrections. |

One bakery, one selected ingredient lot and packed boxes per drill. Scope includes an intermediate filling, several finished batches and multiple shops. A blank can make a delivery uncertain. A missing recorded link cannot establish food safety. The operator decides which source record to check. See [release boundary and answer key](MVP.md) and [interaction design](UI_UX_PLAN.md).

## Planned validation and manual benchmark

Invite one wholesale bakery dispatch or production-records operator to a 20-minute desk test with synthetic records. If unavailable, Adit may run and label a solo desk rehearsal, leaving operator validation open. Ask what documents they would request after the call, what identifies a delivery, and what would justify moving Vashi. Collect anonymous task observations with permission.

1. Prepare two structurally matched packs with fresh IDs and shop names. Place their mixing slips face down. Freeze both hand-worked answer keys. Give the operator the supplier call, three files and the instruction “List the shops and boxes, flag uncertain deliveries and identify the cell you need.”
2. Time the manual pass from opening the files to writing both lists and naming the cell. Reveal the assigned slip on request. Record time to corrected list separately. Repeat in the app on the second pack. Switch order if a second person participates. Record order, hints and prior familiarity.
3. Score dispatch membership, quantities, any supplier-B inclusion, precise row/column and supporting slip, then compare corrected results with the sealed keys. Ask the operator to explain “Needs checking” and restore the original state without coaching.
4. Target all rows and counts correct, zero supplier leakage and an unaided evidence-backed repair. Capture elapsed seconds, errors and quotes only with permission. Log anonymized observations, fixture version and one resulting design decision. One paired timing is descriptive. No interview, benchmark time, usability result or savings has been measured in this run.
