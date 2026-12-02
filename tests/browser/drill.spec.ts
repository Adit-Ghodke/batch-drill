import { expect, test } from '@playwright/test';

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
