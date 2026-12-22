// ============ Hero 球体：自由拖拽 ============
// 用 CSS 变量 --dx/--dy 承载位移，与呼吸缩放动画共存

(function () {
  const blob = document.getElementById('heroBlob');
  const hint = document.getElementById('heroDragHint');
  if (!blob) return;

  let dx = 0, dy = 0;          // 当前位移
  let startX = 0, startY = 0;  // 指针按下时的坐标
  let baseX = 0, baseY = 0;    // 按下时的位移基准
  let dragging = false;
  let moved = false;
  let hintHidden = false;

  // 上次移动的速度，用于惯性
  let lastX = 0, lastY = 0, lastT = 0;
  let velX = 0, velY = 0;

  let resumeTimer = null;

  // ============ 蓝色粒子拖尾 ============
  let trailLayer = null;
  let lastSpawnT = 0;

  function ensureTrailLayer() {
    if (trailLayer) return;
    trailLayer = document.createElement('div');
    trailLayer.className = 'blob-trail-layer';
    trailLayer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(trailLayer);
  }

  // 从球体边缘散落蓝色发光粒子，沿运动反方向飘散
  function spawnTrail(cx, cy, vx, vy) {
    ensureTrailLayer();
    const speed = Math.hypot(vx, vy);
    const count = speed > 1.2 ? 3 : speed > 0.4 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'blob-trail-particle';

      // 球边缘附近随机起点（球半径约 150-180px）
      const angle = Math.random() * Math.PI * 2;
      const r = 70 + Math.random() * 100;
      const ox = Math.cos(angle) * r;
      const oy = Math.sin(angle) * r;

      // 终点：沿运动反方向 + 随机散开 + 轻微上浮
      const back = 18 + Math.random() * 42;
      const tx = -vx * back * 5 + (Math.random() - 0.5) * 70;
      const ty = -vy * back * 5 + (Math.random() - 0.5) * 70 - 26;
      const size = 4 + Math.random() * 10;

      p.style.left = (cx + ox) + 'px';
      p.style.top = (cy + oy) + 'px';
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.setProperty('--tx', tx + 'px');
      p.style.setProperty('--ty', ty + 'px');
      p.style.setProperty('--dur', (0.65 + Math.random() * 0.5) + 's');

      trailLayer.appendChild(p);
      p.addEventListener('animationend', () => p.remove());
    }
  }

  function apply(animate) {
    blob.style.transition = animate
      ? 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)'
      : 'none';
    // 同步 CSS 变量，供恢复呼吸动画时保持位置连续
    blob.style.setProperty('--dx', dx + 'px');
    blob.style.setProperty('--dy', dy + 'px');
    // 内联 transform 直接控制当前位置
    blob.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  }

  // 滑行结束后恢复呼吸动画，位置由 CSS 变量接管
  function resumeBreathe() {
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => {
      blob.classList.remove('dragging');
      blob.style.transition = '';
      blob.style.transform = '';
    }, 640);
  }

  // 边界限制：不让球跑出视口太远
  function clampPosition() {
    const rect = blob.getBoundingClientRect();
    const w = rect.width || 360;
    const h = rect.height || 360;
    const maxX = Math.max(80, window.innerWidth / 2 - w / 2 + 40);
    const maxY = Math.max(80, window.innerHeight / 2 - h / 2 + 40);
    dx = Math.max(-maxX, Math.min(maxX, dx));
    dy = Math.max(-maxY, Math.min(maxY, dy));
  }

  function hideHint() {
    if (hintHidden || !hint) return;
    hintHidden = true;
    hint.classList.add('hidden');
  }

  // 指针按下
  function onDown(e) {
    // 忽略右键
    if (e.button !== undefined && e.button !== 0) return;
    dragging = true;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
    baseX = dx;
    baseY = dy;
    lastX = e.clientX;
    lastY = e.clientY;
    lastT = Date.now();
    velX = velY = 0;

    blob.classList.add('dragging');
    blob.style.transition = 'none';
    // 捕获指针，保证移出元素仍能拖动
    if (blob.setPointerCapture && e.pointerId !== undefined) {
      try { blob.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    }
    e.preventDefault();
  }

  // 指针移动
  function onMove(e) {
    if (!dragging) return;
    const nx = baseX + (e.clientX - startX);
    const ny = baseY + (e.clientY - startY);
    if (Math.abs(nx - dx) > 1 || Math.abs(ny - dy) > 1) moved = true;

    dx = nx;
    dy = ny;
    clampPosition();
    apply(false);

    // 计算速度（px/ms）
    const now = Date.now();
    const dt = Math.max(1, now - lastT);
    velX = (e.clientX - lastX) / dt;
    velY = (e.clientY - lastY) / dt;
    lastX = e.clientX;
    lastY = e.clientY;
    lastT = now;

    // 生成蓝色拖尾粒子（节流，避免过多）
    if (now - lastSpawnT > 40) {
      lastSpawnT = now;
      const rect = blob.getBoundingClientRect();
      spawnTrail(rect.left + rect.width / 2, rect.top + rect.height / 2, velX, velY);
    }

    hideHint();
    e.preventDefault();
  }

  // 指针松开：带惯性滑行
  function onUp(e) {
    if (!dragging) return;
    dragging = false;
    blob.classList.remove('dragging');

    // 惯性：按速度继续滑一小段
    const inertia = 90;
    dx += velX * inertia;
    dy += velY * inertia;
    clampPosition();
    apply(true);
    resumeBreathe();

    if (e && e.pointerId !== undefined && blob.releasePointerCapture) {
      try { blob.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    }
  }

  // 双击归位
  function onDblClick(e) {
    e.preventDefault();
    dx = 0;
    dy = 0;
    apply(true);
    resumeBreathe();
  }

  // 事件绑定（Pointer Events 统一鼠标/触摸/触控笔）
  blob.addEventListener('pointerdown', onDown);
  blob.addEventListener('pointermove', onMove);
  blob.addEventListener('pointerup', onUp);
  blob.addEventListener('pointercancel', onUp);
  blob.addEventListener('dblclick', onDblClick);
  // 阻止图片默认拖拽
  blob.addEventListener('dragstart', e => e.preventDefault());

  // 键盘无障碍：方向键微移，R 复位
  blob.tabIndex = 0;
  blob.addEventListener('keydown', (e) => {
    const step = 24;
    if (e.key === 'ArrowLeft') { dx -= step; }
    else if (e.key === 'ArrowRight') { dx += step; }
    else if (e.key === 'ArrowUp') { dy -= step; }
    else if (e.key === 'ArrowDown') { dy += step; }
    else if (e.key === 'r' || e.key === 'R') { dx = 0; dy = 0; }
    else return;
    e.preventDefault();
    clampPosition();
    blob.classList.add('dragging');
    apply(true);
    resumeBreathe();
    hideHint();
  });

  // 窗口尺寸变化时把球拉回可视范围
  window.addEventListener('resize', () => {
    clampPosition();
    apply(false);
  });

  // 暴露给测试/调试
  window.__heroBlob = {
    getPos: () => ({ dx, dy }),
    setPos: (x, y) => {
      dx = x; dy = y; clampPosition();
      blob.classList.add('dragging');
      apply(true); resumeBreathe(); hideHint();
    },
    reset: () => {
      dx = 0; dy = 0;
      blob.classList.add('dragging');
      apply(true); resumeBreathe();
    }
  };
})();
