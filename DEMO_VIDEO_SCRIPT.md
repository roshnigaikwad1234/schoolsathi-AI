# 🎬 SchoolSaathi AI: 2-3 Minute Video Demo Script & Recording Guide

Use this step-by-step guide to record your project submission video. You can present in **English** or **Hinglish**.

---

## ⏱️ Video Structure Breakdown (Total: ~2.5 Minutes)

| Time | Scene | Screen to Show | What to Say / Do |
| :--- | :--- | :--- | :--- |
| **0:00 - 0:25** | **1. Introduction & Architecture** | `http://localhost:4000/ecosystem` | Introduce the 5-Repository School ERP Ecosystem and SchoolSaathi AI layer. |
| **0:25 - 0:55** | **2. Student Portal** | `http://localhost:4000/student` | Show Rahul Sharma's portal & ask *"What is my attendance?"* & *"Which subject has my lowest attendance?"*. |
| **0:55 - 1:30** | **3. Parent Portal & Memory** | `http://localhost:4000/parent` | Multi-turn memory: *"How much attendance does Rahul have?"* ➔ *"What about last month?"* ➔ Teacher Call Escalation. |
| **1:30 - 2:05** | **4. Teacher Portal (Live Action)** | `http://localhost:4000/staff` | Teacher action: *"Mark Rahul absent today"* ➔ Show table row update to `ABSENT` in real time. |
| **2:05 - 2:35** | **5. AI Studio & Talking Avatar** | `http://localhost:4000/ai-hub` | Show Dreamy Cartoon Avatar, Lip-Sync, Voice speech in Hindi/English, and Live RBAC Telemetry. |
| **2:35 - 3:00** | **6. Test Suite & Conclusion** | Terminal (`npm test`) & GitHub | Show 21/21 passing automated tests and conclude. |

---

## 🎙️ Exact Voiceover Scripts

### Option A: English Presentation Script

#### **Scene 1: Introduction (0:00 - 0:25)**
> **[On Screen: `http://localhost:4000/ecosystem`]**  
> *"Hello everyone! Today I'm presenting **SchoolSaathi AI**, a human-like, role-aware AI companion integrated into a multi-portal School ERP Ecosystem.  
> As required by the assessment, the system is architected across 5 dedicated repositories: Student, Parent, Staff, Management, and the central SchoolSaathi AI engine."*

---

#### **Scene 2: Student Portal Demo (0:25 - 0:55)**
> **[On Screen: `http://localhost:4000/student`]**  
> *"Let's start with the **Student Portal** for Rahul Sharma.  
> I can click the SchoolSaathi AI floating widget at the bottom right.  
> Let's ask: 'What is my attendance?'  
> **[AI Responds]:** SchoolSaathi verifies the ERP data and replies with 91.2% in a friendly, encouraging tone.  
> Now let's ask: 'Which subject has my lowest attendance?'  
> The AI instantly inspects all subjects and identifies Social Science at 82.5%."*

---

#### **Scene 3: Parent Portal & Conversational Memory (0:55 - 1:30)**
> **[On Screen: `http://localhost:4000/parent`]**  
> *"Now let's switch to the **Parent Portal** for Mr. Ramesh Sharma.  
> First, let's test multi-turn conversation memory:  
> I ask: 'How much attendance does Rahul have?'  
> The AI answers 91.2%.  
> Now, without mentioning Rahul's name again, I follow up with: 'What about last month?'  
> Notice how SchoolSaathi remembers the context and reports last month's attendance as 88.5%.  
> Next, if the parent says: 'I want to talk to Rahul's teacher', SchoolSaathi initiates our official human escalation pipeline and creates a confirmed call request ticket."*

---

#### **Scene 4: Staff Portal & Real-Time Action Execution (1:30 - 2:05)**
> **[On Screen: `http://localhost:4000/staff`]**  
> *"In the **Staff / Teacher Portal** for Mrs. Sunita Sharma, SchoolSaathi does not just chat — it performs authorized actions.  
> Look at Rahul Sharma in the roll-call table currently marked PRESENT.  
> Let's tell the AI: 'Mark Rahul absent today'.  
> SchoolSaathi checks the teacher's class authorization, executes the ERP attendance API, and the table row dynamically updates to ABSENT in real time!"*

---

