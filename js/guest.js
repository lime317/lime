/* ==========================================================
   游客档案共享协议（首页入场门控 / 游客小站共用）
   - 账号只存本机 localStorage，不上传服务器，也不是真实账号系统
   - 密码使用 SHA-256 + 随机盐哈希；非安全上下文降级为 FNV 哈希
   - 校验时同时接受两种候选值，兼容早期已注册的档案
   ========================================================== */

(function (global) {
  var USERS_KEY = 'lanyu_guests_v1';
  var SESSION_KEY = 'lanyu_guest_session_v1';

  function readUsers() {
    try {
      var list = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }
  function writeUsers(list) {
    try { localStorage.setItem(USERS_KEY, JSON.stringify(list)); return true; }
    catch (e) { return false; }
  }
  function readSession() {
    try { return localStorage.getItem(SESSION_KEY) || ''; } catch (e) { return ''; }
  }
  function setSession(name) {
    try { localStorage.setItem(SESSION_KEY, name); } catch (e) {}
  }
  function clearSession() {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
  }
  function currentUser() {
    var name = readSession();
    if (!name) return null;
    var found = readUsers().filter(function (u) { return u && u.name === name; })[0];
    return found || null;
  }

  function randomSalt() {
    try {
      var a = new Uint8Array(12);
      crypto.getRandomValues(a);
      return Array.from(a, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    } catch (e) {
      return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    }
  }
  function fnv(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return 'fnv_' + (h >>> 0).toString(16);
  }
  async function hashCandidates(pwd, salt) {
    var raw = salt + ':' + pwd;
    var out = [];
    try {
      if (global.crypto && crypto.subtle && global.TextEncoder) {
        var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
        out.push(Array.from(new Uint8Array(buf), function (b) {
          return b.toString(16).padStart(2, '0');
        }).join(''));
      }
    } catch (e) { /* 非安全上下文降级 */ }
    out.push(fnv(raw));
    return out;
  }

  function validateName(name) {
    if (name.length < 2 || name.length > 16) return '昵称请填 2–16 个字 ✦';
    if (/[<>]/.test(name)) return '昵称里不能包含 < 或 > ✦';
    return '';
  }

  async function login(name, pwd) {
    var err = validateName(name);
    if (err) return { ok: false, msg: err };
    if (pwd.length < 6) return { ok: false, msg: '密码至少 6 位 ✦' };
    var u = readUsers().filter(function (x) { return x && x.name === name; })[0];
    if (!u) return { ok: false, msg: '还没有这个昵称，先注册一个吧 ✦' };
    var cand = await hashCandidates(pwd, u.salt || '');
    if (cand.indexOf(u.hash) < 0) return { ok: false, msg: '密码不太对，再试一次 ✦' };
    setSession(name);
    return { ok: true, user: u };
  }

  async function register(name, pwd, confirm, sign) {
    var err = validateName(name);
    if (err) return { ok: false, msg: err };
    if (pwd.length < 6) return { ok: false, msg: '密码至少 6 位 ✦' };
    if (confirm !== pwd) return { ok: false, msg: '两次输入的密码不一样 ✦', isNew: true };
    var users = readUsers();
    if (users.some(function (u) { return u.name === name; })) {
      return { ok: false, msg: '这个昵称已经被占用，换一个吧 ✦', isNew: true };
    }
    var salt = randomSalt();
    var cand = await hashCandidates(pwd, salt);
    var user = {
      name: name, salt: salt, hash: cand[0],
      sign: sign || '', createdAt: new Date().toISOString()
    };
    if (!writeUsers(users.concat([user]))) {
      return { ok: false, msg: '浏览器不允许保存数据（隐私模式？）✦', isNew: true };
    }
    setSession(name);
    return { ok: true, user: user, isNew: true };
  }

  global.LanyuGuest = {
    USERS_KEY: USERS_KEY,
    SESSION_KEY: SESSION_KEY,
    readUsers: readUsers,
    readSession: readSession,
    setSession: setSession,
    clearSession: clearSession,
    currentUser: currentUser,
    validateName: validateName,
    login: login,
    register: register
  };
})(window);
