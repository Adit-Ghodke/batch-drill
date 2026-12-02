import { useState } from 'react';
import type { MixingSheet } from './domain/records';

export function MixingSheetEntry({ sheet, apply }: { sheet: MixingSheet; apply: (entry: string) => void }) {
  const [open, setOpen] = useState(false);
  const [entry, setEntry] = useState('');
  const [error, setError] = useState('');
  return <div className="sheet-entry">
    <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
      {open ? 'Close mixing sheet' : 'Open mixing sheet'}
    </button>
    {open && <form className="mixing-sheet" onSubmit={event => {
      event.preventDefault();
      try { apply(entry); }
      catch (e) { setError(e instanceof Error ? e.message : 'Could not apply correction.'); }
    }}>
      <h3>Mixing sheet {sheet.reference}</h3>
      <p>Synthetic production record · Batch {sheet.output_batch} · Input {sheet.input_id}</p>
      <p>Supplier {sheet.supplier} · Ingredient {sheet.ingredient} · Consumed lot <strong>{sheet.lot}</strong></p>
      <p>Original lot: (blank)</p>
      <label>Lot in working copy
        <input autoFocus value={entry} autoComplete="off" aria-invalid={Boolean(error)}
          aria-describedby={error ? 'lot-error' : undefined} onChange={event => {
            setEntry(event.target.value); setError('');
          }} />
      </label>
      {error && <p id="lot-error" role="alert">{error}</p>}
      <button className="primary" type="submit">Apply correction</button>
    </form>}
  </div>;
}
