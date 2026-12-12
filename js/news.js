(() => {
  const items = document.querySelectorAll('#news-items article');
  const controls = document.querySelector('.news-controls');
  const pageSize = 10;
  const pageCount = Math.ceil(items.length / pageSize);
  if (pageCount <= 1) return;

  function showPage(page) {
    const start = (page - 1) * pageSize;
    items.forEach((item, index) => {
      item.hidden = index < start || index >= start + pageSize;
    });
    controls.querySelector('[aria-current]')?.removeAttribute('aria-current');
    controls.children[page - 1].setAttribute('aria-current', 'page');
  }

  for (let page = 1; page <= pageCount; page++) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = page;
    button.setAttribute('aria-label', 'News page ' + page);
    button.setAttribute('aria-controls', 'news-items');
    button.addEventListener('click', () => {
      showPage(page);
      document.getElementById('news').scrollIntoView();
    });
    controls.append(button);
  }

  showPage(1);
})();
