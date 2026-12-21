import test from 'node:test';
import assert from 'node:assert/strict';

import {
  NEIGHBORHOODS,
  calculateHaversineDistance,
  getDistanceScore,
  estimateArrivalTimeMinutes,
  findNearestNeighborhood,
  formatCoords,
  interpolateCoordinates,
} from '../src/utils/distance.js';
import { rankWorkersForBooking, getBusyWorkerIds } from '../src/utils/matchingAlgorithm.js';
import {
  calculateEqualSplit,
  generateUpiDeepLink,
  getDefaultBillBreakdown,
  calculateBillBreakdown,
} from '../src/utils/billSplitter.js';
import {
  SAHAYOG_WHATSAPP_NUMBER,
  sanitizePhoneDigits,
  buildWhatsAppUrl,
  buildGeneralWhatsAppMessage,
  buildServiceWhatsAppMessage,
  buildContactWhatsAppMessage,
  buildBookingSupportWhatsAppMessage,
} from '../src/utils/whatsapp.js';
import { parseVoiceBookingIntent } from '../src/utils/voiceBooking.js';
import {
  escapeHtml,
  escapeCsvCell,
  sanitizeFilenameSegment,
  hasNonLatinScript,
  buildReceiptText,
  buildBookingsSummaryText,
  buildReceiptHtml,
  buildBookingsCsv,
} from '../src/utils/exportReceipt.js';
import { TRANSLATIONS } from '../src/data/translations.js';
import { SERVICES_CATALOG } from '../src/data/servicesData.js';
import {
  DEFAULT_SITE_URL,
  normalizeSiteUrl,
  resolveSiteUrlFromRequest,
  escapeXml,
  slugifySeoSegment,
  buildSitemapEntries,
  generateSitemapXml,
  generateRobotsTxt,
} from '../src/utils/seoFiles.js';
import {
  getRatingTierForScore,
  getDefaultServiceForWorker,
  clampSimulatorInputs,
  calculateCooperativePayout,
  buildPayoutSummaryText,
} from '../src/utils/payoutSimulator.js';

function flattenKeys(obj, prefix = '') {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...flattenKeys(v, p));
    } else {
      keys.push(p);
    }
  }
  return keys;
}

// 1. Distance & ETA calculations
test('calculateHaversineDistance returns 0 for identical coordinates and accurate Pimpri-Wakad distance', () => {
  const p = NEIGHBORHOODS.Pimpri;
  const w = NEIGHBORHOODS.Wakad;
  assert.equal(calculateHaversineDistance(p.lat, p.lng, p.lat, p.lng), 0);
  const d = calculateHaversineDistance(p.lat, p.lng, w.lat, w.lng);
  assert.ok(d > 4 && d < 6, `Expected ~4.7 km, got ${d}`);
});

test('getDistanceScore maps km bands accurately', () => {
  assert.equal(getDistanceScore(1.5), 100);
  assert.equal(getDistanceScore(3.5), 80);
  assert.equal(getDistanceScore(8.0), 60);
  assert.equal(getDistanceScore(15.0), 30);
});

test('estimateArrivalTimeMinutes enforces minimum 8 minutes', () => {
  assert.equal(estimateArrivalTimeMinutes(0), 8);
  assert.ok(estimateArrivalTimeMinutes(6) >= 20);
});

test('findNearestNeighborhood, formatCoords, and interpolateCoordinates support live tracking', () => {
  const nearWakad = findNearestNeighborhood(18.602, 73.767);
  assert.equal(nearWakad.key, 'Wakad');
  assert.ok(nearWakad.distanceKm < 0.5);

  assert.equal(formatCoords(18.62791, 73.80102), '18.6279, 73.8010');
  assert.equal(formatCoords(null, 73.8), '');

  const mid = interpolateCoordinates(18.6, 73.7, 18.7, 73.8, 0.5);
  assert.equal(mid.lat, 18.65);
  assert.equal(mid.lng, 73.75);
});

