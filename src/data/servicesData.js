// Services catalog and predefined maintenance schedules

export const SERVICES_CATALOG = [
  {
    id: 's1',
    name: 'Electrical Repair',
    category: 'Electrical',
    description: 'Short circuits, faulty switchboards, power outlet repairs, MCB trip diagnosis and fan/light fixtures.',
    basePrice: 450,
    estimatedDuration: '45 mins',
    icon: 'Zap',
    badge: 'Popular',
    color: 'amber',
    sampleProblems: [
      'Power outlet damaged with burning smell',
      'Main MCB switch tripping repeatedly',
      'Ceiling fan making grinding noise and running slow',
      'Inverter battery backup wiring loose'
    ]
  },
  {
    id: 's2',
    name: 'Plumbing Service',
    category: 'Plumbing',
    description: 'Pipe leaks, tap fixtures, sink drain unblocking, flush valve replacement, and water tank overflow repair.',
    basePrice: 400,
    estimatedDuration: '60 mins',
    icon: 'Wrench',
    badge: 'High Demand',
    color: 'blue',
    sampleProblems: [
      'Kitchen sink pipe leakage underneath cabinet',
      'Bathroom tap continuously dripping water',
      'Toilet flush tank valve stuck and overflowing',
      'Balcony drain blocked causing waterlogging'
    ]
  },
  {
    id: 's3',
    name: 'Deep Home Cleaning',
    category: 'Cleaning',
    description: 'Kitchen degreasing, bathroom descaling, balcony scrubbing, tile polishing, and upholstery vacuuming.',
    basePrice: 799,
    estimatedDuration: '120 mins',
    icon: 'Sparkles',
    badge: 'Eco-Friendly',
    color: 'emerald',
    sampleProblems: [
      'Kitchen oil grease removal from tiles and exhaust',
      'Bathroom hard water stains removal and sanitization',
      'Full 2BHK post-renovation deep dust cleaning'
    ]
  },
  {
    id: 's4',
    name: 'AC Servicing & Gas Check',
    category: 'Appliance Repair',
    description: 'Jet pump filter wash, outdoor unit condenser cleaning, refrigerant pressure test, and cooling optimization.',
    basePrice: 650,
    estimatedDuration: '60 mins',
    icon: 'Wind',
    badge: 'Recommended',
    color: 'cyan',
    sampleProblems: [
      'AC not cooling effectively despite being set to 18°C',
      'Water dripping from indoor split AC blower unit',
      'Foul odor when turning on split AC'
    ]
  },
  {
    id: 's5',
    name: 'Community Gardening',
    category: 'Gardening',
    description: 'Lawn trimming, plant pruning, organic fertilization, insect pest control, and seasonal flower beds.',
    basePrice: 499,
    estimatedDuration: '90 mins',
    icon: 'Sprout',
    badge: 'Green Coop',
    color: 'green',
    sampleProblems: [
      'Overgrown society garden lawn mowing and weeding',
      'Terrace plants pruning and organic compost feeding',
      'Apartment balcony pots repotting and soil changing'
    ]
  },
  {
    id: 's6',
    name: 'Home Chef & Cooking',
    category: 'Cooking',
    description: 'Hygienic homemade Maharashtrian & North Indian meal preparation, tiffin prep, and small family party dining.',
    basePrice: 550,
    estimatedDuration: '90 mins',
    icon: 'UtensilsCrossed',
    badge: 'Hygienic',
    color: 'orange',
    sampleProblems: [
      'Lunch and dinner meal preparation for 4 family members',
      'Special fasting / festive meal cooking service'
    ]
  }
];

export const INITIAL_MAINTENANCE_REMINDERS = [
  {
    id: 'rem-1',
    serviceId: 's4',
    serviceName: 'AC Servicing & Gas Check',
    title: 'Quarterly AC Deep Jet Clean & Filter Wash',
    lastServicedDate: '2026-06-10',
    nextDueDate: '2026-09-10',
    daysRemaining: 7,
    urgency: 'high',
    recommendedAction: 'Book before monsoon heat peak to avoid 35% higher energy bills.',
    estimatedCost: 650,
    status: 'PENDING'
  },
  {
    id: 'rem-2',
    serviceId: 's2',
    serviceName: 'Plumbing Service',
    title: 'RO Water Purifier Membrane & Sediment Filter Replacement',
    lastServicedDate: '2026-03-15',
    nextDueDate: '2026-09-15',
    daysRemaining: 12,
    urgency: 'medium',
    recommendedAction: 'Routine TDS balancing and pre-filter sediment flush.',
    estimatedCost: 400,
    status: 'PENDING'
  },
  {
    id: 'rem-3',
    serviceId: 's1',
    serviceName: 'Electrical Repair',
    title: 'Annual Society Earth Leakage & Main Board Safety Check',
    lastServicedDate: '2025-10-01',
    nextDueDate: '2026-10-01',
    daysRemaining: 28,
    urgency: 'low',
    recommendedAction: 'Preventive inspection of main switchgear and MCB responsiveness.',
    estimatedCost: 450,
    status: 'PENDING'
  }
];
