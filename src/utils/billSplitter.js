// Cooperative Bill Splitting & UPI Generator for Shared Apartments & Society Repairs

export function calculateEqualSplit(totalAmount, participants) {
  if (!participants || participants.length === 0) return [];
  const count = participants.length;
  const share = Math.round((totalAmount / count) * 100) / 100;
  
  return participants.map((p, idx) => ({
    id: `split-${idx}`,
    name: p.name || `Member ${idx + 1}`,
    phone: p.phone || '+91 98000 00000',
    share: idx === count - 1 ? (totalAmount - share * (count - 1)) : share, // handle rounding pennies
    status: p.status || (idx === 0 ? 'PAID' : 'PENDING'), // initiator is marked paid
    upiRef: p.status === 'PAID' ? `UPI${Math.floor(100000 + Math.random() * 900000)}` : null,
  }));
}

export function generateUpiDeepLink({ upiId = 'coopgig.pimpri@sbi', payeeName = 'Rahul Kumar (Coop Electrician)', amount = 450, note = 'Cooperative Service Share' }) {
  const cleanNote = encodeURIComponent(note);
  const cleanName = encodeURIComponent(payeeName);
  return `upi://pay?pa=${upiId}&pn=${cleanName}&am=${amount.toFixed(2)}&cu=INR&tn=${cleanNote}`;
}

export const SAMPLE_ROOMMATES = [
  { name: 'Krishna Patel (You)', phone: '+91 98230 11223', status: 'PAID' },
  { name: 'Rohan Deshmukh (Roommate 1)', phone: '+91 98111 22334', status: 'PENDING' },
  { name: 'Aditya Shinde (Roommate 2)', phone: '+91 98555 44332', status: 'PENDING' },
];
