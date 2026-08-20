import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { authMiddleware, requireAuth, generateToken, DEMO_USERS } from './security/authMiddleware.js';
import { aiOrchestrator } from './ai/aiOrchestrator.js';
import { memoryManager } from './ai/memoryManager.js';
import { erpStore } from './mock-services/erpStore.js';
import { attendanceService } from './mock-services/attendanceService.js';
import { studentService } from './mock-services/studentService.js';
import { supportService } from './mock-services/supportService.js';
import { SUPPORTED_LANGUAGES } from './ai/multilingual.js';
import { setRuntimeApiKey, getRuntimeApiKey } from './ai/llmClient.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(authMiddleware);

// Serve static frontend files for the ecosystem
const staticRoot = path.join(__dirname, '..', '..', '..');
app.use('/ecosystem', express.static(path.join(staticRoot, 'ecosystem-hub')));
app.use('/student', express.static(path.join(staticRoot, '01-student-repository', 'student-portal')));
app.use('/parent', express.static(path.join(staticRoot, '02-parent-repository', 'parent-portal')));
app.use('/management', express.static(path.join(staticRoot, '03-management-repository', 'management-portal')));
app.use('/staff', express.static(path.join(staticRoot, '04-staff-repository', 'staff-portal')));
app.use('/ai-hub', express.static(path.join(staticRoot, '05-schoolsaathi-ai', 'schoolsaathi-ai', 'frontend')));

// Root redirect to ecosystem hub
app.get('/', (req, res) => {
  res.redirect('/ecosystem');
});

// ==========================================
// 1. AUTHENTICATION & ROLE SWITCHER
// ==========================================
app.post('/api/auth/login', (req, res) => {
  const { role = 'student', userId } = req.body;
  
  let targetUser = DEMO_USERS[role];
  if (userId) {
    if (userId.startsWith('S')) {
      const s = erpStore.getStudentById(userId);
      if (s) targetUser = { id: s.id, name: s.name, role: 'student', class: s.class, rollNo: s.rollNo };
    } else if (userId.startsWith('P')) {
      const p = erpStore.getParentById(userId);
      if (p) targetUser = { id: p.id, name: p.name, role: 'parent', childrenIds: p.childrenIds };
    } else if (userId.startsWith('T')) {
      const t = erpStore.getTeacherById(userId);
      if (t) targetUser = { id: t.id, name: t.name, role: 'teacher', assignedClasses: t.assignedClasses };
    }
  }

  if (!targetUser) {
    return res.status(404).json({ success: false, error: 'User profile not found' });
  }

  const token = generateToken(targetUser);
  return res.json({
    success: true,
    token,
    user: targetUser
  });
});

app.get('/api/auth/current-user', (req, res) => {
  res.json({
    success: true,
    user: req.user || DEMO_USERS.student
  });
});

// ==========================================
// 2. SCHOOLSAATHI AI ENGINE ENDPOINTS
// ==========================================
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message, role, selectedLanguage } = req.body;
    const activeUser = req.user || (role ? DEMO_USERS[role] : DEMO_USERS.student);

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ success: false, error: 'Message text is required' });
    }

    const aiResponse = await aiOrchestrator.processMessage({
      user: activeUser,
      message,
      selectedLanguage
    });

    res.json({
      success: true,
      ...aiResponse
    });
  } catch (error) {
    console.error('AI Processing Error:', error);
    res.status(500).json({
      success: false,
      error: 'An internal error occurred in the SchoolSaathi AI engine.'
    });
  }
});

app.get('/api/ai/history', (req, res) => {
  const user = req.user || DEMO_USERS.student;
  const session = memoryManager.getSession(user.id, user.role);
  res.json({
    success: true,
    session
  });
});

app.post('/api/ai/reset-memory', (req, res) => {
  const user = req.user || DEMO_USERS.student;
  memoryManager.clearSession(user.id);
  res.json({ success: true, message: 'Session context cleared.' });
});

app.get('/api/ai/languages', (req, res) => {
  res.json({ success: true, languages: SUPPORTED_LANGUAGES });
});

