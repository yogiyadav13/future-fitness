/* ==========================================================================
   FUTURE FITNESS - INTERACTIVE CLIENT SIDE LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize all features
  initThemeToggle();
  initShrinkingHeader();
  initMobileDrawer();
  initScrollRevealFallback();
  initClassSchedule();
  initPricingCalculator();
  initBookingDialog();
});

/* 1. Light/Dark Mode Theme Manager */
function initThemeToggle() {
  const themeToggleBtn = document.querySelector('.theme-toggle-btn');
  if (!themeToggleBtn) return;

  // Read saved theme or default to system
  const savedTheme = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)');
  
  const setInitialTheme = () => {
    if (savedTheme === 'light' || savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', savedTheme);
    } else {
      // Default to system preference
      const initialTheme = systemPrefersDark.matches ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', initialTheme);
    }
  };

  setInitialTheme();

  // Toggle Theme Function
  const toggleTheme = () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    
    // Update the color-scheme meta tag dynamically to adapt browser elements
    const metaTheme = document.querySelector('meta[name="color-scheme"]');
    if (metaTheme) {
      metaTheme.content = newTheme;
    }
  };

  themeToggleBtn.addEventListener('click', toggleTheme);

  // Sync with OS theme changes
  systemPrefersDark.addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) {
      const systemTheme = e.matches ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', systemTheme);
    }
  });
}

/* 2. Shrinking Sticky Header */
function initShrinkingHeader() {
  const header = document.querySelector('header');
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('is-shrunk');
    } else {
      header.classList.remove('is-shrunk');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // Run immediately on load in case page is already scrolled
}

/* 3. Mobile Navigation Popover Drawer */
function initMobileDrawer() {
  const toggleBtn = document.querySelector('.mobile-nav-toggle');
  const closeBtn = document.querySelector('.mobile-close-btn');
  const drawer = document.querySelector('.mobile-nav-drawer');
  const drawerLinks = document.querySelectorAll('.mobile-nav-links a');

  if (!toggleBtn || !drawer || !closeBtn) return;

  const openDrawer = () => {
    drawer.classList.add('is-open');
    document.body.style.overflow = 'hidden'; // Lock background scrolling
  };

  const closeDrawer = () => {
    drawer.classList.remove('is-open');
    document.body.style.overflow = ''; // Unlock scrolling
  };

  toggleBtn.addEventListener('click', openDrawer);
  closeBtn.addEventListener('click', closeDrawer);

  // Close when a navigation link is clicked
  drawerLinks.forEach(link => {
    link.addEventListener('click', closeDrawer);
  });

  // Close when clicking outside of the drawer
  document.addEventListener('click', (e) => {
    if (drawer.classList.contains('is-open') && 
        !drawer.contains(e.target) && 
        !toggleBtn.contains(e.target)) {
      closeDrawer();
    }
  });
}

/* 4. IntersectionObserver Fallback for Scroll Reveal */
function initScrollRevealFallback() {
  // Check if browser natively supports scroll-driven timelines
  const supportsScrollTimelines = CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
  
  const revealElements = document.querySelectorAll('.scroll-reveal');
  
  if (!supportsScrollTimelines) {
    // If native animations not supported, add standard fallback styles
    revealElements.forEach(el => {
      el.classList.add('js-reveal');
    });

    const observerOptions = {
      root: null, // Viewport
      threshold: 0.15, // Trigger when 15% of element is in view
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target); // Reveal once
        }
      });
    }, observerOptions);

    revealElements.forEach(el => {
      observer.observe(el);
    });
  }
}

/* 5. Class Schedule Interactive Filter */
function initClassSchedule() {
  const tabs = document.querySelectorAll('.tab-btn');
  const classes = document.querySelectorAll('.class-card');
  
  if (tabs.length === 0 || classes.length === 0) return;

  const filterSchedule = (day) => {
    classes.forEach(card => {
      const cardDays = card.getAttribute('data-days').split(',');
      if (cardDays.includes(day)) {
        card.style.display = 'flex';
        // Add quick fade in
        card.style.opacity = '0';
        setTimeout(() => {
          card.style.opacity = '1';
        }, 50);
      } else {
        card.style.display = 'none';
      }
    });
  };

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Remove active states
      tabs.forEach(t => t.classList.remove('is-active'));
      
      // Set active
      tab.classList.add('is-active');
      
      // Filter
      const selectedDay = tab.getAttribute('data-day');
      filterSchedule(selectedDay);
    });
  });

  // Filter Monday by default
  filterSchedule('mon');
}

