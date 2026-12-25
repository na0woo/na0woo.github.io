(() => {
  const sections = [
    ['self-info', [[1, 'Self Infographics'], [2, 'Self Infographics'], [3, 'Self Infographics']]],
    ['contents', [[5, 'Contents']]],
    ['poster-ad', [
      [6, 'Poster Design section cover'],
      [7, 'NDA Dance Festival poster'], [8, 'NDA Dance Festival poster'],
      [9, 'Louis XIII and Hennessy advertising'], [10, 'Louis XIII and Hennessy advertising'],
      [11, 'Louis XIII and Hennessy advertising'],
    ]],
    ['cover', [
      [12, 'Cover Design section cover'],
      [13, 'Book cover design'], [14, 'Book cover design'],
      [15, 'Lee Moon Sae album cover'], [16, 'Lee Moon Sae album cover'],
    ]],
    ['typo-info', [
      [17, 'Typo / Info section cover'],
      [18, 'Botanical lettering'], [19, 'Botanical lettering'], [20, 'Botanical lettering'],
      [21, 'Bibimbap infographic'], [22, 'Bibimbap infographic'], [23, 'Bibimbap infographic'],
    ]],
    ['magazine-brand', [
      [24, 'Magazine / Brand section cover'],
      [25, 'Marie Claire magazine'], [26, 'Marie Claire magazine'], [27, 'Magazine design'],
      [28, 'TONYMOLY branding'], [29, 'TONYMOLY branding'], [30, 'TONYMOLY branding'],
    ]],
    ['epilogue', [[31, 'Epilogue']]],
  ];
  const frames = [];
  const starts = new Map();
  const lengths = new Map();
  for (const [section, images] of sections) {
    starts.set(section, frames.length);
    lengths.set(section, images.length);
    images.forEach(([number, label], offset) => {
      frames.push({ section, number, label, position: offset + 1 });
    });
  }

  // Preserve addresses previously shared from the separate menus.
  const oldSections = new Map([
    ['poster', ['poster-ad', 0, 3]],
    ['ad', ['poster-ad', 2, 4]],
    ['typo', ['typo-info', 0, 4]],
    ['info', ['typo-info', 3, 4]],
    ['magazine', ['magazine-brand', 0, 4]],
    ['brand', ['magazine-brand', 3, 4]],
  ]);
  const artwork = document.querySelector('#artwork');
  const previous = document.querySelector('#previous');
  const next = document.querySelector('#next');
  const counter = document.querySelector('#page-number');
  const menu = [...document.querySelectorAll('nav [data-section]')];
  const sectionPicker = document.querySelector('#section-picker');
  const clamp = (index, max) => Math.max(0, Math.min(index, max));

  function currentIndex() {
    const [key, value] = window.location.hash.slice(1).split('/');
    const position = value && /^\d+$/.test(value) ? Number(value) - 1 : 0;
    if (key === 'contents' && value) return clamp(position, frames.length - 1);
    const old = oldSections.get(key);
    if (old) {
      const [group, extra, size] = old;
      const page = clamp(position, size - 1);
      return starts.get(group) + (page ? extra + page : 0);
    }
    return starts.has(key) ? starts.get(key) + clamp(position, lengths.get(key) - 1) : 0;
  }

  function show() {
    const index = currentIndex();
    const frame = frames[index];
    const number = frame.number === 5 ? '5' : String(frame.number).padStart(2, '0');
    const src = 'assets/' + number + '.jpg';
    artwork.alt = frame.label;
    if (artwork.getAttribute('src') !== src) artwork.src = src;
    counter.textContent = String(index + 1).padStart(2, '0') + ' / ' + frames.length;
    previous.disabled = index === 0;
    next.disabled = index === frames.length - 1;
    sectionPicker.value = frame.section;
    menu.forEach((link) => {
      if (link.dataset.section === frame.section) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function step(delta) {
    const frame = frames[currentIndex() + delta];
    if (!frame) return;
    const suffix = frame.position > 1 ? '/' + frame.position : '';
    window.location.hash = '#' + frame.section + suffix;
  }

  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  window.addEventListener('keydown', (event) => {
    if (event.target === sectionPicker || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  let touchStart = null;
  artwork.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch') return;
    touchStart = event.isPrimary
      ? { id: event.pointerId, x: event.clientX, y: event.clientY }
      : null;
  });
  artwork.addEventListener('pointercancel', () => { touchStart = null; });
  artwork.addEventListener('pointerup', (event) => {
    if (!touchStart || event.pointerId !== touchStart.id) return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) >= 54 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      step(dx < 0 ? 1 : -1);
    }
  });

  sectionPicker.append(...menu.map((link) => new Option(link.textContent, link.dataset.section)));
  sectionPicker.addEventListener('change', () => {
    window.location.hash = '#' + sectionPicker.value;
  });
  sectionPicker.parentElement.hidden = false;
  sectionPicker.closest('.site-header').classList.add('has-section-picker');
  window.addEventListener('hashchange', show);
  show();
})();
