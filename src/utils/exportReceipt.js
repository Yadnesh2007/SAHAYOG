/**
 * Utilities for generating safe, standalone downloadable receipts and booking summaries
 * in PDF (.pdf), plain text (.txt), print-ready HTML (.html), CSV (.csv), and JSON (.json).
 *
 * Uses dynamic imports for `jspdf` / `jspdf-autotable` so PDF libraries are code-split
 * and pure text/HTML/CSV formatters remain directly testable in Node.
 */

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeCsvCell(value) {
  const raw = String(value ?? '');
  const trimmedFormula = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  const escaped = trimmedFormula.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function sanitizeFilenameSegment(value) {
  return String(value ?? 'booking')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 64);
}

/**
 * Returns true if text contains non-Latin scripts (such as Hindi/Marathi Devanagari)
 * that standard PDF built-in Helvetica fonts cannot render cleanly.
 */
export function hasNonLatinScript(value) {
  const normalized = String(value ?? '').replace(/₹/g, 'Rs.').replace(/[•·–—]/g, '-');
  return [...normalized].some((ch) => ch.charCodeAt(0) > 0xff);
}

function asciiCurrency(amount) {
  return `INR ${Number(amount ?? 0).toLocaleString('en-IN')}`;
}

function getSplitRows(booking) {
  if (Array.isArray(booking?.billSplit)) return booking.billSplit;
  if (Array.isArray(booking?.splitShares)) return booking.splitShares;
  return [];
}

function getBillBreakdown(booking) {
  return booking?.billBreakdown && typeof booking.billBreakdown === 'object'
    ? booking.billBreakdown
    : null;
}

function getTotalPayable(booking) {
  const breakdown = getBillBreakdown(booking);
  if (breakdown && Number.isFinite(Number(breakdown.totalAmount))) {
    return Number(breakdown.totalAmount);
  }
  return Number(booking?.estimatedPrice ?? 0);
}

function getWorker(booking) {
  return booking?.status === 'REASSIGNED' ? booking.backupWorker : booking?.primaryWorker;
}

function getRatingNotes(booking) {
  return booking?.rating?.review || booking?.rating?.comment || '';
}

function getProofStatus(booking) {
  if (!booking?.proof) return 'NONE';
  return booking.proof.verifiedByCustomer || booking.status === 'RATED' ? 'VERIFIED' : 'SUBMITTED';
}

function getDispatchNote(booking) {
  if (booking?.autoAssignedToStandby) {
    return (
      booking.standbyReason ||
      'Auto-assigned to standby technician because primary worker already had an active task.'
    );
  }
  if (booking?.status === 'REASSIGNED') {
    return booking.declineReason || 'Reassigned to standby backup worker via automatic failover.';
  }
  return '';
}

function getBookingSummaryStats(bookings) {
  const list = Array.isArray(bookings) ? bookings : [];
  const activeCount = list.filter((b) =>
    ['REQUESTED', 'MATCHED', 'ACCEPTED', 'REASSIGNED', 'IN_PROGRESS'].includes(b.status)
  ).length;
  const completedCount = list.filter((b) => ['COMPLETED', 'RATED'].includes(b.status)).length;
  const emergencyCount = list.filter((b) => b.priority === 'EMERGENCY').length;
  const proofVerifiedCount = list.filter((b) => getProofStatus(b) === 'VERIFIED').length;
  const standbyCount = list.filter(
    (b) => b.autoAssignedToStandby || b.status === 'REASSIGNED'
  ).length;
  const totalAmount = list.reduce((sum, b) => sum + Number(b.estimatedPrice ?? 0), 0);

  return {
    totalBookings: list.length,
    activeCount,
    completedCount,
    emergencyCount,
    proofVerifiedCount,
    standbyCount,
    totalAmount,
  };
}

/**
 * Builds a clean, formatted UTF-8 plain text receipt for a single booking.
 */
