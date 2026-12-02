(() => {
  'use strict';
  const select = document.getElementById('avatar-select');
  const cards = [...document.querySelectorAll('.companion-card[data-avatar]')];
  if (!select || !cards.length) return;

  function syncFromSelect() {
    const val = select.value === 'hooded' ? 'hooded' : 'human';
    for (const card of cards) {
      card.setAttribute('aria-pressed', String(card.dataset.avatar === val));
    }
  }

  for (const card of cards) {
    card.addEventListener('click', () => {
      const next = card.dataset.avatar === 'hooded' ? 'hooded' : 'human';
      if (select.value !== next) {
        select.value = next;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
      syncFromSelect();
    });
  }

  select.addEventListener('change', syncFromSelect);
  // Sync after main.ts restores saved avatar from localStorage
  requestAnimationFrame(syncFromSelect);
})();
