const EMAILJS_SERVICE_ID = 'service_aim9atc';
const EMAILJS_TEMPLATE_ID = 'template_kvwzz3r';
const EMAILJS_PUBLIC_KEY = 'kt93ZD1xfvWSGKNln';
const FORM_COOLDOWN_MS = 30000;
const LAST_SENT_AT_KEY = 'yb_contact_last_sent_at';
const LAST_SENT_SIG_KEY = 'yb_contact_last_sig';

const contactForm = document.querySelector('.contact-form');
const formStatus = document.querySelector('#form-status');
const sendButton = contactForm.querySelector('.send-button');
const sendButtonLabel = contactForm.querySelector('.send-button-label');
const nameInput = contactForm.querySelector('#name');
const emailInput = contactForm.querySelector('#email');
const messageInput = contactForm.querySelector('#message');
const honeypotInput = contactForm.querySelector('#website-honeypot');

const formLoadedAt = Date.now();
let isSubmitting = false;
let emailJsReady = false;

function initEmailJs() {
  if (!emailJsReady && window.emailjs && typeof window.emailjs.init === 'function') {
    window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
    emailJsReady = true;
  }
}

initEmailJs();

function clearFieldErrors() {
  contactForm.querySelectorAll('.field.is-invalid').forEach((field) => {
    field.classList.remove('is-invalid');
  });
}

function showFormError(message, invalidField = null) {
  clearFieldErrors();
  if (invalidField) {
    invalidField.closest('.field')?.classList.add('is-invalid');
    invalidField.focus({ preventScroll: true });
  }
  formStatus.className = 'form-status is-error';
  formStatus.textContent = message;
}

function showFormSuccess() {
  clearFieldErrors();
  formStatus.className = 'form-status';
  formStatus.innerHTML = `
    <div class="form-success-card">
      <h3>Message Sent Successfully! 🎉</h3>
      <p>Thanks for reaching out! I'll get back to you soon.</p>
    </div>
  `;
}

function isMeaninglessText(text) {
  const words = text.match(/\p{L}+/gu) || [];
  if (words.length === 0) return true;
  return words.every((word) => {
    const lower = word.toLowerCase();
    return (
      /^(.)\1{3,}$/u.test(lower) ||
      /^(?:asdf|qwer|zxcv|hjkl){1,}$/.test(lower) ||
      ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].some((row) => lower.length >= 5 && row.includes(lower)) ||
      (lower.length >= 7 && /^[bcdfghjklmnpqrstvwxz]+$/i.test(lower))
    );
  });
}

function validateContactFields() {
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const message = messageInput.value.trim();

  if (!name) {
    return { valid: false, field: nameInput, error: 'Please enter your name.' };
  }
  if (name.length < 2 || name.length > 80 || !/\p{L}{2}/u.test(name) || isMeaninglessText(name)) {
    return { valid: false, field: nameInput, error: 'Please enter a valid name (2–80 characters).' };
  }

  if (!email) {
    return { valid: false, field: emailInput, error: 'Please enter your email address.' };
  }
  if (
    email.length > 120 ||
    email.includes('..') ||
    !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)
  ) {
    return { valid: false, field: emailInput, error: 'Please enter a valid email address.' };
  }

  if (!message) {
    return { valid: false, field: messageInput, error: 'Please enter a brief message.' };
  }
  if (message.length < 10 || message.length > 1500) {
    return {
      valid: false,
      field: messageInput,
      error: 'Please write a message between 10 and 1500 characters.',
    };
  }
  if (isMeaninglessText(message)) {
    return {
      valid: false,
      field: messageInput,
      error: 'Please enter a meaningful message so I can understand how to help.',
    };
  }

  return { valid: true, data: { name, email, message } };
}

function setLoadingState(loading) {
  isSubmitting = loading;
  sendButton.disabled = loading;
  sendButton.classList.toggle('is-loading', loading);
  sendButton.setAttribute('aria-busy', String(loading));
  sendButtonLabel.textContent = loading ? 'Sending...' : 'Send Message';
}

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (isSubmitting) return;

  // Honeypot check: silently ignore automated bot fills without using EmailJS quota.
  if (honeypotInput && honeypotInput.value.trim() !== '') {
    contactForm.reset();
    showFormSuccess();
    return;
  }

  const check = validateContactFields();
  if (!check.valid) {
    showFormError(check.error, check.field);
    return;
  }

  if (Date.now() - formLoadedAt < 1200) {
    showFormError('Please take a moment before submitting your message.');
    return;
  }

  const signature = `${check.data.name}|${check.data.email.toLowerCase()}|${check.data.message}`;
  try {
    const lastSentAt = Number.parseInt(sessionStorage.getItem(LAST_SENT_AT_KEY) || '0', 10);
    const lastSig = sessionStorage.getItem(LAST_SENT_SIG_KEY) || '';
    if (lastSig === signature) {
      showFormError('You already sent this exact message. Thank you!');
      return;
    }
    const elapsed = Date.now() - lastSentAt;
    if (lastSentAt > 0 && elapsed < FORM_COOLDOWN_MS) {
      const waitSec = Math.ceil((FORM_COOLDOWN_MS - elapsed) / 1000);
      showFormError(`Please wait ${waitSec}s before sending another message.`);
      return;
    }
  } catch {
    // Ignore storage restrictions.
  }

  if (window.YBPWA?.isOffline?.() || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    window.YBPWA?.showToast?.('contact');
    showFormError("You're offline. Please reconnect to the internet to send your message.");
    return;
  }

  setLoadingState(true);
  formStatus.className = 'form-status';
  formStatus.textContent = '';

  try {
    initEmailJs();
    if (!window.emailjs || typeof window.emailjs.send !== 'function') {
      const stillOnline = await (window.YBPWA?.reportNetworkFailure?.('contact') ?? Promise.resolve(navigator.onLine !== false));
      if (!stillOnline) {
        showFormError("You're offline. Please reconnect to the internet to send your message.");
        return;
      }
      throw new Error('EmailJS SDK unavailable');
    }

    await window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      name: check.data.name,
      email: check.data.email,
      message: check.data.message,
      reply_to: check.data.email,
    });

    try {
      sessionStorage.setItem(LAST_SENT_AT_KEY, String(Date.now()));
      sessionStorage.setItem(LAST_SENT_SIG_KEY, signature);
    } catch {
      // Ignore storage restrictions.
    }

    contactForm.reset();
    showFormSuccess();
  } catch (error) {
    console.error('[contact-form] Send failed:', error?.status || error?.message || error);
    const stillOnline = await (window.YBPWA?.reportNetworkFailure?.('contact') ?? Promise.resolve(navigator.onLine !== false));
    if (!stillOnline) {
      showFormError("You're offline. Please reconnect to the internet to send your message.");
    } else {
      showFormError('Oops! Something went wrong. Please try again. 😊');
    }
  } finally {
    setLoadingState(false);
  }
});

