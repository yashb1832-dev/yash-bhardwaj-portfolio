(() => {
  const WELCOME_STORAGE_KEY = 'yb_ai_welcome_dismissed';
  const WELCOME_TEXT =
    "Hey there! 👋 I'm your AI portfolio assistant. Want to know more about my work, skills, or experience? Let's chat!";

  const SUGGESTED_QUESTIONS = [
    'Can you bring my idea to life?',
    'Are you open to new opportunities?',
    'How much would my project cost?',
  ];

  const ACTION_LINKS = {
    'discuss-project': {
      type: 'scroll',
      selector: '#contact-title',
      focusSelector: '#name',
      label: "Let's Discuss Your Project",
      primary: true,
    },
    'send-message': {
      type: 'link',
      href: 'mailto:yb500789@gmail.com?subject=Project%20Inquiry%20for%20Yash%20Bhardwaj',
      label: 'Send a Message',
      primary: true,
    },
    'schedule-call': {
      type: 'link',
      href: 'tel:9350708106',
      label: 'Schedule a Call',
    },
    'discuss-opportunity': {
      type: 'link',
      href: 'mailto:yb500789@gmail.com?subject=Opportunity%20for%20Yash%20Bhardwaj',
      label: 'Discuss an Opportunity',
      primary: true,
    },
    projects: { type: 'scroll', selector: '#projects-title', label: 'View Recent Projects' },
    skills: { type: 'scroll', selector: '#skills-title', label: 'Explore Skills' },
    tools: { type: 'scroll', selector: '#tools-title', label: 'See Tools & Tech' },
    faq: { type: 'scroll', selector: '#faq-title', label: 'Read FAQs' },
    contact: { type: 'scroll', selector: '#contact-title', label: 'Go to Contact' },
  };

  const LOCAL_FALLBACK_ANSWERS = {
    idea: {
      reply:
        "Yes! Yash helps turn ideas into polished digital experiences across UI/UX design, graphic design, video editing, and AI-assisted development (from Figma concepts to responsive web and React builds).\n\nWhat type of project are you looking to create, and what timeline do you have in mind?",
      suggestedLinks: ['discuss-project', 'send-message', 'projects'],
    },
    opportunities: {
      reply:
        "Yash welcomes conversations about new projects, collaborations, and opportunities in UI/UX design, graphic design, video editing, and AI-assisted development.\n\nAre you exploring a specific project or team role, and what key requirements or timeline are you working with?",
      suggestedLinks: ['discuss-opportunity', 'schedule-call', 'send-message'],
    },
    cost: {
      reply:
        "Pricing depends on your project's scope, complexity, and deliverables—so there isn't a one-size-fits-all rate.\n\nIf you share your project type, key requirements, approximate budget, and target timeline, Yash can give you a tailored estimate directly.",
      suggestedLinks: ['discuss-project', 'schedule-call', 'send-message'],
    },
    projectDetails: {
      reply:
        "Thanks for sharing those details! Yash begins every project by aligning on goals, requirements, and a clear timeline.\n\nYou can send your brief directly to yb500789@gmail.com or connect by phone at (935)070-8106 so he can review it and suggest next steps.",
      suggestedLinks: ['discuss-project', 'send-message', 'schedule-call'],
    },
    skills: {
      reply:
        "Yash specializes in UI/UX Design (wireframes, prototypes, design systems, web & mobile apps), Graphic Design (brand identity & visual assets), Video Editing (motion graphics & color grading), and AI-Assisted Development (Figma to code & React).\n\nWhich of these areas fits what you're looking to build?",
      suggestedLinks: ['skills', 'projects', 'discuss-project'],
    },
    projects: {
      reply:
        "Yash's featured highlights include Brand Identity Sketches (Stylistic, TravelMedVault, Trophy QR), Therapy (Mobile UI), Video Editing Workspace, Apex Agency (Mobile UI), Fyle My Style (Web UI), and his Design & Development Workspace.\n\nWould you like to build something in a similar style?",
      suggestedLinks: ['projects', 'discuss-project'],
    },
    hire: {
      reply:
        "You can reach Yash directly at yb500789@gmail.com or (935)070-8106, download his resume from the header, or use the Contact section below.\n\nWhat kind of project or timeline would you like to discuss?",
      suggestedLinks: ['discuss-project', 'schedule-call', 'send-message'],
    },
    tools: {
      reply:
        'Yash works with Figma, Adobe XD, Photoshop, Illustrator, Premiere Pro, After Effects, React, VS Code, Codex, Claude, and Google Antigravity.',
      suggestedLinks: ['tools', 'skills'],
    },
    faq: {
      reply:
        'Yash starts by understanding your goals, audience, and requirements, then establishes a clear timeline before starting. He also redesigns existing apps and websites and integrates AI workflows.',
      suggestedLinks: ['faq', 'discuss-project'],
    },
  };

  function getLocalFallback(question) {
    const q = question.trim().toLowerCase();
    const isHinglish = /\b(kya|kaise|kaisa|namaste|shukriya|dhanyawad|bhai|yaar|btao|batao|karna|chahiye|kitna|paisa|kharcha|kaam|aap|tum|mera|meri|mujhe|haan|nahi)\b/i.test(q);

    if (/^(hi+|hii+|hello+|hey+|helo+|hola|namaste|good\s*(morning|afternoon|evening)|gm|yo+|sup|wassup|what'?s\s*up|kya\s*haal(\s*hai)?|kaise\s*ho)\b[!.\s?]*$/i.test(q)) {
      return {
        reply: isHinglish
          ? "Hey! 😊 Sab badhiya! Main Yash ka AI portfolio assistant hoon—batao aaj kya dekhna pasand karoge, ya kisi project ke baare mein baat karni hai?"
          : "Hey there! 😊 Good to see you here. I'm Yash's AI assistant—just exploring his portfolio, or working on something cool yourself?",
        suggestedLinks: [],
      };
    }
    if (/^(thanks?|thank\s*you|thx|ty|cool|nice|awesome|great|ok+|okay|shukriya|dhanyawad|badhiya)\b[!.\s]*$/i.test(q)) {
      return {
        reply: isHinglish
          ? "Anytime! 😊 Aur kuch jaanna ho toh bina jhijhak pooch lena."
          : "Anytime! 😊 Feel free to ask if anything else comes to mind.",
        suggestedLinks: [],
      };
    }
    if (/\b(who\s+are\s+you|are\s+you\s+(a\s+)?(bot|ai|real|human|yash)|tum\s+kaun|kaun\s+ho)\b/i.test(q)) {
      return {
        reply: isHinglish
          ? "Main Yash Bhardwaj ka AI portfolio assistant hoon! 🤖 Main unke designs, projects aur skills ke baare mein help kar sakta hoon, aur agar aap connect karna chahein toh unse milwa bhi sakta hoon."
          : "I'm Yash Bhardwaj's AI portfolio assistant! 🤖 I'm here to help you explore his work and answer questions, or help connect you directly with Yash if you'd like to collaborate.",
        suggestedLinks: [],
      };
    }
    if (q.includes('cost') || q.includes('price') || q.includes('pricing') || q.includes('how much') || q.includes('quote') || q.includes('rate') || q.includes('kitna') || q.includes('kharcha') || q.includes('paisa')) {
      return LOCAL_FALLBACK_ANSWERS.cost;
    }
    if (q.includes('opportunit') || q.includes('open to') || q.includes('available') || q.includes('job') || q.includes('position') || q.includes('role') || q.includes('hiring')) {
      return LOCAL_FALLBACK_ANSWERS.opportunities;
    }
    if (q.includes('bring my idea') || q.includes('idea to life') || q.includes('idea') || q.includes('can you build') || q.includes('can you design') || q.includes('banwana') || q.includes('banana')) {
      return LOCAL_FALLBACK_ANSWERS.idea;
    }
    if (
      /\b(week|weeks|month|months|budget|deadline|timeline|mvp|landing page|ecommerce|e-commerce|dashboard|saas|redesign)\b/i.test(q) ||
      /(\$|₹|\binr\b|\busd\b)/i.test(q)
    ) {
      return LOCAL_FALLBACK_ANSWERS.projectDetails;
    }
    if (q.includes('skill') || q.includes('experience') || q.includes('service') || q.includes('do you do') || q.includes('kya karta')) {
      return LOCAL_FALLBACK_ANSWERS.skills;
    }
    if (q.includes('project') || q.includes('work') || q.includes('therapy') || q.includes('apex') || q.includes('fyle') || q.includes('sketch') || q.includes('kaam')) {
      return LOCAL_FALLBACK_ANSWERS.projects;
    }
    if (q.includes('hire') || q.includes('contact') || q.includes('email') || q.includes('phone') || q.includes('call') || q.includes('reach') || q.includes('resume') || q.includes('cv')) {
      return LOCAL_FALLBACK_ANSWERS.hire;
    }
    if (q.includes('tool') || q.includes('figma') || q.includes('react') || q.includes('adobe') || q.includes('software')) {
      return LOCAL_FALLBACK_ANSWERS.tools;
    }
    if (q.includes('process') || q.includes('long') || q.includes('ai')) {
      return LOCAL_FALLBACK_ANSWERS.faq;
    }
    return null;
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

        <div class="ai-chips" aria-label="Suggested questions">
          ${SUGGESTED_QUESTIONS.map(
            (q) => `<button class="ai-chip" type="button">${q}</button>`
          ).join('')}
        </div>

        <form class="ai-form">
          <input class="ai-input" type="text" maxlength="500" autocomplete="off" placeholder="Ask me anything about my work..." aria-label="Ask me anything about my work">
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
    const chipsEl = root.querySelector('.ai-chips');
    const form = root.querySelector('.ai-form');
    const input = root.querySelector('.ai-input');
    const sendBtn = root.querySelector('.ai-send-btn');
    const welcomeEl = root.querySelector('.ai-welcome');
    const welcomeCloseBtn = root.querySelector('.ai-welcome-close');
    const launcherBtn = root.querySelector('.ai-launcher');
    const statusTextEl = root.querySelector('.ai-status-text');

    let isOpen = false;
    let isBusy = false;
    let stateResetTimer = null;
    let focusTimer = null;
    let welcomeTimer = null;
    let history = [];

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

    function appendMessage(role, text, options = {}) {
      const { suggestedLinks = [], isError = false, recordHistory = true } = options;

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
        wrapper.appendChild(actions);
      }

      messagesEl.appendChild(wrapper);
      scrollMessagesToBottom();

      if (recordHistory) {
        history.push({ role, text });
        if (history.length > 16) {
          history = history.slice(-16);
        }
      }
    }

    function showTypingIndicator() {
      const indicator = document.createElement('div');
      indicator.className = 'ai-msg is-assistant ai-typing-wrap';
      indicator.innerHTML = '<div class="ai-typing" aria-label="Assistant is typing"><span></span><span></span><span></span></div>';
      messagesEl.appendChild(indicator);
      scrollMessagesToBottom();
      return indicator;
    }

    function seedInitialGreeting() {
      messagesEl.innerHTML = '';
      history = [];
      appendMessage(
        'assistant',
        "Hi! 👋 I'm Yash's AI assistant. Whether you have a project idea, want to explore his work, or are looking to collaborate—how can I help today?",
        { recordHistory: false }
      );
      chipsEl.hidden = false;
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

    async function requestReply(userMessage, priorHistory) {
      const fallback = getLocalFallback(userMessage);

      // When opened via file://, respond cleanly with verified local knowledge.
      if (window.location.protocol === 'file:') {
        if (fallback) return fallback;
        return {
          reply:
            "I'm in offline mode right now, though I'd still love to help! You can ask about Yash's design or dev work, recent projects, or how to get in touch.",
          suggestedLinks: [],
        };
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage, history: priorHistory }),
      });

      if (response.ok) {
        return response.json();
      }

      const errBody = await response.json().catch(() => ({}));
      if (response.status === 429) {
        const rateErr = new Error(errBody.message || 'Too many requests. Please wait a moment and try again.');
        rateErr.isRateLimit = true;
        throw rateErr;
      }

      if (fallback) {
        return fallback;
      }

      if (errBody.error === 'AI_NOT_CONFIGURED' || response.status === 404 || response.status === 405) {
        return {
          reply:
            "I'm in local portfolio mode right now—feel free to ask about Yash's UI/UX design, branding, video editing, or recent projects, and I'll point you in the right direction!",
          suggestedLinks: [],
        };
      }

      throw new Error(errBody.message || 'Unable to reach AI service.');
    }

    async function sendMessage(rawText) {
      const message = rawText.trim();
      if (!message || isBusy) return;

      const priorHistory = history.slice();
      isBusy = true;
      sendBtn.disabled = true;
      appendMessage('user', message);
      setRobotState('thinking');
      const typingEl = showTypingIndicator();

      try {
        const result = await requestReply(message, priorHistory);
        typingEl.remove();
        appendMessage('assistant', result.reply, {
          suggestedLinks: Array.isArray(result.suggestedLinks) ? result.suggestedLinks : [],
        });
        setRobotState('answering', 1800);
      } catch (err) {
        typingEl.remove();
        const fallback = !err.isRateLimit ? getLocalFallback(message) : null;
        if (fallback) {
          appendMessage('assistant', fallback.reply, { suggestedLinks: fallback.suggestedLinks });
          setRobotState('answering', 1600);
        } else {
          appendMessage(
            'assistant',
            err.isRateLimit
              ? err.message
              : "Hmm, I couldn't connect to the AI service right now. You can still explore Yash's projects or reach him directly at yb500789@gmail.com or (935)070-8106.",
            { suggestedLinks: ['discuss-project', 'send-message'], isError: true }
          );
          setRobotState('error', 2600);
        }
      } finally {
        isBusy = false;
        sendBtn.disabled = input.value.trim().length === 0;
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

    chipsEl.addEventListener('click', (event) => {
      const chip = event.target.closest('.ai-chip');
      if (!chip || isBusy) return;
      sendMessage(chip.textContent);
    });

    input.addEventListener('input', () => {
      sendBtn.disabled = isBusy || input.value.trim().length === 0;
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
