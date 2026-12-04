'use strict';

const icons = {
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2z"/>',
  book: '<path d="M4 19V5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1 0-4h14M8 7h8m-8 4h6"/>',
  tree: '<rect x="8" y="3" width="8" height="5" rx="1"/><path d="M12 8v5M5 17v-4h14v4"/><rect x="2" y="17" width="6" height="4" rx="1"/><rect x="16" y="17" width="6" height="4" rx="1"/>',
  edit: '<path d="m14 5 5 5M4 20l4.5-1 12-12a2 2 0 0 0-4-4l-12 12zM12 20h8"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  external: '<path d="M13 5h6v6m0-6-8 8m7 1v5H5V6h5"/>',
  arrowUpRight: '<path d="M7 17 17 7M7 7h10v10"/>',
  comment: '<path d="M21 11.5a8 8 0 0 1-8 8H4l1.7-3A8 8 0 1 1 21 11.5Z"/><path d="M9 11h7m-7 4h4"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
  clip: '<path d="m9 12 5.5-5.5a2.1 2.1 0 1 1 3 3l-7 7a3.5 3.5 0 1 1-5-5l8-8a5 5 0 1 1 7 7l-8 8"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h1m-1 7h1m-1 7h1"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M4 20c.4-4 3.6-6 8-6s7.6 2 8 6"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  bars: '<path d="M4 20V4m0 16h16M8 8h11M8 12h8m-8 4h5"/>',
  upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  download: '<path d="M12 4v12m-5-5 5 5 5-5M4 17v3h16v-3"/>',
  link: '<path d="m10 13 4-4m-5 7-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m3 1 1-1a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  like: '<path d="M7 10H3v10h4m0-10 4-7c2 0 3 1 3 3l-1 4h5a2 2 0 0 1 2 2l-1.5 6a2 2 0 0 1-2 2H7z"/>',
  dislike: '<g transform="rotate(180 12 12)"><path d="M7 10H3v10h4m0-10 4-7c2 0 3 1 3 3l-1 4h5a2 2 0 0 1 2 2l-1.5 6a2 2 0 0 1-2 2H7z"/></g>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  folder: '<path d="M3 6h7l2 2h9v12H3z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m9 3-1 3-3 1-2 4 2 2v4l4 3 3-1 3 1 4-3v-4l2-2-2-4-3-1-1-3z"/>'
};

const icon = (name, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || ''}</svg>`;

const COLLEGE = '生物医学工程与仪器科学学院';
const CREDITS_LINE = '浙江大学生物医学工程与仪器科学学院学生会出品';
const DEFAULT_ID = '21120430';
const CAMPUSES = ['紫金港', '玉泉', '西溪', '华家池', '之江', '舟山', '海宁'];
const COLLEGES = [COLLEGE, '信息与电子工程学院', '控制科学与工程学院', '计算机科学与技术学院'];
const TERMS = ['2026-2027学年秋冬', '2025-2026学年春夏', '2025-2026学年秋冬', '2024-2025学年春夏', '2024-2025学年秋冬', '2023-2024学年秋冬'];
const VIEW_NAMES = { login: '认证登录', home: '首页总览', courses: '全部课程', curriculum: '培养方案', detail: '课程详情', teacher: '教师课程', submit: '课程投稿', admin: '审核管理端' };
const SHORT_VIEWS = ['登录', '首页', '全部课程', '培养方案', '课程详情', '教师课程', '课程投稿', '审核后台'];
const MODULE_NAMES = ['通识必修与自然科学', '专业基础课程 A', '专业基础课程 B', '专业必修与方向选修'];
const PLAN_COUNTS = {
  2021: [[24, 3], [11, 0], [9, 2], [18, 1]],
  2022: [[24, 2], [12, 0], [9, 1], [19, 0]],
  2023: [[23, 1], [12, 0], [10, 0], [19, 2]],
  2024: [[23, 0], [12, 1], [10, 0], [20, 0]],
  2025: [[22, 0], [13, 0], [10, 0], [20, 1]],
  2026: [[22, 0], [13, 0], [10, 0], [21, 1]]
};

const definitions = [
  ['21120430', '电路与模拟电子技术', COLLEGE, 3.5, ['紫金港', '玉泉'], 4.6, 28, 14, ['陈老师', '李老师', '王老师'], 2, '大二秋冬', ['难度 较难', 'coral']],
  ['21120450', '数字电路分析与设计', COLLEGE, 3.0, ['紫金港'], 4.5, 19, 8, ['陈老师', '李老师'], 2, '大二春夏', ['工作量 适中', 'orange']],
  ['21190120', '生物医学传感器', COLLEGE, 2.5, ['玉泉', '紫金港'], 4.7, 16, 6, ['王老师'], 3, '大三秋冬', ['压力 较轻', 'mint']],
  ['061B0090', '常微分方程', '数学科学学院', 2.0, ['紫金港'], 4.3, 12, 7, ['赵老师'], 1, '大二秋冬', ['难度 适中', 'orange']],
  ['061B0170', '概率论与数理统计', '数学科学学院', 2.5, ['紫金港', '海宁'], 4.4, 24, 9, ['周老师'], 1, '大二春夏', ['难度 适中', 'orange']],
  ['081C0130', '工程图学', '机械工程学院', 3.0, ['紫金港'], 4.2, 9, 4, ['吴老师'], 1, '大一春夏', ['工作量 较大', 'coral']],
  ['21120180', '信号与系统', COLLEGE, 3.0, ['玉泉'], 4.5, 22, 10, ['陈老师', '许老师'], 3, '大二春夏', ['难度 偏难', 'coral']],
  ['21190210', '医学图像处理', COLLEGE, 2.0, ['玉泉'], null, 2, 1, ['许老师'], 3, '大三春夏', ['样本不足', 'mint']],
  ['051F0010', '思想道德与法治', '马克思主义学院', 3.0, ['紫金港'], 4.3, 8, 2, ['何老师'], 0, '大一秋冬', ['压力 较轻', 'mint']],
  ['051F0320', '大学英语', '外国语学院', 3.0, ['紫金港'], 4.4, 11, 4, ['孙老师'], 0, '大一秋冬', ['工作量 适中', 'orange']],
  ['061B0120', '微积分(甲)II', '数学科学学院', 4.5, ['紫金港'], 4.6, 18, 12, ['赵老师'], 0, '大一春夏', ['难度 适中', 'orange']],
  ['061C0160', '大学物理(甲)', '物理学院', 4.0, ['紫金港'], 4.3, 14, 7, ['林老师'], 0, '大一春夏', ['难度 较难', 'coral']],
  ['061B0180', '复变函数与积分变换', '数学科学学院', 2.0, ['紫金港'], 4.4, 8, 5, ['周老师'], 1, '大二秋冬', ['难度 适中', 'orange']],
  ['21120431', '电路与模拟电子技术实验', COLLEGE, 1.0, ['紫金港'], 4.4, 15, 5, ['李老师'], 2, '大二秋冬', ['工作量 适中', 'orange']],
  ['21120230', '微机原理与接口技术', COLLEGE, 3.0, ['玉泉'], 4.2, 8, 4, ['许老师'], 3, '大三秋冬', ['难度 偏难', 'coral']],
  ['21190320', '医学电子学', COLLEGE, 2.5, ['玉泉'], 4.5, 6, 3, ['王老师'], 3, '大三春夏', ['工作量 适中', 'orange']]
];

const courses = definitions.map(([id, name, dept, credit, sites, rating, reviews, files, teachers, module, semester, pressure]) =>
  ({ id, name, dept, credit, sites, rating, reviews, files, teachers, module, semester, pressure })
);
const courseMap = new Map(courses.map(c => [c.id, c]));
const courseOf = id => courseMap.get(id) || courseMap.get(DEFAULT_ID);

const METRICS = [
  ['推荐程度', ['非常不推荐', '不太推荐', '一般', '比较推荐', '非常推荐'], 4.6, [0, 0, 1, 9, 18], 'value'],
  ['内容难度', ['非常简单', '较简单', '适中', '较困难', '非常困难'], 4.1, [0, 1, 4, 14, 9], 'pressure'],
  ['工作量', ['非常少', '较少', '适中', '较大', '非常大'], 3.8, [0, 2, 7, 13, 6], 'pressure'],
  ['考核难度', ['非常简单', '较简单', '适中', '较困难', '非常困难'], 3.2, [1, 4, 13, 9, 1], 'pressure'],
  ['课程收获', ['非常少', '较少', '一般', '较丰富', '非常丰富'], 4.5, [0, 0, 2, 10, 16], 'value']
];

const REVIEW_SECTIONS = ['总体评价', '课程内容', '作业、实验与工作量', '考核方式与给分体验', '学习与复习建议', '推荐资源'];

const sampleReviews = [
  {
    id: 'r1', course: DEFAULT_ID, author: '求是小星', term: TERMS[2], teacher: '陈老师', site: '紫金港',
    role: '专业必修', grade: '90-94', source: '原创', ratings: [5, 4, 4, 3, 5],
    tags: [['难度 较难', 'coral'], ['工作量 较大', 'coral']], up: 42, down: 2, date: '2026-03-05', attachments: ['m1'],
    sections: [
      '前半学期是电路分析，后半学期做放大电路。把等效模型和实际电路对上以后，后续做传感器时会经常用到。',
      '从基尔霍夫定律、戴维南等效讲到二极管、三极管、运放与反馈。三极管的静态工作点和交流小信号分析最好分开梳理。',
      '作业以计算题为主，每周大概花两到三小时。配套实验另开课，提前预习示波器和信号发生器的用法会省不少时间。',
      '期末以电路分析和综合计算为主。建议把近年的练习当整卷限时做一遍，做完再对照讲义检查符号和方向。',
      '先画出直流通路再画交流等效图。推导卡住时，用仿真核对量级和趋势，再回头看假设是否合理。',
      '配套讲义里的运放例题，以及下面这份三极管与运放专题笔记。'
    ]
  },
  {
    id: 'r2', course: DEFAULT_ID, author: '匿名同学', term: TERMS[4], teacher: '李老师', site: '玉泉',
    role: '专业必修', grade: '不公开', source: 'CC98 授权转载', ratings: [4, 4, 3, 3, 5],
    tags: [['难度 偏难', 'coral'], ['工作量 适中', 'orange']], up: 29, down: 1, date: '2025-09-18', attachments: ['m10'],
    sections: [
      '课上例题覆盖面广，最有帮助的是反复练习从实际电路简化出可计算的模型。',
      '重点是线性网络、基本放大电路与运放应用。反馈章节建议先弄清输入和输出信号如何取样。',
      '前几周题目短，后期一道综合题可能要推好几页。做完作业及时订正会比期末集中刷题轻松。',
      '期末有基础模型识别，也有跨章节综合题。增益、输入电阻和输出电阻建议在卷面上分开写。',
      '用一张纸列出常见放大电路的输入、输出端口，再从模型推一次，不用把表格逐项硬背。',
      '学在浙大的课堂例题和 CC98 学习讨论。'
    ]
  },
  {
    id: 'r3', course: DEFAULT_ID, author: '实验台 07', term: TERMS[2], teacher: '王老师', site: '紫金港',
    role: '跨专业选修', grade: '85-89', source: '原创', ratings: [5, 5, 4, 4, 4],
    tags: [['难度 较难', 'coral'], ['工作量 较大', 'coral']], up: 16, down: 0, date: '2026-03-18', attachments: [],
    sections: [
      '跨专业选修时，前半学期补基础花了些时间，后半学期能独立看懂简单运放电路，收获很明显。',
      '时域分析、三极管偏置和运放是我反复翻讲义的三块内容。',
      '习题量逐渐增加，考前适合把错题按模型分类。',
      '建议留出检查单位与电流方向的时间，计算量比平时单道作业题大。',
      '先补复数和基础物理，再跟着课堂推导做一遍。',
      '课程大纲和小信号模型复习笔记。'
    ]
  },
  {
    id: 'r4', course: '21120180', author: '四季青', term: TERMS[1], teacher: '陈老师', site: '玉泉',
    role: '专业必修', grade: '90-94', source: '原创', ratings: [5, 4, 3, 4, 5],
    tags: [['难度 偏难', 'coral'], ['工作量 适中', 'orange']], up: 21, down: 0, date: '2026-06-28', attachments: ['s1'],
    sections: [
      '傅里叶变换建议跟着信号的时域图一起学，弄清为什么变换比背性质更重要。',
      '从卷积到频域分析，和后续医学图像处理衔接紧密。',
      '平时练习重在推导，作业容易错在积分边界。',
      '期末题型和作业接近，注意连续与离散信号的区别。',
      '画图先于套公式，卷积题最好先判断非零区间。',
      '可参考附带的频域复习笔记。'
    ]
  },
  {
    id: 'r5', course: '21190120', author: '匿名同学', term: TERMS[1], teacher: '王老师', site: '玉泉',
    role: '专业必修', grade: '不公开', source: '原创', ratings: [5, 2, 2, 2, 5],
    tags: [['难度 较轻', 'mint'], ['工作量 较轻', 'mint']], up: 18, down: 0, date: '2026-06-26', attachments: [],
    sections: [
      '喜欢把电路用在具体测量问题里的同学会很有收获。',
      '从电阻、电容式传感器讲到生理信号采集。',
      '阅读和小组任务可以提前分工。',
      '重点是理解测量链路和误差来源。',
      '用系统框图串起激励、调理、采样三部分。',
      '推荐回看电路课的运放部分。'
    ]
  },
  {
    id: 'r6', course: '061B0170', author: '实验台 07', term: TERMS[2], teacher: '周老师', site: '紫金港',
    role: '专业必修', grade: '90-94', source: '原创', ratings: [4, 3, 3, 3, 4],
    tags: [['难度 适中', 'orange'], ['工作量 适中', 'orange']], up: 29, down: 0, date: '2026-02-19', attachments: [],
    sections: [
      '数理统计后半段概念密集，区间估计和假设检验容易混淆。考前把几种常见分布的期望方差和抽样分布整理成一页对照表，做大题会顺手很多。'
    ]
  }
];

const CATEGORIES = ['全部', '课件大纲', '复习笔记', '历年练习', '实验指导', 'CC98 相关帖'];
const sampleFiles = [
  ['m1', DEFAULT_ID, 2, 'PDF', '三极管与运放核心复习笔记（2025秋冬）.pdf', '2.4 MB', '求是小星', 126],
  ['m2', DEFAULT_ID, 2, 'PDF', '模拟电路_等效模型与反馈速查.pdf', '1.1 MB', '实验台 07', 83],
  ['m3', DEFAULT_ID, 3, 'ZIP', '电路与模拟电子技术_历年练习与解析.zip', '8.6 MB', '生仪学习互助组', 97],
  ['m4', DEFAULT_ID, 1, 'PDF', '电路与模拟电子技术_课程大纲.pdf', '540 KB', '生仪学习互助组', 61],
  ['m5', DEFAULT_ID, 1, 'PDF', '模拟电子技术_章节与考核范围.pdf', '420 KB', '玉泉同学', 42],
  ['m6', DEFAULT_ID, 1, 'PDF', '电路分析_配套讲义索引.pdf', '640 KB', '生仪学习互助组', 37],
  ['m7', DEFAULT_ID, 2, 'PDF', '戴维南等效与叠加定理_例题.pdf', '1.8 MB', '玉泉同学', 52],
  ['m8', DEFAULT_ID, 2, 'PDF', '小信号放大电路_计算思路.pdf', '2.1 MB', '求是小星', 64],
  ['m9', DEFAULT_ID, 2, 'PDF', '模拟电路_期末复习提纲.pdf', '3.2 MB', '实验台 07', 68],
  ['m10', DEFAULT_ID, 5, 'LINK', 'CC98 · 模拟电路期末复习经验讨论', '外部链接', 'CC98 授权转载', 43],
  ['m11', DEFAULT_ID, 3, 'PDF', '模拟电路_期中模拟练习.pdf', '880 KB', '玉泉同学', 50],
  ['m12', DEFAULT_ID, 3, 'ZIP', '运算放大器_自测题与参考解.zip', '1.3 MB', '生仪学习互助组', 49],
  ['m13', DEFAULT_ID, 4, 'PDF', '电路实验_示波器速查指南.pdf', '1.2 MB', '实验台 07', 31],
  ['m14', DEFAULT_ID, 4, 'PDF', '模拟电路实验_预习记录模板.pdf', '870 KB', '生仪学习互助组', 25],
  ['s1', '21120180', 2, 'PDF', '连续与离散频域变换性质对照表.pdf', '3.1 MB', '四季青', 68],
  ['s2', '21120450', 3, 'ZIP', '数字电路_时序逻辑与状态机练习.zip', '4.2 MB', '生仪学习互助组', 56]
].map(([id, course, category, type, title, size, author, downloads]) =>
  ({ id, course, category, type, title, size, author, downloads, term: TERMS[2] })
);

const EDITOR_TEMPLATE = `## 总体评价
适合哪些同学修读？最有收获的是什么？

