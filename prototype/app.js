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
  refresh: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5"/>'
};

const icon = (name, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || ''}</svg>`;

const COLLEGE = '生物医学工程与仪器科学学院';
const CREDITS_LINE = '浙江大学生物医学工程与仪器科学学院学生会出品';
const DEFAULT_ID = '21120430';
const CAMPUSES = ['紫金港', '玉泉', '西溪', '华家池', '之江', '舟山', '海宁'];
const COLLEGES = [COLLEGE, '信息与电子工程学院', '控制科学与工程学院', '计算机科学与技术学院'];
const YEARS = ['2021', '2022', '2023', '2024', '2025', '2026'];
const TERMS = ['2026-2027学年秋冬', '2025-2026学年春夏', '2025-2026学年秋冬', '2024-2025学年春夏', '2024-2025学年秋冬', '2023-2024学年秋冬'];
const VIEW_NAMES = { login: '认证登录', home: '首页总览', courses: '全部课程', curriculum: '培养方案', detail: '课程详情', teacher: '教师课程', submit: '课程投稿', admin: '审核管理端' };
const SHORT_VIEWS = ['登录', '首页', '全部课程', '培养方案', '课程详情', '教师课程', '课程投稿', '审核后台'];

/* Public Course Pool (cohort-agnostic master records: no hardcoded module/semester here!) */
const definitions = [
  ['21120430', '电路与模拟电子技术', COLLEGE, 3.5, ['紫金港', '玉泉'], 28, 14, ['陈老师', '李老师', '王老师'], ['难度 较难', 'coral']],
  ['21120450', '数字电路分析与设计', COLLEGE, 3.0, ['紫金港'], 19, 8, ['陈老师', '李老师'], ['工作量 适中', 'orange']],
  ['21190120', '生物医学传感器', COLLEGE, 2.5, ['玉泉', '紫金港'], 16, 6, ['王老师'], ['压力 较轻', 'mint']],
  ['061B0090', '常微分方程', '数学科学学院', 2.0, ['紫金港'], 12, 7, ['赵老师'], ['难度 适中', 'orange']],
  ['061B0170', '概率论与数理统计', '数学科学学院', 2.5, ['紫金港', '海宁'], 24, 9, ['周老师'], ['难度 适中', 'orange']],
  ['081C0130', '工程图学', '机械工程学院', 3.0, ['紫金港'], 9, 4, ['吴老师'], ['工作量 较大', 'coral']],
  ['21120180', '信号与系统', COLLEGE, 3.0, ['玉泉'], 22, 10, ['陈老师', '许老师'], ['难度 偏难', 'coral']],
  ['21190210', '医学图像处理', COLLEGE, 2.0, ['玉泉'], 10, 3, ['许老师'], ['难度 适中', 'orange']],
  ['051F0010', '思想道德与法治', '马克思主义学院', 3.0, ['紫金港'], 8, 2, ['何老师'], ['压力 较轻', 'mint']],
  ['051F0320', '大学英语', '外国语学院', 3.0, ['紫金港'], 11, 4, ['孙老师'], ['工作量 适中', 'orange']],
  ['061B0120', '微积分(甲)II', '数学科学学院', 4.5, ['紫金港'], 18, 12, ['赵老师'], ['难度 适中', 'orange']],
  ['061C0160', '大学物理(甲)', '物理学院', 4.0, ['紫金港'], 14, 7, ['林老师'], ['难度 较难', 'coral']],
  ['061B0180', '复变函数与积分变换', '数学科学学院', 2.0, ['紫金港'], 8, 5, ['周老师'], ['难度 适中', 'orange']],
  ['21120431', '电路与模拟电子技术实验', COLLEGE, 1.0, ['紫金港'], 15, 5, ['李老师'], ['工作量 适中', 'orange']],
  ['21120230', '微机原理与接口技术', COLLEGE, 3.0, ['玉泉'], 8, 4, ['许老师'], ['难度 偏难', 'coral']],
  ['21190320', '医学电子学', COLLEGE, 2.5, ['玉泉'], 6, 3, ['王老师'], ['工作量 适中', 'orange']],
  ['21190410', '生物医学工程导论（微辅修）', COLLEGE, 2.0, ['紫金港'], 5, 2, ['王老师'], ['压力 较轻', 'mint']]
];

const courses = definitions.map(([id, name, dept, credit, sites, reviews, files, teachers, pressure]) =>
  ({ id, name, dept, credit, sites, reviews, files, teachers, pressure })
);
const courseMap = new Map(courses.map(c => [c.id, c]));
const courseOf = id => courseMap.get(id) || courseMap.get(DEFAULT_ID);

/* Rule 3: Cohort-specific Curriculum Mappings (module, semester & changeBadge live on college+year mapping, incl. 微辅修!) */
function buildDefaultCbeisPlan(year) {
  const y = Number(year);
  return [
    { courseId: '061B0120', module: '通识必修与自然科学', semester: '大一春夏', changeBadge: '' },
    { courseId: '061C0160', module: '通识必修与自然科学', semester: '大一春夏', changeBadge: '' },
    { courseId: '051F0320', module: '通识必修与自然科学', semester: '大一秋冬', changeBadge: '' },
    { courseId: '051F0010', module: '通识必修与自然科学', semester: '大一秋冬', changeBadge: '' },

    { courseId: '061B0170', module: '专业基础课程 A', semester: '大二春夏', changeBadge: '' },
    { courseId: '061B0090', module: '专业基础课程 A', semester: '大二秋冬', changeBadge: '' },
    { courseId: '061B0180', module: '专业基础课程 A', semester: '大二秋冬', changeBadge: '' },
    { courseId: '081C0130', module: '专业基础课程 A', semester: '大一春夏', changeBadge: '' },

    { courseId: '21120430', module: '专业基础课程 B', semester: '大二秋冬', changeBadge: '' },
    { courseId: '21120450', module: '专业基础课程 B', semester: '大二春夏', changeBadge: '' },
    { courseId: '21120431', module: '专业基础课程 B', semester: '大二秋冬', changeBadge: '' },

    { courseId: '21120180', module: '专业必修与方向选修', semester: '大二春夏', changeBadge: '' },
    { courseId: '21190120', module: '专业必修与方向选修', semester: '大三秋冬', changeBadge: '' },
    { courseId: '21190210', module: '专业必修与方向选修', semester: y >= 2025 ? '大三秋冬' : '大三春夏', changeBadge: y >= 2025 ? '25级起调整' : '' },
    { courseId: '21120230', module: '专业必修与方向选修', semester: '大三秋冬', changeBadge: '' },

    { courseId: '21190410', module: '微辅修', semester: '大二秋冬', changeBadge: y >= 2024 ? '微专业核心' : '' },
    { courseId: '21190320', module: '微辅修', semester: '大三春夏', changeBadge: '' }
  ];
}

const PLAN_SUMMARY_COUNTS = {
  2021: [['通识必修与自然科学', 24, 3], ['专业基础课程 A', 11, 0], ['专业基础课程 B', 9, 2], ['专业必修与方向选修', 18, 1], ['微辅修', 6, 0]],
  2022: [['通识必修与自然科学', 24, 2], ['专业基础课程 A', 12, 0], ['专业基础课程 B', 9, 1], ['专业必修与方向选修', 19, 0], ['微辅修', 6, 0]],
  2023: [['通识必修与自然科学', 23, 1], ['专业基础课程 A', 12, 0], ['专业基础课程 B', 10, 0], ['专业必修与方向选修', 19, 2], ['微辅修', 6, 0]],
  2024: [['通识必修与自然科学', 23, 0], ['专业基础课程 A', 12, 1], ['专业基础课程 B', 10, 0], ['专业必修与方向选修', 20, 0], ['微辅修', 7, 1]],
  2025: [['通识必修与自然科学', 22, 0], ['专业基础课程 A', 13, 0], ['专业基础课程 B', 10, 0], ['专业必修与方向选修', 20, 1], ['微辅修', 7, 1]],
  2026: [['通识必修与自然科学', 22, 0], ['专业基础课程 A', 13, 0], ['专业基础课程 B', 10, 0], ['专业必修与方向选修', 21, 1], ['微辅修', 7, 1]]
};

/* Rule 4: Per-Dimension Valid Rating Distributions [1★, 2★, 3★, 4★, 5★] (excluding '不评价') */
const METRICS = [
  ['推荐程度', ['非常不推荐', '不太推荐', '一般', '比较推荐', '非常推荐'], 'value'],
  ['内容难度', ['非常简单', '较简单', '适中', '较困难', '非常困难'], 'pressure'],
  ['工作量', ['非常少', '较少', '适中', '较大', '非常大'], 'pressure'],
  ['考核难度', ['非常简单', '较简单', '适中', '较困难', '非常困难'], 'pressure'],
  ['课程收获', ['非常少', '较少', '一般', '较丰富', '非常丰富'], 'value']
];

const METRIC_SEEDS = {
  '21120430': [[0, 0, 1, 9, 18], [0, 1, 4, 14, 9], [0, 2, 7, 13, 6], [1, 4, 13, 9, 1], [0, 0, 2, 10, 16]],
  '21120450': [[0, 0, 2, 6, 11], [0, 3, 9, 6, 1], [0, 2, 9, 6, 2], [1, 6, 8, 4, 0], [0, 0, 2, 7, 10]],
  '21190120': [[0, 0, 0, 5, 11], [1, 6, 6, 3, 0], [2, 6, 6, 2, 0], [1, 7, 6, 2, 0], [0, 0, 1, 5, 10]],
  '21120180': [[0, 0, 2, 7, 13], [0, 1, 6, 10, 5], [1, 4, 10, 6, 1], [0, 3, 8, 8, 3], [0, 0, 1, 7, 14]],
  /* Acceptance test case from Rule 4: 10 published reviews, yet only 2 valid scores on 考核难度 (dim 3)! */
  '21190210': [[0, 0, 1, 2, 3], [0, 1, 2, 2, 0], [0, 1, 2, 1, 0], [0, 0, 1, 1, 0], [0, 0, 1, 2, 2]],
  '061B0120': [[0, 0, 1, 5, 12], [0, 2, 8, 6, 2], [0, 2, 8, 6, 2], [0, 3, 8, 5, 2], [0, 0, 2, 6, 10]],
  '061B0170': [[0, 0, 2, 10, 12], [0, 3, 11, 8, 2], [0, 4, 12, 6, 2], [0, 4, 11, 7, 2], [0, 0, 3, 9, 12]],
  '061B0090': [[0, 0, 2, 5, 5], [0, 2, 6, 3, 1], [0, 3, 6, 2, 1], [0, 3, 5, 3, 1], [0, 0, 2, 5, 5]],
  '061C0160': [[0, 1, 2, 5, 6], [0, 1, 3, 6, 4], [0, 2, 5, 5, 2], [0, 1, 4, 6, 3], [0, 0, 2, 6, 6]],
  '051F0320': [[0, 0, 1, 5, 5], [1, 3, 5, 2, 0], [0, 3, 5, 3, 0], [1, 4, 4, 2, 0], [0, 0, 2, 5, 4]],
  '051F0010': [[0, 0, 1, 4, 3], [2, 3, 2, 1, 0], [2, 3, 2, 1, 0], [2, 3, 2, 1, 0], [0, 0, 2, 3, 3]],
  '061B0180': [[0, 0, 1, 3, 4], [0, 1, 4, 2, 1], [0, 2, 4, 2, 0], [0, 1, 4, 2, 1], [0, 0, 1, 3, 4]],
  '081C0130': [[0, 0, 2, 4, 3], [0, 1, 4, 3, 1], [0, 0, 2, 4, 3], [0, 2, 4, 2, 1], [0, 0, 2, 3, 4]],
  '21120431': [[0, 0, 2, 5, 8], [0, 3, 7, 4, 1], [0, 2, 7, 5, 1], [1, 4, 7, 3, 0], [0, 0, 1, 6, 8]],
  '21120230': [[0, 0, 2, 3, 3], [0, 1, 2, 3, 2], [0, 1, 3, 3, 1], [0, 1, 3, 3, 1], [0, 0, 1, 4, 3]],
  /* Fewer than 4 valid scores on 推荐程度 (N=2) -> hidden consistently on cards, tables, and detail page */
  '21190320': [[0, 0, 0, 1, 1], [0, 1, 2, 2, 0], [0, 1, 2, 1, 0], [0, 1, 1, 0, 0], [0, 0, 1, 2, 2]],
  '21190410': [[0, 0, 0, 2, 3], [1, 2, 2, 0, 0], [1, 2, 2, 0, 0], [1, 1, 0, 0, 0], [0, 0, 1, 2, 2]]
};

const REVIEW_SECTIONS = ['总体评价', '课程内容', '作业、实验与工作量', '考核方式与给分体验', '学习与复习建议', '推荐资源'];

const sampleReviews = [
  {
    id: 'ZX-2026-0011', course: DEFAULT_ID, author: '求是小星', signature: 'nick', term: TERMS[2], teacher: '陈老师', site: '紫金港',
    role: '专业必修', grade: '90-94', source: '原创', delivery: 'text', ratings: [5, 4, 4, 3, 5],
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
    id: 'ZX-2026-0012', course: DEFAULT_ID, author: '匿名同学', signature: 'anon', term: TERMS[4], teacher: '李老师', site: '玉泉',
    role: '专业必修', grade: '不公开', source: 'CC98 授权转载', delivery: 'text', ratings: [4, 4, 3, 3, 5],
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
    id: 'ZX-2026-0013', course: DEFAULT_ID, author: '陈明（实名）', signature: 'real', term: TERMS[2], teacher: '王老师', site: '紫金港',
    role: '跨专业选修', grade: '85-89', source: '原创', delivery: 'link', externalUrl: 'https://www.cc98.org/topic/6102841',
    ratings: [5, 5, 4, 4, 4], tags: [['仅稿件链接评价', 'blue'], ['难度 较难', 'coral']], up: 16, down: 0, date: '2026-03-18', attachments: [],
    body: '本篇为「仅提供稿件链接」的课程评价示例：作者在 CC98 发布的完整修读长评（跨专业选修视角的模拟电路避坑与复数补课路线），过审后保留作者选定署名并归入课程评价栏。'
  },
  {
    id: 'ZX-2026-0014', course: '21120180', author: '四季青', signature: 'nick', term: TERMS[1], teacher: '陈老师', site: '玉泉',
    role: '专业必修', grade: '90-94', source: '原创', delivery: 'text', ratings: [5, 4, 3, 4, 5],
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
    id: 'ZX-2026-0015', course: '21190120', author: '匿名同学', signature: 'anon', term: TERMS[1], teacher: '王老师', site: '玉泉',
    role: '专业必修', grade: '不公开', source: '原创', delivery: 'text', ratings: [5, 2, 2, 2, 5],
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
    id: 'ZX-2026-0016', course: '061B0170', author: '实验台 07', signature: 'nick', term: TERMS[2], teacher: '周老师', site: '紫金港',
    role: '专业必修', grade: '90-94', source: '原创', delivery: 'text', ratings: [4, 3, 3, 3, 4],
    tags: [['难度 适中', 'orange'], ['工作量 适中', 'orange']], up: 29, down: 0, date: '2026-02-19', attachments: [],
    sections: [
      '数理统计后半段概念密集，区间估计和假设检验容易混淆。考前把几种常见分布的期望方差和抽样分布整理成一页对照表，做大题会顺手很多。'
    ]
  },
  {
    id: 'ZX-2026-0017', course: '21190210', author: '玉泉拾光', signature: 'nick', term: TERMS[1], teacher: '许老师', site: '玉泉',
    role: '专业选修', grade: '90-94', source: '原创', delivery: 'text', ratings: [5, 3, 3, '', 5],
    tags: [['难度 适中', 'orange'], ['工作量 适中', 'orange']], up: 14, down: 0, date: '2026-06-20', attachments: [],
    sections: [
      '课程紧扣 CT/MRI 图像增强、分割与配准实验，Python/MATLAB 实操体验好；多数同学以大作业为主，因此「考核难度」维度很多人选了「不评价」。'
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

/* Rule 5 & 6: Unified Queue with Submission IDs, staged vs pending status, link-only review example, and returned revision example */
const initialQueue = [
  { id: 'ZX-2026-0101', course: DEFAULT_ID, author: '求是小星', signature: 'nick', account: '323010xxxx', term: TERMS[2], teacher: '陈老师', source: '原创', delivery: 'text', externalUrl: '', body: '## 总体评价\n把小信号模型和实际放大电路对照着学，第二学期做传感器实验时很受用。\n\n## 学习与复习建议\n先分清直流工作点与交流通路，最后用模拟仿真检查数量级。', attachments: ['m1'], mode: 'review', queueType: 'pending' },
  { id: 'ZX-2026-0102', course: '21120180', author: '林知行（实名）', signature: 'real', account: '322010xxxx', term: TERMS[1], teacher: '陈老师', source: '原创', delivery: 'link', externalUrl: 'https://www.cc98.org/topic/6123456', body: '【首批问卷导入 · 仅提供稿件链接评价】含完整频域推导心得与考前复盘，发布后归入课程评价栏并保留实名署名。', attachments: [], mode: 'review', queueType: 'staged' },
  { id: 'ZX-2026-0103', course: '21120450', author: '匿名同学', signature: 'anon', account: '324010xxxx', term: TERMS[2], teacher: '李老师', source: '原创', delivery: 'file', externalUrl: '', body: '【附件型课程评价】详见附带的时序逻辑复盘文档与状态机整理。', attachments: ['s2'], mode: 'review', queueType: 'pending' },
  { id: 'ZX-2026-0104', course: DEFAULT_ID, author: '求是小星', signature: 'nick', account: '323010xxxx', term: TERMS[2], teacher: '李老师', source: '原创', delivery: 'text', externalUrl: '', body: '## 总体评价\n作业例题非常有代表性，整理了三极管偏置电路速查表附在下面。', attachments: ['m2'], mode: 'review', queueType: 'pending', initialDecision: { status: 'returned', reason: '附件第 2 页页脚残留个人学号水印，请抹除后替换 PDF 并沿用原编号重新提交。', date: '2026-12-04' } },
  { id: 'ZX-2026-0105', course: '21190120', author: '四季青', signature: 'nick', account: '323010xxxx', term: TERMS[1], teacher: '王老师', source: '原创', delivery: 'file', externalUrl: '', body: '', attachments: ['s1'], mode: 'files', queueType: 'staged' }
];

const currentRoute = () => location.hash.startsWith('#view=') ? location.hash : location.search;
const params = new URLSearchParams(currentRoute().replace(/^#/, ''));
const validView = v => Object.hasOwn(VIEW_NAMES, v);
const readState = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(`zju-zhaixing-v2r-${key}`)) ?? fallback; }
  catch { return fallback; }
};
const saveState = (key, val) => {
  try { localStorage.setItem(`zju-zhaixing-v2r-${key}`, JSON.stringify(val)); }
  catch { /* ignore quota */ }
};

const defaultDecisions = Object.fromEntries(initialQueue.filter(q => q.initialDecision).map(q => [q.id, q.initialDecision]));
const draftDefaults = { course: DEFAULT_ID, term: TERMS[2], teacher: '', classroom: '', site: '紫金港', role: '专业必修', grade: '', source: '原创', originalLink: '', originalAuthor: '', signature: 'nick', displayName: '求是小星', delivery: 'text', externalUrl: '', category: '复习笔记', body: '', cc98: '', authConfirm: false };

const state = {
  view: validView(params.get('view')) ? params.get('view') : 'home',
  clean: params.get('clean') === '1',
  query: params.get('q') || '',
  dept: '', credit: '', campus: '', hasReviews: false, hasFiles: false, layout: 'grid', expandPool: false,
  college: COLLEGE, year: '2026', homeModule: '专业基础课程 B', homeReviewFilter: 'all', openModules: new Set(['通识必修与自然科学', '专业基础课程 A', '专业基础课程 B', '专业必修与方向选修', '微辅修']),
  course: courseOf(params.get('course')).id, ctxCollege: params.get('college') || '', ctxYear: params.get('year') || '',
  detailTab: params.get('tab') === 'files' ? 'files' : 'reviews',
  reviewTerm: '', reviewTeacher: '', reviewSort: 'likes', category: 0,
  teacher: params.get('teacher') || '陈老师',
  submitMode: ['files', 'mine'].includes(params.get('mode')) ? params.get('mode') : 'review',
  editingId: '',
  ratings: ['', '', '', '', ''], draft: { ...draftDefaults }, submitFiles: [], batchFiles: [], batchCourse: DEFAULT_ID, batchPublishNow: false,
  adminTab: 'queue', adminSelected: 'ZX-2026-0101', adminEdits: {}, loginEmail: '', emailCode: '', emailTarget: '',
  votes: readState('votes', {}), posts: readState('posts', []), decisions: { ...defaultDecisions, ...readState('decisions', {}) },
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
  const cleanExtra = {};
  for (const [k, v] of Object.entries(extra)) if (v !== '' && v != null) cleanExtra[k] = v;
  const q = new URLSearchParams({ view, ...cleanExtra });
  if (state.clean) q.set('clean', '1');
  return `${location.protocol === 'file:' ? '#' : '?'}${q}`;
}

/* Rule 3 helpers: dynamic curriculum entries & cross-year schedule synthesis */
function getPlanEntries(college, year) {
  const key = `${college}/${year}`;
  if (state.mappings[key]) return state.mappings[key];
  if (college === COLLEGE) return buildDefaultCbeisPlan(year);
  return [];
}

function getDynamicModules(entries) {
  return [...new Set(entries.map(e => e.module))];
}

function getCohortSchedules(courseId, college = COLLEGE) {
  const groups = [];
  for (const y of YEARS) {
    const hit = getPlanEntries(college, y).find(e => e.courseId === courseId);
    if (!hit) continue;
    const prev = groups[groups.length - 1];
    if (prev && prev.semester === hit.semester && prev.module === hit.module) {
      prev.end = y;
    } else {
      groups.push({ start: y, end: y, semester: hit.semester, module: hit.module, changeBadge: hit.changeBadge });
    }
  }
  return groups;
}

/* Rule 4 helpers: single source of truth for per-dimension stats (excluding '不评价', threshold >= 4) */
function allSubmissions() {
  const byId = new Map();
  for (const q of initialQueue) byId.set(q.id, q);
  for (const p of state.posts) byId.set(p.id, p);
  return [...byId.values()];
}

const publishedPosts = () => allSubmissions().filter(p => state.decisions[p.id]?.status === 'approved');
const pendingQueue = () => allSubmissions().filter(p => !state.decisions[p.id]);
const selectedPost = () => pendingQueue().find(p => p.id === state.adminSelected) || pendingQueue()[0];

function reviewsAll() {
  return [...sampleReviews, ...publishedPosts().filter(p => p.mode === 'review').map(p => ({
    ...p,
    body: state.decisions[p.id].body ?? p.body,
    tags: p.delivery === 'link' ? [['仅稿件链接评价', 'blue']] : [['新过审', 'blue']],
    up: 0, down: 0, date: state.decisions[p.id].date
  }))];
}

function publishedFiles() {
  const approved = publishedPosts().flatMap(p => (p.resources || []).map(r => ({ ...r, course: p.course, author: p.author, term: p.term, downloads: 0 })));
  return [...sampleFiles, ...state.batchResources, ...approved];
}

function getDimensionStats(courseId, dimIdx) {
  const seed = METRIC_SEEDS[courseId]?.[dimIdx] || [0, 0, 0, 0, 0];
  const dist = [...seed];
  const extraApproved = publishedPosts().filter(p => p.mode === 'review' && p.course === courseId);
  for (const r of extraApproved) {
    const v = Number(r.ratings?.[dimIdx]);
    if (v >= 1 && v <= 5) dist[v - 1]++;
  }
  const total = dist.reduce((a, b) => a + b, 0);
  const sum = dist.reduce((acc, n, i) => acc + n * (i + 1), 0);
  return { total, dist, avg: total ? sum / total : null, visible: total >= 4 };
}

const getCourseRec = courseId => getDimensionStats(courseId, 0);
const totalReviews = c => c.reviews + publishedPosts().filter(p => p.mode === 'review' && p.course === c.id).length;
const totalFiles = c => c.files + publishedFiles().filter(f => f.course === c.id && !sampleFiles.includes(f)).length;
const attachment = id => publishedFiles().find(f => f.id === id);

function pressureTone(score) {
  if (score <= 2.7) return { cls: 'mint', label: '较轻松', color: 'var(--mint)' };
  if (score <= 3.6) return { cls: 'orange', label: '适中', color: 'var(--orange)' };
  return { cls: 'coral', label: '较硬核', color: 'var(--coral)' };
}

const signatureLabel = (sig, author) => sig === 'real' ? `实名：${author} [可发奖]` : sig === 'nick' ? `昵称：${author} [可发奖]` : '匿名 [免发奖]';

const currentOptions = () => {
  if (state.view === 'courses' && state.query) return { q: state.query };
  if (state.view === 'detail') return { course: state.course, college: state.ctxCollege, year: state.ctxYear, ...(state.detailTab === 'files' ? { tab: 'files' } : {}) };
  if (state.view === 'teacher') return { teacher: state.teacher };
  if (state.view === 'submit') return { mode: state.submitMode };
  return {};
};

function switcher() {
  const keys = Object.keys(VIEW_NAMES);
  const toggleClean = new URLSearchParams({ view: state.view, ...Object.fromEntries(Object.entries(currentOptions()).filter(([, v]) => v)), ...(state.clean ? {} : { clean: '1' }) });
  const prefix = location.protocol === 'file:' ? '#' : '?';
  $('#switcher').innerHTML = `<nav class="switchbar" aria-label="原型页面切换">
    <span class="switch-tag">ZJU 摘星 · v2 交互原型</span>
    <div class="switch-links">${keys.map((k, i) => `<a data-nav href="${esc(urlFor(k))}" class="${k === state.view ? 'active' : ''}">${SHORT_VIEWS[i]}</a>`).join('')}</div>
    <a class="clean-link" data-nav href="${esc(prefix + toggleClean)}">${state.clean ? '显示切换栏' : '纯净视图'}</a>
  </nav>`;
}

function footer() {
  return `<footer class="foot">
    <span>${CREDITS_LINE}</span>
    <span>仅限浙江大学统一身份认证师生访问</span>
    <span class="mono">UI v2 · 本地演示原型</span>
  </footer>`;
}

function mySubmissions() {
  return allSubmissions().filter(p => p.account === '323010xxxx');
}

function shell(content) {
  const navLink = (view, label, sym, extra = {}, badge = '') => {
    const active = state.view === view && (!extra.mode || state.submitMode === extra.mode);
    return `<a class="nav-item ${active ? 'active' : ''}" data-nav href="${esc(urlFor(view, extra))}">${icon(sym)}<span>${label}</span>${badge}</a>`;
  };
  const pendingCount = pendingQueue().length;
  const returnedCount = mySubmissions().filter(p => state.decisions[p.id]?.status === 'returned').length;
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
      ${navLink('submit', '我的投稿与返修', 'refresh', { mode: 'mine' }, returnedCount ? `<span class="nav-badge pending">${returnedCount}</span>` : '')}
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
  const entries = getPlanEntries(COLLEGE, state.year);
  const summary = PLAN_SUMMARY_COUNTS[state.year] || PLAN_SUMMARY_COUNTS['2026'];
  const activeMod = summary.some(([m]) => m === state.homeModule) ? state.homeModule : summary[0][0];
  const modEntries = entries.filter(e => e.module === activeMod).slice(0, 3);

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
        <span class="sec-sub">选择学院与入学年级，点击模块查看代表课程（携带年级上下文直达详情）</span>
      </div>
      <div class="plan-box">
        <div class="plan-bar">
          <span class="college-pill">${COLLEGE}</span>
          <div class="seg" role="tablist" aria-label="选择入学年级">
            ${YEARS.map(y => `<button type="button" class="${y === state.year ? 'active' : ''}" data-act="year" data-value="${y}">${y}</button>`).join('')}
          </div>
          <a class="sec-link" data-nav href="${esc(urlFor('curriculum'))}"><span>查看 ${state.year} 级完整方案</span>${icon('right', 'ico sm')}</a>
        </div>
        <div class="modules" style="grid-template-columns:repeat(${summary.length},minmax(0,1fr))">
          ${summary.map(([modName, total, chg], i) => `
            <button type="button" class="mod-btn ${modName === activeMod ? 'active' : ''}" data-act="home-module" data-value="${esc(modName)}">
              <span class="mod-idx">模块 ${String(i + 1).padStart(2, '0')}</span>
              <span class="mod-name">${esc(modName)}</span>
              <span class="mod-meta"><span>${total} 门课程</span>${chg ? `<span class="mod-chg">${chg} 门有调整</span>` : ''}</span>
            </button>
          `).join('')}
        </div>
        <div class="mod-tray">
          <div class="tray-head">
            <span><strong>${state.year} 级 · ${esc(activeMod)}</strong> 代表课程</span>
            <span>点击课程保留 ${state.year} 级培养方案上下文进入详情</span>
          </div>
          <div class="tray-grid">
            ${modEntries.map(entry => {
              const c = courseOf(entry.courseId);
              const rec = getCourseRec(c.id);
              return `<a class="tray-course" data-nav href="${esc(urlFor('detail', { course: c.id, college: COLLEGE, year: state.year }))}">
                <div class="tray-top">
                  <span class="tray-name">${esc(c.name)}</span>
                  ${rec.visible ? `<span class="tray-score">★ ${rec.avg.toFixed(1)}</span>` : '<span class="tray-score none">有效打分 &lt; 4</span>'}
                </div>
                <div class="tray-meta">
                  <span class="mono">${c.id}</span><span>·</span><span>${esc(entry.semester)}</span><span>·</span><span>${c.credit} 学分</span>
                  ${entry.changeBadge ? `<span class="pill orange" style="height:18px;font-size:10.5px">${esc(entry.changeBadge)}</span>` : ''}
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
            const rec = getCourseRec(c.id);
            const starN = Math.round(r.ratings?.[0] || rec.avg || 5);
            const starsHtml = '★'.repeat(starN) + (starN < 5 ? `<span class="e">${'★'.repeat(5 - starN)}</span>` : '');
            const excerpt = (r.sections?.[0] || r.body || '').replace(/^#+\s*/gm, '');
            const votedUp = state.votes[r.id] === 'up';
            return `<article class="review-item">
              <div class="r-head">
                <a class="r-link" data-nav href="${esc(urlFor('detail', { course: c.id }))}"><b>${esc(c.name)}</b><span class="code">${c.id}</span></a>
                <span class="r-score">${rec.visible ? `<span class="stars">${starsHtml}</span><strong>${rec.avg.toFixed(1)}</strong>` : '<span class="hint">有效打分 &lt; 4</span>'}</span>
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
            <li><strong>实名 / 昵称 / 匿名三选一</strong>：公开署名过审可核发奖品；匿名物理剥离身份并放弃奖品。</li>
            <li><strong>唯一编号与返修闭环</strong>：被退回稿件可查看说明并按原编号替换附件重提，杜绝重复建稿。</li>
          </ul>
        </aside>
      </div>
    </div>

    <section class="section-block" aria-label="近期热门课程">
      <div class="sec-head">
        <h2>近期热门课程</h2>
        <span class="sec-sub">近 30 天高关注课程 · 推荐度与详情页共用单维度 &ge;4 份有效打分口径</span>
        <a class="sec-link" data-nav href="${esc(urlFor('courses'))}"><span>全部课程</span>${icon('right', 'ico sm')}</a>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>课程</th><th>开课院系</th><th class="num">学分</th><th>推荐程度</th><th>压力参考</th><th class="num">评价</th><th class="num">资料</th></tr>
          </thead>
          <tbody>
            ${hotCourses.map(c => {
              const rec = getCourseRec(c.id);
              const pct = rec.visible ? Math.round((rec.avg / 5) * 100) : 0;
              const shortDept = c.dept === COLLEGE ? '生仪学院' : c.dept;
              return `<tr class="clickable" data-row-href="${esc(urlFor('detail', { course: c.id }))}">
                <td><span class="code">${c.id}</span><span class="t-course">${esc(c.name)}</span></td>
                <td style="color:var(--ink-2)">${esc(shortDept)}</td>
                <td class="num">${c.credit.toFixed(1)}</td>
                <td>${rec.visible ? `<span class="rbar"><i style="--w:${pct}%"></i>${rec.avg.toFixed(1)}</span>` : '<span class="hint">有效打分 &lt; 4</span>'}</td>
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
function courseCard(c, planEntry = null, planCollege = '', planYear = '') {
  const rec = getCourseRec(c.id);
  const href = planEntry
    ? urlFor('detail', { course: c.id, college: planCollege, year: planYear })
    : urlFor('detail', { course: c.id });
  return `<a class="course-card" data-nav href="${esc(href)}">
    <div>
      <div class="row between">
        <span class="code">${c.id}</span>
        ${rec.visible ? `<span class="pill amber">★ ${rec.avg.toFixed(1)}</span>` : '<span class="pill">有效打分 &lt; 4</span>'}
      </div>
      <h3>${esc(c.name)}</h3>
    </div>
    <div class="row" style="gap:6px">
      ${planEntry ? pill(planEntry.semester, 'blue') : pill(c.dept === COLLEGE ? '生仪学院' : c.dept, 'blue')}
      <span class="pill">${c.credit} 学分</span>
      ${planEntry?.changeBadge ? pill(planEntry.changeBadge, 'orange') : `<span class="pill ${c.pressure[1]}">${esc(c.pressure[0])}</span>`}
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
          <tbody>${visible.map(c => {
            const rec = getCourseRec(c.id);
            return `<tr class="clickable" data-row-href="${esc(urlFor('detail', { course: c.id }))}">
              <td><span class="code">${c.id}</span><span class="t-course">${esc(c.name)}</span></td>
              <td style="color:var(--ink-2)">${esc(c.dept === COLLEGE ? '生仪学院' : c.dept)}</td>
              <td style="color:var(--muted)">${esc(c.sites.join(' / '))}</td>
              <td class="num">${c.credit.toFixed(1)}</td>
              <td>${rec.visible ? `<span class="rbar"><i style="--w:${Math.round((rec.avg / 5) * 100)}%"></i>${rec.avg.toFixed(1)}</span>` : '<span class="hint">有效打分 &lt; 4</span>'}</td>
              <td class="num">${totalReviews(c)}</td>
              <td class="num">${totalFiles(c)}</td>
            </tr>`;
          }).join('')}</tbody>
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
      <p>全校公共课程池按标准课程号唯一建档；跨年级修读安排差异在课程详情页完整呈现。</p>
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

/* ============ View 4: Curriculum Tree (Dynamic Modules incl. 微辅修 + Context Links) ============ */
function curriculumView() {
  const entries = getPlanEntries(state.college, state.year);
  const dynamicModules = getDynamicModules(entries);
  const yearNum = Number(state.year);

  return `<div class="page-head">
    <div>
      <span class="kicker">CURRICULUM TREE · 2021–2026</span>
      <h1>培养方案</h1>
      <p>所属模块与建议修读学期按实际导入的「学院-年级」映射动态展示（含微辅修），点击课程将保留当前年级上下文。</p>
    </div>
  </div>
  <div class="stack">
    <section class="card chooser-bar">
      ${field('选择学院', selectEl('college', COLLEGES.map((c, i) => [c, i ? `${c}（二期拓展）` : c]), state.college))}
      <div class="field">
        <span class="lbl">入学年级版本</span>
        <div class="seg">
          ${YEARS.map(y => `<button type="button" class="${y === state.year ? 'active' : ''}" data-act="year" data-value="${y}">${y}级</button>`).join('')}
        </div>
      </div>
    </section>
    ${notice(state.mappings[`${state.college}/${state.year}`]
      ? `正在查看 ${state.college} ${state.year} 级本地导入培养方案（共 ${dynamicModules.length} 个动态模块）。`
      : state.college !== COLLEGE
        ? `${state.college} ${state.year} 级为二期扩展预留，可在管理后台导入 Excel 映射表后即刻启用。`
        : yearNum >= 2025
          ? `当前查看生仪学院 ${state.year} 级培养方案：「医学图像处理」自 2025 级起修读学期调整为大三秋冬，点击卡片进入详情页将保持此年级安排。`
          : `当前查看生仪学院 ${state.year} 级培养方案（含微辅修模块），点击任意课程保留 ${state.year} 级上下文查看详情。`, yearNum >= 2025 && state.college === COLLEGE ? 'warm' : '', 'tree')}
    ${dynamicModules.length ? dynamicModules.map((modName, idx) => {
      const list = entries.filter(e => e.module === modName);
      return `<details class="module-details" data-modname="${esc(modName)}" ${state.openModules.has(modName) ? 'open' : ''}>
        <summary>
          <span class="mod-num">模块 ${String(idx + 1).padStart(2, '0')}</span>
          <h2>${esc(modName)}</h2>
          <span class="pill">${list.length} 门代表课程</span>
          ${icon('down', 'ico chev')}
        </summary>
        <div class="module-body">
          <div class="course-grid">${list.map(entry => courseCard(courseOf(entry.courseId), entry, state.college, state.year)).join('')}</div>
        </div>
      </details>`;
    }).join('') : '<div class="card empty">该学院与年级暂未导入培养方案映射表。</div>'}
  </div>`;
}

/* ============ View 5: Course Detail (Per-Cohort Context + Per-Dimension <4 Threshold + Link-Only Reviews) ============ */
function metricRowHtml(courseId, dimIdx) {
  const [name, , kind] = METRICS[dimIdx];
  const stat = getDimensionStats(courseId, dimIdx);
  if (!stat.visible) {
    return `<div class="metric-row">
      <div class="metric-top">
        <span class="metric-name">${name}<span class="metric-type">· 独立统计</span></span>
        <span class="pill">有效打分不足 4 份（当前 N=${stat.total}）</span>
      </div>
      <p class="hint" style="margin-top:2px">排除「不评价」后有效打分少于 4 份，为保护匿名隐私暂不显示该项均值与分布。</p>
    </div>`;
  }
  const pct = Math.round((stat.avg / 5) * 100);
  const tone = kind === 'value' ? { cls: 'amber', label: '正向价值', color: 'var(--amber)' } : pressureTone(stat.avg);
  return `<div class="metric-row">
    <div class="metric-top">
      <span class="metric-name">${name}<span class="metric-type">· ${tone.label}</span></span>
      <span class="metric-val" style="color:${tone.color}">${stat.avg.toFixed(1)} <span style="font-weight:400;color:var(--faint);font-size:11.5px">/ 5.0</span></span>
    </div>
    <div class="bar-track"><div class="bar-fill ${tone.cls}" style="width:${pct}%"></div></div>
    <div class="dist-row">
      <span>1★:${stat.dist[0]} · 2★:${stat.dist[1]} · 3★:${stat.dist[2]} · 4★:${stat.dist[3]} · 5★:${stat.dist[4]}</span>
      <span>有效打分 N=${stat.total}</span>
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
  const files = publishedFiles().filter(f => f.course === c.id);

  /* Rule 3: Respect incoming college/year context, or list cross-year schedule diffs when entered from global search */
  const ctxCollege = state.ctxCollege || COLLEGE;
  const ctxEntry = state.ctxYear ? getPlanEntries(ctxCollege, state.ctxYear).find(e => e.courseId === c.id) : null;
  const schedules = getCohortSchedules(c.id, ctxCollege);
  const hasScheduleDiff = schedules.length > 1;
  const semesterDisplay = ctxEntry
    ? `${ctxEntry.semester}（${state.ctxYear}级）`
    : hasScheduleDiff
      ? schedules.map(g => `${g.start === g.end ? g.start : `${g.start}–${g.end}`}级 ${g.semester}`).join(' / ')
      : schedules[0]?.semester || '按教务安排';
  const modulePillText = ctxEntry
    ? `${state.ctxYear}级 · ${ctxEntry.module}`
    : schedules[0]?.module ? `生仪 21–26 级 · ${schedules[0].module}` : '全校公共课程池';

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
            <span class="code">${esc(r.id)} · ${esc(r.date)}</span>
          </div>
          <div class="prose">${prose}</div>
          ${r.externalUrl ? `<div class="row" style="margin-top:10px"><a class="btn soft" href="${esc(r.externalUrl)}" target="_blank" rel="noopener">${icon('external', 'ico sm')}<span>打开原评价稿件链接</span></a></div>` : ''}
          ${atts.length ? `<div class="row" style="margin-top:10px">${atts.map(f => btn(f.title, 'resource', f.id, 'soft', f.type === 'LINK' ? 'link' : 'clip')).join('')}</div>` : ''}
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
          ${pill(modulePillText, 'blue')}
          ${ctxEntry?.changeBadge ? pill(ctxEntry.changeBadge, 'orange') : ''}
          ${pill(c.dept)}
        </div>
        <div class="facts-strip">
          <div><small>学分</small><strong class="mono">${c.credit}</strong></div>
          <div><small>${ctxEntry ? `${state.ctxYear}级建议学期` : '建议修读学期'}</small><strong>${esc(semesterDisplay)}</strong></div>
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
          ${pill(`已发布评价 ${totalReviews(c)} 篇`, 'blue')}
        </div>
        <p class="hint" style="margin-top:4px">各维度排除「不评价」后独立统计；单个维度有效打分少于 4 份时仅隐藏该项均值与分布</p>
        <div class="metric-list">${[0, 4, 1, 2, 3].map(i => metricRowHtml(c.id, i)).join('')}</div>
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
      ${notice('本平台坚持以课程为唯一评价主体，严禁针对教师个人设置打分或评论区；下方仅客观列出该教师参与授课的课程入口，推荐度与详情页共用单维度 >=4 份打分口径。', '', 'shield')}
    </section>
    <div>
      <div class="sec-head"><h2>名下关联课程</h2><span class="sec-sub">点击课程卡片查看对应课程的五维评价与学习资料</span></div>
      ${list.length ? `<div class="course-grid">${list.map(c => courseCard(c)).join('')}</div>` : '<div class="card empty">暂无该教师的关联课程。</div>'}
    </div>
  </div>`;
}

/* ============ View 7: Submit + My Submissions & Revision (Rules 5 & 6) ============ */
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

function mySubmissionsPanel() {
  const mine = mySubmissions();
  return `<div class="stack">
    ${notice('每篇投稿均分配唯一稿件编号。若稿件被管理员退回修改（例如附件残留学号水印），可在此查看退回说明并「按原编号修改重提」，避免重复建稿或重复核奖。未绑定校内账号的历史问卷来稿，由联络组收集修订版后交管理员按同一编号替换。', '', 'info')}
    <div class="list-box">
      ${mine.length ? mine.map(p => {
        const dec = state.decisions[p.id];
        const statusPill = dec?.status === 'approved'
          ? pill('已通过发布', 'mint')
          : dec?.status === 'returned'
            ? pill('已退回需修改', 'coral')
            : pill(p.queueType === 'staged' ? '待发布 (staged)' : '待审核', 'amber');
        return `<article class="review-item">
          <div class="row between">
            <div class="row" style="gap:8px">
              <span class="code">${esc(p.id)}</span>
              <strong>${esc(courseOf(p.course).name)}</strong>
              ${statusPill}
              ${pill(p.mode === 'files' ? '仅学习资料' : p.delivery === 'link' ? '仅稿件链接评价' : '课程评价')}
              ${pill(signatureLabel(p.signature, p.author))}
            </div>
            ${dec?.status === 'returned' ? btn('按原编号修改重提', 'revise-post', p.id, 'primary', 'refresh') : ''}
          </div>
          ${dec?.status === 'returned' ? `<div class="notice warm" style="margin-top:10px">${icon('shield')}<div><strong>退回修改说明：</strong>${esc(dec.reason || '请核查正文与附件后按原编号重新提交。')}</div></div>` : ''}
          <p class="hint" style="margin-top:8px">${esc((p.body || '纯资料投稿').slice(0, 120))}</p>
        </article>`;
      }).join('') : '<div class="empty">你尚未提交任何投稿。</div>'}
    </div>
  </div>`;
}

function submitView() {
  const isReview = state.submitMode === 'review';
  const isMine = state.submitMode === 'mine';
  const returnedCount = mySubmissions().filter(p => state.decisions[p.id]?.status === 'returned').length;

  const headerHtml = `<div class="page-head">
    <div>
      <span class="kicker">CONTRIBUTE & REVISION · 2026</span>
      <h1>课程投稿、资料上传与原编号返修</h1>
      <p>对齐《问卷—投稿页—导入工具字段对照表》：支持实名/昵称/匿名、正文/文档/仅链接投稿及原编号返修。</p>
    </div>
    <div class="seg" aria-label="投稿模式">
      <button type="button" class="${isReview ? 'active' : ''}" data-act="submit-mode" data-value="review">${icon('edit', 'ico sm')}撰写课程评价</button>
      <button type="button" class="${state.submitMode === 'files' ? 'active' : ''}" data-act="submit-mode" data-value="files">${icon('upload', 'ico sm')}仅上传学习资料</button>
      <button type="button" class="${isMine ? 'active' : ''}" data-act="submit-mode" data-value="mine">${icon('refresh', 'ico sm')}我的投稿与返修${returnedCount ? ` (${returnedCount})` : ''}</button>
    </div>
  </div>`;

  if (isMine) return headerHtml + mySubmissionsPanel();

  const course = courseMap.get(state.draft.course);
  const courseLabel = course ? `${course.id} / ${course.name}` : state.draft.course;
  const teacherList = [...new Set([...(course?.teachers || []), ...courses.flatMap(c => c.teachers), '多人授课', '未知'])];
  const isLinkOnly = isReview && state.draft.delivery === 'link';

  return `${headerHtml}
  ${state.editingId ? `<div style="margin-bottom:16px">${notice(`正在沿用原稿件编号 ${state.editingId} 进行修改重提：替换附件或修正正文后提交，将覆盖原待审记录，不会产生重复稿件或重复发奖核对。`, 'warm', 'refresh')}</div>` : ''}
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
        ${field('原作者、署名要求及转载说明（选填）', inputDraft('originalAuthor', '填写获授权的署名', state.draft.source === '原创' ? 'disabled' : ''))}
      </div>
      ${radioGroup('signature', '前台署名方式（必填，三选一）', [['real', '实名展示（过审可核发奖品）'], ['nick', '显示昵称（过审可核发奖品）'], ['anon', '匿名发布（隐藏身份并放弃奖品）']], state.draft.signature)}
      ${notice('平台实行校内实名登录，后台可溯源提交学号；选择「实名展示」或「显示昵称」过审后按唯一稿件编号核发奖品，选择「匿名发布」则接口物理剥离身份并自动放弃奖品。', 'warm', 'shield')}
      <div id="nick-field" ${state.draft.signature === 'anon' ? 'hidden' : ''}>${field(state.draft.signature === 'real' ? '前台展示实名' : '前台显示昵称', inputDraft('displayName', '输入前台展示的实名或昵称', `maxlength="24" ${state.draft.signature === 'anon' ? 'disabled' : ''}`))}</div>
    </section>

    ${isReview ? `<section class="card pad">
      <div class="row between" style="margin-bottom:6px">
        <h2 style="font-family:var(--serif);font-size:16.5px">二、五维量化评价</h2>
        <span class="hint">每项均允许选「不评价」（后台按单维度有效打分独立统计）</span>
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
        <h2 style="font-family:var(--serif);font-size:16.5px">${isReview ? '三、稿件提交形态、正文与附件' : '二、上传课程学习资料'}</h2>
        ${isReview && state.draft.delivery === 'text' ? btn('一键填入参考模板', 'template', '', 'soft', 'edit') : ''}
      </div>
      ${isReview ? radioGroup('delivery', '评价提交形态（过审后均展示于课程评价栏）', [['text', '在线撰写正文'], ['file', '上传评价文档（PDF/Word 等）'], ['link', '仅提供稿件链接（如 CC98/飞书）']], state.draft.delivery) : ''}
      ${isLinkOnly ? field('评价稿件外部链接（必填）', inputDraft('externalUrl', 'https://www.cc98.org/topic/... 或飞书/石墨文档链接', 'type="url" required')) : ''}
      ${isReview ? `${field(isLinkOnly ? '简短导读说明（选填）' : '评价正文（支持 Markdown）', `<textarea class="control" name="body" rows="${isLinkOnly ? 4 : 8}" ${state.draft.delivery === 'text' ? 'required' : ''} placeholder="点击右上角「一键填入参考模板」可快速展开 8 节引导标题，也可自由撰写短评。">${esc(state.draft.body)}</textarea>`)}
      <details class="preview-details"><summary>实时 Markdown 预览</summary><div class="prose" id="draft-preview">${renderMarkdown(state.draft.body)}</div></details>` : ''}
      ${field('资料分类', selectEl('category', CATEGORIES.slice(1, 5), state.draft.category))}
      <div>
        ${fileDrop('submit', '拖拽学习资料或评价文档到此处', '支持 PDF / ZIP / 图片。上传前请务必抹除个人姓名、学号等隐私水印。', '.pdf,.zip,.png,.jpg,.jpeg,.webp,.gif')}
        <div class="file-tokens" id="submit-files">${tokenFiles('submit', state.submitFiles)}</div>
      </div>
      ${field('CC98 相关帖子链接（选填）', inputDraft('cc98', 'https://www.cc98.org/topic/...', 'type="url"'))}
      <label class="switch" style="padding-top:8px;border-top:1px solid var(--line-soft)">
        <input type="checkbox" name="authConfirm" ${state.draft.authConfirm ? 'checked' : ''} required>
        <span><strong>内容使用授权确认（必填）</strong>：本人确认提交内容为原创或已获合法授权、已抹除个人姓名/学号水印，同意收录于《生仪摘星手册》及配套网站。</span>
      </label>
    </section>

    <div class="row between">
      <span class="hint">${state.editingId ? `提交后将沿用原编号 ${state.editingId} 回到待审核队列。` : '提交后自动生成唯一稿件编号并进入审核管理端待审队列。'}</span>
      <button class="btn primary lg">${icon('check', 'ico sm')}<span>${state.editingId ? '按原编号重新提交' : '提交审核'}</span></button>
    </div>
  </form>`;
}

/* ============ View 8: Admin Console (Staged + Pending Queue, Link-Only Reviews & 3-Way Batch Import) ============ */
function adminQueue() {
  const list = pendingQueue();
  const post = selectedPost();
  const files = post?.attachments.map(attachment).filter(Boolean) || [];
  const pdf = files.find(f => f.type === 'PDF') || files[0];
  const approved = Object.values(state.decisions).filter(d => d.status === 'approved').length;
  const returned = Object.values(state.decisions).filter(d => d.status === 'returned').length;

  return `<div class="row between">
    <div class="row" style="gap:8px">${pill(`待处理 ${list.length}`, 'amber')}${pill(`已通过 ${approved}`, 'mint')}${pill(`已退回 ${returned}`, 'orange')}</div>
    ${btn('导出过审公开署名发奖名单 (.xlsx)', 'export-awards', '', 'soft', 'download')}
  </div>
  <div class="queue-layout">
    <section class="card pad">
      <h2 style="font-family:var(--serif);font-size:15.5px;margin-bottom:12px">待审 / 待发布队列</h2>
      <div class="queue-list">
        ${list.length ? list.map(item => `
          <button type="button" class="queue-item ${item.id === post?.id ? 'active' : ''}" data-act="select-post" data-value="${item.id}">
            <div class="row between" style="margin-bottom:2px">
              <span class="code">${esc(item.id)}</span>
              <span class="pill ${item.queueType === 'staged' ? 'blue' : 'amber'}" style="height:18px;font-size:10.5px">${item.queueType === 'staged' ? '首批待发布' : '待审核'}</span>
            </div>
            <strong>${esc(courseOf(item.course).name)}</strong>
            <small>${esc(item.author)} · ${item.mode === 'files' ? '资料' : item.delivery === 'link' ? '仅链接评价' : '课程评价'}</small>
          </button>
        `).join('') : '<p class="hint">当前没有待处理稿件。</p>'}
      </div>
    </section>

    ${post ? `<section class="card pad">
      <div class="row between" style="padding-bottom:12px;border-bottom:1px solid var(--line-soft)">
        <div>
          <span class="code">${esc(post.id)} · ${post.course}</span>
          <h2 style="font-family:var(--serif);font-size:18px;margin-top:2px">${esc(courseOf(post.course).name)}</h2>
        </div>
        <div class="row" style="gap:6px">
          ${pill(`后台认证学号 ${post.account}`, 'blue')}
          ${pill(signatureLabel(post.signature, post.author), post.signature === 'anon' ? '' : 'amber')}
          ${pill(post.queueType === 'staged' ? '首批待发布 (staged)' : '日常待审核', 'blue')}
        </div>
      </div>
      ${post.externalUrl ? `<div class="notice" style="margin-top:12px">${icon('link')}<div><strong>仅稿件链接型课程评价</strong>：${esc(post.externalUrl)}（发布后将保留作者署名并展示于「课程评价栏」，非普通资料）</div></div>` : ''}
      <div class="workbench">
        <div>
          ${field('正文审核与在线微调（历史问卷修订版按此原编号覆盖）', `<textarea class="control" id="admin-body" rows="9" placeholder="纯资料投稿无正文">${esc(state.adminEdits[post.id] ?? post.body)}</textarea>`)}
        </div>
        <div class="watermark-box">
          <div class="row between"><strong style="font-size:13px">附件隐私水印在线核查</strong>${pill('免下载预览', 'blue')}</div>
          <div class="paper-sheet">
            <strong style="font-size:13px;color:var(--ink)">${esc(pdf?.title || (post.externalUrl ? '外部链接型评价' : '本篇投稿未附带文件'))}</strong>
            <span class="hint">${pdf ? `${pdf.type} · ${pdf.size} · 请核查页眉页脚是否含姓名学号` : '无本地附件'}</span>
            <div class="fake-line"></div>
            <div class="fake-line short"></div>
            <div class="fake-line"></div>
          </div>
          ${files.length ? `<div class="row" style="gap:6px">${files.map(f => btn(f.type === 'PDF' ? '预览 PDF 水印' : `查看 ${f.type}`, 'preview', f.id, 'soft', 'file')).join('')}</div>` : ''}
        </div>
      </div>
      <div class="row" style="padding-top:12px;border-top:1px solid var(--line-soft)">
        ${btn('通过并上线发布', 'approve', post.id, 'primary', 'check')}
        ${btn('退回修改（原编号返修）', 'return', post.id, 'danger')}
      </div>
    </section>` : '<section class="card empty">全部待审 / 待发布稿件已处理完毕。</section>'}
  </div>`;
}

function adminImports() {
  return `<div class="stack">
    <div class="twocol">
      <section class="card pad stack">
        <h2 style="font-family:var(--serif);font-size:16.5px">1. 培养方案 Excel 映射表导入</h2>
        <p class="hint">按实际导入的「学院-年级」动态生成模块（含微辅修）与各年级建议修读学期、变更角标。</p>
        ${fileDrop('import', '拖拽培养方案映射表（.xlsx / .csv）', '列名包含：学院、年级、课程号、模块、建议修读学期、变更角标', '.xlsx,.csv', false)}
        <div class="row between">${btn('下载映射表模板 (.xlsx)', 'mapping-template', '', 'soft', 'download')}<span class="hint">已本地导入 ${Object.keys(state.mappings).length} 个版本</span></div>
      </section>
      <section class="card pad stack">
        <h2 style="font-family:var(--serif);font-size:16.5px">2. 首批课程评价批量导入（入待发布队列）</h2>
        <p class="hint">按出品组可发布清单与唯一稿件编号导入问卷评价（含实名/昵称/匿名及<strong>仅提供稿件链接型评价</strong>），统一设为<strong>待发布状态 (staged)</strong>，待二审核对后发布。</p>
        ${fileDrop('import-reviews', '拖拽问卷课程评价导入表（.xlsx / .csv）', '支持正文、附件路径、仅稿件链接及五维打分字段', '.xlsx,.csv', false)}
        <div class="row between">${btn('导入 1 篇「仅链接评价」验收样例', 'demo-import-link-review', '', 'soft', 'plus')}<span class="hint">进入左侧待发布队列</span></div>
      </section>
    </div>
    <section class="card pad stack">
      <div class="row between">
        <h2 style="font-family:var(--serif);font-size:16.5px">3. 单课多资料附件批量上传</h2>
        <span class="pill blue">默认入待发布队列，防二审前残留旧版</span>
      </div>
      <div class="form-grid">
        ${field('目标课程', selectEl('batchCourse', courseOptions(), state.batchCourse))}
        <div class="field"><span class="lbl">入库状态策略</span><label class="switch" style="height:36px"><input type="checkbox" name="batchPublishNow" ${state.batchPublishNow ? 'checked' : ''}><span>已通过二审终稿核对，直接上线发布</span></label></div>
      </div>
      <div>
        ${fileDrop('batch', '拖拽多份学习资料批量上传', '支持 PDF / ZIP / 图片，按选定课程归档', '.pdf,.zip,.png,.jpg,.jpeg,.webp,.gif')}
        <div class="file-tokens" id="batch-files">${tokenFiles('batch', state.batchFiles)}</div>
      </div>
      <div>${btn(state.batchPublishNow ? '批量入库并直接发布' : '批量入库为待发布 (staged)', 'batch-save', '', 'primary', 'upload')}</div>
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
      <p>按唯一稿件编号审稿与带原因退回、核查附件水印、按清单统一发布首批待发布内容及导出公开署名发奖名单。</p>
    </div>
  </div>
  <div class="stack">
    <div class="tabs">
      <button type="button" class="tab ${state.adminTab === 'queue' ? 'active' : ''}" data-act="admin-tab" data-value="queue">待审 / 待发布工作台 <span class="count">(${pendingQueue().length})</span></button>
      <button type="button" class="tab ${state.adminTab === 'imports' ? 'active' : ''}" data-act="admin-tab" data-value="imports">培养方案、评价与资料批量导入</button>
      <button type="button" class="tab ${state.adminTab === 'settings' ? 'active' : ''}" data-act="admin-tab" data-value="settings">系统与权限设置</button>
    </div>
    ${state.adminTab === 'queue' ? adminQueue() : state.adminTab === 'imports' ? adminImports() : adminSettings()}
  </div>`;
}

/* ============ Offline File / XLSX / PDF Utilities ============ */
const encoder = new TextEncoder();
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
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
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
      <div class="suggest-list">${hits.length ? hits.map(c => {
        const rec = getCourseRec(c.id);
        return `<a class="suggest-row" data-nav href="${esc(urlFor('detail', { course: c.id }))}">
          <span class="suggest-code">${c.id}</span>
          <span class="suggest-name">${esc(c.name)}</span>
          <span class="suggest-meta"><span>${esc(c.teachers.join(' / '))}</span><span class="mono" style="color:${rec.visible ? 'var(--amber)' : 'var(--muted)'}">${rec.visible ? '★ ' + rec.avg.toFixed(1) : '打分<4'}</span></span>
        </a>`;
      }).join('') : '<div class="empty" style="padding:14px">未找到匹配课程，按回车前往全部课程检索。</div>'}</div>`;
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
    state.ctxCollege = u.get('college') || '';
    state.ctxYear = u.get('year') || '';
    state.detailTab = u.get('tab') === 'files' ? 'files' : 'reviews';
  }
  if (state.view === 'teacher') state.teacher = u.get('teacher') || '陈老师';
  if (state.view === 'submit') {
    if (courseMap.has(u.get('course'))) state.draft.course = u.get('course');
    if (u.has('mode') && ['review', 'files', 'mine'].includes(u.get('mode'))) state.submitMode = u.get('mode');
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
  const post = pendingQueue().find(p => p.id === id);
  if (!post) return;
  const body = plain(state.adminEdits[id] ?? post.body);
  if (status === 'approved' && post.mode === 'review' && !body.trim() && !post.externalUrl && !post.attachments?.length) {
    return toast('评价正文、附件与链接均为空，请补充后再发布。');
  }
  state.decisions[id] = { status, body, reason, date: today() };
  saveState('decisions', state.decisions);
  delete state.adminEdits[id];
  render(false);
  toast(status === 'approved' ? `稿件 ${id} 已通过并发布。` : `稿件 ${id} 已退回，投稿人可在「我的投稿与返修」按原编号重提。`);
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
  'home-module'(v) { state.homeModule = v; render(false); },
  'home-filter'(v) { state.homeReviewFilter = v; render(false); },
  layout(v) { state.layout = v; render(false); },
  'expand-pool'() { state.expandPool = true; render(false); },
  'clear-filters'() { Object.assign(state, { query: '', dept: '', credit: '', campus: '', hasReviews: false, hasFiles: false }); render(false); },
  'detail-tab'(v) { go(urlFor('detail', { course: state.course, college: state.ctxCollege, year: state.ctxYear, ...(v === 'files' ? { tab: 'files' } : {}) }), false); },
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
  'submit-mode'(mode) { state.editingId = ''; go(urlFor('submit', { mode }), false, true); },
  'revise-post'(id) {
    const post = allSubmissions().find(p => p.id === id);
    if (!post) return;
    state.editingId = id;
    state.submitMode = post.mode === 'files' ? 'files' : 'review';
    state.draft = { ...draftDefaults, course: post.course, term: post.term, teacher: post.teacher, source: post.source, signature: post.signature, displayName: post.author, delivery: post.delivery || 'text', externalUrl: post.externalUrl || '', body: post.body || '', authConfirm: false };
    render(true);
    toast(`已加载稿件 ${id}，修改后将沿用原编号重新提交。`);
  },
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
    showDialog('退回稿件修改（原编号返修）', `<form class="stack" id="return-form" data-id="${esc(id)}">
      ${field('退回修改说明（投稿人可见）', '<textarea class="control" name="reason" rows="4" placeholder="例如：请抹除附件第 2 页的个人学号水印并替换文件" required></textarea>')}
      <div class="row"><button class="btn primary">确认退回</button>${btn('取消', 'close-dialog')}</div>
    </form>`);
  },
  'export-awards'() {
    const map = new Map();
    for (const p of publishedPosts()) {
      if (p.signature === 'anon') continue;
      const k = `${p.account}|${p.author}`;
      const row = map.get(k) || [p.account, p.author, p.signature === 'real' ? '实名' : '昵称', 0];
      row[3]++;
      map.set(k, row);
    }
    download(workbook([['认证学号', '公开署名', '署名方式', '去重过审篇数'], ...map.values()]), '摘星_过审公开署名发奖名单.xlsx');
    toast(`已按唯一稿件编号去重导出 ${map.size} 条公开署名发奖记录。`);
  },
  'mapping-template'() {
    download(workbook([['学院', '年级', '课程号', '模块', '建议修读学期', '变更角标'], [COLLEGE, '2026', '21190210', '专业必修与方向选修', '大三秋冬', '25级起调整'], [COLLEGE, '2026', '21190410', '微辅修', '大二秋冬', '微专业核心']]), '摘星_培养方案映射表模板.xlsx');
    toast('培养方案映射表模板（含动态模块与微辅修）已下载。');
  },
  'demo-import-link-review'() {
    const id = `ZX-2026-S${String(Math.floor(100 + Math.random() * 899))}`;
    state.posts.push({
      id, course: DEFAULT_ID, author: '周思远（实名）', signature: 'real', account: '322010xxxx',
      term: TERMS[2], teacher: '陈老师', source: '原创', delivery: 'link',
      externalUrl: 'https://www.cc98.org/topic/6188990',
      body: '【批量导入验收样例 · 仅提供稿件链接的课程评价】保留作者实名署名，先入待发布队列；发布后出现在课程详情页「课程评价栏」。',
      attachments: [], mode: 'review', queueType: 'staged', ratings: [5, 4, 4, 3, 5]
    });
    saveState('posts', state.posts);
    state.adminTab = 'queue';
    state.adminSelected = id;
    render(false);
    toast(`已导入仅链接课程评价 ${id} 至「待发布队列」，点击通过后可于课程评价栏验收。`);
  },
  'batch-save'() {
    if (!state.batchFiles.length) return toast('请先选择需要批量上传的附件。');
    const c = state.batchCourse;
    const n = state.batchFiles.length;
    if (state.batchPublishNow) {
      for (const f of state.batchFiles) {
        const id = `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        sessionBlobs.set(id, f);
        state.batchResources.push({ id, course: c, category: 2, type: typeFor(f.name) || 'PDF', title: f.name, size: formatBytes(f.size), author: '后台批量导入', downloads: 0, term: TERMS[2] });
      }
      saveState('batchResources', state.batchResources);
      toast(`已将 ${n} 份资料直接发布至《${courseOf(c).name}》。`);
    } else {
      const id = `ZX-2026-F${String(Math.floor(100 + Math.random() * 899))}`;
      const resources = state.batchFiles.map((f, idx) => {
        const rid = `${id}-${idx}`;
        sessionBlobs.set(rid, f);
        return { id: rid, title: f.name, type: typeFor(f.name) || 'PDF', size: formatBytes(f.size), category: 2 };
      });
      state.posts.push({ id, course: c, author: '生仪学习互助组', signature: 'nick', account: '322010xxxx', term: TERMS[2], teacher: '未知', source: '原创', delivery: 'file', body: '', resources, attachments: resources.map(r => r.id), mode: 'files', queueType: 'staged' });
      saveState('posts', state.posts);
      toast(`已将 ${n} 份资料以待发布状态 (${id}) 导入队列，二审核对后统一发布。`);
    }
    state.batchFiles = [];
    render(false);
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
    if (Object.hasOwn(state.draft, t.name) && t.type !== 'radio' && t.type !== 'checkbox') {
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
      state.mappings[`${COLLEGE}/${state.year}`] = buildDefaultCbeisPlan(state.year);
      saveState('mappings', state.mappings);
      render(false);
      toast(`已演示导入 ${files[0]?.name || '培养方案映射表'}。`);
    } else if (key === 'import-reviews') {
      actions['demo-import-link-review']();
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
    if (t.name === 'authConfirm') state.draft.authConfirm = t.checked;
    if (['source', 'signature', 'delivery'].includes(t.name)) {
      state.draft[t.name] = t.value;
      render(false);
    }
    return;
  }
  if (['dept', 'credit', 'campus', 'hasReviews', 'hasFiles', 'college', 'reviewTerm', 'reviewTeacher', 'reviewSort', 'batchCourse', 'batchPublishNow', 'access'].includes(t.name)) {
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
    if (!state.draft.authConfirm) return toast('请先勾选内容使用授权确认。');
    const isReview = state.submitMode === 'review';
    const id = state.editingId || `ZX-2026-${String(Math.floor(200 + Math.random() * 799))}`;
    const resources = state.submitFiles.map((file, idx) => {
      const rid = `${id}-f${idx}`;
      sessionBlobs.set(rid, file);
      return { id: rid, title: file.name, type: typeFor(file.name) || 'PDF', size: formatBytes(file.size), category: CATEGORIES.indexOf(state.draft.category) };
    });
    if (state.draft.cc98 && safeLink(state.draft.cc98, true)) {
      resources.push({ id: `${id}-cc98`, title: `CC98 · ${course.name}讨论帖`, type: 'LINK', size: '外部链接', category: 5, href: safeLink(state.draft.cc98, true) });
    }
    const authorName = state.draft.signature === 'anon' ? '匿名同学'
      : state.draft.signature === 'real' ? `${state.draft.displayName.trim() || '求是同学'}（实名）`
        : (state.draft.displayName.trim() || '求是小星');

    const record = {
      ...state.draft, id, course: course.id, mode: state.submitMode, ratings: [...state.ratings],
      account: '323010xxxx', author: authorName,
      body: isReview ? plain(state.draft.body.trim()) : '', resources, attachments: resources.map(r => r.id), queueType: 'pending'
    };
    const existingIdx = state.posts.findIndex(p => p.id === id);
    if (existingIdx >= 0) state.posts[existingIdx] = record; else state.posts.push(record);
    delete state.decisions[id];
    saveState('posts', state.posts);
    saveState('decisions', state.decisions);
    const wasRevision = Boolean(state.editingId);
    state.editingId = '';
    state.draft = { ...draftDefaults };
    state.ratings = ['', '', '', '', ''];
    state.submitFiles = [];
    state.adminSelected = id;
    render(false);
    toast(wasRevision ? `稿件 ${id} 已沿用原编号重新提交至待审队列。` : `投稿 ${id} 已提交至待审核队列。`);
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
  if (e.target.tagName !== 'DETAILS' || !e.target.dataset.modname) return;
  const name = e.target.dataset.modname;
  if (e.target.open) state.openModules.add(name); else state.openModules.delete(name);
}, true);

window.addEventListener('popstate', () => applyUrl(currentRoute(), true));
applyUrl(currentRoute(), false);
