// ============ 标签分类内容：治愈系假数据 ============
// 六个兴趣标签，点击后弹出该分类的小世界，文章可展开全文

const IMG = 'assets/images/';

// 转义，避免内容破坏 DOM
function tEsc(str) {
  return String(str == null ? '' : str).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

// 正文纯文本转段落
function tContent(text) {
  return String(text || '')
    .split(/\n+/)
    .map(line => line.trim() ? `<p>${tEsc(line)}</p>` : '')
    .join('');
}

// ============ 数据 ============
const TAG_DATA = {
  writing: {
    icon: '✍️',
    name: '写作',
    en: 'On Writing',
    desc: '把流动的情绪，轻轻落在纸页上。',
    color: '#6cb4ee',
    articles: [
      {
        title: '我为什么坚持写日记',
        date: '2026-12-16',
        cover: IMG + 'card-reading.webp',
        summary: '写作不是为了被看见，而是为了不遗忘那些细微的感动。',
        content: `很久以前，我以为写日记是一件需要坚持的事。后来才明白，它更像是一种告白——对自己说的、温柔的告白。

每天睡前，我会花十分钟，把当天最柔软的一刻写下来。可能是一杯刚好温度的花茶，可能是陌生人一个善意的微笑，也可能是窗外一场不期而遇的雨。

文字像一个安静的容器，装得下那些说不出口的情绪。写下来之后，它们不再沉甸甸地压在心里，而是变得轻盈、清晰，像被清晨的阳光晒过的被褥。

我从不强求每天都要写满一页。哪怕只有一句话，也算认真对待了这一天。

如果你也觉得生活太快，试着写下来吧。让那些转瞬即逝的美好，在字里行间多停留一会儿。`
      },
      {
        title: '给三年后的自己写一封信',
        date: '2026-12-09',
        cover: IMG + 'hero-cloud.webp',
        summary: '时间是一条温柔的河，愿你仍保有此刻的清澈与勇敢。',
        content: `亲爱的未来的我：

你好呀。写这封信的时候，窗外有很轻的风，桌上放着一杯还冒着热气的茶。我不知道三年后的你，会是什么样子。

我只希望，你依然会为一片好看的云驻足，依然会在读到一句好诗时心里一动，依然相信这个世界上有很多温柔值得去发现。

如果这三年里，你经历了一些难过的事，请记得：那些让你流泪的时刻，也让你变得更辽阔。不要害怕慢一点，慢一点也能到达想去的地方。

愿你眼里有光，心中有海，脚下有路。愿你仍是那个，会为小事情感到幸福的人。

此致，永远祝福你的我。`
      },
      {
        title: '文字是治愈孤独的良药',
        date: '2026-11-28',
        cover: IMG + 'card-flowers.webp',
        summary: '当世界安静下来，文字是陪伴我对抗孤独最温柔的方式。',
        content: `有些夜晚，城市格外安静，孤独感会像潮水一样漫上来。

我试过很多方法驱散它，最后发现最有效的，是打开文档，写下此刻的心情。奇怪的是，当情绪变成文字，它就不再是一团模糊的阴霾，而变得具体、可触碰，甚至有些可爱。

写作让我明白，孤独并不可怕。可怕的是不敢面对它。当你愿意静下心来，和自己的情绪待在一起，你会发现，孤独的另一面，其实是与自己深度相处的能力。

那些独处的时光，若是用来阅读、书写、思考，便会沉淀成生命里最扎实的底气。

愿我们都能在孤独里，写出属于自己的温柔篇章。`
      }
    ]
  },

  photo: {
    icon: '📷',
    name: '摄影',
    en: 'Through the Lens',
    desc: '用光影收藏那些不愿遗忘的瞬间。',
    color: '#4a9fd4',
    articles: [
      {
        title: '海边的傍晚，光会说话',
        date: '2026-12-12',
        cover: IMG + 'card-sea.webp',
        summary: '带着相机去海边，只为捕捉夕阳沉入海平面的那一刻。',
        content: `我一直觉得，海边傍晚的光是有温度的。

那天我提前一个小时到达，选好角度，然后就静静等待。太阳一点点往下沉，海面从金色变成橘色，再变成温柔的粉紫。云被染成棉花糖的颜色，连风都变得柔软。

按快门的那一刻，我屏住了呼吸。不是在追求完美的构图，而是想把那一刻的感动完整地保存下来。

摄影教会我最重要的一件事，是"看见"。当你举起相机，你会开始留意光线的方向、影子的长度、别人忽略的细节。世界因此变得丰富而立体。

每一张照片，都是一封写给时间的情书。`
      },
      {
        title: '那些藏在花叶间的小欢喜',
        date: '2026-12-03',
        cover: IMG + 'card-flowers.webp',
        summary: '微距镜头下，一个平凡的花瓶也能藏着一整个春天。',
        content: `我有一支很普通的微距镜头，却用它拍到了无数惊喜。

清晨的露珠挂在花瓣边缘，阳光穿过时像一颗小小的钻石；一只蜜蜂停在花蕊上，绒毛都清晰可见；叶子上的纹路，像大自然亲手绘制的地图。

这些微小的美好，平时几乎不会被注意。可当你把镜头凑近，会发现它们精致得令人惊叹。

摄影让我养成了弯腰观察的习惯。原来生活里从不缺少美，缺少的只是愿意停下脚步、认真看一眼的心。

愿你也能在平凡的日子里，找到属于你的那些小欢喜。`
      },
      {
        title: '云朵收集者的一天',
        date: '2026-11-20',
        cover: IMG + 'hero-cloud.webp',
        summary: '我想做一个云朵收集者，把天空的温柔一张张存起来。',
        content: `我有一个小小的执念：收集各种形状的云。

雨后的云是通透的，像被洗过一样干净；傍晚的云是浓烈的，像打翻了调色盘；晴天的云是慵懒的，慢慢悠悠地飘着，一点也不着急。

我会为它们拍下照片，配上当时的心情。日积月累，竟然也有了几百张。

翻看这些照片的时候，我总能想起那天的天气、那天的风、那天的心情。云朵成了我记忆的锚点，把流逝的日子一点点固定下来。

如果你也想记录生活，不妨从抬头看云开始。天空每天都不一样，它从不重复自己。`
      }
    ]
  },

  design: {
    icon: '🎨',
    name: '设计',
    en: 'Design & Beauty',
    desc: '在留白与色彩之间，寻找恰到好处的平衡。',
    color: '#7c6ce8',
    articles: [
      {
        title: '留白，是一种高级的温柔',
        date: '2026-12-14',
        cover: IMG + 'banner-bubbles.webp',
        summary: '设计里最难的不是添加，而是克制地留白。',
        content: `刚开始学设计的时候，我总想把画面填满——更多的元素、更丰富的色彩、更抢眼的特效。

后来慢慢懂得，留白才是最难掌握的技巧。它不是空，而是呼吸；不是偷懒，而是克制。适当的空白，能让主体更突出，也让观看者的眼睛和心灵都有休息的地方。

生活中也是这样。我们把日程排得太满，把 space 塞得太拥挤，反而失去了感受美好的余裕。

给自己留一点空白吧。留白不是浪费，是给美好留出生长的空间。

无论是设计一张海报，还是安排自己的人生，这个道理都同样适用。`
      },
      {
        title: '淡蓝色，治愈我的颜色',
        date: '2026-12-05',
        cover: IMG + 'hero-cloud.webp',
        summary: '为什么我对淡蓝色情有独钟？因为它像天空，像海洋，像自由。',
        content: `如果要用一种颜色形容治愈，那一定是淡蓝色。

它不像红色那么热烈，也不像黑色那么沉重。它安静、通透、温柔，像清晨的天空，像雨后的海面，像夏日里一阵凉爽的风。

我把它用在网站的每一个角落——背景、按钮、卡片、光影。看着这些柔和的蓝，心会不自觉地慢下来，静下来。

色彩是有情绪的。淡蓝给我的是平静与希望，是"一切都会好起来"的暗示。

愿你也能找到属于你的那种颜色，在疲惫的时候，看一眼，就被治愈。`
      },
      {
        title: '好设计，应该让人感到被善待',
        date: '2026-11-22',
        cover: IMG + 'card-flowers.webp',
        summary: '设计的本质不是炫技，而是对使用者的一份体贴。',
        content: `我心中好的设计，从来不是第一眼多么惊艳，而是用起来多么舒服。

按钮的大小是否刚好？文字的行距是否便于阅读？交互的反馈是否及时而温和？这些细节，用户可能说不出来，但一定能感受到。

设计其实是一种善意。它体现在你愿意为陌生人多想一步，愿意把复杂留给自己、把简单交给别人。

这个网站也是这样诞生的。我希望每一个来到这里的人，都能感受到一点点被善待的温柔——从一个恰到好处的动画，到一段读起来不费力的文字。

愿我们做的每一件作品，都带着这样的温度。`
      }
    ]
  },

  life: {
    icon: '🌿',
    name: '生活美学',
    en: 'Art of Living',
    desc: '把平凡的日子，过成一首温柔的小诗。',
    color: '#5fb89b',
    articles: [
      {
        title: '把日子过成自己喜欢的样子',
        date: '2026-12-21',
        cover: IMG + 'hero-cloud.webp',
        summary: '关于慢下来、关于治愈、关于重新爱上日常的一些碎片想法。',
        content: `把生活过成自己喜欢的样子，是一件需要慢慢练习的事。

我们总在追赶——赶早高峰的地铁，赶 deadline，赶别人眼中的成功。可日子不是用来赶的，是用来过的。

清晨为自己煮一杯咖啡，看阳光慢慢爬过窗台；午后翻开一本搁置很久的书，让文字带着心去旅行；傍晚沿着河岸散步，看云被夕阳染成温柔的橘色。这些看似微不足道的小事，恰恰是生活最本真的模样。

治愈我的，从来不是什么宏大的意义，而是这些细碎的日常。当你开始认真对待每一个当下，生活自然就变成了你喜欢的样子。

不必羡慕别人的生活。你把自己的日子过好，本身就是一件很了不起的事。`
      },
      {
        title: '一束花，治愈一整个星期',
        date: '2026-12-08',
        cover: IMG + 'card-flowers.webp',
        summary: '给自己买花，是成年人最简单的浪漫。',
        content: `我开始养成一个习惯：每周给自己买一束花。

不需要很贵，也不需要名贵的品种。路边花店的洋甘菊、满天星，或者几枝简单的小雏菊，就足够让房间亮起来。

把它们插进玻璃瓶，放在窗台或书桌旁。阳光照过来的时候，整个房间都有了生机。

花是会凋谢的，但那份心情会留下来。它提醒我：生活里值得为自己做点美好的小事，哪怕只是十几块钱的一束花。

照顾一束花，其实也是在照顾自己的心。看着它们从含苞到盛开，你会觉得，万物都在努力生长，自己也不例外。`
      },
      {
        title: '慢下来的周末，才是真正的休息',
        date: '2026-11-25',
        cover: IMG + 'card-reading.webp',
        summary: '不安排任何计划的周末，反而收获了最丰盛的自己。',
        content: `曾经我总把周末排得满满当当：逛街、聚餐、看展、打卡……结果周一上班时，比周五还累。

后来我试着给周末"留白"——不设闹钟，睡到自然醒；慢慢煮一顿早午餐；读一本闲书；或者什么都不做，只是坐在窗边发呆。

奇妙的是，这样"浪费"掉的周末，反而让我恢复了能量。原来真正的休息，不是做更多的事，而是允许自己什么都不做。

慢下来，才能听见内心的声音；静下来，才能感受到生活本来的味道。

这个周末，不妨也给自己一个"无计划"的礼物吧。`
      }
    ]
  },

  coffee: {
    icon: '☕',
    name: '咖啡',
    en: 'Coffee Moments',
    desc: '一杯咖啡的时间，刚好够温柔地对待自己。',
    color: '#b08a6e',
    articles: [
      {
        title: '清晨的第一杯咖啡，是我的仪式感',
        date: '2026-12-19',
        cover: IMG + 'card-reading.webp',
        summary: '一天的开始，从认真对待一杯咖啡开始。',
        content: `我的早晨，是从一杯咖啡开始的。

磨豆、称粉、注水、等待。这套动作我重复了无数次，却从来不觉得无聊。因为这是属于我一个人的、安静的仪式。

看咖啡液慢慢滴落，闻着空气中弥漫的香气，感觉新的一天正在被温柔地开启。这一刻，不急着看消息，不急着想工作，只是专心地做一杯咖啡。

手冲教会我的，是耐心和专注。水温、粉量、时间，差一点，味道就不一样。生活也是如此，认真对待的每一件小事，都会回馈你意想不到的滋味。

愿你也能找到属于自己的那个清晨仪式，让每天都有一个温柔的开始。`
      },
      {
        title: '雨天，和一杯热可可的约定',
        date: '2026-12-10',
        cover: IMG + 'card-flowers.webp',
        summary: '外面下雨的时候，最幸福的事是窝在家里喝一杯热可可。',
        content: `下雨天总有一种特别的魔力，让整个世界都慢了下来。

这样的天气里，我最喜欢做的事情，是窝在沙发上，捧一杯热可可。浓郁的巧克力在舌尖化开，暖意从手心一直蔓延到心里。

窗外是灰蓝色的天空和淅淅沥沥的雨，屋内是暖黄的灯光和舒缓的音乐。这种对比，反而让人觉得格外安心。

幸福有时候很简单——不过是一个雨天，一杯热饮，一段不用赶时间的午后。

愿你下雨天也有一个温暖的角落，可以安然地待着。`
      },
      {
        title: '咖啡馆里，观察人间烟火',
        date: '2026-11-18',
        cover: IMG + 'card-sea.webp',
        summary: '坐在街角咖啡馆，看人来人往，是最治愈的独处方式。',
        content: `我喜欢坐在咖啡馆的靠窗位置，点一杯拿铁，然后什么都不做，只是看窗外的人来人往。

赶路的上班族、牵手的情侣、背着书包的学生、推着婴儿车的父母……每个人都有自己的故事，都在奔向自己的方向。

这种观察让我感觉自己和世界连接着，却又不必参与其中。是一种恰到好处的距离感，既温暖又自由。

一杯咖啡的时间，足够让我重新找回对人间的兴趣和善意。

生活不只有眼前的忙碌，还有这许多鲜活的、正在发生的故事。`
      }
    ]
  },

  reading: {
    icon: '📚',
    name: '阅读',
    en: 'Between the Lines',
    desc: '在别人的文字里，遇见另一个自己。',
    color: '#6cb4ee',
    articles: [
      {
        title: '读一本闲书，过一段慢时光',
        date: '2026-12-17',
        cover: IMG + 'card-reading.webp',
        summary: '不为功利，只为喜欢而读书，才是最纯粹的快乐。',
        content: `不知道从什么时候开始，读书变成了一件"有用"的事——要读畅销榜，要写读书笔记，要有所收获。

可我最近迷上了读"闲书"。不为了涨知识，不为了写书评，只是因为喜欢。一本小说、一本科普、一本诗集，随意翻开，读到哪里算哪里。

这样的阅读，没有压力，只有纯粹的愉悦。像是在一个阳光充足的午后，和一位老朋友闲聊，想到哪里聊到哪里。

书里的世界让我暂时离开现实的琐碎，去体验不同的人生，去理解不同的心灵。合上书的时候，心里是满满的、安静的。

愿你也有这样的闲书，能在某个时刻，温柔地接住你。`
      },
      {
        title: '书架上的每一本书，都是一段旅程',
        date: '2026-12-01',
        cover: IMG + 'hero-cloud.webp',
        summary: '整理书架时，我重新遇见了那些被遗忘的感动。',
        content: `周末整理书架，一本本翻过，像是重新走了一遍过去的时光。

这本书是失恋时读的，那本书是旅行途中买的，还有一本是朋友送的生日礼物。每一本书背后，都藏着一段记忆、一种心情。

有些书读完了，印象模糊；有些书翻了几页就放下了；还有些书，反复读了好多遍，每次都有新的感悟。

书架就像人生的缩影——有厚重有轻薄，有读完的有搁置的，但都是自己选择的，都值得被珍惜。

整理完书架，我给每本书擦去灰尘，把它们重新排列整齐。这个过程中，心也跟着清爽起来。`
      },
      {
        title: '在文字里，寻一处精神避难所',
        date: '2026-11-15',
        cover: IMG + 'banner-bubbles.webp',
        summary: '当现实让人疲惫，书本是随时可以逃进去的温柔乡。',
        content: `总有那么一些时候，现实让人觉得疲惫和无力。

每当这时，我会逃进书里。翻开一本书，就像推开一扇门，走进另一个世界。在那里，我可以暂时忘掉烦恼，和主人公一起经历冒险，一起成长。

阅读是一种低成本的远行。不必买机票，不必做攻略，只要翻开书页，就能去往任何地方——远古的未来、遥远的星球、或者某个安静的小镇。

书也是最好的陪伴。它不会评判你，不会催促你，只是安静地等待，在你需要的任何时候，给你慰藉和力量。

愿你也有一处这样的精神避难所，在风雨来临时，可以安然躲进去。`
      }
    ]
  }
};

// ============ 交互逻辑 ============
let tagModalOpened = false;

function openTagModal(tagKey) {
  const data = TAG_DATA[tagKey];
  const head = document.getElementById('tagModalHead');
  const list = document.getElementById('tagArticleList');
  if (!data || !head || !list) return;

  head.innerHTML = `
    <div class="tag-head-top">
      <span class="tag-head-icon">${data.icon}</span>
      <div class="tag-head-text">
        <span class="tag-head-en">${tEsc(data.en)}</span>
        <h2 class="tag-head-title">我的<span>${tEsc(data.name)}</span>小世界</h2>
        <p class="tag-head-desc">${tEsc(data.desc)}</p>
      </div>
    </div>
    <div class="tag-head-count">共 ${data.articles.length} 篇 · 点击展开阅读 ✦</div>
  `;

  list.innerHTML = data.articles.map((a, i) => `
    <article class="tag-article" data-idx="${i}">
      <div class="tag-article-cover"><img src="${tEsc(a.cover)}" alt="${tEsc(a.title)}"></div>
      <div class="tag-article-main">
        <div class="tag-article-date">${tEsc(a.date)}</div>
        <h3 class="tag-article-title">${tEsc(a.title)}</h3>
        <p class="tag-article-summary">${tEsc(a.summary)}</p>
        <div class="tag-article-full" id="tag-full-${i}" hidden>
          <div class="tag-article-text">${tContent(a.content)}</div>
          <div class="tag-article-end">— 写于 ${tEsc(a.date)} · 澜语 —</div>
        </div>
        <button class="tag-article-toggle" type="button" data-idx="${i}">展开全文 ↓</button>
      </div>
    </article>
  `).join('');

  // 绑定展开/收起
  list.querySelectorAll('.tag-article-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = btn.dataset.idx;
      const full = document.getElementById('tag-full-' + idx);
      if (!full) return;
      const isOpen = !full.hidden;
      full.hidden = isOpen;
      btn.textContent = isOpen ? '展开全文 ↓' : '收起全文 ↑';
      btn.closest('.tag-article').classList.toggle('expanded', !isOpen);
    });
  });

  // 复用通用弹窗控制
  if (typeof showModal === 'function') showModal('tagModal');
  else {
    const m = document.getElementById('tagModal');
    if (m) { m.classList.add('open'); document.body.classList.add('modal-open'); }
  }
  tagModalOpened = true;
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.js-tag').forEach(btn => {
    btn.addEventListener('click', () => {
      openTagModal(btn.dataset.tag);
      // 光标悬停反馈
      document.getElementById('cursor-ring')?.classList.add('hover');
      setTimeout(() => document.getElementById('cursor-ring')?.classList.remove('hover'), 300);
    });
    btn.addEventListener('mouseenter', () => document.getElementById('cursor-ring')?.classList.add('hover'));
    btn.addEventListener('mouseleave', () => document.getElementById('cursor-ring')?.classList.remove('hover'));
  });
});
