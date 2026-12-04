import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import Papa from 'papaparse';

for (const state of ['pending correction', 'hidden filling after rerun']) {
  test(`one click resets the sample from ${state}`, async ({ page }) => {
    await page.goto('/');
    const button = (name: string) => page.getByRole('button', { name, exact: true });
    await button('Load sample').click();
    await button('View Vashi trail').click();
    await button('Open mixing sheet').click();
    await page.getByLabel('Lot in working copy').fill('PB-17');
    await button('Apply correction').click();
    if (state === 'hidden filling after rerun') {
      await button('Rerun drill').click();
      await button('Hide F-04 lot').click();
      await button('Rerun drill').click();
      await expect(page.locator('.metric.checking')).toContainText('36 boxes');
    }
    await button('Reset drill').click();
    await expect(page.getByRole('heading', {name:'Working copy'})).toHaveCount(0);
    await expect(page.locator('.metric.linked')).toContainText('36 boxes');
    await expect(page.locator('.metric.checking')).toContainText('8 boxes');
    const download = page.waitForEvent('download');
    await button('Export shipment CSV').click();
    expect((await download).suggestedFilename()).toMatch(/-r0\.csv$/);
    await button('View Vashi trail').click();
    await expect(page.locator('li.gap')).toContainText('batches.csv · I4 · lot');
    await expect(button('Open mixing sheet')).toBeVisible();
  });
}

test('hide and restore the filling lot while retaining Vashi’s correction', async ({page}) => {
  await page.goto('/');
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await click('Load sample');
  await click('View Vashi trail');
  await click('Open mixing sheet');
  await page.getByLabel('Lot in working copy').fill('PB-17');
  await click('Apply correction');
  await click('Rerun drill');
  await click('Hide F-04 lot');
  await expect(page.getByRole('button', {name:'Export shipment CSV'})).toBeDisabled();
  await click('Rerun drill');
  await expect(page.locator('.metric.linked')).toContainText('8 boxes');
  await expect(page.locator('.metric.checking')).toContainText('36 boxes');
  for (const [shop, linked, checking] of [['Thane','0','24'],['Dadar','0','12'],['Vashi','8','0']]) {
    const cells = page.getByRole('row', {name:new RegExp(shop)}).getByRole('cell');
    await expect(cells.nth(0)).toHaveText(linked + ' boxes');
    await expect(cells.nth(1)).toHaveText(checking + ' boxes');
  }
  await click('View Thane trail');
  await expect(page.locator('li.gap')).toContainText('batches.csv · I1 · lot');
  await page.getByRole('button', {name: 'Back to shops'}).click();
  await click('Restore F-04 lot');
  await click('Rerun drill');
  await expect(page.locator('.metric.linked')).toContainText('44 boxes');
  await expect(page.locator('.metric.checking')).toContainText('0 boxes');
  await click('View Vashi trail');
  await expect(page.getByText('Supporting sheet: MIX-17')).toBeVisible();
});

for (const corrected of [false, true]) {
  test(`CSV and print match the ledger and source trails (corrected=${corrected})`, async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Load sample' }).click();
    if (corrected) {
      await page.getByRole('button', { name: 'View Vashi trail' }).click();
      await page.getByRole('button', { name: 'Open mixing sheet' }).click();
      await page.getByLabel('Lot in working copy').fill('PB-17');
      await page.getByRole('button', { name: 'Apply correction' }).click();
      for (const name of ['Export shipment CSV','Print summary']) await expect(page.getByRole('button', { name })).toBeDisabled();
      await page.getByRole('button', { name: 'Rerun drill' }).click();
    }
    const event = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export shipment CSV' }).click();
    const download = await event;
    expect(download.suggestedFilename()).toMatch(/^batchdrill-\d{4}-\d{2}-\d{2}-r[01]\.csv$/);
    const csv = Papa.parse<Record<string,string>>(await readFile((await download.path())!, 'utf8'), { header: true });
    expect(csv.errors).toEqual([]);
    expect(csv.data.map(r => r.dispatch_id).sort()).toEqual(['D1','D2','D3']);
    const paths = { D1: ['I2','I1','R1'], D2: ['I3','I1','R1'], D3: corrected ? ['I4','R1'] : ['I4'] };
    for (const row of csv.data) {
      const cells = page.getByRole('row', { name: new RegExp(row.shop_name) }).getByRole('cell');
      await expect(cells.nth(row.status === 'Linked by records' ? 0 : 1)).toHaveText(row.boxes + ' boxes');
      expect(row.source_rows).toContain('dispatches.csv · ' + row.dispatch_id);
      for (const id of paths[row.dispatch_id as keyof typeof paths]) expect(row.source_rows).toContain((id.startsWith('I') ? 'batches.csv' : 'receipts.csv') + ' · ' + id + ' · ');
    }
    await page.evaluate(() => { window.print = () => window.dispatchEvent(new Event('beforeprint')); });
    await page.getByRole('button', { name: 'Print summary' }).click();
    await page.emulateMedia({ media: 'print' });
    const print = page.locator('.print-summary');
    await expect(print).toBeVisible();
    await expect(print).toContainText(corrected ? 'Linked by records: 44 boxes · Needs checking: 0 boxes' : 'Linked by records: 36 boxes · Needs checking: 8 boxes');
    for (const row of csv.data) {
      const shipment = print.locator('section').filter({ hasText: row.shop_name + ' · ' + row.dispatch_id });
      await expect(shipment).toContainText(row.boxes + ' boxes · ' + row.status);
      await expect(shipment).toContainText(row.source_rows);
    }
    const vashi = csv.data.find(r => r.dispatch_id === 'D3')!;
    if (corrected) { expect(vashi.correction_refs).toContain('MIX-17'); await expect(print).toContainText(vashi.correction_refs); }
    else { expect(vashi.open_cells).toContain('I4 · lot · RUN-04'); await expect(print).toContainText('Open cells: ' + vashi.open_cells); }
  });
}

