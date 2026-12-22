// ============ 画廊灯箱：点击放大 + 蓝色特效 ============

(function () {
  const lb = document.getElementById('lightbox');
  if (!lb) return;

  const imgEl = document.getElementById('lbImage');
  const captionEl = document.getElementById('lbCaption');
  const counterEl = document.getElementById('lbCounter');
  const dotsEl = document.getElementById('lbDots');
  const figureEl = lb.querySelector('.lb-figure');

  // 从画廊 DOM 读取图片数据
  let items = [];
  let current = 0;
  let isOpen = false;

  function collectItems() {
    items = Array.from(document.querySelectorAll('.js-gallery')).map((el, i) => {
      const img = el.querySelector('img');
      return {
        src: img ? img.getAttribute('src') : '',
        alt: img ? (img.getAttribute('alt') || '') : '',
        caption: (el.querySelector('.gallery-caption')?.textContent || '温柔瞬间').trim(),
        index: i
      };
    });
  }

  function renderDots() {
    if (!dotsEl) return;
    dotsEl.innerHTML = items.map((_, i) =>
      `<button class="lb-dot${i === current ? ' active' : ''}" data-dot="${i}" title="第 ${i + 1} 张"></button>`
    ).join('');
    dotsEl.querySelectorAll('.lb-dot').forEach(dot => {
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        show(Number(dot.dataset.dot));
      });
    });
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function show(index) {
    if (!items.length) return;
    current = (index + items.length) % items.length;
    const item = items[current];

    // 切换时先淡出，再换图淡入，制造柔和过渡
    figureEl.classList.add('switching');
    setTimeout(() => {
      imgEl.src = item.src;
      imgEl.alt = item.alt;
      captionEl.textContent = item.caption;
      counterEl.textContent = `${pad(current + 1)} / ${pad(items.length)}`;
      figureEl.classList.remove('switching');
      // 重触发图片入场动画
      imgEl.classList.remove('pop');
      void imgEl.offsetWidth;
      imgEl.classList.add('pop');
    }, 160);

    renderDots();
  }

  function open(index) {
    collectItems();
    if (!items.length) return;
    isOpen = true;
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-open');
    show(index);
  }

  function close() {
    isOpen = false;
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lb-open');
  }

  function next() { if (isOpen) show(current + 1); }
  function prev() { if (isOpen) show(current - 1); }

  document.addEventListener('DOMContentLoaded', () => {
    collectItems();

    // 点击画廊图片打开
    document.querySelectorAll('.js-gallery').forEach((el) => {
      el.addEventListener('click', () => open(Number(el.dataset.index)));
      el.addEventListener('mouseenter', () => document.getElementById('cursor-ring')?.classList.add('hover'));
      el.addEventListener('mouseleave', () => document.getElementById('cursor-ring')?.classList.remove('hover'));
    });

    // 关闭
    lb.querySelectorAll('[data-lb-close]').forEach(el => el.addEventListener('click', close));

    // 左右切换
    document.getElementById('lbPrev')?.addEventListener('click', (e) => { e.stopPropagation(); prev(); });
    document.getElementById('lbNext')?.addEventListener('click', (e) => { e.stopPropagation(); next(); });

    // 键盘
    document.addEventListener('keydown', (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
    });

    // 触摸滑动（移动端）
    let touchStartX = 0;
    lb.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(dx) > 50) { dx < 0 ? next() : prev(); }
    }, { passive: true });
  });

  // 暴露给全局，便于测试与调试
  window.__gallery = { open, close, next, prev, show };
})();
