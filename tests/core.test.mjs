import test from 'node:test';
import assert from 'node:assert/strict';

import {
  NEIGHBORHOODS,
  calculateHaversineDistance,
  getDistanceScore,
  estimateArrivalTimeMinutes,
} from '../src/utils/distance.js';
import { rankWorkersForBooking } from '../src/utils/matchingAlgorithm.js';
import { calculateEqualSplit, generateUpiDeepLink } from '../src/utils/billSplitter.js';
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
    estimatedPrice: 600,
    problemDescription: 'Sink pipe leak repair',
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
  assert.ok(receiptTxt.includes('Meera [PENDING]: ₹300'));
  assert.ok(receiptTxt.includes('Fixed quickly.'));
  assert.ok(receiptTxt.includes('₹600'));

  const summaryTxt = buildBookingsSummaryText([booking], { generatedAt: '2026-10-01 09:30' });
  assert.ok(summaryTxt.includes('Total Bookings : 1'));
  assert.ok(summaryTxt.includes('Completed      : 1'));
  assert.ok(summaryTxt.includes('Emergency      : 1'));
  assert.ok(summaryTxt.includes('Total Value    : ₹600'));
  assert.ok(summaryTxt.includes('b-txt-01'));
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
