// SchoolSaathi Dreamy Animated Cartoon Avatar Engine ✨
// Features: Expressive Cartoon Visages, Cursor Tracking, Bouncy Physics, Lip-Sync Visemes & Floating Dream Sparkles

class AvatarEngine {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.role = options.role || 'student';
    this.state = 'idle'; // idle, listening, thinking, speaking, happy
    this.mouthOpen = 0;
    this.eyeBlink = 0;
    this.headTilt = 0;
    this.floatOffset = 0;
    this.speechText = '';
    this.isSpeaking = false;
    this.lastBlinkTime = Date.now();
    this.blinkDuration = 160;
    this.isBlinking = false;
    this.mousePos = { x: 0, y: 0 };
    
    // Magical Dreamy Particle System ✨
    this.particles = [];
    for (let i = 0; i < 18; i++) {
      this.particles.push({
        x: Math.random() * 200,
        y: Math.random() * 200,
        radius: 1 + Math.random() * 2.5,
        speedX: (Math.random() - 0.5) * 0.8,
        speedY: -0.4 - Math.random() * 0.6,
        alpha: 0.2 + Math.random() * 0.8,
        pulseSpeed: 0.02 + Math.random() * 0.04
      });
    }

    this.canvas = document.createElement('canvas');
    this.canvas.width = options.width || 220;
    this.canvas.height = options.height || 220;
    this.canvas.style.borderRadius = '50%';
    this.canvas.style.boxShadow = '0 12px 36px rgba(99, 102, 241, 0.4), 0 0 20px rgba(6, 182, 212, 0.3)';
    this.ctx = this.canvas.getContext('2d');
    this.container.appendChild(this.canvas);

