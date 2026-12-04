(() => {
  const SCROLL_KEY = 'yb_portfolio_scroll';
  const RETURN_KEY = 'yb_return_from_case_study';

  const root = document.querySelector('[data-case-study]');
  if (!root) return;

  const slug = root.dataset.caseStudy;
  const project = window.PORTFOLIO_CASE_STUDIES?.[slug];
  if (!project) return;

  function escapeHtml(str) {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  root.innerHTML = `
    <header class="cs-topbar">
      <div class="cs-container cs-topbar-inner">
        <a class="cs-back-btn" href="../../#projects-title" data-back-to-portfolio>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
          </svg>
          <span>Back to Portfolio</span>
        </a>
        <span class="cs-topbar-index">${escapeHtml(project.indexLabel)}</span>
      </div>
    </header>

    <main class="cs-container cs-main">
      <section class="cs-hero" aria-labelledby="cs-project-title">
        <div class="cs-hero-head">
          <div>
            <p class="cs-eyebrow">${escapeHtml(project.category)}</p>
            <h1 class="cs-title" id="cs-project-title">${escapeHtml(project.title)}</h1>
            <p class="cs-tagline">${escapeHtml(project.tagline)}</p>
          </div>
          ${
            project.logo
              ? `<img class="cs-hero-logo" src="${escapeHtml(project.logo)}" alt="${escapeHtml(project.logoAlt || project.title)}">`
              : ''
          }
        </div>

        <figure class="cs-showcase-frame">
          <img src="${escapeHtml(project.heroImage)}" alt="${escapeHtml(project.heroAlt)}">
        </figure>

        <div class="cs-meta-strip" aria-label="Project details">
          <div class="cs-meta-item">
            <p class="cs-meta-label">ROLE</p>
            <p class="cs-meta-value">${escapeHtml(project.role)}</p>
          </div>
          <div class="cs-meta-item">
            <p class="cs-meta-label">CATEGORY</p>
            <p class="cs-meta-value">${escapeHtml(project.category)}</p>
          </div>
          <div class="cs-meta-item">
            <p class="cs-meta-label">TOOLS</p>
            <p class="cs-meta-value">${escapeHtml(project.tools)}</p>
          </div>
        </div>
      </section>

      <section class="cs-section cs-reveal" aria-labelledby="cs-overview-title">
        <h2 id="cs-overview-title"><span class="cs-section-num">01.</span>Project Overview</h2>
        <div class="cs-surface-box">
          <p class="cs-lead">${escapeHtml(project.overview)}</p>
        </div>

        <div class="cs-two-col">
          <article class="cs-cs-card">
            <div class="cs-cs-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>
              </svg>
            </div>
            <h3>The Challenge</h3>
            <p>${escapeHtml(project.challenge)}</p>
          </article>
          <article class="cs-cs-card">
            <div class="cs-cs-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/>
              </svg>
            </div>
            <h3>The Solution</h3>
            <p>${escapeHtml(project.solution)}</p>
          </article>
        </div>
      </section>

      <section class="cs-section cs-reveal" aria-labelledby="cs-features-title">
        <h2 id="cs-features-title"><span class="cs-section-num">02.</span>Key Features</h2>
        <div class="cs-features-grid">
          ${project.features
            .map(
              (feature, idx) => `
              <article class="cs-feature-item">
                <span class="cs-feature-index">0${idx + 1}</span>
                <h3>${escapeHtml(feature.title)}</h3>
                <p>${escapeHtml(feature.description)}</p>
              </article>
            `
            )
            .join('')}
        </div>
      </section>

      <section class="cs-section cs-reveal" aria-labelledby="cs-approach-title">
        <h2 id="cs-approach-title"><span class="cs-section-num">03.</span>Design Approach</h2>
        <div class="cs-approach-pillars">
          ${project.approach.pillars
            .map(
              (pillar) => `
              <article class="cs-approach-card">
                <h3>${escapeHtml(pillar.heading)}</h3>
                <p>${escapeHtml(pillar.text)}</p>
              </article>
            `
            )
            .join('')}
        </div>
        <div class="cs-process-flow" aria-label="Design workflow">
          ${project.approach.processSteps
            .map(
              (step) => `
              <div class="cs-process-step">
                <span>${escapeHtml(step.num)}</span>
                <strong>${escapeHtml(step.label)}</strong>
              </div>
            `
            )
            .join('')}
        </div>
      </section>

      <section class="cs-section cs-reveal" aria-labelledby="cs-wireframes-title">
        <div class="cs-section-heading">
          <h2 id="cs-wireframes-title"><span class="cs-section-num">04.</span>Wireframe Exploration</h2>
          <span class="cs-exploration-note">${escapeHtml(project.wireframes.badge)}</span>
        </div>
        <figure>
          <div class="cs-landscape-frame">
            <img loading="lazy" src="${escapeHtml(project.wireframes.image)}" alt="${escapeHtml(project.wireframes.alt)}">
          </div>
          <figcaption class="cs-caption-note">${escapeHtml(project.wireframes.caption)}</figcaption>
        </figure>
      </section>

      <section class="cs-section cs-reveal" aria-labelledby="cs-final-title">
        <h2 id="cs-final-title"><span class="cs-section-num">05.</span>Final Design</h2>
        <figure>
          <div class="cs-landscape-frame">
            <div class="cs-viewer-toolbar">
              <div class="cs-zoom-controls" aria-label="Image zoom controls">
                <button class="cs-tool-btn" type="button" data-inline-zoom="out" aria-label="Zoom out">−</button>
                <span class="cs-zoom-label" data-inline-zoom-label>100%</span>
                <button class="cs-tool-btn" type="button" data-inline-zoom="in" aria-label="Zoom in">+</button>
                <button class="cs-tool-btn" type="button" data-inline-zoom="reset">Reset</button>
              </div>
              <button class="cs-tool-btn" type="button" data-open-fullscreen>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>
                </svg>
                <span>Fullscreen Preview</span>
              </button>
            </div>
            <div class="cs-final-stage" data-final-stage>
              <img src="${escapeHtml(project.finalDesign.image)}" alt="${escapeHtml(project.finalDesign.alt)}" data-final-image>
            </div>
          </div>
          <figcaption class="cs-caption-note">${escapeHtml(project.finalDesign.caption)}</figcaption>
        </figure>
      </section>

      <section class="cs-section cs-reveal" aria-labelledby="cs-cta-title">
        <div class="cs-cta-card">
          <h2 id="cs-cta-title">${escapeHtml(project.cta.heading)}</h2>
          <p>${escapeHtml(project.cta.subheading)}</p>
          <a class="cs-cta-button" href="${escapeHtml(project.cta.href)}" data-cta-contact>
            <span>${escapeHtml(project.cta.label)}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>
    </main>

    <dialog class="cs-lightbox" aria-label="Fullscreen design preview" data-lightbox>
      <div class="cs-lightbox-shell">
        <div class="cs-lightbox-bar">
          <span class="cs-lightbox-title">${escapeHtml(project.title)} · Final Design</span>
          <div class="cs-zoom-controls">
            <button class="cs-tool-btn" type="button" data-modal-zoom="out" aria-label="Zoom out">−</button>
            <span class="cs-zoom-label" data-modal-zoom-label>100%</span>
            <button class="cs-tool-btn" type="button" data-modal-zoom="in" aria-label="Zoom in">+</button>
            <button class="cs-tool-btn" type="button" data-modal-zoom="reset">Reset</button>
            <button class="cs-tool-btn" type="button" data-close-fullscreen aria-label="Close fullscreen preview">Close ×</button>
          </div>
        </div>
        <div class="cs-lightbox-body">
          <img src="${escapeHtml(project.finalDesign.image)}" alt="${escapeHtml(project.finalDesign.alt)}" data-modal-image>
        </div>
      </div>
    </dialog>
  `;

  // Smooth entry transition
  requestAnimationFrame(() => {
    document.documentElement.classList.remove('is-entering');
  });

  // Scroll-reveal animation
  const reveals = root.querySelectorAll('.cs-reveal');
  if ('IntersectionObserver' in window && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -36px 0px' }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-revealed'));
  }

  // Inline zoom controls
  const finalStage = root.querySelector('[data-final-stage]');
  const finalImg = root.querySelector('[data-final-image]');
  const inlineLabel = root.querySelector('[data-inline-zoom-label]');
  const inlineOutBtn = root.querySelector('[data-inline-zoom="out"]');
  const inlineInBtn = root.querySelector('[data-inline-zoom="in"]');
  let inlineScale = 100;

  function applyInlineZoom(next) {
    inlineScale = Math.min(250, Math.max(100, next));
    finalImg.style.width = `${inlineScale}%`;
    finalStage.classList.toggle('is-zoomed', inlineScale > 100);
    inlineLabel.textContent = `${inlineScale}%`;
    inlineOutBtn.disabled = inlineScale <= 100;
    inlineInBtn.disabled = inlineScale >= 250;
    if (inlineScale === 100) {
      finalStage.scrollTo({ top: 0, left: 0 });
    }
  }

  applyInlineZoom(100);

  // Drag-to-pan when inline image is zoomed
  let isPanning = false;
  let panMoved = false;
  let panStartX = 0;
  let panStartY = 0;
  let panScrollLeft = 0;
  let panScrollTop = 0;

  finalStage.addEventListener('pointerdown', (event) => {
    if (inlineScale <= 100 || event.button !== 0) return;
    isPanning = true;
    panMoved = false;
    panStartX = event.clientX;
    panStartY = event.clientY;
    panScrollLeft = finalStage.scrollLeft;
    panScrollTop = finalStage.scrollTop;
  });

  window.addEventListener('pointermove', (event) => {
    if (!isPanning) return;
    const dx = event.clientX - panStartX;
    const dy = event.clientY - panStartY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) panMoved = true;
    finalStage.scrollLeft = panScrollLeft - dx;
    finalStage.scrollTop = panScrollTop - dy;
  });

  window.addEventListener('pointerup', () => {
    isPanning = false;
  });

  root.querySelectorAll('[data-inline-zoom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.inlineZoom;
      if (action === 'in') applyInlineZoom(inlineScale + 25);
      else if (action === 'out') applyInlineZoom(inlineScale - 25);
      else applyInlineZoom(100);
    });
  });

  // Fullscreen lightbox & zoom
  const lightbox = root.querySelector('[data-lightbox]');
  const modalImg = root.querySelector('[data-modal-image]');
  const modalLabel = root.querySelector('[data-modal-zoom-label]');
  const modalOutBtn = root.querySelector('[data-modal-zoom="out"]');
  const modalInBtn = root.querySelector('[data-modal-zoom="in"]');
  const openFsBtn = root.querySelector('[data-open-fullscreen]');
  const closeFsBtn = root.querySelector('[data-close-fullscreen]');
  let modalScale = 100;

  function getModalBaseWidth() {
    const ratio =
      modalImg.naturalWidth && modalImg.naturalHeight
        ? modalImg.naturalWidth / modalImg.naturalHeight
        : 16 / 9;
    const maxByWidth = Math.min(window.innerWidth * 0.92, 1340);
    const maxByHeight = Math.max(240, window.innerHeight - 130) * ratio;
    return Math.round(Math.min(maxByWidth, maxByHeight));
  }

  function applyModalZoom(next) {
    modalScale = Math.min(250, Math.max(100, next));
    const baseWidth = getModalBaseWidth();
    modalImg.style.width = `${Math.round(baseWidth * (modalScale / 100))}px`;
    modalLabel.textContent = `${modalScale}%`;
    modalOutBtn.disabled = modalScale <= 100;
    modalInBtn.disabled = modalScale >= 250;
  }

  function openLightbox() {
    if (typeof lightbox.showModal === 'function') {
      lightbox.showModal();
      applyModalZoom(100);
    }
  }

  openFsBtn.addEventListener('click', openLightbox);
  finalStage.addEventListener('click', () => {
    if (inlineScale === 100 && !panMoved) {
      openLightbox();
    }
  });
  closeFsBtn.addEventListener('click', () => lightbox.close());

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox || event.target.classList.contains('cs-lightbox-body')) {
      lightbox.close();
    }
  });

  root.querySelectorAll('[data-modal-zoom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.modalZoom;
      if (action === 'in') applyModalZoom(modalScale + 25);
      else if (action === 'out') applyModalZoom(modalScale - 25);
      else applyModalZoom(100);
    });
  });

  // Back to Portfolio navigation + scroll restoration
  const backBtn = root.querySelector('[data-back-to-portfolio]');
  backBtn.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    try {
      if (sessionStorage.getItem(SCROLL_KEY)) {
        sessionStorage.setItem(RETURN_KEY, '1');
      }
    } catch {
      // Ignore storage errors.
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const goBack = () => {
      try {
        const ref = document.referrer ? new URL(document.referrer) : null;
        if (ref && ref.origin === window.location.origin && ref.pathname !== window.location.pathname) {
          window.history.back();
          return;
        }
      } catch {
        // Fallback to direct portfolio link.
      }
      window.location.href = backBtn.href;
    };

    if (reducedMotion) {
      goBack();
      return;
    }

    document.documentElement.classList.add('is-leaving');
    setTimeout(goBack, 180);
  });

  // Clear gallery scroll restore when clicking Contact CTA
  const contactCta = root.querySelector('[data-cta-contact]');
  contactCta.addEventListener('click', () => {
    try {
      sessionStorage.removeItem(RETURN_KEY);
      sessionStorage.removeItem(SCROLL_KEY);
    } catch {
      // Ignore storage errors.
    }
  });
})();
