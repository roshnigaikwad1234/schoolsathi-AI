import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const seedPath = path.join(__dirname, '..', 'mock-db', 'seedData.json');

class ERPStore {
  constructor() {
    this.data = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
  }

  reset() {
    this.data = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
  }

  // Student queries
  getStudentById(id) {
    return this.data.students.find(s => s.id.toLowerCase() === id.toLowerCase());
  }

  getStudentByName(name) {
    if (!name) return null;
    const lower = name.toLowerCase().trim();
    return this.data.students.find(s => 
      s.name.toLowerCase().includes(lower) || lower.includes(s.name.toLowerCase().split(' ')[0])
    );
  }

  getStudentsByParentId(parentId) {
    const parent = this.data.parents.find(p => p.id.toLowerCase() === parentId.toLowerCase());
    if (!parent) return [];
    return this.data.students.filter(s => parent.childrenIds.includes(s.id));
  }

  getStudentsByClass(className) {
    return this.data.students.filter(s => s.class.toLowerCase() === className.toLowerCase());
  }

  // Parent queries
  getParentById(id) {
    return this.data.parents.find(p => p.id.toLowerCase() === id.toLowerCase());
  }

  // Teacher queries
  getTeacherById(id) {
    return this.data.teachers.find(t => t.id.toLowerCase() === id.toLowerCase());
  }

  // Management / Principal queries
  getSchoolAnalytics() {
    return {
      schoolInfo: this.data.schoolInfo,
      stats: this.data.management[0].schoolStats,
      classes: Object.keys(this.data.classes).map(cName => {
        const cls = this.data.classes[cName];
        const students = this.getStudentsByClass(cName);
        const avgAtt = students.length > 0
          ? (students.reduce((sum, s) => sum + s.overallAttendance, 0) / students.length).toFixed(1)
          : 0;
        return {
          className: cName,
          teacher: cls.classTeacher,
          room: cls.room,
          studentCount: students.length,
          avgAttendance: parseFloat(avgAtt)
        };
      })
    };
  }

  // Attendance Actions
  markStudentAttendance(studentId, status, date = '2026-08-20') {
    const student = this.getStudentById(studentId);
    if (!student) {
      throw new Error(`Student ${studentId} not found`);
    }

    if (!this.data.dailyAttendanceLogs[date]) {
      this.data.dailyAttendanceLogs[date] = {};
    }
    this.data.dailyAttendanceLogs[date][student.id] = status;

    if (status === 'absent') {
      if (!student.recentAbsences.includes(date)) {
        student.recentAbsences.unshift(date);
        student.absentDays += 1;
        student.presentDays = Math.max(0, student.presentDays - 1);
        student.overallAttendance = parseFloat(((student.presentDays / student.totalDays) * 100).toFixed(1));
      }
    } else if (status === 'present') {
      const idx = student.recentAbsences.indexOf(date);
      if (idx !== -1) {
        student.recentAbsences.splice(idx, 1);
        student.absentDays = Math.max(0, student.absentDays - 1);
        student.presentDays += 1;
        student.overallAttendance = parseFloat(((student.presentDays / student.totalDays) * 100).toFixed(1));
      }
    }

    return {
      success: true,
      studentId: student.id,
      studentName: student.name,
      class: student.class,
      date,
      status,
      updatedOverallAttendance: student.overallAttendance,
      timestamp: new Date().toISOString()
    };
  }

  // Support / Escalation Actions
  createSupportTicket({ requestedBy, requestedById, userRole, targetRole, targetName, studentName, reason }) {
    const nextNum = 1000 + this.data.supportTickets.length + 1;
    const ticketId = `REQ-${nextNum}`;
    const newTicket = {
      requestId: ticketId,
      type: targetRole === 'Teacher' ? 'Teacher Call Request' : 'Management Escalation',
      requestedBy: `${requestedBy} (${requestedById})`,
      userRole,
      targetRole,
      targetName: targetName || (targetRole === 'Teacher' ? 'Class Teacher' : 'Principal Dr. Anirudh Roy'),
      studentName: studentName || 'N/A',
      reason: reason || 'Parent requested direct contact through SchoolSaathi AI',
      status: 'Submitted & Queued',
      createdAt: new Date().toISOString()
    };

    this.data.supportTickets.unshift(newTicket);
    return newTicket;
  }

  getSupportTickets() {
    return this.data.supportTickets;
  }
}

export const erpStore = new ERPStore();