// 2. Cooperative matching algorithm
test('rankWorkersForBooking prioritizes skill match in normal mode and proximity/readiness in emergency mode', () => {
  const sampleWorkers = [
    {
      id: 'w-far-skilled',
      name: 'Skilled Far',
      skills: ['Electrical'],
      latitude: NEIGHBORHOODS.Kothrud.lat,
      longitude: NEIGHBORHOODS.Kothrud.lng,
      is_available: true,
      emergency_eligible: false,
      rating: 4.9,
      current_workload: 1,
    },
    {
      id: 'w-near-emergency',
      name: 'Near Emergency',
      skills: ['Plumbing'],
      latitude: NEIGHBORHOODS.Pimpri.lat,
      longitude: NEIGHBORHOODS.Pimpri.lng,
      is_available: true,
      emergency_eligible: true,
      rating: 4.8,
      current_workload: 0,
    },
  ];

  const normal = rankWorkersForBooking(sampleWorkers, {
    serviceCategory: 'Electrical',
    customerLat: NEIGHBORHOODS.Pimpri.lat,
    customerLon: NEIGHBORHOODS.Pimpri.lng,
    isEmergency: false,
  });
  assert.ok(normal.primaryWorker);
  assert.ok(normal.backupWorker);
  assert.equal(normal.rankedList.length, 2);
  assert.ok(normal.primaryWorker.compositeScore >= normal.backupWorker.compositeScore);

  const emergency = rankWorkersForBooking(sampleWorkers, {
    serviceCategory: 'Electrical',
    customerLat: NEIGHBORHOODS.Pimpri.lat,
    customerLon: NEIGHBORHOODS.Pimpri.lng,
    isEmergency: true,
  });
  assert.equal(emergency.primaryWorker.worker.id, 'w-near-emergency');
});

test('getBusyWorkerIds and rankWorkersForBooking auto-assign to a free standby worker when primary is busy', () => {
  const sampleWorkers = [
    {
      id: 'w-primary',
      name: 'Rahul Kumar',
      skills: ['Electrical'],
      latitude: NEIGHBORHOODS.Pimpri.lat,
      longitude: NEIGHBORHOODS.Pimpri.lng,
      is_available: true,
      emergency_eligible: true,
      rating: 4.9,
      current_workload: 1,
    },
    {
      id: 'w-standby',
      name: 'Amit Sharma',
      skills: ['Electrical', 'Plumbing'],
      latitude: NEIGHBORHOODS.Chinchwad.lat,
      longitude: NEIGHBORHOODS.Chinchwad.lng,
      is_available: true,
      emergency_eligible: true,
      rating: 4.7,
      current_workload: 1,
    },
  ];

  const activeBookings = [
    { id: 'b-active-1', status: 'ACCEPTED', assignedWorkerId: 'w-primary', primaryWorker: sampleWorkers[0] },
    { id: 'b-done-1', status: 'COMPLETED', assignedWorkerId: 'w-standby', primaryWorker: sampleWorkers[1] },
  ];

  const busyIds = getBusyWorkerIds(activeBookings);
  assert.equal(busyIds.has('w-primary'), true);
  assert.equal(busyIds.has('w-standby'), false);

  const match = rankWorkersForBooking(sampleWorkers, {
    serviceCategory: 'Electrical',
    customerLat: NEIGHBORHOODS.Pimpri.lat,
    customerLon: NEIGHBORHOODS.Pimpri.lng,
    isEmergency: false,
    busyWorkerIds: busyIds,
  });

  assert.equal(match.autoAssignedToStandby, true);
  assert.equal(match.primaryWorker.worker.id, 'w-standby');
  assert.equal(match.backupWorker.worker.id, 'w-primary');
  assert.equal(match.backupWorker.isBusy, true);
  assert.equal(match.reassignedFromWorkerName, 'Rahul Kumar');
});

