import { erpStore } from './erpStore.js';

export const attendanceService = {
  // Student self-attendance
  getStudentAttendance(studentId) {
    const student = erpStore.getStudentById(studentId);
    if (!student) {
      return { success: false, error: 'Student not found' };
    }
    return {
      success: true,
      studentId: student.id,
      name: student.name,
      class: student.class,
      overallAttendance: student.overallAttendance,
      presentDays: student.presentDays,
      absentDays: student.absentDays,
      totalDays: student.totalDays,
      subjectAttendance: student.subjectAttendance,
      lastMonthAttendance: student.lastMonthAttendance,
      recentAbsences: student.recentAbsences
    };
  },

  // Student lowest subject attendance
  getLowestSubjectAttendance(studentId) {
    const student = erpStore.getStudentById(studentId);
    if (!student) {
      return { success: false, error: 'Student not found' };
    }
    const subjects = Object.entries(student.subjectAttendance);
    if (subjects.length === 0) return { success: false, error: 'No subjects found' };

    subjects.sort((a, b) => a[1] - b[1]);
    const lowest = subjects[0];

    return {
      success: true,
      studentName: student.name,
      lowestSubject: lowest[0],
      lowestPercentage: lowest[1],
      allSubjects: student.subjectAttendance
    };
  },

  // Parent querying child attendance
  getChildAttendance(parentId, childIdentifier) {
    const myChildren = erpStore.getStudentsByParentId(parentId);
    if (myChildren.length === 0) {
      return { success: false, error: 'No children associated with this parent account' };
    }

    let targetChild = null;
    if (childIdentifier) {
      const lower = childIdentifier.toLowerCase();
      targetChild = myChildren.find(c => 
        c.name.toLowerCase().includes(lower) || c.id.toLowerCase() === lower
      );
    } else {
      // Default to first child if only 1 child exists
      targetChild = myChildren[0];
    }

    if (!targetChild) {
      return {
        success: false,
        error: `Child '${childIdentifier}' is not registered under your parent account.`,
        accessibleChildren: myChildren.map(c => c.name)
      };
    }

    return {
      success: true,
      studentId: targetChild.id,
      name: targetChild.name,
      class: targetChild.class,
      overallAttendance: targetChild.overallAttendance,
      presentDays: targetChild.presentDays,
      absentDays: targetChild.absentDays,
      totalDays: targetChild.totalDays,
      lastMonthAttendance: targetChild.lastMonthAttendance,
      recentAbsences: targetChild.recentAbsences,
      subjectAttendance: targetChild.subjectAttendance,
      classTeacherName: targetChild.classTeacherName
    };
  },

  // Teacher marking attendance
  markAttendance(teacherId, studentIdentifier, status, date = '2026-08-20') {
    const teacher = erpStore.getTeacherById(teacherId);
    if (!teacher) {
      return { success: false, error: 'Teacher authorization failed' };
    }

    // Resolve student
    let student = erpStore.getStudentById(studentIdentifier);
    if (!student) {
      student = erpStore.getStudentByName(studentIdentifier);
    }

    if (!student) {
      return { success: false, error: `Student '${studentIdentifier}' not found in school records.` };
    }

    // Check teacher permission for student's class
    if (!teacher.assignedClasses.includes(student.class)) {
      return {
        success: false,
        error: `Permission Denied: Teacher ${teacher.name} is not assigned to Class ${student.class} (Assigned classes: ${teacher.assignedClasses.join(', ')})`
      };
    }

    const result = erpStore.markStudentAttendance(student.id, status, date);
    return {
      success: true,
      teacherName: teacher.name,
      ...result
    };
  },

  // Principal school-wide attendance
  getSchoolAnalytics() {
    return {
      success: true,
      analytics: erpStore.getSchoolAnalytics()
    };
  }
};
