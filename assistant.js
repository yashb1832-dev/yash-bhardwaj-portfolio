(() => {
  const WELCOME_STORAGE_KEY = 'yb_ai_welcome_dismissed';
  const WELCOME_TEXT =
    "Hey! 👋 I'm Yash's AI companion. Let's talk ideas, creativity, or whatever's on your mind.";

  const SMART_ACTION_CARDS = [
    { icon: '💡', label: 'Discuss an Idea', prompt: 'Discuss an Idea' },
    { icon: '🤝', label: 'Explore a Collaboration', prompt: 'Explore a Collaboration' },
    { icon: '💬', label: 'Connect with Yash', prompt: 'Connect with Yash' },
  ];

  const ACTION_LINKS = {
    'discuss-project': {
      type: 'scroll',
      selector: '#contact-title',
      focusSelector: '#name',
      label: 'Discuss My Project',
      primary: true,
    },
    'send-message': {
      type: 'link',
      href: 'mailto:yb500789@gmail.com?subject=Project%20Inquiry%20for%20Yash%20Bhardwaj',
      label: 'Send a Message',
      primary: true,
    },
    'lets-connect': {
      type: 'link',
      href: 'https://www.linkedin.com/in/yash-bhardwaj-a2453a333?utm_source=share_via&utm_content=profile&utm_medium=member_android',
      external: true,
      label: "Let's Connect",
      primary: true,
    },
    'schedule-call': {
      type: 'link',
      href: 'tel:9350708106',
      label: 'Connect Over a Call',
    },
    'explore-work': { type: 'scroll', selector: '#projects-title', label: "Explore Yash's Work" },
    projects: { type: 'scroll', selector: '#projects-title', label: "Explore Yash's Work" },
    skills: { type: 'scroll', selector: '#skills-title', label: 'Explore Skills' },
    tools: { type: 'scroll', selector: '#tools-title', label: 'See Tools & Tech' },
    faq: { type: 'scroll', selector: '#faq-title', label: 'Read FAQs' },
    contact: { type: 'scroll', selector: '#contact-title', label: 'Go to Contact' },
    'discuss-opportunity': {
      type: 'link',
      href: 'mailto:yb500789@gmail.com?subject=Opportunity%20for%20Yash%20Bhardwaj',
      label: 'Send a Message',
      primary: true,
    },
  };

  function isClientUnintelligible(text) {
    const normalized = text.normalize('NFKC').trim();
    if (!normalized) return true;
    if (/[\p{Extended_Pictographic}\p{Regional_Indicator}\u20e3\p{N}]/u.test(normalized)) return false;
    if (/^(?:\?{1,2}|\.{1,3}|…)$/u.test(normalized)) return false;
    if (![...normalized].every((char) => !/\p{L}/u.test(char) || /\p{Script=Latin}/u.test(char))) return false;
    const words = normalized.match(/\p{L}+/gu) || [];
    if (words.length === 0) return true;
    return words.every((word) => {
      const lower = word.toLowerCase();
      if (word.length < 3 || /^(?:h+m+|mhm+|ps+s*t+|ok+|hey+|hii+|yoo+)$/.test(lower)) return false;
      return (
        /^(.)\1{2,}$/u.test(lower) ||
        /^(?:(?:asdf|qwer|zxcv|jkl|hjkl|uiop)){1,}$/.test(lower) ||
        /^(?:(?:asd|sdf|qwe|zxc)){2,}$/.test(lower) ||
        ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].some((row) => lower.length >= 5 && row.includes(lower)) ||
        (lower.length >= 5 && /^[bcdfghjklmnpqrstvwxz]+$/.test(lower)) ||
        (lower.length >= 8 && /^[a-z]+$/.test(lower) && /[bcdfghjklmnpqrstvwxz]{5}/.test(lower))
      );
    });
  }

  function getStaticFallback(rawMessage, currentHistory = []) {
    const q = rawMessage.trim().toLowerCase();
    const isHinglish = /\b(kya|kaise|kaisa|namaste|shukriya|dhanyawad|bhai|yaar|btao|batao|chahiye|kitna|hoga|kharcha|kaam|aap|tum|mujhe|haan|nahi|hai|karo|karna|banwana)\b/i.test(q);

    if (isClientUnintelligible(rawMessage)) {
      return {
        reply: isHinglish
          ? 'Oops! 😅 Yeh samajh nahi aaya. Ek baar simple shabdon mein phir se likhoge?'
          : "Oops! 😅 I didn't quite catch that. Could you try saying it another way?",
        suggestions: [],
        suggestedLinks: [],
        mode: 'clarification',
      };
    }

    if (/^(hi+|hii+|he+y+|hello+|helo+|hola|yo+|sup|gm|good\s*(morning|afternoon|evening))\b[!.\s]*$/i.test(q)) {
      return {
        reply: isHinglish ? 'Hey! 👋 Batao aaj din kaisa chal raha hai?' : "Hey there! 👋 How's your day going?",
        suggestions: [],
        suggestedLinks: [],
      };
    }

    if (/^(namaste|kaise\s*ho|kya\s*haal(\s*hai)?)\b[!.\s?]*$/i.test(q)) {
      return { reply: 'Namaste! 😊 Sab badhiya—aap batao, aaj kya chal raha hai?', suggestions: [], suggestedLinks: [] };
    }

    if (/^(नमस्ते|नमस्कार|हाय)(?:$|[!.\s?])/u.test(q)) {
      return { reply: 'नमस्ते! 😊 कैसे हैं आप? आज क्या चल रहा है?', suggestions: [], suggestedLinks: [] };
    }

    if (/^(thanks?|thank\s*you|thx|ty|cool|nice|awesome|great|ok+|okay|shukriya|dhanyawad|badhiya)\b[!.\s]*$/i.test(q)) {
      return {
        reply: isHinglish ? 'Anytime! 😊 Aur kuch mind mein aaye toh bata dena.' : 'Anytime! 😊 Let me know if anything else comes to mind.',
        suggestions: [],
        suggestedLinks: [],
      };
    }

    if (q.includes('discuss an idea') || /\b(have an idea|got an idea|idea in mind|share my idea)\b/i.test(q)) {
      return {
        reply: isHinglish
          ? 'Ooh, interesting! 👀 Thoda batao—kya banane ka plan hai?'
          : 'Ooh, interesting! 👀 Tell me more. What are you thinking of building?',
        suggestions: ['Website Design', 'Mobile App', 'Branding / Video'],
        suggestedLinks: [],
      };
    }

    if (q.includes('explore a collaboration') || /\b(collaborat|partner|team up|opportunit|hiring|hire|recruiter|full-?time|freelance)\b/i.test(q)) {
      return {
        reply: isHinglish
          ? 'Awesome! 🤝 Kis tarah ki opportunity ya collaboration aap explore kar rahe ho?'
          : 'Awesome! 🤝 What kind of opportunity or collaboration do you have in mind?',
        suggestions: ['Full-time Opportunity', 'Freelance Project', 'Creative Collaboration'],
        suggestedLinks: [],
      };
    }

    if (q.includes('connect with yash') || /\b(contact|reach yash|send a message|connect over a call|call yash|email|phone)\b/i.test(q)) {
      return {
        reply: isHinglish
          ? 'Bilkul! 😊 Aap Yash ko yb500789@gmail.com par message kar sakte ho ya (935)070-8106 par call kar sakte ho.'
          : 'Happy to help you connect! 😊 You can message Yash at yb500789@gmail.com or reach him on (935)070-8106.',
        suggestions: [],
        suggestedLinks: ['send-message', 'schedule-call', 'discuss-project'],
      };
    }

    if (/\b(website|webstie|web\s*design|landing\s*page|e-?commerce|business\s*website)\b/i.test(q)) {
      return {
        reply: isHinglish
          ? 'Nice! ✨ Yash modern UI/UX aur responsive websites design aur build karta hai. Kis tarah ki website chahiye?'
          : 'Nice! ✨ Yash designs and builds modern websites. What kind of website are you thinking of?',
        suggestions: ['Landing Page', 'Business Website', 'E-commerce'],
        suggestedLinks: [],
      };
    }

    if (/\b(fitness|wellness|health|therapy|mobile\s*app|app\s*design)\b/i.test(q)) {
      return {
        reply:
          'That sounds exciting! 💪 Yash has worked on wellness app design too. Are you starting from scratch or improving an existing app?',
        suggestions: ['Share My Idea', 'Discuss Requirements', 'Discuss Budget'],
        suggestedLinks: ['explore-work'],
      };
    }

    if (/\b(cost|price|pricing|quote|rate|budget|kitna|kharcha|paisa)\b/i.test(q)) {
      return {
        reply: isHinglish
          ? 'Project ke requirements par depend karega 😊 Thoda apne idea ke baare mein batao, phir hum aage discuss kar sakte hain.'
          : "It depends on your project's requirements 😊 Tell me a little about your idea, and we can go from there.",
        suggestions: ['Share My Idea', 'Discuss Requirements', 'Discuss Budget'],
        suggestedLinks: [],
      };
    }

    if (/\b(scratch|existing|redesign|requirements|timeline|week|month)\b/i.test(q)) {
      return {
        reply: isHinglish
          ? 'Got it! 👍 Aap chaho toh Yash ke saath directly apni requirements share kar sakte ho—woh best next step suggest kar denge.'
          : 'Got it! 👍 Whenever you’re ready, you can share those details directly with Yash so he can map out the next steps.',
        suggestions: [],
        suggestedLinks: ['discuss-project', 'send-message', 'schedule-call'],
      };
    }

    if (/\b(projects?|work|portfolio)\b/i.test(q)) {
      return {
        reply:
          "Yash's recent work spans brand identity sketches, the THERAPY wellness app, Apex Agency, Fyle My Style web UI, and video editing setups. Want to explore them?",
        suggestions: ['Discuss an Idea', 'Explore Skills'],
        suggestedLinks: ['explore-work'],
      };
    }

    if (/\b(skills?|tools?|figma|react|adobe)\b/i.test(q)) {
      return {
        reply:
          'Yash works across UI/UX design, graphic design, video editing, and AI-assisted development—using Figma, Adobe Creative Cloud, React, and AI coding tools.',
        suggestions: ['Explore Yash\'s Work', 'Discuss an Idea'],
        suggestedLinks: ['skills'],
      };
    }

    // Never repeat suggestions already selected by the user
    const used = new Set(currentHistory.filter((t) => t.role === 'user').map((t) => t.text.trim().toLowerCase()));
    used.add(q);
    return {
      reply: isHinglish
        ? 'Interesting! 😊 Thoda aur detail batao—kya aap koi idea discuss karna chahte ho, collaboration explore kar rahe ho, ya Yash ka work dekhna chahte ho?'
        : "Gotcha! 😊 Tell me a bit more—are you exploring an idea, a collaboration, or checking out Yash's work?",
      suggestions: ['Discuss an Idea', 'Explore a Collaboration', "Explore Yash's Work"].filter((s) => !used.has(s.toLowerCase())),
      suggestedLinks: [],
    };
  }

  function createRobotSvg(idPrefix) {
    return `
      <svg class="ai-robot-svg" viewBox="-14 -14 148 154" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="${idPrefix}-auraGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#00e5ff" stop-opacity="0.34"/>
            <stop offset="65%" stop-color="#00e5ff" stop-opacity="0.08"/>
            <stop offset="100%" stop-color="#00e5ff" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="${idPrefix}-bodyGrad" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="58%" stop-color="#e5eef8"/>
            <stop offset="100%" stop-color="#9cb2c9"/>
          </radialGradient>
          <radialGradient id="${idPrefix}-headGrad" cx="34%" cy="26%" r="74%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="62%" stop-color="#e8f1fb"/>
            <stop offset="100%" stop-color="#a2b7ce"/>
          </radialGradient>
          <linearGradient id="${idPrefix}-visorGrad" x1="25%" y1="15%" x2="80%" y2="95%">
            <stop offset="0%" stop-color="#192433"/>
            <stop offset="55%" stop-color="#090d14"/>
            <stop offset="100%" stop-color="#04070b"/>
          </linearGradient>
          <radialGradient id="${idPrefix}-shadowGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#00e5ff" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="#00e5ff" stop-opacity="0"/>
          </radialGradient>
          <filter id="${idPrefix}-cyanGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.2" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <ellipse class="ai-robot-aura" cx="60" cy="60" rx="56" ry="56" fill="url(#${idPrefix}-auraGrad)"/>
        <ellipse class="ai-robot-shadow" cx="60" cy="117" rx="31" ry="6.5" fill="url(#${idPrefix}-shadowGrad)"/>

        <g class="ai-robot-float">
          <g class="ai-robot-tilt">
            <!-- Antenna -->
            <line x1="60" y1="18" x2="60" y2="9" stroke="#9db2c8" stroke-width="3" stroke-linecap="round"/>
            <circle cx="60" cy="7.5" r="4.2" fill="#00e5ff" filter="url(#${idPrefix}-cyanGlow)"/>
            <circle cx="58.8" cy="6.2" r="1.4" fill="#ffffff" opacity="0.85"/>

            <!-- Left Arm -->
            <g class="ai-robot-arm-left">
              <rect x="20" y="72" width="13" height="27" rx="6.5" fill="url(#${idPrefix}-bodyGrad)" stroke="#ffffff" stroke-opacity="0.65" stroke-width="0.8"/>
              <circle cx="26.5" cy="78" r="2.2" fill="#00e5ff" opacity="0.7"/>
            </g>

            <!-- Right Arm (waves in welcome state) -->
            <g class="ai-robot-arm-right">
              <rect x="87" y="72" width="13" height="27" rx="6.5" fill="url(#${idPrefix}-bodyGrad)" stroke="#ffffff" stroke-opacity="0.65" stroke-width="0.8"/>
              <circle cx="93.5" cy="78" r="2.2" fill="#00e5ff" opacity="0.7"/>
            </g>

            <!-- Rounded 3D Body -->
            <g class="ai-robot-body-breathe">
              <rect x="33" y="68" width="54" height="39" rx="19" fill="url(#${idPrefix}-bodyGrad)" stroke="#ffffff" stroke-opacity="0.75" stroke-width="1"/>
              <path d="M44 74 C53 71, 67 71, 76 74" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
              <circle cx="60" cy="87" r="6.5" fill="#0a1320" stroke="#00e5ff" stroke-width="1.4" stroke-opacity="0.7"/>
              <circle cx="60" cy="87" r="3" fill="#00e5ff" filter="url(#${idPrefix}-cyanGlow)"/>
            </g>

            <!-- Side Ear Pods -->
            <rect x="19.5" y="34" width="9" height="20" rx="4.5" fill="#cddae8" stroke="#00e5ff" stroke-opacity="0.5" stroke-width="1"/>
            <rect x="91.5" y="34" width="9" height="20" rx="4.5" fill="#cddae8" stroke="#00e5ff" stroke-opacity="0.5" stroke-width="1"/>

            <!-- Rounded 3D Head -->
            <rect x="24" y="16" width="72" height="54" rx="25" fill="url(#${idPrefix}-headGrad)" stroke="#ffffff" stroke-opacity="0.85" stroke-width="1.2"/>
            <path d="M37 22 C49 18.5, 71 18.5, 83 22" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>

            <!-- Black Digital Visor -->
            <rect x="31" y="25" width="58" height="36" rx="16" fill="url(#${idPrefix}-visorGrad)" stroke="#00e5ff" stroke-opacity="0.55" stroke-width="1.3"/>
            <!-- Glass Specular Reflection -->
            <path d="M37 31 C45 27.5, 58 27.5, 68 29.5" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.22"/>

            <!-- Default Cyan Eyes -->
            <ellipse class="ai-robot-eye ai-robot-eye-left" cx="47.5" cy="41.5" rx="4.8" ry="6.2" fill="#00e5ff" filter="url(#${idPrefix}-cyanGlow)"/>
            <ellipse class="ai-robot-eye ai-robot-eye-right" cx="72.5" cy="41.5" rx="4.8" ry="6.2" fill="#00e5ff" filter="url(#${idPrefix}-cyanGlow)"/>

            <!-- Happy Curved Eyes -->
            <path class="ai-robot-eye-happy" d="M42.5 42.5 Q47.5 36.5 52.5 42.5" stroke="#00e5ff" stroke-width="3" stroke-linecap="round" fill="none" filter="url(#${idPrefix}-cyanGlow)"/>
            <path class="ai-robot-eye-happy" d="M67.5 42.5 Q72.5 36.5 77.5 42.5" stroke="#00e5ff" stroke-width="3" stroke-linecap="round" fill="none" filter="url(#${idPrefix}-cyanGlow)"/>

            <!-- Default Smile -->
            <path class="ai-robot-mouth-smile" d="M53.5 50.5 Q60 55 66.5 50.5" stroke="#00e5ff" stroke-width="2.2" stroke-linecap="round" fill="none"/>

            <!-- Speaking Bars -->
            <g class="ai-robot-mouth-speak">
              <rect class="ai-speak-bar" x="53" y="49" width="3" height="6" rx="1.5" fill="#00e5ff"/>
              <rect class="ai-speak-bar" x="58.5" y="48" width="3" height="8" rx="1.5" fill="#00e5ff"/>
              <rect class="ai-speak-bar" x="64" y="49" width="3" height="6" rx="1.5" fill="#00e5ff"/>
            </g>

            <!-- Confused Mouth -->
            <path class="ai-robot-mouth-confused" d="M53 52 Q56.5 49 60 52 Q63.5 55 67 51" stroke="#ffd27d" stroke-width="2.2" stroke-linecap="round" fill="none"/>

            <!-- Hi Greeting Pill (welcome state) -->
            <g class="ai-robot-hi-badge">
              <rect x="76" y="1" width="32" height="17" rx="8.5" fill="#0d1826" stroke="#00e5ff" stroke-width="1.3"/>
              <text x="92" y="12.5" text-anchor="middle" fill="#00e5ff" font-size="9.5" font-weight="700" font-family="Poppins, sans-serif">Hi!</text>
            </g>

            <!-- Thinking Indicator Pill -->
            <g class="ai-robot-thinking-badge">
              <rect x="78" y="4" width="30" height="16" rx="8" fill="#0d1826" stroke="#00e5ff" stroke-width="1.2"/>
              <circle class="ai-think-dot" cx="86" cy="12" r="2.1" fill="#00e5ff"/>
              <circle class="ai-think-dot" cx="93" cy="12" r="2.1" fill="#00e5ff"/>
              <circle class="ai-think-dot" cx="100" cy="12" r="2.1" fill="#00e5ff"/>
            </g>

            <!-- Error / Confused Badge -->
            <g class="ai-robot-error-badge">
              <circle cx="96" cy="14" r="10" fill="#17202e" stroke="#ffd27d" stroke-width="1.3"/>
              <text x="96" y="18" text-anchor="middle" fill="#ffd27d" font-size="12" font-weight="700" font-family="Poppins, sans-serif">?</text>
            </g>
          </g>
        </g>
      </svg>
    `;
  }

  function initAssistant() {
    if (document.querySelector('.ai-companion')) return;

    const root = document.createElement('aside');
    root.className = 'ai-companion';
    root.dataset.state = 'idle';
    root.setAttribute('aria-label', 'AI Portfolio Assistant');

    root.innerHTML = `
      <div class="ai-panel" role="dialog" aria-modal="false" aria-labelledby="ai-assistant-title" aria-hidden="true">
        <header class="ai-panel-header">
          <div class="ai-header-brand">
            <div class="ai-mini-avatar" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <rect x="4" y="6" width="16" height="12" rx="6" fill="#09111b" stroke="#00e5ff" stroke-width="1.6"/>
                <circle cx="9.5" cy="11.5" r="1.6" fill="#00e5ff"/>
                <circle cx="14.5" cy="11.5" r="1.6" fill="#00e5ff"/>
                <path d="M9.5 14.8 Q12 16.5 14.5 14.8" stroke="#00e5ff" stroke-width="1.4" stroke-linecap="round"/>
              </svg>
            </div>
            <div class="ai-header-copy">
              <h2 class="ai-header-title" id="ai-assistant-title">Yash's AI Companion</h2>
              <p class="ai-header-status"><span class="ai-status-dot" aria-hidden="true"></span><span class="ai-status-text">Online</span></p>
            </div>
          </div>
          <div class="ai-header-actions">
            <button class="ai-icon-btn" type="button" data-action="restart" aria-label="Restart conversation" title="Restart conversation">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>
              </svg>
            </button>
            <button class="ai-icon-btn" type="button" data-action="minimize" aria-label="Minimize chat" title="Minimize">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </button>
            <button class="ai-icon-btn" type="button" data-action="close" aria-label="Close chat" title="Close">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
                <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
              </svg>
            </button>
          </div>
        </header>

        <div class="ai-messages" role="log" aria-live="polite" aria-relevant="additions"></div>

        <div class="ai-starter-actions" aria-label="Quick actions" hidden></div>

        <form class="ai-form">
          <input class="ai-input" type="text" maxlength="500" autocomplete="off" placeholder="What's on your mind?" aria-label="What's on your mind?">
          <button class="ai-send-btn" type="submit" aria-label="Send message" disabled>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </form>
      </div>

      <div class="ai-welcome" role="button" tabindex="0" aria-label="Open AI portfolio assistant">
        <p class="ai-welcome-text">${WELCOME_TEXT}</p>
        <button class="ai-welcome-close" type="button" aria-label="Dismiss welcome message">×</button>
      </div>

      <div class="ai-dock">
        <button class="ai-launcher" type="button" aria-label="Open AI portfolio assistant" aria-expanded="false">
          ${createRobotSvg('yb-ai')}
        </button>
      </div>
    `;

    document.body.appendChild(root);

    const panel = root.querySelector('.ai-panel');
    const messagesEl = root.querySelector('.ai-messages');
    const starterEl = root.querySelector('.ai-starter-actions');
    const form = root.querySelector('.ai-form');
    const input = root.querySelector('.ai-input');
    const sendBtn = root.querySelector('.ai-send-btn');
    const welcomeEl = root.querySelector('.ai-welcome');
    const welcomeCloseBtn = root.querySelector('.ai-welcome-close');
    const launcherBtn = root.querySelector('.ai-launcher');
    const statusTextEl = root.querySelector('.ai-status-text');

    let isOpen = false;
    let isBusy = false;
    let activeRequest = null;
    let stateResetTimer = null;
    let focusTimer = null;
    let welcomeTimer = null;
    let starterHideTimer = null;
    let history = [];
    const askedLower = new Set();

    const STATUS_LABELS = {
      idle: 'Online',
      welcome: 'Hi! Ready to help',
      hover: 'Ready to chat',
      listening: 'Listening...',
      thinking: 'Thinking...',
      answering: 'Replying...',
      error: 'Hmm, try again',
    };

    function setRobotState(nextState, resetAfterMs = 0) {
      clearTimeout(stateResetTimer);
      root.dataset.state = nextState;
      statusTextEl.textContent = STATUS_LABELS[nextState] || 'Online';

      if (resetAfterMs > 0) {
        stateResetTimer = setTimeout(() => {
          if (isBusy) return;
          setRobotState(isOpen && document.activeElement === input ? 'listening' : 'idle');
        }, resetAfterMs);
      }
    }

    function dismissWelcome(persist = true) {
      clearTimeout(welcomeTimer);
      welcomeEl.classList.remove('is-visible');
      if (persist) {
        try {
          sessionStorage.setItem(WELCOME_STORAGE_KEY, '1');
        } catch {
          // Ignore storage restrictions.
        }
      }
      if (root.dataset.state === 'welcome') {
        setRobotState('idle');
      }
    }

    function scrollMessagesToBottom() {
      messagesEl.scrollTo({ top: messagesEl.scrollHeight, behavior: 'smooth' });
    }

    function triggerAction(actionKey) {
      const targetMeta = ACTION_LINKS[actionKey];
      if (!targetMeta || targetMeta.type !== 'scroll') return;
      const targetEl = document.querySelector(targetMeta.selector);
      if (!targetEl) return;

      if (window.innerWidth <= 700) {
        closePanel(true);
      }
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

      if (targetMeta.focusSelector) {
        const focusEl = document.querySelector(targetMeta.focusSelector);
        if (focusEl) {
          setTimeout(() => focusEl.focus({ preventScroll: true }), 420);
        }
      }
    }

    function clearDynamicSuggestions() {
      messagesEl.querySelectorAll('.ai-dynamic-suggestions').forEach((container) => {
        container.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          container.remove();
          return;
        }
        container.classList.add('is-fading');
        setTimeout(() => container.remove(), 180);
      });
    }

    function hideStarterActions() {
      if (starterEl.hidden || starterEl.classList.contains('is-hiding')) return;
      starterEl.querySelectorAll('.ai-action-card').forEach((b) => { b.disabled = true; });
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        starterEl.hidden = true;
        return;
      }
      starterEl.classList.add('is-hiding');
      clearTimeout(starterHideTimer);
      starterHideTimer = setTimeout(() => {
        starterEl.hidden = true;
        starterEl.classList.remove('is-hiding');
      }, 200);
    }

    function appendMessage(role, text, options = {}) {
      const { suggestedLinks = [], suggestions = [], isError = false } = options;

      const wrapper = document.createElement('div');
      wrapper.className = `ai-msg is-${role}${isError ? ' is-error' : ''}`;

      const bubble = document.createElement('div');
      bubble.className = 'ai-bubble';
      bubble.textContent = text;
      wrapper.appendChild(bubble);

      if (role === 'assistant' && suggestedLinks.length > 0) {
        const actions = document.createElement('div');
        actions.className = 'ai-msg-actions';
        for (const key of suggestedLinks) {
          const meta = ACTION_LINKS[key];
          if (!meta) continue;
          if (meta.type === 'link') {
            const link = document.createElement('a');
            link.className = `ai-nav-btn${meta.primary ? ' is-primary' : ''}`;
            link.href = meta.href;
            if (meta.external) {
              link.target = '_blank';
              link.rel = 'noopener noreferrer';
            }
            link.textContent = `${meta.label} →`;
            actions.appendChild(link);
          } else {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `ai-nav-btn${meta.primary ? ' is-primary' : ''}`;
            btn.textContent = `${meta.label} →`;
            btn.addEventListener('click', () => triggerAction(key));
            actions.appendChild(btn);
          }
        }
        if (actions.children.length > 0) {
          wrapper.appendChild(actions);
        }
      }

      if (role === 'assistant' && suggestions.length > 0) {
        const validSuggestions = suggestions
          .filter((s) => typeof s === 'string' && s.trim() && !askedLower.has(s.trim().toLowerCase()))
          .slice(0, 3);

        if (validSuggestions.length > 0) {
          const sugWrap = document.createElement('div');
          sugWrap.className = 'ai-dynamic-suggestions';
          sugWrap.setAttribute('aria-label', 'Suggested follow-ups');
          for (const label of validSuggestions) {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'ai-chip';
            chip.textContent = label;
            chip.addEventListener('click', () => {
              if (isBusy) return;
              sendMessage(label);
            });
            sugWrap.appendChild(chip);
          }
          wrapper.appendChild(sugWrap);
        }
      }

      messagesEl.appendChild(wrapper);
      scrollMessagesToBottom();
    }

    function showTypingIndicator() {
      const indicator = document.createElement('div');
      indicator.className = 'ai-msg is-assistant ai-typing-wrap';
      indicator.innerHTML = '<div class="ai-typing" aria-label="Assistant is typing"><span></span><span></span><span></span></div>';
      messagesEl.appendChild(indicator);
      scrollMessagesToBottom();
      return indicator;
    }

    function syncComposer() {
      sendBtn.disabled = isBusy || !input.value.trim();
      starterEl.querySelectorAll('.ai-action-card').forEach((card) => {
        card.disabled = isBusy;
      });
      messagesEl.querySelectorAll('.ai-dynamic-suggestions .ai-chip').forEach((chip) => {
        chip.disabled = isBusy;
      });
    }

    function renderStarterActions() {
      clearTimeout(starterHideTimer);
      starterEl.classList.remove('is-hiding');
      const cards = SMART_ACTION_CARDS.map((item) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'ai-action-card';
        button.dataset.prompt = item.prompt;
        button.innerHTML = `<span class="ai-action-icon" aria-hidden="true">${item.icon}</span><span>${item.label}</span>`;
        return button;
      });
      starterEl.replaceChildren(...cards);
      starterEl.hidden = false;
    }

    function seedInitialGreeting() {
      activeRequest?.abort();
      activeRequest = null;
      isBusy = false;
      input.value = '';
      messagesEl.replaceChildren();
      history = [];
      askedLower.clear();
      appendMessage('assistant', WELCOME_TEXT);
      renderStarterActions();
      syncComposer();
    }

    function playWelcomeWave() {
      if (isBusy) return;
      if (root.dataset.state === 'welcome') {
        root.dataset.state = 'idle';
        void root.offsetWidth;
      }
      setRobotState('welcome', 2100);
    }

    function openPanel() {
      isOpen = true;
      clearTimeout(focusTimer);
      dismissWelcome(true);
      root.classList.add('is-open');
      panel.setAttribute('aria-hidden', 'false');
      launcherBtn.setAttribute('aria-expanded', 'true');
      playWelcomeWave();
      focusTimer = setTimeout(() => {
        if (isOpen) {
          input.focus({ preventScroll: true });
        }
      }, 220);
    }

    function closePanel(minimizeOnly = false) {
      isOpen = false;
      clearTimeout(focusTimer);
      clearTimeout(stateResetTimer);
      if (document.activeElement === input || root.contains(document.activeElement)) {
        input.blur();
      }
      root.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
      launcherBtn.setAttribute('aria-expanded', 'false');
      if (!minimizeOnly) {
        dismissWelcome(true);
      }
      setRobotState(isBusy ? 'thinking' : 'idle');
    }

    function connectionMessage(message) {
      if (/\p{Script=Devanagari}/u.test(message)) return 'अभी कनेक्शन में थोड़ी दिक्कत है। क्या आप फिर से कोशिश करेंगे?';
      if (/\b(kya|kaise|bhai|yaar|chahiye|aap|mujhe|haan|nahi|hai)\b/i.test(message)) {
        return 'Abhi connect karne mein thodi dikkat aa rahi hai 😅 Ek baar phir try karoge?';
      }
      return "Looks like I'm having a little trouble connecting right now. 😅 Could you try again?";
    }

    class ChatReplyError extends Error {}

    async function requestReply(message, signal) {
      if (window.YBPWA?.isOffline?.() || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
        window.YBPWA?.showToast?.('chatbot');
        throw new ChatReplyError('Reconnect to the internet to chat with my AI companion. 🤖');
      }

      if (window.location.protocol === 'file:') {
        return getStaticFallback(message, history);
      }

      let response;
      try {
        response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message, history }),
          signal,
        });
      } catch (networkError) {
        if (networkError?.name === 'AbortError') {
          throw networkError;
        }
        const stillOnline = await (window.YBPWA?.reportNetworkFailure?.('chatbot') ?? Promise.resolve(false));
        if (!stillOnline) {
          throw new ChatReplyError('Reconnect to the internet to chat with my AI companion. 🤖');
        }
        throw networkError;
      }

      if (response.status === 404 || response.status === 405) {
        return getStaticFallback(message, history);
      }

      const data = await response.json().catch(() => null);
      if (!response.ok || typeof data?.reply !== 'string' || !data.reply.trim()) {
        throw new ChatReplyError(typeof data?.reply === 'string' ? data.reply : connectionMessage(message));
      }
      return data;
    }

    async function sendMessage(rawText) {
      const message = rawText.trim();
      if (!message || isBusy) return;

      const request = new AbortController();
      activeRequest = request;
      isBusy = true;
      const timeout = setTimeout(() => request.abort(), 14500);

      hideStarterActions();
      clearDynamicSuggestions();
      askedLower.add(message.toLowerCase());

      syncComposer();
      appendMessage('user', message);
      setRobotState('thinking');
      const typingEl = showTypingIndicator();

      try {
        const result = await requestReply(message, request.signal);
        if (activeRequest !== request) return;
        typingEl.remove();

        const validLinks = Array.isArray(result.suggestedLinks)
          ? result.suggestedLinks.filter((k) => Boolean(ACTION_LINKS[k])).slice(0, 3)
          : [];
        const validSuggestions = Array.isArray(result.suggestions) ? result.suggestions.slice(0, 3) : [];

        appendMessage('assistant', result.reply, {
          suggestedLinks: validLinks,
          suggestions: result.mode === 'clarification' ? [] : validSuggestions,
        });

        if (result.mode !== 'clarification') {
          history = [...history, { role: 'user', text: message }, { role: 'assistant', text: result.reply }].slice(-8);
        }
        setRobotState('answering', 1800);
      } catch (error) {
        if (activeRequest !== request) return;
        typingEl.remove();
        const reply = error instanceof ChatReplyError ? error.message : connectionMessage(message);
        appendMessage('assistant', reply, { isError: true });
        if (!input.value) input.value = message;
        setRobotState('error', 2600);
      } finally {
        clearTimeout(timeout);
        if (activeRequest === request) {
          activeRequest = null;
          isBusy = false;
          syncComposer();
        }
      }
    }

    seedInitialGreeting();

    // Welcome bubble after 3 seconds unless already dismissed.
    let wasDismissed = false;
    try {
      wasDismissed = sessionStorage.getItem(WELCOME_STORAGE_KEY) === '1';
    } catch {
      wasDismissed = false;
    }

    if (!wasDismissed) {
      welcomeTimer = setTimeout(() => {
        if (isOpen) return;
        welcomeEl.classList.add('is-visible');
        setRobotState('welcome', 2400);
      }, 3000);
    }

    launcherBtn.addEventListener('click', () => {
      if (isOpen) {
        closePanel(true);
      } else {
        openPanel();
      }
    });

    launcherBtn.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      if (!isBusy && root.dataset.state === 'idle') {
        setRobotState('hover');
      }
    });

    launcherBtn.addEventListener('pointerleave', (event) => {
      if (event.pointerType !== 'mouse') return;
      if (!isBusy && root.dataset.state === 'hover') {
        setRobotState(isOpen && document.activeElement === input ? 'listening' : 'idle');
      }
    });

    welcomeEl.addEventListener('click', (event) => {
      if (event.target.closest('.ai-welcome-close')) return;
      openPanel();
    });

    welcomeEl.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openPanel();
      }
    });

    welcomeCloseBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      dismissWelcome(true);
    });

    panel.querySelector('[data-action="minimize"]').addEventListener('click', () => closePanel(true));
    panel.querySelector('[data-action="close"]').addEventListener('click', () => closePanel(false));
    panel.querySelector('[data-action="restart"]').addEventListener('click', () => {
      seedInitialGreeting();
      playWelcomeWave();
      input.focus({ preventScroll: true });
    });

    starterEl.addEventListener('click', (event) => {
      const card = event.target.closest('.ai-action-card');
      if (!card || isBusy) return;
      sendMessage(card.dataset.prompt || card.textContent);
    });

    input.addEventListener('input', () => {
      syncComposer();
      if (input.value.trim().length > 0) {
        hideStarterActions();
      }
      if (!isBusy) {
        setRobotState(input.value.trim().length > 0 ? 'listening' : 'idle');
      }
    });

    input.addEventListener('focus', () => {
      if (!isBusy && isOpen && root.dataset.state !== 'welcome') {
        setRobotState('listening');
      }
    });

    input.addEventListener('blur', () => {
      if (!isBusy && root.dataset.state === 'listening') {
        setRobotState('idle');
      }
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text || isBusy) return;
      input.value = '';
      sendBtn.disabled = true;
      sendMessage(text);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen) {
        closePanel(true);
        launcherBtn.focus({ preventScroll: true });
      }
    });
  }

  function scheduleMount() {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(initAssistant, { timeout: 600 });
    } else {
      setTimeout(initAssistant, 120);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleMount, { once: true });
  } else {
    scheduleMount();
  }
})();
