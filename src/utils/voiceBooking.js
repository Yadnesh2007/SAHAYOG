// Multilingual Voice Booking Engine (English, Hindi, Marathi)

export const SUPPORTED_VOICE_LANGUAGES = [
  { code: 'en-IN', appLang: 'en', name: 'English (India)', native: 'English', flag: '🇮🇳' },
  { code: 'hi-IN', appLang: 'hi', name: 'हिन्दी', native: 'हिन्दी', flag: '🇮🇳' },
  { code: 'mr-IN', appLang: 'mr', name: 'मराठी', native: 'मराठी', flag: '🇮🇳' },
];

export const LOCALE_BY_APP_LANG = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
};

export const VOICE_UI_COPY = {
  'en-IN': {
    title: 'Multilingual Voice Request',
    subtitle: 'Speak or type your repair request in English, हिन्दी, or मराठी',
    languageLabel: 'Spoken Language:',
    listening: 'Listening live… speak clearly now',
    tapToSpeak: 'Tap microphone to speak in English',
    micDenied: 'Microphone permission blocked. Allow mic access in browser settings, or type/select a prompt below.',
    micUnavailable: 'Live speech recognition is unavailable in this browser. Type your request or use a sample prompt below.',
    micErrorPrefix: 'Voice notice:',
    spokenInputLabel: 'Spoken / Typed Input:',
    placeholder: 'Speak with the mic or type here (e.g. "Kitchen pipe leaking in Wakad, urgent!")…',
    parsedTitle: 'Extracted Request Details:',
    confidenceSuffix: 'Match Confidence',
    serviceLabel: 'Service:',
    urgencyLabel: 'Urgency:',
    emergencyText: 'Emergency Priority',
    normalText: 'Standard Request',
    localityLabel: 'Ward Locality:',
    localitySuffix: 'Pimpri Zone',
    localityDefaultNote: '(default — mention area to update)',
    timeLabel: 'Preferred Time:',
    listenSummary: 'Read aloud',
    stopAudio: 'Stop',
    sampleTitle: 'Sample Voice Prompts (tap to fill, speaker to hear):',
    cancel: 'Cancel',
    applyForm: 'Apply to Form',
    autoAllocate: 'Apply & Match Technician',
    clear: 'Clear',
    noMatchHint: 'Describe an issue such as plumbing leak, power spark, AC cooling, or home cleaning.',
    speakSummary: (intent) =>
      `Detected ${intent.serviceName}, ${intent.isEmergency ? 'emergency priority' : 'standard priority'}, in ${intent.neighborhood}.`,
  },
  'hi-IN': {
    title: 'बहुभाषी वॉइस अनुरोध',
    subtitle: 'English, हिन्दी या मराठी में बोलकर या लिखकर सेवा बुक करें',
    languageLabel: 'बोलने की भाषा:',
    listening: 'सुन रहे हैं… कृपया स्पष्ट बोलें',
    tapToSpeak: 'हिन्दी में बोलने के लिए माइक दबाएं',
    micDenied: 'माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र सेटिंग से अनुमति दें या नीचे लिखें / उदाहरण चुनें।',
    micUnavailable: 'इस ब्राउज़र में लाइव स्पीच उपलब्ध नहीं है। कृपया नीचे लिखें या उदाहरण चुनें।',
    micErrorPrefix: 'वॉइस सूचना:',
    spokenInputLabel: 'बोला गया / लिखा गया अनुरोध:',
    placeholder: 'माइक से बोलें या यहाँ लिखें (जैसे: "वाकड में पाइप लीक हो रहा है, तुरंत प्लंबर चाहिए")…',
    parsedTitle: 'पहचानी गई जानकारी:',
    confidenceSuffix: 'सटीकता',
    serviceLabel: 'सेवा:',
    urgencyLabel: 'प्राथमिकता:',
    emergencyText: 'इमरजेंसी प्राथमिकता',
    normalText: 'सामान्य अनुरोध',
    localityLabel: 'क्षेत्र / वार्ड:',
    localitySuffix: 'पिंपरी ज़ोन',
    localityDefaultNote: '(डिफ़ॉल्ट — क्षेत्र का नाम जोड़ें)',
    timeLabel: 'पसंदीदा समय:',
    listenSummary: 'सुनें',
    stopAudio: 'रोकें',
    sampleTitle: 'उदाहरण वॉइस प्रॉम्प्ट (भरने के लिए दबाएं, सुनने के लिए स्पीकर):',
    cancel: 'रद्द करें',
    applyForm: 'फ़ॉर्म में भरें',
    autoAllocate: 'भरें और तकनीशियन खोजें',
    clear: 'साफ़ करें',
    noMatchHint: 'प्लंबिंग लीक, बिजली स्पार्क, एसी सर्विस या घर की सफाई जैसी समस्या लिखें या बोलें।',
    speakSummary: (intent) =>
      `${intent.serviceName} सेवा चुनी गई है, ${intent.isEmergency ? 'इमरजेंसी प्राथमिकता' : 'सामान्य अनुरोध'}, क्षेत्र ${intent.neighborhood}।`,
  },
  'mr-IN': {
    title: 'बहुभाषिक व्हॉइस विनंती',
    subtitle: 'English, हिन्दी किंवा मराठी मध्ये बोलून किंवा लिहून सेवा बुक करा',
    languageLabel: 'बोलण्याची भाषा:',
    listening: 'ऐकत आहोत… कृपया स्पष्ट बोला',
    tapToSpeak: 'मराठीत बोलण्यासाठी माइक दाबा',
    micDenied: 'मायक्रोफोन परवानगी नाकारली आहे. ब्राउझर सेटिंगमध्ये परवानगी द्या किंवा खाली लिहा / नमुना निवडा.',
    micUnavailable: 'या ब्राउझरमध्ये थेट व्हॉइस ओळख उपलब्ध नाही. खाली लिहा किंवा नमुना निवडा.',
    micErrorPrefix: 'व्हॉइस सूचना:',
    spokenInputLabel: 'बोललेला / लिहिलेला मजकूर:',
    placeholder: 'माइकने बोला किंवा इथे लिहा (उदा. "वाकडमध्ये पाईप फुटला आहे, ताबडतोब प्लंबर हवा")…',
    parsedTitle: 'ओळखलेली माहिती:',
    confidenceSuffix: 'अचूकता',
    serviceLabel: 'सेवा:',
    urgencyLabel: 'प्राधान्य:',
    emergencyText: 'आणीबाणी प्राधान्य',
    normalText: 'सामान्य विनंती',
    localityLabel: 'भाग / प्रभाग:',
    localitySuffix: 'पिंपरी विभाग',
    localityDefaultNote: '(डिफॉल्ट — भागाचे नाव सांगा)',
    timeLabel: 'पसंतीची वेळ:',
    listenSummary: 'ऐका',
    stopAudio: 'थांबा',
    sampleTitle: 'नमुना व्हॉइस प्रॉम्प्ट (वापरण्यासाठी दाबा, ऐकण्यासाठी स्पीकर):',
    cancel: 'रद्द करा',
    applyForm: 'फॉर्ममध्ये भरा',
    autoAllocate: 'भरा आणि तंत्रज्ञ शोधा',
    clear: 'साफ करा',
    noMatchHint: 'प्लंबिंग गळती, वीज शॉर्ट सर्किट, एसी सर्व्हिस किंवा घर स्वच्छता अशी समस्या बोला किंवा लिहा.',
    speakSummary: (intent) =>
      `${intent.serviceName} सेवा निवडली आहे, ${intent.isEmergency ? 'आणीबाणी प्राधान्य' : 'सामान्य विनंती'}, भाग ${intent.neighborhood}.`,
  },
};