export function buildReceiptText(booking, labels = {}) {
  const worker = getWorker(booking);
  const splitShares = getSplitRows(booking);
  const ratingNotes = getRatingNotes(booking);
  const serviceDisplay = labels.localizedServiceName || booking.serviceName || 'Household Service';
  const neighborhoodDisplay = labels.localizedNeighborhood || booking.neighborhood || '';
  const addressFull = neighborhoodDisplay
    ? `${booking.customerAddress || ''} (${neighborhoodDisplay})`
    : booking.customerAddress || '';

  const title = labels.title || 'Sahayog Service Receipt';
  const refLabel = labels.refLabel || 'Reference ID';
  const dateLabel = labels.dateLabel || 'Scheduled Date & Time';
  const statusLabel = labels.statusLabel || 'Status';
  const priorityLabel = labels.priorityLabel || 'Priority';
  const customerLabel = labels.customerLabel || 'Customer';
  const addressLabel = labels.addressLabel || 'Service Address';
  const technicianLabel = labels.technicianLabel || 'Assigned Technician';
  const issueLabel = labels.issueLabel || 'Reported Issue';
  const chargeLabel = labels.chargeLabel || 'Total Payable (INR)';
  const splitTitle = labels.splitTitle || 'Shared Bill Split Breakdown';
  const ratingTitle = labels.ratingTitle || 'Customer Verification & Rating';
  const footerNote =
    labels.footerNote || 'Zero middleman deductions. Cooperative transparent billing ledger.';

  const line = '============================================================';
  const sub = '------------------------------------------------------------';

  const dispatchNote = getDispatchNote(booking);
  const proofStatus = getProofStatus(booking);
  const proofTitle = labels.proofTitle || 'Digital Work Proof';

  const rows = [
    line,
    `  ${title.toUpperCase()}`,
    `  ${footerNote}`,
    line,
    `${refLabel}: ${booking.id || 'N/A'}`,
    `${statusLabel}: ${booking.status || 'CONFIRMED'}`,
    `${priorityLabel}: ${booking.priority || 'NORMAL'}`,
    `${dateLabel}: ${booking.bookingDate || ''} ${booking.bookingTime || ''}`.trim(),
    sub,
    `${customerLabel}: ${booking.customerName || 'Resident'}`,
    `${addressLabel}: ${addressFull}`,
    `${technicianLabel}: ${worker?.name || 'Pending assignment'}`,
  ];

  if (dispatchNote) {
    rows.push(`Dispatch Note: ${dispatchNote}`);
  }

  rows.push(
    sub,
    `SERVICE: ${serviceDisplay}`,
    `${issueLabel}: ${booking.problemDescription || ''}`
  );

  if (booking.proof) {
    rows.push(sub, `${proofTitle.toUpperCase()} [${proofStatus}]`);
    if (booking.proof.materialsUsed) {
      rows.push(`  Materials: ${booking.proof.materialsUsed}`);
    }
    if (booking.proof.workerNotes) {
      rows.push(`  Work Notes: ${booking.proof.workerNotes}`);
    }
    if (booking.proof.uploadedAt) {
      rows.push(`  Logged At: ${booking.proof.uploadedAt}`);
    }
  }

  const billBreakdown = getBillBreakdown(booking);
  const totalPayable = getTotalPayable(booking);

  if (billBreakdown) {
    const breakdownTitle = labels.breakdownTitle || 'Itemized Charges';
    rows.push(
      sub,
      breakdownTitle.toUpperCase(),
      `  Service Charges     : ₹${billBreakdown.serviceCharges ?? 0}`,
      `  Tools & Materials   : ₹${billBreakdown.toolsCharges ?? 0}`,
      `  Travelling Charges  : ₹${billBreakdown.travellingCharges ?? 0}`,
      `  Subtotal            : ₹${billBreakdown.subtotal ?? 0}`,
      `  Tax / GST (${billBreakdown.taxPercent ?? 0}%)     : ₹${billBreakdown.taxAmount ?? 0}`
    );
  }

  if (splitShares.length > 0) {
    rows.push(sub, splitTitle.toUpperCase());
    splitShares.forEach((share) => {
      const member = share.name || share.flat || share.label || 'Member';
      const amt = share.share ?? share.amount ?? 0;
      const status = share.status ? ` [${share.status}]` : '';
      rows.push(`  - ${member}${status}: ₹${amt}`);
    });
  }

  if (booking.rating) {
    rows.push(sub, ratingTitle.toUpperCase());
    rows.push(`  Rating: ${booking.rating.stars} / 5 (${booking.rating.tag || ''})`);
    if (ratingNotes) rows.push(`  Notes: ${ratingNotes}`);
  }

  rows.push(
    line,
    `${chargeLabel}: ₹${totalPayable}`,
    line,
    `Generated: ${labels.generatedAt || new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`,
    ''
  );

  return rows.join('\n');
}

/**
 * Builds a clean, formatted UTF-8 plain text summary report across multiple bookings.
 */
