// WhatsApp Deep-Link Integration helpers for Sahayog Cooperative

export const SAHAYOG_WHATSAPP_NUMBER = '912027424000';
export const SAHAYOG_WHATSAPP_DISPLAY = '+91 20 2742 4000';

export function sanitizePhoneDigits(phone = '') {
  return String(phone).replace(/\D/g, '');
}

export function buildWhatsAppUrl(message = '', targetPhone = SAHAYOG_WHATSAPP_NUMBER) {
  const digits = sanitizePhoneDigits(targetPhone) || SAHAYOG_WHATSAPP_NUMBER;
  const encoded = encodeURIComponent(String(message).trim());
  return `https://wa.me/${digits}${encoded ? `?text=${encoded}` : ''}`;
}

const LANG_LABEL = {
  en: 'English',
  hi: 'हिन्दी (Hindi)',
  mr: 'मराठी (Marathi)',
};

export function buildGeneralWhatsAppMessage(lang = 'en') {
  if (lang === 'mr') {
    return 'नमस्कार सहयोग हेल्पडेस्क, मला घरगुती सेवा किंवा सहकारी नोंदणीबाबत माहिती हवी आहे.';
  }
  if (lang === 'hi') {
    return 'नमस्ते सहयोग हेल्पडेस्क, मुझे घरेलू सेवाओं या सहकारी पंजीकरण के बारे में जानकारी चाहिए।';
  }
  return 'Namaste Sahayog Helpdesk, I would like assistance with cooperative household services.';
}

export function buildServiceWhatsAppMessage({ serviceName, category, basePrice, lang = 'en' }) {
  if (lang === 'mr') {
    return `नमस्कार सहयोग, मला "${serviceName}" (${category}) सेवा बुक करायची आहे.\nमूळ दर: ₹${basePrice}\nकृपया उपलब्ध तंत्रज्ञ आणि वेळेबाबत माहिती द्या.`;
  }
  if (lang === 'hi') {
    return `नमस्ते सहयोग, मुझे "${serviceName}" (${category}) सेवा बुक करनी है।\nमूल दर: ₹${basePrice}\nकृपया उपलब्ध तकनीशियन और समय की जानकारी दें।`;
  }
  return `Namaste Sahayog, I would like to book "${serviceName}" (${category}).\nStandard base rate: ₹${basePrice}\nPlease share technician availability and ETA.`;
}

export function buildContactWhatsAppMessage({
  refId,
  name,
  phone,
  email,
  ward,
  topic,
  channel,
  message,
  lang = 'en',
}) {
  const langName = LANG_LABEL[lang] || 'English';

  if (lang === 'mr') {
    return [
      `नमस्कार सहयोग प्रभाग कार्यालय${refId ? ` (संदर्भ: ${refId})` : ''}`,
      name ? `नाव: ${name}` : '',
      phone ? `फोन: ${phone}` : '',
      email ? `ईमेल: ${email}` : '',
      ward ? `प्रभाग: ${ward}` : '',
      topic ? `विषय: ${topic}` : '',
      channel ? `पसंतीचा संपर्क: ${channel}` : '',
      `भाषा: ${langName}`,
      message ? `संदेश: ${message}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (lang === 'hi') {
    return [
      `नमस्ते सहयोग वार्ड कार्यालय${refId ? ` (संदर्भ: ${refId})` : ''}`,
      name ? `नाम: ${name}` : '',
      phone ? `फोन: ${phone}` : '',
      email ? `ईमेल: ${email}` : '',
      ward ? `वार्ड: ${ward}` : '',
      topic ? `विषय: ${topic}` : '',
      channel ? `पसंदीदा माध्यम: ${channel}` : '',
      `भाषा: ${langName}`,
      message ? `संदेश: ${message}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    `Namaste Sahayog Ward Desk${refId ? ` (Ref: ${refId})` : ''}`,
    name ? `Name: ${name}` : '',
    phone ? `Phone: ${phone}` : '',
    email ? `Email: ${email}` : '',
    ward ? `Ward: ${ward}` : '',
    topic ? `Topic: ${topic}` : '',
    channel ? `Preferred reply: ${channel}` : '',
    `Language: ${langName}`,
    message ? `Message: ${message}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildBookingSupportWhatsAppMessage({ bookingId, serviceName, workerName, lang = 'en' }) {
  if (lang === 'mr') {
    return `नमस्कार सहयोग हेल्पडेस्क, मला माझ्या बुकिंगबद्दल मदत हवी आहे.\nसंदर्भ: ${bookingId || 'N/A'}\nसेवा: ${serviceName}\nतंत्रज्ञ: ${workerName}`;
  }
  if (lang === 'hi') {
    return `नमस्ते सहयोग हेल्पडेस्क, मुझे अपनी बुकिंग के लिए सहायता चाहिए।\nसंदर्भ: ${bookingId || 'N/A'}\nसेवा: ${serviceName}\nतकनीशियन: ${workerName}`;
  }
  return `Namaste Sahayog Helpdesk, I need help with my booking.\nRef: ${bookingId || 'N/A'}\nService: ${serviceName}\nTechnician: ${workerName}`;
}
