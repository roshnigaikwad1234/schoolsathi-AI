import jwt from 'jsonwebtoken';
import { erpStore } from '../mock-services/erpStore.js';

const JWT_SECRET = process.env.JWT_SECRET || 'schoolsaathi-secret-key-2026-supersecure';

// Mock user catalog for fast role switching & authentic tokens
export const DEMO_USERS = {
  student: {
    id: 'S001',
    name: 'Rahul Sharma',
    role: 'student',
    class: '10-A',
    rollNo: 15
  },
  parent: {
    id: 'P001',
    name: 'Mr. Ramesh Sharma',
    role: 'parent',
    childrenIds: ['S001', 'S004']
  },
  teacher: {
    id: 'T001',
    name: 'Mrs. Sunita Sharma',
    role: 'teacher',
    assignedClasses: ['10-A', '10-B'],
    isClassTeacherOf: '10-A'
  },
  principal: {
    id: 'M001',
    name: 'Dr. Anirudh Roy',
    role: 'principal',
    school: 'Delhi Public Model School'
  }
};

export const generateToken = (userPayload) => {
  return jwt.sign(userPayload, JWT_SECRET, { expiresIn: '7d' });
};

export const authMiddleware = (req, res, next) => {
  // Check authorization header or x-user-id / x-user-role headers
  const authHeader = req.headers.authorization;
  const directUserId = req.headers['x-user-id'];
  const directUserRole = req.headers['x-user-role'];

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      return next();
    } catch (err) {
      return res.status(401).json({ success: false, error: 'Invalid or expired token' });
    }
  }

  // Fallback to direct role headers for simple client switching
  if (directUserRole && DEMO_USERS[directUserRole]) {
    req.user = DEMO_USERS[directUserRole];
    return next();
  }

  if (directUserId) {
    if (directUserId.startsWith('S')) {
      const student = erpStore.getStudentById(directUserId);
      if (student) {
        req.user = { id: student.id, name: student.name, role: 'student', class: student.class };
        return next();
      }
    } else if (directUserId.startsWith('P')) {
      const parent = erpStore.getParentById(directUserId);
      if (parent) {
        req.user = { id: parent.id, name: parent.name, role: 'parent', childrenIds: parent.childrenIds };
        return next();
      }
    } else if (directUserId.startsWith('T')) {
      const teacher = erpStore.getTeacherById(directUserId);
      if (teacher) {
        req.user = { id: teacher.id, name: teacher.name, role: 'teacher', assignedClasses: teacher.assignedClasses };
        return next();
      }
    } else if (directUserId.startsWith('M')) {
      req.user = DEMO_USERS.principal;
      return next();
    }
  }

  // Default guest/anonymous rejected for protected operations
  req.user = null;
  next();
};

export const requireAuth = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required. Please log in with a valid School ERP account.'
    });
  }
  next();
};
