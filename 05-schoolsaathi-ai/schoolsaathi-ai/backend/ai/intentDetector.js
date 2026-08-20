// Intent Detection & Entity Extraction Engine for SchoolSaathi AI

export const INTENTS = {
  GET_MY_ATTENDANCE: 'GET_MY_ATTENDANCE',
  GET_LOWEST_SUBJECT: 'GET_LOWEST_SUBJECT',
  GET_MY_GRADES: 'GET_MY_GRADES',
  GET_CHILD_ATTENDANCE: 'GET_CHILD_ATTENDANCE',
  GET_CHILD_LAST_MONTH: 'GET_CHILD_LAST_MONTH',
  GET_CHILD_GRADES: 'GET_CHILD_GRADES',
  MARK_ATTENDANCE: 'MARK_ATTENDANCE',
  GET_CLASS_ATTENDANCE: 'GET_CLASS_ATTENDANCE',
  GET_SCHOOL_ANALYTICS: 'GET_SCHOOL_ANALYTICS',
  ESCALATE_TO_TEACHER: 'ESCALATE_TO_TEACHER',
  ESCALATE_TO_MANAGEMENT: 'ESCALATE_TO_MANAGEMENT',
  CONFIRM_ESCALATION: 'CONFIRM_ESCALATION',
  GREETING: 'GREETING',
  HELP: 'HELP',
  UNKNOWN: 'UNKNOWN'
};

// Known student names in school for entity extraction
const KNOWN_STUDENTS = ['rahul', 'priya', 'aarav', 'ananya', 'rahul sharma', 'priya patel', 'aarav mehta', 'ananya sharma'];

export const extractEntities = (text, context = {}) => {
  const lower = text.toLowerCase();
  const entities = {};

  // Extract student / child name
  for (const name of KNOWN_STUDENTS) {
    if (lower.includes(name)) {
      entities.studentName = name.charAt(0).toUpperCase() + name.slice(1);
      break;
    }
  }

  // If follow-up mentions "what about" with a new name
  if (!entities.studentName && context.currentChild) {
    entities.studentName = context.currentChild;
  }

  // Extract attendance status for teacher action
  if (lower.includes('absent') || lower.includes('गैरहाजिर') || lower.includes('अनुपस्थित')) {
    entities.status = 'absent';
  } else if (lower.includes('present') || lower.includes('हाजिर') || lower.includes('उपस्थित')) {
    entities.status = 'present';
  }

  // Extract time period
  if (lower.includes('last month') || lower.includes('पिछले महीने') || lower.includes('गेल्या महिन्यात') || lower.includes('গত মাসে')) {
    entities.timeframe = 'last_month';
  } else if (lower.includes('today') || lower.includes('आज') || lower.includes('आजचा')) {
    entities.timeframe = 'today';
  }

  // Extract class name (e.g. 10-A, 9-B)
  const classMatch = lower.match(/(10-a|9-b|6-c|class 10|class 9|class 6)/i);
  if (classMatch) {
    entities.className = classMatch[0].toUpperCase().replace('CLASS ', '');
  }

  return entities;
};

