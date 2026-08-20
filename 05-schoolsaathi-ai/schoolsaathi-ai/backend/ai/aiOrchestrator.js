import { detectIntent, INTENTS } from './intentDetector.js';
import { executeTool } from './tools.js';
import { memoryManager } from './memoryManager.js';
import { detectLanguage, LOCALIZED_RESPONSES, SUPPORTED_LANGUAGES } from './multilingual.js';
import { getPersonaForRole } from './personas.js';
import { detectPromptInjection } from '../security/rbacGuard.js';
import { erpStore } from '../mock-services/erpStore.js';
import { generateLLMResponse } from './llmClient.js';

export class AIOrchestrator {
  async processMessage({ user, message, selectedLanguage }) {
    const role = user?.role || 'student';
    const userId = user?.id || 'GUEST';
    const session = memoryManager.getSession(userId, role);
    const lang = selectedLanguage || detectLanguage(message);

    // 1. Security Check: Prompt Injection
    if (detectPromptInjection(message)) {
      const warning = lang === 'hi'
        ? 'सुरक्षा चेतावनी: अनधिकृत निर्देश का पता चला है। अनुरोध अस्वीकार किया गया।'
        : 'Security Alert: Prompt injection or unauthorized instruction attempt detected. Request blocked.';
      memoryManager.addMessage(userId, role, 'user', message);
      memoryManager.addMessage(userId, role, 'assistant', warning, { securityAlert: true });
      return {
        reply: warning,
        role,
        intent: 'SECURITY_ALERT',
        language: lang,
        toolCalled: null,
        toolResult: null
      };
    }

    // Record user message into memory
    memoryManager.addMessage(userId, role, 'user', message);

    // 2. Intent Detection
    const { intent, entities } = detectIntent(message, role, session);

    let reply = '';
    let toolCalled = null;
    let toolResult = null;
    let actionConfirmed = false;

    // 3. Execution Pipeline according to Intent & Role
    switch (intent) {
      case INTENTS.GET_MY_ATTENDANCE: {
        toolCalled = 'getMyAttendance';
        toolResult = await executeTool(toolCalled, user, {});
        if (toolResult.success) {
          const templater = LOCALIZED_RESPONSES.studentAttendance[lang] || LOCALIZED_RESPONSES.studentAttendance.en;
          reply = templater(toolResult.name, toolResult.overallAttendance, toolResult.presentDays, toolResult.totalDays);
          memoryManager.updateContext(userId, role, { lastTopic: 'attendance' });
        } else {
          reply = toolResult.error;
        }
        break;
      }

      case INTENTS.GET_LOWEST_SUBJECT: {
        toolCalled = 'getMyLowestSubject';
        toolResult = await executeTool(toolCalled, user, {});
        if (toolResult.success) {
          const templater = LOCALIZED_RESPONSES.lowestSubject[lang] || LOCALIZED_RESPONSES.lowestSubject.en;
          reply = templater(toolResult.lowestSubject, toolResult.lowestPercentage);
          memoryManager.updateContext(userId, role, { lastTopic: 'lowest_subject', currentSubject: toolResult.lowestSubject });
        } else {
          reply = toolResult.error;
        }
        break;
      }

      case INTENTS.GET_MY_GRADES: {
        toolCalled = 'getMyGrades';
        toolResult = await executeTool(toolCalled, user, {});
        if (toolResult.success) {
          const midterm = toolResult.examResults.Midterm;
          reply = lang === 'hi'
            ? `शानदार! आपके मिडटर्म एग्जाम में कुल ${midterm.Percentage}% अंक आए हैं! मैथ्स में ${midterm.Mathematics}%, साइंस में ${midterm.Science}%, इंग्लिश में ${midterm.English}%, और हिंदी में ${midterm.Hindi}% स्कोर रहा है। बहुत बढ़िया प्रदर्शन!`
            : `Here is your midterm score card, ${toolResult.studentName}! You achieved an overall aggregate of ${midterm.Percentage}%. Subject breakdown: Math (${midterm.Mathematics}%), Science (${midterm.Science}%), English (${midterm.English}%), Hindi (${midterm.Hindi}%). Keep up the great work!`;
          memoryManager.updateContext(userId, role, { lastTopic: 'grades' });
        } else {
          reply = toolResult.error;
        }
        break;
      }

      case INTENTS.GET_CHILD_ATTENDANCE: {
        const childName = entities.studentName || session.currentChild || 'Rahul';
        toolCalled = 'getChildAttendance';
        toolResult = await executeTool(toolCalled, user, { childName });
        if (toolResult.success) {
          const templater = LOCALIZED_RESPONSES.childAttendance[lang] || LOCALIZED_RESPONSES.childAttendance.en;
          reply = templater(toolResult.name, toolResult.overallAttendance, toolResult.presentDays, toolResult.totalDays);
          memoryManager.updateContext(userId, role, {
            currentChild: toolResult.name,
            currentChildId: toolResult.studentId,
            lastTopic: 'child_attendance'
          });
        } else {
          reply = toolResult.error;
        }
        break;
      }

      case INTENTS.GET_CHILD_LAST_MONTH: {
        const childName = session.currentChild || entities.studentName || 'Rahul';
        toolCalled = 'getChildAttendance';
        toolResult = await executeTool(toolCalled, user, { childName });
        if (toolResult.success) {
          reply = lang === 'hi'
            ? `पिछले महीने (Last Month) का रिकॉर्ड देखें तो ${toolResult.name} की उपस्थिति ${toolResult.lastMonthAttendance}% रही थी। उपस्थिति में लगातार अच्छा सुधार देखा गया है!`
            : `Checking the previous month's record: ${toolResult.name}'s attendance was recorded at ${toolResult.lastMonthAttendance}%. Consistent attendance throughout the term!`;
        } else {
          reply = toolResult.error;
        }
        break;
      }

      case INTENTS.GET_CHILD_GRADES: {
        const childName = entities.studentName || session.currentChild || 'Rahul';
        toolCalled = 'getChildGrades';
        toolResult = await executeTool(toolCalled, user, { childName });
        if (toolResult.success) {
          const res = toolResult.examResults.Midterm;
          reply = lang === 'hi'
            ? `मिडटर्म रिजल्ट: ${toolResult.childName} (कक्षा ${toolResult.class}) ने कुल ${res.Percentage}% अंक प्राप्त किए हैं। उनकी क्लास टीचर ${toolResult.classTeacher} उनके प्रयास से काफी संतुष्ट हैं।`
            : `Here is the academic report for ${toolResult.childName} (Class ${toolResult.class}): Overall Midterm aggregate is ${res.Percentage}%. Class Teacher: ${toolResult.classTeacher}.`;
        } else {
          reply = toolResult.error;
        }
        break;
      }

      case INTENTS.MARK_ATTENDANCE: {
        const studentName = entities.studentName || 'Rahul';
        const status = entities.status || 'absent';
        toolCalled = 'markAttendance';
        toolResult = await executeTool(toolCalled, user, { studentName, status });
        if (toolResult.success) {
          actionConfirmed = true;
          const templater = LOCALIZED_RESPONSES.teacherMarkSuccess[lang] || LOCALIZED_RESPONSES.teacherMarkSuccess.en;
          reply = templater(toolResult.studentName, toolResult.status, toolResult.date);
        } else {
          reply = toolResult.error;
        }
        break;
      }

      case INTENTS.GET_CLASS_ATTENDANCE: {
        toolCalled = 'getClassAttendance';
        toolResult = await executeTool(toolCalled, user, { className: entities.className });
        if (toolResult.success) {
          const absentToday = toolResult.students.filter(s => s.recentAbsences && s.recentAbsences.includes('2026-08-20'));
          reply = `Class ${toolResult.className} Roster (${toolResult.studentCount} students enrolled). ${absentToday.length > 0 ? `Marked absent today: ${absentToday.map(s => s.name).join(', ')}.` : 'All students currently marked present for today.'}`;
        } else {
          reply = toolResult.error;
        }
        break;
      }

      case INTENTS.GET_SCHOOL_ANALYTICS: {
        toolCalled = 'getSchoolAnalytics';
        toolResult = await executeTool(toolCalled, user, {});
        if (toolResult.success) {
          const stats = toolResult.analytics.stats;
          const templater = LOCALIZED_RESPONSES.principalAnalytics[lang] || LOCALIZED_RESPONSES.principalAnalytics.en;
          reply = templater(stats.overallAttendance, stats.todayAttendance, stats.defaultersCount);
        } else {
          reply = toolResult.error;
        }
        break;
      }

      case INTENTS.ESCALATE_TO_TEACHER: {
        const studentName = session.currentChild || entities.studentName || 'Rahul Sharma';
        const student = erpStore.getStudentByName(studentName) || erpStore.getStudentById('S001');
        const teacherName = student ? student.classTeacherName : 'Mrs. Sunita Sharma';
        
        session.pendingEscalation = {
          targetRole: 'Teacher',
          targetName: teacherName,
          studentName: student ? student.name : 'Rahul Sharma',
          reason: 'Parent initiated direct teacher consultation via SchoolSaathi AI'
        };

        reply = lang === 'hi'
          ? `निश्चय ही। क्या आप चाहते हैं कि मैं ${teacherName} (${studentName} की कक्षा अध्यापिका) के साथ आपका कॉल अनुरोध (Call Request) सबमिट करूँ?`
          : `Certainly. Would you like me to submit a call consultation request with ${teacherName} (${studentName}'s Class Teacher)? Please say 'Yes' to confirm.`;
        break;
      }

      case INTENTS.ESCALATE_TO_MANAGEMENT: {
        session.pendingEscalation = {
          targetRole: 'Principal',
          targetName: 'Dr. Anirudh Roy (Principal)',
          studentName: session.currentChild || 'N/A',
          reason: 'Escalation requested for administrative review'
        };

        reply = lang === 'hi'
          ? `बिल्कुल। क्या आप प्रधानाचार्य कार्यालय (Principal's Office) के साथ आधिकारिक अनुरोध दर्ज करना चाहते हैं? पुष्टि के लिए 'हाँ' कहें।`
          : `Of course. Would you like me to create an official escalation ticket with the Principal's Office (Dr. Anirudh Roy)? Please reply 'Yes' to confirm.`;
        break;
      }

      case INTENTS.CONFIRM_ESCALATION: {
        if (session.pendingEscalation) {
          toolCalled = 'createSupportTicket';
          toolResult = await executeTool(toolCalled, user, session.pendingEscalation);
          if (toolResult.success) {
            actionConfirmed = true;
            const templater = LOCALIZED_RESPONSES.escalationSuccess[lang] || LOCALIZED_RESPONSES.escalationSuccess.en;
            reply = templater(toolResult.ticket.requestId, session.pendingEscalation.targetName);
            session.pendingEscalation = null;
          } else {
            reply = toolResult.error;
          }
        } else {
          reply = "I don't have a pending request awaiting confirmation. How else may I assist you?";
        }
        break;
      }

      case INTENTS.GREETING: {
        const persona = getPersonaForRole(role);
        reply = persona.welcomeMessage(user?.name);
        break;
      }

      case INTENTS.HELP: {
        if (role === 'parent') {
          reply = `As a Parent, you can ask me: \n• "How much attendance does Rahul have?"\n• "What about last month?"\n• "Show me Rahul's midterm grades"\n• "I want to talk to Rahul's teacher" (Escalation)`;
        } else if (role === 'teacher') {
          reply = `As a Teacher, you can instruct me: \n• "Mark Rahul absent today" (Direct Action)\n• "Show Class 10-A attendance roster"\n• "Check attendance records"`;
        } else if (role === 'principal') {
          reply = `As Principal, you can ask me: \n• "What is the overall school attendance?"\n• "Show class-wise attendance statistics"\n• "View all active escalation requests"`;
        } else {
          reply = `As a Student, you can ask me: \n• "What is my attendance?"\n• "Which subject has my lowest attendance?"\n• "Show my exam grades"`;
        }
        break;
      }

      default: {
        reply = lang === 'hi'
          ? `माफ़ कीजिये, मैं इस प्रश्न को पूरी तरह समझ नहीं सका। आप अपनी उपस्थिति, विषय अंक, या शिक्षक से संपर्क के बारे में पूछ सकते हैं।`
          : `I didn't quite catch that. You can ask about attendance metrics, subject breakdown, or request teacher escalation.`;
      }
    }

    // Optional LLM enhancement if API key is provided
    const persona = getPersonaForRole(role);
    const llmReply = await generateLLMResponse({
      user,
      message,
      toolData: toolResult || { intent, executed: !!toolCalled },
      persona,
      language: lang
    });
    if (llmReply) {
      reply = llmReply;
    }

    // Record AI reply into session history
    memoryManager.addMessage(userId, role, 'assistant', reply, {
      toolCalled,
      intent,
      actionConfirmed
    });

    return {
      reply,
      role,
      intent,
      language: lang,
      toolCalled,
      toolResult,
      actionConfirmed,
      context: {
        currentChild: session.currentChild,
        currentSubject: session.currentSubject,
        lastTopic: session.lastTopic,
        pendingEscalation: session.pendingEscalation ? true : false
      }
    };
  }
}

export const aiOrchestrator = new AIOrchestrator();