export const DEMO_VOICE_PROMPTS = {
  'en-IN': [
    {
      text: 'Kitchen pipe is leaking heavily under the sink in Pimpri, please send an emergency plumber immediately!',
      label: 'Plumbing Emergency (English)',
    },
    {
      text: 'Master bedroom switchboard short circuit spark, need electrical repair today evening in Chinchwad.',
      label: 'Electrical Repair (English)',
    },
    {
      text: 'Need deep cleaning for living room and bathroom in Wakad this weekend morning.',
      label: 'Home Cleaning (English)',
    },
    {
      text: 'Split AC is not cooling and water is dripping in Hinjewadi, need servicing today afternoon.',
      label: 'AC Servicing (English)',
    },
  ],
  'hi-IN': [
    {
      text: 'रसोई के सिंक के नीचे पाइप से बहुत पानी बह रहा है, पिंपरी में तुरंत इमरजेंसी प्लंबर भेजो!',
      label: 'प्लंबिंग इमरजेंसी (हिन्दी)',
    },
    {
      text: 'घर की मुख्य वायरिंग में स्पार्क हो रहा है और बिजली चली गई है, चिंचवड में तत्काल इलेक्ट्रीशियन चाहिए।',
      label: 'इलेक्ट्रिकल रिपेयर (हिन्दी)',
    },
    {
      text: 'दिवाली के लिए पूरे फ्लैट की डीप क्लीनिंग करवानी है हिंजेवाड़ी में सुबह।',
      label: 'घर की सफाई (हिन्दी)',
    },
    {
      text: 'बेडरूम का एसी ठंडा नहीं कर रहा है, वाकड में आज शाम को एसी सर्विसिंग चाहिए।',
      label: 'एसी सर्विसिंग (हिन्दी)',
    },
  ],
  'mr-IN': [
    {
      text: 'किचन मधील पाईप फुटला आहे आणि भरपूर पाणी गळत आहे, पिंपरी मध्ये ताबडतोब प्लंबर पाठवा!',
      label: 'प्लंबिंग आणीबाणी (मराठी)',
    },
    {
      text: 'हॉलमधील मुख्य स्वीचबोर्ड जळाला आहे आणि वीज गेली आहे, निगडी मध्ये त्वरित इलेक्ट्रिशियन पाहिजे.',
      label: 'इलेक्ट्रिकल काम (मराठी)',
    },
    {
      text: 'वाकड येथील घरासाठी संडास व बाथरूमची संपूर्ण स्वच्छता आणि डीप क्लिनिंग सकाळी हवी आहे.',
      label: 'घर स्वच्छता (मराठी)',
    },
    {
      text: 'बाणेर मध्ये घरातील एसी कुलिंग करत नाही, आज संध्याकाळी एसी दुरुस्ती हवी आहे.',
      label: 'एसी सर्व्हिसिंग (मराठी)',
    },
  ],
};

