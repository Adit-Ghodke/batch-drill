import { createRoot } from 'react-dom/client';
import { useEffect, useRef, useState } from 'react';
import { importCsv } from './domain/importCsv';
import { trace } from './domain/trace';
import { groupByShop, type Shop } from './domain/shops';
import type { Records } from './domain/records';
import { correctLot } from './domain/correctLot';
import { mixingSheet } from './sample/mixingSheet';
import { MixingSheetEntry } from './MixingSheetEntry';
import receipts from './sample/receipts.csv?raw';
import batches from './sample/batches.csv?raw';
import dispatches from './sample/dispatches.csv?raw';
import './style.css';

const query = { supplier: 'A', ingredient: 'PB', lot: 'PB-17' };

function runDrill(records: Records) {
  return groupByShop(trace(records, query).shipments);
}

type Ledger = ReturnType<typeof runDrill>;
type Drill = {
  original: Records; result: Ledger; repair?: ReturnType<typeof correctLot>; previous?: Ledger;
};

function Trail({ shop, back, apply }: { shop: Shop; back: () => void; apply: (inputId: string, lot: string) => void }) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, [shop.id]);
  return <section className="paper trail">
    <button className="back" onClick={back}>← Back to shops</button>
    <p className="eyebrow">Record trail</p>
    <h1 ref={title} tabIndex={-1}>{shop.name}</h1>
    {shop.shipments.map(s => <section key={s.dispatch_id}>
      <h2>{s.boxes} boxes <span className={s.status === 'Needs checking' ? 'tag amber' : 'tag'}>{s.status}</span></h2>
      <ol>{s.trail().map(row => <li key={row.file + row.id} className={row.blank ? 'gap' : ''}>
        <strong>{row.file} · {row.id} · {row.column}</strong>
        <p>{row.detail}</p><small>Source slip · {row.slip}</small>
        {row.blank && row.file === 'batches.csv' && row.id === mixingSheet.input_id &&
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
  const [error, setError] = useState('');
  const [shop, setShop] = useState<Shop>();
  const heading = useRef<HTMLHeadingElement>(null);
  const lastTrigger = useRef('');
  useEffect(() => {
    if (shop || !result) return;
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
    setDrill({ ...drill, repair });
    setShop(undefined);
  }
  function rerun() {
    if (!drill?.repair) return;
    lastTrigger.current = '';
    setDrill({ ...drill, previous: drill.result, result: runDrill(drill.repair.working) });
  }
  const correction = drill?.repair?.correction;
  const stale = Boolean(correction && !drill?.previous);
  return <>
    <header><div className="bar"><span className="brand"><i aria-hidden="true">≋</i>BatchDrill</span><span className="mode">Recall rehearsal</span></div></header>
    <main>{!result ? <section className="paper cover">
      <p className="eyebrow">Bakery dispatch records</p>
      <h1>Trace a supplier lot</h1>
      <p className="intro">Follow a peanut butter lot from the receiving slip to the shops that received the finished boxes.</p>
      <div className="folder"><span className="tab">Sample case</span><h2>Peanut butter <code>PB-17</code></h2>
        <p>Supplier A · Synthetic bakery records</p>
        <div className="files"><code>receipts.csv</code><code>batches.csv</code><code>dispatches.csv</code></div>
      </div>
      <button className="primary" onClick={load}>Load sample <span aria-hidden="true">→</span></button>
      {error && <p role="alert">{error}</p>}
    </section> : shop ? <Trail shop={shop} back={() => setShop(undefined)} apply={apply} /> : <>
      <p className="eyebrow">Sample drill · Supplier {query.supplier}</p>
      <h1 tabIndex={-1} ref={heading}>Shipment ledger</h1>
      <p className="intro">Peanut butter ({query.ingredient}) <span aria-hidden="true">/</span> Lot <code>{query.lot}</code></p>
      {correction && <section className="paper revision">
        <h2>Working copy</h2>
        <p><code>batches.csv · {correction.sheet.input_id} · lot</code></p>
        <p>{correction.originalLot || '(blank)'} → <strong>{correction.newLot}</strong> · Supporting sheet {correction.sheet.reference}</p>
        {stale && <>
          <p role="status">Results need updating. The ledger below shows the previous run.</p>
          <button className="primary" id="rerun" onClick={rerun}>Rerun drill</button>
        </>}
        {drill?.previous && <p role="status">Rerun complete. Linked boxes changed from {drill.previous.totals.linked} to {result.totals.linked}.
          {' '}Boxes needing a check changed from {drill.previous.totals.checking} to {result.totals.checking}.</p>}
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
    </>}
    <footer>Results describe the supplied records. They cannot establish food safety.</footer>
    </main>
  </>;
}

createRoot(document.getElementById('root')!).render(<App />);
