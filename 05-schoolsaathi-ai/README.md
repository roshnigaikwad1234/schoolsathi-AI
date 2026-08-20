# 05. SchoolSaathi AI Repository (`schoolsaathi-ai`)

The dedicated core AI Engine and shared API layer for the School ERP Ecosystem.

## Architecture
```
05-schoolsaathi-ai/
│
├── frontend/                     # Interactive Studio & Embedded Widget
│   ├── index.html                # Standalone AI Studio & Avatar Sandbox
│   ├── schoolsaathi-widget.js    # Embeddable Widget with Voice STT/TTS & Avatar
│   └── schoolsaathi-widget.css   # Glassmorphism Design System
│
├── backend/                      # Node.js / Express Server
│   ├── server.js                 # REST API endpoints & static router
│   ├── mock-db/                  # Seed dataset for students, parents, teachers
│   ├── mock-services/            # Attendance, Student & Support Mock APIs
│   ├── security/                 # JWT Auth & Application-Level RBAC Guardrails
│   └── ai/                       # Intent Detector, Tools, Memory, Multilingual, Personas
```

## Key Capabilities
1. **Tool-Level RBAC & Security**: Verifies role permissions and parent-child/teacher-class linkage prior to tool execution.
2. **Multi-Turn Conversational Memory**: Context tracker for slot-filling and follow-up questions (*"What about last month?"*).
3. **Authorized ERP Action Execution**: Teacher attendance marking triggers verified database mutations.
4. **Human Escalation Workflow**: Confirmed tickets for teacher and management contact.
5. **11 Indian Languages**: English, Hindi, Marathi, Bengali, Tamil, Telugu, Gujarati, Punjabi, Kannada, Malayalam, Urdu.
6. **Voice (STT & TTS) & Talking Avatar**: Real-time speech input/output with visual audio waves and animated facial expressions.
