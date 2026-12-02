const getCurrencyScale = currency => {
  try {
    const digits = new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits;
    return 10 ** digits;
  } catch {
    throw new RangeError(`Unsupported currency code: ${currency}`);
  }
};
const roundMinor = (value, scale) => Math.round((Number(value) + Number.EPSILON) * scale);

export function parseNonNegativeNumber(value, field = 'Value') {
  const text = String(value ?? '').trim();
  if (!text) return 0;
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(text)) {
    throw new TypeError(`${field} must be a valid non-negative number.`);
  }
  const number = Number(text);
  if (!Number.isFinite(number) || number < 0 || number > 1_000_000) {
    throw new RangeError(`${field} must be between 0 and 1,000,000.`);
  }
  return number;
}

export function calculateInvoiceTotals(items, options = {}) {
  if (!Array.isArray(items)) throw new TypeError('Invoice items must be an array.');
  if (items.length > 200) throw new RangeError('An invoice can contain no more than 200 items.');

  const scale = getCurrencyScale(options.currency || 'USD');
  const normalizedItems = items.map((item, index) => {
    const quantity = parseNonNegativeNumber(item.quantity, `Item ${index + 1} quantity`);
    const rate = parseNonNegativeNumber(item.rate, `Item ${index + 1} rate`);
    if (quantity <= 0) throw new RangeError(`Item ${index + 1} quantity must be greater than zero.`);
    const amountMinor = roundMinor(quantity * rate, scale);
    if (!Number.isSafeInteger(amountMinor)) throw new RangeError(`Item ${index + 1} amount is too large.`);
    return { ...item, quantity, rate, amount: amountMinor / scale, amountMinor };
  });

  const subtotalMinor = normalizedItems.reduce((sum, item) => sum + item.amountMinor, 0);
  if (!Number.isSafeInteger(subtotalMinor)) throw new RangeError('Invoice subtotal is too large.');
  const discountRate = parseNonNegativeNumber(options.discountRate ?? 0, 'Discount rate');
  const taxRate = parseNonNegativeNumber(options.taxRate ?? 0, 'Tax rate');
  const amountPaid = parseNonNegativeNumber(options.amountPaid ?? 0, 'Amount paid');
  if (discountRate > 100) throw new RangeError('Discount rate cannot exceed 100%.');
  if (taxRate > 100) throw new RangeError('Tax rate cannot exceed 100%.');

  const discountMinor = Math.min(subtotalMinor, Math.round(subtotalMinor * (discountRate / 100)));
  const taxableMinor = subtotalMinor - discountMinor;
  const taxMinor = Math.round(taxableMinor * (taxRate / 100));
  const totalMinor = taxableMinor + taxMinor;
  if (!Number.isSafeInteger(taxMinor) || !Number.isSafeInteger(totalMinor)) {
    throw new RangeError('Invoice total is too large.');
  }
  const paidMinor = roundMinor(amountPaid, scale);

  return {
    items: normalizedItems,
    subtotal: subtotalMinor / scale,
    discountAmount: discountMinor / scale,
    discountedSubtotal: taxableMinor / scale,
    taxAmount: taxMinor / scale,
    total: totalMinor / scale,
    amountPaid: paidMinor / scale,
    balanceDue: Math.max(0, totalMinor - paidMinor) / scale,
    creditBalance: Math.max(0, paidMinor - totalMinor) / scale
  };
}

export function formatInvoiceCurrency(amount, currency = 'USD', locale = 'en-US') {
  const value = Number(amount);
  if (!Number.isFinite(value)) throw new TypeError('Currency amount must be finite.');
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      currencyDisplay: 'symbol'
    }).format(value);
  } catch {
    throw new RangeError(`Unsupported currency code: ${currency}`);
  }
}

export function validateInvoice(data) {
  const errors = [];
  if (!String(data.fromCompany ?? '').trim()) errors.push('Enter your business or name.');
  if (!String(data.toCompany ?? '').trim()) errors.push('Enter the client or customer name.');
  if (!String(data.invoiceNumber ?? '').trim()) errors.push('Enter an invoice number.');
  const isIsoDate = value => {
    const text = String(value ?? '');
    const parts = text.split('-').map(Number);
    if (parts.length !== 3 || parts.some(part => !Number.isInteger(part))) return false;
    const [year, month, day] = parts;
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  };
  if (!isIsoDate(data.invoiceDate)) errors.push('Choose a valid invoice date.');
  if (data.dueDate && !isIsoDate(data.dueDate)) errors.push('Choose a valid due date.');
  if (data.dueDate && isIsoDate(data.invoiceDate) && isIsoDate(data.dueDate) && data.dueDate < data.invoiceDate) {
    errors.push('The due date cannot be earlier than the invoice date.');
  }
  for (const [label, value] of [['Sender email', data.fromEmail], ['Client email', data.toEmail]]) {
    if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim())) {
      errors.push(`${label} must be a valid email address.`);
    }
  }
  if (!Array.isArray(data.items) || data.items.length === 0) errors.push('Add at least one line item.');
  else if (data.items.length > 200) errors.push('An invoice can contain no more than 200 items.');
  else {
    data.items.forEach((item, index) => {
      try {
        if (!String(item.description ?? '').trim()) errors.push(`Enter a description for item ${index + 1}.`);
        const quantity = parseNonNegativeNumber(item.quantity, `Item ${index + 1} quantity`);
        if (quantity <= 0) errors.push(`Item ${index + 1} quantity must be greater than zero.`);
        parseNonNegativeNumber(item.rate, `Item ${index + 1} rate`);
      } catch (error) {
        errors.push(error.message);
      }
    });
  }
  try {
    const tax = parseNonNegativeNumber(data.taxRate ?? 0, 'Tax rate');
    if (tax > 100) errors.push('Tax rate cannot exceed 100%.');
  } catch (error) { errors.push(error.message); }
  try {
    const discount = parseNonNegativeNumber(data.discountRate ?? 0, 'Discount rate');
    if (discount > 100) errors.push('Discount rate cannot exceed 100%.');
  } catch (error) { errors.push(error.message); }
  try { parseNonNegativeNumber(data.amountPaid ?? 0, 'Amount paid'); }
  catch (error) { errors.push(error.message); }
  if (errors.length === 0) {
    try {
      calculateInvoiceTotals(data.items, {
        currency: data.currency || 'USD',
        taxRate: data.taxRate ?? 0,
        discountRate: data.discountRate ?? 0,
        amountPaid: data.amountPaid ?? 0
      });
    } catch (error) {
      errors.push(error.message);
    }
  }
  return { valid: errors.length === 0, errors };
}
