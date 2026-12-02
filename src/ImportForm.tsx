import { useState, type FormEvent } from 'react';
import { importCsv, type SampleFiles } from './domain/importCsv';
import type { Records } from './domain/records';

const roles = ['receipts.csv', 'batches.csv', 'dispatches.csv'] as const;
export type FileNames = Record<keyof SampleFiles, string>;
export function ImportForm({ accept }: { accept: (records: Records, names: FileNames) => void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const names = {} as FileNames;
    const contents = {} as SampleFiles;
    setBusy(true);
    setError('');
    try {
      for (const role of roles) {
        const file = data.get(role);
        if (!(file instanceof File) || !file.name) throw new Error('Choose all three CSV files.');
        names[role] = file.name;
        if (file.size > 2 * 1024 * 1024) throw new Error(role + ' exceeds 2 MiB');
        try { contents[role] = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()); }
        catch { throw new Error(role + ' · cannot read a UTF-8 CSV'); }
      }
      accept(importCsv(contents), names);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not read CSV records.';
      setError(message.replace(/receipts\.csv|batches\.csv|dispatches\.csv/g, role => names[role as keyof FileNames] ?? role));
    } finally { setBusy(false); }
  }
  return <form onSubmit={submit}><fieldset disabled={busy}><legend>Import three CSVs</legend>
    {roles.map(role => <label key={role}>{role}<input required type="file" name={role} accept=".csv,text/csv" /></label>)}
    <button type="submit">{busy ? 'Checking files…' : 'Run drill'}</button>
    {error && <p role="alert">{error}</p>}
  </fieldset></form>;
}
