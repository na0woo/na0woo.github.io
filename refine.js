// gallery.js 다음에 불러옵니다. 작품 목록과 이동 규칙은 gallery.js를 그대로 사용합니다.
(() => {
  const artwork = document.querySelector('#artwork');
  const previous = document.querySelector('#previous');
  const next = document.querySelector('#next');
  const picker = document.querySelector('#section-picker');
  const root = document.documentElement;
  const zoomed = () => (window.visualViewport?.scale ?? 1) > 1.05;
  const buttonFor = (event) => (event.clientX < root.clientWidth / 2 ? previous : next);
  const inHeader = (event) => event.target instanceof Element && event.target.closest('.site-header, .reels-tab');

  // 화면 왼쪽 = 이전, 오른쪽 = 다음 (작품과 양옆 여백 모두)
  let down = null;
  document.addEventListener('pointerdown', (event) => {
    down = { x: event.clientX, y: event.clientY };
    // 확대해서 보는 중에는 밀어도 넘어가지 않게 합니다.
    if (event.pointerType === 'touch' && zoomed()) event.stopPropagation();
  }, true);
  document.addEventListener('click', (event) => {
    if (!event.isTrusted || event.button !== 0 || inHeader(event) || zoomed()) return;
    if (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) > 10) return;
    buttonFor(event).click();
  });
  window.visualViewport?.addEventListener('resize', () => {
    artwork.style.touchAction = zoomed() ? 'auto' : '';
  });

  // 넘길 수 있는 쪽에서는 손가락 커서만 표시
  document.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    root.style.cursor = !inHeader(event) && !buttonFor(event).disabled ? 'pointer' : '';
  });

  // 모바일 메뉴 글자, 다음 이미지 미리 불러오기
  const label = document.createElement('span');
  label.className = 'picker-label';
  label.setAttribute('aria-hidden', 'true');
  picker.parentElement.append(label);
  const files = ['01', '02', '03', '5', ...Array.from({ length: 26 }, (_, i) => String(i + 6).padStart(2, '0'))];
  const update = () => {
    label.textContent = picker.selectedOptions[0]?.textContent ?? '';
    const file = files[files.indexOf(artwork.getAttribute('src').match(/(\d+)\.jpg/)?.[1]) + 1];
    if (file) new Image().src = `assets/${file}.jpg`;
  };
  window.addEventListener('hashchange', update);
  update();
})();
