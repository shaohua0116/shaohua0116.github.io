(() => {
  const filter = document.querySelector('#publication-filter');
  const entries = document.querySelectorAll('#publications .pub');
  const options = Array.from(filter.querySelectorAll('input'));
  const empty = document.querySelector('#publication-empty');

  function update() {
    const selected = new Set(options.filter(option => option.checked).map(option => option.value));
    const showAll = selected.size === options.length;
    let hasMatches = false;
    for (const entry of entries) {
      entry.hidden = !showAll && !entry.dataset.categories.split('|').some(category => selected.has(category));
      hasMatches ||= !entry.hidden;
    }
    empty.hidden = hasMatches;
  }

  filter.addEventListener('change', update);
  filter.addEventListener('click', event => {
    const button = event.target.closest('button[data-only-category]');
    if (!button) return;
    for (const option of options) {
      option.checked = option.value === button.dataset.onlyCategory;
    }
    update();
  });
  filter.hidden = false;
  update();
})();
