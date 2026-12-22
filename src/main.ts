const menu = document.querySelector<HTMLButtonElement>('.menu-toggle')!;
const header = document.querySelector('.site-header')!;
const closeMenu = () => {
  menu.setAttribute('aria-expanded', 'false');
  header.classList.remove('menu-open');
};
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  header.classList.toggle('menu-open', open);
});
document
  .querySelectorAll('#navigation a')
  .forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});
const tabs = [...document.querySelectorAll<HTMLButtonElement>('[data-view]')];
function activate(tab: HTMLButtonElement) {
  for (const candidate of tabs) {
    const active = candidate === tab;
    candidate.setAttribute('aria-selected', String(active));
    candidate.tabIndex = active ? 0 : -1;
    document.querySelector<HTMLElement>(`#${candidate.getAttribute('aria-controls')}`)!.hidden =
      !active;
  }
}
for (const tab of tabs) {
  tab.addEventListener('click', () => activate(tab));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next =
      event.key === 'Home'
        ? tabs[0]
        : event.key === 'End'
          ? tabs.at(-1)!
          : tabs[
              (tabs.indexOf(tab) + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) %
                tabs.length
            ];
    activate(next);
    next.focus();
  });
}

const parallaxItems = [...document.querySelectorAll<HTMLElement>('[data-parallax]')];
for (const image of document.querySelectorAll<HTMLImageElement>('.bestiary-portraits img'))
  image.loading = 'eager';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let parallaxFrame = 0;
const updateParallax = () => {
  parallaxFrame = 0;
  if (reducedMotion.matches || window.innerWidth < 760) return;
  const offset = Math.min(window.scrollY * -0.08, 36);
  for (const item of parallaxItems) item.style.transform = `translate3d(0, ${offset}px, 0)`;
};
const requestParallax = () => {
  if (!parallaxFrame) parallaxFrame = requestAnimationFrame(updateParallax);
};
window.addEventListener('scroll', requestParallax, { passive: true });
window.addEventListener('resize', requestParallax, { passive: true });
reducedMotion.addEventListener('change', requestParallax);
requestParallax();
