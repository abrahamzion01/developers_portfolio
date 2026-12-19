/* ==========================================================================
   Abraham Zion — Portfolio interactions
   Vanilla JavaScript, no build step, no external dependencies.
   Sections: theme · header & navigation · reveal · project filters ·
             case study dialog · contact form validation · small utilities
   ========================================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------------------
     Theme toggle (light / dark, persisted in localStorage)
     ------------------------------------------------------------------------ */
  const THEME_KEY = 'az-theme';
  const themeToggle = $('#theme-toggle');
  const themeMeta = $('meta[name="theme-color"]');

  function syncThemeUI() {
    const isDark = root.classList.contains('dark');
    const nextLabel = isDark ? 'Switch to light theme' : 'Switch to dark theme';
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', nextLabel);
      themeToggle.setAttribute('title', nextLabel);
    }
    if (themeMeta) themeMeta.setAttribute('content', isDark ? '#07100c' : '#f3efe5');
  }

  function setTheme(isDark, persist) {
    root.classList.toggle('dark', isDark);
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
      } catch (error) {
        /* Storage can be blocked in private contexts — the toggle still works. */
      }
    }
    syncThemeUI();
  }

  syncThemeUI();

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      setTheme(!root.classList.contains('dark'), true);
    });
  }

  window.addEventListener('storage', (event) => {
    if (event.key === THEME_KEY && event.newValue) {
      setTheme(event.newValue === 'dark', false);
    }
  });

  /* ------------------------------------------------------------------------
     Header state, scroll progress, active section and back-to-top
     ------------------------------------------------------------------------ */
  const header = $('#site-header');
  const progressBar = $('#scroll-progress');
  const toTopButton = $('#to-top');
  const sectionIds = ['home', 'about', 'expertise', 'projects', 'experience', 'contact'];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
  const navAnchors = $$('.nav-link[href^="#"], .mobile-link[href^="#"]');
  let activeSection = '';
  let scrollTicking = false;
  let contactInView = false;
  const contactSection = document.getElementById('contact');

  // Once the contact panel is on screen, tuck the back-to-top button away so it
  // never floats over the form fields (especially on small screens).
  if (contactSection && 'IntersectionObserver' in window) {
    const contactObserver = new IntersectionObserver(
      (entries) => {
        contactInView = entries[0].isIntersecting;
        requestScrollFrame();
      },
      { threshold: 0.15 }
    );
    contactObserver.observe(contactSection);
  }

  function updateActiveNav() {
    if (!sections.length) return;
    const probe = (header ? header.offsetHeight : 72) + 96;
    let current = '#' + sections[0].id;

    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= probe) current = '#' + section.id;
    });

    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) current = '#' + sections[sections.length - 1].id;

    if (current === activeSection) return;
    activeSection = current;

    navAnchors.forEach((link) => {
      if (link.getAttribute('href') === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  function onScrollFrame() {
    const y = window.scrollY || window.pageYOffset || 0;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;

    if (header) header.classList.toggle('is-scrolled', y > 16);
    if (progressBar) progressBar.style.transform = 'scaleX(' + (scrollable > 0 ? Math.min(y / scrollable, 1) : 0) + ')';
    if (toTopButton) toTopButton.classList.toggle('is-hidden', y < 560 || contactInView);

    updateActiveNav();
    scrollTicking = false;
  }

  function requestScrollFrame() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(onScrollFrame);
    }
  }

  window.addEventListener('scroll', requestScrollFrame, { passive: true });
  window.addEventListener('resize', requestScrollFrame);
  onScrollFrame();

  if (toTopButton) {
    toTopButton.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     Mobile navigation
     ------------------------------------------------------------------------ */
  const menuToggle = $('#menu-toggle');
  const mobileMenu = $('#mobile-menu');
  const menuOpenIcon = menuToggle ? $('.menu-open', menuToggle) : null;
  const menuCloseIcon = menuToggle ? $('.menu-close', menuToggle) : null;

  function setMobileMenu(open, returnFocus) {
    if (!menuToggle || !mobileMenu) return;
    mobileMenu.hidden = !open;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (header) header.classList.toggle('is-menu-open', open);
    if (menuOpenIcon) menuOpenIcon.classList.toggle('hidden', open);
    if (menuCloseIcon) menuCloseIcon.classList.toggle('hidden', !open);

    if (open) {
      const firstLink = $('a', mobileMenu);
      if (firstLink) firstLink.focus();
    } else if (returnFocus) {
      menuToggle.focus();
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      setMobileMenu(mobileMenu.hidden, false);
    });

    $$('a', mobileMenu).forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false, false));
    });

    document.addEventListener('click', (event) => {
      if (mobileMenu.hidden) return;
      if (!mobileMenu.contains(event.target) && !menuToggle.contains(event.target)) {
        setMobileMenu(false, false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileMenu.hidden) {
        setMobileMenu(false, true);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024 && !mobileMenu.hidden) setMobileMenu(false, false);
    });
  }

  /* ------------------------------------------------------------------------
     Scroll reveal (content stays visible when JS or IntersectionObserver is off)
     ------------------------------------------------------------------------ */
  const revealElements = $$('.reveal');

  if (!('IntersectionObserver' in window) || reduceMotion.matches) {
    revealElements.forEach((element) => element.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
    );

    revealElements.forEach((element) => revealObserver.observe(element));
  }

  /* ------------------------------------------------------------------------
     Project filters
     ------------------------------------------------------------------------ */
  const filterButtons = $$('[data-filter]');
  const projectCards = $$('[data-project-card]');
  const projectCount = $('#project-count');

  function applyFilter(filter) {
    let visibleProjects = 0;

    projectCards.forEach((card) => {
      const isPlaceholder = card.hasAttribute('data-cta');
      const categories = (card.dataset.categories || '').split(/\s+/);
      const show = filter === 'all' ? true : !isPlaceholder && categories.includes(filter);

      card.hidden = !show;
      card.classList.remove('animate-card-in');
      card.classList.add('is-visible');

      if (show && !isPlaceholder) {
        visibleProjects += 1;
        // Restart the entrance animation for cards that are still on screen.
        void card.offsetWidth;
        card.classList.add('animate-card-in');
      }
    });

    filterButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    });

    if (projectCount) {
      projectCount.textContent = visibleProjects + (visibleProjects === 1 ? ' project' : ' projects');
    }
  }

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => applyFilter(button.dataset.filter || 'all'));
  });

  /* ------------------------------------------------------------------------
     Case study dialog
     ------------------------------------------------------------------------ */
  const CASE_STUDIES = {
    'knowledge-assistant': {
      kicker: '01 · Full-stack AI · Next.js + OpenAI',
      title: 'Knowledge Assistant',
      tags: ['Next.js', 'TypeScript', 'Tailwind CSS', 'OpenAI API', 'RAG', 'Node.js'],
      challenge: 'Research across PDFs, Word documents and notes is slow — and generic chatbots answer confidently without showing where an answer came from. The goal was a private assistant that answers only from the documents it has been given, and proves it.',
      build: 'A Next.js App Router application with REST API routes for ingestion, document management and streaming chat. Uploaded files are parsed, split into overlapping chunks, embedded with OpenAI text-embedding-3-small and stored in a local vector index. Questions are embedded, matched by cosine similarity, and passed as context to gpt-4o-mini, which streams an answer with citations and relevance scores.',
      highlights: [
        'Parsers for PDF, DOCX, TXT and Markdown documents',
        'Streaming answers grounded in retrieved context, with source citations',
        'Document sidebar with upload, replace and delete flows',
        'Instructed to admit when an answer is not in the files, instead of guessing'
      ],
      links: [{ label: 'View source on GitHub', href: 'https://github.com/abrahamzion01/knowledge-assistant' }]
    },
    'zaieon-schools': {
      kicker: '02 · Full-stack platform · Flask + SQLite',
      title: 'ZAIEON Schools',
      tags: ['Python', 'Flask', 'SQLite', 'Jinja', 'Gunicorn', 'Docker', 'Pytest'],
      challenge: 'Schools often manage results, attendance, fees and parent communication across disconnected spreadsheets and paper. ZAIEON Schools brings those daily operations into one role-aware system built around the Nigerian school structure.',
      build: 'A Python and Flask application backed by SQLite, with server-rendered Jinja pages and portals for administrators, teachers, students and parents. The data layer models schools, academic years, terms, classes, enrollments, results, attendance, fee items and payments. A Docker image and Render blueprint run Gunicorn with two workers and four threads, a /healthz check and a persistent disk for the database.',
      highlights: [
        'Role-based portals for admins, teachers, students and parents',
        'Score entry, automatic grades, class positions and printable report cards',
        'Attendance registers and reports, term fees, payments and balances',
        'Docker + Gunicorn production setup and Pytest coverage across key flows'
      ],
      links: [{ label: 'View source on GitHub', href: 'https://github.com/abrahamzion01/zaieon-schools' }]
    },
    'support-automation-tool': {
      kicker: '03 · Backend AI · Python + OpenAI Responses API',
      title: 'Support Automation Tool',
      tags: ['Python', 'OpenAI API', 'TF-IDF', 'JSON KB', 'Pytest', 'GitHub Actions'],
      challenge: 'Support teams answer the same questions repeatedly, but letting an AI reply directly to customers is risky when it can hallucinate or miss company policy.',
      build: 'A Python pipeline that routes each message between support and general conversation. Support requests are classified with explainable weighted signals and confidence scores, matched against a local JSON knowledge base with deterministic TF-IDF-style cosine similarity, and drafted with the OpenAI Responses API. If OpenAI is unavailable, a deterministic local drafter takes over. Either way, a person must approve, edit or reject every support draft.',
      highlights: [
        'Explainable classifier with confidence scoring',
        'Weak retrieval matches are rejected rather than treated as evidence',
        'Grounded AI drafts with source IDs and grounding notes for reviewers',
        'Unit, mocked-AI and end-to-end tests wired into GitHub Actions'
      ],
      links: [{ label: 'View source on GitHub', href: 'https://github.com/abrahamzion01/support-automation-tool' }]
    },
    'skycast-weather': {
      kicker: '04 · Frontend · HTML, CSS & vanilla JavaScript',
      title: 'SkyCast Weather',
      tags: ['HTML5', 'CSS3', 'JavaScript', 'Open-Meteo API', 'Geolocation'],
      challenge: 'A weather check should be instant, readable on any screen and free of API-key setup or backend infrastructure.',
      build: 'A responsive dashboard built with semantic HTML, modern CSS and vanilla JavaScript. It calls the Open-Meteo geocoding and forecast APIs directly from the browser, optionally requests the device location, and renders current conditions, a five-day outlook, sunrise and sunset, UV index and condition-based tips.',
      highlights: [
        'Search for cities worldwide via Open-Meteo geocoding',
        'Optional device geolocation with a sensible Abuja default',
        'Current conditions, five-day forecast and practical weather tips',
        'Zero dependencies, no build step and no API keys'
      ],
      links: [{ label: 'View source on GitHub', href: 'https://github.com/abrahamzion01/weather_app' }]
    },
    'snake-game': {
      kicker: '05 · Frontend game · HTML5 Canvas + JavaScript',
      title: 'Snake Game',
      tags: ['HTML5 Canvas', 'CSS3', 'JavaScript', 'Local Storage'],
      challenge: 'A familiar game is a compact way to practise state management, input handling, collision logic and game-loop timing.',
      build: 'Built on the HTML5 Canvas with vanilla JavaScript. Arrow keys and WASD steer the snake, food spawns at random, and wall or self-collision ends the run. Score, best score, pause and resume, restart and an increasing speed curve are all handled in a small, dependency-free codebase.',
      highlights: [
        'Canvas rendering with keyboard controls (arrows + WASD)',
        'Wall and self-collision detection with pause, resume and restart',
        'High score persisted in Local Storage',
        'Difficulty rises as the score grows'
      ],
      links: [{ label: 'View source on GitHub', href: 'https://github.com/abrahamzion01/snake-game-' }]
    },
    'ascii-art': {
      kicker: '06 · Backend CLI · Go',
      title: 'ASCII Art Generator',
      tags: ['Go', 'CLI', 'File I/O', 'String processing'],
      challenge: 'Terminal tools are a great place to sharpen Go fundamentals — argument parsing, file I/O and precise string manipulation with no framework to hide behind.',
      build: 'A Go command-line program that accepts input and an optional banner name, loads the matching font file from a banner directory, maps every input character to its multi-line glyph and prints the composed banner to stdout. Standard, shadow and thinkertoy styles ship in the repository.',
      highlights: [
        'Three built-in banner styles selectable from the CLI',
        'Custom glyph rendering in pure Go with zero third-party dependencies',
        'File loading and layout logic separated into focused source files'
      ],
      links: [{ label: 'View source on GitHub', href: 'https://github.com/abrahamzion01/ascii-art' }]
    },
    'portfolio': {
      kicker: '07 · Frontend & delivery · HTML, Tailwind CSS, vanilla JS',
      title: 'Portfolio Website',
      tags: ['HTML5', 'Tailwind CSS v4', 'JavaScript', 'Vercel', 'GitHub'],
      challenge: 'A portfolio has to do two jobs at once: show engineering judgement and survive real-world use. It needed to load fast on a phone, read well in either theme, work without a framework, and stay easy to update without a CMS or a build server.',
      build: 'A static site with semantic HTML, a compiled Tailwind CSS v4 stylesheet and dependency-free JavaScript. The visual system is a custom "Signal & Slate" token set with light and dark palettes, self-hosted Manrope, Instrument Serif and JetBrains Mono, and hand-built components for the project cards, case-study dialog and contact form. Fonts are embedded as data URIs, interactions are progressively enhanced, and the site deploys to Vercel automatically from GitHub.',
      highlights: [
        'Filterable project grid with accessible case-study dialogs and focus restoration',
        'Light/dark theme remembered in localStorage with no flash on first paint',
        'Client-side contact validation that prepares a mailto draft — no server needed',
        'Vercel + GitHub integration: every push to the production branch deploys automatically'
      ],
      links: [
        { label: 'View live site', href: 'https://portfolio-zion-8e4a.vercel.app/' },
        { label: 'View source on GitHub', href: 'https://github.com/abrahamzion01/developers_portfolio' }
      ]
    },
    'shopsphere': {
      kicker: '08 · Frontend · Bootstrap 5 + vanilla JavaScript',
      title: 'ShopSphere',
      tags: ['HTML5', 'CSS3', 'Bootstrap 5', 'JavaScript', 'Local Storage'],
      challenge: 'Small online stores need a storefront that feels complete — browsing, filtering, a cart and checkout — without adopting a heavy framework or a backend just to demonstrate the experience.',
      build: 'A responsive landing page built with Bootstrap 5 and vanilla JavaScript. Products are rendered from a data array into a responsive grid, category buttons filter the catalogue in place, and an offcanvas cart tracks quantities, removes items and totals the order with a demo checkout. The theme toggle persists in localStorage and the newsletter form validates inline.',
      highlights: [
        'Eight-product catalogue rendered dynamically with ratings and tags',
        'Category filters for electronics, fashion and home',
        'Offcanvas cart with quantity controls, running total and demo checkout',
        'Persisted dark mode and validated newsletter signup'
      ],
      links: [
        { label: 'View live site', href: 'https://shopsphere-rose-seven.vercel.app/' },
        { label: 'View source on GitHub', href: 'https://github.com/abrahamzion01/shopsphere' }
      ]
    }
  };

  const dialog = $('#case-study-dialog');
  const dialogKicker = $('#case-study-kicker');
  const dialogTitle = $('#case-study-title');
  const dialogTags = $('#case-study-tags');
  const dialogBody = $('#case-study-body');
  const dialogLinks = $('#case-study-links');
  const dialogScroll = dialog ? $('.case-dialog-scroll', dialog) : null;
  const dialogClose = $('#case-study-close');
  const dialogBack = $('#case-study-back');
  let lastDialogTrigger = null;

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildCaseStudyBody(study) {
    const sections = [
      { title: 'The challenge', text: study.challenge },
      { title: 'The build', text: study.build }
    ];

    let html = sections
      .map((section) => (
        '<section><h3 class="case-section-title">' + escapeHtml(section.title) + '</h3>' +
        '<p class="case-body-copy">' + escapeHtml(section.text) + '</p></section>'
      ))
      .join('');

    html += '<section><h3 class="case-section-title">Highlights</h3><ul class="mt-3 grid gap-2.5 sm:grid-cols-2">';
    study.highlights.forEach((item) => {
      html += (
        '<li class="flex items-start gap-2.5 text-sm leading-relaxed text-ink-soft">' +
        '<svg class="icon mt-1 text-[0.8rem] text-accent-text" aria-hidden="true"><use href="#i-check"></use></svg>' +
        '<span>' + escapeHtml(item) + '</span></li>'
      );
    });
    html += '</ul></section>';
    return html;
  }

  function openCaseStudy(key, trigger) {
    const study = CASE_STUDIES[key];
    if (!study || !dialog) return;

    lastDialogTrigger = trigger || document.activeElement;

    if (dialogKicker) dialogKicker.textContent = study.kicker;
    if (dialogTitle) dialogTitle.textContent = study.title;
    if (dialogTags) {
      dialogTags.innerHTML = study.tags
        .map((tag, index) => '<span class="chip' + (index === 0 ? ' chip-accent' : '') + '">' + escapeHtml(tag) + '</span>')
        .join('');
    }
    if (dialogBody) dialogBody.innerHTML = buildCaseStudyBody(study);
    if (dialogLinks) {
      dialogLinks.innerHTML = study.links
        .map((link) => (
          '<a class="btn btn-primary !min-h-[2.5rem] !px-4 !py-2.5 !text-[13px]" href="' + escapeHtml(link.href) + '" target="_blank" rel="noopener noreferrer">' +
          escapeHtml(link.label) +
          '<svg class="icon text-[0.8rem]" aria-hidden="true"><use href="#i-external"></use></svg>' +
          '<span class="sr-only">(opens in a new tab)</span></a>'
        ))
        .join('');
    }
    if (dialogScroll) dialogScroll.scrollTop = 0;

    body.classList.add('dialog-open');
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function finishDialogClose() {
    body.classList.remove('dialog-open');
    if (lastDialogTrigger && typeof lastDialogTrigger.focus === 'function') {
      lastDialogTrigger.focus({ preventScroll: true });
    }
    lastDialogTrigger = null;
  }

  function closeCaseStudy() {
    if (!dialog) return;
    if (typeof dialog.close === 'function') dialog.close();
    else {
      dialog.removeAttribute('open');
      finishDialogClose();
    }
  }

  if (dialog) {
    $$('[data-case-study]').forEach((button) => {
      button.addEventListener('click', () => openCaseStudy(button.dataset.caseStudy, button));
    });

    if (dialogClose) dialogClose.addEventListener('click', closeCaseStudy);
    if (dialogBack) dialogBack.addEventListener('click', closeCaseStudy);

    dialog.addEventListener('close', finishDialogClose);
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeCaseStudy();
    });
  }

  /* ------------------------------------------------------------------------
     Contact form validation
     - Validates in the browser, shows inline errors, and prepares a mailto draft
     - Nothing is transmitted to a server
     ------------------------------------------------------------------------ */
  const form = $('#contact-form');
  const successPanel = $('#form-success');
  const openDraftLink = $('#open-email-draft');
  const resetFormButton = $('#reset-form');
  const messageInput = $('#message');
  const messageCounter = $('#message-count');
  const honeypot = $('#company-website');
  const touchedFields = new Set();

  const CONTACT_EMAIL = 'abzion2468@gmail.com';
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const fields = [
    {
      id: 'name',
      validate(value) {
        const name = value.trim();
        if (!name) return 'Please enter your full name.';
        if (name.length < 2) return 'Your name needs at least 2 characters.';
        if (name.length > 80) return 'Please keep your name to 80 characters or fewer.';
        if (!/\p{L}/u.test(name)) return 'Please enter a name that includes letters.';
        return '';
      }
    },
    {
      id: 'email',
      validate(value) {
        const email = value.trim();
        if (!email) return 'Please enter your email address.';
        if (email.length > 120) return 'Please keep your email to 120 characters or fewer.';
        if (!EMAIL_PATTERN.test(email)) return 'Enter a valid email address, like name@company.com.';
        return '';
      }
    },
    {
      id: 'subject',
      validate(value) {
        const subject = value.trim();
        if (!subject) return 'Please add a short subject.';
        if (subject.length < 3) return 'The subject needs at least 3 characters.';
        if (subject.length > 100) return 'Please keep the subject to 100 characters or fewer.';
        return '';
      }
    },
    {
      id: 'message',
      validate(value) {
        const message = value.trim();
        if (!message) return 'Please write a short message.';
        if (message.length < 20) {
          const remaining = 20 - message.length;
          return 'A little more detail, please — ' + remaining + ' more character' + (remaining === 1 ? '' : 's') + ' needed (minimum 20).';
        }
        if (message.length > 1000) return 'Please keep your message to 1,000 characters or fewer.';
        return '';
      }
    }
  ];

  function showFieldError(field, message) {
    const input = document.getElementById(field.id);
    const errorElement = document.getElementById(field.id + '-error');
    const wrapper = input ? input.closest('.field') : null;
    if (!input || !errorElement) return;

    if (message) {
      input.setAttribute('aria-invalid', 'true');
      input.classList.add('is-invalid');
      if (wrapper) wrapper.classList.add('has-error');
      errorElement.textContent = message;
      errorElement.hidden = false;
    } else {
      input.removeAttribute('aria-invalid');
      input.classList.remove('is-invalid');
      if (wrapper) wrapper.classList.remove('has-error');
      errorElement.textContent = '';
      errorElement.hidden = true;
    }
  }

  function validateField(field) {
    const input = document.getElementById(field.id);
    if (!input) return true;
    const message = field.validate(input.value);
    showFieldError(field, message);
    return !message;
  }

  function updateMessageCounter() {
    if (!messageInput || !messageCounter) return;
    messageCounter.textContent = messageInput.value.length + ' / 1000';
  }

  // When someone presses the submit button with a pointer, hold off on blur
  // validation: inserting an error message mid-press would shift the button
  // away from the pointer, so the click would never land. The submit handler
  // validates every field immediately afterwards.
  let pointerOnSubmit = false;
  const submitButton = $('#submit-btn');

  function endSubmitPress() {
    window.setTimeout(() => {
      pointerOnSubmit = false;
    }, 0);
  }

  if (submitButton) {
    submitButton.addEventListener('pointerdown', () => { pointerOnSubmit = true; });
    submitButton.addEventListener('mousedown', () => { pointerOnSubmit = true; });
    window.addEventListener('pointerup', endSubmitPress);
    window.addEventListener('mouseup', endSubmitPress);
    window.addEventListener('pointercancel', endSubmitPress);
  }

  if (form) {
    fields.forEach((field) => {
      const input = document.getElementById(field.id);
      if (!input) return;

      input.addEventListener('blur', (event) => {
        if (pointerOnSubmit) return;
        if (event.relatedTarget && event.relatedTarget.id === 'submit-btn') return;
        touchedFields.add(field.id);
        validateField(field);
      });

      input.addEventListener('input', () => {
        updateMessageCounter();
        if (touchedFields.has(field.id)) validateField(field);
      });
    });

    updateMessageCounter();

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      // Honeypot: a filled hidden field means a bot — quietly stop here.
      if (honeypot && honeypot.value.trim() !== '') return;

      let firstInvalid = null;

      fields.forEach((field) => {
        touchedFields.add(field.id);
        const isValid = validateField(field);
        if (!isValid && !firstInvalid) firstInvalid = document.getElementById(field.id);
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();
      const subject = String(data.get('subject') || '').trim();
      const message = String(data.get('message') || '').trim();

      const subjectLine = 'Portfolio inquiry — ' + subject;
      const emailBody = [
        'Hi Abraham,',
        '',
        message,
        '',
        '—',
        name,
        email
      ].join('\n');

      const mailtoHref =
        'mailto:' + CONTACT_EMAIL +
        '?subject=' + encodeURIComponent(subjectLine) +
        '&body=' + encodeURIComponent(emailBody);

      if (openDraftLink) openDraftLink.setAttribute('href', mailtoHref);

      form.hidden = true;
      if (successPanel) {
        successPanel.hidden = false;
        successPanel.focus({ preventScroll: true });
        successPanel.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
      }
    });
  }

  function resetContactForm() {
    if (!form) return;
    form.reset();
    touchedFields.clear();
    fields.forEach((field) => showFieldError(field, ''));
    updateMessageCounter();
    if (successPanel) successPanel.hidden = true;
    form.hidden = false;

    const nameInput = document.getElementById('name');
    if (nameInput) {
      nameInput.focus();
      nameInput.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
    }
  }

  if (resetFormButton) resetFormButton.addEventListener('click', resetContactForm);

  /* ------------------------------------------------------------------------
     Copy email, current year
     ------------------------------------------------------------------------ */
  const copyButton = $('[data-copy-email]');
  const copyFeedback = $('#copy-feedback');
  let copyResetTimer = null;

  function legacyCopy(text) {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.top = '0';
    helper.style.left = '-9999px';
    document.body.appendChild(helper);
    helper.select();
    let succeeded = false;
    try {
      succeeded = document.execCommand('copy');
    } catch (error) {
      succeeded = false;
    }
    helper.remove();
    return succeeded;
  }

  if (copyButton) {
    copyButton.addEventListener('click', async () => {
      let copied = false;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(CONTACT_EMAIL);
          copied = true;
        }
      } catch (error) {
        copied = false;
      }
      if (!copied) copied = legacyCopy(CONTACT_EMAIL);

      if (copyFeedback) {
        copyFeedback.textContent = copied ? 'Copied' : 'Select & copy';
        copyFeedback.classList.add('is-visible');
        window.clearTimeout(copyResetTimer);
        copyResetTimer = window.setTimeout(() => {
          copyFeedback.classList.remove('is-visible');
        }, 1800);
      }

      copyButton.setAttribute('aria-label', copied ? 'Email address copied' : 'Copy email address to clipboard');
      copyButton.setAttribute('title', copied ? 'Copied!' : 'Copy email address');
      window.setTimeout(() => {
        copyButton.setAttribute('aria-label', 'Copy email address to clipboard');
        copyButton.setAttribute('title', 'Copy email address');
      }, 1900);
    });
  }

  const yearElement = $('#year');
  if (yearElement) yearElement.textContent = String(new Date().getFullYear());
})();
