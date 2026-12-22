/* ==========================================================
   蜡烛点燃 Loading 控制器 · 拖动火柴划燃版
   - 火柴作为指针跟随鼠标/手指
   - 用户把火柴拖到烛芯附近 → 划燃火花 → 火焰跳动 → 进度递增 → 淡出首页
   - 每个浏览器会话首次进入播放；刷新不重复；?loading=1 强制重播
   - 支持「跳过」与 prefers-reduced-motion（保留点燃交互，关闭装饰动画）
   ========================================================== */

(function () {
  const SESSION_KEY = 'lanyu_loading_shown_v1';
  const screen = document.getElementById('loadingScreen');
  if (!screen) return;

  let shown = false;
  try { shown = sessionStorage.getItem(SESSION_KEY) === '1'; } catch (e) {}
  const force = /[?&]loading=1\b/.test(location.search);

  function revealSite() {
    document.body.classList.add('loaded');
    window.__LANYU_SITE_READY = true;
    try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (e) {}
    // 首页已就绪：通知音乐播放器开始自动播放（划燃动作本身已是一次用户交互）
    try { document.dispatchEvent(new CustomEvent('lanyu:site-ready')); } catch (e) {}
  }

  // 会话内已播放过：直接跳过，避免刷新重复等待（?loading=1 可强制重播）
  if (shown && !force) {
    screen.classList.add('gone');
    revealSite();
    return;
  }

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bar = document.querySelector('.load-track span');
  const percent = document.querySelector('.load-percent');
  const sub = document.querySelector('.load-sub');
  const match = document.getElementById('matchCursor');
  const wick = document.querySelector('.load-wick');
  const sparks = match ? match.querySelector('.match-sparks') : null;

  let finished = false;
  let lit = false;
  let mx = window.innerWidth / 2;
  let my = window.innerHeight * 0.62;
  let lastTrail = { x: mx, y: my, t: 0 };

  // 漂浮光点
  const sparkleLayer = document.querySelector('.load-sparkles');
  if (sparkleLayer) {
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('span');
      s.className = 'load-sparkle';
      const size = 3 + Math.random() * 6;
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.left = (5 + Math.random() * 90) + '%';
      s.style.top = (18 + Math.random() * 70) + '%';
      s.style.animationDuration = (3.5 + Math.random() * 4) + 's';
      s.style.animationDelay = (Math.random() * 3) + 's';
      sparkleLayer.appendChild(s);
    }
  }

  // 初始定位并显示火柴
  function place(x, y) {
    mx = x; my = y;
    if (match) match.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
  }
  place(mx, my);
  // 等到首帧再显示，避免出现从左上角跳入
  requestAnimationFrame(function () { screen.classList.add('ready'); });

  // 拖动时的蓝色星尘拖尾
  function spawnTrail(x, y) {
    if (reduced) return;
    const t = document.createElement('span');
    t.className = 'match-trail';
    const size = 4 + Math.random() * 6;
    t.style.width = size + 'px';
    t.style.height = size + 'px';
    t.style.left = x + 'px';
    t.style.top = y + 'px';
    screen.appendChild(t);
    t.addEventListener('animationend', function () { t.remove(); }, { once: true });
  }

  // 划燃瞬间：药头向四周迸发火花
  function burstSparks() {
    if (reduced || !sparks) return;
    const COUNT = 14;
    for (let i = 0; i < COUNT; i++) {
      const s = document.createElement('i');
      const ang = (Math.PI * 2 * i) / COUNT + (Math.random() - 0.5) * 0.5;
      const dist = 26 + Math.random() * 36;
      s.style.setProperty('--sx', (Math.cos(ang) * dist).toFixed(1) + 'px');
      s.style.setProperty('--sy', (Math.sin(ang) * dist).toFixed(1) + 'px');
      s.style.animationDelay = (Math.random() * 0.06).toFixed(2) + 's';
      sparks.appendChild(s);
      s.addEventListener('animationend', function () { s.remove(); }, { once: true });
    }
  }

  // 火柴头到烛芯中心的距离（实时读取，兼容入场动画与窗口缩放）
  function wickDist(x, y) {
    if (!wick) return Infinity;
    const r = wick.getBoundingClientRect();
    return Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
  }

  function onMove(e) {
    // 前置开屏动画播放期间不响应指针，避免蜡烛在遮罩下被提前划燃
    if (window.__LANYU_SPLASH_ACTIVE) return;
    if (finished) return;
    place(e.clientX, e.clientY);

    const now = performance.now();
    if (!lit && Math.hypot(e.clientX - lastTrail.x, e.clientY - lastTrail.y) > 9 && now - lastTrail.t > 32) {
      spawnTrail(e.clientX, e.clientY);
      lastTrail = { x: e.clientX, y: e.clientY, t: now };
    }

    if (!lit) {
      const d = wickDist(e.clientX, e.clientY);
      if (match) match.classList.toggle('near', d < 85);
      if (d < 40) ignite();
    }
  }

  function ignite() {
    if (lit || finished) return;
    lit = true;
    screen.classList.add('lit');
    if (match) { match.classList.add('ignited'); match.classList.remove('near'); }
    burstSparks();
    if (sub) sub.textContent = '光已点亮，正在为你准备这片淡蓝的小宇宙…';
    runProgress();
  }

  function runProgress() {
    if (reduced) {
      if (bar) bar.style.width = '100%';
      if (percent) percent.textContent = '100%';
      setTimeout(finish, 900);
      return;
    }
    const DURATION = 1600;
    const t0 = performance.now();
    function tick(now) {
      if (finished) return;
      const p = Math.min(1, (now - t0) / DURATION);
      const eased = 1 - Math.pow(1 - p, 3);
      const value = Math.round(eased * 100);
      if (bar) bar.style.width = value + '%';
      if (percent) percent.textContent = value + '%';
      if (p < 1) requestAnimationFrame(tick);
      else setTimeout(finish, 380);
    }
    requestAnimationFrame(tick);
  }

  function finish() {
    if (finished) return;
    finished = true;
    if (bar) bar.style.width = '100%';
    if (percent) percent.textContent = '100%';
    if (sub) sub.textContent = '欢迎来到我的小宇宙 ✦';
    screen.classList.add('hide');
    revealSite();
    setTimeout(function () { screen.classList.add('gone'); }, 1100);
  }

  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onMove, { passive: true });

  const skip = document.getElementById('loadingSkip');
  if (skip) skip.addEventListener('click', finish);
})();
