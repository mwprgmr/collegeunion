document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================
  // 1. Header Scroll Effect
  // ==========================================
  const header = document.getElementById('header');
  const scrollThreshold = 50;

  const handleScroll = () => {
    if (window.scrollY > scrollThreshold) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // Initial check on load


  // ==========================================
  // 2. Mobile Menu Toggle
  // ==========================================
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  const toggleMenu = () => {
    const isOpen = navMenu.classList.contains('open');
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  };

  const openMenu = () => {
    menuToggle.classList.add('open');
    navMenu.classList.add('open');
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden'; // Lock page scroll
  };

  const closeMenu = () => {
    menuToggle.classList.remove('open');
    navMenu.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = ''; // Unlock page scroll
  };

  menuToggle.addEventListener('click', toggleMenu);

  // Close menu when clicking links
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeMenu();
    });
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!navMenu.contains(e.target) && !menuToggle.contains(e.target) && navMenu.classList.contains('open')) {
      closeMenu();
    }
  });


  // ==========================================
  // 3. Scroll Spy (Active Navigation Highlight)
  // ==========================================
  const sections = document.querySelectorAll('section, main section');
  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px', // Trigger when section occupies mid-viewport
    threshold: 0
  };

  const observerCallback = (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  };

  const spyObserver = new IntersectionObserver(observerCallback, observerOptions);
  sections.forEach(section => spyObserver.observe(section));


  // ==========================================
  // 4. Gallery Category Filtering
  // ==========================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  let activeFilter = 'all';

  const filterGallery = (category) => {
    activeFilter = category;
    galleryItems.forEach(item => {
      const itemCategory = item.getAttribute('data-category');
      if (category === 'all' || itemCategory === category) {
        item.classList.remove('hidden');
        // Trigger re-entry fade-in animation
        item.style.opacity = '0';
        item.style.transform = 'translateY(10px)';
        setTimeout(() => {
          item.style.opacity = '1';
          item.style.transform = 'translateY(0)';
          item.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
        }, 50);
      } else {
        item.classList.add('hidden');
      }
    });
  };

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active button styling
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const category = btn.getAttribute('data-filter');
      filterGallery(category);
    });
  });


  // ==========================================
  // 5. Lightbox Overlay (Popup Preview)
  // ==========================================
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  
  let currentVisibleItems = [];
  let currentImageIndex = 0;
  let lastActiveElement = null; // Store element that opened lightbox to restore focus

  // Get only the items that are currently visible (not filtered out)
  const updateVisibleItemsList = () => {
    currentVisibleItems = Array.from(galleryItems).filter(item => !item.classList.contains('hidden'));
  };

  const showLightboxImage = (index) => {
    if (index < 0 || index >= currentVisibleItems.length) return;
    
    currentImageIndex = index;
    const targetItem = currentVisibleItems[index];
    const targetImg = targetItem.querySelector('img');
    const targetTitle = targetItem.querySelector('.gallery-item-title').textContent;
    const targetDesc = targetItem.querySelector('.gallery-item-desc').textContent;

    // Load content
    lightboxImg.src = targetImg.src;
    lightboxImg.alt = targetImg.alt;
    lightboxTitle.textContent = targetTitle;
    lightboxDesc.textContent = targetDesc;

    // Show/hide navigation arrows based on list bounds
    lightboxPrev.style.visibility = index === 0 ? 'hidden' : 'visible';
    lightboxNext.style.visibility = index === currentVisibleItems.length - 1 ? 'hidden' : 'visible';
  };

  const openLightbox = (index, triggerElement) => {
    lastActiveElement = triggerElement;
    updateVisibleItemsList();
    showLightboxImage(index);
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Disable scroll under popup
    lightboxClose.focus(); // Shift focus to close button
  };

  const closeLightbox = () => {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; // Restore scroll
    if (lastActiveElement) {
      lastActiveElement.focus(); // Restore focus
    }
  };

  // Wire up gallery items click
  galleryItems.forEach(item => {
    // Open on mouse click
    item.addEventListener('click', (e) => {
      updateVisibleItemsList();
      const index = currentVisibleItems.indexOf(item);
      if (index !== -1) {
        openLightbox(index, item);
      }
    });

    // Open on Keyboard 'Enter' key
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        updateVisibleItemsList();
        const index = currentVisibleItems.indexOf(item);
        if (index !== -1) {
          openLightbox(index, item);
        }
      }
    });
  });

  // Lightbox Close actions
  lightboxClose.addEventListener('click', closeLightbox);
  
  // Close when clicking empty overlay space
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  // Lightbox Prev/Next actions
  lightboxPrev.addEventListener('click', () => {
    if (currentImageIndex > 0) {
      showLightboxImage(currentImageIndex - 1);
    }
  });

  lightboxNext.addEventListener('click', () => {
    if (currentImageIndex < currentVisibleItems.length - 1) {
      showLightboxImage(currentImageIndex + 1);
    }
  });

  // Lightbox keyboard shortcuts (Esc, Left, Right)
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;

    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      if (currentImageIndex > 0) {
        showLightboxImage(currentImageIndex - 1);
      }
    } else if (e.key === 'ArrowRight') {
      if (currentImageIndex < currentVisibleItems.length - 1) {
        showLightboxImage(currentImageIndex + 1);
      }
    }
  });


  // ==========================================
  // 6. Scroll Animations (Fade-in trigger)
  // ==========================================
  const animationObserverOptions = {
    root: null,
    threshold: 0.1, // Trigger when 10% of element is in view
    rootMargin: '0px 0px -50px 0px' // Trigger slightly before it hits viewport center
  };

  const animObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('appear');
        observer.unobserve(entry.target); // Animate once
      }
    });
  }, animationObserverOptions);

  const animatedElements = document.querySelectorAll('.fade-in');
  animatedElements.forEach(el => animObserver.observe(el));
});
