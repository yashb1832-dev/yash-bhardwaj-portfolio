const contactForm = document.querySelector('.contact-form');
const formStatus = document.querySelector('#form-status');

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();

  // Replace this demo handler with the real submission request when an endpoint is available.
  formStatus.textContent = 'Demo only. Your message was not sent.';
});

contactForm.addEventListener('input', () => {
  formStatus.textContent = '';
});

contactForm.querySelector('button[type=submit]').disabled = false;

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
