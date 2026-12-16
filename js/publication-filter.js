(() => {
  const filter = document.querySelector('#publication-filter');
  const entries = document.querySelectorAll('#publications .pub');
  const selectAll = filter.querySelector('#publication-select-all');
  const options = Array.from(filter.querySelectorAll('input[value]'));
  const empty = document.querySelector('#publication-empty');

  function update() {
    const selected = new Set(options.filter(option => option.checked).map(option => option.value));
    const showAll = selected.size === options.length;
    selectAll.checked = showAll;
    selectAll.indeterminate = !showAll && selected.size > 0;
    let hasMatches = false;
    for (const entry of entries) {
      entry.hidden = !showAll && !entry.dataset.categories.split('|').some(category => selected.has(category));
      hasMatches ||= !entry.hidden;
    }
    empty.hidden = hasMatches;
  }

  filter.addEventListener('change', event => {
    if (event.target === selectAll) {
      for (const option of options) {
        option.checked = selectAll.checked;
      }
    }
    update();
  });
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
