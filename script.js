/* ========================================================================
   TREVOR TECHNOLOGIES WLL — Global JavaScript
   ======================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileMenu();
  initScrollAnimations();
  initCounterAnimations();
  initScrollToTop();
  initSmoothScroll();
  initDropdowns();
  initContactForm();
  initCarousels();
  initImageSliders();
  loadAssociatedCompanies();
});

/* ========================================================================
   1. NAVBAR — Sticky + Scroll Effects
   ======================================================================== */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  let lastScroll = 0;
  const scrollThreshold = 50;

  window.addEventListener('scroll', () => {
    const currentScroll = window.scrollY;

    if (currentScroll > scrollThreshold) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    lastScroll = currentScroll;
  }, { passive: true });

  // Set active nav link
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

/* ========================================================================
   2. MOBILE MENU
   ======================================================================== */
function initMobileMenu() {
  const toggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  const overlay = document.querySelector('.mobile-overlay');
  const navbar = document.querySelector('.navbar');

  if (!toggle || !navLinks) return;

  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
    navLinks.classList.toggle('active');
    if (navbar) navbar.classList.toggle('menu-open');
    if (overlay) overlay.classList.toggle('active');
    document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
  });

  if (overlay) {
    overlay.addEventListener('click', () => {
      toggle.classList.remove('active');
      navLinks.classList.remove('active');
      if (navbar) navbar.classList.remove('menu-open');
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  // Close on link click (mobile)
  navLinks.querySelectorAll('.nav-link:not(.dropdown-trigger)').forEach(link => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 768) {
        toggle.classList.remove('active');
        navLinks.classList.remove('active');
        if (navbar) navbar.classList.remove('menu-open');
        if (overlay) overlay.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  });
}

/* ========================================================================
   3. SCROLL ANIMATIONS (Intersection Observer)
   ======================================================================== */
function initScrollAnimations() {
  const elements = document.querySelectorAll('.animate-on-scroll, .animate-fade-left, .animate-fade-right, .animate-scale');

  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animated');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  elements.forEach(el => observer.observe(el));
}

/* ========================================================================
   4. COUNTER ANIMATIONS
   ======================================================================== */
function initCounterAnimations() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
}

function animateCounter(element) {
  const target = parseInt(element.getAttribute('data-count'));
  const suffix = element.getAttribute('data-suffix') || '';
  const prefix = element.getAttribute('data-prefix') || '';
  const duration = 2000;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);

    element.textContent = prefix + current.toLocaleString() + suffix;

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      element.textContent = prefix + target.toLocaleString() + suffix;
    }
  }

  requestAnimationFrame(update);
}

/* ========================================================================
   5. SCROLL TO TOP
   ======================================================================== */
function initScrollToTop() {
  const btn = document.querySelector('.scroll-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 600) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ========================================================================
   6. SMOOTH SCROLL
   ======================================================================== */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 100;
        const position = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: position, behavior: 'smooth' });
      }
    });
  });
}

/* ========================================================================
   7. DROPDOWN MENUS (Click-to-Open & Stay Open, Click to Close)
   ======================================================================== */
function initDropdowns() {
  const dropdowns = document.querySelectorAll('.nav-dropdown');

  dropdowns.forEach(dropdown => {
    const trigger = dropdown.querySelector('.dropdown-trigger');
    if (!trigger) return;

    // Click / Press (Click to Open & Pin, Click again to Close)
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const isAlreadyOpen = dropdown.classList.contains('open');

      // Close all dropdowns and nested submenus across the navbar
      dropdowns.forEach(other => {
        other.classList.remove('open');
        other.querySelectorAll('.dropdown-nested-group.open').forEach(g => {
          g.classList.remove('open');
          const b = g.querySelector('.dropdown-nested-toggle');
          if (b) b.setAttribute('aria-expanded', 'false');
        });
      });

      // If it wasn't already open, open it now (stays open until clicked again or outside)
      if (!isAlreadyOpen) {
        dropdown.classList.add('open');
      }
    });
  });

  // Nested Submenus (Click heading to expand suboptions flyout)
  const nestedToggles = document.querySelectorAll('.dropdown-nested-toggle');
  nestedToggles.forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const group = toggle.closest('.dropdown-nested-group');
      if (!group) return;

      const isAlreadyOpen = group.classList.contains('open');
      const parentMenu = group.closest('.dropdown-menu');

      // Close other nested groups immediately so only one flyout is open at a time
      if (parentMenu) {
        parentMenu.querySelectorAll('.dropdown-nested-group.open').forEach(otherGroup => {
          if (otherGroup !== group) {
            otherGroup.classList.remove('open');
            const otherBtn = otherGroup.querySelector('.dropdown-nested-toggle');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          }
        });
      }

      if (isAlreadyOpen) {
        group.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      } else {
        group.classList.add('open');
        toggle.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // Close ALL open dropdowns when clicking anywhere else on the screen
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-dropdown')) {
      dropdowns.forEach(dropdown => {
        dropdown.classList.remove('open');
        dropdown.querySelectorAll('.dropdown-nested-group.open').forEach(openGroup => {
          openGroup.classList.remove('open');
          const btn = openGroup.querySelector('.dropdown-nested-toggle');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        });
      });
    }
  });

  // Also close dropdowns when Escape key is pressed
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      dropdowns.forEach(dropdown => {
        dropdown.classList.remove('open');
        dropdown.querySelectorAll('.dropdown-nested-group.open').forEach(openGroup => {
          openGroup.classList.remove('open');
          const btn = openGroup.querySelector('.dropdown-nested-toggle');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        });
      });
    }
  });
}

