(() => {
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
    }));
  }

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        event.preventEvent?.();
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

  const counterObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll('.counter').forEach(counter => {
        const target = Number(counter.dataset.target);
        const suffix = counter.dataset.suffix || '';
        const duration = 1400;
        const start = performance.now();
        const tick = now => {
          const progress = Math.min((now - start) / duration, 1);
          const value = Math.round(target * (1 - Math.pow(1 - progress, 3)));
          counter.textContent = value.toLocaleString() + suffix;
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      counterObserver.unobserve(entry.target);
    });
  }, { threshold: 0.35 }) : null;
  const stats = document.querySelector('.stats-grid');
  if (stats && counterObserver) counterObserver.observe(stats);

  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  const dots = Array.from(document.querySelectorAll('.hero-dots button'));
  if (slides.length) {
    let activeSlide = 0;
    let slideTimer;
    const showSlide = index => {
      activeSlide = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle('active', i === activeSlide));
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === activeSlide);
        dot.setAttribute('aria-selected', i === activeSlide ? 'true' : 'false');
      });
    };
    const restartTimer = () => {
      window.clearInterval(slideTimer);
      slideTimer = window.setInterval(() => showSlide(activeSlide + 1), 6500);
    };
    document.querySelector('.hero-prev')?.addEventListener('click', () => { showSlide(activeSlide - 1); restartTimer(); });
    document.querySelector('.hero-next')?.addEventListener('click', () => { showSlide(activeSlide + 1); restartTimer(); });
    dots.forEach((dot, i) => dot.addEventListener('click', () => { showSlide(i); restartTimer(); }));
    restartTimer();
  }

  if (backTop) backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  const year = document.getElementById('copyright-year');
  if (year) year.textContent = new Date().getFullYear();

  const lightbox = document.querySelector('.lightbox');
  if (lightbox) {
    const lightboxImage = lightbox.querySelector('img');
    document.querySelectorAll('.gallery-item').forEach(item => {
      item.addEventListener('click', () => {
        lightboxImage.src = item.dataset.full || item.querySelector('img').src;
        lightboxImage.alt = item.querySelector('img').alt;
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
      });
    });
    const close = () => {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
    };
    lightbox.querySelector('.lightbox-close').addEventListener('click', close);
    lightbox.addEventListener('click', event => { if (event.target === lightbox) close(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
  }

  document.querySelectorAll('[data-enquiry-form]').forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      let valid = true;
      form.querySelectorAll('[required]').forEach(field => {
        const error = field.parentElement.querySelector('.error');
        let message = '';
        if (!field.value.trim()) message = 'This field is required.';
        else if (field.type === 'tel' && !/^[+()\d\s-]{7,20}$/.test(field.value)) message = 'Enter a valid phone number.';
        else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) message = 'Enter a valid email address.';
        if (error) error.textContent = message;
        field.setAttribute('aria-invalid', message ? 'true' : 'false');
        if (message) valid = false;
      });
      const status = form.querySelector('.form-status');
      if (valid) {
        status.textContent = 'Thank you. Your details are ready. Connect this form to an email or form service before live deployment.';
        form.reset();
      } else if (status) {
        status.textContent = 'Please correct the highlighted fields.';
      }
    });
  });

  document.querySelectorAll('[data-whatsapp]').forEach(button => {
    button.addEventListener('click', () => {
      const number = '254704392673';
      const message = encodeURIComponent('Hello Ruskebei Dairy F.C.S, I would like to make an enquiry.');
      window.open(`https://wa.me/${number}?text=${message}`, '_blank', 'noopener');
    });
  });

  if (!document.querySelector('.whatsapp-float')) {
    const whatsapp = document.createElement('a');
    whatsapp.className = 'whatsapp-float';
    whatsapp.href = 'https://wa.me/254704392673?text=' + encodeURIComponent('Hello Ruskebei Dairy F.C.S, I would like to make an enquiry.');
    whatsapp.target = '_blank';
    whatsapp.rel = 'noopener';
    whatsapp.setAttribute('aria-label', 'Chat with Ruskebei Dairy on WhatsApp');
    whatsapp.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3A13 13 0 0 0 5 22.9L3.2 29l6.3-1.7A13 13 0 1 0 16 3Zm7.6 18.3c-.3.9-1.9 1.7-2.7 1.8-.7.1-1.6.2-5.2-1.1-4.4-1.6-7.2-6.2-7.4-6.5-.2-.3-1.8-2.4-1.8-4.6s1.1-3.3 1.5-3.7c.4-.4.9-.5 1.2-.5h.9c.3 0 .7-.1 1.1.8l1.4 3.3c.1.3.2.6 0 .9-.1.3-.3.5-.5.8l-.7.8c-.2.2-.5.5-.2 1 .3.5 1.2 2 2.6 3.2 1.8 1.6 3.3 2.1 3.8 2.3.5.2.8.2 1.1-.1.3-.3 1.3-1.5 1.6-2 .3-.5.6-.4 1-.2l3.1 1.5c.5.2.8.4.9.6.1.3.1 1.1-.2 2Z"/></svg><span>WhatsApp</span>';
    document.body.appendChild(whatsapp);
  }
})();
