# 04. Staff Repository (`staff-portal`)

Part of the **School ERP Ecosystem & SchoolSaathi AI**.

## Overview
Provides the Teacher & Staff Portal for Mrs. Sunita Sharma (Class Teacher of 10-A).
- Interactive roll-call attendance register
- Real-time present / absent toggling
- Live synchronization with SchoolSaathi AI voice commands
- Embedded **SchoolSaathi Teaching Assistant** (Professional Persona).

## AI Use Cases Supported
- *"Mark Rahul absent today"* / *"राहुल को आज absent लगाओ"* -> Checks teacher class authorization, calls Mock Attendance ERP API, mutates database, and confirms action.
- *"Show Class 10-A roster"* -> Lists enrolled students and today's status.