/* 6. Membership Pricing Calculator Slider Math */
function initPricingCalculator() {
  const durationSlider = document.getElementById('calc-duration');
  const ptSlider = document.getElementById('calc-pt');
  const durationVal = document.getElementById('duration-val');
  const ptVal = document.getElementById('pt-val');
  
  const add247 = document.getElementById('addon-247');
  const addSpa = document.getElementById('addon-spa');
  const resultPrice = document.getElementById('calc-final-price');
  
  const planSelect = document.getElementById('calc-plan-select');

  if (!durationSlider || !ptSlider || !resultPrice) return;

  const calculateTotal = () => {
    // 1. Base Plan Price
    let basePrice = 29; // default
    if (planSelect) {
      const plan = planSelect.value;
      if (plan === 'elite') basePrice = 79;
      if (plan === 'vip') basePrice = 149;
    }

    // 2. Duration Coefficient / Discount
    const months = parseInt(durationSlider.value);
    durationVal.textContent = months === 1 ? '1 Month' : `${months} Months`;
    
    let discount = 0;
    if (months === 3) discount = 0.10; // 10% off
    if (months === 6) discount = 0.15; // 15% off
    if (months === 12) discount = 0.25; // 25% off (Best Value)

    // 3. Personal Training Cost ($40 per session)
    const ptSessions = parseInt(ptSlider.value);
    ptVal.textContent = ptSessions;
    const ptCost = ptSessions * 40;

    // 4. Addons
    let addonsCost = 0;
    if (add247 && add247.checked) addonsCost += 10;
    if (addSpa && addSpa.checked) addonsCost += 15;

    // 5. Total calculation
    // Base price is monthly. We calculate standard monthly equivalent
    const monthlyBaseWithAddons = basePrice + addonsCost;
    const discountedBase = monthlyBaseWithAddons * (1 - discount);
    
    // PT sessions are a flat addition for the month
    const totalMonthlyCost = discountedBase + ptCost;

    // Render price beautifully
    resultPrice.textContent = `$${Math.round(totalMonthlyCost)}`;
  };

  // Wire up listeners
  durationSlider.addEventListener('input', calculateTotal);
  ptSlider.addEventListener('input', calculateTotal);
  if (add247) add247.addEventListener('change', calculateTotal);
  if (addSpa) addSpa.addEventListener('change', calculateTotal);
  if (planSelect) planSelect.addEventListener('change', calculateTotal);

  // Initial calculation
  calculateTotal();
}

/* 7. Native HTML5 Booking Dialog Actions */
function initBookingDialog() {
  const dialog = document.getElementById('booking-dialog');
  const openButtons = document.querySelectorAll('.open-booking-btn');
  const closeBtn = document.querySelector('.dialog-close');
  const bookingForm = document.getElementById('dialog-booking-form');
  const selectedPlanInput = document.getElementById('selected-plan-input');

  if (!dialog || !closeBtn) return;

  // Open Modal
  openButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Check if button passes a specific plan name
      const planName = btn.getAttribute('data-plan');
      if (planName && selectedPlanInput) {
        selectedPlanInput.value = planName;
      }
      
      dialog.showModal();
      document.body.style.overflow = 'hidden'; // Lock background scrolling
    });
  });

  // Close Modal
  const closeModal = () => {
    dialog.close();
    document.body.style.overflow = '';
  };

  closeBtn.addEventListener('click', closeModal);

  // Close when clicking backdrop (light dismiss fallback/compatibility)
  dialog.addEventListener('click', (e) => {
    const dialogDimensions = dialog.getBoundingClientRect();
    if (
      e.clientX < dialogDimensions.left ||
      e.clientX > dialogDimensions.right ||
      e.clientY < dialogDimensions.top ||
      e.clientY > dialogDimensions.bottom
    ) {
      closeModal();
    }
  });

  // Form submission handler
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Select input values
      const name = document.getElementById('booking-name').value;
      const email = document.getElementById('booking-email').value;
      const plan = selectedPlanInput ? selectedPlanInput.value : 'General Query';

      // Design smooth premium success message inside modal
      const originalContent = dialog.innerHTML;
      
      dialog.innerHTML = `
        <div class="dialog-success-message" style="text-align: center; padding: 20px 0;">
          <div style="font-size: 4rem; color: var(--accent-cyan); margin-bottom: 20px;">✓</div>
          <h3 style="font-size: 2rem; margin-bottom: 12px; font-family: var(--font-heading);">WELCOME TO THE FUTURE</h3>
          <p style="color: var(--text-secondary); margin-bottom: 24px; font-size: 1rem;">
            Excellent choice, <strong>${name}</strong>! Your booking for the <strong>${plan.toUpperCase()}</strong> plan has been confirmed. 
            A confirmation email was sent to <strong>${email}</strong>.
          </p>
          <button class="glow-btn-orange" id="success-close-btn" style="margin: 0 auto;">LET'S REIGNITE</button>
        </div>
      `;

      document.getElementById('success-close-btn').addEventListener('click', () => {
        closeModal();
        // Restore dialog content for subsequent openings
        setTimeout(() => {
          dialog.innerHTML = originalContent;
          initBookingDialog(); // Reinitialize listeners
        }, 400);
      });
    });
  }
}