/* ========================================================================
   8. CONTACT FORM — Web3Forms Integration
   ======================================================================== */
function initContactForm() {
  const form = document.querySelector('#contactForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = form.querySelector('#submitBtn');
    const successBox = document.getElementById('formSuccess');
    const errorBox = document.getElementById('formError');

    // Hide previous feedback
    if (successBox) successBox.style.display = 'none';
    if (errorBox) errorBox.style.display = 'none';

    // Basic client-side validation
    const required = form.querySelectorAll('[required]');
    let isValid = true;
    required.forEach(field => {
      if (!field.value.trim()) {
        isValid = false;
        field.style.borderColor = '#ef4444';
        field.addEventListener('input', () => { field.style.borderColor = ''; }, { once: true });
      }
    });

    const emailField = form.querySelector('[type="email"]');
    if (emailField && emailField.value && !isValidEmail(emailField.value)) {
      isValid = false;
      emailField.style.borderColor = '#ef4444';
    }

    if (!isValid) return;

    // Loading state
    const originalHTML = btn.innerHTML;
    btn.innerHTML = '<span style="display:inline-flex;align-items:center;gap:8px;"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="animation:spin 0.8s linear infinite"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg> Sending…</span>';
    btn.disabled = true;

    try {
      const formData = new FormData(form);
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData
      });
      const result = await response.json();

      if (result.success) {
        form.reset();
        if (successBox) successBox.style.display = 'block';
        btn.innerHTML = '✓ Inquiry Sent!';
        btn.style.background = '#059669';
        setTimeout(() => {
          btn.innerHTML = originalHTML;
          btn.style.background = '';
          btn.disabled = false;
          if (successBox) successBox.style.display = 'none';
        }, 5000);
      } else {
        throw new Error(result.message || 'Submission failed');
      }
    } catch (err) {
      console.error('Form submission error:', err);
      if (errorBox) errorBox.style.display = 'block';
      btn.innerHTML = originalHTML;
      btn.style.background = '';
      btn.disabled = false;
    }
  });
}