export const detectIntent = (text, userRole = 'student', context = {}) => {
  if (!text) return { intent: INTENTS.UNKNOWN, entities: {} };
  const lower = text.toLowerCase().trim();
  const entities = extractEntities(text, context);

  // 1. Escalation confirmations
  if (context.pendingEscalation && /^(yes|yeah|sure|confirm|please|ha|haan|yep|ok|okay|हाँ|होय|হ্যাঁ|சரி|సరే|yes.*submit|please submit)/i.test(lower)) {
    return { intent: INTENTS.CONFIRM_ESCALATION, entities };
  }

  // 2. Direct Escalation Requests
  if (/(talk.*teacher|contact.*teacher|connect.*teacher|speak.*teacher|call.*teacher|reach.*teacher|शिक्षक.*बात|टीचर.*बात|talk.*principal|contact.*principal|call.*principal)/i.test(lower)) {
    if (/(principal|management|प्रिंसिपल|मैनेजमेंट)/i.test(lower)) {
      return { intent: INTENTS.ESCALATE_TO_MANAGEMENT, entities };
    }
    return { intent: INTENTS.ESCALATE_TO_TEACHER, entities };
  }
  if (/(contact management|talk to principal|escalate|school management|प्रिंसिपल से बात|मैनेजमेंट)/i.test(lower)) {
    return { intent: INTENTS.ESCALATE_TO_MANAGEMENT, entities };
  }

  // 3. Teacher Action: Mark attendance
  if (userRole === 'teacher' && /(mark|absent|present|हाजिरी|mark.*absent|mark.*present)/i.test(lower) && entities.status) {
    return { intent: INTENTS.MARK_ATTENDANCE, entities };
  }

  // 4. Principal / Management queries
  if (/(overall attendance|school attendance|school analytics|total attendance|school statistics|स्कूल की कुल|एकूण उपस्थिती|সামগ্রিক উপস্থিতি)/i.test(lower)) {
    return { intent: INTENTS.GET_SCHOOL_ANALYTICS, entities };
  }

  // 5. Lowest Subject Query (Student)
  if (/(lowest|least|worst|weakest|kam|sabse kam|सर्वात कमी|সবচেয়ে কম)/i.test(lower) && /(subject|attendance|विषय)/i.test(lower)) {
    return { intent: INTENTS.GET_LOWEST_SUBJECT, entities };
  }

  // 6. Follow-up "What about last month?" / "What about last month's attendance?"
  if (/(what about|and|aur|आणि|আর|पिछले महीने|last month)/i.test(lower) && entities.timeframe === 'last_month') {
    return { intent: INTENTS.GET_CHILD_LAST_MONTH, entities };
  }

  // 7. Grades / Academic report
  if (/(grade|marks|result|score|report card|अंक|गुण|ফলাফল)/i.test(lower)) {
    if (userRole === 'parent' || entities.studentName) {
      return { intent: INTENTS.GET_CHILD_GRADES, entities };
    }
    return { intent: INTENTS.GET_MY_GRADES, entities };
  }

  // 8. Parent child attendance queries
  if ((userRole === 'parent' && /(attendance|हाजिरी|उपस्थिती|उपस्थिति|উপস্থিতি|வருகை|హాజరు|absent|present|record|how is|how much|status|kitni)/i.test(lower)) || 
      (/(child|bete|beti|rahul|priya|aarav|ananya|मुलाची|मुलीची|छेলের|মেয়ের)/i.test(lower) && /(attendance|हाजिरी|उपस्थिती|उपस्थिति|উপস্থিতি|வருகை|హాజరు)/i.test(lower))) {
    return { intent: INTENTS.GET_CHILD_ATTENDANCE, entities };
  }

  // 9. Student self-attendance queries
  if (/(my attendance|attendance kitni|meri attendance|attendance|हाजिरी|माझी उपस्थिती|আমার উপস্থিতি|என் வருகை|నా హాజరు)/i.test(lower)) {
    if (userRole === 'student') return { intent: INTENTS.GET_MY_ATTENDANCE, entities };
    if (userRole === 'parent') return { intent: INTENTS.GET_CHILD_ATTENDANCE, entities };
    if (userRole === 'principal') return { intent: INTENTS.GET_SCHOOL_ANALYTICS, entities };
  }

  // 10. Teacher class roster query
  if (userRole === 'teacher' && /(class|roster|all students|who is absent|वर्ग|कक्षा)/i.test(lower)) {
    return { intent: INTENTS.GET_CLASS_ATTENDANCE, entities };
  }

  // 11. Greetings
  if (/^(hi|hello|hey|namaste|good morning|good afternoon|good evening|pranam|নমস্কার|வணக்கம்|నమస్కారం|سلام)/i.test(lower)) {
    return { intent: INTENTS.GREETING, entities };
  }

  // 12. Help
  if (/(help|what can you do|features|kya kar sakte ho|मदत|সাহায্য)/i.test(lower)) {
    return { intent: INTENTS.HELP, entities };
  }

  return { intent: INTENTS.UNKNOWN, entities };
};
