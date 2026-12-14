// EEPRON interactions and subtle scroll animations
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });
  navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));
}

// Reveal sections and page cards as they enter the viewport.
document.querySelectorAll('.inner-hero-copy, .inner-section .section-heading, .inner-section .inner-intro, .inner-card-grid article, .product-detail-card, .gallery-large-item, .inner-cta .wrap').forEach(item => item.classList.add('reveal'));
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('visible'));
}


// Count the Our Expertise highlight from 1 through 20 when it first enters view.
const expertiseCounter = document.querySelector('[data-count-up="20"]');
if (expertiseCounter) {
  let countStarted = false;
  const runExpertiseCount = () => {
    if (countStarted) return;
    countStarted = true;
    const target = Number(expertiseCounter.dataset.countUp) || 20;
    const duration = 1500;
    const start = performance.now();
    const from = 1;
    const tick = now => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      expertiseCounter.textContent = String(Math.round(from + (target - from) * eased));
      if (progress < 1) requestAnimationFrame(tick);
      else expertiseCounter.textContent = String(target);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      expertiseCounter.textContent = String(target);
    } else {
      requestAnimationFrame(tick);
    }
  };
  if ('IntersectionObserver' in window) {
    const countObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        runExpertiseCount();
        countObserver.disconnect();
      }
    }, { threshold: 0.55 });
    countObserver.observe(expertiseCounter);
  } else {
    runExpertiseCount();
  }
}

// Count the 97% and 94% Our Expertise values when the skill rows enter view.
document.querySelectorAll('[data-skill-count]').forEach(number => {
  let hasCounted = false;
  const countToValue = () => {
    if (hasCounted) return;
    hasCounted = true;
    const target = Number(number.dataset.skillCount);
    const row = number.closest('.skill-row');
    row?.classList.add('is-visible');
    if (!Number.isFinite(target)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      number.textContent = String(target);
      return;
    }
    const duration = 1450;
    const startedAt = performance.now();
    const tick = now => {
      const progress = Math.min((now - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      number.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
      else number.textContent = String(target);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        countToValue();
        observer.disconnect();
      }
    }, { threshold: 0.45 });
    observer.observe(number);
  } else countToValue();
});

// Shared smooth product carousels on Home and Products pages.
document.querySelectorAll('[data-product-carousel]').forEach(carousel => {
  const viewport = carousel.querySelector('.product-carousel-viewport');
  const track = carousel.querySelector('.product-carousel-track');
  const previous = carousel.querySelector('.product-carousel-arrow.prev');
  const next = carousel.querySelector('.product-carousel-arrow.next');
  if (!viewport || !track) return;
  const cards = [...track.children];
  if (!cards.length) return;
  let index = 0;
  let timer = null;
  const visibleCount = () => window.innerWidth <= 650 ? 1 : window.innerWidth <= 950 ? 2 : 3;
  const maxIndex = () => Math.max(0, cards.length - visibleCount());
  function update() {
    const first = cards[0];
    if (!first) return;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    const step = first.getBoundingClientRect().width + gap;
    index = Math.min(index, maxIndex());
    track.style.transform = `translate3d(${-index * step}px,0,0)`;
  }
  function move(direction) {
    const max = maxIndex();
    if (max === 0) return;
    index += direction;
    if (index > max) index = 0;
    if (index < 0) index = max;
    update();
  }
  function startAuto() {
    stopAuto();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && cards.length > visibleCount()) {
      timer = setInterval(() => move(1), 3600);
    }
  }
  function stopAuto() { if (timer) clearInterval(timer); timer = null; }
  previous?.addEventListener('click', () => { move(-1); startAuto(); });
  next?.addEventListener('click', () => { move(1); startAuto(); });
  carousel.addEventListener('mouseenter', stopAuto);
  carousel.addEventListener('mouseleave', startAuto);
  carousel.addEventListener('focusin', stopAuto);
  carousel.addEventListener('focusout', startAuto);
  window.addEventListener('resize', () => { update(); startAuto(); });
  update();
  startAuto();
});

// Factory photo lightbox.
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
document.querySelectorAll('.gallery-item').forEach(item => item.addEventListener('click', () => {
  if (!lightbox || !lightboxImage) return;
  lightboxImage.src = item.dataset.full;
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
}));
function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  if (lightboxImage) lightboxImage.src = '';
}
document.getElementById('lightboxClose')?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeLightbox(); });

