import { createRoot } from 'react-dom/client';
import { ShipmentReport } from './ShipmentReport';
import { useEffect, useRef, useState } from 'react';
import { importCsv } from './domain/importCsv';
import { trace } from './domain/trace';
import { groupByShop, type Shop } from './domain/shops';
import type { Records, Lot } from './domain/records';
import { ImportForm, type FileNames } from './ImportForm';
import { correctLot } from './domain/correctLot';
import { mixingSheet } from './sample/mixingSheet';
import { MixingSheetEntry } from './MixingSheetEntry';
import receipts from './sample/receipts.csv?raw';
import batches from './sample/batches.csv?raw';
import dispatches from './sample/dispatches.csv?raw';
import './style.css';

const sampleQuery = { supplier: 'A', ingredient: 'PB', lot: 'PB-17' };

function runDrill(records: Records, query: Lot = sampleQuery) {
  return { ...groupByShop(trace(records, query).shipments), runAt: new Date().toISOString() };
}

type Ledger = ReturnType<typeof runDrill>;
type Drill = {
  hiddenInput?: string; stale?: boolean; revision?: number;
  original: Records; result: Ledger; query?: Lot; names?: FileNames; repair?: ReturnType<typeof correctLot>; previous?: Ledger;
};

function Trail({ shop, back, apply, names }: { shop: Shop; back: () => void; names?: FileNames; apply: (inputId: string, lot: string) => void }) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, [shop.id]);
  return <section className="paper trail">
    <button className="back" onClick={back}>← Back to shops</button>
    <p className="eyebrow">Record trail</p>
    <h1 ref={title} tabIndex={-1}>{shop.name}</h1>
    {shop.shipments.map(s => <section key={s.dispatch_id}>
      <h2>{s.boxes} boxes <span className={s.status === 'Needs checking' ? 'tag amber' : 'tag'}>{s.status}</span></h2>
      <ol>{s.trail().map(row => <li key={row.file + row.id} className={row.blank ? 'gap' : ''}>
        <strong>{names?.[row.file] ?? row.file} · {row.id} · {row.column}</strong>
        <p>{row.detail}</p><small>Source slip · {row.slip}</small>
        {!names && row.blank && row.file === 'batches.csv' && row.id === mixingSheet.input_id &&
          <MixingSheetEntry sheet={mixingSheet} apply={entry => apply(row.id, entry)} />}
        {row.correction && <div className="audit">
          <p>Original lot: {row.correction.originalLot || '(blank)'}</p>
          <p>Working lot: {row.correction.newLot}</p>
          <p>Supporting sheet: {row.correction.sheet.reference}</p>
        </div>}
      </li>)}</ol>
    </section>)}
  </section>;
}

