# 02. Parent Repository (`parent-portal`)

Part of the **School ERP Ecosystem & SchoolSaathi AI**.

## Overview
Provides the Parent Portal for Delhi Public Model School. Parents (e.g., Mr. Ramesh Sharma) can:
- Switch between registered children (Rahul Sharma - Class 10-A, Ananya Sharma - Class 6-C)
- View attendance trends and recent absence logs
- Check midterm grades and class teacher contact hours
- Embedded **SchoolSaathi Family AI** (Caring & Patient Persona).

## AI Use Cases Supported
- *"How much attendance does Rahul have?"* / *"Mere bete Rahul ki attendance kitni hai?"* -> Returns verified child attendance.
- *"What about last month?"* -> Follow-up resolved using multi-turn conversational memory.
- *"I want to talk to Rahul's teacher"* -> Human Escalation pipeline creating an official call ticket (`REQ-1002`).
- Strict RBAC: Queries about non-registered children (e.g. Priya) are blocked at the application layer.