// Utility to match ASCII keywords with word boundaries and non-ASCII via substring
function matchesKeyword(textLower, keyword) {
  const kw = keyword.toLowerCase();
  const isPureAscii = [...kw].every((ch) => ch.charCodeAt(0) <= 0x7f);
  if (isPureAscii && kw.length <= 4 && !kw.includes(' ')) {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    return regex.test(textLower);
  }
  return textLower.includes(kw);
}

const SERVICE_KEYWORDS = [
  {
    name: 'Plumbing Service',
    category: 'Plumbing',
    keywords: [
      // English / Hinglish / Minglish
      { term: 'plumb', weight: 3 },
      { term: 'plumber', weight: 4 },
      { term: 'pipe', weight: 3 },
      { term: 'leak', weight: 3 },
      { term: 'leaking', weight: 3 },
      { term: 'leakage', weight: 3 },
      { term: 'sink', weight: 2.5 },
      { term: 'tap', weight: 2.5 },
      { term: 'water', weight: 1.5 },
      { term: 'drain', weight: 3 },
      { term: 'toilet', weight: 3 },
      { term: 'flush', weight: 3 },
      { term: 'basin', weight: 2.5 },
      { term: 'overflow', weight: 2.5 },
      { term: 'nal', weight: 3 },
      { term: 'paani', weight: 1.8 },
      { term: 'pani', weight: 1.8 },
      // Hindi
      { term: 'प्लंबर', weight: 4 },
      { term: 'प्लंबिंग', weight: 4 },
      { term: 'नल', weight: 3 },
      { term: 'पाइप', weight: 3 },
      { term: 'पानी', weight: 1.8 },
      { term: 'बह रहा', weight: 2.5 },
      { term: 'लीक', weight: 3 },
      { term: 'गटर', weight: 3 },
      { term: 'सिंक', weight: 2.5 },
      { term: 'टॉयलेट', weight: 3 },
      // Marathi
      { term: 'नळ', weight: 3 },
      { term: 'पाईप', weight: 3 },
      { term: 'पाणी', weight: 1.8 },
      { term: 'गळती', weight: 3.5 },
      { term: 'गळत', weight: 3 },
      { term: 'फुटला', weight: 2.5 },
      { term: 'ड्रेनेज', weight: 3 },
    ],
  },
  {
    name: 'Electrical Repair',
    category: 'Electrical',
    keywords: [
      // English / Hinglish / Minglish
      { term: 'electric', weight: 3.5 },
      { term: 'electrician', weight: 4 },
      { term: 'wire', weight: 2.5 },
      { term: 'wiring', weight: 3 },
      { term: 'mcb', weight: 4 },
      { term: 'switch', weight: 3 },
      { term: 'switchboard', weight: 4 },
      { term: 'short circuit', weight: 4 },
      { term: 'spark', weight: 3.5 },
      { term: 'light', weight: 2 },
      { term: 'fan', weight: 2.5 },
      { term: 'current', weight: 2.5 },
      { term: 'power', weight: 2 },
      { term: 'fuse', weight: 3 },
      { term: 'socket', weight: 3 },
      { term: 'outlet', weight: 3 },
      { term: 'inverter', weight: 3 },
      { term: 'bijli', weight: 3.5 },
      { term: 'pankha', weight: 3 },
      // Hindi
      { term: 'इलेक्ट्रिशियन', weight: 4 },
      { term: 'इलेक्ट्रिक', weight: 3.5 },
      { term: 'वायरिंग', weight: 3.5 },
      { term: 'स्विच', weight: 3 },
      { term: 'स्विचबोर्ड', weight: 4 },
      { term: 'बिजली', weight: 3.5 },
      { term: 'शॉर्ट सर्किट', weight: 4 },
      { term: 'स्पार्क', weight: 3.5 },
      { term: 'करंट', weight: 3 },
      { term: 'पंखा', weight: 3 },
      // Marathi
      { term: 'स्वीचबोर्ड', weight: 4 },
      { term: 'स्वीच', weight: 3 },
      { term: 'वीज', weight: 3.5 },
      { term: 'वीज गेली', weight: 4 },
      { term: 'वायर', weight: 2.5 },
      { term: 'जळाला', weight: 2.5 },
      { term: 'दिवा', weight: 2 },
    ],
  },
  {
    name: 'Deep Home Cleaning',
    category: 'Cleaning',
    keywords: [
      // English / Hinglish / Minglish
      { term: 'clean', weight: 3 },
      { term: 'cleaning', weight: 3.5 },
      { term: 'deep clean', weight: 4 },
      { term: 'deep cleaning', weight: 4.5 },
      { term: 'mop', weight: 2.5 },
      { term: 'wash', weight: 1.5 },
      { term: 'dust', weight: 2.5 },
      { term: 'sanitiz', weight: 3 },
      { term: 'sweep', weight: 2.5 },
      { term: 'stain', weight: 2.5 },
      { term: 'grease', weight: 2.5 },
      { term: 'safai', weight: 3.5 },
      { term: 'swachata', weight: 3.5 },
      // Hindi
      { term: 'सफाई', weight: 4 },
      { term: 'क्लीनिंग', weight: 4 },
      { term: 'डीप क्लीनिंग', weight: 4.5 },
      { term: 'धुलाई', weight: 3 },
      { term: 'झाड़ू', weight: 3 },
      { term: 'पोछा', weight: 3 },
      // Marathi
      { term: 'स्वच्छता', weight: 4 },
      { term: 'क्लिनिंग', weight: 4 },
      { term: 'डीप क्लिनिंग', weight: 4.5 },
      { term: 'झाडलोट', weight: 3.5 },
      { term: 'धुणे', weight: 2.5 },
      { term: 'संडास व बाथरूम', weight: 3.5 },
    ],
  },
  {
    name: 'AC Servicing & Gas Check',
    category: 'Appliance Repair',
    keywords: [
      // English / Hinglish / Minglish
      { term: 'ac', weight: 4 },
      { term: 'a/c', weight: 4 },
      { term: 'air condition', weight: 4 },
      { term: 'cooling', weight: 3 },
      { term: 'refrigerant', weight: 3.5 },
      { term: 'gas refill', weight: 3.5 },
      { term: 'gas', weight: 2 },
      { term: 'fridge', weight: 3.5 },
      { term: 'refrigerator', weight: 3.5 },
      { term: 'washing machine', weight: 4 },
      { term: 'geyser', weight: 3.5 },
      { term: 'cooler', weight: 3 },
      { term: 'appliance', weight: 3 },
      { term: 'servicing', weight: 2.5 },
      { term: 'compressor', weight: 3.5 },
      // Hindi
      { term: 'एसी', weight: 4 },
      { term: 'ठंडा नहीं', weight: 3.5 },
      { term: 'फ्रिज', weight: 3.5 },
      { term: 'वॉशिंग मशीन', weight: 4 },
      { term: 'गीजर', weight: 3.5 },
      { term: 'कूलर', weight: 3 },
      { term: 'सर्विसिंग', weight: 2.5 },
      // Marathi
      { term: 'कुलिंग', weight: 3.5 },
      { term: 'फ्रीज', weight: 3.5 },
      { term: 'वॉशिंग', weight: 2.5 },
      { term: 'सर्व्हिसिंग', weight: 2.5 },
    ],
  },
  {
    name: 'Community Gardening',
    category: 'Gardening',
    keywords: [
      // English / Hinglish / Minglish
      { term: 'garden', weight: 4 },
      { term: 'gardening', weight: 4 },
      { term: 'lawn', weight: 3.5 },
      { term: 'plant', weight: 3 },
      { term: 'tree', weight: 2.5 },
      { term: 'grass', weight: 3 },
      { term: 'soil', weight: 2.5 },
      { term: 'prune', weight: 3 },
      { term: 'compost', weight: 3 },
      { term: 'mali', weight: 3.5 },
      // Hindi
      { term: 'बगीचा', weight: 4 },
      { term: 'गार्डन', weight: 4 },
      { term: 'पौधे', weight: 3.5 },
      { term: 'घास', weight: 3 },
      { term: 'माली', weight: 3.5 },
      // Marathi
      { term: 'बागकाम', weight: 4 },
      { term: 'बाग', weight: 3.5 },
      { term: 'झाडे', weight: 3.5 },
      { term: 'रोप', weight: 3 },
    ],
  },
  {
    name: 'Home Chef & Cooking',
    category: 'Cooking',
    keywords: [
      // English / Hinglish / Minglish
      { term: 'cook', weight: 3.5 },
      { term: 'cooking', weight: 4 },
      { term: 'chef', weight: 4 },
      { term: 'food', weight: 2.5 },
      { term: 'meal', weight: 3 },
      { term: 'dinner', weight: 2.5 },
      { term: 'lunch', weight: 2.5 },
      { term: 'breakfast', weight: 2.5 },
      { term: 'tiffin', weight: 3 },
      { term: 'roti', weight: 3 },
      { term: 'khana', weight: 3.5 },
      { term: 'swayampak', weight: 4 },
      // Hindi (note: intentionally omit standalone 'रसोई' so kitchen pipe/wiring issues don't misroute)
      { term: 'खाना', weight: 3.5 },
      { term: 'कुक', weight: 3.5 },
      { term: 'रोटी', weight: 3 },
      { term: 'भोजन', weight: 3.5 },
      { term: 'टिफिन', weight: 3 },
      { term: 'रसोइया', weight: 4 },
      // Marathi
      { term: 'स्वयंपाक', weight: 4 },
      { term: 'जेवण', weight: 3.5 },
      { term: 'आचारी', weight: 4 },
      { term: 'पोळी', weight: 3 },
    ],
  },
];

