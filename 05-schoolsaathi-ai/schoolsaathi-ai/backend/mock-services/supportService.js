import { erpStore } from './erpStore.js';

export const supportService = {
  createEscalation({ requestedBy, requestedById, userRole, targetRole, targetName, studentName, reason }) {
    const ticket = erpStore.createSupportTicket({
      requestedBy,
      requestedById,
      userRole,
      targetRole,
      targetName,
      studentName,
      reason
    });

    return {
      success: true,
      ticket,
      message: `Call/Meeting request successfully created with ticket reference ${ticket.requestId}.`
    };
  },

  getAllTickets() {
    return {
      success: true,
      tickets: erpStore.getSupportTickets()
    };
  }
};
