# BatchDrill · operator workspace

Use a single workspace throughout. The primary reading order is selected lot → shops → shipment → production entry. A table answers the call even on a device where there is no room to draw the graph.

## First visit and initial drill

~~~text
BatchDrill                                      Recall rehearsal
[Load sample]   [Import three CSVs]   [Download example files]

Supplier [A ▾]   Ingredient [Peanut butter (PB) ▾]   Lot [PB-17 ▾]
Linked by records     36 boxes / 2 shops       Needs checking     8 boxes / 1 shop

Shop      Linked by records    Needs checking     Shipment records
Dadar          12 boxes              —            [View Dadar trail]
Thane          24 boxes              —            [View Thane trail]
Vashi              —             8 boxes          [View Vashi trail]

Open entry    batches.csv · I4 · lot · production slip RUN-04
[Rehearse a missing lot]   [Export shipment CSV]   [Print summary]
~~~

Before sample load, show only the title and three entry actions. **Import three CSVs** opens three labeled slots, each with its role and required headers. **Download example files** opens three individually named CSV download links. Show chosen basenames before **Run drill**. During parsing show “Checking three files…” as a live status, disable repeat submission and retain focus. On an invalid import, focus an error summary linking to the file and line. Suppress totals and offer **Replace file** or **Return to previous drill** if one exists.

Changing supplier filters ingredients, changing ingredient filters lots, and the complete tuple updates the displayed result. Explain the two headings in plain text: “A production entry connects these boxes to this lot” and “A matching production entry has an empty lot cell”. A shop with both classes shows both counts and its separate dispatches. Use a check icon with the linked label and a question icon with the check-needed label. Keep zeros distinct from unavailable totals. Below results state “These results describe the supplied records. They cannot establish food safety.”

## Shop trail and working copy

~~~text
Vashi · 8 boxes need checking                         [Back to shops]
1  dispatches.csv · D3       SHIP-03      B-09 → Vashi · 8 boxes
2  batches.csv · I4          RUN-04       B-09 used A / peanut butter
   lot: [blank]                            [Open mixing sheet]
3  receipts.csv · R1, R2                  Possible receipts: PB-17, PB-18

Mixing sheet MIX-17 · synthetic
B-09 · input I4 · supplier A · peanut butter · lot PB-17

Original lot    (blank)      Lot in working copy [________]
Supporting reference [MIX-17]                  [Apply correction]
~~~

In the alternate exercise load the fresh PB-18 scenario and display only MIX-18. For user imports, **Record supporting entry** asks for a slip ID and the relevant transcription. Keep the row and its filename visible as the operator types. A mismatched fixture slip, unknown lot or empty reference yields an inline error bound to the field. A proven trail for Thane continues from D1 to I2, I1 and R1. A dispatch with two supporting paths has **Show other evidence** even when it already counts as linked.

## Compare, rerun and export

~~~text
Working copy · batches.csv · I4 · lot     (blank) → PB-17     MIX-17
Results need updating                                      [Rerun drill]

After rerun                 Before          Now           Changed shipment
Linked by records          36 boxes       44 boxes        D3 · Vashi +8
Needs checking              8 boxes        0 boxes        D3 · Vashi −8

[Export shipment CSV]   [Print summary]   [Rehearse a missing lot]   [Reset drill]
~~~

**Rehearse a missing lot** lists all recorded raw input cells with batch, supplier, ingredient, lot and source ID. Pick I1 after the MIX-17 correction, then **Hide lot in working copy** and **Rerun drill**. Thane and Dadar move to Needs checking, while Vashi stays linked. **Restore lot** takes the mask off I1. **Reset drill** restores the initial import and discards its working revisions. Tell the operator what reset will discard before applying it. A valid zero-link state reads “No shipments linked by these records” and still lists possible deliveries if present. After export announce the filename and shipment count. Keep the correction comparison visible.

## Keyboard, narrow screens and print

- Use native buttons, selects, file inputs, associated labels, a captioned table with scoped headers and fully named trail buttons. Tab order follows visual order. Enter or Space activates the focused button. Selecting a shop focuses its trail heading. **Back to shops** restores focus to that shop.
- Tab from I4 to **Open mixing sheet**, then the lot field, reference and **Apply correction**. If rendered as a dialog, contain focus, support Escape and return to its opener. On apply focus **Rerun drill**. Announce both totals together after rerun without stealing focus. After reset focus the lot selector.
- At 320 CSS pixels use shop cards with two labeled counts and a short ordered trail. Wrap long basenames/IDs. Keep labels present at 200% zoom. Test keyboard-only operation, visible focus, 4.5:1 normal-text contrast, readable icons in grayscale, and one screen-reader pass from load to “44 linked boxes”.
- Print a dated “Recall rehearsal” heading, tuple, revision, imported filenames, both totals, shipment rows, exact open cells, changes and supporting refs. Repeat table headings across pages, keep a dispatch with its source IDs and omit interactive controls. Check print preview after correction and after an empty result. The CSV repeats the drill label per shipment.

## 80-second judge walkthrough

| Seconds | Operator action | What the judge can inspect |
|---|---|---|
| 0–12 | **Load sample**, read the selected tuple | A / PB / PB-17, two linked shops and Vashi waiting for a record. |
| 12–26 | **View Thane trail**, then **Back to shops** | 24 boxes have a path through the shared filling and R1. |
| 26–43 | **View Vashi trail**, **Open mixing sheet** | D3 leads directly to I4.lot. MIX-17 identifies the consumed lot. |
| 43–57 | Enter PB-17, **Apply correction**, **Rerun drill** | 36/8 becomes 44/0. Vashi moves and the original blank is visible. |
| 57–69 | **Export shipment CSV**, **Print summary** | Three dispatch rows, a dated drill label and the source reference. |
| 69–80 | Close preview, hide I1 in rehearsal and rerun | Vashi retains 8 linked boxes. The shared filling now leaves 36 to check. |
