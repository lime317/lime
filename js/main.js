// ============ 自定义鼠标跟随光标 ============
const dot = document.getElementById('cursor-dot');
const ring = document.getElementById('cursor-ring');

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let ringX = mouseX;
let ringY = mouseY;

/* ---------- 光标拖尾：蓝色小星尘粒子 ---------- */
const trailLayer = document.createElement('div');
trailLayer.className = 'cursor-trail-layer';
trailLayer.setAttribute('aria-hidden', 'true');
document.body.appendChild(trailLayer);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
const trailEnabled = !reducedMotion && !coarsePointer;

let prevX = mouseX;
let prevY = mouseY;
let lastSpawn = 0;

function spawnSpark(px, py, dirX, dirY, speed) {
  const spark = document.createElement('span');
  const isStar = Math.random() < 0.32;
  const size = isStar ? 9 + Math.random() * 5 : 5 + Math.random() * 5;
  spark.className = 'cursor-trail-spark';
  if (isStar) spark.classList.add('star');
  else if (Math.random() < 0.4) spark.classList.add('deep');

  const len = Math.hypot(dirX, dirY) || 1;
  // 沿运动反方向飘散，速度越快拖得越远，再带一点随机散射与上浮
  const back = 12 + Math.random() * 22 + Math.min(speed, 70) * 0.42;
  const tx = (-dirX / len) * back + (Math.random() - 0.5) * 24;
  const ty = (-dirY / len) * back - 5 - Math.random() * 16;
  const dur = 520 + Math.random() * 340;

  spark.style.left = `${px + (Math.random() - 0.5) * 10}px`;
  spark.style.top = `${py + (Math.random() - 0.5) * 10}px`;
  spark.style.width = `${size}px`;
  spark.style.height = `${size}px`;
  spark.style.setProperty('--tx', `${tx.toFixed(1)}px`);
  spark.style.setProperty('--ty', `${ty.toFixed(1)}px`);
  spark.style.setProperty('--dur', `${Math.round(dur)}ms`);

  trailLayer.appendChild(spark);
  spark.addEventListener('animationend', () => spark.remove(), { once: true });
}

function emitSparks(x, y) {
  if (!trailEnabled) return;
  const dx = x - prevX;
  const dy = y - prevY;
  prevX = x;
  prevY = y;

  const speed = Math.hypot(dx, dy);
  if (speed < 3) return;

  const now = performance.now();
  if (now - lastSpawn < 30) return;
  lastSpawn = now;

  // 从光圈当前位置散出（光圈比指针略有滞后，粒子自然落在后面）
  const count = speed > 34 ? 3 : speed > 16 ? 2 : 1;
  for (let i = 0; i < count; i++) {
    spawnSpark(ringX, ringY, dx, dy, speed);
  }
}

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
  emitSparks(mouseX, mouseY);
});

// 光标环用 requestAnimationFrame 平滑跟随，产生拖尾效果
function animateRing() {
  ringX += (mouseX - ringX) * 0.15;
  ringY += (mouseY - ringY) * 0.15;
  ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
  requestAnimationFrame(animateRing);
}
animateRing();

// 鼠标悬停在可交互元素上时，光标环放大
document.querySelectorAll('a, button, .card, .note-item, .skill-tag, .gallery-item').forEach(el => {
  el.addEventListener('mouseenter', () => ring.classList.add('hover'));
  el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
});

// ============ 导航栏滚动效果 ============
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ============ 移动端菜单 ============
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
menuToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// ============ 滚动入场动画 ============
const revealElements = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.classList.add('active');
      }, (index % 3) * 100);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
revealElements.forEach(el => revealObserver.observe(el));

// ============ 平滑滚动（兼容锚点）============
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ============ Hero 视差微动效 ============
const heroVisual = document.querySelector('.hero-visual');
window.addEventListener('mousemove', (e) => {
  if (!heroVisual) return;
  const x = (e.clientX / window.innerWidth - 0.5) * 12;
  const y = (e.clientY / window.innerHeight - 0.5) * 12;
  heroVisual.style.transform = `translate(${x}px, ${y}px)`;
});

// ============ 记忆档案：文件夹点击展开 ============
const folders = document.querySelectorAll('.folder');
const folderHint = document.getElementById('folderHint');
const folderNames = {
  photo: '照片簿', notes: '文字录', project: '项目册', love: '热爱集'
};

folders.forEach(folder => {
  folder.addEventListener('click', () => {
    const isOpen = folder.classList.contains('open');
    // 先收起所有文件夹
    folders.forEach(f => f.classList.remove('open'));
    if (!isOpen) {
      folder.classList.add('open');
      if (folderHint) folderHint.textContent = `✦ 已打开「${folderNames[folder.dataset.folder]}」· 再次点击收起`;
    } else {
      if (folderHint) folderHint.textContent = '↑ 点击任意文件夹，展开回忆';
    }
  });
});

console.log('澜语 · 个人网站已加载 ✦');
