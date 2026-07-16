// ============================================================================
// Tia Gabi Odontopediatra — Landing Page
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initSectionReveal();
});

/**
 * Abre/fecha o menu mobile e fecha automaticamente ao clicar num link.
 */
function initMobileNav() {
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('mainNav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/**
 * Revela as seções com um fade sutil ao entrarem na viewport.
 * Respeita prefers-reduced-motion (o CSS já zera a duração da transição).
 */
function initSectionReveal() {
  const sections = document.querySelectorAll('.section');
  if (!('IntersectionObserver' in window) || sections.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  sections.forEach((section) => observer.observe(section));
}
