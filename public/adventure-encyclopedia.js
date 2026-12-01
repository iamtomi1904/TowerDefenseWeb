(() => {
  const search = document.getElementById('codex-search');
  const clear = document.getElementById('clear-search');
  const sections = [...document.querySelectorAll('.chapter')];
  const links = [...document.querySelectorAll('.contents a')];
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const indexed = new Map(sections.map(section => [section.id, normalize(section.textContent)]));
  let category = '';
  function render() {
    const words = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
    let count = 0;
    for (const section of sections) {
      const visible = (!category || category === section.id) && words.every(word => normalize(section.textContent).includes(word));
      section.hidden = !visible;
      if (visible) count++;
    }
    links.forEach(link => {
      if (link.hash === `#${category || 'tat-ca'}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    document.getElementById('result-count').textContent = words.length ? `${count} / ${sections.length} chuyên mục phù hợp` : category ? 'Đang xem 1 chuyên mục' : `${sections.length} chuyên mục`;
    document.getElementById('no-results').hidden = count > 0;
    clear.hidden = !search.value;
    document.dispatchEvent(new CustomEvent('forest-search',{detail:search.value}));
  }
  function readUrl() {
    const url = new URL(location.href);
    search.value = url.searchParams.get('q') || '';
    const id = url.hash.slice(1);
    category = sections.some(section => section.id === id) ? id : '';
    render();
  }
  function reset() {
    category = ''; search.value = '';
    history.replaceState(null, '', location.pathname + '#tat-ca'); render(); search.focus();
  }
  search.addEventListener('input', () => {
    category = '';
    const url = new URL(location.href); url.hash = '';
    if (search.value.trim()) url.searchParams.set('q', search.value.trim()); else url.searchParams.delete('q');
    history.replaceState(null, '', url.pathname + url.search);
    render();
  });
  clear.addEventListener('click', reset);
  document.getElementById('reset-search').addEventListener('click', reset);
  for (const link of document.querySelectorAll('.catalog a[href^="#"]')) link.addEventListener('click', event => {
    event.preventDefault();
    category = sections.some(section => `#${section.id}` === link.hash) ? link.hash.slice(1) : '';
    search.value = '';
    history.pushState(null, '', location.pathname + link.hash);
    render();
    document.getElementById('codex-content').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start'});
  });
  window.addEventListener('popstate', readUrl);
  window.addEventListener('hashchange', readUrl);
  document.addEventListener('keydown', event => {
    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName) && !document.activeElement.isContentEditable) {
      event.preventDefault(); search.focus(); search.scrollIntoView({block: 'center'});
    }
    if (event.key === 'Escape' && document.activeElement === search) reset();
  });
  readUrl();
})();