// 3. Bill splitter & UPI links
test('calculateEqualSplit returns empty array for no participants and preserves exact total', () => {
  assert.deepEqual(calculateEqualSplit(500, []), []);
  const split = calculateEqualSplit(100, [
    { name: 'A' },
    { name: 'B' },
    { name: 'C' },
  ]);
  assert.equal(split.length, 3);
  const sum = split.reduce((acc, row) => acc + row.share, 0);
  assert.equal(Math.round(sum * 100) / 100, 100);
});

test('generateUpiDeepLink creates valid INR UPI URI', () => {
  const link = generateUpiDeepLink({
    upiId: 'sahayog@sbi',
    payeeName: 'Rahul Kumar',
    amount: 450,
    note: 'Electrical share',
  });
  assert.ok(link.startsWith('upi://pay?pa=sahayog@sbi'));
  assert.ok(link.includes('am=450.00'));
  assert.ok(link.includes('cu=INR'));
});

test('getDefaultBillBreakdown and calculateBillBreakdown handle service, tools, travelling, and tax cleanly', () => {
  const defaults = getDefaultBillBreakdown({
    estimatedPrice: 450,
    priority: 'EMERGENCY',
    proof: { materialsUsed: '16A Socket + Cable (₹180)' },
  });
  assert.equal(defaults.serviceCharges, 450);
  assert.equal(defaults.toolsCharges, 180);
  assert.equal(defaults.travellingCharges, 60);
  assert.equal(defaults.taxPercent, 5);

  const calc = calculateBillBreakdown({
    serviceCharges: 500,
    toolsCharges: 150,
    travellingCharges: 50,
    taxPercent: 18,
  });
  assert.equal(calc.subtotal, 700);
  assert.equal(calc.taxAmount, 126);
  assert.equal(calc.totalAmount, 826);

  const clamped = calculateBillBreakdown({
    serviceCharges: -100,
    toolsCharges: -20,
    travellingCharges: 'abc',
    taxPercent: 45,
  });
  assert.equal(clamped.serviceCharges, 0);
  assert.equal(clamped.toolsCharges, 0);
  assert.equal(clamped.travellingCharges, 0);
  assert.equal(clamped.taxPercent, 28);
  assert.equal(clamped.totalAmount, 0);

  // Verify itemized breakdown surfaces in both TXT and HTML receipts
  const txt = buildReceiptText({
    id: 'b-item-01',
    serviceName: 'Electrical Repair',
    estimatedPrice: 500,
    billBreakdown: calc,
    billSplit: calculateEqualSplit(calc.totalAmount, [{ name: 'A' }, { name: 'B' }]),
  });
  assert.ok(txt.includes('Service Charges     : ₹500'));
  assert.ok(txt.includes('Tools & Materials   : ₹150'));
  assert.ok(txt.includes('Travelling Charges  : ₹50'));
  assert.ok(txt.includes('Tax / GST (18%)     : ₹126'));
  assert.ok(txt.includes('Total Payable (INR): ₹826'));

  const html = buildReceiptHtml({
    id: 'b-item-01',
    serviceName: 'Electrical Repair',
    estimatedPrice: 500,
    billBreakdown: calc,
  });
  assert.ok(html.includes('Service Charges'));
  assert.ok(html.includes('Tools &amp; Materials'));
  assert.ok(html.includes('Travelling Charges'));
  assert.ok(html.includes('Tax / GST (18%)'));
  assert.ok(html.includes('₹826'));
});