## 课程内容
主要讲授哪些主题？哪些章节值得提前预习？

## 授课与学习体验
课堂节奏、例题和答疑如何？哪些学习方式比较适合？

## 作业、实验与工作量
每周需要多少时间？作业、实验或小组任务有哪些？

## 考核方式与给分体验
平时分与期末如何分配？主要题型和准备重点是什么？

## 学习与复习建议
如果再修一遍，你会怎样安排预习、作业和考前复习？

## 推荐资源（教材/学在浙大/学习笔记/CC98相关帖子）
写下资源名称、链接和适用章节。

## 其他补充
还有哪些信息值得提醒后来同学？`;

const queue = [
  { id: 'q1', course: DEFAULT_ID, author: '求是小星', signature: 'nick', account: '323010xxxx', term: TERMS[2], teacher: '陈老师', source: '原创', body: '## 总体评价\n把小信号模型和实际放大电路对照着学，第二学期做传感器实验时很受用。\n\n## 学习与复习建议\n先分清直流工作点与交流通路，最后用模拟仿真检查数量级。', attachments: ['m1'], mode: 'review', status: 'pending' },
  { id: 'q2', course: '21120450', author: '匿名同学', signature: 'anon', account: '324010xxxx', term: TERMS[2], teacher: '李老师', source: '原创', body: '时序逻辑建议把波形图画在草稿纸上再写状态转移表。', attachments: ['s2'], mode: 'review', status: 'pending' },
  { id: 'q3', course: '21120180', author: '四季青', signature: 'nick', account: '323010xxxx', term: TERMS[1], teacher: '陈老师', source: '原创', body: '频域部分我整理了三张性质对照表，包含连续和离散两类例题。', attachments: ['s1'], mode: 'files', status: 'pending' },
  { id: 'q4', course: '21190120', author: '匿名同学', signature: 'anon', account: '325010xxxx', term: TERMS[1], teacher: '王老师', source: '原创', body: '课设适合先画测量信号链，再根据噪声来源决定调理电路。', attachments: [], mode: 'review', status: 'pending' },
  { id: 'q5', course: '061B0090', author: '小满', signature: 'nick', account: '324010xxxx', term: TERMS[2], teacher: '赵老师', source: '原创', body: '一阶方程判断类型比直接试公式更快，建议把书后的典型题分类。', attachments: [], mode: 'review', status: 'pending' }
];

const currentRoute = () => location.hash.startsWith('#view=') ? location.hash : location.search;
const params = new URLSearchParams(currentRoute().replace(/^#/, ''));
const validView = v => Object.hasOwn(VIEW_NAMES, v);
const readState = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(`zju-zhaixing-v2-${key}`)) ?? fallback; }
  catch { return fallback; }
};
const saveState = (key, val) => {
  try { localStorage.setItem(`zju-zhaixing-v2-${key}`, JSON.stringify(val)); }
  catch { /* ignore quota */ }
};

const draftDefaults = { course: DEFAULT_ID, term: TERMS[2], teacher: '', classroom: '', site: '紫金港', role: '专业必修', grade: '', source: '原创', originalLink: '', originalAuthor: '', signature: 'nick', nick: '求是小星', category: '复习笔记', body: '', cc98: '' };
const state = {
  view: validView(params.get('view')) ? params.get('view') : 'home',
  clean: params.get('clean') === '1',
  query: params.get('q') || '',
  dept: '', credit: '', campus: '', hasReviews: false, hasFiles: false, layout: 'grid', expandPool: false,
  college: COLLEGE, year: '2026', homeModule: 2, homeReviewFilter: 'all', modules: new Set([0, 1, 2, 3]),
  course: courseOf(params.get('course')).id, detailTab: params.get('tab') === 'files' ? 'files' : 'reviews',
  reviewTerm: '', reviewTeacher: '', reviewSort: 'likes', category: 0,
  teacher: params.get('teacher') || '陈老师', submitMode: params.get('mode') === 'files' ? 'files' : 'review',
  ratings: ['', '', '', '', ''], draft: { ...draftDefaults }, submitFiles: [], batchFiles: [], batchCourse: DEFAULT_ID,
  adminTab: 'queue', adminSelected: 'q1', adminEdits: {}, loginEmail: '', emailCode: '', emailTarget: '',
  votes: readState('votes', {}), posts: readState('posts', []), decisions: readState('decisions', {}),
  batchResources: readState('batchResources', []), downloads: readState('downloads', {}),
  mappings: readState('mappings', {}), access: readState('access', '内测白名单模式'),
  admins: readState('admins', ['322010xxxx', '323010xxxx'])
};

const $ = (sel, root = document) => root.querySelector(sel);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plain = s => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');

function renderMarkdown(text) {
  const lines = String(text || '').trim().split(/\r?\n/);
  if (!lines[0]) return '<p class="hint">填写正文后可在此预览排版效果。</p>';
  const html = [];
  let inList = false;
  const close = () => { if (inList) { html.push('</ul>'); inList = false; } };
  const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code class="mono">$1</code>');
  for (const line of lines) {
    const t = line.trim();
    if (!t) { close(); continue; }
    if (/^#{1,3}\s+/.test(t)) { close(); html.push(`<h3>${inline(t.replace(/^#{1,3}\s+/, ''))}</h3>`); }
    else if (/^[-*]\s+/.test(t)) { if (!inList) { html.push('<ul>'); inList = true; } html.push(`<li>${inline(t.slice(2))}</li>`); }
    else { close(); html.push(`<p>${inline(t)}</p>`); }
  }
  close();
  return html.join('');
}

const pill = (text, tone = '') => `<span class="pill ${tone}">${esc(text)}</span>`;
const btn = (label, action, value = '', tone = '', sym = '', extra = '') =>
  `<button type="button" class="btn ${tone}" data-act="${action}" data-value="${esc(value)}" ${extra}>${sym ? icon(sym, 'ico sm') : ''}<span>${esc(label)}</span></button>`;
const notice = (text, tone = '', sym = 'info') => `<div class="notice ${tone}">${icon(sym)}<div>${esc(text)}</div></div>`;
const selectEl = (name, options, active, extra = '') =>
  `<select class="control" name="${name}" ${extra}>${options.map(item => {
    const [val, label] = Array.isArray(item) ? item : [item, item];
    return `<option value="${esc(val)}" ${val === active ? 'selected' : ''}>${esc(label)}</option>`;
  }).join('')}</select>`;
const field = (label, control, cls = '') => `<div class="field ${cls}"><span class="lbl">${label}</span>${control}</div>`;

function urlFor(view, extra = {}) {
  const q = new URLSearchParams({ view, ...extra });
  if (state.clean) q.set('clean', '1');
  return `${location.protocol === 'file:' ? '#' : '?'}${q}`;
}

const currentOptions = () => {
  if (state.view === 'courses' && state.query) return { q: state.query };
  if (state.view === 'detail') return { course: state.course, ...(state.detailTab === 'files' ? { tab: 'files' } : {}) };
  if (state.view === 'teacher') return { teacher: state.teacher };
  if (state.view === 'submit') return { mode: state.submitMode };
  return {};
};

function switcher() {
  const keys = Object.keys(VIEW_NAMES);
  const toggleClean = new URLSearchParams({ view: state.view, ...currentOptions(), ...(state.clean ? {} : { clean: '1' }) });
  const prefix = location.protocol === 'file:' ? '#' : '?';
  $('#switcher').innerHTML = `<nav class="switchbar" aria-label="原型页面切换">
    <span class="switch-tag">ZJU 摘星 · v2 交互原型</span>
    <div class="switch-links">${keys.map((k, i) => `<a data-nav href="${esc(urlFor(k))}" class="${k === state.view ? 'active' : ''}">${SHORT_VIEWS[i]}</a>`).join('')}</div>
    <a class="clean-link" data-nav href="${esc(prefix + toggleClean)}">${state.clean ? '显示切换栏' : '纯净视图'}</a>
  </nav>`;
}

const publishedPosts = () => [...queue, ...state.posts].filter(p => state.decisions[p.id]?.status === 'approved');
const pending = () => [...queue, ...state.posts].filter(p => !state.decisions[p.id]);
const selectedPost = () => pending().find(p => p.id === state.adminSelected) || pending()[0];

function reviewsAll() {
  return [...sampleReviews, ...publishedPosts().filter(p => p.mode === 'review').map(p => ({
    ...p, body: state.decisions[p.id].body, tags: [['新过审', 'blue']], up: 0, down: 0, date: state.decisions[p.id].date
  }))];
}

function publishedFiles() {
  const approved = publishedPosts().flatMap(p => (p.resources || []).map(r => ({ ...r, course: p.course, author: p.author, term: p.term, downloads: 0 })));
  return [...sampleFiles, ...state.batchResources, ...approved];
}

const totalReviews = c => c.reviews + reviewsAll().filter(r => r.course === c.id && !sampleReviews.includes(r)).length;
const totalFiles = c => c.files + publishedFiles().filter(f => f.course === c.id && !sampleFiles.includes(f)).length;
const attachment = id => publishedFiles().find(f => f.id === id);

function pressureTone(score) {
  if (score <= 2.7) return { cls: 'mint', label: '较轻松', color: 'var(--mint)' };
  if (score <= 3.6) return { cls: 'orange', label: '适中', color: 'var(--orange)' };
  return { cls: 'coral', label: '较硬核', color: 'var(--coral)' };
}

function footer() {
  return `<footer class="foot">
    <span>${CREDITS_LINE}</span>
    <span>仅限浙江大学统一身份认证师生访问</span>
    <span class="mono">UI v2 · 本地演示原型</span>
  </footer>`;
}

function shell(content) {
  const navLink = (view, label, sym, extra = {}, badge = '') => {
    const active = state.view === view && (!extra.mode || state.submitMode === extra.mode);
    return `<a class="nav-item ${active ? 'active' : ''}" data-nav href="${esc(urlFor(view, extra))}">${icon(sym)}<span>${label}</span>${badge}</a>`;
  };
  const pendingCount = pending().length;
  return `<aside class="rail" id="rail" aria-label="主导航">
    <a class="brand" data-nav href="${esc(urlFor('home'))}">
      <span class="brand-title">摘星课程导航</span>
      <span class="brand-sub">浙江大学 · 生仪学院</span>
    </a>
    <nav class="nav">
      ${navLink('home', '首页总览', 'home')}
      ${navLink('courses', '全部课程', 'book', {}, '<span class="nav-badge">312</span>')}
      ${navLink('curriculum', '培养方案', 'tree')}
      <div class="nav-label">投稿共建</div>
      ${navLink('submit', '写评价', 'edit', { mode: 'review' })}
      ${navLink('submit', '上传资料', 'upload', { mode: 'files' })}
      <div class="nav-label">平台与管理</div>
      ${navLink('admin', '审核管理端', 'shield', {}, pendingCount ? `<span class="nav-badge pending">${pendingCount}</span>` : '')}
    </nav>
    <div class="rail-foot">
      <div class="me">
        <div class="me-info">
          <span class="me-name"><span class="verified-dot" title="已通过浙大统一身份认证"></span>求是小星</span>
          <span class="me-id">323010xxxx · 统一认证</span>
        </div>
        <button class="icon-btn" type="button" data-act="logout" title="退出校内登录">${icon('logout', 'ico sm')}</button>
      </div>
    </div>
  </aside>
  <div class="shell">
    <header class="topbar">
      <button class="mobile-menu" type="button" data-act="toggle-rail" aria-label="展开导航">${icon('menu')}</button>
      <div class="global-search" id="globalSearchBox">
        ${icon('search', 'ico search-ico')}
        <input id="globalSearchInput" type="text" placeholder="搜索课程号（如 21120430）、课程名称、院系或任课教师" autocomplete="off" aria-label="全局课程搜索" />
        <kbd class="kbd">/</kbd>
        <div class="suggest" id="globalSuggest" role="listbox" aria-label="搜索结果"></div>
      </div>
      <div class="top-actions">
        <a class="btn" data-nav href="${esc(urlFor('submit', { mode: 'files' }))}">${icon('upload', 'ico sm')}<span>上传资料</span></a>
        <a class="btn primary" data-nav href="${esc(urlFor('submit', { mode: 'review' }))}">${icon('plus', 'ico sm')}<span>写评价</span></a>
      </div>
    </header>
    <main class="wrap" id="main" tabindex="-1">${content}${footer()}</main>
  </div>`;
}

/* ============ View 1: Login Gate ============ */
function loginView() {
  return `<div class="login-shell">
    <main class="login-main" id="main" tabindex="-1">
      <section class="login-card">
        <header class="login-head">
          <span class="kicker">ZJU · CBEIS 2026</span>
          <h1>摘星课程导航</h1>
          <p>《生仪摘星手册（2026版）》官方配套课程评价与学习资料共享平台</p>
        </header>
        <div class="login-body">
          <div class="login-stats">
            <div><strong>312</strong><span>已建档课程</span></div>
            <div><strong>648</strong><span>过审评价</span></div>
            <div><strong>1,240</strong><span>学习资料</span></div>
          </div>
          ${notice('面向浙江大学在校师生开放，进站需完成校内统一身份认证。本站绝不接触、不存储您的校园网密码。', '', 'shield')}
          <button type="button" class="btn primary lg login-btn-full" data-act="login">${icon('external', 'ico sm')}<span>浙江大学统一身份认证登录</span></button>
          <p class="hint" style="text-align:center">正式站跳转 zjuam.zju.edu.cn 官方授权 · 本地原型点击即进入演示</p>
          <details class="login-email" ${state.emailCode ? 'open' : ''}>
            <summary><span>@zju.edu.cn 校内邮箱验证码应急登录</span>${icon('down', 'ico sm')}</summary>
            <form id="email-form">
              ${field('校内邮箱', `<input class="control" type="email" name="email" placeholder="name@zju.edu.cn" value="${esc(state.loginEmail)}" pattern="[^\\s@]+@zju\\.edu\\.cn" required>`)}
              <div class="row">${btn('发送 6 位验证码', 'send-code', '', 'soft')}<span class="hint" id="email-code" aria-live="polite">${state.emailCode ? `演示验证码 ${state.emailCode}` : '审批期或特殊网络环境备用通道'}</span></div>
              ${field('6 位动态验证码', '<input class="control" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="输入 6 位数字" required>')}
              <button class="btn primary login-btn-full">验证并登录</button>
            </form>
          </details>
        </div>
      </section>
    </main>
    <div class="login-foot">${CREDITS_LINE} · 仅限浙江大学在校师生访问</div>
  </div>`;
}

/* ============ View 2: Home ============ */
function homeView() {
  const counts = PLAN_COUNTS[state.year] || PLAN_COUNTS['2026'];
  const modList = courses.filter(c => c.module === state.homeModule).slice(0, 3);
  const yearNum = Number(state.year);

  let revList = [...reviewsAll()];
  if (state.homeReviewFilter === 'core') revList = revList.filter(r => courseOf(r.course).dept === COLLEGE);
  if (state.homeReviewFilter === 'top') revList.sort((a, b) => b.up - a.up);
  else revList.sort((a, b) => b.date.localeCompare(a.date));
  revList = revList.slice(0, 4);

  const fileList = [sampleFiles[0], sampleFiles[2], sampleFiles[14], sampleFiles[15], sampleFiles[9]];
  const hotCourses = ['21120430', '061B0120', '061B0170', '21120180', '21190120'].map(courseOf);

  return `
    <div class="page-head">
      <div>
        <h1>首页总览</h1>
        <p>《生仪摘星手册》2026 版官方配套课程评价与资料库 · 按标准课程号建档，不设教师个人评分</p>
      </div>
      <span class="status-pill"><i></i>内测中，12 月 23 日面向全校统一认证开放</span>
    </div>

    <section class="ledger" aria-label="平台收录概览">
      <div class="ledger-cell"><span class="ledger-label">已建档课程</span><div class="ledger-val">312<span class="ledger-unit">门</span></div></div>
      <div class="ledger-cell"><span class="ledger-label">过审课程评价</span><div class="ledger-val">648<span class="ledger-unit">篇</span><span class="ledger-delta">本周 +37</span></div></div>
      <div class="ledger-cell"><span class="ledger-label">共享学习资料</span><div class="ledger-val">1,240<span class="ledger-unit">份</span><span class="ledger-delta">本周 +18</span></div></div>
      <div class="ledger-cell"><span class="ledger-label">覆盖培养方案</span><div class="ledger-val">2021–2026<span class="ledger-unit">级</span><span class="ledger-sub">生仪首发</span></div></div>
    </section>

    <section class="section-block" aria-label="培养方案速览">
      <div class="sec-head">
        <h2>培养方案</h2>
        <span class="sec-sub">选择学院与入学年级，点击模块查看代表课程并直达档案</span>
      </div>
      <div class="plan-box">
        <div class="plan-bar">
          <span class="college-pill">${COLLEGE}</span>
          <div class="seg" role="tablist" aria-label="选择入学年级">
            ${['2021', '2022', '2023', '2024', '2025', '2026'].map(y =>
              `<button type="button" class="${y === state.year ? 'active' : ''}" data-act="year" data-value="${y}">${y}</button>`
            ).join('')}
          </div>
          <a class="sec-link" data-nav href="${esc(urlFor('curriculum'))}"><span>查看 ${state.year} 级完整方案</span>${icon('right', 'ico sm')}</a>
        </div>
        <div class="modules">
          ${counts.map(([total, chg], i) => `
            <button type="button" class="mod-btn ${i === state.homeModule ? 'active' : ''}" data-act="home-module" data-value="${i}">
              <span class="mod-idx">模块 ${String(i + 1).padStart(2, '0')}</span>
              <span class="mod-name">${MODULE_NAMES[i]}</span>
              <span class="mod-meta"><span>${total} 门课程</span>${chg ? `<span class="mod-chg">${chg} 门有调整</span>` : ''}</span>
            </button>
          `).join('')}
        </div>
        <div class="mod-tray">
          <div class="tray-head">
            <span><strong>${state.year} 级 · ${MODULE_NAMES[state.homeModule]}</strong> 代表课程</span>
            <span>点击课程进入详情页与五维量化评价</span>
          </div>
          <div class="tray-grid">
            ${modList.map(c => {
              const adj = yearNum >= 2025 && c.id === '21190210';
              const sem = adj ? '大三秋冬' : c.semester;
              return `<a class="tray-course" data-nav href="${esc(urlFor('detail', { course: c.id }))}">
                <div class="tray-top">
                  <span class="tray-name">${esc(c.name)}</span>
                  ${c.rating ? `<span class="tray-score">★ ${c.rating.toFixed(1)}</span>` : '<span class="tray-score none">样本 &lt; 4</span>'}
                </div>
                <div class="tray-meta">
                  <span class="mono">${c.id}</span><span>·</span><span>${sem}</span><span>·</span><span>${c.credit} 学分</span>
                  ${adj ? '<span class="pill orange" style="height:18px;font-size:10.5px">25级起调整</span>' : ''}
                </div>
              </a>`;
            }).join('')}
          </div>
        </div>
      </div>
    </section>

    <div class="cols">
      <section aria-label="最新过审评价">
        <div class="sec-head">
          <h2>最新评价</h2>
          <div class="tabs-inline">
            ${[['all', '全部最新'], ['core', '生仪专业课'], ['top', '高赞精选']].map(([k, l]) =>
              `<button type="button" class="tab-pill ${state.homeReviewFilter === k ? 'active' : ''}" data-act="home-filter" data-value="${k}">${l}</button>`
            ).join('')}
          </div>
          <a class="sec-link" data-nav href="${esc(urlFor('courses'))}"><span>全部课程</span>${icon('right', 'ico sm')}</a>
        </div>
        <div class="list-box">
          ${revList.map(r => {
            const c = courseOf(r.course);
            const starN = Math.round(r.ratings?.[0] || c.rating || 5);
            const starsHtml = '★'.repeat(starN) + (starN < 5 ? `<span class="e">${'★'.repeat(5 - starN)}</span>` : '');
            const excerpt = (r.sections?.[0] || r.body || '').replace(/^#+\s*/gm, '');
            const votedUp = state.votes[r.id] === 'up';
            return `<article class="review-item">
              <div class="r-head">
                <a class="r-link" data-nav href="${esc(urlFor('detail', { course: c.id }))}"><b>${esc(c.name)}</b><span class="code">${c.id}</span></a>
                <span class="r-score"><span class="stars">${starsHtml}</span><strong>${(c.rating || 4.5).toFixed(1)}</strong></span>
              </div>
              <p class="r-body">${esc(excerpt)}</p>
              <div class="r-meta">
                ${(r.tags || []).map(([t, cls]) => `<span class="pill ${cls}">${esc(t)}</span>`).join('')}
                <span>${esc(r.author)}</span><span class="dot"></span><span>${esc(r.term)}</span><span class="dot"></span><span>${esc(r.teacher)}（参考）</span>
                <span class="vote-group" data-review="${r.id}">
                  <button type="button" class="vote-btn ${votedUp ? 'voted' : ''}" data-act="vote" data-value="up">${icon('like', 'ico sm')}<span>${r.up + (votedUp ? 1 : 0)}</span></button>
                </span>
              </div>
            </article>`;
          }).join('')}
        </div>
      </section>

      <div class="side-col">
        <section aria-label="近期新增资料">
          <div class="sec-head">
            <h2>新增资料</h2>
            <a class="sec-link" data-nav href="${esc(urlFor('detail', { course: DEFAULT_ID, tab: 'files' }))}"><span>资料库</span>${icon('right', 'ico sm')}</a>
          </div>
          <div class="list-box">
            ${fileList.map(f => {
              const c = courseOf(f.course);
              const cls = f.type.toLowerCase();
              const dl = f.downloads + (state.downloads[f.id] || 0);
              return `<a class="file-row" data-nav href="${esc(urlFor('detail', { course: c.id, tab: 'files' }))}">
                <span class="ft ${cls}">${f.type}</span>
                <div class="f-main"><b>${esc(f.title)}</b><small>${esc(c.name)} · ${esc(f.size)}</small></div>
                <span class="f-dl">${icon(f.type === 'LINK' ? 'external' : 'download', 'ico sm')}<span>${dl}</span></span>
              </a>`;
            }).join('')}
          </div>
        </section>

        <aside class="charter">
          <div class="charter-title"><b>平台原则与投稿说明</b><span>先审后发</span></div>
          <ul>
            <li><strong>以课程为唯一主体</strong>：教师仅作修读背景参考，点击查看其开设课程，绝不设教师个人评分。</li>
            <li><strong>署名可控、后台可溯源</strong>：公开署名过审可核发投稿奖品；选择匿名则前台剥离身份并放弃奖品。</li>
            <li><strong>资料隐私把关</strong>：上传笔记与练习前请抹除个人姓名与学号水印，经编委会核查后上架。</li>
          </ul>
        </aside>
      </div>
    </div>

    <section class="section-block" aria-label="近期热门课程">
      <div class="sec-head">
        <h2>近期热门课程</h2>
        <span class="sec-sub">近 30 天高关注课程 · 点击行进入课程详情与五维评价</span>
        <a class="sec-link" data-nav href="${esc(urlFor('courses'))}"><span>全部课程</span>${icon('right', 'ico sm')}</a>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>课程</th><th>开课院系</th><th class="num">学分</th><th>推荐程度</th><th>压力参考</th><th class="num">评价</th><th class="num">资料</th></tr>
          </thead>
          <tbody>
            ${hotCourses.map(c => {
              const pct = Math.round(((c.rating || 0) / 5) * 100);
              const shortDept = c.dept === COLLEGE ? '生仪学院' : c.dept;
              return `<tr class="clickable" data-row-href="${esc(urlFor('detail', { course: c.id }))}">
                <td><span class="code">${c.id}</span><span class="t-course">${esc(c.name)}</span></td>
                <td style="color:var(--ink-2)">${esc(shortDept)}</td>
                <td class="num">${c.credit.toFixed(1)}</td>
                <td><span class="rbar"><i style="--w:${pct}%"></i>${c.rating.toFixed(1)}</span></td>
                <td><span class="pill ${c.pressure[1]}">${esc(c.pressure[0])}</span></td>
                <td class="num">${totalReviews(c)}</td>
                <td class="num">${totalFiles(c)}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

/* ============ View 3: All Courses ============ */
function courseCard(c, inPlan = false) {
  const yearNum = Number(state.year);
  const adj = inPlan && yearNum >= 2025 && c.id === '21190210';
  const sem = adj ? '大三秋冬' : c.semester;
  return `<a class="course-card" data-nav href="${esc(urlFor('detail', { course: c.id }))}">
    <div>
      <div class="row between">
        <span class="code">${c.id}</span>
        ${c.rating ? `<span class="pill amber">★ ${c.rating.toFixed(1)}</span>` : '<span class="pill">样本 &lt; 4</span>'}
      </div>
      <h3>${esc(c.name)}</h3>
    </div>
    <div class="row" style="gap:6px">
      ${inPlan ? pill(sem, 'blue') : pill(c.dept === COLLEGE ? '生仪学院' : c.dept, 'blue')}
      <span class="pill">${c.credit} 学分</span>
      ${adj ? pill('25级起调整', 'orange') : `<span class="pill ${c.pressure[1]}">${esc(c.pressure[0])}</span>`}
    </div>
    <div class="course-card-foot">
      <span>${totalReviews(c)} 篇评价</span>
      <span>${totalFiles(c)} 份资料</span>
      <span class="ico-end">${icon('right', 'ico sm')}</span>
    </div>
  </a>`;
}

const courseMatches = c => {
  const q = state.query.trim().toLowerCase();
  return [c.id, c.name, c.dept, ...c.teachers, ...c.sites].some(v => v.toLowerCase().includes(q))
    && (!state.dept || c.dept === state.dept)
    && (!state.credit || String(c.credit) === state.credit)
    && (!state.campus || c.sites.includes(state.campus))
    && (!state.hasReviews || totalReviews(c) > 0)
    && (!state.hasFiles || totalFiles(c) > 0);
};

function courseResults() {
  const found = courses.filter(courseMatches);
  const filtered = state.query.trim() || state.dept || state.credit || state.campus || state.hasReviews || state.hasFiles;
  const visible = filtered || state.expandPool ? found : found.slice(0, 9);

  const listHtml = !visible.length
    ? '<div class="card empty">没有符合条件的课程，试试更换关键词或清除筛选。</div>'
    : state.layout === 'grid'
      ? `<div class="course-grid">${visible.map(c => courseCard(c)).join('')}</div>`
      : `<div class="table-wrap"><table>
          <thead><tr><th>课程</th><th>开课院系</th><th>校区</th><th class="num">学分</th><th>推荐程度</th><th class="num">评价</th><th class="num">资料</th></tr></thead>
          <tbody>${visible.map(c => `<tr class="clickable" data-row-href="${esc(urlFor('detail', { course: c.id }))}">
            <td><span class="code">${c.id}</span><span class="t-course">${esc(c.name)}</span></td>
            <td style="color:var(--ink-2)">${esc(c.dept === COLLEGE ? '生仪学院' : c.dept)}</td>
            <td style="color:var(--muted)">${esc(c.sites.join(' / '))}</td>
            <td class="num">${c.credit.toFixed(1)}</td>
            <td>${c.rating ? `<span class="rbar"><i style="--w:${Math.round((c.rating / 5) * 100)}%"></i>${c.rating.toFixed(1)}</span>` : '<span class="hint">样本 &lt; 4</span>'}</td>
            <td class="num">${totalReviews(c)}</td>
            <td class="num">${totalFiles(c)}</td>
          </tr>`).join('')}</tbody>
        </table></div>`;

  return `<div class="row between" style="margin:16px 0 12px">
    <span class="hint">共检索到 <strong style="color:var(--ink)">${found.length}</strong> 门课程${visible.length < found.length ? `（当前显示前 ${visible.length} 门）` : ''}</span>
    ${filtered ? btn('清除筛选', 'clear-filters') : ''}
  </div>
  ${listHtml}
  ${visible.length < found.length ? `<div class="row" style="margin-top:14px">${btn(`显示其余 ${found.length - visible.length} 门课程`, 'expand-pool', '', 'soft', 'down')}</div>` : ''}`;
}

function coursesView() {
  const depts = [...new Set(courses.map(c => c.dept))];
  const credits = [...new Set(courses.map(c => c.credit))].sort((a, b) => a - b).map(c => [String(c), `${c} 学分`]);
  return `<div class="page-head">
    <div>
      <span class="kicker">PUBLIC COURSE POOL</span>
      <h1>全部课程</h1>
      <p>全校公共课程池按标准课程号唯一建档，跨院公共课共享同一主页、评价与资料库。</p>
    </div>
  </div>
  <section class="card filter-box" aria-label="多维筛选">
    ${field('关键词', `<input class="control" type="search" id="course-search" value="${esc(state.query)}" placeholder="课程号 / 课程名 / 教师 / 校区">`)}
    ${field('开课院系', selectEl('dept', [['', '全部院系'], ...depts], state.dept))}
    ${field('学分', selectEl('credit', [['', '不限学分'], ...credits], state.credit))}
    ${field('上课校区', selectEl('campus', [['', '全部校区'], ...CAMPUSES], state.campus))}
    <div class="filter-foot">
      <div class="row" style="gap:16px">
        <label class="switch"><input name="hasReviews" type="checkbox" ${state.hasReviews ? 'checked' : ''}><span>仅看有评价</span></label>
        <label class="switch"><input name="hasFiles" type="checkbox" ${state.hasFiles ? 'checked' : ''}><span>仅看有学习资料</span></label>
      </div>
      <div class="seg" aria-label="视图切换">
        <button type="button" class="${state.layout === 'grid' ? 'active' : ''}" data-act="layout" data-value="grid">${icon('grid', 'ico sm')}网格</button>
        <button type="button" class="${state.layout === 'list' ? 'active' : ''}" data-act="layout" data-value="list">${icon('list', 'ico sm')}列表</button>
      </div>
    </div>
  </section>
  <div id="course-results" aria-live="polite">${courseResults()}</div>`;
}

/* ============ View 4: Curriculum Tree ============ */
function curriculumView() {
  const imported = state.mappings[`${state.college}/${state.year}`];
  const display = imported || (state.college === COLLEGE ? courses : []);
  const yearNum = Number(state.year);

  return `<div class="page-head">
    <div>
      <span class="kicker">CURRICULUM TREE · 2021–2026</span>
      <h1>培养方案</h1>
      <p>按学院与入学年级版本浏览培养模块，所有课程卡片直接链接至全校公共课程档案。</p>
    </div>
  </div>
  <div class="stack">
    <section class="card chooser-bar">
      ${field('选择学院', selectEl('college', COLLEGES.map((c, i) => [c, i ? `${c}（二期拓展）` : c]), state.college))}
      <div class="field">
        <span class="lbl">入学年级版本</span>
        <div class="seg">
          ${['2021', '2022', '2023', '2024', '2025', '2026'].map(y =>
            `<button type="button" class="${y === state.year ? 'active' : ''}" data-act="year" data-value="${y}">${y}级</button>`
          ).join('')}
        </div>
      </div>
    </section>
    ${notice(imported
      ? `正在查看 ${state.college} ${state.year} 级本地导入培养方案。`
      : state.college !== COLLEGE
        ? `${state.college} ${state.year} 级为二期扩展预留，可在管理后台导入 Excel 映射表后即刻启用。`
        : yearNum >= 2025
          ? `当前查看生仪学院 ${state.year} 级培养方案：「医学图像处理」自 2025 级起修读学期调整为大三秋冬，请注意核对。`
          : `当前查看生仪学院 ${state.year} 级培养方案，建议同步对照教务系统毕业学分要求。`, yearNum >= 2025 && state.college === COLLEGE ? 'warm' : '', 'tree')}
    ${display.length ? MODULE_NAMES.map((name, idx) => {
      const list = display.filter(c => c.module === idx);
      return `<details class="module-details" data-module="${idx}" ${state.modules.has(idx) ? 'open' : ''}>
        <summary>
          <span class="mod-num">模块 ${String(idx + 1).padStart(2, '0')}</span>
          <h2>${name}</h2>
          <span class="pill">${list.length} 门代表课程</span>
          ${icon('down', 'ico chev')}
        </summary>
        <div class="module-body">
          ${list.length ? `<div class="course-grid">${list.map(c => courseCard(c, true)).join('')}</div>` : '<div class="empty">本模块暂未收录课程。</div>'}
        </div>
      </details>`;
    }).join('') : '<div class="card empty">该学院与年级暂未导入培养方案映射表。</div>'}
  </div>`;
}

/* ============ View 5: Course Detail ============ */
function metricRowHtml(idx, extraReviews) {
  const [name, , seed, base, kind] = METRICS[idx];
  const dist = [...base];
  let sum = base.reduce((acc, n, i) => acc + n * (i + 1), 0);
  let total = base.reduce((a, b) => a + b, 0);
  for (const r of extraReviews) {
    const v = Number(r.ratings?.[idx]);
    if (v >= 1 && v <= 5) { dist[v - 1]++; sum += v; total++; }
  }
  const avg = total ? sum / total : seed;
  const pct = Math.round((avg / 5) * 100);
  const tone = kind === 'value' ? { cls: 'amber', label: '正向价值', color: 'var(--amber)' } : pressureTone(avg);

  return `<div class="metric-row">
    <div class="metric-top">
      <span class="metric-name">${name}<span class="metric-type">· ${tone.label}</span></span>
      <span class="metric-val" style="color:${tone.color}">${avg.toFixed(1)} <span style="font-weight:400;color:var(--faint);font-size:11.5px">/ 5.0</span></span>
    </div>
    <div class="bar-track"><div class="bar-fill ${tone.cls}" style="width:${pct}%"></div></div>
    <div class="dist-row">
      <span>1★:${dist[0]} · 2★:${dist[1]} · 3★:${dist[2]} · 4★:${dist[3]} · 5★:${dist[4]}</span>
      <span>N=${total}</span>
    </div>
  </div>`;
}

function voteButtons(review) {
  const cur = state.votes[review.id];
  const up = review.up + (cur === 'up' ? 1 : 0);
  const down = review.down + (cur === 'down' ? 1 : 0);
  return `<button type="button" class="vote-btn ${cur === 'up' ? 'voted' : ''}" data-act="vote" data-value="up">${icon('like', 'ico sm')}<span>赞同 ${up}</span></button>
    <button type="button" class="vote-btn ${cur === 'down' ? 'voted-down' : ''}" data-act="vote" data-value="down">${icon('dislike', 'ico sm')}<span>反对 ${down}</span></button>`;
}

function detailView() {
  const c = courseOf(state.course);
  const isCircuit = c.id === DEFAULT_ID;
  const matching = reviewsAll().filter(r => r.course === c.id);
  const extraNew = matching.filter(r => !sampleReviews.includes(r));
  const files = publishedFiles().filter(f => f.course === c.id);

  const metricsPanel = c.reviews < 4
    ? `<div class="notice warm" style="margin-top:12px">${icon('shield')}<div><strong>小样本保护已触发（有效打分 N = ${c.reviews} &lt; 4）</strong><br/>为防小班课程反推匿名作者身份，有效样本少于 4 条时暂不展示五维量化均值。</div></div>`
    : isCircuit
      ? `<div class="metric-list">${[0, 4, 1, 2, 3].map(i => metricRowHtml(i, extraNew)).join('')}</div>`
      : `<div class="empty" style="padding:26px 12px">本课程综合推荐度 <strong>${c.rating.toFixed(1)}</strong>（${totalReviews(c)} 篇评价）。可在「电路与模拟电子技术 (21120430)」查看完整五维分布柱图演示。</div>`;

  let tabBody = '';
  if (state.detailTab === 'reviews') {
    const termsUsed = [...new Set(matching.map(r => r.term))];
    const teachersUsed = [...new Set(matching.map(r => r.teacher))];
    const filtered = matching
      .filter(r => (!state.reviewTerm || r.term === state.reviewTerm) && (!state.reviewTeacher || r.teacher === state.reviewTeacher))
      .sort((a, b) => state.reviewSort === 'newest' ? b.date.localeCompare(a.date) : (b.up - b.down) - (a.up - a.down));

    tabBody = `<div class="row between" style="margin:14px 0 12px">
      <div class="row">
        <div style="width:170px">${selectEl('reviewTerm', [['', '全部修读学期'], ...termsUsed], state.reviewTerm)}</div>
        <div style="width:140px">${selectEl('reviewTeacher', [['', '全部任课教师'], ...teachersUsed], state.reviewTeacher)}</div>
      </div>
      <div style="width:140px">${selectEl('reviewSort', [['likes', '按高赞优先'], ['newest', '按最新发布']], state.reviewSort)}</div>
    </div>
    <div class="list-box">
      ${filtered.length ? filtered.map(r => {
        const prose = r.sections
          ? r.sections.map((s, i) => `<h3>${REVIEW_SECTIONS[i]}</h3><p>${esc(s)}</p>`).join('')
          : renderMarkdown(r.body);
        const atts = (r.attachments || []).map(attachment).filter(Boolean);
        return `<article class="full-review">
          <div class="row between">
            <div class="row" style="gap:8px">
              <strong>${esc(r.author)}</strong>
              <span class="pill">${esc(r.term)}</span>
              <span class="pill blue">${esc(r.teacher)}（参考）</span>
              ${r.role ? `<span class="pill">${esc(r.role)}</span>` : ''}
              ${r.grade && r.grade !== '不公开' ? `<span class="pill amber">成绩 ${esc(r.grade)}</span>` : ''}
              <span class="pill">${esc(r.source)}</span>
            </div>
            <span class="code">${esc(r.date)}</span>
          </div>
          <div class="prose">${prose}</div>
          ${atts.length ? `<div class="row" style="margin-top:12px">${atts.map(f => btn(f.title, 'resource', f.id, 'soft', f.type === 'LINK' ? 'link' : 'clip')).join('')}</div>` : ''}
          <div class="row between" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line-soft)">
            <div class="row" style="gap:6px">${(r.tags || []).map(([t, cls]) => `<span class="pill ${cls}">${esc(t)}</span>`).join('')}</div>
            <div class="vote-group" data-review="${r.id}">${voteButtons(r)}</div>
          </div>
        </article>`;
      }).join('') : '<div class="empty">暂无符合条件的课程评价，欢迎分享你的修读经验。</div>'}
    </div>`;
  } else {
    const shown = state.category ? files.filter(f => f.category === state.category) : files;
    tabBody = `<div class="row" style="margin:14px 0 12px;gap:6px">
      ${CATEGORIES.map((cat, i) => `<button type="button" class="tab-pill ${state.category === i ? 'active' : ''}" data-act="file-category" data-value="${i}">${cat}</button>`).join('')}
    </div>
    <div class="list-box">
      ${shown.length ? shown.map(f => {
        const dl = f.downloads + (state.downloads[f.id] || 0);
        return `<button type="button" class="file-row" data-act="resource" data-value="${esc(f.id)}">
          <span class="ft ${f.type.toLowerCase()}">${f.type}</span>
          <div class="f-main"><b>${esc(f.title)}</b><small>${CATEGORIES[f.category] || '资料'} · ${esc(f.author)} · ${esc(f.size)}</small></div>
          <span class="f-dl">${icon(f.type === 'LINK' ? 'external' : 'download', 'ico sm')}<span>${dl} 次</span></span>
        </button>`;
      }).join('') : '<div class="empty">该分类下暂无学习资料。</div>'}
    </div>`;
  }

  return `<div class="stack">
    <div class="detail-top">
      <section class="card pad">
        <span class="kicker">COURSE ARCHIVE / ${c.id}</span>
        <h1 style="font-family:var(--serif);font-size:23px;line-height:1.3">${esc(c.name)}</h1>
        <div class="row" style="margin-top:10px;gap:6px">
          ${pill(isCircuit ? '生仪 21–26 级 · 专业基础 B' : MODULE_NAMES[c.module], 'blue')}
          ${pill(c.dept)}
        </div>
        <div class="facts-strip">
          <div><small>学分</small><strong class="mono">${c.credit}</strong></div>
          <div><small>建议学期</small><strong>${c.semester}</strong></div>
          <div><small>上课校区</small><strong>${c.sites.join(' / ')}</strong></div>
        </div>
        <div style="margin-bottom:14px">
          <div class="row between" style="margin-bottom:8px">
            <strong style="font-size:13px">历任任课教师</strong>
            <span class="hint">仅作修读背景参考，不设教师个人评分</span>
          </div>
          <div class="row" style="gap:8px">
            ${c.teachers.map(t => `<a class="teacher-chip" data-nav href="${esc(urlFor('teacher', { teacher: t }))}">${icon('user', 'ico sm')}<span>${esc(t)}</span>${icon('arrowUpRight', 'ico sm')}</a>`).join('')}
          </div>
        </div>
        <div class="row" style="padding-top:12px;border-top:1px solid var(--line-soft)">
          <a class="btn primary" data-nav href="${esc(urlFor('submit', { course: c.id, mode: 'review' }))}">${icon('plus', 'ico sm')}<span>写课程评价</span></a>
          <a class="btn" data-nav href="${esc(urlFor('submit', { course: c.id, mode: 'files' }))}">${icon('upload', 'ico sm')}<span>上传学习资料</span></a>
        </div>
      </section>

      <section class="card pad">
        <div class="row between">
          <h2 style="font-family:var(--serif);font-size:16.5px">五维量化评价</h2>
          ${pill(`有效样本 N=${totalReviews(c)}`, 'blue')}
        </div>
        <p class="hint" style="margin-top:4px">1–5 分独立统计（支持不评价）· 难度与工作量等描述性指标不计入推荐程度</p>
        ${metricsPanel}
      </section>
    </div>

    ${isCircuit ? `<section class="card bridge-strip" aria-label="课程先修衔接">
      ${pill('← 建议先修：微积分(甲)II、大学物理(甲)', 'mint')}
      ${pill('→ 后续关联：数字电路分析与设计、生物医学传感器、医学电子学', 'blue')}
    </section>` : ''}

    <div>
      <div class="tabs" role="tablist">
        <button type="button" class="tab ${state.detailTab === 'reviews' ? 'active' : ''}" data-act="detail-tab" data-value="reviews">课程评价与学习经验 <span class="count">(${totalReviews(c)})</span></button>
        <button type="button" class="tab ${state.detailTab === 'files' ? 'active' : ''}" data-act="detail-tab" data-value="files">学习资料库 <span class="count">(${totalFiles(c)})</span></button>
      </div>
      ${tabBody}
    </div>
  </div>`;
}

/* ============ View 6: Teacher Courses ============ */
function teacherView() {
  const list = courses.filter(c => c.teachers.includes(state.teacher));
  const dept = list.find(c => c.dept === COLLEGE)?.dept || list[0]?.dept || '院系待补充';
  return `<div class="stack">
    <section class="card pad">
      <span class="kicker">INSTRUCTOR COURSE INDEX</span>
      <div class="row between" style="margin-bottom:14px">
        <div>
          <h1 style="font-family:var(--serif);font-size:24px">${esc(state.teacher)}</h1>
          <div class="row" style="margin-top:8px;gap:6px">${pill(dept, 'blue')}${pill(`共关联开设 ${list.length} 门课程`)}</div>
        </div>
      </div>
      ${notice('本平台坚持以课程为唯一评价主体，严禁针对教师个人设置打分或评论区；下方仅客观列出该教师参与授课的课程入口。', '', 'shield')}
    </section>
    <div>
      <div class="sec-head"><h2>名下关联课程</h2><span class="sec-sub">点击课程卡片查看对应课程的五维评价与学习资料</span></div>
      ${list.length ? `<div class="course-grid">${list.map(c => courseCard(c)).join('')}</div>` : '<div class="card empty">暂无该教师的关联课程。</div>'}
    </div>
  </div>`;
}

/* ============ View 7: Submit ============ */
const radioGroup = (name, label, choices, active) => `<fieldset><legend>${label}</legend><div class="row" style="gap:8px">${choices.map(([val, txt]) =>
  `<label class="radio-chip"><input type="radio" name="${name}" value="${esc(val)}" ${val === active ? 'checked' : ''}>${esc(txt)}</label>`
).join('')}</div></fieldset>`;
const inputDraft = (name, placeholder = '', extra = '') => `<input class="control" name="${name}" value="${esc(state.draft[name])}" placeholder="${esc(placeholder)}" ${extra}>`;
const courseOptions = () => courses.map(c => [c.id, `${c.id} / ${c.name}`]);
const fileDrop = (key, title, copy, accept, multiple = true) => `<div class="drop" data-drop="${key}">
  ${icon(key === 'import' ? 'tree' : 'upload')}<strong>${title}</strong><p class="hint">${copy}</p>
  <input id="upload-${key}" type="file" data-upload="${key}" accept="${accept}" ${multiple ? 'multiple' : ''} hidden>
  ${btn('选择本地文件', 'pick-file', key, 'soft', 'folder')}
</div>`;
const tokenFiles = (key, files) => files.map((f, i) => `<span class="pill blue">${esc(f.name)}<button type="button" class="icon-btn" style="width:18px;height:18px" data-act="remove-file" data-value="${i}" data-file-group="${key}" aria-label="移除">${icon('close', 'ico sm')}</button></span>`).join('');

function submitView() {
  const isReview = state.submitMode === 'review';
  const course = courseMap.get(state.draft.course);
  const courseLabel = course ? `${course.id} / ${course.name}` : state.draft.course;
  const teacherList = [...new Set([...(course?.teachers || []), ...courses.flatMap(c => c.teachers), '多人授课', '未知'])];

  return `<div class="page-head">
    <div>
      <span class="kicker">CONTRIBUTE · 2026 EDITION</span>
      <h1>课程投稿与资料上传</h1>
      <p>对齐《生仪摘星手册》统一规范，支持一键填入引导模板；所有投稿先审后发。</p>
    </div>
    <div class="seg" aria-label="投稿模式">
      <button type="button" class="${isReview ? 'active' : ''}" data-act="submit-mode" data-value="review">${icon('edit', 'ico sm')}撰写课程评价（可附带资料）</button>
      <button type="button" class="${!isReview ? 'active' : ''}" data-act="submit-mode" data-value="files">${icon('upload', 'ico sm')}仅上传学习资料（免写评价）</button>
    </div>
  </div>
  <form class="stack" id="submit-form">
    <section class="card pad stack">
      <h2 style="font-family:var(--serif);font-size:16.5px">一、投稿基本信息</h2>
      <div class="form-grid">
        ${field('关联课程（必填）', `<input class="control" id="submit-course" name="course" list="course-options" required autocomplete="off" placeholder="搜索课程号或课程名" value="${esc(courseLabel)}"><datalist id="course-options">${courseOptions().map(([id, l]) => `<option value="${esc(l)}">${esc(id)}</option>`).join('')}</datalist>`, 'wide')}
        ${field('修读学年及学期（必填）', selectEl('term', [['', '请选择学期'], ...TERMS], state.draft.term, 'required'))}
        ${field('任课教师（建议填写）', `${inputDraft('teacher', '如 陈老师 / 李老师 / 未知', 'list="teacher-options"')}<datalist id="teacher-options">${teacherList.map(t => `<option value="${esc(t)}"></option>`).join('')}</datalist><span class="hint">仅作修读背景参考，不对教师个人评分。</span>`)}
        ${field('教学班（选填）', inputDraft('classroom', '如 001 班'))}
        ${field('上课校区（选填）', selectEl('site', [['', '请选择校区'], ...CAMPUSES], state.draft.site))}
        ${field('修读身份（选填）', selectEl('role', [['', '请选择身份'], '专业必修', '专业选修', '跨专业选修', '辅修', '通识选修'], state.draft.role))}
        ${field('最终成绩（选填）', inputDraft('grade', '如 92 / A / 90-94 / 不公开'))}
      </div>
      ${radioGroup('source', '稿件来源（必填）', [['原创', '原创'], ['CC98 转载', 'CC98 授权转载'], ['其他授权转载', '其他授权转载']], state.draft.source)}
      <div class="form-grid" id="source-fields" ${state.draft.source === '原创' ? 'hidden' : ''}>
        ${field('原帖链接', inputDraft('originalLink', 'https://', `type="url" ${state.draft.source === '原创' ? 'disabled' : ''}`), 'wide')}
        ${field('原作者署名', inputDraft('originalAuthor', '填写获授权的署名', state.draft.source === '原创' ? 'disabled' : ''))}
      </div>
      ${radioGroup('signature', '前台署名方式（必填）', [['nick', '显示昵称（过审可核发奖品）'], ['anon', '匿名发布（隐藏身份并放弃奖品）']], state.draft.signature)}
      ${notice('平台实行校内实名登录，后台可溯源提交学号以保障内容安全；选择「匿名发布」时接口返回前物理剥离身份，同时视为放弃本次投稿奖品。', 'warm', 'shield')}
      <div id="nick-field" ${state.draft.signature === 'anon' ? 'hidden' : ''}>${field('前台显示昵称', inputDraft('nick', '输入你想在前台展示的昵称', `maxlength="24" ${state.draft.signature === 'anon' ? 'disabled' : ''}`))}</div>
    </section>

    ${isReview ? `<section class="card pad">
      <div class="row between" style="margin-bottom:6px">
        <h2 style="font-family:var(--serif);font-size:16.5px">二、五维量化评价</h2>
        <span class="hint">每项均允许选择「不评价」</span>
      </div>
      ${METRICS.map(([name, labels], i) => {
        const opts = [...labels.map((l, idx) => [String(idx + 1), `${idx + 1} ${l}`]), ['', '不评价']];
        return `<fieldset class="score-row"><legend>${name}</legend><div class="row" style="gap:7px">${opts.map(([k, l]) =>
          `<label class="radio-chip"><input type="radio" name="rating-${i}" value="${k}" ${state.ratings[i] === k ? 'checked' : ''}>${l}</label>`
        ).join('')}</div></fieldset>`;
      }).join('')}
    </section>` : ''}

    <section class="card pad stack">
      <div class="row between">
        <h2 style="font-family:var(--serif);font-size:16.5px">${isReview ? '三、弹性引导正文与附件' : '二、上传课程学习资料'}</h2>
        ${isReview ? btn('一键填入参考模板', 'template', '', 'soft', 'edit') : ''}
      </div>
      ${isReview ? `${field('评价正文（支持 Markdown）', `<textarea class="control" name="body" rows="9" required placeholder="点击右上角「一键填入参考模板」可快速展开 8 节引导标题，也可自由撰写短评。">${esc(state.draft.body)}</textarea>`)}
      <details class="preview-details"><summary>实时 Markdown 预览</summary><div class="prose" id="draft-preview">${renderMarkdown(state.draft.body)}</div></details>` : ''}
      ${field('资料分类', selectEl('category', CATEGORIES.slice(1, 5), state.draft.category))}
      <div>
        ${fileDrop('submit', '拖拽学习资料到此处上传', '支持 PDF / ZIP / 图片。上传前请务必抹除个人姓名、学号等隐私水印。', '.pdf,.zip,.png,.jpg,.jpeg,.webp,.gif')}
        <div class="file-tokens" id="submit-files">${tokenFiles('submit', state.submitFiles)}</div>
      </div>
      ${field('CC98 相关帖子链接（选填）', inputDraft('cc98', 'https://www.cc98.org/topic/...', 'type="url"'))}
    </section>

    <div class="row between">
      <span class="hint">本地原型提交后，稿件将直接进入「审核管理端」的待审核队列。</span>
      <button class="btn primary lg">${icon('check', 'ico sm')}<span>提交审核</span></button>
    </div>
  </form>`;
}

/* ============ View 8: Admin Console ============ */
function adminQueue() {
  const post = selectedPost();
  const files = post?.attachments.map(attachment).filter(Boolean) || [];
  const pdf = files.find(f => f.type === 'PDF') || files[0];
  const approved = Object.values(state.decisions).filter(d => d.status === 'approved').length;
  const returned = Object.values(state.decisions).filter(d => d.status === 'returned').length;

  return `<div class="row between">
    <div class="row" style="gap:8px">${pill(`待审核 ${pending().length}`, 'amber')}${pill(`已通过 ${approved}`, 'mint')}${pill(`已退回 ${returned}`, 'orange')}</div>
    ${btn('导出过审昵称发奖名单 (.xlsx)', 'export-awards', '', 'soft', 'download')}
  </div>
  <div class="queue-layout">
    <section class="card pad">
      <h2 style="font-family:var(--serif);font-size:15.5px;margin-bottom:12px">待审队列</h2>
      <div class="queue-list">
        ${pending().length ? pending().map(item => `
          <button type="button" class="queue-item ${item.id === post?.id ? 'active' : ''}" data-act="select-post" data-value="${item.id}">
            <strong>${esc(courseOf(item.course).name)}</strong>
            <small>${esc(item.author)} · ${item.mode === 'files' ? '资料投稿' : '课程评价'} · ${item.signature === 'nick' ? '可发奖' : '匿名'}</small>
          </button>
        `).join('') : '<p class="hint">当前没有待审核稿件。</p>'}
      </div>
    </section>

    ${post ? `<section class="card pad">
      <div class="row between" style="padding-bottom:12px;border-bottom:1px solid var(--line-soft)">
        <div>
          <span class="code">${post.course}</span>
          <h2 style="font-family:var(--serif);font-size:18px;margin-top:2px">${esc(courseOf(post.course).name)}</h2>
        </div>
        <div class="row" style="gap:6px">
          ${pill(`后台认证学号 ${post.account}`, 'blue')}
          ${pill(post.signature === 'nick' ? `昵称：${post.author} [需发奖]` : '匿名 [免发奖]', post.signature === 'nick' ? 'amber' : '')}
          ${pill(post.term)}
        </div>
      </div>
      <div class="workbench">
        <div>
          ${field('正文审核与在线微调（支持修正错别字）', `<textarea class="control" id="admin-body" rows="10" placeholder="纯资料投稿无正文">${esc(state.adminEdits[post.id] ?? post.body)}</textarea>`)}
        </div>
        <div class="watermark-box">
          <div class="row between"><strong style="font-size:13px">附件隐私水印在线核查</strong>${pill('免下载预览', 'blue')}</div>
          <div class="paper-sheet">
            <strong style="font-size:13px;color:var(--ink)">${esc(pdf?.title || '本篇投稿未附带文件')}</strong>
            <span class="hint">${pdf ? `${pdf.type} · ${pdf.size} · 请核查页眉页脚是否含姓名学号` : '纯文字评价'}</span>
            <div class="fake-line"></div>
            <div class="fake-line short"></div>
            <div class="fake-line"></div>
          </div>
          ${files.length ? `<div class="row" style="gap:6px">${files.map(f => btn(f.type === 'PDF' ? '预览 PDF 水印' : `查看 ${f.type}`, 'preview', f.id, 'soft', 'file')).join('')}</div>` : ''}
        </div>
      </div>
      <div class="row" style="padding-top:12px;border-top:1px solid var(--line-soft)">
        ${btn('通过并上线发布', 'approve', post.id, 'primary', 'check')}
        ${btn('退回修改', 'return', post.id, 'danger')}
      </div>
    </section>` : '<section class="card empty">全部待审核稿件已处理完毕。</section>'}
  </div>`;
}

function adminImports() {
  return `<div class="twocol">
    <section class="card pad stack">
      <h2 style="font-family:var(--serif);font-size:16.5px">培养方案 Excel 映射表导入</h2>
      <p class="hint">支持生仪 2021–2026 级及后续全校其他院系。按唯一课程号自动挂载至对应学院-年级模块树。</p>
      ${fileDrop('import', '拖拽培养方案映射表（.xlsx / .csv）', '列名包含：学院、年级、课程号、模块、建议修读学期', '.xlsx,.csv', false)}
      <div class="row between">${btn('下载映射表模板 (.xlsx)', 'mapping-template', '', 'soft', 'download')}<span class="hint">已本地导入 ${Object.keys(state.mappings).length} 个版本</span></div>
    </section>
    <section class="card pad stack">
      <h2 style="font-family:var(--serif);font-size:16.5px">单课多附件批量直传台</h2>
      <p class="hint">用于上线前集中批量入库历年 PDF 讲义与复习资料，直传对象存储并直接设为已发布。</p>
      ${field('目标课程', selectEl('batchCourse', courseOptions(), state.batchCourse))}
      <div>
        ${fileDrop('batch', '拖拽多份学习资料批量直传', '支持 PDF / ZIP / 图片，自动归档至选定课程', '.pdf,.zip,.png,.jpg,.jpeg,.webp,.gif')}
        <div class="file-tokens" id="batch-files">${tokenFiles('batch', state.batchFiles)}</div>
      </div>
      <div>${btn('批量入库并发布', 'batch-save', '', 'primary', 'upload')}</div>
    </section>
  </div>`;
}

function adminSettings() {
  const modes = ['内测白名单模式', '全校浙大统一认证强制登录', '公开目录模式'];
  return `<div class="twocol">
    <section class="card pad stack">
      <h2 style="font-family:var(--serif);font-size:16.5px">访问门禁策略切换</h2>
      ${radioGroup('access', '当前全站访问模式', modes.map(m => [m, m]), state.access)}
      <div class="notice">${icon('shield')}<div><strong>每日数据库异地自动备份</strong><br/>PostgreSQL 每日 03:00 自动加密压缩同步至独立云备份桶（保留 30 天日备 + 12 个月月备）。</div></div>
    </section>
    <section class="card pad stack">
      <h2 style="font-family:var(--serif);font-size:16.5px">管理员学号授权名单</h2>
      <div class="row" style="gap:8px">${state.admins.map(id => `<span class="pill blue">${esc(id)}<button type="button" class="icon-btn" style="width:18px;height:18px" data-act="remove-admin" data-value="${esc(id)}" aria-label="移除">${icon('close', 'ico sm')}</button></span>`).join('')}</div>
      <form id="add-admin" class="row" style="align-items:flex-end">
        <div style="flex:1">${field('新增管理员 10 位学号', '<input class="control" name="account" inputmode="numeric" pattern="[0-9]{10}" required placeholder="例如 3240100001">')}</div>
        <button class="btn primary">${icon('plus', 'ico sm')}<span>添加授权</span></button>
      </form>
    </section>
  </div>`;
}

function adminView() {
  return `<div class="page-head">
    <div>
      <span class="kicker">ADMIN CONSOLE</span>
      <h1>后台审核与运营管理端</h1>
      <p>实名溯源审核投稿、核查附件隐私水印、一键导出发奖名单及批量导入培养方案与资料。</p>
    </div>
  </div>
  <div class="stack">
    <div class="tabs">
      <button type="button" class="tab ${state.adminTab === 'queue' ? 'active' : ''}" data-act="admin-tab" data-value="queue">待审核工作台 <span class="count">(${pending().length})</span></button>
      <button type="button" class="tab ${state.adminTab === 'imports' ? 'active' : ''}" data-act="admin-tab" data-value="imports">培养方案与资料批量导入</button>
      <button type="button" class="tab ${state.adminTab === 'settings' ? 'active' : ''}" data-act="admin-tab" data-value="settings">系统与权限设置</button>
    </div>
    ${state.adminTab === 'queue' ? adminQueue() : state.adminTab === 'imports' ? adminImports() : adminSettings()}
  </div>`;
}

/* ============ Offline File / XLSX / PDF Utilities ============ */
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const crcTable = Uint32Array.from({ length: 256 }, (_, i) => {
  let c = i;
  for (let b = 0; b < 8; b++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  return c;
});

function zip(entries) {
  const pieces = [], central = [];
  let offset = 0, centralSize = 0;
  for (const [path, content] of entries) {
    const name = encoder.encode(path);
    const data = typeof content === 'string' ? encoder.encode(content) : content;
    let crc = 0xffffffff;
    for (const byte of data) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
    crc = (crc ^ 0xffffffff) >>> 0;
    const fields = (size, vals) => {
      const dv = new DataView(new ArrayBuffer(size));
      for (const [pos, val, wide] of vals) wide ? dv.setUint32(pos, val, true) : dv.setUint16(pos, val, true);
      return new Uint8Array(dv.buffer);
    };
    const header = fields(30, [[0, 0x04034b50, true], [4, 20], [6, 2048], [12, 33], [14, crc, true], [18, data.length, true], [22, data.length, true], [26, name.length]]);
    const dir = fields(46, [[0, 0x02014b50, true], [4, 20], [6, 20], [8, 2048], [14, 33], [16, crc, true], [20, data.length, true], [24, data.length, true], [28, name.length], [42, offset, true]]);
    pieces.push(header, name, data);
    central.push(dir, name);
    offset += header.length + name.length + data.length;
    centralSize += dir.length + name.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, entries.length, true);
  end.setUint16(10, entries.length, true);
  end.setUint32(12, centralSize, true);
  end.setUint32(16, offset, true);
  return new Blob([...pieces, ...central, end.buffer], { type: 'application/zip' });
}

function workbook(rows) {
  const ns = 'http://schemas.openxmlformats.org';
  const xml = s => esc(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  const cells = rows.map((row, i) => `<row r="${i + 1}">${row.map((cell, j) => `<c r="${String.fromCharCode(65 + j)}${i + 1}" t="inlineStr"><is><t xml:space="preserve">${xml(cell)}</t></is></c>`).join('')}</row>`).join('');
  return zip([
    ['[Content_Types].xml', `<Types xmlns="${ns}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`],
    ['_rels/.rels', `<Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${ns}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `<workbook xmlns="${ns}/spreadsheetml/2006/main" xmlns:r="${ns}/officeDocument/2006/relationships"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `<Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${ns}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`],
    ['xl/worksheets/sheet1.xml', `<worksheet xmlns="${ns}/spreadsheetml/2006/main"><sheetData>${cells}</sheetData></worksheet>`]
  ]);
}

function samplePdf(file, watermarked = false) {
  const labels = [
    ['ZJU COURSE GUIDE', 22, 660],
    ['Offline prototype / sample study resource', 14, 620],
    [`Course Code: ${file.course || DEFAULT_ID}`, 13, 580],
    ['1. Review DC bias point before small-signal AC equivalent modeling.', 12, 540],
    ['2. Verify feedback topology and port impedance formulas.', 12, 518]
  ];
  const printable = s => s.replace(/[^\x20-\x7e]/g, '').replace(/[\\()]/g, '\\$&');
  const contents = '0.0 0.25 0.53 rg\n' + labels.map(([l, sz, y]) => `BT /F1 ${sz} Tf 65 ${y} Td (${printable(l)}) Tj ET\n`).join('')
    + (watermarked ? '0.78 0.84 0.90 rg\nBT /F1 30 Tf 0.93 0.36 -0.36 0.93 105 310 Tm (PRIVACY CHECK) Tj ET\n' : '');
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${contents.length} >>\nstream\n${contents}endstream`
  ];
  let out = '%PDF-1.4\n';
  const offsets = objs.map((o, i) => { const off = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return off; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map(n => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new Blob([out], { type: 'application/pdf' });
}

function download(data, name) {
  const href = URL.createObjectURL(data);
  const a = document.createElement('a');
  a.href = href;
  a.download = plain(name);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 8000);
}

const sessionBlobs = new Map();
const typeFor = name => ({ pdf: 'PDF', zip: 'ZIP', png: 'IMG', jpg: 'IMG', jpeg: 'IMG', webp: 'IMG', gif: 'IMG' }[name.split('.').pop().toLowerCase()]);
const formatBytes = b => b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
const safeLink = (v, cc98Only = false) => {
  try {
    const u = new URL(v.trim());
    if (u.protocol !== 'https:') return '';
    if (cc98Only && u.hostname !== 'cc98.org' && !u.hostname.endsWith('.cc98.org')) return '';
    return u.href;
  } catch { return ''; }
};

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
}

let previewUrl = '';
function showDialog(title, body) {
  const d = $('#dialog');
  d.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${esc(title)}</h2><button type="button" class="icon-btn" data-act="close-dialog" aria-label="关闭">${icon('close', 'ico sm')}</button></div>${body}`;
  d.showModal();
}

function openResource(id, watermarked = false) {
  const f = attachment(id);
  if (!f) return toast('未找到该学习资料。');
  if (f.type === 'LINK') {
    const href = f.href || 'https://www.cc98.org/';
    showDialog(f.title, `<p class="hint" style="margin-bottom:14px">外部学习讨论链接（CC98 校内访问）</p><div class="row"><a class="btn primary" href="${esc(href)}" target="_blank" rel="noopener">${icon('external', 'ico sm')}<span>打开链接</span></a>${btn('关闭', 'close-dialog')}</div>`);
    return;
  }
  const blob = sessionBlobs.get(id) || (f.type === 'PDF' ? samplePdf(f, watermarked) : zip([['README.txt', `ZJU Course Guide sample archive for ${f.course}`]]));
  if (f.type === 'PDF') {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(blob);
    showDialog(f.title, `<iframe class="pdf-frame" src="${previewUrl}" title="${esc(f.title)}"></iframe><div class="row between"><span class="hint">离线样板 PDF 预览${watermarked ? '（隐私水印核查模式）' : ''}</span>${btn('关闭', 'close-dialog')}</div>`);
  } else {
    state.downloads[f.id] = (state.downloads[f.id] || 0) + 1;
    saveState('downloads', state.downloads);
    download(blob, f.title);
    toast(`已开始下载：${f.title}`);
  }
}

/* ============ Global Search Popover ============ */
function bindGlobalSearch() {
  const input = $('#globalSearchInput');
  const box = $('#globalSuggest');
  if (!input || !box) return;

  const update = () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { box.classList.remove('open'); return; }
    const hits = courses.filter(c =>
      c.id.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) ||
      c.dept.toLowerCase().includes(q) || c.teachers.some(t => t.toLowerCase().includes(q)) ||
      c.sites.some(s => s.toLowerCase().includes(q))
    ).slice(0, 7);
    box.innerHTML = `<div class="suggest-head"><span>找到 ${hits.length} 门匹配课程</span><span>回车进入课程目录</span></div>
      <div class="suggest-list">${hits.length ? hits.map(c => `
        <a class="suggest-row" data-nav href="${esc(urlFor('detail', { course: c.id }))}">
          <span class="suggest-code">${c.id}</span>
          <span class="suggest-name">${esc(c.name)}</span>
          <span class="suggest-meta"><span>${esc(c.teachers.join(' / '))}</span><span class="mono" style="color:${c.rating ? 'var(--amber)' : 'var(--muted)'}">${c.rating ? '★ ' + c.rating.toFixed(1) : '样本<4'}</span></span>
        </a>
      `).join('') : '<div class="empty" style="padding:14px">未找到匹配课程，按回车前往全部课程检索。</div>'}</div>`;
    box.classList.add('open');
  };

  input.addEventListener('input', update);
  input.addEventListener('focus', update);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      box.classList.remove('open');
      go(urlFor('courses', input.value.trim() ? { q: input.value.trim() } : {}));
    } else if (e.key === 'Escape') {
      box.classList.remove('open');
      input.blur();
    }
  });
}

