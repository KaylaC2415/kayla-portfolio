(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!window.IntersectionObserver || !Element.prototype.animate) return;

  const easing = 'cubic-bezier(.22, 1, .36, 1)';
  const active = new Map();
  const sequences = new Map();

  function enter(element, delay, distance, duration) {
    if (!element || reduced.matches || element.closest('a:focus-within, button:focus-within') || element.matches(':focus-within')) return;
    if (!element.getClientRects().length) return;

    const animation = element.animate(
      [{ opacity: .12, translate: '0 ' + distance + 'px' }, { opacity: 1, translate: '0 0' }],
      { duration, delay, easing, fill: 'backwards' }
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
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      const { beats, distance, duration, interval } = sequences.get(entry.target);
      sequences.delete(entry.target);
      beats.filter(beat => beat.getClientRects().length).forEach((beat, index) => {
        enter(beat, stagger + index * interval, distance, duration);
      });
      stagger = Math.min(stagger + 35, 70);
    }
  }, { threshold: .12 });

  function sequence(container, selectors, distance = 10, duration = 320, interval = 55) {
    if (!container) return;
    const beats = selectors.map(selector => container.querySelector(selector)).filter(Boolean);
    sequences.set(container, { beats, distance, duration, interval });
    observer.observe(container);
  }

  const gallery = document.querySelector('#gallery');
  if (gallery) {
    enter(document.querySelector('.header-name'), 0, 10, 320);
    sequence(gallery.querySelector('.light-intro'), ['h1', '.opening-copy p', '.scroll-sign'], 15, 390, 70);
    sequence(gallery.querySelector('.dark-intro'), [
      '.dark-welcome', '.intro-star', '.intro-desktop-lightning', '.intro-mobile-lightning',
      '.dark-interactive', '.dark-game', '.dark-world-label', '.intro-chevrons',
      '.intro-exclamation', '.dark-manifesto',
    ], 32, 330, 24);
    gallery.querySelectorAll('.light-project, .dark-project').forEach(project => {
      sequence(project, ['.project-cover-link img', '.project-plaque > div, .dark-caption-top', '.project-plaque > p, .dark-description']);
    });
  }

  const exhibit = document.querySelector('#playground-exhibit');
  if (exhibit) {
    enter(document.querySelector('.play-header'), 0, 8, 340);
    exhibit.querySelectorAll('.play-work').forEach(work => {
      sequence(work, ['.work-frame', '.work-caption h3', '.work-caption p'], 12, 350);
    });
  }

  const about = document.querySelector('#about-main');
  if (about) {
    sequence(about.querySelector('.intro-copy'), ['h1', '.name-note', '.intro-deck', '.intro-summary', '.contact-links'], 13, 360, 54);
    sequence(about.querySelector('.portrait-composition'), ['.portrait', '.chita'], 16, 430, 85);
    about.querySelectorAll('.background-section, .skills-section, .elsewhere, .off-screen, .about-footer').forEach(section => {
      sequence(section, ['.section-label, h2, p', '.background-copy, .skills-content, .appearances, h2 + p, .about-footer-email']);
    });
  }
})();
