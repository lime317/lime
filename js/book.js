/* ============ 自定义鼠标跟随光标（独立于 main.js，避免空元素报错） ============ */
(function () {
  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  if (!dot || !ring) return;
  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;
  document.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
  });
  function loop() {
    rx += (mx - rx) * 0.15;
    ry += (my - ry) * 0.15;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  }
  loop();
  document.querySelectorAll('a, button, .book-page, .flipper-face').forEach((el) => {
    el.addEventListener('mouseenter', () => ring.classList.add('hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
  });
})();

/* ============ 书籍内容：7 张纸 ============
   每张纸含 front（右页正面）与 back（左页背面） */
const SHEETS = [
  {
    front: {
      type: 'cover',
      title: '澜语手记',
      sub: 'A Collection of Gentle Days',
      quote: '把日子过成诗，<br>把心事写成书。',
      image: 'assets/images/hero-cloud.webp',
      bottom: '2026 · 冬　|　写给温柔的你'
    },
    back: {
      type: 'page', chapter: '序 · PROLOGUE', title: '写在前面',
      paragraphs: [
        '这本小书，收集了我近年来写下的一些碎片。它们不是什么宏大的故事，只是清晨的一杯茶、窗边的一束花、海边的一阵风。',
        '之所以把它们装订成册，是因为我慢慢发现：治愈我的从来不是某个惊天动地的瞬间，而是这些细碎、温柔、几乎会被遗忘的日常。',
        '如果你也偶尔觉得疲惫，请翻开任意一页。愿这一寸淡蓝，能让你稍稍慢下来。'
      ]
    }
  },
  {
    front: {
      type: 'page', chapter: 'CHAPTER 01', title: '晨光与书',
      image: 'assets/images/card-reading.webp', caption: '晨光落在书页上',
      paragraphs: [
        '清晨的光总是来得很轻。它先落在窗台，再慢慢爬过书页，像一只温柔的手，把沉睡的文字一个个唤醒。',
        '我喜欢在这样的时刻翻开一本书。不必读得多快，只是让目光跟着字句走，让心跟着故事走。',
        '那些安静的早晨教会我一件事：幸福从来不是轰轰烈烈，而是有人陪你把平凡的日子读成诗。'
      ]
    },
    back: {
      type: 'page', chapter: 'CHAPTER 01 · 续', title: '给自己留一段慢时光',
      paragraphs: [
        '我们总在赶时间，赶着长大，赶着抵达，赶着成为别人期待的样子。可日子不是用来赶的，是用来过的。',
        '试着在清晨留十分钟给自己。泡一杯茶，看一会儿云，或者什么都不做，只是安静地坐着。',
        '慢下来以后你会发现，那些被忽略的风景，其实一直都在。'
      ]
    }
  },
  {
    front: {
      type: 'page', chapter: 'CHAPTER 02', title: '花事安然',
      image: 'assets/images/card-flowers.webp', caption: '窗边的小白花',
      paragraphs: [
        '窗边的玻璃瓶里，插着几枝刚买回来的小白花。它们并不名贵，却把整个屋子都点亮了。',
        '养护一束花，其实是在养护一种心情。换水、修剪、晒太阳，每一步都急不得。',
        '原来所谓生活的质感，不过是愿意为一件小事，付出一点耐心。'
      ]
    },
    back: {
      type: 'page', chapter: 'CHAPTER 02 · 续', title: '花开有时，你不必急',
      paragraphs: [
        '每一朵花都有自己的时辰。有的在清晨开放，有的等到夜深才肯舒展。',
        '人也一样。不必羡慕别人开得早，你的季节，自有你的风。',
        '把该做的做好，把该等的等完，属于你的那朵花，一定会开。'
      ]
    }
  },
  {
    front: {
      type: 'page', chapter: 'CHAPTER 03', title: '海的方向',
      image: 'assets/images/card-sea.webp', caption: '去有海的地方',
      paragraphs: [
        '第一次看海是在傍晚。夕阳把海面铺成一条金色的路，一直延伸到看不见的远方。',
        '我脱了鞋踩在沙滩上，浪花一遍遍漫过脚背，凉凉的，带着海风特有的味道。',
        '所有的烦躁，好像都被海浪一点点带走了。原来治愈，有时只需要一片海。'
      ]
    },
    back: {
      type: 'page', chapter: 'CHAPTER 03 · 续', title: '去看海吧，趁风刚好',
      paragraphs: [
        '海浪日复一日地涨落，从不急躁，也从不停歇。温柔，却有力量。',
        '站在海边，你会觉得自己特别渺小，却又特别自由。',
        '去看海吧。趁风刚好，趁我们还愿意出发。'
      ]
    }
  },
  {
    front: {
      type: 'page', chapter: 'CHAPTER 04', title: '云端的梦',
      image: 'assets/images/hero-cloud.webp', caption: '雨后的云',
      paragraphs: [
        '小时候总想抓住云。长大后才明白，云是抓不住的，就像有些美好，只适合远远地看。',
        '雨后的天空最干净，云被洗得发白，边缘镶着一圈金光，像谁把棉花糖挂在了天上。',
        '我常在忙碌的间隙抬头看云，看它们慢慢变形、飘走，心也跟着松了下来。'
      ]
    },
    back: {
      type: 'page', chapter: 'CHAPTER 04 · 续', title: '云也会累吗',
      paragraphs: [
        '云大概也会累吧。它飘了那么远，装了那么多雨，最后把自己散成一片霞。',
        '偶尔停下来，不是偷懒，是为了把心事晒一晒，重新变得轻盈。',
        '愿你在忙碌的日子里，也能拥有属于自己的一朵云。'
      ]
    }
  },
  {
    front: {
      type: 'page', chapter: 'CHAPTER 05', title: '泡泡与星',
      image: 'assets/images/banner-bubbles.webp', caption: '光里的泡泡',
      paragraphs: [
        '泡泡是很轻的东西，轻轻一碰就破。可它飘在光里的那一秒，真的映出了整个天空。',
        '我喜欢看孩子追泡泡的样子。他们跑得那么认真，好像那不是肥皂水，而是一整个宇宙。',
        '长大以后，我们很少再追泡泡了。但心里的那点光，其实一直在。'
      ]
    },
    back: {
      type: 'page', chapter: 'CHAPTER 05 · 续', title: '做一颗温柔的星',
      paragraphs: [
        '不是所有光都要耀眼。有些光，只是安静地亮着，就足够照亮一个人的夜。',
        '你不必成为太阳。做一颗温柔的星，在自己的位置上，好好发光。',
        '总有人，正因为你，觉得这个夜晚没那么黑。'
      ]
    }
  },
  {
    front: {
      type: 'page', chapter: '尾声 · EPILOGUE', title: '把日子过成喜欢的样子',
      paragraphs: [
        '这本书写到这里，其实还没有结束。因为你的故事，每天都在继续。',
        '愿你在寻常的日子里，找到属于自己的温柔。愿你在匆忙的人群中，仍能听见花开的声音。',
        '愿你被这世界温柔以待，也愿你温柔地对待这个世界。'
      ]
    },
    back: {
      type: 'backCover',
      title: '谢谢你读到这里',
      lines: ['愿这一页页淡蓝，曾让你片刻心安。', '生活很慢，我们慢慢来。'],
      sign: '澜语 · 2026 冬'
    }
  }
];

