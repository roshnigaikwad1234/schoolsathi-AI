// Multilingual Detection and Dreamy Conversational Hinglish/Hindi/English Engine

export const SUPPORTED_LANGUAGES = {
  en: { code: 'en', name: 'English', native: 'English' },
  hi: { code: 'hi', name: 'Hindi & Hinglish', native: 'हिन्दी / Hinglish' },
  mr: { code: 'mr', name: 'Marathi', native: 'मराठी' },
  bn: { code: 'bn', name: 'Bengali', native: 'বাংলা' },
  ta: { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
  te: { code: 'te', name: 'Telugu', native: 'తెలుగు' },
  gu: { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી' },
  pa: { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  kn: { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
  ml: { code: 'ml', name: 'Malayalam', native: 'മലയാളം' },
  ur: { code: 'ur', name: 'Urdu', native: 'اردو' }
};

export const detectLanguage = (text) => {
  if (!text) return 'en';

  if (/[\u0900-\u097F]/.test(text)) {
    if (/(माझी|आहे|नाही|कशी|मुलाची|मुलीची|शिक्षक)/i.test(text)) return 'mr';
    return 'hi';
  }
  if (/[\u0980-\u09FF]/.test(text)) return 'bn';
  if (/[\u0A00-\u0A7F]/.test(text)) return 'pa';
  if (/[\u0A80-\u0AFF]/.test(text)) return 'gu';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te';
  if (/[\u0C80-\u0CFF]/.test(text)) return 'kn';
  if (/[\u0D00-\u0D7F]/.test(text)) return 'ml';
  if (/[\u0600-\u06FF]/.test(text)) return 'ur';

  const lower = text.toLowerCase();
  if (/(kitni|meri|mera|bete|beti|hajiri|kya|hai|batao|bata de|karo|lagao|kaisi|bhai|yaar|bol|janana|chahata)/i.test(lower)) {
    return 'hi';
  }
  if (/(kiti|majha|majhi|ahe|sang)/i.test(lower)) {
    return 'mr';
  }

  return 'en';
};

// Dreamy, Fun, Super Conversational Character Responses
export const LOCALIZED_RESPONSES = {
  childAttendance: {
    en: (name, att, present, total) => 
      `Hello! I checked Rahul's record for you — ${name}'s attendance is rocking at ${att}% (${present} days attended out of ${total} total school days)! Everything is looking solid and on track. Anything else you'd like to check about his studies or teachers?`,
    hi: (name, att, present, total) => 
      `नमस्ते जी! मैंने राहुल का पूरा रिकॉर्ड चेक किया — ${name} की कुल अटेंडेंस अभी ${att}% चल रही है (${total} में से पूरे ${present} दिन उपस्थित)! सब कुछ एकदम बढ़िया चल रहा है। क्या आप उनके किसी विषय या टीचर से बात करना चाहते हैं?`,
    mr: (name, att, present, total) => 
      `नमस्कार! मी तपासले आहे — ${name} ची उपस्थिती ${att}% आहे (${total} दिवसांपैकी ${present} दिवस उपस्थित). सर्व काही मस्त चालू आहे!`,
    bn: (name, att, present, total) => 
      `হ্যালো! আমি চেক করেছি — ${name}-এর মোট উপস্থিতি ${att}% (${total} দিনের মধ্যে ${present} দিন উপস্থিত)। দারুণ চলছে!`,
    ta: (name, att, present, total) => 
      `வணக்கம்! ${name} இன் வருகைப்பதிவு ${att}% ஆகும் (${total} நாட்களில் ${present} நாட்கள்). மிக நன்று!`,
    te: (name, att, present, total) => 
      `నమస్కారం! ${name} మొత్తం హాజరు ${att}% (${total} రోజులలో ${present} రోజులు హాజరు). చాలా బాగుంది!`,
    gu: (name, att, present, total) => 
      `નમસ્તે! ${name} ની કુલ હાજરી ${att}% છે (${total} દિવસોમાંથી ${present} દિવસ હાજર). ખૂબ જ સરસ!`,
    pa: (name, att, present, total) => 
      `ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ${name} ਦੀ ਕੁੱਲ ਹਾਜ਼ਰੀ ${att}% ਹੈ (${total} ਦਿਨਾਂ ਵਿੱਚੋਂ ${present} ਦਿਨ ਹਾਜ਼ਰ)। ਸ਼ਾਨਦਾਰ!`,
    kn: (name, att, present, total) => 
      `ನಮಸ್ಕಾರ! ${name} ಒಟ್ಟು ಹಾಜರಾತಿ ${att}% ಆಗಿದೆ (${total} ದಿನಗಳಲ್ಲಿ ${present} ದಿನಗಳು ಹಾಜರು).`,
    ml: (name, att, present, total) => 
      `ഹലോ! ${name} ന്റെ ആകെ ഹാജർ ${att}% ആണ് (${total} ൽ ${present} ദിവസം). അഭിനന്ദനങ്ങൾ!`,
    ur: (name, att, present, total) => 
      `ہیلو! ${name} کی کل حاضری ${att}% ہے (${total} میں سے ${present} دن حاضر)۔ بہت خوب!`
  },
  studentAttendance: {
    en: (name, att, present, total) => 
      `Hey ${name} buddy! 🎉 Super news — your attendance is rocking at ${att}%! You've crushed ${present} out of ${total} days, so you're easily safe above the 75% mark! Keep this awesome momentum going!`,
    hi: (name, att, present, total) => 
      `अरे ${name} भाई! 🎉 बोल क्या जानना चाहता है? तेरी कुल अटेंडेंस अभी ${att}% चल रही है (136 में से पूरे ${present} दिन हाजिर)! 75% की तो कोई टेंशन ही नहीं है, बस ऐसे ही मस्त पढ़ाई चालू रख!`,
    mr: (name, att, present, total) => 
      `अरे ${name}! जबरदस्त बातमी — तुमची एकूण उपस्थिती ${att}% आहे (${total} पैकी ${present} दिवस). असेच पुढे जात राहा!`,
    bn: (name, att, present, total) => 
      `হ্যালো ${name}! দারুণ খবর — তোমার উপস্থিতি ${att}% (${total} দিনের মধ্যে ${present} দিন)। চালিয়ে যাও!`,
    ta: (name, att, present, total) => 
      `வணக்கம் ${name}! உங்கள் வருகைப்பதிவு ${att}% ஆகும் (${total} நாட்களில் ${present} நாட்கள்). மிக நன்று!`,
    te: (name, att, present, total) => 
      `హలో ${name}! మీ హాజరు ప్రస్తుతం ${att}% (${total} రోజులలో ${present} రోజులు). చాలా బాగుంది!`,
    gu: (name, att, present, total) => 
      `નમસ્તે ${name}! તમારી હાજરી ${att}% છે (${total} માંથી ${present} દિવસ). ખૂબ જ સરસ!`,
    pa: (name, att, present, total) => 
      `ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ${name}! ਤੁਹਾਡੀ ਹਾਜ਼ਰੀ ${att}% ਹੈ (${total} ਵਿੱਚੋਂ ${present} ਦਿਨ)। ਸ਼ਾਨਦਾਰ!`,
    kn: (name, att, present, total) => 
      `ಹಲೋ ${name}! ನಿಮ್ಮ ಹಾಜರಾತಿ ${att}% ಆಗಿದೆ (${total} ದಿನಗಳಲ್ಲಿ ${present} ದಿನಗಳು).`,
    ml: (name, att, present, total) => 
      `ഹലോ ${name}! നിങ്ങളുടെ ഹാജർ ${att}% ആണ് (${total} ൽ ${present} ദിവസം).`,
    ur: (name, att, present, total) => 
      `ہیلو ${name}! آپ کی کل حاضری ${att}% ہے (${total} میں से ${present} دن)۔ بہت خوب!`
  },
  lowestSubject: {
    en: (subj, pct) => 
      `Taking a close look at all your subjects: your lowest attendance right now is in ${subj} at ${pct}%. No panic, you're still well above 75%, but attending the next couple of classes will keep your grade top notch!`,
    hi: (subj, pct) => 
      `भाई अगर सब्जेक्ट वाइज देखें, तो सबसे कम अटेंडेंस अभी ${subj} में ${pct}% है। घबराने की कोई बात नहीं है, तू 75% से काफी ऊपर है, बस अगली 2-3 क्लास अटेंड कर लेगा तो यह भी 90% पार हो जाएगी!`
  },
  teacherMarkSuccess: {
    en: (name, status, date) => 
      `Boom! Done teacher! I have officially marked ${name} as ${status.toUpperCase()} for ${date} in the School ERP database. Register is fully updated!`,
    hi: (name, status, date) => 
      `एकदम डन! मैंने स्कूल रिकॉर्ड में ${name} को ${date} के लिए ${status === 'absent' ? 'अनुपस्थित (Absent)' : 'उपस्थित (Present)'} मार्क कर दिया है। क्लास रजिस्टर अपडेट हो गया है!`
  },
  principalAnalytics: {
    en: (overall, today, def) => 
      `Greetings Principal! Here's your high-level executive pulse: School-wide attendance is currently ${overall}%, with today tracking at ${today}%. We have ${def} attendance alerts currently being monitored.`,
    hi: (overall, today, def) => 
      `नमस्कार प्रधानाचार्य जी! स्कूल का ओवरऑल सीन बहुत बढ़िया है — कुल अटेंडेंस ${overall}% है और आज ${today}% उपस्थिति रही है। अभी ${def} छात्रों पर अटेंडेंस अलर्ट मॉनिटर हो रहा है।`
  },
  escalationSuccess: {
    en: (ticketId, target) => 
      `All set! I have dispatched a direct consultation ticket for you with ${target}. Your ticket reference is #${ticketId}. The school coordinator will reach out to you shortly!`,
    hi: (ticketId, target) => 
      `बिलकुल हो गया! मैंने ${target} के साथ आपकी सीधी बात के लिए कॉल रिक्वेस्ट सबमिट कर दी है। आपका टिकट नंबर #${ticketId} है। स्कूल टीम जल्द ही आपसे संपर्क करेगी!`
  },
  permissionDenied: {
    en: (reason) => `Security Alert: Access not permitted. ${reason}`,
    hi: (reason) => `सुरक्षा अलर्ट: अनुमति नहीं है। ${reason}`
  }
};
