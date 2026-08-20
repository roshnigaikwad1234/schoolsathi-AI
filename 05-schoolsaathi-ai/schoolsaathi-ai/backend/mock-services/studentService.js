import { erpStore } from './erpStore.js';

export const studentService = {
  getStudentProfile(studentId) {
    const student = erpStore.getStudentById(studentId);
    if (!student) return { success: false, error: 'Student not found' };
    return {
      success: true,
      student
    };
  },

  getAcademicGrades(studentId) {
    const student = erpStore.getStudentById(studentId);
    if (!student) return { success: false, error: 'Student not found' };
    return {
      success: true,
      studentName: student.name,
      class: student.class,
      examResults: student.examResults
    };
  },

  getChildAcademicSummary(parentId, childIdentifier) {
    const myChildren = erpStore.getStudentsByParentId(parentId);
    if (myChildren.length === 0) {
      return { success: false, error: 'No children found for this parent' };
    }
    let child = childIdentifier ? myChildren.find(c => c.name.toLowerCase().includes(childIdentifier.toLowerCase()) || c.id === childIdentifier) : myChildren[0];
    if (!child) return { success: false, error: `Child ${childIdentifier} not found under your account` };
    return {
      success: true,
      childName: child.name,
      class: child.class,
      examResults: child.examResults,
      classTeacher: child.classTeacherName
    };
  }
};
