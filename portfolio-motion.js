(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!window.IntersectionObserver || !Element.prototype.animate) return;

  const easing = 'cubic-bezier(.44, 0, .56, 1)';
  const active = new Map();
  const sequences = new Map();

  function enter(element, delay) {
    if (!element || reduced.matches || element.closest('a:focus-within, button:focus-within') || element.matches(':focus-within')) return;
    if (!element.getClientRects().length) return;

    // Keep layout offsets such as the Playground link's horizontal placement.
    const [x = '0px', y = '0px', z = '0px'] = getComputedStyle(element).translate
      .replace(/^none$/, '').split(' ').filter(Boolean);
    const animation = element.animate(
      [
        { opacity: .12, translate: `${x} calc(${y} + 40px) ${z}` },
        { opacity: 1, translate: `${x} ${y} ${z}` },
      ],
      { duration: 500, delay, easing, fill: 'backwards' }
    );
    active.set(element, animation);
    const clear = () => {
      if (active.get(element) === animation) active.delete(element);
    };
    animation.finished.then(clear, clear);
  }

  document.addEventListener('focusin', event => {
    for (const [element, animation] of active) {
      if (element.contains(event.target) || element.closest('a, button') === event.target) animation.cancel();
    }
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) active.forEach(animation => animation.cancel());
  });

  const observer = new IntersectionObserver(entries => {
    let stagger = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting || !sequences.has(entry.target)) continue;
      observer.unobserve(entry.target);
      const { beats, interval } = sequences.get(entry.target);
      sequences.delete(entry.target);
      beats.filter(beat => beat.getClientRects().length).forEach((beat, index) => {
        enter(beat, stagger + index * interval);
      });
      stagger = Math.min(stagger + 35, 70);
    }
  }, { threshold: .12 });

  function sequence(container, selectors, interval = 65) {
    if (!container) return;
    const beats = selectors ? selectors.map(selector => container.querySelector(selector)).filter(Boolean) : [container];
    sequences.set(container, { beats, interval });
    observer.observe(container);
  }

  const gallery = document.querySelector('#gallery');
  if (gallery) {
    const productIntro = gallery.querySelector('.light-intro');
    const gamesIntro = gallery.querySelector('.dark-intro');
    function queueIntro() {
      for (const intro of [productIntro, gamesIntro]) {
        observer.unobserve(intro);
        sequences.delete(intro);
        for (const [element, animation] of active) {
          if (intro.contains(element)) animation.cancel();
        }
      }
      if (document.documentElement.dataset.mode === 'games') {
        sequence(gamesIntro, [
          '.dark-welcome', '.intro-star', '.intro-desktop-lightning', '.intro-mobile-lightning',
          '.dark-interactive', '.dark-game', '.dark-world-label', '.intro-chevrons',
          '.intro-exclamation', '.dark-manifesto',
        ], 34);
      } else {
        sequence(productIntro, ['h1', '.opening-copy p'], 85);
      }
    }
    queueIntro();
    gallery.addEventListener('gallery-mode-change', queueIntro);
    sequence(gallery.querySelector('.light-playground'), ['.playground-ticket']);
    sequence(gallery.querySelector('.dark-playground'));
    gallery.querySelectorAll('.light-closing, .dark-closing').forEach(closing => {
      sequence(closing, ['.dark-thanks, h2', 'a']);
    });
    gallery.querySelectorAll('.light-project, .dark-project').forEach(project => {
      sequence(project, ['.project-cover-link img', '.project-plaque > div, .dark-caption-top', '.project-plaque > p, .dark-description']);
    });
  }

  const exhibit = document.querySelector('#playground-exhibit');
  if (exhibit) {
    exhibit.querySelectorAll('.play-work').forEach(work => {
      sequence(work, ['.work-frame', '.work-caption h3', '.work-caption p']);
    });
  }

  const about = document.querySelector('#about-main');
  if (about) {
    sequence(about.querySelector('.intro-copy'), ['h1', '.name-note', '.intro-deck', '.intro-summary', '.contact-links'], 65);
    sequence(about.querySelector('.portrait-composition'), ['.portrait', '.chita'], 90);
    about.querySelectorAll('.background-section, .skills-section, .elsewhere, .off-screen, .about-footer').forEach(section => {
      sequence(section, ['.section-label, h2, p', '.background-copy, .skills-content, .appearances, h2 + p, .about-footer-email']);
    });
  }
})();
