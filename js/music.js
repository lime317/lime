/* ==========================================================
   Hero 圆球音乐播放器
   预置《特别的人》（方大同），音源需自行补充；进度条可拖动
   直链曲目存本机，本地文件仅本次会话有效
   ========================================================== */

(function () {
  const STORE_KEY = 'lanyu_music_tracks_v1';
  const PRESET = { name: '特别的人', artist: '方大同', url: '', preset: true };
  const blob = document.getElementById('heroBlob');
  const audio = new Audio();
  audio.preload = 'metadata';
  audio.volume = 0.7;

  let tracks = loadTracks();
  let current = tracks.length ? 0 : -1;
  let playing = false;

  const $ = (id) => document.getElementById(id);
  const modal = $('musicModal');

  function loadTracks() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw === null) return [{ ...PRESET }];
      const list = JSON.parse(raw) || [];
      return Array.isArray(list) ? list.filter(t => t && (t.url || t.preset)) : [];
    } catch (e) { return [{ ...PRESET }]; }
  }
  function persist() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(tracks.filter(t => !t.local)));
    } catch (e) { /* 隐私模式忽略 */ }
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
      $('playerTitle').textContent = '还没有歌曲';
      $('playerArtist').textContent = '点右侧的 ＋ 添加你喜欢的音乐';
      setProgress(0);
      $('playerTime').textContent = '00:00 / 00:00';
      setPlaying(false);
      return;
    }
    const t = tracks[current];
    if (!t.url) {
      // 预置曲目尚未补充音源
      audio.removeAttribute('src');
      $('playerTitle').textContent = t.name || '未命名歌曲';
      $('playerArtist').textContent = `${t.artist || '未知歌手'} · 待补充音源（点 ＋ 添加）`;
      setProgress(0);
      $('playerTime').textContent = '00:00 / 00:00';
      setPlaying(false);
      renderList();
      return;
    }
    audio.src = t.url;
    $('playerTitle').textContent = t.name || '未命名歌曲';
    $('playerArtist').textContent = t.artist ? `${t.artist}${t.local ? ' · 本地文件' : ''}` : (t.local ? '本地文件 · 仅本次有效' : '点击球心播放');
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
      setMsg('《特别的人》还没有音源。请选本地音频文件或粘贴合法音频直链 ✦');
      $('musicName').value = t.name;
      $('musicArtist').value = t.artist;
      openModal();
      return;
    }
    if (audio.src !== t.url) loadCurrent(false);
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
  // 中心按钮不参与拖拽，也不触发双击归位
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
    if (dragging) return; // 拖动中以预览为准，避免回跳
    if (isFinite(audio.duration) && audio.duration > 0) setProgress(audio.currentTime / audio.duration);
    $('playerTime').textContent = `${fmt(audio.currentTime)} / ${fmt(audio.duration || 0)}`;
  });
  audio.addEventListener('loadedmetadata', () => {
    if (current >= 0 && tracks[current]) tracks[current].duration = audio.duration;
    $('playerTime').textContent = `${fmt(audio.currentTime)} / ${fmt(audio.duration || 0)}`;
  });
  audio.addEventListener('ended', () => { next(); });
  audio.addEventListener('error', () => setMsg('这首歌曲加载失败，换一个直链试试 ✦'));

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
    $('musicList').innerHTML = tracks.map((t, i) => `
      <div class="music-item${i === current ? ' current' : ''}">
        <div class="music-item-main">
          <strong>${escapeHtml(t.name || '未命名歌曲')}${t.local ? ' · 本地' : ''}</strong>
          <small>${escapeHtml(t.artist || '未知歌手')}${!t.url ? ' · 待补充音源' : ''}</small>
        </div>
        <button type="button" data-act="play" data-i="${i}">${i === current && playing ? '暂停' : '播放'}</button>
        <button type="button" data-act="remove" data-i="${i}">删除</button>
      </div>`).join('');
    $('musicList').querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.i);
        if (btn.dataset.act === 'play') {
          if (current === i) toggle();
          else { current = i; loadCurrent(true); }
        } else {
          const wasPlaying = playing && current === i;
          tracks.splice(i, 1);
          if (current >= tracks.length) current = tracks.length - 1;
          persist();
          if (wasPlaying) pause();
          loadCurrent(false);
          renderList();
        }
      });
    });
  }

  function addTrack() {
    const file = $('musicFile').files && $('musicFile').files[0];
    const url = $('musicUrl').value.trim();
    const name = $('musicName').value.trim();
    const artist = $('musicArtist').value.trim();
    let source = null;
    let isLocal = false;
    if (file) {
      source = URL.createObjectURL(file);
      isLocal = true;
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

    // 若选中曲目是待补充音源的预置曲目，直接为其绑定音源
    const active = tracks[current];
    if (active && !active.url) {
      active.url = source;
      delete active.preset;
      if (isLocal) active.local = true;
      if (name) active.name = name;
      if (artist) active.artist = artist;
      setMsg(isLocal ? '已为《特别的人》绑定本地音源，刷新后需重新选择 ✦' : '已为《特别的人》绑定音源，直链已保存在本机 ✦');
    } else {
      const t = {
        name: name || (file ? file.name.replace(/\.[^.]+$/, '') : '未命名歌曲'),
        artist: artist || (isLocal ? '本地文件' : '未知歌手'),
        url: source
      };
      if (isLocal) t.local = true;
      tracks.push(t);
      current = tracks.length - 1;
      setMsg(isLocal ? '已加入本地歌曲，刷新页面后需要重新选择 ✦' : '已加入播放列表，直链已保存在本机 ✦');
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

  loadCurrent(false);
  renderList();
  console.log('Hero 音乐播放器模板已加载 ✦');
})();