#### **Scene 5: AI Studio, Animated Avatar & Telemetry (2:05 - 2:35)**
> **[On Screen: `http://localhost:4000/ai-hub`]**  
> *"Here in the **SchoolSaathi AI Studio**, we feature our Dreamy Vector Talking Avatar with real-time lip synchronization, eye-blinking, and cursor tracking.  
> It supports 11 Indian languages with natural speech synthesis in English and Hindi.  
> On the right, our Live Telemetry Dashboard enforces zero-trust Application-level RBAC, preventing unauthorized role escalation and prompt injection attacks."*

---

#### **Scene 6: Automated Test Verification & Wrap-up (2:35 - 3:00)**
> **[On Screen: Terminal running `npm test` & GitHub repo]**  
> *"Finally, we run `npm test`. All 21 end-to-end integration and security test assertions pass cleanly.  
> The full source code is documented and available on GitHub. Thank you!"*

---

### Option B: Hinglish Presentation Script (हिंग्लिश)

#### **Scene 1: Introduction (0:00 - 0:25)**
> **[On Screen: `http://localhost:4000/ecosystem`]**  
> *"Namaste sabhi ko! Aaj main present kar raha hoon **SchoolSaathi AI**, jo ek complete School ERP Ecosystem ke andar integrated AI layer hai.  
> Yeh system 5 separate repositories mein structured hai: Student Portal, Parent Portal, Staff Portal, Management Portal, aur SchoolSaathi AI Engine."*

#### **Scene 2: Student Portal (0:25 - 0:55)**
> **[On Screen: `http://localhost:4000/student`]**  
> *"Yeh hai hamara Student Portal Rahul Sharma ke liye.  
> Yahan floating SchoolSaathi AI assistant se puchte hain: 'Meri attendance kitni hai?'.  
> Dekhiye, AI ERP database se 91.2% verify karke ekdum friendly tone mein bata raha hai.  
> Aur agar hum puchein 'Which subject has lowest attendance?', toh yeh turant Social Science 82.5% point out karta hai."*

#### **Scene 3: Parent Portal & Memory (0:55 - 1:30)**
> **[On Screen: `http://localhost:4000/parent`]**  
> *"Ab chalte hain Parent Portal par.  
> Yahan hum multi-turn memory test karte hain:  
> 'How much attendance does Rahul have?' ➔ AI bolta hai 91.2%.  
> Ab follow-up puchte hain: 'What about last month?'  
> AI context retain karke pichle mahine ki 88.5% attendance batata hai.  
> Aur agar parent teacher se baat karna chahein, toh AI official call request ticket create kar deta hai."*

#### **Scene 4: Teacher Action (1:30 - 2:05)**
> **[On Screen: `http://localhost:4000/staff`]**  
> *"Teacher Portal mein SchoolSaathi sirf baatein nahi karta, balki authorized actions execute karta hai.  
> Jab teacher bolte hain: 'Mark Rahul absent today', toh AI teacher ki permission check karta hai, ERP API call karta hai, aur table mein Rahul turant ABSENT mark ho jata hai!"*

#### **Scene 5: Avatar & Telemetry (2:05 - 2:35)**
> **[On Screen: `http://localhost:4000/ai-hub`]**  
> *"Yeh hai SchoolSaathi AI Studio jismein hamara Dreamy Cartoon Talking Avatar real-time lip-sync aur 11 Indian languages ke saath natural voice bolta hai.  
> Right side mein hamara Live Telemetry & Security panel application-level RBAC enforce karta hai."*

#### **Scene 6: Conclusion (2:35 - 3:00)**
> **[On Screen: `npm test` & GitHub]**  
> *"Terminal mein `npm test` run karne par sabhi 21 automated tests pass hote hain. Poora code GitHub par available hai. Thank you!"*

---

## 🎥 Recording Checklist
1. Open tabs in browser before starting:
   - Tab 1: `http://localhost:4000/ecosystem`
   - Tab 2: `http://localhost:4000/student`
   - Tab 3: `http://localhost:4000/parent`
   - Tab 4: `http://localhost:4000/staff`
   - Tab 5: `http://localhost:4000/ai-hub`
   - Terminal window ready with `npm test`.
2. Use OBS Studio, Loom, or Windows Game Bar (`Win + G` or `Win + Alt + R`) to record full HD video.
