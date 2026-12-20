// Mock database seed objects matching the SIH Hackathon Pune scenario

export const MOCK_CUSTOMER = {
  id: 'c1',
  name: 'Krishna Patel',
  email: 'krishna@sih.gov.in',
  phone: '+91 98230 11223',
  role: 'CUSTOMER',
  address: 'Flat 402, Green Meadows, Pimpri Colony, Pune',
  neighborhood: 'Pimpri',
  latitude: 18.6279,
  longitude: 73.8010,
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
};

export const MOCK_WORKERS = [
  {
    id: 'w1',
    name: 'Rahul Kumar',
    email: 'rahul.worker@coop.org',
    phone: '+91 98765 43210',
    role: 'WORKER',
    skills: ['Electrical', 'Appliance Repair', 'Wiring', 'Fan Repair'],
    experienceYears: 6,
    rating: 4.85,
    totalRatingsCount: 48,
    hourlyRate: 450,
    is_available: true,
    is_verified: true,
    current_workload: 2, // 2 active jobs today
    totalCompletedJobs: 48,
    cooperative_score: 94.0,
    emergency_eligible: true,
    neighborhood: 'Nigdi / Pimpri',
    latitude: 18.6295,
    longitude: 73.8115, // ~1.8 km from Krishna
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    badges: ['Top Rated', 'Emergency Responder', 'Cooperative Star'],
    bio: 'Certified wireman with 6 years experience in PCMC housing societies.',
    earningsToday: 1850,
  },
  {
    id: 'w2',
    name: 'Amit Sharma',
    email: 'amit.worker@coop.org',
    phone: '+91 98765 43211',
    role: 'WORKER',
    skills: ['Electrical', 'Plumbing', 'Wiring'],
    experienceYears: 4,
    rating: 4.65,
    totalRatingsCount: 32,
    hourlyRate: 400,
    is_available: true,
    is_verified: true,
    current_workload: 1, // 1 active job today (great for load balancing!)
    totalCompletedJobs: 32,
    cooperative_score: 82.0,
    emergency_eligible: true,
    neighborhood: 'Hinjewadi Road',
    latitude: 18.5912,
    longitude: 73.7389, // ~3.1 km from Krishna
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    badges: ['Punctual', 'Verified Co-op Member'],
    bio: 'Dual-skilled electrician and plumber. Specializes in rapid fault finding.',
    earningsToday: 950,
  },
  {
    id: 'w3',
    name: 'Sameer Joshi',
    email: 'sameer.worker@coop.org',
    phone: '+91 98765 43212',
    role: 'WORKER',
    skills: ['Electrical', 'Gardening'],
    experienceYears: 3,
    rating: 4.50,
    totalRatingsCount: 19,
    hourlyRate: 380,
    is_available: true,
    is_verified: true,
    current_workload: 4, // 4 active jobs today (heavy workload)
    totalCompletedJobs: 19,
    cooperative_score: 75.0,
    emergency_eligible: false,
    neighborhood: 'Baner High Street',
    latitude: 18.5590,
    longitude: 73.7868, // ~5.2 km from Krishna
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80',
    badges: ['Appliance Specialist'],
    bio: 'Reliable domestic technician covering Baner & Aundh zones.',
    earningsToday: 2100,
  }
];

export const MOCK_ADMIN = {
  id: 'a1',
  name: 'Cooperative Admin (PCMC Zone)',
  email: 'admin@coopgig.gov.in',
  role: 'ADMIN',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
};

// High quality Before/After repair photos for demonstration
export const SAMPLE_WORK_PROOFS = {
  electrical: {
    before: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=80', // exposed burned wiring
    after: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&auto=format&fit=crop&q=80', // clean organized switchgear
    materials: 'Schneider 16A Modular Socket + 2.5sqmm Copper Cable (₹180)',
    notes: 'Replaced scorched terminal screws, insulated copper core, and tested load with 1500W iron.',
  },
  plumbing: {
    before: 'https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=600&auto=format&fit=crop&q=80', // leaking pipe
    after: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=600&auto=format&fit=crop&q=80', // newly sealed pipe
    materials: 'PVC Elbow Joint + Teflon Sealant Tape + Rubber Washer (₹95)',
    notes: 'Drain siphon dismantled, hair clog flushed with chemical agent, sealed with silicone ring.',
  }
};

// Verified cooperative customer reviews & testimonials linked to seeded workers
export const VERIFIED_REVIEWS = [
  {
    id: 'rev-101',
    workerId: 'w1',
    workerName: 'Rahul Kumar',
    customerName: 'Meera Kulkarni',
    neighborhood: 'Pimpri',
    serviceName: 'Electrical Repair',
    stars: 5,
    tag: 'Fair & Punctual',
    comment:
      'Fixed our tripping MCB and burnt kitchen socket in under 30 minutes. Before and after photos with itemized parts gave complete peace of mind.',
    date: '2026-09-12',
    proofVerified: true,
    isLiveAudit: false,
  },
  {
    id: 'rev-102',
    workerId: 'w2',
    workerName: 'Amit Sharma',
    customerName: 'Rohan Deshmukh',
    neighborhood: 'Wakad',
    serviceName: 'Plumbing Service',
    stars: 5,
    tag: 'Zero Waste',
    comment:
      'Rahul was busy on an emergency call so Amit was auto-assigned as standby. Arrived in 14 minutes, stopped the sink leak cleanly, and charged the exact ward rate.',
    date: '2026-09-10',
    proofVerified: true,
    isLiveAudit: false,
  },
  {
    id: 'rev-103',
    workerId: 'w3',
    workerName: 'Sameer Joshi',
    customerName: 'Snehal Patil',
    neighborhood: 'Baner',
    serviceName: 'Garden Maintenance',
    stars: 4,
    tag: 'Skillful Execution',
    comment:
      'Trimmed our terrace planters, cleared dried leaves, and checked drip lines neatly. Polite member and very transparent billing via UPI.',
    date: '2026-09-08',
    proofVerified: true,
    isLiveAudit: false,
  },
  {
    id: 'rev-104',
    workerId: 'w1',
    workerName: 'Rahul Kumar',
    customerName: 'Vikram Sawant',
    neighborhood: 'Nigdi',
    serviceName: 'AC Servicing & Gas Check',
    stars: 5,
    tag: 'Honest Pricing',
    comment:
      'Explained why gas refilling was not even needed—just cleaned the coils and drain pipe. Saved us thousands compared to commercial apps.',
    date: '2026-09-06',
    proofVerified: true,
    isLiveAudit: false,
  },
  {
    id: 'rev-105',
    workerId: 'w2',
    workerName: 'Amit Sharma',
    customerName: 'Anjali Jadhav',
    neighborhood: 'Chinchwad',
    serviceName: 'Electrical Repair',
    stars: 5,
    tag: 'Fair & Punctual',
    comment:
      'Tracked Amit live on the map as he arrived from Hinjewadi Road. Replaced two ceiling fan regulators safely and tested everything before sign-off.',
    date: '2026-09-04',
    proofVerified: true,
    isLiveAudit: false,
  },
  {
    id: 'rev-106',
    workerId: 'w3',
    workerName: 'Sameer Joshi',
    customerName: 'Prakash Nair',
    neighborhood: 'Kothrud',
    serviceName: 'Electrical Repair',
    stars: 5,
    tag: 'Skillful Execution',
    comment:
      'Rewired our balcony lighting with weatherproof switches and shared the digital receipt directly on the app. Dependable cooperative service.',
    date: '2026-09-02',
    proofVerified: false,
    isLiveAudit: false,
  },
];