const NEIGHBORHOOD_ALIASES = [
  { key: 'Pimpri', aliases: ['pimpri', 'पिंपरी', 'पिंप्री', 'पिंपरी चिंचवड'] },
  { key: 'Chinchwad', aliases: ['chinchwad', 'चिंचवड', 'चिंचवाड़', 'चिंचवाड'] },
  { key: 'Nigdi', aliases: ['nigdi', 'pradhikaran', 'निगडी', 'निगड़ी', 'प्राधिकरण'] },
  { key: 'Hinjewadi', aliases: ['hinjewadi', 'hinjawadi', 'हिंजेवाड़ी', 'हिंजेवाडी', 'हिंजवडी', 'हिंजवाडी'] },
  { key: 'Wakad', aliases: ['wakad', 'वाकड', 'वाकड़'] },
  { key: 'Baner', aliases: ['baner', 'बाणेर', 'बनेर'] },
  { key: 'Kothrud', aliases: ['kothrud', 'कोथरूड', 'कोथरुड'] },
];

const EMERGENCY_KEYWORDS = [
  // English / Hinglish / Minglish
  'emergency', 'urgent', 'urgently', 'immediately', 'asap', 'danger', 'spark', 'sparking',
  'blast', 'shock', 'overflow', 'overflowing', 'fire', 'burning', 'burst', 'flood', 'leak',
  'leaking', 'right now', 'turant', 'jaldi', 'tabadtob',
  // Hindi
  'इमरजेंसी', 'तुरंत', 'तत्काल', 'आपातकालीन', 'खतरा', 'स्पार्क', 'बह रहा', 'जल्दी', 'फट', 'आग', 'जल',
  // Marathi
  'आणीबाणी', 'ताबडतोब', 'त्वरित', 'लगेच', 'धोका', 'गळत', 'फुटला', 'वीज गेली', 'जळाला', 'आग',
];

