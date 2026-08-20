// SchoolSaathi AI Interactive Widget Engine with Vector Avatar & Voice Integration

class SchoolSaathiWidget {
  constructor(config = {}) {
    this.role = config.role || 'student';
    this.userId = config.userId || (this.role === 'student' ? 'S001' : this.role === 'parent' ? 'P001' : this.role === 'teacher' ? 'T001' : 'M001');
    this.userName = config.userName || (this.role === 'student' ? 'Rahul Sharma' : this.role === 'parent' ? 'Mr. Ramesh Sharma' : this.role === 'teacher' ? 'Mrs. Sunita Sharma' : 'Dr. Anirudh Roy');
    this.apiBase = config.apiBase || '';
    this.selectedLanguage = 'en';
    this.isOpen = false;
    this.isRecording = false;
    this.autoVoice = true; // Auto speak responses
    this.recognition = null;
    this.avatar = null;

    this.render();
    this.initAvatar();
    this.initSpeechRecognition();
    this.bindEvents();
    this.sendInitialGreeting();
  }

  initAvatar() {
    if (window.AvatarEngine) {
      this.avatar = new window.AvatarEngine('saathi-avatar-canvas-box', {
        role: this.role,
        width: 60,
        height: 60
      });
    }
  }

  initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;

      this.recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        this.inputElem.value = transcript;
        this.stopRecording();
        this.handleSend();
      };

      this.recognition.onerror = () => this.stopRecording();
      this.recognition.onend = () => this.stopRecording();
    }
  }

  toggleRecording() {
    if (!this.recognition) {
      alert('Speech recognition is not supported in this browser. Please use Chrome/Edge.');
      return;
    }
    if (this.isRecording) {
      this.stopRecording();
    } else {
      this.startRecording();
    }
  }

  startRecording() {
    try {
      const langMap = {
        en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN', bn: 'bn-IN',
        ta: 'ta-IN', te: 'te-IN', gu: 'gu-IN', pa: 'pa-IN',
        kn: 'kn-IN', ml: 'ml-IN', ur: 'ur-IN'
      };
      this.recognition.lang = langMap[this.selectedLanguage] || 'en-IN';
      this.recognition.start();
      this.isRecording = true;
      if (this.avatar) this.avatar.setState('listening');
      this.micBtn.classList.add('recording');
    } catch (e) {
      console.warn('Recording error', e);
    }
  }

  stopRecording() {
    if (this.isRecording && this.recognition) {
      try { this.recognition.stop(); } catch(e){}
    }
    this.isRecording = false;
    if (this.avatar && this.avatar.state === 'listening') this.avatar.setState('idle');
    if (this.micBtn) this.micBtn.classList.remove('recording');
  }

  speakText(text, lang = 'en') {
    if (this.avatar) {
      this.waveBars.forEach(b => b.classList.add('active'));
      this.avatar.speak(text, lang, () => {
        this.waveBars.forEach(b => b.classList.remove('active'));
      });
    }
  }

  render() {
    const roleTitles = {
      student: 'Student Mentor',
      parent: 'Family Guide',
      teacher: 'Teaching Assistant',
      principal: 'Executive Advisor'
    };

    const chips = {
      student: ['What is my attendance?', 'Which subject has lowest attendance?', 'Show my midterm marks', 'मेरी attendance कितनी है?'],
      parent: ['How much attendance does Rahul have?', 'What about last month?', 'Show Rahul\'s grades', 'I want to talk to Rahul\'s teacher'],
      teacher: ['Mark Rahul absent today', 'Show Class 10-A attendance roster', 'Check class 10-A attendance'],
      principal: ['What is the overall attendance?', 'School attendance statistics', 'View escalation tickets']
    }[this.role] || ['What is my attendance?'];

    const html = `
      <!-- Floating Launcher Button -->
      <div id="saathi-launcher" class="saathi-launcher">
        <div class="saathi-launcher-avatar" id="launcher-avatar-icon">
          <span style="font-size: 20px;">🤖</span>
        </div>
        <span>SchoolSaathi AI</span>
      </div>

      <!-- Main Floating Window -->
      <div id="saathi-window" class="saathi-widget-window">
        <!-- Header with Live Avatar -->
        <div class="saathi-header">
          <div class="saathi-header-left">
            <div id="saathi-avatar-canvas-box" style="width: 60px; height: 60px; display: flex; align-items: center; justify-content: center; cursor: pointer;"></div>
            <div class="saathi-title-group">
              <h3>SchoolSaathi AI <span class="saathi-role-badge">${this.role}</span></h3>
              <div class="saathi-persona-subtitle">${roleTitles[this.role]} • ${this.userName}</div>
            </div>
          </div>
          <div class="saathi-header-controls">
            <button id="saathi-voice-toggle" class="saathi-btn-icon" title="Toggle Voice On/Off">🔊</button>
            <button id="saathi-reset-btn" class="saathi-btn-icon" title="Reset Session Memory">🔄</button>
            <button id="saathi-close-btn" class="saathi-btn-icon" title="Close Assistant">✖</button>
          </div>
        </div>

        <!-- Stage with Sound Wave & Language Selector -->
        <div class="saathi-avatar-stage">
          <div class="saathi-avatar-visualizer">
            <div class="saathi-wave-bar"></div>
            <div class="saathi-wave-bar"></div>
            <div class="saathi-wave-bar"></div>
            <div class="saathi-wave-bar"></div>
            <div class="saathi-wave-bar"></div>
            <div class="saathi-wave-bar"></div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 11px; opacity: 0.9;">🗣️ Language:</span>
            <select id="saathi-lang-select" class="saathi-lang-picker">
              <option value="en">English (India)</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="mr">मराठी (Marathi)</option>
              <option value="bn">বাংলা (Bengali)</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="gu">ગુજરાતી (Gujarati)</option>
              <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
              <option value="ml">മലയാളം (Malayalam)</option>
              <option value="ur">اردو (Urdu)</option>
            </select>
          </div>
        </div>

        <!-- Messages Area -->
        <div id="saathi-messages" class="saathi-messages"></div>

        <!-- Action Chips -->
        <div class="saathi-chips-container">
          ${chips.map(c => `<div class="saathi-chip" data-prompt="${c}">${c}</div>`).join('')}
        </div>

        <!-- Input Box -->
        <div class="saathi-input-bar">
          <input type="text" id="saathi-input" class="saathi-input" placeholder="Ask SchoolSaathi in English or हिन्दी..." />
          <button id="saathi-mic-btn" class="saathi-mic-btn" title="Speak to SchoolSaathi (Voice)">🎤</button>
          <button id="saathi-send-btn" class="saathi-send-btn" title="Send Message">➤</button>
        </div>
      </div>
    `;

    const container = document.createElement('div');
    container.id = 'schoolsaathi-root';
    container.innerHTML = html;
    document.body.appendChild(container);

    this.launcher = document.getElementById('saathi-launcher');
    this.windowElem = document.getElementById('saathi-window');
    this.messagesContainer = document.getElementById('saathi-messages');
    this.inputElem = document.getElementById('saathi-input');
    this.sendBtn = document.getElementById('saathi-send-btn');
    this.micBtn = document.getElementById('saathi-mic-btn');
    this.closeBtn = document.getElementById('saathi-close-btn');
    this.resetBtn = document.getElementById('saathi-reset-btn');
    this.voiceToggleBtn = document.getElementById('saathi-voice-toggle');
    this.langSelect = document.getElementById('saathi-lang-select');
    this.waveBars = document.querySelectorAll('.saathi-wave-bar');
  }

  bindEvents() {
    this.launcher.addEventListener('click', () => this.toggleWindow());
    this.closeBtn.addEventListener('click', () => this.toggleWindow(false));
    
    this.sendBtn.addEventListener('click', () => this.handleSend());
    this.inputElem.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.handleSend();
    });

    this.micBtn.addEventListener('click', () => this.toggleRecording());

    this.langSelect.addEventListener('change', (e) => {
      this.selectedLanguage = e.target.value;
    });

    this.voiceToggleBtn.addEventListener('click', () => {
      this.autoVoice = !this.autoVoice;
      this.voiceToggleBtn.innerText = this.autoVoice ? '🔊' : '🔇';
      this.voiceToggleBtn.title = this.autoVoice ? 'Voice Output: ON' : 'Voice Output: OFF';
    });

    this.resetBtn.addEventListener('click', async () => {
      await fetch(`${this.apiBase}/api/ai/reset-memory`, {
        method: 'POST',
        headers: { 'x-user-id': this.userId, 'x-user-role': this.role }
      });
      this.messagesContainer.innerHTML = '';
      this.appendMessage('assistant', `Session memory refreshed. What can I do for you, ${this.userName}?`);
    });

    // Delegate quick chips
    document.querySelectorAll('.saathi-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        this.inputElem.value = chip.dataset.prompt;
        this.handleSend();
      });
    });
  }

  toggleWindow(force) {
    this.isOpen = force !== undefined ? force : !this.isOpen;
    if (this.isOpen) {
      this.windowElem.classList.add('active');
      this.inputElem.focus();
    } else {
      this.windowElem.classList.remove('active');
      if (this.avatar) this.avatar.setState('idle');
      this.stopRecording();
    }
  }

  sendInitialGreeting() {
    const greetings = {
      student: `Hey ${this.userName}! 😊 I'm your SchoolSaathi study buddy. How can I help you today? Check your attendance, subjects, or upcoming schedules!`,
      parent: `Namaste ${this.userName}! 🙏 I'm your SchoolSaathi family guide. Ask me about your child's attendance, grades, or connect with teachers.`,
      teacher: `Hello ${this.userName}! 👩‍🏫 SchoolSaathi Teaching Assistant ready. You can instruct me to mark student attendance or check class analytics.`,
      principal: `Greetings Dr. Roy! 🏛️ SchoolSaathi Executive Intelligence online. Ready for school attendance metrics and management summaries.`
    };
    const greet = greetings[this.role] || greetings.student;
    this.appendMessage('assistant', greet);
  }

  appendMessage(sender, text, meta = {}) {
    const msg = document.createElement('div');
    msg.className = `saathi-msg ${sender}`;

    let toolHtml = '';
    if (meta.toolCalled) {
      const isConfirmed = meta.actionConfirmed;
      toolHtml = `<div class="saathi-tool-badge ${isConfirmed ? 'action-confirmed' : ''}">
        ${isConfirmed ? '⚡ Action Executed:' : '🔧 Tool Invocation:'} ${meta.toolCalled}()
      </div>`;
    }

    if (meta.securityAlert) {
      toolHtml = `<div class="saathi-tool-badge security-alert">🛡️ Security Guard: Blocked</div>`;
    }

    const ttsBtn = sender === 'assistant' ? `
      <div style="margin-top: 6px;">
        <button class="saathi-audio-play-btn" onclick="window.schoolSaathiInstance.speakText(\`${text.replace(/[`"'\\]/g, ' ')}\`, '${meta.language || 'en'}')">
          🔊 Listen Voice
        </button>
      </div>
    ` : '';

    msg.innerHTML = `
      ${toolHtml}
      <div class="saathi-msg-bubble">${text.replace(/\n/g, '<br/>')}</div>
      ${ttsBtn}
    `;

    this.messagesContainer.appendChild(msg);
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }

  async handleSend() {
    const text = this.inputElem.value.trim();
    if (!text) return;

    this.inputElem.value = '';
    this.appendMessage('user', text);

    if (this.avatar) this.avatar.setState('thinking');

    // Typing placeholder
    const typing = document.createElement('div');
    typing.className = 'saathi-msg assistant';
    typing.innerHTML = '<div class="saathi-msg-bubble" style="color:#64748b;">Thinking...</div>';
    this.messagesContainer.appendChild(typing);
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;

    try {
      const res = await fetch(`${this.apiBase}/api/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': this.userId,
          'x-user-role': this.role
        },
        body: JSON.stringify({
          message: text,
          role: this.role,
          selectedLanguage: this.selectedLanguage
        })
      });

      const data = await res.json();
      this.messagesContainer.removeChild(typing);

      if (data.success) {
        this.appendMessage('assistant', data.reply, {
          toolCalled: data.toolCalled,
          actionConfirmed: data.actionConfirmed,
          language: data.language,
          securityAlert: data.intent === 'SECURITY_ALERT'
        });

        // Auto speak if enabled
        if (this.autoVoice) {
          this.speakText(data.reply, data.language);
        } else if (this.avatar) {
          this.avatar.setState('idle');
        }

        // Live ERP update trigger
        if (window.onSchoolERPDataUpdate) {
          window.onSchoolERPDataUpdate(data);
        }
      } else {
        if (this.avatar) this.avatar.setState('idle');
        this.appendMessage('assistant', data.error || 'Unable to process request.');
      }
    } catch (e) {
      if (this.avatar) this.avatar.setState('idle');
      this.messagesContainer.removeChild(typing);
      this.appendMessage('assistant', 'Network error connecting to SchoolSaathi engine.');
    }
  }
}

window.initSchoolSaathi = (config) => {
  window.schoolSaathiInstance = new SchoolSaathiWidget(config);
};