export function buildBookingsSummaryText(bookings, options = {}) {
  const list = Array.isArray(bookings) ? bookings : [];
  const stats = getBookingSummaryStats(list);
  const title = options.title || 'Sahayog Bookings Summary Report';
  const footerNote =
    options.footerNote || 'Zero middleman deductions. Cooperative transparent billing ledger.';

  const line = '============================================================';
  const sub = '------------------------------------------------------------';

  const out = [
    line,
    `  ${title.toUpperCase()}`,
    `  ${footerNote}`,
    line,
    `Total Bookings : ${stats.totalBookings}`,
    `Active         : ${stats.activeCount}`,
    `Completed      : ${stats.completedCount}`,
    `Emergency      : ${stats.emergencyCount}`,
    `Proof Verified : ${stats.proofVerifiedCount}`,
    `Standby Routed : ${stats.standbyCount}`,
    `Total Value    : ₹${stats.totalAmount.toLocaleString('en-IN')}`,
    line,
  ];

  if (list.length === 0) {
    out.push('No bookings match the current view.', line);
  } else {
    list.forEach((b, idx) => {
      const worker = getWorker(b);
      const serviceName = options.formatService ? options.formatService(b.serviceName) : b.serviceName;
      const neighborhood = options.formatNeighborhood
        ? options.formatNeighborhood(b.neighborhood)
        : b.neighborhood;
      const proofStatus = getProofStatus(b);
      const isStandby = b.autoAssignedToStandby || b.status === 'REASSIGNED';

      out.push(
        `#${idx + 1}  ${b.id}  |  ${b.status}  |  ${b.priority || 'NORMAL'}`,
        `    Service    : ${serviceName || ''}`,
        `    Date/Time  : ${b.bookingDate || ''} ${b.bookingTime || ''}`.trim(),
        `    Technician : ${worker?.name || 'Pending'}${isStandby ? ' (Standby)' : ''}`,
        `    Area       : ${neighborhood || ''}`,
        `    Proof      : ${proofStatus}${b.proof?.materialsUsed ? ` | ${b.proof.materialsUsed}` : ''}`,
        `    Amount     : ₹${b.estimatedPrice ?? 0}`,
        `    Issue      : ${b.problemDescription || ''}`,
        sub
      );
    });
  }

  out.push(
    `Generated: ${options.generatedAt || new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`,
    ''
  );

  return out.join('\n');
}