contactForm.addEventListener('input', (event) => {
  const field = event.target.closest?.('.field');
  if (field) field.classList.remove('is-invalid');
  if (formStatus.classList.contains('is-error') || formStatus.querySelector('.form-success-card')) {
    formStatus.className = 'form-status';
    formStatus.textContent = '';
  }
});

sendButton.disabled = false;

if ('IntersectionObserver' in window && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -28px 0px' });

  document.querySelectorAll('.about, .skill-card, .contact').forEach((section) => {
    revealObserver.observe(section);
  });
}

const faqItems = document.querySelectorAll('.faq-item');
const faqCloseTimers = new WeakMap();

if (window.matchMedia('(hover: hover)').matches) {
  faqItems.forEach((item) => {
    item.addEventListener('mouseenter', () => {
      clearTimeout(faqCloseTimers.get(item));
      item.open = true;
    });

    item.addEventListener('mouseleave', () => {
      clearTimeout(faqCloseTimers.get(item));
      const timer = setTimeout(() => {
        item.open = false;
      }, 50);
      faqCloseTimers.set(item, timer);
    });
  });
}

const projectDialog = document.querySelector('.project-dialog');

if (typeof projectDialog.showModal === 'function') {
  const dialogTitle = projectDialog.querySelector('#project-detail-title');
  const dialogCategory = projectDialog.querySelector('#project-detail-category');
  const dialogDescription = projectDialog.querySelector('#project-detail-description');
  const dialogImage = projectDialog.querySelector('.project-dialog-image');
  let projectTrigger = null;

  document.querySelectorAll('button.project-trigger').forEach((button) => {
    button.hidden = false;
    button.addEventListener('click', () => {
      const image = button.closest('figure').querySelector('img');
      projectTrigger = button;
      dialogTitle.textContent = button.querySelector('.project-name').textContent;
      dialogCategory.textContent = button.querySelector('.project-category').textContent;
      dialogDescription.textContent = button.dataset.description;
      dialogImage.src = image.currentSrc || image.src;
      dialogImage.alt = image.alt;
      projectDialog.showModal();
    });
  });

  projectDialog.addEventListener('click', (event) => {
    if (event.target === projectDialog) projectDialog.close();
  });

  projectDialog.addEventListener('close', () => {
    projectTrigger?.focus({ preventScroll: true });
  });
}

const marquee = document.querySelector('.tools-marquee');
const toolsTrack = marquee.querySelector('.tools-track');
const loop = toolsTrack.firstElementChild.cloneNode(true);

loop.setAttribute('aria-hidden', 'true');
loop.removeAttribute('aria-label');
toolsTrack.append(loop);
marquee.classList.add('has-loop');

const CASE_STUDY_SCROLL_KEY = 'yb_portfolio_scroll';
const CASE_STUDY_RETURN_KEY = 'yb_return_from_case_study';

document.querySelectorAll('.project-case-study-link').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();

    try {
      sessionStorage.setItem(CASE_STUDY_SCROLL_KEY, String(window.scrollY));
      sessionStorage.setItem(CASE_STUDY_RETURN_KEY, '1');
    } catch {
      // Ignore storage errors.
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.location.href = link.href;
      return;
    }

    document.documentElement.classList.add('is-navigating');
    setTimeout(() => {
      window.location.href = link.href;
    }, 170);
  });
});

function restoreGalleryScroll() {
  document.documentElement.classList.remove('is-navigating');
  try {
    if (sessionStorage.getItem(CASE_STUDY_RETURN_KEY) !== '1') return;
    const savedY = Number.parseFloat(sessionStorage.getItem(CASE_STUDY_SCROLL_KEY) || '');
    sessionStorage.removeItem(CASE_STUDY_RETURN_KEY);
    if (Number.isFinite(savedY) && savedY > 0) {
      requestAnimationFrame(() => {
        window.scrollTo({ top: savedY, behavior: 'instant' });
      });
    }
  } catch {
    // Ignore storage errors.
  }
}

window.addEventListener('pageshow', restoreGalleryScroll);
restoreGalleryScroll();
