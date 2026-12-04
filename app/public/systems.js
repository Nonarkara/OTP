const choice = document.getElementById('case-choice');
const cases = [...document.querySelectorAll('[data-case]')];

choice.addEventListener('change', ({ target }) => {
  if (target.name !== 'scenario') return;
  for (const example of cases) {
    const selected = example.dataset.case === target.value;
    example.hidden = !selected;
    example.classList.toggle('case-selected', selected);
  }
});
