/**
 * MOHAK SHARMA PORTFOLIO
 * Vanilla JavaScript — ambient canvas, interactive layer explorer, project filters and clipboard
 */

(function () {
  'use strict';

  // ==========================================================================
  // Seven interactive technical overview layers.
  // ==========================================================================
  const LAYER_DATA = {
    1: {
      badge: 'LAYER 01 // PROGRAMMING FOUNDATIONS',
      title: 'Programming Foundations',
      desc: 'Use programming fundamentals to break down problems, structure code, and build functional software applications.',
      tags: ['Problem Decomposition', 'Code Structure']
    },
    2: {
      badge: 'LAYER 02 // FRONTEND DEVELOPMENT',
      title: 'Frontend Development',
      desc: 'Build responsive web interfaces with JavaScript, React, and TypeScript, with attention to accessible controls and clear user flows.',
      tags: ['React', 'TypeScript']
    },
    3: {
      badge: 'LAYER 03 // BACKEND & APIS',
      title: 'Backend & APIs',
      desc: 'Implement application behavior and service endpoints with Python and FastAPI, connecting the interface to the required application logic.',
      tags: ['Python', 'FastAPI']
    },
    4: {
      badge: 'LAYER 04 // DATABASES & DATA SYSTEMS',
      title: 'Databases & Data Systems',
      desc: 'Work with structured application data in SQLite and PostgreSQL-backed systems, including records used by shop and financial workspaces.',
      tags: ['SQLite', 'PostgreSQL']
    },
    5: {
      badge: 'LAYER 05 // AI & INTELLIGENT APPLICATIONS',
      title: 'AI & Intelligent Applications',
      desc: 'Explore applied AI and machine learning through practical projects, including a voice-first assistant with speech recognition and typed fallback.',
      tags: ['AI/ML', 'Voice Interfaces']
    },
    6: {
      badge: 'LAYER 06 // EMBEDDED SYSTEMS & HARDWARE',
      title: 'Embedded Systems & Hardware',
      desc: 'Experiment with sensor input and actuator control in an Arduino Nano prototype using an MPU6050 motion sensor and two SG90 servo motors.',
      tags: ['Arduino Nano', 'MPU6050 + SG90']
    },
    7: {
      badge: 'LAYER 07 // PRODUCT ENGINEERING',
      title: 'Product Engineering & Problem Solving',
      desc: 'Understand the problem, select appropriate technologies, implement a solution, test its behavior, and improve it using evidence.',
      tags: ['Implementation', 'Iterative Testing']
    }
  };

  // Approved project content is the single source for both showcases.
  const PROJECTS = [
    {
      slug: 'shelfwise', category: 'software', categoryLabel: 'Software Product',
      title: 'ShelfWise',
      description: 'ShelfWise is a shop management web application designed for small retailers. It provides a dedicated shop workspace, authentication and SQLite-backed application functionality.',
      features: ['Public homepage', 'Dedicated shop workspace', 'Authentication, login and registration', 'SQLite database', 'Demo-data seeding'],
      technologies: ['Python', 'JavaScript', 'SQLite'],
      github: 'https://github.com/themohaksharma/ShelfWise', live: 'https://shelfwise-h9zh.onrender.com'
    },
    {
      slug: 'flowpilot', category: 'software', categoryLabel: 'Financial Software Product',
      title: 'FlowPilot',
      description: 'FlowPilot is a financial management workspace prototype for small businesses. It brings customer records, invoices, payments, expenses, supplier bills and cash-flow visibility into one place.',
      features: ['Financial dashboard and business onboarding', 'Customer and invoice management', 'Payment and expense tracking', 'Supplier bills and reminder drafts', 'Cash-flow views and reports', 'CSV exports and invoice PDF generation'],
      technologies: ['React', 'TypeScript', 'Vite', 'Supabase', 'PostgreSQL', 'GSAP', 'Lucide'],
      github: 'https://github.com/themohaksharma/FlowPilot', live: 'https://flow-pilot-five-alpha.vercel.app'
    },
    {
      slug: 'motionassist', category: 'embedded', categoryLabel: 'Assistive Technology / Embedded Systems',
      title: 'MotionAssist — Two-Axis Motion-Stabilizing Assistive Spoon',
      description: 'An experimental assistive technology prototype exploring how unwanted hand movements can be compensated for using motion sensing and servo motor control.',
      features: ['Detect movement using the MPU6050', 'Process motion measurements', 'Generate servo control signals', 'Demonstrate two-axis spoon adjustment'],
      technologies: ['Arduino Nano', 'MPU6050', '2 × SG90'],
      github: 'https://github.com/themohaksharma/MotionAssist-Spoon'
    },
    {
      slug: 'sahayak', category: 'ai', categoryLabel: 'AI / Voice-First Interactive Systems',
      title: 'Sahayak',
      description: 'Sahayak is a voice-first assistant that helps people explore government schemes through accessible conversations in Hindi, English and Punjabi.',
      features: ['Speech recognition and typed fallback', 'Spoken prompts and readable summaries', 'Preliminary eligibility screening, not official government approval', 'Document guidance and relevant official government links'],
      technologies: ['React', 'Vite', 'Python', 'FastAPI', 'Speech APIs'],
      github: 'https://github.com/themohaksharma/sahayak'
    },
    {
      slug: 'nurturevr', category: 'ai', categoryLabel: 'Virtual Reality / Interactive Simulation',
      title: 'NurtureVR',
      description: 'NurtureVR is an interactive VR-based newborn-care simulator designed to help expecting parents practise essential infant-care routines through an immersive 3D nursery environment.',
      features: ['Interactive newborn-care routines', 'Immersive 3D nursery environment'],
      technologies: ['Virtual Reality', 'Interactive Simulation'],
      github: 'https://github.com/themohaksharma/NurtureVR'
    }
  ];

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
  }

  function projectLinks(project, compact = false) {
    const links = [`<a class="btn btn-secondary btn-sm" href="${escapeHtml(project.github)}" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>`];
    if (project.live) links.push(`<a class="btn btn-secondary btn-sm" href="${escapeHtml(project.live)}" target="_blank" rel="noopener noreferrer">Live <span aria-hidden="true">↗</span></a>`);
    return `<div class="project-links${compact ? ' project-links-compact' : ''}">${links.join('')}</div>`;
  }

  function projectFeatureList(project, className) {
    return `<ul class="spec-list ${className}">${project.features.map((feature) => `<li class="spec-item">${escapeHtml(feature)}</li>`).join('')}</ul>`;
  }

  function renderProjects() {
    const featured = document.getElementById('featured-project');
    const showcase = document.getElementById('featured-projects');
    const matrix = document.getElementById('project-grid');
    if (!featured || !showcase || !matrix) return;

    const [lead, ...remaining] = PROJECTS;
    featured.innerHTML = `
      <div class="card-glow-red"></div>
      <div class="flagship-header">
        <div class="flagship-badge"><span>●</span> SOFTWARE PRODUCT // FEATURED</div>
        <div class="flagship-meta">${escapeHtml(lead.technologies.join(' · '))} • Demo data available</div>
      </div>
      <div class="flagship-body">
        <div class="flagship-main-info">
          <h3 class="flagship-title">${escapeHtml(lead.title)}</h3>
          <p class="flagship-desc">${escapeHtml(lead.description)}</p>
          <div class="flagship-metrics-row">
            <div class="metric-pill"><div class="metric-num">Public</div><div class="metric-desc">Homepage</div></div>
            <div class="metric-pill"><div class="metric-num">Shop</div><div class="metric-desc">Workspace</div></div>
            <div class="metric-pill"><div class="metric-num">Login</div><div class="metric-desc">&amp; Registration</div></div>
            <div class="metric-pill"><div class="metric-num">SQLite</div><div class="metric-desc">Database</div></div>
          </div>
          ${projectFeatureList(lead, 'featured-spec-list')}
          ${projectLinks(lead)}
        </div>
      </div>
      <div class="saai-architecture-explorer">
        <div class="explorer-header">
          <div class="explorer-title">SEVEN-LAYER DEVELOPMENT OVERVIEW</div>
          <div class="explorer-sub">Select a layer to inspect areas of work</div>
        </div>
        <div class="layer-tabs" role="tablist" aria-label="Development areas">
          ${Object.entries(LAYER_DATA).map(([number, layer]) => `<button class="layer-tab${number === '1' ? ' active' : ''}" id="layer-tab-${number}" type="button" role="tab" aria-selected="${number === '1'}" aria-controls="layer-content" data-layer="${number}">L${number}: ${escapeHtml(layer.title)}</button>`).join('')}
        </div>
        <div class="layer-inspector-pane" id="layer-content" role="tabpanel" aria-labelledby="layer-tab-1">
          <div class="layer-inspect-badge" id="layer-inspect-id">${escapeHtml(LAYER_DATA[1].badge)}</div>
          <h4 class="layer-inspect-title" id="layer-inspect-title">${escapeHtml(LAYER_DATA[1].title)}</h4>
          <p class="layer-inspect-desc" id="layer-inspect-desc">${escapeHtml(LAYER_DATA[1].desc)}</p>
          <div class="layer-inspect-tags" id="layer-inspect-tags">${LAYER_DATA[1].tags.map((tag) => `<span class="tech-tag">${escapeHtml(tag)}</span>`).join('')}</div>
        </div>
      </div>`;

    showcase.innerHTML = remaining.map((project) => `
      <article class="glass-card subgrid-card" data-project="${escapeHtml(project.slug)}">
        <div class="subgrid-top">
          <div class="subgrid-badge-row"><div class="flagship-badge">${escapeHtml(project.categoryLabel)}</div></div>
          <h3 class="subgrid-title">${escapeHtml(project.title)}</h3>
          <p class="subgrid-desc">${escapeHtml(project.description)}</p>
          ${projectFeatureList(project, 'subgrid-project-features')}
        </div>
        <div class="subgrid-footer">
          <div class="tech-tags-group">${project.technologies.map((tech) => `<span class="tech-tag">${escapeHtml(tech)}</span>`).join('')}</div>
          ${projectLinks(project, true)}
        </div>
      </article>`).join('');

    matrix.innerHTML = PROJECTS.map((project) => `
      <article class="glass-card bento-card" data-category="${escapeHtml(project.category)}" data-project="${escapeHtml(project.slug)}">
        <div class="bento-top">
          <span class="category-chip">${escapeHtml(project.categoryLabel)}</span>
        </div>
        <h3 class="bento-title">${escapeHtml(project.title)}</h3>
        <p class="bento-desc">${escapeHtml(project.description)}</p>
        ${projectFeatureList(project, 'bento-project-features')}
        <div class="bento-footer">
          <div class="bento-tags">${project.technologies.map((tech) => `<span class="tag">${escapeHtml(tech)}</span>`).join('')}</div>
          ${projectLinks(project, true)}
        </div>
      </article>`).join('');
  }

  // ==========================================================================
  // AMBIENT NOIR & CRIMSON OP-ART CANVAS (Optimized with Hero IntersectionObserver)
  // ==========================================================================
  function initAuroraCanvas() {
    const canvas = document.getElementById('aurora-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width, height;
    let animationFrameId = null;
    let isRunning = false;
    let mouse = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };
    let frame = 0;

    // Atmospheric Crimson Orbs (Red & Noir focus)
    const orbs = [
      { x: 0.35, y: 0.40, radius: 0.50, vx: 0.0003, vy: 0.0002, color: 'rgba(239, 68, 68, 0.14)' }, // Crimson Red
      { x: 0.70, y: 0.45, radius: 0.42, vx: -0.0002, vy: 0.0003, color: 'rgba(185, 28, 28, 0.10)' }, // Deep Blood Red
      { x: 0.50, y: 0.80, radius: 0.48, vx: 0.0002, vy: -0.0002, color: 'rgba(255, 255, 255, 0.03)' }  // Ghost Monochrome
    ];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();

    window.addEventListener('mousemove', (e) => {
      mouse.targetX = e.clientX / width;
      mouse.targetY = e.clientY / height;
    }, { passive: true });

    function render() {
      if (!isRunning) return;
      frame++;

      // Ease mouse coordinates for smooth parallax
      mouse.x += (mouse.targetX - mouse.x) * 0.04;
      mouse.y += (mouse.targetY - mouse.y) * 0.04;

      ctx.clearRect(0, 0, width, height);

      // Render subtle crimson orbs
      orbs.forEach((orb) => {
        orb.x += orb.vx;
        orb.y += orb.vy;

        if (orb.x < 0.1 || orb.x > 0.9) orb.vx *= -1;
        if (orb.y < 0.1 || orb.y > 0.9) orb.vy *= -1;

        const px = (orb.x + (mouse.x - 0.5) * 0.06) * width;
        const py = (orb.y + (mouse.y - 0.5) * 0.06) * height;
        const r = orb.radius * Math.min(width, height);

        const gradient = ctx.createRadialGradient(px, py, 0, px, py, r);
        gradient.addColorStop(0, orb.color);
        gradient.addColorStop(1, 'transparent');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Subtle Op-Art Concentric Ambient Rings
      const centerX = width * 0.5 + (mouse.x - 0.5) * 20;
      const centerY = height * 0.45 + (mouse.y - 0.5) * 20;
      const baseR = (frame * 0.4) % 120;

      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const ringRadius = baseR + i * 140;
        const alpha = Math.max(0, 0.04 - (ringRadius / (Math.max(width, height) * 0.7)) * 0.04);
        if (alpha > 0.005) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    }

    function startLoop() {
      if (!isRunning) {
        isRunning = true;
        render();
      }
    }

    function stopLoop() {
      isRunning = false;
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    }

    startLoop();

    // Pause rendering when tab is hidden to conserve GPU/CPU
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    });

    // Pause rendering when Hero is scrolled out of viewport (Solves GPU waste flaw)
    const heroSection = document.getElementById('hero');
    if (heroSection && 'IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startLoop();
          } else {
            stopLoop();
          }
        });
      }, { threshold: 0.02 });
      heroObserver.observe(heroSection);
    }
  }

  // ==========================================================================
  // SAAI 7-LAYER INTERACTIVE TAB SWITCHER
  // ==========================================================================
  function initLayerTabs() {
    const tabs = document.querySelectorAll('.layer-tab');
    const badgeEl = document.getElementById('layer-inspect-id');
    const titleEl = document.getElementById('layer-inspect-title');
    const descEl = document.getElementById('layer-inspect-desc');
    const tagsEl = document.getElementById('layer-inspect-tags');
    const contentPane = document.getElementById('layer-content');

    if (!tabs.length || !titleEl) return;

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const layerNum = tab.getAttribute('data-layer');
        const data = LAYER_DATA[layerNum];
        if (!data) return;

        // Update active tab styling
        tabs.forEach((t) => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');

        // Smooth content swap animation
        if (contentPane) {
          contentPane.style.opacity = '0';
          contentPane.style.transform = 'translateY(6px)';
          contentPane.style.transition = 'opacity 0.18s ease, transform 0.18s ease';

          setTimeout(() => {
            badgeEl.textContent = data.badge;
            titleEl.textContent = data.title;
            descEl.textContent = data.desc;

            // Render tags
            tagsEl.innerHTML = '';
            data.tags.forEach((tagText) => {
              const span = document.createElement('span');
              span.className = 'tech-tag';
              span.textContent = tagText;
              tagsEl.appendChild(span);
            });

            contentPane.style.opacity = '1';
            contentPane.style.transform = 'translateY(0)';
          }, 180);
        }
      });
    });
  }

  // ==========================================================================
  // BENTO GRID CATEGORY FILTERING
  // ==========================================================================
  function initProjectFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const bentoCards = document.querySelectorAll('.bento-card');

    if (!filterButtons.length || !bentoCards.length) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');

        // Toggle active button state
        filterButtons.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');

        // Filter cards
        bentoCards.forEach((card) => {
          const category = card.getAttribute('data-category');
          if (filter === 'all' || category === filter) {
            card.classList.remove('hidden');
          } else {
            card.classList.add('hidden');
          }
        });
      });
    });
  }

  // ==========================================================================
  // 1-CLICK EMAIL COPY TO CLIPBOARD WITH FLOATING TOAST
  // ==========================================================================
  function initCopyEmail() {
    const copyButtons = document.querySelectorAll('.copy-btn');
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-message');
    let toastTimeout = null;

    function showToast(message) {
      if (!toast) return;
      if (toastMsg) toastMsg.textContent = message;
      toast.classList.add('show');

      if (toastTimeout) clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
      }, 3200);
    }

    copyButtons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const textToCopy = btn.getAttribute('data-copy') || 'mohaksharma432@gmail.com';

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(textToCopy)
            .then(() => {
              showToast(`Copied to clipboard: ${textToCopy}`);
            })
            .catch(() => {
              fallbackCopy(textToCopy);
            });
        } else {
          fallbackCopy(textToCopy);
        }
      });
    });

    function fallbackCopy(text) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        const copied = document.execCommand('copy');
        showToast(copied ? `Copied to clipboard: ${text}` : `Email address: ${text}`);
      } catch (err) {
        showToast(`Direct email: ${text}`);
      }
      document.body.removeChild(textarea);
    }
  }

  // ==========================================================================
  // ACTIVE NAVIGATION DOCK SECTION OBSERVER
  // ==========================================================================
  function initScrollObserver() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('section[id]');

    if (!navItems.length || !sections.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navItems.forEach((item) => {
              if (item.getAttribute('href') === `#${id}`) {
                item.classList.add('active');
              } else {
                item.classList.remove('active');
              }
            });
          }
        });
      },
      { threshold: 0.3 }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  // ==========================================================================
  // LIGHTWEIGHT HERO BUILD + SCROLL REVEALS
  // ==========================================================================
  function initMotionReveals() {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const heroParts = document.querySelectorAll('.hero-flank, .hero-center-col');
    heroParts.forEach((part) => part.classList.add('hero-build'));
    requestAnimationFrame(() => {
      requestAnimationFrame(() => heroParts.forEach((part) => part.classList.add('is-built')));
    });

    const revealItems = document.querySelectorAll(
      '.section-header, .flagship-card, .subgrid-card, .bento-card, .stack-grid > .glass-card, .about-grid, .contact-card'
    );
    const observer = new IntersectionObserver((entries, revealObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

    revealItems.forEach((item) => {
      item.classList.add('reveal-item');
      observer.observe(item);
    });
  }

  // ==========================================================================
  // BOOTSTRAP ALL MODULES ON DOM READY
  // ==========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    renderProjects();
    initMotionReveals();
    initAuroraCanvas();
    initLayerTabs();
    initProjectFilters();
    initCopyEmail();
    initScrollObserver();
  });

})();