// 4. WhatsApp deep link helpers
test('sanitizePhoneDigits strips non-digits and builds encoded wa.me URLs across EN/HI/MR', () => {
  assert.equal(sanitizePhoneDigits('+91 98765-43210'), '919876543210');
  for (const lang of ['en', 'hi', 'mr']) {
    const urls = [
      buildWhatsAppUrl(buildGeneralWhatsAppMessage(lang)),
      buildWhatsAppUrl(buildServiceWhatsAppMessage({ serviceName: 'Plumbing', category: 'Plumbing', basePrice: 300, lang })),
      buildWhatsAppUrl(buildContactWhatsAppMessage({
        refId: 'INQ-1001',
        name: 'Test User',
        phone: '9876543210',
        email: '',
        ward: 'Pimpri',
        topic: 'Booking',
        channel: 'WhatsApp',
        message: 'Need help',
        lang,
      })),
      buildWhatsAppUrl(buildBookingSupportWhatsAppMessage({
        bookingId: 'b-demo-01',
        serviceName: 'Electrical Repair',
        workerName: 'Rahul Kumar',
        lang,
      })),
    ];
    for (const url of urls) {
      assert.ok(url.startsWith(`https://wa.me/${SAHAYOG_WHATSAPP_NUMBER}?text=`));
    }
  }
});

// 5. Multilingual voice intent parser
test('parseVoiceBookingIntent detects service, locality, and emergency in English, Hindi, and Marathi', () => {
  const en = parseVoiceBookingIntent('Kitchen pipe is leaking heavily in Wakad, urgent plumber needed!', 'en-IN');
  assert.equal(en.serviceCategory, 'Plumbing');
  assert.equal(en.neighborhood, 'Wakad');
  assert.equal(en.isEmergency, true);
  assert.equal(en.hasServiceMatch, true);

  const hi = parseVoiceBookingIntent('चिंचवड में तुरंत इलेक्ट्रीशियन चाहिए, वायरिंग में स्पार्क हो रहा है', 'hi-IN');
  assert.equal(hi.serviceCategory, 'Electrical');
  assert.equal(hi.neighborhood, 'Chinchwad');
  assert.equal(hi.isEmergency, true);

  const mr = parseVoiceBookingIntent('बाणेर मध्ये एसी कुलिंग करत नाही, आज संध्याकाळी सर्व्हिसिंग हवी आहे', 'mr-IN');
  assert.equal(mr.serviceCategory, 'Appliance Repair');
  assert.equal(mr.neighborhood, 'Baner');
  assert.equal(mr.hasServiceMatch, true);

  assert.equal(parseVoiceBookingIntent('   ', 'en-IN'), null);
});

// 6. Receipt HTML & CSV/JSON export safety
test('escapeHtml and escapeCsvCell neutralize XSS and CSV formula injection', () => {
  assert.equal(escapeHtml('<script>"x"&\'y\'</script>'), '&lt;script&gt;&quot;x&quot;&amp;&#39;y&#39;&lt;/script&gt;');
  assert.equal(escapeCsvCell('=SUM(A1:A2)'), `"'=SUM(A1:A2)"`);
  assert.equal(sanitizeFilenameSegment('b/demo 01?x'), 'b-demo-01-x');
});

test('buildReceiptHtml and buildBookingsCsv emit safe formatted outputs with UTF-8 BOM', () => {
  const sampleBooking = {
    id: 'b-demo-01',
    serviceName: 'Electrical Repair',
    status: 'COMPLETED',
    priority: 'NORMAL',
    bookingDate: '2026-09-03',
    bookingTime: '18:30',
    customerName: 'Krishna Patel',
    neighborhood: 'Pimpri',
    customerAddress: 'Sector 2, Pimpri',
    primaryWorker: { name: 'Rahul Kumar' },
    estimatedPrice: 450,
    problemDescription: 'Socket <burnt> repair',
    rating: { stars: 5, tag: 'Fair & Punctual' },
  };

  const html = buildReceiptHtml(sampleBooking, { title: 'Sahayog Service Receipt' });
  assert.ok(html.includes('<!doctype html>'));
  assert.ok(html.includes('b-demo-01'));
  assert.ok(html.includes('Socket &lt;burnt&gt; repair'));
  assert.ok(!html.includes('<burnt>'));
  assert.ok(html.includes('₹450'));

  const csv = buildBookingsCsv([sampleBooking]);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"b-demo-01"'));
  assert.ok(csv.includes('"Rahul Kumar"'));
});

