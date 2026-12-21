// Cooperative Bill Splitting & UPI Generator for Shared Apartments & Society Repairs

export const TAX_PRESETS = [0, 5, 12, 18];

function roundCurrency(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 100) / 100;
}

function sanitizeAmount(value, fallback = 0) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return roundCurrency(Math.max(0, num));
}

function sanitizeTaxPercent(value, fallback = 5) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return roundCurrency(Math.min(28, Math.max(0, num)));
}

function extractMaterialCost(materialsText) {
  const match = String(materialsText || '').match(/₹\s*(\d+(?:\.\d{1,2})?)/);
  if (!match) return 0;
  return sanitizeAmount(match[1], 0);
}

/**
 * Produces initial editable bill charges for a booking, reusing a previously
 * saved breakdown when available.
 */
export function getDefaultBillBreakdown(booking) {
  if (booking?.billBreakdown && typeof booking.billBreakdown === 'object') {
    return {
      serviceCharges: sanitizeAmount(booking.billBreakdown.serviceCharges, 0),
      toolsCharges: sanitizeAmount(booking.billBreakdown.toolsCharges, 0),
      travellingCharges: sanitizeAmount(booking.billBreakdown.travellingCharges, 0),
      taxPercent: sanitizeTaxPercent(booking.billBreakdown.taxPercent, 5),
    };
  }

  const baseService = sanitizeAmount(booking?.estimatedPrice, 450);
  const inferredTools = extractMaterialCost(booking?.proof?.materialsUsed);
  const defaultTravel = booking?.priority === 'EMERGENCY' ? 60 : 40;

  return {
    serviceCharges: baseService,
    toolsCharges: inferredTools,
    travellingCharges: defaultTravel,
    taxPercent: 5,
  };
}

/**
 * Calculates subtotal, GST/tax amount, and grand total from itemized charges.
 */
export function calculateBillBreakdown(raw = {}) {
  const serviceCharges = sanitizeAmount(raw.serviceCharges, 0);
  const toolsCharges = sanitizeAmount(raw.toolsCharges, 0);
  const travellingCharges = sanitizeAmount(raw.travellingCharges, 0);
  const taxPercent = sanitizeTaxPercent(raw.taxPercent, 0);

  const subtotal = roundCurrency(serviceCharges + toolsCharges + travellingCharges);
  const taxAmount = roundCurrency((subtotal * taxPercent) / 100);
  const totalAmount = roundCurrency(subtotal + taxAmount);

  return {
    serviceCharges,
    toolsCharges,
    travellingCharges,
    taxPercent,
    subtotal,
    taxAmount,
    totalAmount,
  };
}

export function formatCurrencyAmount(value) {
  const rounded = roundCurrency(value);
  return Number.isInteger(rounded)
    ? rounded.toLocaleString('en-IN')
    : rounded.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function calculateEqualSplit(totalAmount, participants) {
  if (!participants || participants.length === 0) return [];
  const safeTotal = roundCurrency(Math.max(0, Number(totalAmount) || 0));
  const count = participants.length;
  const share = roundCurrency(safeTotal / count);

  return participants.map((p, idx) => {
    const status = p.status || (idx === 0 ? 'PAID' : 'PENDING');
    const isLast = idx === count - 1;
    const allocatedShare = isLast ? roundCurrency(safeTotal - share * (count - 1)) : share;

    return {
      id: p.id || `split-${idx}`,
      name: p.name || `Member ${idx + 1}`,
      phone: p.phone || '+91 98000 00000',
      share: allocatedShare,
      status,
      upiRef: status === 'PAID' ? p.upiRef || `UPI${100000 + idx * 137}` : null,
    };
  });
}

export function generateUpiDeepLink({
  upiId = 'coopgig.pimpri@sbi',
  payeeName = 'Rahul Kumar (Coop Electrician)',
  amount = 450,
  note = 'Cooperative Service Share',
}) {
  const cleanNote = encodeURIComponent(note);
  const cleanName = encodeURIComponent(payeeName);
  const safeAmount = roundCurrency(Math.max(0, Number(amount) || 0));
  return `upi://pay?pa=${upiId}&pn=${cleanName}&am=${safeAmount.toFixed(2)}&cu=INR&tn=${cleanNote}`;
}

export const SAMPLE_ROOMMATES = [
  { name: 'Krishna Patel (You)', phone: '+91 98230 11223', status: 'PAID' },
  { name: 'Rohan Deshmukh (Roommate 1)', phone: '+91 98111 22334', status: 'PENDING' },
  { name: 'Aditya Shinde (Roommate 2)', phone: '+91 98555 44332', status: 'PENDING' },
];