app.post('/api/ai/set-api-key', (req, res) => {
  const { apiKey, provider = 'gemini' } = req.body;
  setRuntimeApiKey(apiKey, provider);
  res.json({ success: true, message: 'API key configured successfully.', provider });
});

app.get('/api/ai/api-key-status', (req, res) => {
  res.json({ success: true, ...getRuntimeApiKey() });
});

// ==========================================
// 3. MOCK SCHOOL ERP APIs
// ==========================================
// Student APIs
app.get('/api/student/me', requireAuth, (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ success: false, error: 'Access restricted to student accounts' });
  }
  const attendance = attendanceService.getStudentAttendance(req.user.id);
  const profile = studentService.getStudentProfile(req.user.id);
  res.json({ success: true, profile: profile.student, attendance });
});

// Parent APIs
app.get('/api/parent/children', requireAuth, (req, res) => {
  if (req.user.role !== 'parent') {
    return res.status(403).json({ success: false, error: 'Access restricted to parent accounts' });
  }
  const children = erpStore.getStudentsByParentId(req.user.id);
  res.json({ success: true, children });
});

app.get('/api/parent/child/:identifier', requireAuth, (req, res) => {
  if (req.user.role !== 'parent') {
    return res.status(403).json({ success: false, error: 'Access restricted to parent accounts' });
  }
  const childData = attendanceService.getChildAttendance(req.user.id, req.params.identifier);
  if (!childData.success) {
    return res.status(403).json(childData);
  }
  res.json(childData);
});

// Teacher APIs
app.get('/api/teacher/classes', requireAuth, (req, res) => {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ success: false, error: 'Access restricted to teacher accounts' });
  }
  const teacher = erpStore.getTeacherById(req.user.id);
  const classesData = (teacher.assignedClasses || ['10-A']).map(cName => ({
    className: cName,
    students: erpStore.getStudentsByClass(cName)
  }));
  res.json({ success: true, teacher, classes: classesData });
});

app.post('/api/teacher/attendance', requireAuth, (req, res) => {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ success: false, error: 'Access restricted to teacher accounts' });
  }
  const { studentIdentifier, status, date } = req.body;
  const result = attendanceService.markAttendance(req.user.id, studentIdentifier, status, date);
  if (!result.success) {
    return res.status(400).json(result);
  }
  res.json(result);
});

// Principal / Management APIs
app.get('/api/management/analytics', requireAuth, (req, res) => {
  if (req.user.role !== 'principal') {
    return res.status(403).json({ success: false, error: 'Access restricted to School Management' });
  }
  res.json(attendanceService.getSchoolAnalytics());
});

// Support / Escalation APIs
app.get('/api/support/tickets', (req, res) => {
  res.json(supportService.getAllTickets());
});

app.post('/api/support/escalate', requireAuth, (req, res) => {
  const { targetRole, targetName, studentName, reason } = req.body;
  const result = supportService.createEscalation({
    requestedBy: req.user.name,
    requestedById: req.user.id,
    userRole: req.user.role,
    targetRole,
    targetName,
    studentName,
    reason
  });
  res.json(result);
});

// Database state reset (for testing)
app.post('/api/erp/reset', (req, res) => {
  erpStore.reset();
  res.json({ success: true, message: 'Mock ERP database reset to clean seed state.' });
});

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(` 🏫 School ERP Ecosystem & SchoolSaathi AI Server `);
  console.log(` Running on: http://localhost:${PORT} `);
  console.log(` Portal Ecosystem Hub: http://localhost:${PORT}/ecosystem `);
  console.log(` Student Portal:       http://localhost:${PORT}/student `);
  console.log(` Parent Portal:        http://localhost:${PORT}/parent `);
  console.log(` Staff/Teacher Portal: http://localhost:${PORT}/staff `);
  console.log(` Management Portal:    http://localhost:${PORT}/management `);
  console.log(` SchoolSaathi AI Hub:  http://localhost:${PORT}/ai-hub `);
  console.log(`====================================================`);
});
