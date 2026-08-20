// Multi-Turn Conversational Memory & Context Tracker

class MemoryManager {
  constructor() {
    // Map of userId -> SessionContext
    this.sessions = new Map();
  }

  getSession(userId, role) {
    if (!this.sessions.has(userId)) {
      this.sessions.set(userId, {
        userId,
        role,
        currentChild: null,
        currentChildId: null,
        currentSubject: null,
        lastTopic: null,
        lastIntent: null,
        lastEntities: {},
        pendingEscalation: null,
        history: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }
    const session = this.sessions.get(userId);
    if (role && session.role !== role) {
      session.role = role;
    }
    return session;
  }

  addMessage(userId, role, sender, text, meta = {}) {
    const session = this.getSession(userId, role);
    session.history.push({
      sender,
      text,
      timestamp: new Date().toISOString(),
      ...meta
    });
    // Keep last 25 turns for memory efficiency
    if (session.history.length > 25) {
      session.history.shift();
    }
    session.updatedAt = new Date().toISOString();
  }

  updateContext(userId, role, updates = {}) {
    const session = this.getSession(userId, role);
    Object.assign(session, updates);
    session.updatedAt = new Date().toISOString();
    return session;
  }

  clearSession(userId) {
    this.sessions.delete(userId);
  }
}

export const memoryManager = new MemoryManager();