/* ============ 页面渲染 ============ */
function pageHTML(p, side) {
  const cls = side === 'left' ? 'left-side' : 'right-side';
  if (!p || p.type === 'blank') {
    return `<div class="sheet blank-sheet ${cls}"><div class="blank-mark">澜</div></div>`;
  }
  if (p.type === 'cover') {
    return `<div class="sheet cover-sheet ${cls}">
      <div class="cover-frame">
        <div class="cover-top">LANYU · JOURNAL</div>
        <div class="cover-ornament">✦</div>
        <h1 class="cover-title">${p.title}</h1>
        <div class="cover-sub">${p.sub}</div>
        <div class="cover-line"></div>
        <p class="cover-quote">${p.quote}</p>
        <div class="cover-image"><img src="${p.image}" alt="淡蓝水彩插画"></div>
        <div class="cover-bottom">${p.bottom}</div>
      </div>
    </div>`;
  }
  if (p.type === 'backCover') {
    return `<div class="sheet backcover-sheet ${cls}">
      <div class="backcover-frame">
        <div class="backcover-mark">✦</div>
        <h2 class="backcover-title">${p.title}</h2>
        <div class="backcover-line"></div>
        ${p.lines.map(l => `<p>${l}</p>`).join('')}
        <div class="backcover-sign">${p.sign}</div>
      </div>
    </div>`;
  }
  const fig = p.image
    ? `<figure class="sheet-fig"><img src="${p.image}" alt="${p.caption || '插画'}"><figcaption>${p.caption || ''}</figcaption></figure>`
    : '';
  return `<div class="sheet text-sheet ${cls}">
    <div class="sheet-head"><span class="sheet-chapter">${p.chapter}</span><span class="sheet-flourish">✦ ❀ ✦</span></div>
    <h2 class="sheet-title">${p.title}</h2>
    <div class="sheet-rule"></div>
    <div class="sheet-content">${fig}${p.paragraphs.map(t => `<p>${t}</p>`).join('')}</div>
    <div class="sheet-foot"><span>澜语手记</span><span class="sheet-folio">${p.chapter.split(' ')[0]}</span></div>
  </div>`;
}