export function buildReceiptHtml(booking, labels = {}) {
  const worker = getWorker(booking);
  const title = labels.title || 'Sahayog Service Receipt';
  const refLabel = labels.refLabel || 'Reference ID';
  const dateLabel = labels.dateLabel || 'Scheduled Date & Time';
  const statusLabel = labels.statusLabel || 'Status';
  const priorityLabel = labels.priorityLabel || 'Priority';
  const customerLabel = labels.customerLabel || 'Customer';
  const addressLabel = labels.addressLabel || 'Service Address';
  const technicianLabel = labels.technicianLabel || 'Assigned Technician';
  const issueLabel = labels.issueLabel || 'Reported Issue';
  const chargeLabel = labels.chargeLabel || 'Total Payable (INR)';
  const splitTitle = labels.splitTitle || 'Shared Bill Split Breakdown';
  const ratingTitle = labels.ratingTitle || 'Customer Verification & Rating';
  const footerNote =
    labels.footerNote ||
    'Zero middleman deductions. Cooperative transparent billing ledger.';
  const printHint =
    labels.printHint || 'Open this file in any browser and use Ctrl/Cmd+P to save as PDF.';

  const billBreakdown = getBillBreakdown(booking);
  const totalPayable = getTotalPayable(booking);
  const breakdownSection = billBreakdown
    ? `
      <section class="card">
        <h2>${escapeHtml(labels.breakdownTitle || 'Itemized Charges')}</h2>
        <table>
          <tbody>
            <tr><td>Service Charges</td><td class="num">₹${escapeHtml(billBreakdown.serviceCharges ?? 0)}</td></tr>
            <tr><td>Tools &amp; Materials</td><td class="num">₹${escapeHtml(billBreakdown.toolsCharges ?? 0)}</td></tr>
            <tr><td>Travelling Charges</td><td class="num">₹${escapeHtml(billBreakdown.travellingCharges ?? 0)}</td></tr>
            <tr><td><strong>Subtotal</strong></td><td class="num">₹${escapeHtml(billBreakdown.subtotal ?? 0)}</td></tr>
            <tr><td>Tax / GST (${escapeHtml(billBreakdown.taxPercent ?? 0)}%)</td><td class="num">₹${escapeHtml(billBreakdown.taxAmount ?? 0)}</td></tr>
          </tbody>
        </table>
      </section>`
    : '';

  const splitShares = getSplitRows(booking);
  const splitSection =
    splitShares.length > 0
      ? `
      <section class="card">
        <h2>${escapeHtml(splitTitle)}</h2>
        <table>
          <tbody>
            ${splitShares
              .map(
                (share) => `
              <tr>
                <td>${escapeHtml(share.name || share.flat || share.label || 'Member')}</td>
                <td class="num">₹${escapeHtml(share.share ?? share.amount ?? 0)}</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </section>`
      : '';

  const proofTitle = labels.proofTitle || 'Digital Work Proof';
  const proofStatus = getProofStatus(booking);
  const dispatchNote = getDispatchNote(booking);
  const proofSection = booking.proof
    ? `
      <section class="card">
        <h2>${escapeHtml(proofTitle)} · ${escapeHtml(proofStatus)}</h2>
        ${booking.proof.materialsUsed ? `<p><strong>Materials:</strong> ${escapeHtml(booking.proof.materialsUsed)}</p>` : ''}
        ${booking.proof.workerNotes ? `<p class="muted"><strong>Work Notes:</strong> ${escapeHtml(booking.proof.workerNotes)}</p>` : ''}
      </section>`
    : '';

  const dispatchBanner = dispatchNote
    ? `<section class="card" style="background:#fffbeb;border-color:#fcd34d;"><p style="margin:0;color:#78350f;"><strong>Dispatch Note:</strong> ${escapeHtml(dispatchNote)}</p></section>`
    : '';

  const ratingNotes = getRatingNotes(booking);
  const ratingSection = booking.rating
    ? `
      <section class="card">
        <h2>${escapeHtml(ratingTitle)}</h2>
        <p><strong>${escapeHtml(booking.rating.stars)} / 5</strong> · ${escapeHtml(booking.rating.tag || '')}</p>
        ${ratingNotes ? `<p class="muted">${escapeHtml(ratingNotes)}</p>` : ''}
      </section>`
    : '';

  const serviceDisplay = labels.localizedServiceName || booking.serviceName || 'Household Service';
  const neighborhoodDisplay = labels.localizedNeighborhood || booking.neighborhood || '';
  const addressFull = neighborhoodDisplay
    ? `${booking.customerAddress || ''} (${neighborhoodDisplay})`
    : booking.customerAddress || '';

  return `<!doctype html>
<html lang="${escapeHtml(labels.lang || 'en')}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} - ${escapeHtml(booking.id)}</title>
  <style>
    body { font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; color: #0f172a; background: #f8fafc; margin: 0; padding: 32px 16px; }
    .sheet { max-width: 680px; margin: 0 auto; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 32px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; border-bottom: 2px solid #0f172a; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 20px; font-weight: 800; letter-spacing: -0.02em; }
    .subtitle { font-size: 12px; color: #475569; margin-top: 4px; }
    .ref { text-align: right; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13px; }
    .badge { display: inline-block; padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: 700; background: #e2e8f0; color: #0f172a; margin-top: 6px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
    .field-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: #64748b; font-weight: 700; }
    .field-value { font-size: 14px; font-weight: 600; margin-top: 4px; }
    .card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-top: 16px; background: #f8fafc; }
    .card h2 { font-size: 13px; margin: 0 0 10px 0; text-transform: uppercase; letter-spacing: 0.04em; color: #334155; }
    .muted { font-size: 13px; color: #475569; margin: 4px 0 0 0; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    td { padding: 6px 0; border-bottom: 1px solid #e2e8f0; }
    tr:last-child td { border-bottom: none; }
    .num { text-align: right; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-weight: 700; }
    .total-row { display: flex; justify-content: space-between; align-items: center; margin-top: 24px; padding-top: 16px; border-top: 2px solid #0f172a; }
    .total-label { font-size: 14px; font-weight: 700; }
    .total-amount { font-size: 24px; font-weight: 800; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    footer { margin-top: 28px; padding-top: 12px; border-top: 1px dashed #cbd5e1; font-size: 11px; color: #64748b; text-align: center; }
    .print-btn { margin-top: 16px; padding: 8px 16px; border: 1px solid #0f172a; background: #0f172a; color: #fff; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; }
    @media print { body { background: #fff; padding: 0; } .sheet { border: none; padding: 0; } .print-btn, .print-hint { display: none; } }
  </style>
</head>
<body>
  <main class="sheet">
    <header class="header">
      <div>
        <div class="brand">${escapeHtml(title)}</div>
        <div class="subtitle">${escapeHtml(footerNote)}</div>
      </div>
      <div class="ref">
        <div>${escapeHtml(refLabel)}: <strong>${escapeHtml(booking.id)}</strong></div>
        <span class="badge">${escapeHtml(booking.status)}</span>
      </div>
    </header>

    <div class="grid">
      <div>
        <div class="field-label">${escapeHtml(customerLabel)}</div>
        <div class="field-value">${escapeHtml(booking.customerName || 'Resident')}</div>
      </div>
      <div>
        <div class="field-label">${escapeHtml(dateLabel)}</div>
        <div class="field-value">${escapeHtml(booking.bookingDate || '')} ${escapeHtml(booking.bookingTime || '')}</div>
      </div>
      <div>
        <div class="field-label">${escapeHtml(technicianLabel)}</div>
        <div class="field-value">${escapeHtml(worker?.name || 'Pending assignment')}</div>
      </div>
      <div>
        <div class="field-label">${escapeHtml(priorityLabel)} / ${escapeHtml(statusLabel)}</div>
        <div class="field-value">${escapeHtml(booking.priority || 'NORMAL')} · ${escapeHtml(booking.status || '')}</div>
      </div>
    </div>

    <section class="card">
      <h2>${escapeHtml(serviceDisplay)}</h2>
      <p><strong>${escapeHtml(issueLabel)}:</strong> ${escapeHtml(booking.problemDescription || '')}</p>
      <p class="muted"><strong>${escapeHtml(addressLabel)}:</strong> ${escapeHtml(addressFull)}</p>
    </section>

    ${dispatchBanner}
    ${proofSection}
    ${breakdownSection}
    ${splitSection}
    ${ratingSection}

    <div class="total-row">
      <span class="total-label">${escapeHtml(chargeLabel)}</span>
      <span class="total-amount">₹${escapeHtml(totalPayable)}</span>
    </div>

    <footer>
      <p>${escapeHtml(footerNote)}</p>
      <p class="print-hint">${escapeHtml(printHint)}</p>
      <button type="button" class="print-btn" onclick="window.print()">Print / Save as PDF</button>
    </footer>
  </main>
</body>
</html>`;
}

export function buildBookingsCsv(bookings, options = {}) {
  const headers = [
    'Reference ID',
    'Service',
    'Status',
    'Priority',
    'Date',
    'Time',
    'Customer',
    'Neighborhood',
    'Address',
    'Assigned Technician',
    'Standby Reassigned',
    'Proof Status',
    'Materials Used',
    'Estimated Price (INR)',
    'Rating',
    'Problem Description',
  ];

  const rows = (Array.isArray(bookings) ? bookings : []).map((b) => {
    const worker = getWorker(b);
    const serviceName = options.formatService ? options.formatService(b.serviceName) : b.serviceName;
    const neighborhood = options.formatNeighborhood
      ? options.formatNeighborhood(b.neighborhood)
      : b.neighborhood;
    const isStandby = b.autoAssignedToStandby || b.status === 'REASSIGNED';

    return [
      b.id,
      serviceName,
      b.status,
      b.priority,
      b.bookingDate,
      b.bookingTime,
      b.customerName || '',
      neighborhood,
      b.customerAddress || '',
      worker?.name || '',
      isStandby ? 'YES' : 'NO',
      getProofStatus(b),
      b.proof?.materialsUsed || '',
      b.estimatedPrice ?? 0,
      b.rating?.stars ?? '',
      b.problemDescription || '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  // Prefix UTF-8 BOM so Hindi/Marathi Devanagari text renders cleanly in Excel
  return `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\r\n')}`;
}

export function triggerFileDownload(content, filename, mimeType) {
  if (typeof document === 'undefined' || typeof Blob === 'undefined') return false;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export function downloadBookingReceipt(booking, labels = {}) {
  const html = buildReceiptHtml(booking, labels);
  const filename = `sahayog-receipt-${sanitizeFilenameSegment(booking.id)}.html`;
  return triggerFileDownload(html, filename, 'text/html;charset=utf-8');
}

export function downloadBookingReceiptTxt(booking, labels = {}) {
  const text = buildReceiptText(booking, labels);
  const filename = `sahayog-receipt-${sanitizeFilenameSegment(booking.id)}.txt`;
  return triggerFileDownload(`\uFEFF${text}`, filename, 'text/plain;charset=utf-8');
}

export function downloadBookingsSummaryTxt(bookings, options = {}) {
  const text = buildBookingsSummaryText(bookings, options);
  const filename = `sahayog-summary-${new Date().toISOString().slice(0, 10)}.txt`;
  return triggerFileDownload(`\uFEFF${text}`, filename, 'text/plain;charset=utf-8');
}

export function downloadBookingsSummaryCsv(bookings, options = {}) {
  const csv = buildBookingsCsv(bookings, options);
  const filename = `sahayog-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
  return triggerFileDownload(csv, filename, 'text/csv;charset=utf-8');
}

export function downloadBookingsSummaryJson(bookings) {
  const payload = {
    exportedAt: new Date().toISOString(),
    totalBookings: Array.isArray(bookings) ? bookings.length : 0,
    bookings: Array.isArray(bookings) ? bookings : [],
  };
  const filename = `sahayog-bookings-${new Date().toISOString().slice(0, 10)}.json`;
  return triggerFileDownload(JSON.stringify(payload, null, 2), filename, 'application/json;charset=utf-8');
}

/**
 * Renders formatted Unicode text lines (supports Hindi/Marathi Devanagari & ₹)
 * onto high-DPI canvas pages and saves into a real downloadable PDF.
 */
async function renderUnicodeTextToPdf(lines, filename, headerTitle, headerSubtitle) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const scale = 2;
  const cw = pageWidth * scale;
  const ch = pageHeight * scale;
  const marginX = 40 * scale;
  const lineHeight = 20 * scale;
  const topY = 128 * scale;
  const bottomLimit = ch - 56 * scale;

  let canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  let ctx = canvas.getContext('2d');

  const initPage = (isFirst) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cw, ch);

    if (isFirst) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, cw, 92 * scale);
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${20 * scale}px Inter, "Noto Sans Devanagari", system-ui, sans-serif`;
      ctx.fillText(headerTitle, marginX, 42 * scale);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = `400 ${11 * scale}px Inter, "Noto Sans Devanagari", system-ui, sans-serif`;
      ctx.fillText(headerSubtitle, marginX, 66 * scale);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, cw, 8 * scale);
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = `400 ${11.5 * scale}px Inter, "Noto Sans Devanagari", system-ui, sans-serif`;
  };

  const wrapLine = (text, maxWidth) => {
    if (!text) return [''];
    const words = text.split(' ');
    const out = [];
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width > maxWidth && current) {
        out.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) out.push(current);
    return out;
  };

  let y = topY;
  let pageCount = 1;
  initPage(true);

  const maxTextWidth = cw - marginX * 2;
  for (const rawLine of lines) {
    const isDivider = /^[=-]{6,}$/.test(rawLine.trim());
    if (isDivider) {
      if (y + lineHeight > bottomLimit) {
        doc.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pageWidth, pageHeight);
        doc.addPage();
        pageCount += 1;
        initPage(false);
        y = 48 * scale;
      }
      ctx.strokeStyle = rawLine.trim().startsWith('=') ? '#0f172a' : '#cbd5e1';
      ctx.lineWidth = (rawLine.trim().startsWith('=') ? 2 : 1) * scale;
      ctx.beginPath();
      ctx.moveTo(marginX, y - 6 * scale);
      ctx.lineTo(cw - marginX, y - 6 * scale);
      ctx.stroke();
      y += 12 * scale;
      continue;
    }

    const wrapped = wrapLine(rawLine, maxTextWidth);
    for (const wLine of wrapped) {
      if (y + lineHeight > bottomLimit) {
        doc.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pageWidth, pageHeight);
        doc.addPage();
        pageCount += 1;
        initPage(false);
        y = 48 * scale;
      }
      ctx.fillStyle = '#1e293b';
      ctx.fillText(wLine, marginX, y);
      y += lineHeight;
    }
  }

  // Page footer stamp
  ctx.fillStyle = '#64748b';
  ctx.font = `400 ${9.5 * scale}px Inter, system-ui, sans-serif`;
  ctx.fillText(`Sahayog Cooperative Ledger  ·  Page ${pageCount}`, marginX, ch - 26 * scale);

  doc.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pageWidth, pageHeight);
  doc.save(filename);
  return true;
}

/**
 * Downloads a real formatted PDF receipt for a single confirmed booking.
 * Uses crisp vector tables for English/ASCII and high-DPI Unicode Canvas rendering
 * automatically when Hindi/Marathi Devanagari characters are present.
 */
export async function downloadBookingReceiptPdf(booking, labels = {}) {
  if (!booking || typeof document === 'undefined') return false;
  const filename = `sahayog-receipt-${sanitizeFilenameSegment(booking.id)}.pdf`;
  const title = labels.title || 'Sahayog Service Receipt';
  const footerNote =
    labels.footerNote || 'Zero middleman deductions. Cooperative transparent billing ledger.';

  const worker = getWorker(booking);
  const serviceDisplay = labels.localizedServiceName || booking.serviceName || 'Household Service';
  const neighborhoodDisplay = labels.localizedNeighborhood || booking.neighborhood || '';
  const combinedProbe = [
    title,
    footerNote,
    serviceDisplay,
    neighborhoodDisplay,
    booking.customerName,
    booking.customerAddress,
    booking.problemDescription,
    booking.standbyReason,
    booking.proof?.materialsUsed,
    booking.proof?.workerNotes,
    worker?.name,
    booking.rating?.tag,
    getRatingNotes(booking),
  ].join(' ');

  if (labels.lang && labels.lang !== 'en' && hasNonLatinScript(combinedProbe)) {
    const rawLines = buildReceiptText(booking, labels)
      .split('\n')
      .slice(4); // Skip top ASCII header banner (drawn cleanly on canvas header)
    return renderUnicodeTextToPdf(rawLines, filename, title, footerNote);
  }

  const [{ jsPDF }, autoTableModule] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);
  const autoTable = autoTableModule.default || autoTableModule;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Band
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 88, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.text('SAHAYOG SERVICE RECEIPT', 40, 42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(203, 213, 225);
  doc.text('Cooperative Household & Community Services  |  Zero Middleman Deductions', 40, 62);

  // Reference & Status badge on right
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Ref: ${booking.id || 'N/A'}`, pageWidth - 40, 40, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(167, 243, 208);
  doc.text(`${booking.status || 'CONFIRMED'}  |  ${booking.priority || 'NORMAL'}`, pageWidth - 40, 60, {
    align: 'right',
  });

  // Booking Info Table
  const addressFull = neighborhoodDisplay
    ? `${booking.customerAddress || ''} (${neighborhoodDisplay})`
    : booking.customerAddress || '';

  const pdfBodyRows = [
    ['Customer', booking.customerName || 'Resident'],
    ['Scheduled Date & Time', `${booking.bookingDate || ''} ${booking.bookingTime || ''}`.trim()],
    ['Service Category', serviceDisplay],
    ['Service Address', addressFull],
    ['Assigned Technician', worker?.name || 'Pending assignment'],
    ['Reported Issue', booking.problemDescription || ''],
  ];
  const pdfDispatchNote = getDispatchNote(booking);
  if (pdfDispatchNote) {
    pdfBodyRows.push(['Dispatch Note', pdfDispatchNote]);
  }
  if (booking.proof) {
    pdfBodyRows.push(['Work Proof Status', getProofStatus(booking)]);
    if (booking.proof.materialsUsed) {
      pdfBodyRows.push(['Materials Used', booking.proof.materialsUsed]);
    }
    if (booking.proof.workerNotes) {
      pdfBodyRows.push(['Technician Notes', booking.proof.workerNotes]);
    }
  }

  autoTable(doc, {
    startY: 112,
    margin: { left: 40, right: 40 },
    theme: 'grid',
    head: [['Booking Field', 'Details']],
    body: pdfBodyRows,
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 10 },
    bodyStyles: { fontSize: 10, textColor: [15, 23, 42], cellPadding: 8 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 165, fillColor: [248, 250, 252] } },
  });

  let nextY = (doc.lastAutoTable?.finalY || 280) + 20;

  // Optional Itemized Charge Breakdown
  const billBreakdown = getBillBreakdown(booking);
  if (billBreakdown) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('Itemized Charges', 40, nextY);

    autoTable(doc, {
      startY: nextY + 8,
      margin: { left: 40, right: 40 },
      theme: 'striped',
      head: [['Charge Item', 'Amount (INR)']],
      body: [
        ['Service Charges', asciiCurrency(billBreakdown.serviceCharges ?? 0)],
        ['Tools & Materials', asciiCurrency(billBreakdown.toolsCharges ?? 0)],
        ['Travelling Charges', asciiCurrency(billBreakdown.travellingCharges ?? 0)],
        ['Subtotal', asciiCurrency(billBreakdown.subtotal ?? 0)],
        [`Tax / GST (${billBreakdown.taxPercent ?? 0}%)`, asciiCurrency(billBreakdown.taxAmount ?? 0)],
      ],
      headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255], fontSize: 9.5 },
      bodyStyles: { fontSize: 9.5, textColor: [15, 23, 42] },
      columnStyles: { 1: { halign: 'right', fontStyle: 'bold' } },
    });
    nextY = (doc.lastAutoTable?.finalY || nextY) + 20;
  }

  // Optional Bill Split Breakdown
  const splitShares = getSplitRows(booking);
  if (splitShares.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('Shared Bill Split Breakdown', 40, nextY);

    autoTable(doc, {
      startY: nextY + 8,
      margin: { left: 40, right: 40 },
      theme: 'striped',
      head: [['Member', 'Status', 'Share (INR)']],
      body: splitShares.map((s) => [
        s.name || s.flat || s.label || 'Member',
        s.status || 'PENDING',
        asciiCurrency(s.share ?? s.amount ?? 0),
      ]),
      headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255], fontSize: 9.5 },
      bodyStyles: { fontSize: 9.5, textColor: [15, 23, 42] },
      columnStyles: { 2: { halign: 'right', fontStyle: 'bold' } },
    });
    nextY = (doc.lastAutoTable?.finalY || nextY) + 20;
  }

  // Optional Rating Block
  if (booking.rating) {
    const ratingNotes = getRatingNotes(booking);
    doc.setDrawColor(203, 213, 225);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(40, nextY, pageWidth - 80, ratingNotes ? 58 : 40, 6, 6, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(
      `Customer Verification: ${booking.rating.stars} / 5 Stars  (${booking.rating.tag || 'Verified'})`,
      52,
      nextY + 22
    );
    if (ratingNotes) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text(ratingNotes.slice(0, 95), 52, nextY + 40);
    }
    nextY += ratingNotes ? 76 : 58;
  }

  // Total Payable Highlight Bar
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(1.5);
  doc.roundedRect(40, nextY, pageWidth - 80, 52, 6, 6, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(51, 65, 85);
  doc.text('Total Payable (Cooperative Rate)', 56, nextY + 31);
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text(asciiCurrency(getTotalPayable(booking)), pageWidth - 56, nextY + 32, { align: 'right' });

  // Footer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Generated on ${new Date().toLocaleString('en-IN')}  |  Sahayog Cooperative Household Services (Pimpri-Chinchwad, Pune)`,
    pageWidth / 2,
    doc.internal.pageSize.getHeight() - 32,
    { align: 'center' }
  );

  doc.save(filename);
  return true;
}

/**
 * Downloads a real formatted multi-booking summary PDF report.
 */
export async function downloadBookingsSummaryPdf(bookings, options = {}) {
  const list = Array.isArray(bookings) ? bookings : [];
  if (typeof document === 'undefined') return false;

  const filename = `sahayog-bookings-summary-${new Date().toISOString().slice(0, 10)}.pdf`;
  const title = options.title || 'Sahayog Bookings Summary Report';
  const footerNote =
    options.footerNote || 'Zero middleman deductions. Cooperative transparent billing ledger.';

  const probe = list
    .map((b) => [
      options.formatService ? options.formatService(b.serviceName) : b.serviceName,
      options.formatNeighborhood ? options.formatNeighborhood(b.neighborhood) : b.neighborhood,
      b.problemDescription,
    ].join(' '))
    .join(' ');

  if (options.lang && options.lang !== 'en' && hasNonLatinScript(`${title} ${probe}`)) {
    const rawLines = buildBookingsSummaryText(list, options)
      .split('\n')
      .slice(4);
    return renderUnicodeTextToPdf(rawLines, filename, title, footerNote);
  }

  const [{ jsPDF }, autoTableModule] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);
  const autoTable = autoTableModule.default || autoTableModule;

  const stats = getBookingSummaryStats(list);
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Branded Header
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 74, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('SAHAYOG BOOKINGS SUMMARY REPORT', 40, 36);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `Generated: ${new Date().toLocaleString('en-IN')}  |  Cooperative Household & Community Services`,
    40,
    54
  );

  // KPI Strip
  const kpis = [
    { label: 'Total Bookings', value: String(stats.totalBookings) },
    { label: 'Active Dispatches', value: String(stats.activeCount) },
    { label: 'Completed Jobs', value: String(stats.completedCount) },
    { label: 'Emergency', value: String(stats.emergencyCount) },
    { label: 'Total Value', value: asciiCurrency(stats.totalAmount) },
  ];
  const cardGap = 12;
  const cardW = (pageWidth - 80 - cardGap * (kpis.length - 1)) / kpis.length;
  kpis.forEach((k, idx) => {
    const x = 40 + idx * (cardW + cardGap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(x, 90, cardW, 48, 5, 5, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(k.label, x + 10, 108);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(k.value, x + 10, 127);
  });

  // Bookings Table
  autoTable(doc, {
    startY: 154,
    margin: { left: 40, right: 40 },
    theme: 'grid',
    head: [['Ref ID', 'Service', 'Status', 'Priority', 'Date / Time', 'Technician', 'Proof', 'Standby', 'Amount']],
    body: list.map((b) => {
      const worker = getWorker(b);
      const serviceName = options.formatService ? options.formatService(b.serviceName) : b.serviceName;
      const isStandby = b.autoAssignedToStandby || b.status === 'REASSIGNED';
      return [
        b.id,
        serviceName || '',
        b.status || '',
        b.priority || 'NORMAL',
        `${b.bookingDate || ''} ${b.bookingTime || ''}`.trim(),
        worker?.name || 'Pending',
        getProofStatus(b),
        isStandby ? 'YES' : 'NO',
        asciiCurrency(b.estimatedPrice ?? 0),
      ];
    }),
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 8.5 },
    bodyStyles: { fontSize: 8, textColor: [15, 23, 42], cellPadding: 5.5 },
    columnStyles: {
      8: { halign: 'right', fontStyle: 'bold' },
    },
    didDrawPage: (data) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Sahayog Cooperative Ledger  ·  Page ${data.pageNumber}`,
        pageWidth / 2,
        doc.internal.pageSize.getHeight() - 22,
        { align: 'center' }
      );
    },
  });

  doc.save(filename);
  return true;
}