test('upload three sample files, select a lot, and reject a broken replacement without totals', async ({ page }) => {
  await page.goto('/');
  const openImport = page.getByRole('button', { name: 'Import three CSVs' });
  await openImport.click();
  for (const name of ['receipts.csv','batches.csv','dispatches.csv']) {
    await page.getByLabel(name).setInputFiles('src/sample/' + name);
  }
  await page.getByRole('button', { name: 'Run drill' }).click();
  await expect(page.locator('.metric.linked')).toContainText('36 boxes');
  await expect(page.locator('.metric.checking')).toContainText('8 boxes');
  await page.getByRole('combobox', { name: 'lot', exact: true }).selectOption('PB-18');
  await expect(page.locator('.metric.linked')).toContainText('0 boxes');
  await page.getByRole('combobox', { name: 'supplier', exact: true }).selectOption('B');
  await expect(page.locator('.metric.linked')).toContainText('5 boxes');
  await openImport.click();
  for (const name of ['receipts.csv','batches.csv']) await page.getByLabel(name).setInputFiles('src/sample/' + name);
  await page.getByLabel('dispatches.csv').setInputFiles({ name: 'delivery.csv', mimeType: 'text/csv',
    buffer: Buffer.from('dispatch_id,batch,shop_id,shop_name,sent_on,boxes,slip_id\nD1,C-21,S1,Thane,2026-01-08,-1,SHIP-01') });
  await page.getByRole('button', { name: 'Run drill' }).click();
  await expect(page.getByRole('alert')).toContainText('delivery.csv · line 2 · D1 · boxes');
  await expect(page.locator('.metric')).toHaveCount(0);
});

test('MIX-17 moves Vashi’s eight boxes only after an evidenced correction and rerun', async ({ page }) => {
  await page.goto('/');
  await page.route('**/*', route => route.abort());
  await page.getByRole('button', { name: 'Load sample' }).click();
  await page.getByRole('button', { name: 'View Vashi trail' }).click();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Open mixing sheet' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Mixing sheet MIX-17' })).toBeVisible();
  const lot = page.getByLabel('Lot in working copy');
  await expect(lot).toBeFocused();
  await lot.fill('PB-18');
  await lot.press('Enter');
  await expect(page.getByRole('alert')).toContainText('MIX-17');
  await lot.fill('PB-17');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Apply correction' })).toBeFocused();
  await page.keyboard.press('Enter');
  const rerun = page.getByRole('button', { name: 'Rerun drill' });
  await expect(rerun).toBeFocused();
  await expect(page.locator('.metric.linked')).toContainText('36 boxes');
  await expect(page.locator('.metric.checking')).toContainText('8 boxes');
  await page.keyboard.press('Enter');
  await expect(page.locator('.metric.linked')).toContainText('44 boxes');
  await expect(page.locator('.metric.checking')).toContainText('0 boxes');
  await expect(page.getByRole('rowheader')).toHaveText(['Dadar', 'Thane', 'Vashi']);
  await expect(page.getByRole('row', { name: /Vashi/ }).getByRole('cell').first()).toHaveText('8 boxes');
  await page.getByRole('button', { name: 'View Vashi trail' }).click();
  await expect(page.getByText('Original lot: (blank)', { exact: true })).toBeVisible();
  await expect(page.getByText('Working lot: PB-17', { exact: true })).toBeVisible();
  await expect(page.getByText('Supporting sheet: MIX-17', { exact: true })).toBeVisible();
  await expect(page.getByText('receipts.csv · R1 · lot')).toBeVisible();
  await page.unrouteAll();
  await page.reload();
  await page.getByRole('button', { name: 'Load sample' }).click();
  await expect(page.locator('.metric.checking')).toContainText('8 boxes');
});

test('load the sample and inspect the linked and uncertain shipments by keyboard', async ({ page }) => {
  await page.goto('/');
  await page.route('**/*', route => route.abort());
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Load sample' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Shipment ledger' })).toBeFocused();
  const linked = page.locator('.metric').filter({ has: page.getByRole('heading', { name: 'Linked by records' }) });
  const checking = page.locator('.metric').filter({ has: page.getByRole('heading', { name: 'Needs checking' }) });
  await expect(linked).toContainText('36 boxes');
  await expect(checking).toContainText('8 boxes');
  await expect(page.getByRole('rowheader')).toHaveText(['Dadar', 'Thane', 'Vashi']);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'View Thane trail' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Thane' })).toBeFocused();
  await expect(page.locator('li strong')).toHaveText([
    'dispatches.csv · D1 · batch', 'batches.csv · I2 · parent_batch',
    'batches.csv · I1 · lot', 'receipts.csv · R1 · lot',
  ]);
  await expect(page.getByText('C-21 used batch F-04.')).toBeVisible();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: 'Back to shops' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'View Thane trail' })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Vashi' })).toBeFocused();
  await expect(page.getByText('batches.csv · I4 · lot')).toBeVisible();
  await expect(page.getByText('Lot cell is blank for B-09.', { exact: false })).toContainText('RUN-04');
});

test('the ledger and open lot cell fit a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Load sample' }).click();
  await expect(page.getByRole('button', { name: 'View Vashi trail' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.getByRole('button', { name: 'View Vashi trail' }).click();
  await expect(page.getByText('batches.csv · I4 · lot')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