function App() {
  const [drill, setDrill] = useState<Drill>();
  const result = drill?.result;
  const query = drill?.query ?? sampleQuery;
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState('');
  const [shop, setShop] = useState<Shop>();
  const heading = useRef<HTMLHeadingElement>(null);
  const lastTrigger = useRef('');
  useEffect(() => {
    if (shop || !result) return;
    if (document.activeElement instanceof HTMLSelectElement) return;
    const target = document.getElementById(lastTrigger.current) ?? heading.current;
    target?.focus();
  }, [result, shop]);
  function load() {
    try {
      const original = importCsv({ 'receipts.csv': receipts, 'batches.csv': batches, 'dispatches.csv': dispatches });
      setDrill({ original, result: runDrill(original) });
    }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not read sample records.'); }
  }
  function apply(inputId: string, lot: string) {
    if (!drill) return;
    const repair = correctLot(drill.original, inputId, mixingSheet, lot);
    lastTrigger.current = 'rerun';
    setDrill({ ...drill, repair, stale: true });
    setShop(undefined);
  }
  function rerun() {
    if (!drill?.repair) return;
    lastTrigger.current = '';
    const working = drill.repair.working;
    const records = drill.hiddenInput ? { ...working, inputs: working.inputs.map(row =>
      row.kind === 'raw' && row.input_id === drill.hiddenInput ? { ...row, lot: '' } : row) } : working;
    setDrill({ ...drill, previous: drill.result, result: runDrill(records, query),
      stale: false, revision: (drill.revision ?? 0) + 1 });
  }
  function resetSample() {
    if (!drill) return;
    lastTrigger.current = '';
    setDrill({ original: drill.original, result: runDrill(drill.original) });
  }
  const correction = drill?.repair?.correction;
  const stale = Boolean(drill?.stale);
  const filling = drill?.repair?.working.inputs.find(row => row.kind === 'raw' && row.output_batch === 'F-04' && row.lot);
  return <>
    <header><div className="bar"><span className="brand"><i aria-hidden="true">≋</i>BatchDrill</span><span className="mode">Recall rehearsal</span></div></header>
    <main>{importing ? <section className="paper cover"><h1>Import records</h1>
      <ImportForm accept={(original, names) => {
        const first = original.receipts[0];
        const result = runDrill(original, first);
        setDrill({ original, names, query: first, result }); setImporting(false);
      }} /><button onClick={() => setImporting(false)}>Cancel</button>
    </section> : !result ? <section className="paper cover">
      <p className="eyebrow">Bakery dispatch records</p>
      <h1>Trace a supplier lot</h1>
      <p className="intro">Follow a peanut butter lot from the receiving slip to the shops that received the finished boxes.</p>
      <div className="folder"><span className="tab">Sample case</span><h2>Peanut butter <code>PB-17</code></h2>
        <p>Supplier A · Synthetic bakery records</p>
        <div className="files"><code>receipts.csv</code><code>batches.csv</code><code>dispatches.csv</code></div>
      </div>
      <button className="primary" onClick={load}>Load sample <span aria-hidden="true">→</span></button>
      <button onClick={() => setImporting(true)}>Import three CSVs</button>
      <p>Download sample files</p><div className="files">{Object.entries({ 'receipts.csv': receipts, 'batches.csv': batches, 'dispatches.csv': dispatches }).map(([name, csv]) =>
        <a key={name} download={name} href={'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)}>{name}</a>)}</div>
      {error && <p role="alert">{error}</p>}
    </section> : shop ? <Trail shop={shop} names={drill?.names} back={() => setShop(undefined)} apply={apply} /> : <>
      <p className="eyebrow">{drill?.names ? 'Imported records' : 'Sample drill'} · Supplier {query.supplier}</p>
      <h1 tabIndex={-1} ref={heading}>Shipment ledger</h1>
      {drill?.names ? <fieldset><legend>Selected lot</legend>{(['supplier','ingredient','lot'] as const).map(key => {
        const choices = drill.original.receipts.filter(r => key === 'supplier' || (r.supplier === query.supplier && (key === 'ingredient' || r.ingredient === query.ingredient)));
        return <label key={key}>{key}<select value={query[key]} onChange={e => {
          const next = choices.find(r => r[key] === e.target.value)!;
          setDrill({ ...drill, query: next, result: runDrill(drill.original, next) });
        }}>{[...new Set(choices.map(r => r[key]))].map(value => <option key={value}>{value}</option>)}</select></label>;
      })}</fieldset> : <p className="intro">Peanut butter ({query.ingredient}) <span aria-hidden="true">/</span> Lot <code>{query.lot}</code></p>}
      {correction && <section className="paper revision">
        <h2>Working copy</h2>
        <p><code>batches.csv · {correction.sheet.input_id} · lot</code></p>
        <p>{correction.originalLot || '(blank)'} → <strong>{correction.newLot}</strong> · Supporting sheet {correction.sheet.reference}</p>
        {filling && drill && drill.revision && <div>
          <p>Filling batch {filling.output_batch} · batches.csv · {filling.input_id} · lot · {filling.slip_id}</p>
          <p>Recorded lot: {filling.lot} · Working lot: {drill.hiddenInput ? '(hidden)' : filling.lot}</p>
          <button disabled={stale} onClick={() => setDrill({ ...drill, hiddenInput: drill.hiddenInput ? undefined : filling.input_id, stale: true })}>
            {drill.hiddenInput ? 'Restore F-04 lot' : 'Hide F-04 lot'}
          </button>
        </div>}
        {stale && <>
          <p role="status">Results need updating. The ledger below shows the previous run.</p>
          <button className="primary" id="rerun" onClick={rerun}>Rerun drill</button>
        </>}
        {!stale && drill?.previous && <p role="status">Rerun complete. Linked boxes changed from {drill.previous.totals.linked} to {result.totals.linked}.
          {' '}Boxes needing a check changed from {drill.previous.totals.checking} to {result.totals.checking}.</p>}
        <p>Reset clears all working-copy changes and returns to the original sample.</p>
        <button onClick={resetSample}>Reset drill</button>
      </section>}
      <div className="summary">{(['linked','checking'] as const).map(key => <section className={'metric ' + key} key={key}>
        <h2>{key === 'linked' ? 'Linked by records' : 'Needs checking'}</h2>
        <p><b>{result.totals[key]}</b> boxes</p>
        <small>{key === 'linked' ? 'Connected by production entries' : 'Missing a production lot entry'}</small>
      </section>)}</div>
      <section className="paper ledger"><table><caption>Shop shipments</caption>
        <thead><tr><th scope="col">Shop</th><th scope="col">Linked by records</th><th scope="col">Needs checking</th><th scope="col">Evidence</th></tr></thead>
        <tbody>{result.shops.map(s => <tr key={s.id}><th scope="row">{s.name}</th>
          <td data-label="Linked by records">{s.linked} boxes</td><td data-label="Needs checking">{s.checking} boxes</td>
          <td><button id={'trail-' + s.id} disabled={stale} aria-label={'View ' + s.name + ' trail'} onClick={() => {
            lastTrigger.current = 'trail-' + s.id; setShop(s);
          }}>View trail <span aria-hidden="true">→</span></button></td>
        </tr>)}</tbody>
      </table></section>
      <ShipmentReport key={drill?.repair ? 'working' : 'original'} ledger={result} lot={query} names={drill?.names} revision={drill?.revision ?? 0} stale={stale} />
      <button onClick={() => setImporting(true)}>Import three CSVs</button>
    </>}
    <footer>Results describe the supplied records. They cannot establish food safety.</footer>
    </main>
  </>;
}

createRoot(document.getElementById('root')!).render(<App />);
