/* ==========================================================
   《Pause · 片刻》数字日历
   轻压力交互：选一天 → 挑涂鸦 → 写一句（可选），本机持久化
   ========================================================== */

const STORE_KEY = 'lanyu_pause_marks_v1';

/* ---------- 手绘涂鸦图标（稚拙风，圆头描边） ---------- */
const S = (inner) => `<svg viewBox="0 0 48 48" fill="none" stroke="#4a9fd4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
const DOODLES = [
  { key: 'cloud', label: '云', svg: S('<path d="M13 33c-4 0-7-3-7-7 0-3.6 2.7-6.6 6.2-7C14 15 19 12 24 12c6.5 0 12 4.6 13 11 3.4.5 6 3.4 6 7 0 4-3 3-3 3z" fill="rgba(168,216,234,.35)"/><path d="M18 37c1.5 1.2 3 1.2 4.5 0M28 37c1.5 1.2 3 1.2 4.5 0" stroke-width="1.6"/>') },
  { key: 'flower', label: '花', svg: S('<path d="M24 24c-5-1-7-5-5-8 2-3 6-2 6 2 0-4 4-5 6-2 2 3 0 7-5 8 4 1 6 5 4 8-2 3-6 2-6-2 0 4-4 5-6 2-2-3 0-7 4-8z" fill="rgba(168,216,234,.3)"/><circle cx="24" cy="24" r="3.2" fill="#fdf6d8"/><path d="M24 33v9M24 39c3 0 5-2 5-4" stroke-width="1.8"/>') },
  { key: 'wave', label: '海', svg: S('<path d="M6 27c4-4 7 4 12 0s7 4 12 0 7 4 12 0" fill="none"/><path d="M6 34c4-4 7 4 12 0s7 4 12 0 7 4 12 0" stroke-width="1.8"/><path d="M6 20c4-4 7 4 12 0s7 4 12 0 7 4 12 0" stroke-width="1.6" opacity=".7"/><circle cx="33" cy="13" r="3" fill="rgba(168,216,234,.5)" stroke-width="1.6"/>') },
  { key: 'star', label: '星', svg: S('<path d="M24 8l4.2 10.5L39 20l-10.8 3.5L24 34l-4.2-10.5L9 20l10.8-1.5z" fill="rgba(168,216,234,.4)"/><path d="M38 32l1.6 3.6L43 37l-3.4 1.4L38 42l-1.6-3.6L33 37l3.4-1.4z" stroke-width="1.6"/><circle cx="10" cy="38" r="1.6" fill="#6cb4ee" stroke="none"/>') },
  { key: 'leaf', label: '叶', svg: S('<path d="M10 38C8 22 18 10 38 10c0 20-12 30-28 28z" fill="rgba(168,216,234,.3)"/><path d="M12 36C18 26 26 20 36 14" stroke-width="1.8"/><path d="M22 27c0-4 1-7 3-9M28 22c2 0 4 1 5 3" stroke-width="1.5"/>') },
  { key: 'moon', label: '月', svg: S('<path d="M30 9a16 16 0 1 0 9 27A17 17 0 0 1 30 9z" fill="rgba(168,216,234,.4)"/><path d="M39 12l1 2.6L43 16l-3 1.4L39 20l-1-2.6L35 16l3-1.4z" stroke-width="1.5"/><circle cx="14" cy="12" r="1.5" fill="#6cb4ee" stroke="none"/>') },
  { key: 'rain', label: '雨', svg: S('<path d="M13 26c-4 0-7-3-7-6.5 0-3.3 2.5-6 5.8-6.5C13.5 9 18.2 7 23 7c6 0 11 4 12 10 3 .6 5.2 3.2 5.2 6.5 0 3.5-3 6.5-6.7 6.5z" fill="rgba(168,216,234,.35)"/><path d="M16 32l-2 5M25 32l-2 5M34 32l-2 5" stroke-width="2"/>') },
  { key: 'book', label: '书', svg: S('<path d="M24 14c-5-3-10-3-16-1v23c6-2 11-2 16 1 5-3 10-3 16-1V13c-6-2-11-2-16 1z" fill="rgba(168,216,234,.3)"/><path d="M24 14v23M11 19c3-.6 5-.5 7 0M30 19c3-.5 5-.6 7 0" stroke-width="1.6"/>') },
  { key: 'heart', label: '心', svg: S('<path d="M24 38C13 31 8 25 8 19c0-4.5 3.5-8 8-8 3.5 0 6.5 2 8 5 1.5-3 4.5-5 8-5 4.5 0 8 3.5 8 8 0 6-5 12-16 19z" fill="rgba(168,216,234,.4)"/><path d="M16 16c-1.5.5-2.5 1.8-2.7 3.2" stroke-width="1.6"/>') },
  { key: 'sun', label: '晴', svg: S('<circle cx="24" cy="24" r="9" fill="rgba(168,216,234,.4)"/><path d="M24 6v5M24 37v5M6 24h5M37 24h5M11 11l3.5 3.5M33.5 33.5L37 37M37 11l-3.5 3.5M14.5 33.5L11 37" stroke-width="1.8"/>') }
];
const DOODLE_MAP = Object.fromEntries(DOODLES.map(d => [d.key, d]));

/* ---------- 有温度的节气 / 节日提醒 ---------- */
const FESTIVALS = {
  1:  [{ d: 1, name: '元旦', icon: 'sun', line: '新的一年，先慢慢来就好。' }, { d: 5, name: '小寒', icon: 'snow', line: '天冷了，记得给自己添一件暖衣。' }, { d: 20, name: '大寒', icon: 'moon', line: '最冷的日子，也离春天最近。' }],
  2:  [{ d: 4, name: '立春', icon: 'leaf', line: '万物起始，把心愿轻轻放下。' }, { d: 17, name: '春节', icon: 'star', line: '团圆的日子，热热闹闹地过。' }, { d: 18, name: '雨水', icon: 'rain', line: '春雨落下来，好心情也发芽。' }],
  3:  [{ d: 5, name: '惊蛰', icon: 'flower', line: '小虫醒了，你也该出去走走。' }, { d: 8, name: '妇女节', icon: 'heart', line: '今天，先好好偏爱自己一下。' }, { d: 20, name: '春分', icon: 'sun', line: '昼夜平分，日子刚好温柔。' }],
  4:  [{ d: 5, name: '清明', icon: 'leaf', line: '风清景明，适合想念与踏青。' }, { d: 20, name: '谷雨', icon: 'rain', line: '雨生百谷，也生一点点期待。' }],
  5:  [{ d: 1, name: '劳动节', icon: 'sun', line: '辛苦了，今天可以什么都不做。' }, { d: 5, name: '立夏', icon: 'flower', line: '夏天开始了，冰饮和晚风都在路上。' }, { d: 21, name: '小满', icon: 'wave', line: '小满即安，不必事事圆满。' }],
  6:  [{ d: 1, name: '儿童节', icon: 'star', line: '允许自己今天幼稚一点点。' }, { d: 5, name: '芒种', icon: 'leaf', line: '有播种也有收获，慢慢来。' }, { d: 21, name: '夏至', icon: 'sun', line: '最长的一个白天，多晒会儿太阳。' }],
  7:  [{ d: 7, name: '小暑', icon: 'sun', line: '暑气渐盛，记得多喝点水。' }, { d: 23, name: '大暑', icon: 'wave', line: '去海边吧，或者只是在树荫下发呆。' }],
  8:  [{ d: 7, name: '立秋', icon: 'leaf', line: '第一片叶子知道秋天来了。' }, { d: 23, name: '处暑', icon: 'cloud', line: '热气退场，晚风开始变轻。' }],
  9:  [{ d: 7, name: '白露', icon: 'rain', line: '清晨有露水，记得带件薄外套。' }, { d: 23, name: '秋分', icon: 'moon', line: '又是昼夜平分，适合早睡。' }, { d: 25, name: '中秋', icon: 'moon', line: '月亮很圆，愿你也有人一起看。' }],
  10: [{ d: 1, name: '国庆', icon: 'star', line: '给忙碌按一个小小的暂停。' }, { d: 8, name: '寒露', icon: 'rain', line: '露水更凉了，热茶要趁热喝。' }, { d: 23, name: '霜降', icon: 'leaf', line: '秋天最后一站，记得看一眼红叶。' }],
  11: [{ d: 7, name: '立冬', icon: 'cloud', line: '冬天来了，把日子过得更暖一些。' }, { d: 22, name: '小雪', icon: 'moon', line: '若是无雪，就给自己造一点白日梦。' }],
  12: [{ d: 7, name: '大雪', icon: 'cloud', line: '天地慢慢安静下来。' }, { d: 21, name: '冬至', icon: 'moon', line: '今天吃一碗热乎的，昼短情长。' }, { d: 24, name: '平安夜', icon: 'star', line: '愿你今晚睡得格外安稳。' }, { d: 25, name: '圣诞节', icon: 'heart', line: '把小小的惊喜藏进袜子里。' }]
};
// 节气 / 节日的治愈短文（点击列表即可展开）
const A = (title, tag, ...body) => ({ title, tag, body });
const FESTIVAL_ARTICLES = {
  '元旦': A('元旦 · 允许一切重新开始', '一岁之始',
    '一月一日，是日历翻到新一页的日子。它不代表过去的一切被清空，只是提醒你：还有很长的时间，可以慢慢把日子过成喜欢的样子。',
    '不用急着立下宏大的目标。给自己泡一杯热茶，写下三件小事，再把去年的疲惫轻轻放下，就已经是很好的开始。',
    '新的一年，愿你不必跑得很快，只要一直朝着让自己安心的方向走。'),
  '小寒': A('小寒 · 冷一点，也要暖一点', '冬季节气',
    '小寒是冬季的第五个节气，冷气积久，天地间开始有了真正的寒意。古人说「小寒胜大寒」，越是寒冷，越要好好照顾自己。',
    '这一天适合把被子晒一晒，把热水袋灌满，给自己煮一碗热乎的粥。外面的冷，是为了衬出屋里的暖。',
    '把手揣进口袋，把心留给温柔的事，慢慢走，春天会一点点靠近。'),
  '大寒': A('大寒 · 最后一页', '冬季节气',
    '大寒是二十四节气中的最后一个，寒气到达极致，也意味着春天已经不远。季节走到这里，正准备悄悄转身。',
    '不必害怕漫长，任何一段难熬的日子都有终点。今晚早一点睡，把窗关好，把明天的衣服提前拿出来。',
    '等风变得柔软，你会发现，自己也已经熬过了很多事。'),
  '立春': A('立春 · 万物从此有了新名字', '春季节气',
    '立春是春天的第一个节气。「立」是开始，从这一天起，风里有了温度，土里有了动静，万物都开始重新生长。',
    '适合走出去走一走，看看路边的树有没有冒新芽。也在心里给自己留一小块空地，种下一件想做的事。',
    '所有的开始都很小，但它们都值得被认真对待。'),
  '春节': A('春节 · 团圆是最好看的风景', '农历新年',
    '春节是中国人最隆重的节日，除夕的灯火、年夜饭的热气、家的味道，构成了关于「归处」的全部记忆。',
    '如果今年没能回家，就给重要的人打个电话吧。相隔多远，一句「新年好」都能把心拉得很近。',
    '愿你新的一年，有人问你粥可温，有人与你立黄昏。'),
  '雨水': A('雨水 · 让好心情也发芽', '春季节气',
    '雨水节气，冰雪消融，降水渐多。空气里有了湿润的味道，草木开始返青，世界从灰白慢慢晕染出浅绿。',
    '下雨天不必着急赶路，听一会儿雨声，或者趴在窗边发发呆。湿润的日子，适合把心事也浇一浇水。',
    '你种下的每一个小小的愿望，都会在某个雨天悄悄发芽。'),
  '惊蛰': A('惊蛰 · 春雷响，万物醒', '春季节气',
    '惊蛰时春雷始鸣，蛰伏的昆虫被唤醒，泥土里藏着一整个冬天的生机都开始蠢蠢欲动。',
    '这也是个适合「醒来」的日子：整理一下桌面，清理一下相册，把搁置很久的小爱好重新拿起来。',
    '连小虫都开始出门了，你也可以慢吞吞地，开始那件一直想做的事。'),
  '妇女节': A('妇女节 · 先好好偏爱自己', '三八国际妇女节',
    '这一天属于所有女性，也属于每一种认真生活的姿态。它提醒我们：你的感受、你的选择、你的疲惫与热爱，都值得被看见。',
    '给自己买一束花，或者允许自己什么都不做。你不需要成为谁眼中的完美模样，先做让自己舒服的人就好。',
    '愿你拥有说「不」的勇气，也拥有说「我想要」的自由。'),
  '春分': A('春分 · 昼夜平分，日子刚好', '春季节气',
    '春分这天，昼夜几乎等长。古人说「春分秋分，昼夜平分」，天地间有一种恰到好处的平衡感。',
    '这也是最适合「竖蛋」的日子。试着在桌上立一枚鸡蛋，失败了也没关系，重点是你愿意为一件小事认真一次。',
    '昼夜平分，愿你也给生活留一半忙碌、一半发呆；一半给世界，一半给自己。'),
  '清明': A('清明 · 风清景明，适合想念', '春季节气',
    '清明既是节气，也是节日。风清景明，草木繁盛，人们在这一天扫墓祭祖、踏青郊游，把思念和春天放在一起。',
    '想念一个人，不一定要郑重其事。可以在心里和他说说话，也可以替他看一看今年的花。',
    '记得那些温柔的片刻，然后继续把日子过得热气腾腾，就是最好的告慰。'),
  '谷雨': A('谷雨 · 雨生百谷，也生期待', '春季节气',
    '谷雨是春季的最后一个节气，雨水增多，谷物生长。它是春天留给大地的最后一封湿润的信。',
    '此时适合喝一杯新茶，看窗外雨丝斜斜落下。春天快过去了，但被雨水滋润过的心事，会继续长大。',
    '不必惋惜季节的离开，它只是换了一种方式，留在你正在过的日子里。'),
  '劳动节': A('劳动节 · 辛苦了，今天可以歇歇', '五一国际劳动节',
    '这一天献给所有认真付出的人。无论是工作、学习，还是照顾家人和自己，每一份用心都值得被尊重。',
    '真正的休息不是把时间填满，而是允许自己什么都不做。睡到自然醒，慢慢吃一顿饭，去没有安排的地方走走。',
    '你已经很努力了。今天，把「应该做的事」暂时放下，只做「想做的事」。'),
  '立夏': A('立夏 · 夏天从一杯冰饮开始', '夏季节气',
    '立夏是夏天的第一个节气，气温升高，草木繁茂。蝉鸣、晚风、冰镇西瓜，都属于这个季节的序章。',
    '换上轻薄的衣服，把杯子里的热茶换成柠檬水。傍晚去散散步，看天边慢慢烧起来的晚霞。',
    '愿这个夏天，你有大把的空闲，也有被风吹过的、轻松的瞬间。'),
  '小满': A('小满 · 刚刚好，就很好', '夏季节气',
    '小满时麦粒渐满但未熟，故名「小满」。古人说「小满即安」，不追求太满，留一点余地给生活和命运。',
    '不必把每一天都排得满满当当。完成八分，留两分给自己喘气；努力过后，允许结果慢慢来。',
    '花未全开月未圆，是最好的状态。小小的满足，也可以撑起一整个夏天。'),
  '儿童节': A('儿童节 · 允许自己幼稚一点点', '六一国际儿童节',
    '这一天提醒我们：每个人心里都住着一个小孩，会好奇、会撒娇、会因为一颗糖开心很久。',
    '买一支小时候爱吃的雪糕，看一集动画片，或者只是趴在桌上画一张乱七八糟的画。快乐本来就不需要理由。',
    '长大以后还能保有天真，是一件很了不起的事。'),
  '芒种': A('芒种 · 有播种，也有收获', '夏季节气',
    '芒种是农事最忙的时节，有芒的麦子要收，有芒的稻子要种。它提醒我们：生命总在结束与开始之间忙碌地衔接。',
    '这是收获上一阶段成果、播下下一阶段种子的日子。整理一下笔记，复盘一下最近的努力，然后重新出发。',
    '你付出的每一分，都会在某个季节给你回音。'),
  '夏至': A('夏至 · 最长的一天，多晒会儿太阳', '夏季节气',
    '夏至是白昼最长的一天。过了这天，白天会慢慢变短，黑夜一点点长起来，季节在无声中转弯。',
    '趁着天光漫长，去见想见的人，去做一直拖延的小事。傍晚的凉风里，藏着一整年最好的温柔。',
    '在这一天多晒一点太阳吧，把暖意存起来，留给往后的日子。'),
  '小暑': A('小暑 · 暑气渐盛，心要慢慢', '夏季节气',
    '小暑时节，热气渐盛但未至极。蝉声开始密集，午后的风带着温度，夏日正式进入最热烈的段落。',
    '天气燥热时，心更要慢一点。喝一碗绿豆汤，把节奏放轻，别让焦虑跟着气温一起升高。',
    '心静自然凉，不是一句老话，是送给夏天最好的护身符。'),
  '大暑': A('大暑 · 在最热的日子里温柔一点', '夏季节气',
    '大暑是一年中最热的时节。阳光坦荡地铺满每个角落，连空气都变得滚烫，万物在酷热中使劲生长。',
    '适合待在室内，读一本薄薄的书，或者去海边听浪。傍晚出门，晚风会像一份迟到的礼物。',
    '在最热的日子里，也要温柔地对待自己。熬过去，风就会变凉。'),
  '立秋': A('立秋 · 第一片叶子知道', '秋季节气',
    '立秋是秋天的第一个节气。虽然暑气未消，但风里已经悄悄多了一丝凉意，树叶开始准备换颜色。',
    '这是适合「收一收」的日子：收拾房间，整理心情，把散落在各处的小确幸重新归拢。',
    '季节在转身，你也在悄悄变好。有些变化很小，但时间看得见。'),
  '处暑': A('处暑 · 热气退场，晚风变轻', '秋季节气',
    '处暑意味着暑气到此为止。白天或许还热，但清晨和傍晚已经有了秋天的清爽。',
    '换一床薄被，泡一壶温茶，晚上出门走一走。抬头看天，云好像也比夏天更高、更淡了。',
    '让燥热慢慢退场，也把心里的杂乱一点点放下。'),
  '白露': A('白露 · 清晨有露水，记得添衣', '秋季节气',
    '白露时昼夜温差变大，清晨的草叶上凝结出白色露珠。天气转凉，秋天真的来了。',
    '出门带一件薄外套，睡前把窗户关小一点。照顾好自己的身体，是照顾好生活的前提。',
    '露珠只在清晨短暂停留，但它在的那一刻，整个世界都亮晶晶的。'),
  '秋分': A('秋分 · 又是昼夜平分时', '秋季节气',
    '秋分这天昼夜再次等长，之后夜会比昼长。天气清朗，秋意渐浓，是收获与宁静并存的时节。',
    '这也是中国农民丰收节。无论你今年收获了多少，都值得给自己一句「辛苦了」。',
    '把日子过成平衡的样子：忙碌时有盼头，安静时不慌张。'),
  '中秋': A('中秋 · 月亮很圆，愿你也有人一起看', '农历八月十五',
    '中秋节寄托着中国人对团圆的全部想象。月亮在这一夜最圆，家家户户分食月饼，把思念交给同一片月光。',
    '如果不能与家人相聚，也请抬头看看月亮。相隔再远，我们仰望的是同一轮温柔。',
    '愿所有想念都有回应，所有奔波都有归处。'),
  '国庆': A('国庆 · 给忙碌按一个小小的暂停', '十一黄金周',
    '国庆长假是很多人一年里难得的喘息。无论是远行还是留在家中，重点都是把自己还给自己。',
    '不必把假期安排得比工作日还满。睡懒觉、逛菜市场、看一场电影，都是认真生活的样子。',
    '愿你在这个长长的假期里，找回一点点久违的松弛。'),
  '寒露': A('寒露 · 露水更凉，热茶趁热', '秋季节气',
    '寒露时露水更冷，秋意更深。鸿雁南飞，菊花渐黄，季节一步步走向沉静。',
    '把冰饮换成热茶，把短袖收进衣柜。天气凉了，更要给自己留一点暖烘烘的仪式感。',
    '天气转冷，但日子可以越过越暖。'),
  '霜降': A('霜降 · 秋天最后一站', '秋季节气',
    '霜降是秋季的最后一个节气，霜花开始出现，树叶染上红黄。秋天在这里做最后的告别。',
    '去看一次红叶吧，或者捡一片好看的叶子夹进书里。季节会过去，但被认真看过的美会留下来。',
    '告别不是结束，是为了把更好的风景留给下一个季节。'),
  '立冬': A('立冬 · 把日子过得更暖一些', '冬季节气',
    '立冬是冬天的第一个节气，万物开始休藏。天地安静下来，像一本合上的书，等待下一次翻开。',
    '适合给自己准备厚袜子、热汤和柔软的被子。把屋子收拾暖和，心也跟着安定下来。',
    '冬天不是萧条，是给生活留白，让温暖显得更珍贵。'),
  '小雪': A('小雪 · 给自己造一点白日梦', '冬季节气',
    '小雪时节，天气渐冷，降雪开始。雪花轻轻落下，世界像被调成了静音模式。',
    '若是你那里没有雪，也没关系。可以在窗上画一个小雪人，或者给自己泡一杯热可可。',
    '愿你在漫长的冬夜里，也能拥有一些亮晶晶的小想象。'),
  '大雪': A('大雪 · 把日子过成慢镜头', '冬季节气',
    '大雪是冬季的第三个节气，雪量渐大，天地间渐渐安静下来。万物收藏，等待来年的生长。',
    '这样的日子适合慢一点：慢慢走路，慢慢吃饭，慢慢把想说的话说完。世界已经够冷了，对自己要温柔。',
    '雪落下来的时候，连时间都好像放轻了脚步。你也终于可以歇一会儿。'),
  '冬至': A('冬至 · 昼短情长，吃一碗热的', '冬季节气',
    '冬至是北半球白昼最短的一天。古人说「冬至大如年」，这一天有吃饺子、汤圆的习俗，寓意团圆与圆满。',
    '无论你选择哪一碗，重要的是趁热吃下去。食物带来的暖意，会顺着胃一路暖到心里。',
    '从这天起，白天会一天天长起来。所有漫长的夜，都在为光明做准备。'),
  '平安夜': A('平安夜 · 愿你今晚睡得安稳', '12月24日',
    '平安夜是圣诞节前夜，人们互赠苹果与祝福，寓意「平安」。它不属于某个特定的信仰，只属于愿意送上善意的人。',
    '给许久没联系的朋友发一句问候，或者把桌上的糖果分给身边的人。小小的善意，会让夜晚变得柔软。',
    '愿你今晚睡得格外安稳，醒来时世界依旧温柔。'),
  '圣诞节': A('圣诞节 · 把惊喜藏进袜子里', '12月25日',
    '圣诞节源于西方传统节日，如今已成为许多人表达心意的日子。装饰一新的树、暖黄的灯、小小的礼物，都是冬日里的亮色。',
    '不必追求盛大。写一张小卡片，准备一份不贵的礼物，或者直接对喜欢的人说一句「谢谢你」，就足够温暖。',
    '愿所有期待都被认真对待，所有小小的惊喜都如期而至。'),
  '除夕': A('除夕 · 旧岁到此，灯火可亲', '农历岁末',
    '除夕是一年中最后一夜。家人围坐，灯火可亲，旧岁的疲惫在这一夜被温柔地收尾。',
    '无论过去一年经历了什么，今晚都值得好好吃一顿饭，好好说几句心里话。守岁守的不是时间，是彼此。',
    '愿你带着被爱填满的心，走进新的一年。')
};
const festivalArticle = (name) => FESTIVAL_ARTICLES[name] || A(`${name} · 值得被记住的一天`, '片刻提醒',
  '日子本来没有名字，是我们给重要的时刻起了名字，它们才变得闪闪发光。',
  (FESTIVALS[viewMonth + 1] || []).find(f => f.name === name)?.line || '今天也值得被好好记住。',
  '在日历上留下一个小小的涂鸦，让这个普通的日子，拥有只属于你的意义。');

// 部分节气复用通用涂鸦
DOODLES.push({ key: 'snow', label: '雪', svg: S('<path d="M24 8v32M10 15l28 18M38 15L10 33" stroke-width="2"/><path d="M20 12l4 4 4-4M20 36l4-4 4 4" stroke-width="1.6"/><circle cx="24" cy="24" r="3" fill="rgba(168,216,234,.5)" stroke-width="1.5"/>') });
DOODLE_MAP.snow = DOODLES[DOODLES.length - 1];

const WEEK_CN = ['日', '一', '二', '三', '四', '五', '六'];
const today = new Date();
let viewYear = today.getFullYear();
let viewMonth = today.getMonth();
let marks = loadMarks();
let selectedDate = null;
let selectedIcon = null;
let breathTimer = null;
let breathRunning = false;

const $ = (id) => document.getElementById(id);
const grid = $('calGrid');
const panel = $('markPanel');
const overlay = $('pauseOverlay');
const sparkLayer = document.createElement('div');
sparkLayer.className = 'spark-layer';
sparkLayer.setAttribute('aria-hidden', 'true');
document.body.appendChild(sparkLayer);

function loadMarks() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
  catch (e) { return {}; }
}
function saveMarks() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(marks)); } catch (e) { /* 隐私模式下忽略 */ }
}
function iso(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function fromIso(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}
function festivalsOf(month) { return FESTIVALS[month] || []; }
function festivalOn(d) { return festivalsOf(d.getMonth() + 1).find(f => f.d === d.getDate()); }

/* ---------- 渲染日历 ---------- */
function renderCalendar(animate) {
  const first = new Date(viewYear, viewMonth, 1);
  const offset = (first.getDay() + 6) % 7; // 周一为第一列
  const start = new Date(viewYear, viewMonth, 1 - offset);
  const frag = document.createDocumentFragment();

  for (let i = 0; i < 42; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const key = iso(d);
    const cell = document.createElement('div');
    cell.className = 'cal-cell';
    cell.dataset.date = key;
    if (d.getMonth() !== viewMonth) cell.classList.add('outside');
    if (key === iso(today)) cell.classList.add('is-today');
    const fest = festivalOn(d);
    if (fest && d.getMonth() === viewMonth) cell.classList.add('is-festival');
    if (key === selectedDate) cell.classList.add('is-selected');

    const num = document.createElement('span');
    num.className = 'day-num';
    num.textContent = d.getDate();
    cell.appendChild(num);

    const m = marks[key];
    if (m && DOODLE_MAP[m.icon]) {
      cell.classList.add('has-mark');
      const wrap = document.createElement('span');
      wrap.className = 'day-mark';
      wrap.innerHTML = DOODLE_MAP[m.icon].svg;
      cell.appendChild(wrap);
      if (m.note) {
        const note = document.createElement('span');
        note.className = 'day-note';
        note.textContent = m.note;
        cell.appendChild(note);
      }
    }
    if (d.getMonth() === viewMonth) {
      cell.setAttribute('role', 'button');
      cell.setAttribute('tabindex', '0');
      cell.setAttribute('aria-label', `${viewMonth + 1}月${d.getDate()}日${m ? '，已有片刻' : ''}`);
      cell.addEventListener('click', () => openMark(key));
      cell.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openMark(key); }
      });
    }
    frag.appendChild(cell);
  }

  grid.replaceChildren(frag);
  if (animate) {
    grid.classList.remove('month-switch');
    void grid.offsetWidth;
    grid.classList.add('month-switch');
  }
  $('calYear').textContent = viewYear;
  $('calMonth').textContent = `${viewMonth + 1} 月`;
  $('calHint').textContent = festivalsOf(viewMonth + 1).length
    ? `本月有 ${festivalsOf(viewMonth + 1).length} 个温柔提醒`
    : '轻轻点一天，留下一个片刻';
  const count = Object.keys(marks).filter(k => {
    const d = fromIso(k); return d.getFullYear() === viewYear && d.getMonth() === viewMonth;
  }).length;
  $('calCount').textContent = `本月 ${count} 个片刻`;
}

/* ---------- 渲染侧栏 ---------- */
function renderSide() {
  const list = $('festivalList');
  const fests = festivalsOf(viewMonth + 1);
  list.innerHTML = fests.length ? fests.map(f => `
    <button class="festival-item" type="button" data-festival="${f.name}" aria-label="查看${f.name}的片刻">
      <div class="festival-icon">${(DOODLE_MAP[f.icon] || DOODLES[0]).svg}</div>
      <div class="festival-meta">
        <strong><em>${String(viewMonth + 1).padStart(2, '0')}.${String(f.d).padStart(2, '0')}</em>${f.name}</strong>
        <small>${f.line}</small>
      </div>
    </button>`).join('') : '<div class="festival-empty">这个月没有特别提醒，普通日子也值得被好好记住 ✦</div>';
  list.querySelectorAll('.festival-item').forEach(el => {
    el.addEventListener('click', () => openFestival(el.dataset.festival));
  });

  const keys = Object.keys(marks).sort().reverse();
  $('recentCount').textContent = `${keys.length} 枚`;
  $('recentList').innerHTML = keys.length ? keys.slice(0, 3).map(k => {
    const d = fromIso(k);
    const m = marks[k];
    return `<div class="recent-item">
      <span class="recent-date">${d.getMonth() + 1}.${d.getDate()}</span>
      <span class="recent-icon">${(DOODLE_MAP[m.icon] || DOODLES[0]).svg}</span>
      <span class="recent-note">${m.note ? escapeHtml(m.note) : '一个没写说明的小片刻'}</span>
    </div>`;
  }).join('') : '<div class="recent-empty">还没有片刻。点一天，挑一枚涂鸦，就是开始 ✦</div>';
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- 节气 / 节日内容弹层 ---------- */
const festivalModal = $('festivalModal');
function openFestival(name) {
  const article = festivalArticle(name);
  const info = Object.values(FESTIVALS).flat().find(f => f.name === name);
  $('festivalTag').textContent = article.tag;
  $('festivalTitle').textContent = article.title;
  $('festivalLead').textContent = info ? info.line : '给这个日子留下一点温柔的注意 ✦';
  $('festivalArticle').innerHTML = article.body.map(p => `<p>${escapeHtml(p)}</p>`).join('');
  $('festivalArticle').classList.add('collapsed');
  $('festivalExpand').textContent = '展开全文 ↓';
  festivalModal.classList.add('open');
  festivalModal.setAttribute('aria-hidden', 'false');
}
function closeFestival() {
  festivalModal.classList.remove('open');
  festivalModal.setAttribute('aria-hidden', 'true');
}
$('festivalClose').addEventListener('click', closeFestival);
festivalModal.addEventListener('click', (e) => { if (e.target === festivalModal) closeFestival(); });
$('festivalExpand').addEventListener('click', () => {
  const collapsed = $('festivalArticle').classList.toggle('collapsed');
  $('festivalExpand').textContent = collapsed ? '展开全文 ↓' : '收起 ↑';
});

/* ---------- 标记面板 ---------- */
function renderDoodles() {
  $('doodleGrid').innerHTML = DOODLES.filter(d => d.key !== 'snow').map(d => `
    <button class="doodle${selectedIcon === d.key ? ' selected' : ''}" type="button" data-icon="${d.key}" title="${d.label}">
      ${d.svg}<span>${d.label}</span>
    </button>`).join('');
  $('doodleGrid').querySelectorAll('.doodle').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedIcon = btn.dataset.icon;
      renderDoodles();
      $('markMsg').textContent = '';
    });
  });
}
function openMark(key) {
  const d = fromIso(key);
  selectedDate = key;
  selectedIcon = marks[key] ? marks[key].icon : null;
  $('markTitle').textContent = `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日 · 周${WEEK_CN[d.getDay()]}`;
  const fest = festivalOn(d);
  $('markFestival').textContent = fest ? `${fest.name} · ${fest.line}` : '给这天一个独一无二的视觉期待 ✦';
  $('markNote').value = marks[key] ? (marks[key].note || '') : '';
  $('markMsg').textContent = '';
  renderDoodles();
  panel.classList.add('open');
  panel.setAttribute('aria-hidden', 'false');
  renderCalendar(false); // 同步选中态
}
function closeMark() {
  panel.classList.remove('open');
  panel.setAttribute('aria-hidden', 'true');
  selectedDate = null;
  selectedIcon = null;
  renderCalendar(false);
}
function burstStars(x, y) {
  const layer = sparkLayer;
  for (let i = 0; i < 12; i++) {
    const s = document.createElement('span');
    const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.5;
    const dist = 34 + Math.random() * 62;
    s.className = 'pause-spark' + (i % 4 === 0 ? ' star' : '');
    s.style.left = `${x}px`;
    s.style.top = `${y}px`;
    s.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
    s.style.setProperty('--ty', `${Math.sin(angle) * dist - 18}px`);
    s.style.setProperty('--dur', `${620 + Math.random() * 420}ms`);
    layer.appendChild(s);
    s.addEventListener('animationend', () => s.remove(), { once: true });
  }
}
$('markSave').addEventListener('click', () => {
  if (!selectedDate) return;
  if (!selectedIcon) { $('markMsg').textContent = '先挑一枚小涂鸦吧 ✦'; return; }
  marks[selectedDate] = { icon: selectedIcon, note: $('markNote').value.trim(), ts: Date.now() };
  saveMarks();
  const cell = grid.querySelector(`.cal-cell[data-date="${selectedDate}"]`);
  const rect = cell ? cell.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  burstStars(rect.left + rect.width / 2, rect.top + rect.height / 2);
  renderCalendar(false);
  renderSide();
  $('markMsg').textContent = '记下啦，这个片刻属于你 ✦';
  setTimeout(closeMark, 620);
});
$('markClear').addEventListener('click', () => {
  if (!selectedDate) return;
  delete marks[selectedDate];
  saveMarks();
  renderCalendar(false);
  renderSide();
  $('markMsg').textContent = '已经轻轻擦掉啦';
  setTimeout(closeMark, 520);
});
$('markClose').addEventListener('click', closeMark);
panel.addEventListener('click', (e) => { if (e.target === panel) closeMark(); });

/* ---------- 月份切换 ---------- */
function changeMonth(delta) {
  viewMonth += delta;
  if (viewMonth < 0) { viewMonth = 11; viewYear--; }
  if (viewMonth > 11) { viewMonth = 0; viewYear++; }
  renderCalendar(true);
  renderSide();
}
$('calPrev').addEventListener('click', () => changeMonth(-1));
$('calNext').addEventListener('click', () => changeMonth(1));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (overlay.classList.contains('open')) stopBreath();
    else if (festivalModal.classList.contains('open')) closeFestival();
    else if (panel.classList.contains('open')) closeMark();
    return;
  }
  if (panel.classList.contains('open') || festivalModal.classList.contains('open') || overlay.classList.contains('open')) return;
  if (e.key === 'ArrowLeft') changeMonth(-1);
  if (e.key === 'ArrowRight') changeMonth(1);
});

/* ---------- 暂停一下：呼吸特效 ---------- */
const BREATH_PHASES = [
  { text: '吸气…', ms: 4000 },
  { text: '停留…', ms: 2000 },
  { text: '呼气…', ms: 4000 }
];
function startBreath() {
  if (breathRunning) return;
  breathRunning = true;
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  let cycle = 0, phase = 0;
  const dots = $('breathDots').querySelectorAll('span');
  const step = () => {
    if (!breathRunning) return;
    if (phase === 0) {
      dots.forEach((d, i) => d.classList.toggle('on', i <= cycle));
    }
    $('breathText').textContent = BREATH_PHASES[phase].text;
    breathTimer = setTimeout(() => {
      phase++;
      if (phase >= BREATH_PHASES.length) { phase = 0; cycle++; }
      if (cycle >= 3) {
        $('breathText').textContent = '好啦，继续过日子吧 ✦';
        breathTimer = setTimeout(stopBreath, 1800);
      } else step();
    }, BREATH_PHASES[phase].ms);
  };
  step();
}
function stopBreath() {
  breathRunning = false;
  clearTimeout(breathTimer);
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  $('breathDots').querySelectorAll('span').forEach(d => d.classList.remove('on'));
}
$('btnPause').addEventListener('click', startBreath);
$('pauseExit').addEventListener('click', stopBreath);

/* ---------- 动态元素也响应光标光圈 ---------- */
const pauseRing = document.getElementById('cursor-ring');
if (pauseRing) {
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest('.cal-cell, .doodle, .festival-item')) pauseRing.classList.add('hover');
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest('.cal-cell, .doodle, .festival-item')) pauseRing.classList.remove('hover');
  });
}

renderCalendar(false);
renderSide();
console.log('Pause · 片刻 数字日历已加载 ✦');
