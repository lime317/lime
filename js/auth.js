/* ==========================================================
   游客小站 · 注册 / 登录（独立页）
   账号逻辑统一由 js/guest.js 提供，与首页入场门控共用同一份档案
   ========================================================== */

(function () {
  var G = window.LanyuGuest;
  var $ = function (id) { return document.getElementById(id); };
  var form = $('authForm');
  var card = $('authCard');
  var welcome = $('authWelcome');
  var msg = $('authMsg');
  var submit = $('authSubmit');
  var fieldConfirm = $('fieldConfirm');
  var fieldSign = $('fieldSign');
  var tab = 'login';

  function say(text, isErr) {
    msg.textContent = text || '';
    msg.classList.toggle('err', !!isErr);
  }

  function setTab(next) {
    tab = next;
    document.querySelectorAll('.auth-tabs button').forEach(function (b) {
      var on = b.dataset.tab === next;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    fieldConfirm.hidden = next !== 'register';
    fieldSign.hidden = next !== 'register';
    $('authPwd').autocomplete = next === 'register' ? 'new-password' : 'current-password';
    submit.textContent = next === 'register' ? '注册并进入 ✦' : '登录 ✦';
    say('');
  }
  document.querySelectorAll('.auth-tabs button').forEach(function (b) {
    b.addEventListener('click', function () { setTab(b.dataset.tab); });
  });

  function showWelcome(name, sign) {
    card.hidden = true;
    welcome.hidden = false;
    $('authAvatar').textContent = (name || '澜').slice(0, 1);
    $('welcomeName').textContent = '你好呀，' + name;
    $('welcomeSign').textContent = sign || '今天也要慢慢生活 ✦';
  }
  function showForm() {
    welcome.hidden = true;
    card.hidden = false;
  }

  // 已有会话：直接显示欢迎态
  var sess = G && G.currentUser();
  if (sess) showWelcome(sess.name, sess.sign);

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!G) { say('账号模块未加载，请刷新页面 ✦', true); return; }
    var name = $('authName').value.trim();
    var pwd = $('authPwd').value;
    var res = tab === 'register'
      ? await G.register(name, pwd, $('authConfirm').value, $('authSign').value.trim())
      : await G.login(name, pwd);
    if (!res.ok) { say(res.msg, true); return; }
    say(tab === 'register' ? '注册成功，欢迎你 ✦' : '登录成功 ✦');
    showWelcome(res.user.name, res.user.sign);
  });

  var guestBtn = $('authGuest');
  if (guestBtn) guestBtn.addEventListener('click', function () { location.href = 'index.html'; });
  $('authLogout').addEventListener('click', function () {
    if (G) G.clearSession();
    showForm();
    setTab('login');
    $('authName').value = '';
    $('authPwd').value = '';
    say('已退出登录，回到主页需要重新登录 ✦');
  });
})();