test('hasNonLatinScript, buildReceiptText, and buildBookingsSummaryText format receipts and summaries cleanly', () => {
  assert.equal(hasNonLatinScript('Electrical Repair ₹450 • Pimpri'), false);
  assert.equal(hasNonLatinScript('सहयोग सेवा पावती'), true);

  const booking = {
    id: 'b-txt-01',
    serviceName: 'Plumbing Service',
    status: 'RATED',
    priority: 'EMERGENCY',
    bookingDate: '2026-10-01',
    bookingTime: '09:15',
    customerName: 'Asha Deshmukh',
    neighborhood: 'Wakad',
    customerAddress: 'Flat 302, Wakad',
    primaryWorker: { name: 'Amit Sharma' },
    autoAssignedToStandby: true,
    standbyReason: 'Rahul Kumar already has an active task — auto-assigned to standby worker Amit Sharma.',
    estimatedPrice: 600,
    problemDescription: 'Sink pipe leak repair',
    proof: {
      materialsUsed: 'PTFE tape + Elbow valve (₹120)',
      workerNotes: 'Leak sealed and pressure tested.',
      verifiedByCustomer: true,
      uploadedAt: '2026-10-01T09:25:00.000Z',
    },
    billSplit: [
      { name: 'Asha', share: 300, status: 'PAID' },
      { name: 'Meera', share: 300, status: 'PENDING' },
    ],
    rating: { stars: 5, tag: 'Skillful Execution', review: 'Fixed quickly.' },
  };

  const receiptTxt = buildReceiptText(booking, { generatedAt: '2026-10-01 09:30' });
  assert.ok(receiptTxt.includes('b-txt-01'));
  assert.ok(receiptTxt.includes('Plumbing Service'));
  assert.ok(receiptTxt.includes('Amit Sharma'));
  assert.ok(receiptTxt.includes('Dispatch Note:'));
  assert.ok(receiptTxt.includes('[VERIFIED]'));
  assert.ok(receiptTxt.includes('PTFE tape + Elbow valve'));
  assert.ok(receiptTxt.includes('Meera [PENDING]: ₹300'));
  assert.ok(receiptTxt.includes('Fixed quickly.'));
  assert.ok(receiptTxt.includes('₹600'));

  const receiptHtml = buildReceiptHtml(booking, { title: 'Sahayog Service Receipt' });
  assert.ok(receiptHtml.includes('VERIFIED'));
  assert.ok(receiptHtml.includes('PTFE tape + Elbow valve'));
  assert.ok(receiptHtml.includes('Dispatch Note:'));

  const summaryTxt = buildBookingsSummaryText([booking], { generatedAt: '2026-10-01 09:30' });
  assert.ok(summaryTxt.includes('Total Bookings : 1'));
  assert.ok(summaryTxt.includes('Completed      : 1'));
  assert.ok(summaryTxt.includes('Emergency      : 1'));
  assert.ok(summaryTxt.includes('Proof Verified : 1'));
  assert.ok(summaryTxt.includes('Standby Routed : 1'));
  assert.ok(summaryTxt.includes('Total Value    : ₹600'));
  assert.ok(summaryTxt.includes('b-txt-01'));
  assert.ok(summaryTxt.includes('(Standby)'));

  const csv = buildBookingsCsv([booking]);
  assert.ok(csv.includes('"Standby Reassigned"'));
  assert.ok(csv.includes('"Proof Status"'));
  assert.ok(csv.includes('"YES"'));
  assert.ok(csv.includes('"VERIFIED"'));
});