// Enquiry form opens the visitor's email app with the entered details.
const enquiryForm = document.getElementById('enquiryForm');
enquiryForm?.addEventListener('submit', event => {
  event.preventDefault();
  if (!enquiryForm.reportValidity()) return;
  const data = new FormData(enquiryForm);
  const subject = encodeURIComponent(`Website enquiry - ${data.get('product')}`);
  const body = encodeURIComponent(
    `Name: ${data.get('name')}\nPhone: ${data.get('phone')}\nEmail: ${data.get('email')}\nProduct: ${data.get('product')}\n\nMessage:\n${data.get('message')}`
  );
  const status = document.getElementById('formStatus');
  if (status) status.textContent = 'Your email app will open with the enquiry details. Please send the email to complete your enquiry.';
  window.location.href = `mailto:sales@eepronplywood.com?subject=${subject}&body=${body}`;
});

// Partner enquiry opens a pre-filled email so the team can receive the request.
const partnerForm = document.getElementById('partnerForm');
partnerForm?.addEventListener('submit', event => {
  event.preventDefault();
  if (!partnerForm.reportValidity()) return;
  const data = new FormData(partnerForm);
  const subject = encodeURIComponent(`EEPRON partnership enquiry - ${data.get('business')}`);
  const body = encodeURIComponent(
    `Name: ${data.get('name')}\nBusiness: ${data.get('business')}\nPhone: ${data.get('phone')}\nEmail: ${data.get('email')}\nLocation: ${data.get('location')}\nPartnership Type: ${data.get('type')}\nMonthly Requirement: ${data.get('requirement') || 'Not specified'}\nProduct Interest: ${data.get('product') || 'Not specified'}\n\nBusiness / Requirement Details:\n${data.get('message') || 'Not provided'}`
  );
  const status = document.getElementById('partnerFormStatus');
  if (status) status.textContent = 'Your email app will open with the partnership enquiry. Please send the prepared email to complete your submission.';
  window.location.href = `mailto:sales@eepronplywood.com?subject=${subject}&body=${body}`;
});

// Newsletter placeholder: no subscriber data is collected until a mailing service is connected.
document.getElementById('newsletterForm')?.addEventListener('submit', event => {
  event.preventDefault();
  const note = document.getElementById('newsletterNote');
  if (note) note.textContent = 'Thank you! Newsletter sign-up will be enabled when the email service is connected.';
});

// Automatic hero banner slider with manual arrows and pagination dots.
const heroSlider = document.getElementById('homeSlider');
if (heroSlider) {
  const slides = [...heroSlider.querySelectorAll('.hero-slide')];
  const dots = [...heroSlider.querySelectorAll('.hero-dots button')];
  const current = document.getElementById('heroCurrent');
  const titles = [
    { eyebrow: 'A UNITED ENTERPRISES BRAND', title: 'BUILT ON QUALITY.<br><em>MADE TO LAST.</em>', description: 'Premium calibrated plywood, dependable manufacturing and factory-direct supply for every project.' },
    { eyebrow: 'PRECISION IN EVERY SHEET', title: 'CALIBRATED FOR<br><em>CONFIDENCE.</em>', description: 'Explore plywood options made for furniture, interiors and demanding project requirements.' },
    { eyebrow: 'YOUR FACTORY-DIRECT PARTNER', title: 'SUPPLY YOU CAN<br><em>COUNT ON.</em>', description: 'Connect with EEPRON for bulk requirements, dealer partnerships and product enquiries.' }
  ];
  let activeSlide = 0;
  let sliderTimer;
  const eyebrow = document.getElementById('heroEyebrow');
  const title = document.getElementById('heroTitle');
  const description = document.getElementById('heroDescription');
  function showSlide(index) {
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('active', i === activeSlide));
    dots.forEach((dot, i) => dot.classList.toggle('active', i === activeSlide));
    if (current) current.textContent = String(activeSlide + 1).padStart(2, '0');
  }
  function restartSlider() {
    clearInterval(sliderTimer);
    sliderTimer = setInterval(() => showSlide(activeSlide + 1), 5200);
  }
  heroSlider.querySelector('.hero-arrow.next')?.addEventListener('click', () => { showSlide(activeSlide + 1); restartSlider(); });
  heroSlider.querySelector('.hero-arrow.prev')?.addEventListener('click', () => { showSlide(activeSlide - 1); restartSlider(); });
  dots.forEach((dot, i) => dot.addEventListener('click', () => { showSlide(i); restartSlider(); }));
  heroSlider.addEventListener('mouseenter', () => clearInterval(sliderTimer));
  heroSlider.addEventListener('mouseleave', restartSlider);
  showSlide(0);
  restartSlider();
}
