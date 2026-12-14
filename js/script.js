(() => {
  const CONTACT_DETAILS = Object.freeze({
    whatsappNumber: '254704392673',
    phoneDisplay: '0704 392 673'
  });
  const createWhatsAppUrl = message => {
    const query = message ? `?text=${encodeURIComponent(message)}` : '';
    return `https://wa.me/${CONTACT_DETAILS.whatsappNumber}${query}`;
  };

  document.documentElement.classList.add('js');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('[data-phone-link]').forEach(link => {
    link.href = `tel:+${CONTACT_DETAILS.whatsappNumber}`;
    link.textContent = CONTACT_DETAILS.phoneDisplay;
  });
  document.querySelectorAll('[data-whatsapp-link]').forEach(link => {
    link.href = createWhatsAppUrl(link.dataset.whatsappMessage || '');
  });

  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.main-nav');
  const backTop = document.querySelector('.back-to-top');

  const updateHeader = () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 30);
    if (backTop) backTop.classList.toggle('visible', window.scrollY > 500);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
    }));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
        toggle.focus();
      }
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        event.preventDefault();
        if (link.classList.contains('skip-link')) target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  const revealObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 }) : null;

  document.querySelectorAll('.reveal').forEach(el => {
    if (revealObserver) revealObserver.observe(el);
    else el.classList.add('visible');
  });

  const stats = document.querySelector('.stats-grid');
  const counterObserver = !prefersReducedMotion && 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll('.counter').forEach(counter => {
        const target = Number(counter.dataset.target);
        const suffix = counter.dataset.suffix || '';
        const startValue = Math.max(1, Math.floor(target * 0.98));
        const duration = 1300;
        const startTime = performance.now();
        counter.textContent = `${startValue.toLocaleString('en')}${suffix}`;
        const tick = now => {
          const progress = Math.min((now - startTime) / duration, 1);
          const easedProgress = 1 - Math.pow(1 - progress, 3);
          const value = Math.max(1, Math.round(startValue + (target - startValue) * easedProgress));
          counter.textContent = `${value.toLocaleString('en')}${suffix}`;
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      counterObserver.unobserve(entry.target);
    });
  }, { threshold: 0.35 }) : null;
  if (stats && counterObserver) counterObserver.observe(stats);

  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  const dots = Array.from(document.querySelectorAll('.hero-dots button'));
  if (slides.length) {
    let activeSlide = 0;
    let slideTimer;
    let rotationPaused = prefersReducedMotion;
    const rotationButton = document.querySelector('.hero-rotation');
    const showSlide = index => {
      activeSlide = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === activeSlide);
        slide.setAttribute('aria-hidden', String(i !== activeSlide));
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === activeSlide);
        dot.setAttribute('aria-pressed', String(i === activeSlide));
      });
    };
    const updateRotationButton = () => {
      if (!rotationButton) return;
      rotationButton.textContent = rotationPaused ? '▶' : 'Ⅱ';
      rotationButton.setAttribute('aria-label', rotationPaused ? 'Resume automatic slide rotation' : 'Pause automatic slide rotation');
    };
    const restartTimer = () => {
      window.clearInterval(slideTimer);
      if (!rotationPaused && slides.length > 1) {
        slideTimer = window.setInterval(() => showSlide(activeSlide + 1), 6500);
      }
    };
    document.querySelector('.hero-prev')?.addEventListener('click', () => { showSlide(activeSlide - 1); restartTimer(); });
    document.querySelector('.hero-next')?.addEventListener('click', () => { showSlide(activeSlide + 1); restartTimer(); });
    dots.forEach((dot, i) => dot.addEventListener('click', () => { showSlide(i); restartTimer(); }));
    rotationButton?.addEventListener('click', () => {
      rotationPaused = !rotationPaused;
      updateRotationButton();
      restartTimer();
    });
    showSlide(activeSlide);
    updateRotationButton();
    restartTimer();
  }

  if (backTop) backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' }));
  const year = document.getElementById('copyright-year');
  if (year) year.textContent = new Date().getFullYear();

  const lightbox = document.querySelector('.lightbox');
  if (lightbox) {
    const lightboxImage = lightbox.querySelector('img');
    const closeButton = lightbox.querySelector('.lightbox-close');
    let opener = null;
    let previousBodyOverflow = '';
    document.querySelectorAll('.gallery-item').forEach(item => {
      item.addEventListener('click', () => {
        opener = item;
        previousBodyOverflow = document.body.style.overflow;
        lightboxImage.src = item.dataset.full || item.querySelector('img').src;
        lightboxImage.alt = item.querySelector('img').alt;
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        closeButton.focus();
      });
    });
    const close = () => {
      if (!lightbox.classList.contains('open')) return;
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = previousBodyOverflow;
      if (opener) opener.focus();
    };
    closeButton.addEventListener('click', close);
    lightbox.addEventListener('click', event => { if (event.target === lightbox) close(); });
    document.addEventListener('keydown', event => {
      if (!lightbox.classList.contains('open')) return;
      if (event.key === 'Escape') close();
      if (event.key === 'Tab') {
        event.preventDefault();
        closeButton.focus();
      }
    });
  }

  document.querySelectorAll('[data-enquiry-form]').forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      let valid = true;
      const fields = Array.from(form.querySelectorAll('input, textarea, select'));
      fields.forEach(field => {
        const error = field.parentElement.querySelector('.error');
        let message = '';
        const value = field.value.trim();
        if (field.required && !value) message = 'This field is required.';
        else if (value && field.type === 'tel' && !/^[+()\d\s-]{7,20}$/.test(value)) message = 'Enter a valid phone number.';
        else if (value && field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) message = 'Enter a valid email address.';
        if (error) error.textContent = message;
        field.setAttribute('aria-invalid', message ? 'true' : 'false');
        if (message) valid = false;
      });
      const status = form.querySelector('.form-status');
      status.replaceChildren();
      if (!valid) {
        status.textContent = 'Please correct the highlighted fields.';
        fields.find(field => field.getAttribute('aria-invalid') === 'true')?.focus();
        return;
      }

      const messageLines = ['Hello Ruskebei Dairy F.C.S, I would like to make an enquiry.'];
      form.querySelectorAll('.field').forEach(field => {
        const input = field.querySelector('input, textarea, select');
        const value = input?.value.trim();
        if (value) {
          const label = field.querySelector('label').textContent.replace(/\s*\*$/, '');
          messageLines.push(`${label}: ${value}`);
        }
      });
      const link = document.createElement('a');
      link.href = createWhatsAppUrl(messageLines.join('\n'));
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Open WhatsApp to review and send your enquiry';
      status.append(document.createTextNode('Your enquiry is ready. '), link);
    });

    form.addEventListener('input', event => {
      const field = event.target;
      if (!field.matches('input, textarea, select')) return;
      const error = field.parentElement.querySelector('.error');
      if (error) error.textContent = '';
      field.setAttribute('aria-invalid', 'false');
      form.querySelector('.form-status').replaceChildren();
    });
  });

  document.querySelectorAll('[data-whatsapp]').forEach(button => {
    button.addEventListener('click', () => {
      const message = 'Hello Ruskebei Dairy F.C.S, I would like to make an enquiry.';
      window.open(createWhatsAppUrl(message), '_blank', 'noopener');
    });
  });

  if (!document.querySelector('.whatsapp-float')) {
    const whatsapp = document.createElement('a');
    whatsapp.className = 'whatsapp-float';
    whatsapp.href = createWhatsAppUrl('Hello Ruskebei Dairy F.C.S, I would like to make an enquiry.');
    whatsapp.target = '_blank';
    whatsapp.rel = 'noopener';
    whatsapp.setAttribute('aria-label', 'Chat with Ruskebei Dairy on WhatsApp');
    whatsapp.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3A13 13 0 0 0 5 22.9L3.2 29l6.3-1.7A13 13 0 1 0 16 3Zm7.6 18.3c-.3.9-1.9 1.7-2.7 1.8-.7.1-1.6.2-5.2-1.1-4.4-1.6-7.2-6.2-7.4-6.5-.2-.3-1.8-2.4-1.8-4.6s1.1-3.3 1.5-3.7c.4-.4.9-.5 1.2-.5h.9c.3 0 .7-.1 1.1.8l1.4 3.3c.1.3.2.6 0 .9-.1.3-.3.5-.5.8l-.7.8c-.2.2-.5.5-.2 1 .3.5 1.2 2 2.6 3.2 1.8 1.6 3.3 2.1 3.8 2.3.5.2.8.2 1.1-.1.3-.3 1.3-1.5 1.6-2 .3-.5.6-.4 1-.2l3.1 1.5c.5.2.8.4.9.6.1.3.1 1.1-.2 2Z"/></svg><span>WhatsApp</span>';
    document.body.appendChild(whatsapp);
  }
})();
