import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateInvoiceTotals, formatInvoiceCurrency, parseNonNegativeNumber, validateInvoice } from '../src/tools/invoice-generator/engine.js';

test('calculates line amounts, discount before tax, total and balance in minor units', () => {
  const result = calculateInvoiceTotals([
    { description: 'Design', quantity: 2, rate: 125.25 },
    { description: 'Hosting', quantity: 1, rate: 20 }
  ], { discountRate: 10, taxRate: 8.25, amountPaid: 100 });
  assert.equal(result.subtotal, 270.5);
  assert.equal(result.discountAmount, 27.05);
  assert.equal(result.discountedSubtotal, 243.45);
  assert.equal(result.taxAmount, 20.08);
  assert.equal(result.total, 263.53);
  assert.equal(result.balanceDue, 163.53);
  assert.equal(result.creditBalance, 0);
});

test('rounds each line to cents before summing', () => {
  const result = calculateInvoiceTotals([
    { quantity: 1, rate: 0.105 },
    { quantity: 1, rate: 0.105 }
  ]);
  assert.equal(result.subtotal, 0.22);
});

test('reports an overpayment as a credit balance, not a negative amount due', () => {
  const result = calculateInvoiceTotals([{ quantity: 1, rate: 25 }], { amountPaid: 30 });
  assert.equal(result.balanceDue, 0);
  assert.equal(result.creditBalance, 5);
});

test('supports currency-specific fraction digits', () => {
  assert.match(formatInvoiceCurrency(1250, 'USD'), /1,250/);
  assert.match(formatInvoiceCurrency(1250, 'JPY'), /1,250/);
  assert.match(formatInvoiceCurrency(1.234, 'KWD'), /1\.234/);
});

test('rejects malformed, negative, infinite and excessive amounts', () => {
  for (const value of ['-1', '1e6', 'Infinity', 'NaN', '1,000', '1000000001']) {
    assert.throws(() => parseNonNegativeNumber(value));
  }
});

test('rejects invalid tax and discount rates', () => {
  assert.throws(() => calculateInvoiceTotals([{ quantity: 1, rate: 10 }], { taxRate: 101 }));
  assert.throws(() => calculateInvoiceTotals([{ quantity: 1, rate: 10 }], { discountRate: 101 }));
});

test('validates required parties, line descriptions, dates and email addresses', () => {
  const result = validateInvoice({
    fromCompany: '', toCompany: 'Client', invoiceNumber: 'INV-1',
    invoiceDate: '2026-12-02', dueDate: '2026-12-01',
    fromEmail: 'not-an-email', items: [{ description: '', quantity: 0, rate: -1 }]
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.length >= 5);
});

test('accepts a complete valid invoice', () => {
  const result = validateInvoice({
    fromCompany: 'Studio', toCompany: 'Client', invoiceNumber: 'INV-1',
    invoiceDate: '2026-12-01', dueDate: '2026-12-31',
    fromEmail: 'hello@example.com', toEmail: 'client@example.com',
    taxRate: '8.25', discountRate: '10', amountPaid: '25',
    items: [{ description: 'Consulting', quantity: '2', rate: '75' }]
  });
  assert.deepEqual(result, { valid: true, errors: [] });
});

test('uses currency-specific rounding for zero-decimal currencies', () => {
  const result = calculateInvoiceTotals([{ quantity: 1, rate: 1234.56 }], { currency: 'JPY' });
  assert.equal(result.subtotal, 1235);
  assert.equal(result.total, 1235);
});

test('rejects impossible calendar dates', () => {
  const result = validateInvoice({
    fromCompany: 'Studio', toCompany: 'Client', invoiceNumber: 'INV-1',
    invoiceDate: '2026-02-30', dueDate: '2026-03-31',
    items: [{ description: 'Work', quantity: 1, rate: 10 }]
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.includes('valid invoice date')));
});

test('rejects invoice totals that exceed safe arithmetic precision', () => {
  const result = validateInvoice({
    fromCompany: 'Studio', toCompany: 'Client', invoiceNumber: 'INV-1',
    invoiceDate: '2026-12-01', dueDate: '2026-12-31',
    items: Array.from({ length: 200 }, () => ({ description: 'Work', quantity: 1000000, rate: 1000000 }))
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.includes('too large')));
});