const TIME_HINTS = [
  { value: '09:30', labels: { 'en-IN': 'Morning (09:30)', 'hi-IN': 'सुबह (09:30)', 'mr-IN': 'सकाळी (09:30)' }, keywords: ['morning', 'am', 'सुबह', 'सकाळी', 'सकाळ'] },
  { value: '14:00', labels: { 'en-IN': 'Afternoon (14:00)', 'hi-IN': 'दोपहर (14:00)', 'mr-IN': 'दुपारी (14:00)' }, keywords: ['afternoon', 'noon', 'दोपहर', 'दुपारी', 'दुपार'] },
  { value: '18:30', labels: { 'en-IN': 'Evening (18:30)', 'hi-IN': 'शाम (18:30)', 'mr-IN': 'संध्याकाळी (18:30)' }, keywords: ['evening', 'tonight', 'शाम', 'संध्याकाळी', 'संध्याकाळ'] },
  { value: '20:30', labels: { 'en-IN': 'Night (20:30)', 'hi-IN': 'रात (20:30)', 'mr-IN': 'रात्री (20:30)' }, keywords: ['night', 'रात', 'रात्री'] },
];

/**
 * Natural Language Processing intent parser for household gig requests across English, Hindi, and Marathi.
 */
export function parseVoiceBookingIntent(transcript, language = 'en-IN') {
  const cleaned = (transcript || '').trim();
  const textLower = cleaned.toLowerCase();

  if (!cleaned) {
    return null;
  }

  // 1. Detect Urgency / Emergency
  const matchedEmergencyTerms = EMERGENCY_KEYWORDS.filter((keyword) =>
    matchesKeyword(textLower, keyword)
  );
  const isEmergency = matchedEmergencyTerms.length > 0;

  // 2. Weighted Service Scoring across all 6 categories
  let bestMatch = {
    name: 'Electrical Repair',
    category: 'Electrical',
    score: 0,
    matchedCount: 0,
  };
  let secondBestScore = 0;

  for (const service of SERVICE_KEYWORDS) {
    let score = 0;
    let matchedCount = 0;
    for (const entry of service.keywords) {
      if (matchesKeyword(textLower, entry.term)) {
        score += entry.weight;
        matchedCount += 1;
      }
    }

    if (score > bestMatch.score) {
      secondBestScore = bestMatch.score;
      bestMatch = {
        name: service.name,
        category: service.category,
        score,
        matchedCount,
      };
    } else if (score > secondBestScore) {
      secondBestScore = score;
    }
  }

  // 3. Detect Locality across English, Hindi, and Marathi
  let detectedNeighborhood = 'Pimpri';
  let neighborhoodDetected = false;
  for (const place of NEIGHBORHOOD_ALIASES) {
    if (place.aliases.some((alias) => matchesKeyword(textLower, alias))) {
      detectedNeighborhood = place.key;
      neighborhoodDetected = true;
      break;
    }
  }

  // 4. Detect Preferred Time Hint
  let preferredTime = isEmergency ? '09:00' : null;
  let preferredTimeLabel = null;
  if (isEmergency) {
    const now = new Date();
    const minutes = Math.ceil((now.getMinutes() + 15) / 15) * 15;
    const adj = new Date(now);
    adj.setMinutes(minutes, 0, 0);
    const hh = String(adj.getHours()).padStart(2, '0');
    const mm = String(adj.getMinutes()).padStart(2, '0');
    preferredTime = `${hh}:${mm}`;
    preferredTimeLabel =
      language === 'hi-IN'
        ? `तुरंत (~${preferredTime})`
        : language === 'mr-IN'
        ? `ताबडतोब (~${preferredTime})`
        : `Immediate (~${preferredTime})`;
  } else {
    for (const hint of TIME_HINTS) {
      if (hint.keywords.some((kw) => matchesKeyword(textLower, kw))) {
        preferredTime = hint.value;
        preferredTimeLabel = hint.labels[language] || hint.labels['en-IN'];
        break;
      }
    }
  }

  // 5. Dynamic Confidence Score based on actual keyword evidence
  let confidence = 0.52;
  if (bestMatch.score > 0) {
    const marginBonus = Math.min(0.14, Math.max(0, (bestMatch.score - secondBestScore) * 0.03));
    const matchBonus = Math.min(0.24, bestMatch.score * 0.045);
    const contextBonus = (neighborhoodDetected ? 0.05 : 0) + (isEmergency ? 0.03 : 0);
    confidence = Math.min(0.98, 0.56 + matchBonus + marginBonus + contextBonus);
  }

  return {
    rawTranscript: cleaned,
    serviceName: bestMatch.name,
    serviceCategory: bestMatch.category,
    isEmergency,
    neighborhood: detectedNeighborhood,
    neighborhoodDetected,
    preferredTime,
    preferredTimeLabel,
    cleanedDescription: cleaned,
    confidence: Math.round(confidence * 100) / 100,
    hasServiceMatch: bestMatch.score > 0,
    language,
  };
}

/**
 * Browser Text-to-Speech helper for reading prompts and confirmation summaries in EN / HI / MR.
 */
export function speakText(text, langCode = 'en-IN', callbacks = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
    callbacks.onError?.();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCode;
    utterance.rate = langCode === 'en-IN' ? 0.98 : 0.95;

    const voices = window.speechSynthesis.getVoices();
    const langPrefix = langCode.split('-')[0].toLowerCase();
    const exactVoice = voices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase());
    const prefixVoice = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (exactVoice || prefixVoice) {
      utterance.voice = exactVoice || prefixVoice;
    }

    utterance.onstart = () => callbacks.onStart?.();
    utterance.onend = () => callbacks.onEnd?.();
    utterance.onerror = () => callbacks.onError?.();

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    callbacks.onError?.();
    return false;
  }
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore cancellation failures
    }
  }
}