// 7. Full EN / HI / MR translation parity
test('TRANSLATIONS keeps exact key parity across en, hi, and mr', () => {
  const enKeys = new Set(flattenKeys(TRANSLATIONS.en));
  const hiKeys = new Set(flattenKeys(TRANSLATIONS.hi));
  const mrKeys = new Set(flattenKeys(TRANSLATIONS.mr));

  const missingHi = [...enKeys].filter((k) => !hiKeys.has(k));
  const missingMr = [...enKeys].filter((k) => !mrKeys.has(k));
  const extraHi = [...hiKeys].filter((k) => !enKeys.has(k));
  const extraMr = [...mrKeys].filter((k) => !enKeys.has(k));

  assert.deepEqual(missingHi, []);
  assert.deepEqual(missingMr, []);
  assert.deepEqual(extraHi, []);
  assert.deepEqual(extraMr, []);
});

// 8. Dynamic XML sitemap & robots.txt generator
test('normalizeSiteUrl, resolveSiteUrlFromRequest, escapeXml, and slugifySeoSegment handle edge cases safely', () => {
  assert.equal(normalizeSiteUrl('https://sahayog.in///'), 'https://sahayog.in');
  assert.equal(normalizeSiteUrl('javascript:alert(1)'), DEFAULT_SITE_URL);
  assert.equal(normalizeSiteUrl('https://bad.com\r\nInjected: 1'), DEFAULT_SITE_URL);

  assert.equal(
    resolveSiteUrlFromRequest({ headers: { host: 'example.org', 'x-forwarded-proto': 'https' } }, {}),
    'https://example.org'
  );
  assert.equal(
    resolveSiteUrlFromRequest({ headers: { host: 'localhost:3000' } }, {}),
    'http://localhost:3000'
  );
  assert.equal(
    resolveSiteUrlFromRequest({ headers: { host: 'bad host/path' } }, {}),
    DEFAULT_SITE_URL
  );

  assert.equal(escapeXml('<url attr="a&b\'c">'), '&lt;url attr=&quot;a&amp;b&apos;c&quot;&gt;');
  assert.equal(slugifySeoSegment('AC Servicing & Gas Check'), 'ac-servicing-gas-check');
});

