document.querySelectorAll('.menu-dropdown').forEach((dropdown) => {
  const summary = dropdown.querySelector('summary');

  dropdown.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && dropdown.open) {
      dropdown.open = false;
      summary.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (!dropdown.contains(event.target)) dropdown.open = false;
  });

  document.addEventListener('focusin', (event) => {
    if (!dropdown.contains(event.target)) dropdown.open = false;
  });
});