    this.initMouseTracking();
    this.initVoiceSystem();
    this.startAnimationLoop();
  }

  initMouseTracking() {
    window.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / 150;
      const dy = (e.clientY - cy) / 150;
      this.mousePos.x = Math.max(-5, Math.min(5, dx * 4));
      this.mousePos.y = Math.max(-4, Math.min(4, dy * 3));
    });
  }

  setRole(role) {
    this.role = role;
  }

  setState(state) {
    this.state = state;
    if (state === 'speaking') {
      this.isSpeaking = true;
    } else if (state !== 'speaking') {
      this.isSpeaking = false;
      this.mouthOpen = 0;
    }
  }

  initVoiceSystem() {
    this.synth = window.speechSynthesis;
    this.voices = [];
    if (this.synth) {
      const updateVoices = () => {
        this.voices = this.synth.getVoices();
      };
      updateVoices();
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = updateVoices;
      }
    }
  }

  getBestVoice(lang = 'en') {
    if (!this.voices || this.voices.length === 0) {
      if (this.synth) this.voices = this.synth.getVoices();
    }
    const isHindi = lang === 'hi';
    if (isHindi) {
      const hiVoice = this.voices.find(v => 
        v.lang.includes('hi') || 
        v.name.toLowerCase().includes('hindi') || 
        v.name.toLowerCase().includes('heera') || 
        v.name.toLowerCase().includes('swara') ||
        v.name.toLowerCase().includes('kalpana')
      );
      if (hiVoice) return hiVoice;
    }
    // Indian English or Natural English Voice
    const inVoice = this.voices.find(v => 
      v.lang === 'en-IN' || 
      v.name.toLowerCase().includes('india') || 
      v.name.toLowerCase().includes('ravi') || 
      v.name.toLowerCase().includes('priya') ||
      v.name.toLowerCase().includes('neerja')
    );
    if (inVoice) return inVoice;

    const naturalEn = this.voices.find(v => 
      v.name.includes('Natural') || 
      v.name.includes('Google') || 
      v.name.includes('Samantha') ||
      v.lang.startsWith('en')
    );
    return naturalEn || this.voices[0] || null;
  }

  speak(text, lang = 'en', onComplete = null) {
    if (!text) return;
    this.setState('speaking');
    this.speechText = text;

    // Mouth animation interval
    let mouthInterval = setInterval(() => {
      if (!this.isSpeaking) {
        clearInterval(mouthInterval);
        this.mouthOpen = 0;
        return;
      }
      this.mouthOpen = 0.25 + Math.random() * 0.75;
    }, 85);

    if (this.synth) {
      this.synth.cancel();
      const clean = text.replace(/[*#_•\n]/g, ' ').replace(/[^\p{L}\p{N}\s.,!?%]/gu, ' ');
      const utterance = new SpeechSynthesisUtterance(clean);
      const voice = this.getBestVoice(lang);
      if (voice) utterance.voice = voice;
      utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = 1.05;
      utterance.pitch = this.role === 'student' ? 1.2 : this.role === 'teacher' ? 1.1 : 1.05;

      utterance.onend = () => {
        clearInterval(mouthInterval);
        this.setState('idle');
        if (onComplete) onComplete();
      };
      utterance.onerror = () => {
        clearInterval(mouthInterval);
        this.setState('idle');
        if (onComplete) onComplete();
      };

      try {
        this.synth.speak(utterance);
      } catch(e) {
        console.warn('Speech error', e);
        setTimeout(() => {
          clearInterval(mouthInterval);
          this.setState('idle');
          if (onComplete) onComplete();
        }, Math.min(6000, text.split(' ').length * 280));
      }
    } else {
      setTimeout(() => {
        clearInterval(mouthInterval);
        this.setState('idle');
        if (onComplete) onComplete();
      }, Math.min(6000, text.split(' ').length * 280));
    }
  }

  startAnimationLoop() {
    const render = () => {
      this.updatePhysics();
      this.drawCartoonAvatar();
      requestAnimationFrame(render);
    };
    render();
  }

  updatePhysics() {
    const now = Date.now();

    // Floating levitation
    this.floatOffset = Math.sin(now / 400) * 4;

    // Blinking trigger
    if (!this.isBlinking && now - this.lastBlinkTime > 2800 + Math.random() * 2400) {
      this.isBlinking = true;
      this.lastBlinkTime = now;
    }
    if (this.isBlinking) {
      const elapsed = now - this.lastBlinkTime;
      if (elapsed < this.blinkDuration / 2) {
        this.eyeBlink = elapsed / (this.blinkDuration / 2);
      } else if (elapsed < this.blinkDuration) {
        this.eyeBlink = 1 - (elapsed - this.blinkDuration / 2) / (this.blinkDuration / 2);
      } else {
        this.eyeBlink = 0;
        this.isBlinking = false;
      }
    }

    // Head tilt dynamics
    if (this.state === 'speaking') {
      this.headTilt = Math.sin(now / 150) * 0.05;
    } else if (this.state === 'thinking') {
      this.headTilt = 0.09;
    } else if (this.state === 'listening') {
      this.headTilt = -0.08;
    } else {
      this.headTilt = Math.sin(now / 700) * 0.02;
    }

    // Update Dreamy Particle System
    const w = this.canvas.width;
    const h = this.canvas.height;
    this.particles.forEach(p => {
      p.x += p.speedX;
      p.y += p.speedY;
      p.alpha += Math.sin(now * p.pulseSpeed) * 0.01;
      if (p.y < 0) { p.y = h; p.x = Math.random() * w; }
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
    });
  }

  drawCartoonAvatar() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cx = w / 2;
    const cy = h / 2;

    ctx.clearRect(0, 0, w, h);

    // 1. Dreamy Magical Cosmic Background
    const roleThemes = {
      student: {
        bg1: '#1e1b4b', bg2: '#312e81', aura: '#38bdf8',
        skin: '#ffe0cc', hair: '#1e1b4b', hairHighlight: '#38bdf8',
        hoodie: '#4f46e5', eyes: '#0284c7', cheek: '#f43f5e'
      },
      parent: {
        bg1: '#311042', bg2: '#1e1b4b', aura: '#f472b6',
        skin: '#ffdfd0', hair: '#334155', hairHighlight: '#f472b6',
        hoodie: '#db2777', eyes: '#8b5cf6', cheek: '#fb7185'
      },
      teacher: {
        bg1: '#064e3b', bg2: '#0f172a', aura: '#34d399',
        skin: '#ffe2cf', hair: '#1e293b', hairHighlight: '#34d399',
        hoodie: '#059669', eyes: '#059669', cheek: '#fb7185'
      },
      principal: {
        bg1: '#451a03', bg2: '#1e1b4b', aura: '#fbbf24',
        skin: '#fed7aa', hair: '#18181b', hairHighlight: '#fbbf24',
        hoodie: '#b45309', eyes: '#d97706', cheek: '#f43f5e'
      }
    };

    const theme = roleThemes[this.role] || roleThemes.student;

    const bgGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, w / 2);
    bgGrad.addColorStop(0, theme.bg2);
    bgGrad.addColorStop(1, theme.bg1);
    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, w / 2, 0, Math.PI * 2);
    ctx.fill();

    // 2. Render Dreamy Sparkles ✨
    this.particles.forEach(p => {
      ctx.fillStyle = theme.aura;
      ctx.globalAlpha = Math.max(0.1, Math.min(0.9, p.alpha));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1.0;

    // Glowing Aura Ring
    ctx.strokeStyle = theme.aura;
    ctx.lineWidth = this.state === 'speaking' ? 4 + Math.sin(Date.now() / 90) * 2 : 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, (w / 2) - 4, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy + this.floatOffset);
    ctx.rotate(this.headTilt);

    // 3. Cartoon Torso & Cute Hoodie
    ctx.fillStyle = theme.hoodie;
    ctx.beginPath();
    ctx.ellipse(0, 84, 66, 36, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hoodie Strings & Badge
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-10, 72, 3, 0, Math.PI * 2);
    ctx.arc(10, 72, 3, 0, Math.PI * 2);
    ctx.fill();

    // 4. Neck
    ctx.fillStyle = '#f8b195';
    ctx.fillRect(-12, 32, 24, 26);

    // 5. Cute Round Cartoon Face
    ctx.fillStyle = theme.skin;
    ctx.beginPath();
    ctx.ellipse(0, 0, 46, 50, 0, 0, Math.PI * 2);
    ctx.fill();

    // Anime Glowing Rosy Cheeks 😊
    ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
    ctx.beginPath();
    ctx.ellipse(-26, 12, 10, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(26, 12, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // 6. Cartoon Hair with Shiny Highlights
    ctx.fillStyle = theme.hair;
    ctx.beginPath();
    ctx.arc(0, -14, 48, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();

    // Stylized Anime Hair Bangs
    ctx.beginPath();
    ctx.moveTo(-44, -15);
    ctx.quadraticCurveTo(-25, -46, -6, -20);
    ctx.quadraticCurveTo(15, -48, 44, -15);
    ctx.quadraticCurveTo(15, -28, -6, -24);
    ctx.closePath();
    ctx.fill();

    // Hair Light Reflection Gleam ✨
    ctx.strokeStyle = theme.hairHighlight;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-10, -28, 22, Math.PI * 1.15, Math.PI * 1.55);
    ctx.stroke();

    // Role-specific Accessories
    if (this.role === 'student') {
      // Cool backwards/tilted cap badge
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(0, -42, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🚀', 0, -38);
    } else if (this.role === 'teacher') {
      // Smart stylish teacher glasses
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.strokeRect(-32, -8, 22, 16);
      ctx.strokeRect(10, -8, 22, 16);
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();
    }

    // 7. Expressive Eyebrows
    ctx.strokeStyle = theme.hair;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    const browY = this.state === 'thinking' ? -18 : this.state === 'speaking' ? -15 + Math.sin(Date.now() / 90) * 2 : -13;
    
    ctx.beginPath();
    ctx.moveTo(-30, browY);
    ctx.quadraticCurveTo(-18, browY - 5, -8, browY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(8, browY);
    ctx.quadraticCurveTo(18, browY - 5, 30, browY);
    ctx.stroke();

    // 8. Big Expressive Anime Cartoon Eyes ✨
    const eyeY = 0;
    const eyeOpen = 1 - this.eyeBlink;

    [-20, 20].forEach(eyeX => {
      if (eyeOpen < 0.2) {
        // Happy cartoon wink/blink curve ^_^
        ctx.strokeStyle = '#1e1b4b';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(eyeX, eyeY + 2, 7, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      } else {
        // White Sclera
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(eyeX, eyeY, 11, 13 * eyeOpen, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1e1b4b';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Big Colorful Anime Iris
        const lookX = this.state === 'thinking' ? 2 : this.mousePos.x * 0.7;
        const lookY = this.state === 'thinking' ? -3 : this.mousePos.y * 0.7;
        
        ctx.fillStyle = theme.eyes;
        ctx.beginPath();
        ctx.ellipse(eyeX + lookX, eyeY + lookY, 7.5, 9.5 * eyeOpen, 0, 0, Math.PI * 2);
        ctx.fill();

        // Dark Inner Pupil
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(eyeX + lookX, eyeY + lookY, 4.5 * eyeOpen, 0, Math.PI * 2);
        ctx.fill();

        // Big Shiny Dream Reflection Bubbles ✨
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(eyeX + lookX - 2.5, eyeY + lookY - 3, 2.8 * eyeOpen, 0, Math.PI * 2);
        ctx.arc(eyeX + lookX + 2.5, eyeY + lookY + 2, 1.4 * eyeOpen, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 9. Cute Button Nose
    ctx.fillStyle = '#e29578';
    ctx.beginPath();
    ctx.arc(0, 12, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 10. Dynamic Cartoon Mouth with Speaking Visemes
    const mouthY = 26;
    if (this.mouthOpen > 0.15) {
      // Wide open talking mouth with teeth & tongue :D
      const openH = 4 + (this.mouthOpen * 16);
      ctx.fillStyle = '#831843';
      ctx.beginPath();
      ctx.ellipse(0, mouthY, 14, openH, 0, 0, Math.PI * 2);
      ctx.fill();

      // Top White Teeth
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.rect(-8, mouthY - openH + 1, 16, 5);
      ctx.fill();

      // Pink Tongue
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.ellipse(0, mouthY + (openH * 0.4), 9, openH * 0.5, 0, 0, Math.PI);
      ctx.fill();

      ctx.strokeStyle = '#be185d';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    } else {
      // Big Cheerful Smile :3
      ctx.strokeStyle = '#be185d';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, mouthY - 4, 11, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }

    ctx.restore();
  }
}

window.AvatarEngine = AvatarEngine;