test('generateSitemapXml and generateRobotsTxt include live services, wards, reviews, and hreflang links', () => {
  const entries = buildSitemapEntries({
    siteUrl: 'https://sahayog.example.org/',
    services: SERVICES_CATALOG,
    neighborhoods: NEIGHBORHOODS,
    lastmod: '2026-12-20',
  });
  assert.ok(entries.some((e) => e.loc === 'https://sahayog.example.org/#dashboard-reviews'));
  assert.ok(entries.some((e) => e.loc === 'https://sahayog.example.org/#dashboard-faq'));
  assert.ok(entries.some((e) => e.loc.includes('?service=electrical-repair')));
  assert.ok(entries.some((e) => e.loc.includes('?ward=pimpri')));

  const xml = generateSitemapXml({
    siteUrl: 'https://sahayog.example.org/',
    services: SERVICES_CATALOG,
    neighborhoods: NEIGHBORHOODS,
    lastmod: '2026-12-20',
  });
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(xml.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
  assert.ok(xml.includes('<lastmod>2026-12-20</lastmod>'));
  assert.ok(xml.includes('hreflang="hi" href="https://sahayog.example.org/?lang=hi"'));
  assert.ok(xml.includes('hreflang="mr" href="https://sahayog.example.org/?lang=mr"'));
  assert.ok(xml.includes('https://sahayog.example.org/?service=ac-servicing-gas-check'));
  assert.ok(xml.includes('https://sahayog.example.org/?ward=wakad'));
  assert.ok(xml.endsWith('</urlset>\n'));

  const robots = generateRobotsTxt({ siteUrl: 'https://sahayog.example.org/' });
  assert.ok(robots.includes('User-agent: *'));
  assert.ok(robots.includes('Allow: /'));
  assert.ok(robots.includes('Disallow: /admin'));
  assert.ok(robots.includes('Disallow: /worker'));
  assert.ok(robots.includes('Sitemap: https://sahayog.example.org/sitemap.xml'));
});

// 9. Cooperative Payout & Zero-Commission Bonus Simulator
test('calculateCooperativePayout computes exact daily totals, bonuses, and commercial savings', () => {
  const result = calculateCooperativePayout(
    {
      serviceId: 's1', // Electrical Repair ₹450, 45 mins
      jobsPerDay: 4,
      emergencyJobs: 1,
      standbyShift: true,
      verifiedProofBonus: true,
      ratingTier: 'top', // +8% on base fare
      commercialFeePercent: 20,
      workingDaysPerMonth: 24,
    },
    SERVICES_CATALOG
  );

  // Base: 4 * 450 = 1800
  // Emergency: 1 * 100 = 100
  // Standby: 150
  // Proof: 4 * 40 = 160
  // Rating surplus (8% of 1800): 144
  assert.equal(result.baseFare, 1800);
  assert.equal(result.emergencyBonus, 100);
  assert.equal(result.standbyCredit, 150);
  assert.equal(result.proofBonus, 160);
  assert.equal(result.ratingBonus, 144);
  assert.equal(result.totalBonuses, 554);
  assert.equal(result.platformCommissionRate, 0);
  assert.equal(result.coopDailyNet, 2354);

  // Commercial comparison on gross customer bill (1800 + 100 = 1900) at 20% fee = 380
  assert.equal(result.grossCustomerBill, 1900);
  assert.equal(result.commercialFeeAmount, 380);
  assert.equal(result.commercialDailyNet, 1520);
  assert.equal(result.dailyAdvantage, 834);
  assert.equal(result.weeklyCoopNet, 2354 * 6);
  assert.equal(result.monthlyCoopNet, 2354 * 24);
  assert.equal(result.monthlyCommissionSaved, 380 * 24);
  assert.equal(result.lineItems.length, 6);
  assert.ok(result.estimatedHourlyRate > 0);
});

test('clampSimulatorInputs, worker defaults, and buildPayoutSummaryText handle bounds cleanly', () => {
  const clamped = clampSimulatorInputs(
    {
      serviceId: 'non-existent',
      jobsPerDay: 99,
      emergencyJobs: 50,
      commercialFeePercent: 5,
      workingDaysPerMonth: 40,
      ratingTier: 'invalid',
    },
    SERVICES_CATALOG
  );
  assert.equal(clamped.serviceId, 's1');
  assert.equal(clamped.jobsPerDay, 8);
  assert.equal(clamped.emergencyJobs, 8);
  assert.equal(clamped.commercialFeePercent, 15);
  assert.equal(clamped.workingDaysPerMonth, 28);
  assert.equal(clamped.ratingTier, 'standard');

  assert.equal(getRatingTierForScore(4.9), 'top');
  assert.equal(getRatingTierForScore(4.6), 'verified');
  assert.equal(getRatingTierForScore(4.2), 'standard');
  assert.equal(getDefaultServiceForWorker({ skills: ['Plumbing'] }, SERVICES_CATALOG).id, 's2');

  const result = calculateCooperativePayout(
    { serviceId: 's2', jobsPerDay: 3, emergencyJobs: 1, standbyShift: false, verifiedProofBonus: true, ratingTier: 'verified', commercialFeePercent: 22, workingDaysPerMonth: 22 },
    SERVICES_CATALOG
  );
  const text = buildPayoutSummaryText({
    result,
    workerName: 'Amit Sharma',
    serviceName: 'Plumbing Service',
    generatedAt: '2026-12-20 07:15',
  });
  assert.ok(text.includes('SAHAYOG COOPERATIVE PAYOUT SIMULATION'));
  assert.ok(text.includes('Amit Sharma'));
  assert.ok(text.includes('Plumbing Service'));
  assert.ok(text.includes('Platform Commission    : ₹0 (0%)'));
  assert.ok(text.includes(`₹${result.coopDailyNet}`));
});

