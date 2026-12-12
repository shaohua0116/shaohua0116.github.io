(() => {
  const button = document.querySelector('.menu-toggle');
  const nav = document.getElementById('main-nav');
  button.hidden = false;

  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
  });

  nav.addEventListener('click', event => {
    if (event.target.closest('a')) button.setAttribute('aria-expanded', 'false');
  });

  button.parentElement.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button.offsetWidth && button.getAttribute('aria-expanded') === 'true') {
      button.setAttribute('aria-expanded', 'false');
      button.focus();
    }
  });
})();
