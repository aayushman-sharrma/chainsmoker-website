(() => {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Keep one everyday-range accordion open at a time.
  const rows = [...document.querySelectorAll('.acc-row')];
  rows.forEach(row => row.addEventListener('toggle', () => {
    if (row.open) rows.forEach(other => { if (other !== row) other.open = false; });
  }));

  // Four menu categories are independent, keyboard-focusable tabs.
  const tabs = [...document.querySelectorAll('.menu-tab')];
  const panels = [...document.querySelectorAll('.menu-content')];
  function activateTab(tab) {
    tabs.forEach(item => {
      const active = item === tab;
      item.classList.toggle('active', active);
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    });
    panels.forEach(panel => panel.classList.toggle('active', panel.id === `menu-${tab.dataset.menu}`));
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', event => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      tabs[next].focus();
      activateTab(tabs[next]);
    });
  });

  // Reveal cards gently as they enter the viewport.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.12 });
    document.querySelectorAll('.feature,.visual-tile,.people-grid figure,.acc-row,.story-photo').forEach(el => observer.observe(el));
  }

  // Demo-only form: explicitly tells visitors that messages are stored locally.
  const form = document.getElementById('inquiry-form');
  if (form) form.addEventListener('submit', event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const status = document.getElementById('form-status');
    try {
      const saved = JSON.parse(localStorage.getItem('chainsmoker-demo-messages') || '[]');
      saved.push({ ...data, submittedAt: new Date().toISOString() });
      localStorage.setItem('chainsmoker-demo-messages', JSON.stringify(saved));
      if (status) status.textContent = 'Demo message saved in this browser. Connect a business inbox before launch to receive real enquiries.';
    } catch (error) {
      if (status) status.textContent = 'This is a demonstration form and browser storage is unavailable. No message was sent. Connect a business inbox before launch.';
    }
    form.reset();
  });
})();


/* ---- Extracted script block ---- */


(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  root.classList.add('js-motion');

  // Reading progress indicator.
  const progress = document.createElement('div');
  progress.id = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  progress.innerHTML = '<span></span>';
  document.body.appendChild(progress);
  const bar = progress.firstElementChild;
  let ticking = false;
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const amount = max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0;
    bar.style.width = amount + '%';
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { window.requestAnimationFrame(updateProgress); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  // Reveal major content in a calm sequence as it enters the viewport.
  const revealTargets = document.querySelectorAll(
    '.section-label,.feature,.everyday-head,.acc-row,.story-photo,.visual-tile,.menu-switcher,.people-grid figure,.people-note,.visit-grid,.map-panel,.contact-grid,.form-note,footer'
  );
  revealTargets.forEach((el, index) => {
    el.classList.add('motion-reveal');
    if (el.matches('.story-photo,.visual-tile')) el.classList.add('motion-image');
    if (el.matches('.feature,.people-grid figure,.visual-tile')) {
      el.style.transitionDelay = (index % 3) * 75 + 'ms';
    }
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealTargets.forEach(el => observer.observe(el));
  } else {
    revealTargets.forEach(el => el.classList.add('in-view'));
  }
})();


/* ---- Extracted script block ---- */


(() => {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;

  // Back-to-top: keyboard accessible and hidden until useful.
  const topButton = document.createElement('button');
  topButton.id = 'cs-back-top';
  topButton.type = 'button';
  topButton.setAttribute('aria-label', 'Back to top');
  topButton.innerHTML = '↑';
  document.body.appendChild(topButton);
  const updateTopButton = () => topButton.classList.toggle('is-visible', window.scrollY > 560);
  window.addEventListener('scroll', updateTopButton, {passive:true});
  updateTopButton();
  topButton.addEventListener('click', () => window.scrollTo({top:0, behavior: reduced ? 'auto' : 'smooth'}));

  if (reduced || !finePointer) return;

  // Small magnetic response on primary actions; movement is capped to stay subtle.
  const magnetic = document.querySelectorAll('.pill-link,.nav-cta,.visit-button,.map-open,#inquiry-form button');
  magnetic.forEach(el => {
    el.addEventListener('pointermove', ev => {
      const r = el.getBoundingClientRect();
      const dx = (ev.clientX - (r.left + r.width/2)) / r.width;
      const dy = (ev.clientY - (r.top + r.height/2)) / r.height;
      el.style.transform = `translate(${(dx*5).toFixed(1)}px,${(dy*4).toFixed(1)}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });

  // Gentle pointer tilt on selected image/editorial cards, with no image crop or size changes.
  const tiltCards = document.querySelectorAll('.visual-tile,.people-grid figure,.story-photo');
  tiltCards.forEach(card => {
    card.addEventListener('pointermove', ev => {
      const r = card.getBoundingClientRect();
      const x = (ev.clientX-r.left)/r.width-.5;
      const y = (ev.clientY-r.top)/r.height-.5;
      card.style.transform = `perspective(900px) rotateX(${(-y*2.2).toFixed(2)}deg) rotateY(${(x*2.5).toFixed(2)}deg) translateY(-2px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });

  // The existing hero logo shifts by only a few pixels with pointer position.
  const hero = document.querySelector('.hero');
  const heroLogo = document.querySelector('.hero-art-logo .hero-brand-logo');
  if (hero && heroLogo) {
    hero.addEventListener('pointermove', ev => {
      const r = hero.getBoundingClientRect();
      const x = (ev.clientX-r.left)/r.width-.5;
      const y = (ev.clientY-r.top)/r.height-.5;
      heroLogo.style.setProperty('--hero-x', `${(x*7).toFixed(1)}px`);
      heroLogo.style.setProperty('--hero-y', `${(y*6).toFixed(1)}px`);
    });
    hero.addEventListener('pointerleave', () => {
      heroLogo.style.setProperty('--hero-x','0px');
      heroLogo.style.setProperty('--hero-y','0px');
    });
  }
})();
