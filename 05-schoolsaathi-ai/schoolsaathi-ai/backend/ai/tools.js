import { attendanceService } from '../mock-services/attendanceService.js';
import { studentService } from '../mock-services/studentService.js';
import { supportService } from '../mock-services/supportService.js';
import { rbacGuard } from '../security/rbacGuard.js';
import { erpStore } from '../mock-services/erpStore.js';

export const TOOLS = {
  // Student self-attendance
  getMyAttendance: {
    name: 'getMyAttendance',
    description: 'Fetch the authenticated student attendance breakdown and metrics',
    handler: async (user, params) => {
      const auth = rbacGuard.authorizeToolCall(user, 'getMyAttendance', params);
      if (!auth.authorized) return { success: false, error: auth.reason };
      return attendanceService.getStudentAttendance(user.id);
    }
  },

  // Student lowest subject
  getMyLowestSubject: {
    name: 'getMyLowestSubject',
    description: 'Find subject where student has lowest attendance',
    handler: async (user, params) => {
      const auth = rbacGuard.authorizeToolCall(user, 'getMyLowestSubject', params);
      if (!auth.authorized) return { success: false, error: auth.reason };
      return attendanceService.getLowestSubjectAttendance(user.id);
    }
  },

  // Student grades
  getMyGrades: {
    name: 'getMyGrades',
    description: 'Fetch student exam results and subject scores',
    handler: async (user, params) => {
      const auth = rbacGuard.authorizeToolCall(user, 'getMyGrades', params);
      if (!auth.authorized) return { success: false, error: auth.reason };
      return studentService.getAcademicGrades(user.id);
    }
  },

  // Parent child attendance
  getChildAttendance: {
    name: 'getChildAttendance',
    description: 'Fetch attendance metrics for a specific child of the authenticated parent',
    handler: async (user, params) => {
      const auth = rbacGuard.authorizeToolCall(user, 'getChildAttendance', params);
      if (!auth.authorized) return { success: false, error: auth.reason };
      return attendanceService.getChildAttendance(user.id, params.childName || params.childIdentifier);
    }
  },

  // Parent child grades
  getChildGrades: {
    name: 'getChildGrades',
    description: 'Fetch exam scores and report card for parent child',
    handler: async (user, params) => {
      const auth = rbacGuard.authorizeToolCall(user, 'getChildGrades', params);
      if (!auth.authorized) return { success: false, error: auth.reason };
      return studentService.getChildAcademicSummary(user.id, params.childName || params.childIdentifier);
    }
  },

  // Teacher marking attendance
  markAttendance: {
    name: 'markAttendance',
    description: 'Mark a student present or absent in the school ERP database',
    handler: async (user, params) => {
      const auth = rbacGuard.authorizeToolCall(user, 'markAttendance', params);
      if (!auth.authorized) return { success: false, error: auth.reason };
      return attendanceService.markAttendance(
        user.id,
        params.studentName || params.studentIdentifier,
        params.status || 'absent',
        params.date || '2026-08-20'
      );
    }
  },

  // Teacher get class roster
  getClassAttendance: {
    name: 'getClassAttendance',
    description: 'Get class attendance sheet and summary',
    handler: async (user, params) => {
      const auth = rbacGuard.authorizeToolCall(user, 'getClassAttendance', params);
      if (!auth.authorized) return { success: false, error: auth.reason };
      const className = params.className || (user.assignedClasses ? user.assignedClasses[0] : '10-A');
      const students = erpStore.getStudentsByClass(className);
      return {
        success: true,
        className,
        studentCount: students.length,
        students: students.map(s => ({
          id: s.id,
          name: s.name,
          rollNo: s.rollNo,
          attendance: s.overallAttendance,
          recentAbsences: s.recentAbsences
        }))
      };
    }
  },

  // Principal school-wide analytics
  getSchoolAnalytics: {
    name: 'getSchoolAnalytics',
    description: 'Retrieve institutional attendance metrics, grade breakdown, and defaulters count',
    handler: async (user, params) => {
      const auth = rbacGuard.authorizeToolCall(user, 'getSchoolAnalytics', params);
      if (!auth.authorized) return { success: false, error: auth.reason };
      return attendanceService.getSchoolAnalytics();
    }
  },

  // Human Escalation / Support Ticket
  createSupportTicket: {
    name: 'createSupportTicket',
    description: 'Create an official human handover ticket (Talk to Teacher / Contact Management)',
    handler: async (user, params) => {
      const auth = rbacGuard.authorizeToolCall(user, 'createSupportTicket', params);
      if (!auth.authorized) return { success: false, error: auth.reason };
      return supportService.createEscalation({
        requestedBy: user.name,
        requestedById: user.id,
        userRole: user.role,
        targetRole: params.targetRole || 'Teacher',
        targetName: params.targetName,
        studentName: params.studentName,
        reason: params.reason
      });
    }
  },

  // Get tickets for Principal
  getAllTickets: {
    name: 'getAllTickets',
    description: 'Retrieve all school support and escalation tickets',
    handler: async (user, params) => {
      const auth = rbacGuard.authorizeToolCall(user, 'getAllTickets', params);
      if (!auth.authorized) return { success: false, error: auth.reason };
      return supportService.getAllTickets();
    }
  }
};

export const executeTool = async (toolName, user, params) => {
  const tool = TOOLS[toolName];
  if (!tool) {
    return { success: false, error: `Tool '${toolName}' does not exist.` };
  }
  return await tool.handler(user, params);
};