/* ============ Router & Render ============ */
const views = { login: loginView, home: homeView, courses: coursesView, curriculum: curriculumView, detail: detailView, teacher: teacherView, submit: submitView, admin: adminView };

function render(resetScroll = false) {
  document.body.classList.toggle('clean', state.clean);
  switcher();
  const content = views[state.view]();
  $('#app').innerHTML = state.view === 'login' ? content : shell(content);
  document.title = `${VIEW_NAMES[state.view]} · ZJU 摘星课程导航`;
  bindGlobalSearch();
  if (resetScroll) window.scrollTo(0, 0);
}

function applyUrl(search, resetScroll) {
  const u = new URLSearchParams(search.replace(/^#/, ''));
  const next = u.get('view');
  state.view = validView(next) ? next : 'home';
  state.clean = u.get('clean') === '1';
  if (state.view === 'courses' && u.has('q')) state.query = u.get('q');
  if (state.view === 'detail') {
    state.course = courseOf(u.get('course')).id;
    state.detailTab = u.get('tab') === 'files' ? 'files' : 'reviews';
  }
  if (state.view === 'teacher') state.teacher = u.get('teacher') || '陈老师';
  if (state.view === 'submit') {
    if (courseMap.has(u.get('course'))) state.draft.course = u.get('course');
    if (u.has('mode')) state.submitMode = u.get('mode') === 'files' ? 'files' : 'review';
  }
  render(resetScroll);
}

function go(search, resetScroll = true, replace = false) {
  if (search !== currentRoute()) {
    try { history[replace ? 'replaceState' : 'pushState'](null, '', search); }
    catch { location.assign(search); return; }
  }
  applyUrl(search, resetScroll);
}

const today = () => new Date().toISOString().slice(0, 10);
const resolveCourse = v => {
  const t = v.trim();
  return courseMap.get(t.split(' / ')[0]) || courses.find(c => c.name === t);
};

function decidePost(id, status, reason = '') {
  const post = pending().find(p => p.id === id);
  if (!post) return;
  const body = plain(state.adminEdits[id] ?? post.body);
  if (status === 'approved' && post.mode === 'review' && !body.trim()) return toast('评价正文为空，请补充后再发布。');
  state.decisions[id] = { status, body, reason, date: today() };
  saveState('decisions', state.decisions);
  delete state.adminEdits[id];
  render(false);
  toast(status === 'approved' ? '投稿已通过并发布。' : '稿件已退回修改。');
}

const actions = {
  login() { go(urlFor('home')); toast('已通过校内统一身份认证演示。'); },
  logout() { go(urlFor('login')); toast('已退出校内登录。'); },
  'toggle-rail'() { $('#rail')?.classList.toggle('mobile-open'); },
  'send-code'() {
    const email = $('#email-form').elements.email;
    if (!email.reportValidity()) return;
    state.loginEmail = email.value;
    state.emailTarget = email.value.toLowerCase();
    state.emailCode = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
    $('#email-code').textContent = `演示验证码 ${state.emailCode}`;
    $('#email-form').elements.code.focus();
  },
  year(v) { state.year = v; render(false); },
  'home-module'(v) { state.homeModule = Number(v); render(false); },
  'home-filter'(v) { state.homeReviewFilter = v; render(false); },
  layout(v) { state.layout = v; render(false); },
  'expand-pool'() { state.expandPool = true; render(false); },
  'clear-filters'() { Object.assign(state, { query: '', dept: '', credit: '', campus: '', hasReviews: false, hasFiles: false }); render(false); },
  'detail-tab'(v) { go(urlFor('detail', { course: state.course, ...(v === 'files' ? { tab: 'files' } : {}) }), false); },
  'file-category'(v) { state.category = Number(v); render(false); },
  vote(val, el) {
    const box = el.closest('[data-review]');
    const id = box.dataset.review;
    if (state.votes[id] === val) delete state.votes[id]; else state.votes[id] = val;
    saveState('votes', state.votes);
    render(false);
  },
  resource(id) { openResource(id, false); },
  preview(id) { openResource(id, true); },
  'submit-mode'(mode) { go(urlFor('submit', { mode }), false, true); },
  template() {
    const ed = $('[name="body"]');
    state.draft.body = EDITOR_TEMPLATE;
    ed.value = EDITOR_TEMPLATE;
    $('#draft-preview').innerHTML = renderMarkdown(EDITOR_TEMPLATE);
    toast('已填入 8 节引导参考模板。');
  },
  'pick-file'(key) { $(`#upload-${key}`)?.click(); },
  'remove-file'(idx, el) {
    const key = el.dataset.fileGroup;
    state[`${key}Files`].splice(Number(idx), 1);
    $(`#${key}-files`).innerHTML = tokenFiles(key, state[`${key}Files`]);
  },
  'admin-tab'(v) { state.adminTab = v; render(false); },
  'select-post'(id) { state.adminSelected = id; render(false); },
  approve(id) { decidePost(id, 'approved'); },
  return(id) {
    showDialog('退回稿件修改', `<form class="stack" id="return-form" data-id="${esc(id)}">
      ${field('退回修改说明', '<textarea class="control" name="reason" rows="4" placeholder="例如：请抹除附件第 2 页的个人学号水印" required></textarea>')}
      <div class="row"><button class="btn primary">确认退回</button>${btn('取消', 'close-dialog')}</div>
    </form>`);
  },
  'export-awards'() {
    const map = new Map();
    for (const p of publishedPosts()) {
      if (p.signature !== 'nick') continue;
      const k = `${p.account}|${p.author}`;
      const row = map.get(k) || [p.account, p.author, 0];
      row[2]++;
      map.set(k, row);
    }
    download(workbook([['认证学号', '昵称', '过审篇数'], ...map.values()]), '摘星_过审昵称发奖名单.xlsx');
    toast(`已导出 ${map.size} 条过审昵称发奖记录。`);
  },
  'mapping-template'() {
    download(workbook([['学院', '年级', '课程号', '模块', '建议修读学期'], [COLLEGE, '2026', DEFAULT_ID, MODULE_NAMES[2], '大二秋冬']]), '摘星_培养方案映射表模板.xlsx');
    toast('培养方案映射表模板已下载。');
  },
  'batch-save'() {
    if (!state.batchFiles.length) return toast('请先选择需要批量入库的附件。');
    const c = state.batchCourse;
    for (const f of state.batchFiles) {
      const id = `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      sessionBlobs.set(id, f);
      state.batchResources.push({ id, course: c, category: 2, type: typeFor(f.name) || 'PDF', title: f.name, size: formatBytes(f.size), author: '后台批量导入', downloads: 0, term: TERMS[2] });
    }
    const n = state.batchFiles.length;
    state.batchFiles = [];
    saveState('batchResources', state.batchResources);
    render(false);
    toast(`已将 ${n} 份资料入库至《${courseOf(c).name}》。`);
  },
  'remove-admin'(id) {
    state.admins = state.admins.filter(a => a !== id);
    saveState('admins', state.admins);
    render(false);
    toast(`已移除 ${id} 的演示授权。`);
  },
  'close-dialog'() { $('#dialog').close(); }
};

document.addEventListener('click', e => {
  if (!e.target.closest('#globalSearchBox')) $('#globalSuggest')?.classList.remove('open');
  const nav = e.target.closest('a[data-nav]');
  if (nav && e.button === 0 && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    go(nav.getAttribute('href'));
    return;
  }
  const act = e.target.closest('button[data-act]');
  if (act) {
    actions[act.dataset.act]?.(act.dataset.value, act);
    return;
  }
  const row = e.target.closest('tr[data-row-href]');
  if (row) go(row.dataset.rowHref);
});

document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'course-search') {
    state.query = t.value;
    $('#course-results').innerHTML = courseResults();
  }
  if (t.id === 'admin-body' && selectedPost()) state.adminEdits[selectedPost().id] = t.value;
  if (t.form?.id === 'submit-form') {
    if (Object.hasOwn(state.draft, t.name) && t.type !== 'radio') {
      state.draft[t.name] = t.name === 'course' ? resolveCourse(t.value)?.id || t.value : t.value;
    }
    if (t.name === 'body') $('#draft-preview').innerHTML = renderMarkdown(t.value);
  }
});

document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.upload) {
    const key = t.dataset.upload;
    const files = Array.from(t.files);
    if (key === 'import') {
      state.mappings[`${COLLEGE}/${state.year}`] = courses;
      saveState('mappings', state.mappings);
      render(false);
      toast(`已演示导入 ${files[0]?.name || '映射表'}。`);
    } else {
      const valid = files.filter(f => typeFor(f.name));
      state[`${key}Files`].push(...valid);
      $(`#${key}-files`).innerHTML = tokenFiles(key, state[`${key}Files`]);
    }
    t.value = '';
    return;
  }
  if (t.form?.id === 'submit-form') {
    if (t.name.startsWith('rating-')) state.ratings[Number(t.name.slice(7))] = t.value;
    if (t.name === 'source' || t.name === 'signature') {
      state.draft[t.name] = t.value;
      const sf = $('#source-fields');
      const nf = $('#nick-field');
      sf.hidden = state.draft.source === '原创';
      nf.hidden = state.draft.signature === 'anon';
      $('input[name="originalLink"]').disabled = sf.hidden;
      $('input[name="originalAuthor"]').disabled = sf.hidden;
      $('input[name="nick"]').disabled = nf.hidden;
    }
    return;
  }
  if (['dept', 'credit', 'campus', 'hasReviews', 'hasFiles', 'college', 'reviewTerm', 'reviewTeacher', 'reviewSort', 'batchCourse', 'access'].includes(t.name)) {
    state[t.name] = t.type === 'checkbox' ? t.checked : t.value;
    if (t.name === 'access') { saveState('access', state.access); toast(`门禁模式已切换为：${state.access}`); }
    if (state.view === 'courses') $('#course-results').innerHTML = courseResults();
    else if (t.name !== 'batchCourse' && t.name !== 'access') render(false);
  }
});

document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  if (f.id === 'email-form') {
    if (!state.emailCode || f.elements.code.value !== state.emailCode) return toast('请先发送并填写正确的 6 位演示验证码。');
    actions.login();
  }
  if (f.id === 'submit-form') {
    const course = resolveCourse(f.elements.course.value);
    if (!course) return toast('请选择一门已建档课程。');
    const isReview = state.submitMode === 'review';
    const id = `p-${Date.now()}`;
    const resources = state.submitFiles.map((file, idx) => {
      const rid = `${id}-f${idx}`;
      sessionBlobs.set(rid, file);
      return { id: rid, title: file.name, type: typeFor(file.name) || 'PDF', size: formatBytes(file.size), category: CATEGORIES.indexOf(state.draft.category) };
    });
    if (state.draft.cc98 && safeLink(state.draft.cc98, true)) {
      resources.push({ id: `${id}-cc98`, title: `CC98 · ${course.name}讨论帖`, type: 'LINK', size: '外部链接', category: 5, href: safeLink(state.draft.cc98, true) });
    }
    state.posts.push({
      ...state.draft, id, course: course.id, mode: state.submitMode, ratings: [...state.ratings],
      account: '323010xxxx', author: state.draft.signature === 'anon' ? '匿名同学' : (state.draft.nick.trim() || '求是小星'),
      body: isReview ? plain(state.draft.body.trim()) : '', resources, attachments: resources.map(r => r.id)
    });
    saveState('posts', state.posts);
    state.draft = { ...draftDefaults };
    state.ratings = ['', '', '', '', ''];
    state.submitFiles = [];
    state.adminSelected = id;
    render(false);
    toast('投稿已提交至待审核队列，可在审核管理端查看。');
  }
  if (f.id === 'return-form') {
    $('#dialog').close();
    decidePost(f.dataset.id, 'returned', f.elements.reason.value.trim());
  }
  if (f.id === 'add-admin') {
    const acc = f.elements.account.value;
    if (!state.admins.includes(acc)) { state.admins.push(acc); saveState('admins', state.admins); render(false); toast('已添加演示管理员授权。'); }
  }
});

document.addEventListener('keydown', e => {
  if ((e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
    const inp = $('#globalSearchInput');
    if (inp) { e.preventDefault(); inp.focus(); inp.select(); }
  }
});

document.addEventListener('toggle', e => {
  if (e.target.tagName !== 'DETAILS' || e.target.dataset.module == null) return;
  const idx = Number(e.target.dataset.module);
  if (e.target.open) state.modules.add(idx); else state.modules.delete(idx);
}, true);

window.addEventListener('popstate', () => applyUrl(currentRoute(), true));
applyUrl(currentRoute(), false);
