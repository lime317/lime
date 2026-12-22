/* ==========================================================
   前置开屏动画控制器
   - 淡蓝波浪 / 涟漪 / 标题，约 3.6s 后淡出
   - 会话内只播放一次；?splash=1 强制重播；支持跳过与减少动态偏好
   - 与 js/gate.js 双向握手：只有「开屏结束」且「门控通过」
     才把 __LANYU_SPLASH_ACTIVE 置 false，蜡烛的火柴指针才响应
   ========================================================== */

(function () {
  const SESSION_KEY = 'lanyu_splash_shown_v1';
  const screen = document.getElementById('splashScreen');
  if (!screen) return;

  const force = /[?&]splash=1\b/.test(location.search);
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let shown = false;
  try { shown = sessionStorage.getItem(SESSION_KEY) === '1'; } catch (e) {}

  let finished = false;
  let timer = null;

  window.__LANYU_SPLASH_DONE = false;

  // 开屏结束后是否解锁蜡烛：门控未启用（异常兜底）或门控已通过
  function maybeUnlock() {
    if (!window.__LANYU_GATE_ENABLED || window.__LANYU_GATE_PASSED) {
      window.__LANYU_SPLASH_ACTIVE = false;
    }
  }
  function dispatchDone() {
    window.__LANYU_SPLASH_DONE = true;
    maybeUnlock();
    try { document.dispatchEvent(new CustomEvent('lanyu:splash-done')); } catch (e) {}
  }

  function finish() {
    if (finished) return;
    finished = true;
    if (timer) clearTimeout(timer);
    try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (e) {}
    screen.classList.add('leaving');
    setTimeout(function () {
      screen.classList.add('gone');
      dispatchDone();
    }, reduced ? 240 : 920);
  }

  // 会话内已播放过：直接隐藏；门控由 gate.js 决定是否显示
  if (shown && !force) {
    window.__LANYU_SPLASH_ACTIVE = true;
    screen.classList.add('gone');
    setTimeout(dispatchDone, 0);
    return;
  }

  window.__LANYU_SPLASH_ACTIVE = true;
  const skip = document.getElementById('splashSkip');
  if (skip) skip.addEventListener('click', finish);
  timer = setTimeout(finish, reduced ? 1500 : 3600);
})();