/* ============ 翻页控制 ============ */
const pageLeft = document.getElementById('pageLeft');
const pageRight = document.getElementById('pageRight');
const flipper = document.getElementById('flipper');
const flipFront = document.getElementById('flipFront');
const flipBack = document.getElementById('flipBack');
const btnPrev = document.getElementById('turnPrev');
const btnNext = document.getElementById('turnNext');
const progressFill = document.getElementById('progressFill');
const pageCounter = document.getElementById('pageCounter');
const autoBtn = document.getElementById('autoTurn');

const DURATION = 900; // 拟真翻页：略慢于硬切，留出纸张抬升与落下的过程
const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let current = 0;
let animating = false;
let queued = null; // 动画期间的用户意图排队，避免点击被吞掉
let rafId = null;
let bookOpened = false; // 开场：封面是否已翻开（未翻开时屏蔽翻页输入）

function updateStatic() {
  pageLeft.innerHTML = current > 0 ? pageHTML(SHEETS[current - 1].back, 'left') : pageHTML(null, 'left');
  pageRight.innerHTML = current < SHEETS.length ? pageHTML(SHEETS[current].front, 'right') : pageHTML(null, 'right');
  pageCounter.textContent = `第 ${current + 1} / ${SHEETS.length + 1} 页`;
  progressFill.style.width = (current / SHEETS.length * 100) + '%';
  btnPrev.disabled = current === 0;
  btnNext.disabled = current === SHEETS.length;
}

// 把翻页进度 p(0→1) 映射为真实纸张的运动：
// - rotateY 绕书脊旋转
// - 翻起瞬间略微抬升(translateZ)并轻微倾斜(rotateX)，像被手指拎起
// - 自阴影与卷曲高光随角度增强，过中线后减弱
function applyFlip(p) {
  const angle = -180 * p;
  // 抬升在中段(p≈0.5)最明显，起落两端归零
  const lift = Math.sin(p * Math.PI) * 26;
  const tilt = Math.sin(p * Math.PI) * 3.2;
  flipper.style.transform =
    `translateZ(${lift.toFixed(2)}px) rotateX(${tilt.toFixed(2)}deg) rotateY(${angle.toFixed(2)}deg)`;
  // 阴影：翻起时增强，接近背面时略回落
  const shade = Math.sin(p * Math.PI) * 0.9 + 0.08;
  flipper.style.setProperty('--shade', shade.toFixed(3));
  flipper.style.setProperty('--fold', Math.sin(p * Math.PI).toFixed(3));
}

// easeInOutCubic：起手慢 → 中段快 → 落页缓，模拟纸张被翻起再轻放
function easeFlip(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function finishTurn(target) {
  current = target;
  updateStatic();
  flipper.classList.remove('active', 'turning');
  flipper.style.transform = '';
  flipper.style.setProperty('--shade', '0');
  flipper.style.setProperty('--fold', '0');
  animating = false;
  // 执行排队的意图
  if (queued === 'next' && current < SHEETS.length) {
    queued = null;
    setTimeout(turnNextDamped, 40);
  } else if (queued === 'prev' && current > 0) {
    queued = null;
    setTimeout(turnPrevDamped, 40);
  } else {
    queued = null;
  }
}

// 逐帧执行翻页：from→to 为归一化进度(0→1)
function runFlip(from, to, onDone) {
  if (reducedMotion) {
    applyFlip(to);
    onDone();
    return;
  }
  const t0 = performance.now();
  function frame(now) {
    const raw = Math.min(1, (now - t0) / DURATION);
    const p = from + (to - from) * easeFlip(raw);
    applyFlip(p);
    if (raw < 1) {
      rafId = requestAnimationFrame(frame);
    } else {
      rafId = null;
      onDone();
    }
  }
  rafId = requestAnimationFrame(frame);
}

function turnNextDamped() {
  if (animating || current >= SHEETS.length) { if (animating) queued = 'next'; return; }
  animating = true;
  flipFront.innerHTML = pageHTML(SHEETS[current].front, 'right');
  flipBack.innerHTML = pageHTML(SHEETS[current].back, 'left');
  flipper.classList.add('active', 'turning');
  applyFlip(0);
  // 下一页的正面内容，在翻过中线后显现于右侧静态页
  runFlip(0, 1, () => finishTurn(current + 1));
}

function turnPrevDamped() {
  if (animating || current <= 0) { if (animating) queued = 'prev'; return; }
  animating = true;
  const i = current - 1;
  flipFront.innerHTML = pageHTML(SHEETS[i].front, 'right');
  flipBack.innerHTML = pageHTML(SHEETS[i].back, 'left');
  flipper.classList.add('active', 'turning');
  // 上一页：从已翻过去的状态(1)反向翻回(0)
  applyFlip(1);
  runFlip(1, 0, () => finishTurn(i));
}

// 对外统一入口：动画中被点击时记录意图而不是丢弃
function turnNext() {
  if (!bookOpened) return;
  if (animating) { queued = 'next'; return; }
  turnNextDamped();
}
function turnPrev() {
  if (!bookOpened) return;
  if (animating) { queued = 'prev'; return; }
  turnPrevDamped();
}

let suppressClick = false;
btnNext.addEventListener('click', () => { if (suppressClick) { suppressClick = false; return; } turnNext(); });
btnPrev.addEventListener('click', () => { if (suppressClick) { suppressClick = false; return; } turnPrev(); });
pageRight.addEventListener('click', () => { if (suppressClick) { suppressClick = false; return; } turnNext(); });
pageLeft.addEventListener('click', () => { if (suppressClick) { suppressClick = false; return; } turnPrev(); });

document.addEventListener('keydown', (e) => {
  if (!bookOpened) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); turnNext(); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); turnPrev(); }
});

