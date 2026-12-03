(() => {
  'use strict';
  const select = document.getElementById('avatar-select');
  const cards = [...document.querySelectorAll('.companion-card[data-avatar]')];
  const stepSlots = document.getElementById('start-step-slots');
  const stepChar = document.getElementById('start-step-character');
  const playBtn = document.getElementById('play-adventure');
  const newBtn = document.getElementById('new-adventure');
  const gotoCreateBtn = document.getElementById('goto-create-step');
  const backBtn = document.getElementById('back-to-slots');
  const confirmNewBtn = document.getElementById('confirm-new-adventure');

  if (select && cards.length) {
    const syncFromSelect = () => {
      const val = select.value || 'lam';
      for (const card of cards) {
        card.setAttribute('aria-pressed', String(card.dataset.avatar === val));
      }
    };
    for (const card of cards) {
      card.addEventListener('click', () => {
        const next = card.dataset.avatar || 'lam';
        if (select.value !== next) {
          select.value = next;
          select.dispatchEvent(new Event('change', { bubbles: true }));
        }
        syncFromSelect();
      });
    }
    select.addEventListener('change', syncFromSelect);
    requestAnimationFrame(syncFromSelect);
  }

  if (stepSlots && stepChar && playBtn && newBtn && gotoCreateBtn) {
    const syncSlotActions = () => {
      // main.ts enables #new-adventure when the selected slot is empty, and #play-adventure when it has a save
      const isEmptySlot = !newBtn.disabled;
      gotoCreateBtn.hidden = !isEmptySlot;
      playBtn.hidden = isEmptySlot;
      if (!isEmptySlot) {
        stepChar.hidden = true;
        stepSlots.hidden = false;
      }
    };

    const obs = new MutationObserver(syncSlotActions);
    obs.observe(newBtn, { attributes: true, attributeFilter: ['disabled'] });
    obs.observe(playBtn, { attributes: true, attributeFilter: ['disabled'] });
    requestAnimationFrame(syncSlotActions);

    gotoCreateBtn.addEventListener('click', () => {
      stepSlots.hidden = true;
      stepChar.hidden = false;
    });

    if (backBtn) {
      backBtn.addEventListener('click', () => {
        stepChar.hidden = true;
        stepSlots.hidden = false;
      });
    }

    if (confirmNewBtn) {
      confirmNewBtn.addEventListener('click', () => {
        newBtn.click();
      });
    }
  }
})();