// Add CSS spinner keyframes dynamically (only once)
if (!document.getElementById('spin-keyframes')) {
  const style = document.createElement('style');
  style.id = 'spin-keyframes';
  style.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
  document.head.appendChild(style);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ========================================================================
   9. HERO PARTICLES
   ======================================================================== */
function createParticles() {
  const container = document.querySelector('.hero-particles');
  if (!container) return;

  for (let i = 0; i < 30; i++) {
    const particle = document.createElement('div');
    particle.classList.add('particle');
    particle.style.left = Math.random() * 100 + '%';
    particle.style.top = Math.random() * 100 + '%';
    particle.style.animationDelay = Math.random() * 8 + 's';
    particle.style.animationDuration = (5 + Math.random() * 6) + 's';
    particle.style.width = (2 + Math.random() * 3) + 'px';
    particle.style.height = particle.style.width;
    container.appendChild(particle);
  }
}

// Init particles when page loads
window.addEventListener('load', createParticles);

/* ========================================================================
   10. MOBILE CAROUSEL NAVIGATION (Arrows)
   ======================================================================== */
function initCarousels() {
  const grids = document.querySelectorAll('.services-grid, .values-grid, .product-features-grid, .products-grid, .industries-grid, .application-grid');
  grids.forEach(grid => {
    const parent = grid.parentElement;
    const prevBtn = parent.querySelector('.carousel-nav-btn.prev');
    const nextBtn = parent.querySelector('.carousel-nav-btn.next');

    if (!prevBtn || !nextBtn) return;

    nextBtn.addEventListener('click', () => {
      const card = grid.querySelector('.service-card, .value-card, .product-feature-card, .product-card, .industry-card, .application-item');
      if (!card) return;
      const scrollAmount = card.offsetWidth + 16; // Card width + gap
      grid.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });

    prevBtn.addEventListener('click', () => {
      const card = grid.querySelector('.service-card, .value-card, .product-feature-card, .product-card, .industry-card, .application-item');
      if (!card) return;
      const scrollAmount = card.offsetWidth + 16; // Card width + gap
      grid.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });
  });
}

/* ========================================================================
   11. ASSOCIATED COMPANIES (DYNAMIC LOAD)
   ======================================================================== */
async function loadAssociatedCompanies() {
  try {
    // Add cache: 'no-store' to prevent the browser from caching the JSON file
    const response = await fetch('data/companies.json', { cache: 'no-store' });
    if (!response.ok) return;
    const data = await response.json();
    
    // Find all "Associated Companies" dropdown menus across the site
    const dropdownTriggers = document.querySelectorAll('.dropdown-trigger');
    
    dropdownTriggers.forEach(trigger => {
      if (trigger.textContent.includes('Associated Companies')) {
        const menu = trigger.nextElementSibling;
        if (menu && menu.classList.contains('dropdown-menu')) {
          // Clear current hardcoded items
          menu.innerHTML = '';
          
          // Populate from JSON
          data.companies.forEach(company => {
            const a = document.createElement('a');
            a.href = company.url;
            a.className = 'dropdown-item';
            a.target = '_blank';
            a.rel = 'noopener';
            
            a.innerHTML = `
              <div class="dd-text">
                <span class="dd-title">${company.title}</span>
                <span class="dd-desc">${company.domain}</span>
              </div>
            `;
            menu.appendChild(a);
          });
        }
      }
    });
  } catch (error) {
    console.error('Error loading associated companies:', error);
  }
}

/* ========================================================================
   12. INTERACTIVE IMAGE SLIDERS (Product Cards & Gallery)
   ======================================================================== */
function initImageSliders() {
  const sliders = document.querySelectorAll('.card-slider-container, .split-gallery-container');

  function pickRandomDifferentIndex(count, excludeIndex) {
    if (count <= 1) return 0;
    const candidates = [];
    for (let i = 0; i < count; i++) {
      if (i !== excludeIndex) candidates.push(i);
    }
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  sliders.forEach((slider, sliderIdx) => {
    const isGallery = slider.classList.contains('split-gallery-container');
    const slideClass = isGallery ? '.split-gallery-slide' : '.card-slide';
    const dotClass = isGallery ? '.gallery-dot' : '.card-dot';
    const slides = slider.querySelectorAll(slideClass);
    const dots = slider.querySelectorAll(dotClass);
    const prevBtn = slider.querySelector(isGallery ? '.split-gallery-btn.prev' : '.card-slider-btn.prev');
    const nextBtn = slider.querySelector(isGallery ? '.split-gallery-btn.next' : '.card-slider-btn.next');

    if (!slides.length) return;

    const storageKey = `trevor_slider_${window.location.pathname}_${sliderIdx}`;
    let lastShownIndex = -1;
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved !== null && !Number.isNaN(parseInt(saved, 10))) {
        lastShownIndex = parseInt(saved, 10);
      }
    } catch (_) {
      // Ignore storage access errors in restricted modes
    }

    let currentIndex = 0;
    let autoTimer = null;
    let isHovered = false;

    function goToSlide(index) {
      if (index < 0) index = slides.length - 1;
      if (index >= slides.length) index = 0;
      currentIndex = index;

      slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === currentIndex);
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentIndex);
      });

      try {
        sessionStorage.setItem(storageKey, String(currentIndex));
      } catch (_) {
        // Ignore storage errors
      }
    }

    // Start on a random image (different from the previous load when possible)
    if (slides.length > 1) {
      const initialIndex = pickRandomDifferentIndex(slides.length, lastShownIndex);
      goToSlide(initialIndex);
    }

    // Staggered random auto-rotation so each card/section cycles independently
    const intervalMs = 4500 + Math.floor(Math.random() * 2500);

    function startAutoRotate() {
      if (slides.length <= 1) return;
      stopAutoRotate();
      autoTimer = setInterval(() => {
        if (!isHovered && !document.hidden) {
          goToSlide(pickRandomDifferentIndex(slides.length, currentIndex));
        }
      }, intervalMs);
    }

    function stopAutoRotate() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    function resetAutoRotate() {
      if (!isHovered) {
        startAutoRotate();
      }
    }

    slider.addEventListener('mouseenter', () => {
      isHovered = true;
      stopAutoRotate();
    });

    slider.addEventListener('mouseleave', () => {
      isHovered = false;
      startAutoRotate();
    });

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        goToSlide(currentIndex + 1);
        resetAutoRotate();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        goToSlide(currentIndex - 1);
        resetAutoRotate();
      });
    }

    dots.forEach((dot, i) => {
      dot.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        goToSlide(i);
        resetAutoRotate();
      });
    });

    // Touch swipe gesture support
    let startX = 0;
    let startY = 0;
    let isSwiping = false;

    slider.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      isSwiping = true;
      stopAutoRotate();
    }, { passive: true });

    slider.addEventListener('touchend', (e) => {
      if (!isSwiping) return;
      isSwiping = false;
      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;
      const diffX = startX - endX;
      const diffY = startY - endY;

      // Only trigger if horizontal swipe is significantly greater than vertical scroll
      if (Math.abs(diffX) > 35 && Math.abs(diffX) > Math.abs(diffY)) {
        if (diffX > 0) {
          goToSlide(currentIndex + 1);
        } else {
          goToSlide(currentIndex - 1);
        }
      }
      resetAutoRotate();
    }, { passive: true });

    startAutoRotate();
  });
}

