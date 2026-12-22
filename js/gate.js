/* ==========================================================
   入场门控：开屏动画结束后，必须完成游客注册 / 登录才解锁蜡烛界面
   - 与 js/splash.js 协作：只有「开屏结束」且「门控通过」才把
     __LANYU_SPLASH_ACTIVE 置 false，蜡烛的火柴指针才响应
   - 已有会话（localStorage lanyu_guest_session_v1）自动放行
   - 不提供游客跳过：注册或登录是点亮蜡烛的前置条件
   ========================================================== */

(function () {
  var G = window.LanyuGuest;
  var gate = document.getElementById('authGate');
  if (!gate || !G) return;

  window.__LANYU_GATE_ENABLED = true;
  var splash = document.getElementById('splashScreen');
  var form = document.getElementById('gateForm');
  var msg = document.getElementById('gateMsg');
  var submit = document.getElementById('gateSubmit');
  var fieldConfirm = document.getElementById('gateFieldConfirm');
  var fieldSign = document.getElementById('gateFieldSign');
  var $ = function (id) { return document.getElementById(id); };
  var tab = 'login';
  var shown = false;
  var passed = false;

  function say(text, isErr) {
    msg.textContent = text || '';
    msg.classList.toggle('err', !!isErr);
  }

  function setTab(next) {
    tab = next;
    gate.querySelectorAll('.gate-tabs button').forEach(function (b) {
      var on = b.dataset.tab === next;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    fieldConfirm.hidden = next !== 'register';
    fieldSign.hidden = next !== 'register';
    $('gatePwd').autocomplete = next === 'register' ? 'new-password' : 'current-password';
    submit.textContent = next === 'register' ? '注册并点亮蜡烛 ✦' : '登录并点亮蜡烛 ✦';
    say('');
  }
  gate.querySelectorAll('.gate-tabs button').forEach(function (b) {
    b.addEventListener('click', function () { setTab(b.dataset.tab); });
  });
  setTab('login');

  function showGate() {
    if (passed || shown) return;
    shown = true;
    document.body.classList.add('gate-locked');
    gate.classList.remove('gone');
    gate.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(function () { gate.classList.add('show'); });
    setTimeout(function () { try { $('gateName').focus({ preventScroll: true }); } catch (e) {} }, 620);
  }

  // 门控通过：与 splash.js 双向握手后解锁蜡烛
  function pass(name, isNew) {
    if (passed) return;
    passed = true;
    window.__LANYU_GATE_PASSED = true;
    if (window.__LANYU_SPLASH_DONE) window.__LANYU_SPLASH_ACTIVE = false;

    document.body.classList.remove('gate-locked');
    gate.classList.remove('show');
    gate.classList.add('leaving');
    gate.setAttribute('aria-hidden', 'true');
    setTimeout(function () { gate.classList.add('gone'); }, 760);

    // 把名字带进蜡烛界面，作为点亮前的问候
    var sub = document.querySelector('.load-sub');
    if (sub) {
      sub.textContent = (isNew ? '欢迎你，' : '欢迎回来，') + name +
        ' ✦ 拖动火柴，轻轻划过烛芯点亮它';
    }
    try {
      document.dispatchEvent(new CustomEvent('lanyu:gate-passed', { detail: { name: name } }));
    } catch (e) {}
  }

  // 已有会话：无需再登录，等开屏结束即可进入蜡烛
  var user = G.currentUser();
  if (user) { pass(user.name, false); }
  else { window.__LANYU_SPLASH_ACTIVE = true; }

  if (splash && splash.classList.contains('gone')) showGate();
  document.addEventListener('lanyu:splash-done', showGate);
  // 兜底：开屏脚本异常时也不至于把用户卡在空屏
  setTimeout(function () {
    if (!passed && window.__LANYU_SPLASH_DONE) showGate();
  }, 4200);

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (passed) return;
    var name = $('gateName').value.trim();
    var pwd = $('gatePwd').value;
    submit.disabled = true;
    var res = tab === 'register'
      ? await G.register(name, pwd, $('gateConfirm').value, $('gateSign').value.trim())
      : await G.login(name, pwd);
    submit.disabled = false;
    if (!res.ok) { say(res.msg, true); return; }
    say(tab === 'register' ? '注册成功，为你点亮蜡烛 ✦' : '登录成功，为你点亮蜡烛 ✦');
    setTimeout(function () { pass(res.user.name, !!res.isNew); }, 520);
  });
})();
