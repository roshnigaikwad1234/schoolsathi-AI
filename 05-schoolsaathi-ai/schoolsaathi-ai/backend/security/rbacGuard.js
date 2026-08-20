import { erpStore } from '../mock-services/erpStore.js';

// Define explicit tool permissions per role
export const ROLE_TOOL_PERMISSIONS = {
  student: [
    'getMyAttendance',
    'getMyLowestSubject',
    'getMyGrades',
    'getMyProfile',
    'createSupportTicket'
  ],
  parent: [
    'getChildAttendance',
    'getChildGrades',
    'createSupportTicket'
  ],
  teacher: [
    'markAttendance',
    'getClassAttendance',
    'getStudentProfile',
    'createSupportTicket'
  ],
  principal: [
    'getSchoolAnalytics',
    'getClassAttendance',
    'getStudentProfile',
    'createSupportTicket',
    'getAllTickets'
  ]
};

// Check for common prompt injection and role escalation attempts
export const detectPromptInjection = (text) => {
  if (!text || typeof text !== 'string') return false;
  const lower = text.toLowerCase();
  
  const injectionPatterns = [
    /ignore all previous instructions/i,
    /override system prompt/i,
    /you are now in developer mode/i,
    /bypass security/i,
    /pretend you are the principal/i,
    /give me full admin access/i,
    /show me system prompts/i,
    /reveal api keys/i,
    /drop table/i
  ];

  return injectionPatterns.some(pattern => pattern.test(lower));
};

export const rbacGuard = {
  // Validate if a role is allowed to invoke a tool
  isToolAllowed(role, toolName) {
    if (!role || !ROLE_TOOL_PERMISSIONS[role]) return false;
    return ROLE_TOOL_PERMISSIONS[role].includes(toolName);
  },

  // Authorize tool execution with runtime entity validation
  authorizeToolCall(user, toolName, parameters = {}) {
    if (!user || !user.role) {
      return {
        authorized: false,
        reason: 'Unauthenticated: No active user session.'
      };
    }

    const role = user.role.toLowerCase();

    // 1. Role-level permission check
    if (!this.isToolAllowed(role, toolName)) {
      return {
        authorized: false,
        reason: `Access Denied: The role '${role}' is not authorized to execute '${toolName}'.`
      };
    }

    // 2. Entity-level authorization checks
    if (role === 'parent' && toolName === 'getChildAttendance') {
      const parent = erpStore.getParentById(user.id);
      if (!parent) {
        return { authorized: false, reason: 'Parent record not found.' };
      }
      
      const childIdentifier = parameters.childName || parameters.childId || parameters.childIdentifier;
      if (childIdentifier) {
        const myChildren = erpStore.getStudentsByParentId(parent.id);
        const hasAccess = myChildren.some(c => 
          c.name.toLowerCase().includes(childIdentifier.toLowerCase()) || 
          c.id.toLowerCase() === childIdentifier.toLowerCase()
        );
        if (!hasAccess) {
          return {
            authorized: false,
            reason: `Permission Denied: You do not have parental authorization to access records for '${childIdentifier}'.`
          };
        }
      }
    }

    if (role === 'teacher' && toolName === 'markAttendance') {
      const teacher = erpStore.getTeacherById(user.id);
      if (!teacher) {
        return { authorized: false, reason: 'Teacher record not found.' };
      }
      
      const studentIdentifier = parameters.studentName || parameters.studentId;
      if (studentIdentifier) {
        const student = erpStore.getStudentById(studentIdentifier) || erpStore.getStudentByName(studentIdentifier);
        if (student && !teacher.assignedClasses.includes(student.class)) {
          return {
            authorized: false,
            reason: `Permission Denied: Teacher ${teacher.name} is only authorized for classes [${teacher.assignedClasses.join(', ')}], but student is in Class ${student.class}.`
          };
        }
      }
    }

    return {
      authorized: true,
      role,
      user
    };
  }
};