/* ============ 拖拽翻页：像真书一样拖动书页 ============ */
(function enableDragTurn() {
  const book = document.getElementById('book');
  let dragging = false, startX = 0, startY = 0, moved = false;

  book.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.turn-btn')) return; // 让按钮自己处理
    dragging = true;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
  });

  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) moved = true;
    // 拖动时给书轻微倾斜反馈（保留打开后的俯视角，避免书瞬变成平面）
    if (moved) {
      const tilt = Math.max(-8, Math.min(8, dx / 30));
      book.style.transform = `rotateX(9deg) rotateY(${tilt}deg)`;
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    book.style.transform = '';
    if (!moved) return; // 纯点击交给 click 事件处理
    const dx = e.clientX - startX;
    if (Math.abs(dx) < 45) return; // 拖动距离太小不翻页
    suppressClick = true; // 抑制紧随其后的 click，避免翻两页
    if (dx < 0) turnNext(); else turnPrev();
  });
})();

/* 自动翻阅 */
let autoTimer = null;
autoBtn.addEventListener('click', () => {
  if (!bookOpened) return;
  if (autoTimer) {
    clearInterval(autoTimer); autoTimer = null;
    autoBtn.textContent = '自动翻阅';
    return;
  }
  autoBtn.textContent = '停止翻阅';
  autoTimer = setInterval(() => {
    if (current >= SHEETS.length) {
      clearInterval(autoTimer); autoTimer = null;
      autoBtn.textContent = '自动翻阅';
      return;
    }
    turnNext();
  }, DURATION + 650);
});

/* ============ 开场：合拢书 → 点击翻开 → 露出可翻页的书 ============ */
(function enableIntroBook() {
  const introStage = document.getElementById('introStage');
  const introBook = document.getElementById('introBook');
  const closeBtns = document.querySelectorAll('.js-close-trigger');
  const body = document.body;
  if (!introStage || !introBook) return;

  // 初始进入：展示合拢书（静态渲染完成后再切换，避免首屏闪烁摊开的书）
  body.classList.add('book-intro');

  let opening = false;
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function openBook() {
    if (bookOpened || opening) return;
    opening = true;
    body.classList.add('book-opening');
    // 书身转正(0.9s) → 封面翻开(0.5s 延迟 + 1.05s) → 淡出 intro、显示翻页书
    if (reducedMotion) {
      finishOpen();
      return;
    }
    later(() => finishOpen(), 1750);
  }

  function finishOpen() {
    body.classList.remove('book-intro', 'book-opening');
    body.classList.add('book-open');
    bookOpened = true;
    opening = false;
    timers.forEach(clearTimeout);
    timers.length = 0;
  }

  function closeBook() {
    if (!bookOpened || opening) return;
    timers.forEach(clearTimeout);
    timers.length = 0;
    // 停止自动翻阅
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; autoBtn.textContent = '自动翻阅'; }
    // 先让 intro 层淡入并合拢封面，再恢复悬浮态
    body.classList.remove('book-open', 'book-opening');
    body.classList.add('book-intro');
    bookOpened = false;
    opening = false;
    // 回到第一页
    current = 0;
    updateStatic();
  }

  introBook.addEventListener('click', openBook);
  introBook.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBook(); }
  });
  closeBtns.forEach(btn => btn.addEventListener('click', closeBook));
})();

updateStatic();
