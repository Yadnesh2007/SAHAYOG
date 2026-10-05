// Multilingual Voice Booking Engine (English, Hindi, Marathi)

export const SUPPORTED_VOICE_LANGUAGES = [
  { code: 'en-IN', name: 'English (India)', native: 'English', flag: '🇮🇳' },
  { code: 'hi-IN', name: 'हिन्दी', native: 'हिन्दी', flag: '🇮🇳' },
  { code: 'mr-IN', name: 'मराठी', native: 'मराठी', flag: '🇮🇳' },
];

export const DEMO_VOICE_PROMPTS = {
  'en-IN': [
    {
      text: "Kitchen pipe is leaking heavily under the sink in Pimpri, please send an emergency plumber immediately!",
      label: "Plumbing Emergency (English)"
    },
    {
      text: "Master bedroom switchboard short circuit spark, need electrical repair today evening.",
      label: "Electrical Repair (English)"
    },
    {
      text: "Need deep cleaning for living room and bathroom in Wakad this weekend.",
      label: "Home Cleaning (English)"
    }
  ],
  'hi-IN': [
    {
      text: "रसोई के सिंक के नीचे पाइप से बहुत पानी बह रहा है, पिंपरी में तुरंत इमरजेंसी प्लंबर भेजो!",
      label: "प्लंबिंग इमरजेंसी (हिन्दी)"
    },
    {
      text: "घर की मुख्य वायरिंग में स्पार्क हो रहा है और बिजली चली गई है, तत्काल इलेक्ट्रीशियन चाहिए।",
      label: "इलेक्ट्रिकल रिपेयर (हिन्दी)"
    },
    {
      text: "दिवाली के लिए पूरे फ्लैट की डीप क्लीनिंग करवानी है हिंजेवाड़ी में।",
      label: "घर की सफाई (हिन्दी)"
    }
  ],
  'mr-IN': [
    {
      text: "किचन मधील पाईप फुटला आहे आणि भरपूर पाणी गळत आहे, पिंपरी मध्ये ताबडतोब प्लंबर पाठवा!",
      label: "प्लंबिंग आणीबाणी (मराठी)"
    },
    {
      text: "हॉलमधील मुख्य स्वीचबोर्ड जळाला आहे आणि वीज गेली आहे, त्वरित इलेक्ट्रिशियन पाहिजे.",
      label: "इलेक्ट्रिकल काम (मराठी)"
    },
    {
      text: "वाकड येथील घरासाठी संडास व बाथरूमची संपूर्ण स्वच्छता आणि डीप क्लिनिंग हवी आहे.",
      label: "घर स्वच्छता (मराठी)"
    }
  ]
};

/**
 * Natural Language Processing intent parser for household gig requests across English, Hindi, and Marathi
 */
export function parseVoiceBookingIntent(transcript, language = 'en-IN') {
  const textLower = transcript.toLowerCase();

  // 1. Detect Urgency / Emergency
  const emergencyKeywords = [
    // English
    'emergency', 'urgent', 'immediately', 'danger', 'spark', 'blast', 'shock', 'overflow', 'fire', 'leak',
    // Hindi
    'इमरजेंसी', 'तुरंत', 'तत्काल', 'आपातकालीन', 'खतरा', 'स्पार्क', 'बह रहा', 'जल्दी',
    // Marathi
    'आणीबाणी', 'ताबडतोब', 'त्वरित', 'लगेच', 'धोका', 'गळत', 'फुटला', 'वीज गेली'
  ];
  const isEmergency = emergencyKeywords.some(keyword => textLower.includes(keyword.toLowerCase()));

  // 2. Detect Service Category
  let detectedService = 'Electrical Repair'; // default
  let detectedCategory = 'Electrical';

  // Electrical triggers
  const electricalTriggers = [
    'electric', 'wire', 'wiring', 'mcb', 'switch', 'spark', 'light', 'current', 'power', 'fuse',
    'इलेक्ट्रिक', 'वायरिंग', 'स्विच', 'बिजली', 'शॉर्ट सर्किट', 'करंट',
    'इलेक्ट्रिशियन', 'वायर', 'स्वीचबोर्ड', 'वीज'
  ];
  // Plumbing triggers
  const plumbingTriggers = [
    'plumb', 'pipe', 'leak', 'sink', 'tap', 'water', 'drain', 'toilet', 'flush',
    'प्लंबर', 'नल', 'पाइप', 'पानी', 'लीक', 'गटर', 'सिंक',
    'प्लंबिंग', 'नळ', 'पाईप', 'पाणी', 'गळती', 'गळत'
  ];
  // Cleaning triggers
  const cleaningTriggers = [
    'clean', 'deep clean', 'mop', 'wash', 'dust', 'sanitiz', 'sweep',
    'सफाई', 'क्लीनिंग', 'धुलाई', 'झाड़ू', 'पोछा',
    'स्वच्छता', 'झाडलोट', 'धुणे', 'क्लिनिंग'
  ];
  // Appliance triggers
  const applianceTriggers = [
    'ac', 'air condition', 'fridge', 'refrigerator', 'washing machine', 'geyser', 'cooler',
    'एसी', 'फ्रिज', 'वॉशिंग मशीन', 'गीजर',
    'फ्रीज', 'वॉशिंग'
  ];
  // Gardening triggers
  const gardeningTriggers = [
    'garden', 'lawn', 'plant', 'tree', 'grass', 'soil',
    'बगीचा', 'गार्डन', 'पौधे', 'घास',
    'बागकाम', 'झाडे', 'रोप'
  ];
  // Cooking triggers
  const cookingTriggers = [
    'cook', 'chef', 'food', 'meal', 'roti',
    'खाना', 'रसोई', 'कुक', 'रोटी',
    'स्वयंपाक', 'जेवण', 'आचारी'
  ];

  if (plumbingTriggers.some(w => textLower.includes(w))) {
    detectedService = 'Plumbing Service';
    detectedCategory = 'Plumbing';
  } else if (cleaningTriggers.some(w => textLower.includes(w))) {
    detectedService = 'Deep Home Cleaning';
    detectedCategory = 'Cleaning';
  } else if (applianceTriggers.some(w => textLower.includes(w))) {
    detectedService = 'AC Servicing & Gas Check';
    detectedCategory = 'Appliance Repair';
  } else if (gardeningTriggers.some(w => textLower.includes(w))) {
    detectedService = 'Community Gardening';
    detectedCategory = 'Gardening';
  } else if (cookingTriggers.some(w => textLower.includes(w))) {
    detectedService = 'Home Chef & Cooking';
    detectedCategory = 'Cooking';
  } else if (electricalTriggers.some(w => textLower.includes(w))) {
    detectedService = 'Electrical Repair';
    detectedCategory = 'Electrical';
  }

  // 3. Detect Locality
  let detectedNeighborhood = 'Pimpri';
  const neighborhoods = ['Pimpri', 'Chinchwad', 'Nigdi', 'Hinjewadi', 'Wakad', 'Baner', 'Kothrud'];
  for (const n of neighborhoods) {
    if (textLower.includes(n.toLowerCase())) {
      detectedNeighborhood = n;
      break;
    }
  }

  return {
    rawTranscript: transcript,
    serviceName: detectedService,
    serviceCategory: detectedCategory,
    isEmergency,
    neighborhood: detectedNeighborhood,
    cleanedDescription: transcript.trim(),
    confidence: 0.94,
  };
}
