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
