/* ==========================================================
   Hero 圆球音乐播放器
   内置曲目《特别的人》为站点资源（audio/special-person.mp3），
   随站点一同发布、固定在播放列表首位且不可删除，进入首页自动播放。
   音频直链存 localStorage；本地音频文件本体存 IndexedDB（Blob）
   刷新 / 重新打开网页后自动恢复，不再丢失
   ========================================================== */

(function () {
  const STORE_KEY = 'lanyu_music_tracks_v1';
  const DB_NAME = 'lanyu_music_db_v1';
  const DB_STORE = 'files';
  // 内置曲目：站点自带音源，不依赖用户手动添加，也不写入 localStorage 的临时地址
  const BUILTIN = {
    id: 'builtin_special_person',
    name: '特别的人',
    artist: '方大同',
    url: 'audio/special-person.mp3',
    builtin: true
  };
  const blob = document.getElementById('heroBlob');
  // 复用 HTML 中提前声明的 audio 元素：解析页面时即开始缓冲，且 DOM 内元素自动播放更可靠
  const audio = document.getElementById('heroAudio') || new Audio();
  audio.preload = 'auto';
  audio.volume = 0.7;
  if (audio.getAttribute('src')) audio.dataset.trackUrl = audio.getAttribute('src');

  let tracks = loadTracks();
  let current = tracks.length ? 0 : -1;
  let playing = false;

  const $ = (id) => document.getElementById(id);
  const modal = $('musicModal');

  function makeId() {
    try {
      if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    } catch (e) { /* 非安全上下文降级 */ }
    return 'tr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10);
  }

  /* ---------- IndexedDB：存放本地音频文件本体 ---------- */
  let dbPromise = null;
  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) { reject(new Error('indexedDB unavailable')); return; }
      let req;
      try { req = indexedDB.open(DB_NAME, 1); }
      catch (e) { reject(e); return; }
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('open failed'));
      req.onblocked = () => reject(new Error('db blocked'));
    });
    return dbPromise;
  }
  function idbPut(id, data) {
    return openDB().then(db => new Promise((res, rej) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).put(data, id);
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
      tx.onabort = () => rej(tx.error || new Error('aborted'));
    }));
  }
  function idbGet(id) {
    return openDB().then(db => new Promise((res, rej) => {
      const tx = db.transaction(DB_STORE, 'readonly');
      const r = tx.objectStore(DB_STORE).get(id);
      r.onsuccess = () => res(r.result || null);
      r.onerror = () => rej(r.error);
    }));
  }
  function idbDelete(id) {
    return openDB().then(db => new Promise((res) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).delete(id);
      tx.oncomplete = () => res();
      tx.onerror = () => res();
    })).catch(() => {});
  }

  /* ---------- 曲目元数据（localStorage） ---------- */
  // 内置曲目永远在首位：兼容旧版「待补充音源」的预置项，并去重
  function ensureBuiltin(list) {
    const rest = (Array.isArray(list) ? list : [])
      .filter(t => t && !(t.builtin || t.id === BUILTIN.id || t.preset))
      .map(t => ({ ...t, id: t.id || makeId() }))
      .filter(t => t.url || t.local);
    return [{ ...BUILTIN }, ...rest];
  }
  function loadTracks() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw === null) return [{ ...BUILTIN }];
      return ensureBuiltin(JSON.parse(raw) || []);
    } catch (e) { return [{ ...BUILTIN }]; }
  }
  function persist() {
    try {
      const meta = tracks
        .filter(t => !t.session && !t.builtin) // 内置曲目是站点资源，无需落盘
        .map(t => {
          if (t.local) {
            const { url, ...rest } = t; // blob: 地址不落盘，刷新后由 IndexedDB 重建
            return rest;
          }
          return { ...t };
        });
      localStorage.setItem(STORE_KEY, JSON.stringify(meta));
    } catch (e) { /* 隐私模式 / 配额不足忽略 */ }
  }

  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) return '00:00';
    const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /* ---------- 播放控制 ---------- */
  function setPlaying(on) {
    playing = on;
    if (blob) blob.classList.toggle('is-playing', on);
    $('playerPlay').textContent = on ? '❚❚' : '▶';
    $('playerCover').textContent = on ? '♫' : '♫';
  }

  function setProgress(ratio) {
    const pct = Math.max(0, Math.min(1, ratio)) * 100;
    $('playerProgress').style.width = `${pct}%`;
    $('playerProgressTrack').style.setProperty('--p', `${pct}%`);
  }

  function loadCurrent(autoplay) {
    if (current < 0 || current >= tracks.length) {
      audio.removeAttribute('src');
      delete audio.dataset.trackUrl;
      $('playerTitle').textContent = '还没有歌曲';
      $('playerArtist').textContent = '点右侧的 ＋ 添加你喜欢的音乐';
      setProgress(0);
      $('playerTime').textContent = '00:00 / 00:00';
      setPlaying(false);
      return;
    }
    const t = tracks[current];
    if (!t.url) {
      audio.removeAttribute('src');
      delete audio.dataset.trackUrl;
      $('playerTitle').textContent = t.name || '未命名歌曲';
      if (t.local && t.missing) {
        $('playerArtist').textContent = '本机音频已丢失，请重新选择 ✦';
      } else if (t.local) {
        $('playerArtist').textContent = `${t.artist || '未知歌手'} · 正在从本机读取…`;
      } else {
        $('playerArtist').textContent = `${t.artist || '未知歌手'} · 待补充音源（点 ＋ 添加）`;
      }
      setProgress(0);
      $('playerTime').textContent = '00:00 / 00:00';
      setPlaying(false);
      renderList();
      return;
    }
    if (audio.dataset.trackUrl !== t.url) {
      audio.src = t.url;
      audio.dataset.trackUrl = t.url;
    }
    $('playerTitle').textContent = t.name || '未命名歌曲';
    $('playerArtist').textContent = t.builtin
      ? `${t.artist || '未知歌手'} · 站点内置 ✦`
      : (t.artist ? `${t.artist}${t.local ? ' · 已存本机' : ''}` : (t.local ? '本机音频 · 已存本机' : '点击球心播放'));
    setProgress(0);
    $('playerTime').textContent = `00:00 / ${fmt(t.duration || 0)}`;
    if (autoplay) play();
    renderList();
  }

  function play() {
    if (!tracks.length) {
      setMsg('还没有歌曲，先在下面添加一首吧 ✦');
      openModal();
      return;
    }
    if (current < 0) current = 0;
    const t = tracks[current];
    if (!t.url) {
      if (t.local && t.missing) setMsg('这首本机音频已丢失（可能清理过浏览器数据），请重新选择文件 ✦');
      else if (t.local) setMsg('正在读取本机音频，稍等一下 ✦');
      else setMsg('这首还没有音源。请选本地音频文件或粘贴合法音频直链 ✦');
      $('musicName').value = t.name;
      $('musicArtist').value = t.artist;
      openModal();
      return;
    }
    if (audio.dataset.trackUrl !== t.url) loadCurrent(false);
    const p = audio.play();
    if (p && p.catch) p.then(() => setPlaying(true)).catch(() => setMsg('浏览器拦下了自动播放，请再点一次播放 ✦'));
    else setPlaying(true);
  }
  function pause() { audio.pause(); setPlaying(false); }
  function toggle() { playing ? pause() : play(); }
  function next() {
    if (!tracks.length) return;
    current = (current + 1 + tracks.length) % tracks.length;
    loadCurrent(playing);
  }
  function prev() {
    if (!tracks.length) return;
    current = (current - 1 + tracks.length) % tracks.length;
    loadCurrent(playing);
  }

  $('heroPlay').addEventListener('click', (e) => { e.stopPropagation(); toggle(); });
  ['pointerdown', 'pointerup', 'dblclick'].forEach(type => {
    $('heroPlay').addEventListener(type, e => e.stopPropagation());
  });
  $('playerPlay').addEventListener('click', toggle);
  $('playerCover').addEventListener('click', toggle);
  $('playerNext').addEventListener('click', next);
  $('playerPrev').addEventListener('click', prev);
  $('playerVolume').addEventListener('input', (e) => { audio.volume = Number(e.target.value); });

  /* ---------- 进度条拖动 ---------- */
  const trackEl = $('playerProgressTrack');
  let dragging = false;
  let dragRatio = 0;
  function ratioFromEvent(e) {
    const rect = trackEl.getBoundingClientRect();
    return Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  }
  function previewSeek(e) {
    if (!isFinite(audio.duration) || audio.duration <= 0) return;
    dragRatio = ratioFromEvent(e);
    setProgress(dragRatio);
    $('playerTime').textContent = `${fmt(dragRatio * audio.duration)} / ${fmt(audio.duration)}`;
  }
  trackEl.addEventListener('pointerdown', (e) => {
    if (!isFinite(audio.duration) || audio.duration <= 0) return;
    dragging = true;
    trackEl.classList.add('dragging');
    try { trackEl.setPointerCapture(e.pointerId); } catch (_) {}
    previewSeek(e);
    e.preventDefault();
  });
  trackEl.addEventListener('pointermove', (e) => { if (dragging) previewSeek(e); });
  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    trackEl.classList.remove('dragging');
    if (isFinite(audio.duration) && audio.duration > 0) {
      const r = e && e.clientX != null ? ratioFromEvent(e) : dragRatio;
      audio.currentTime = r * audio.duration;
      setProgress(r);
    }
  }
  trackEl.addEventListener('pointerup', endDrag);
  trackEl.addEventListener('pointercancel', endDrag);

  audio.addEventListener('timeupdate', () => {
    if (dragging) return;
    if (isFinite(audio.duration) && audio.duration > 0) setProgress(audio.currentTime / audio.duration);
    $('playerTime').textContent = `${fmt(audio.currentTime)} / ${fmt(audio.duration || 0)}`;
  });
  audio.addEventListener('loadedmetadata', () => {
    if (current >= 0 && tracks[current]) tracks[current].duration = audio.duration;
    $('playerTime').textContent = `${fmt(audio.currentTime)} / ${fmt(audio.duration || 0)}`;
  });
  audio.addEventListener('ended', () => { next(); });
  audio.addEventListener('error', () => setMsg('这首歌曲加载失败，换一个文件或直链试试 ✦'));

  /* ---------- 添加歌曲弹窗 ---------- */
  function setMsg(text) { $('musicMsg').textContent = text; }
  function openModal() {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    renderList();
  }
  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }
  $('btnAddMusic').addEventListener('click', openModal);
  $('musicClose').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  function renderList() {
    $('musicCount').textContent = `${tracks.length} 首`;
    if (!tracks.length) {
      $('musicList').innerHTML = '<div class="music-empty">播放列表还是空的。贴一个音频直链，或者从本机选一首歌吧 ✦</div>';
      return;
    }
    $('musicList').innerHTML = tracks.map((t, i) => {
      let note = '';
      if (t.builtin) note = ' · 站点内置，进入首页自动播放';
      else if (t.local && t.missing) note = ' · 音频已丢失';
      else if (t.local && !t.url) note = ' · 读取中';
      else if (!t.url) note = ' · 待补充音源';
      return `
      <div class="music-item${i === current ? ' current' : ''}${t.builtin ? ' builtin' : ''}">
        <div class="music-item-main">
          <strong>${escapeHtml(t.name || '未命名歌曲')}${t.local ? ' · 本地' : ''}${t.builtin ? ' ✦' : ''}</strong>
          <small>${escapeHtml(t.artist || '未知歌手')}${note}</small>
        </div>
        <button type="button" data-act="play" data-i="${i}">${i === current && playing ? '暂停' : '播放'}</button>
        ${t.builtin ? '' : `<button type="button" data-act="remove" data-i="${i}">删除</button>`}
      </div>`;
    }).join('');
    $('musicList').querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.i);
        if (btn.dataset.act === 'play') {
          if (current === i) toggle();
          else { current = i; loadCurrent(true); }
        } else {
          if (tracks[i] && tracks[i].builtin) { setMsg('这首是站点内置曲目，不能删除 ✦'); return; }
          const wasPlaying = playing && current === i;
          const removed = tracks.splice(i, 1)[0];
          if (removed) {
            if (removed.url && removed.url.indexOf('blob:') === 0) {
              try { URL.revokeObjectURL(removed.url); } catch (_) {}
            }
            if (removed.local && removed.id && !removed.session) idbDelete(removed.id);
          }
          if (current >= tracks.length) current = tracks.length - 1;
          persist();
          if (wasPlaying) pause();
          loadCurrent(false);
          renderList();
          setMsg('已从播放列表移除 ✦');
        }
      });
    });
  }

  async function addTrack() {
    const file = $('musicFile').files && $('musicFile').files[0];
    const url = $('musicUrl').value.trim();
    const name = $('musicName').value.trim();
    const artist = $('musicArtist').value.trim();
    let source = null;
    let localId = null;
    let persistable = false;

    if (file) {
      localId = makeId();
      try {
        await idbPut(localId, file); // File 是 Blob 子类，IndexedDB 可直接结构化克隆
        persistable = true;
      } catch (e) {
        // 隐私模式 / 配额不足：降级为仅本次打开有效
        persistable = false;
      }
      source = URL.createObjectURL(file);
    } else if (url) {
      if (!/^https?:\/\//i.test(url)) {
        setMsg('请填写以 http:// 或 https:// 开头的音频直链 ✦');
        return;
      }
      source = url;
    } else {
      setMsg('先贴一个音频直链，或选择本地音频文件 ✦');
      return;
    }

    const isLocal = !!file;
    const localFields = isLocal ? { id: localId, local: true, session: !persistable } : {};

    // 若选中曲目是待补充音源的预置曲目，直接为其绑定音源
    const active = tracks[current];
    if (active && !active.url) {
      Object.assign(active, localFields);
      active.url = source;
      delete active.preset;
      if (!active.id) active.id = makeId();
      if (name) active.name = name;
      if (artist) active.artist = artist;
      setMsg(isLocal
        ? (persistable ? `已为《${active.name}》保存本机音频，重新打开网页依然在 ✦` : '浏览器不允许持久保存文件，本次打开有效；可改用音频直链 ✦')
        : `已为《${active.name}》绑定音源，直链已保存在本机 ✦`);
    } else {
      const t = Object.assign({
        id: makeId(),
        name: name || (file ? file.name.replace(/\.[^.]+$/, '') : '未命名歌曲'),
        artist: artist || (isLocal ? '本地文件' : '未知歌手'),
        url: source
      }, localFields);
      tracks.push(t);
      current = tracks.length - 1;
      setMsg(isLocal
        ? (persistable ? '已保存到本机，重新打开网页依然在 ✦' : '浏览器不允许持久保存文件，本次打开有效；可改用音频直链 ✦')
        : '已加入播放列表，直链已保存在本机 ✦');
    }
    persist();
    $('musicName').value = '';
    $('musicArtist').value = '';
    $('musicUrl').value = '';
    $('musicFile').value = '';
    loadCurrent(false);
    renderList();
  }
  $('musicAdd').addEventListener('click', addTrack);

  /* ---------- 启动时从 IndexedDB 恢复本地音频 ---------- */
  async function hydrateLocal() {
    const pending = tracks.filter(t => t.local && t.id && !t.url && !t.session);
    if (!pending.length) return;
    for (const t of pending) {
      try {
        const data = await idbGet(t.id);
        if (data) t.url = URL.createObjectURL(data);
        else t.missing = true;
      } catch (e) { t.missing = true; }
    }
    renderList();
    if (!playing && current >= 0 && tracks[current] && tracks[current].local) loadCurrent(false);
  }

  /* ---------- 进入首页自动播放内置曲目 ----------
     Loading 的「拖动火柴划燃」已是用户交互，多数浏览器允许此时出声；
     若仍被自动播放策略拦下，则在用户首次点击/按键时补播。 */
  let autoArmed = false;
  let gestureArmed = false;
  function restoreArtist() {
    const t = tracks[current];
    if (t && t.builtin) $('playerArtist').textContent = `${t.artist || '方大同'} · 站点内置 ✦`;
  }
  function tryAutoPlay() {
    if (autoArmed || playing) return;
    autoArmed = true;
    const bi = tracks.findIndex(t => t.builtin);
    if (bi < 0) return;
    if (current !== bi) { current = bi; loadCurrent(false); }
    if (audio.dataset.trackUrl !== tracks[current].url) loadCurrent(false);
    const p = audio.play();
    if (p && p.then) {
      let settled = false;
      p.then(() => { settled = true; setPlaying(true); })
       .catch(() => { settled = true; waitForGesture(); });
      // 10MB 音频仍在缓冲、play() 久未决断时，也给出「点一下」引导
      setTimeout(() => { if (!settled) waitForGesture(); }, 4000);
    } else setPlaying(true);
  }
  function waitForGesture() {
    if (gestureArmed || playing) return;
    gestureArmed = true;
    $('playerArtist').textContent = '点一下页面，音乐就开始啦 ✦';
    const events = ['pointerdown', 'click', 'keydown', 'touchend'];
    let done = false;
    function onGesture() {
      if (done) return;
      done = true;
      events.forEach(ev => window.removeEventListener(ev, onGesture, true));
      play();
    }
    events.forEach(ev => window.addEventListener(ev, onGesture, { capture: true, passive: true }));
  }
  audio.addEventListener('playing', () => { gestureArmed = false; restoreArtist(); });
  function armAutoPlay() {
    const start = () => setTimeout(tryAutoPlay, 120);
    if (window.__LANYU_SITE_READY || document.body.classList.contains('loaded')) {
      requestAnimationFrame(start);
    } else {
      document.addEventListener('lanyu:site-ready', start, { once: true });
    }
  }

  loadCurrent(false);
  renderList();
  hydrateLocal();
  armAutoPlay();
  console.log('Hero 音乐播放器已加载（内置《特别的人》+ 本机音频持久化）✦');
})();
