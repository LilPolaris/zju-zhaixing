'use strict';

const icons = {
  home:'<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2z"/>',
  book:'<path d="M4 19V5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1 0-4h14M8 7h8m-8 4h6"/>',
  tree:'<rect x="8" y="3" width="8" height="5" rx="1"/><path d="M12 8v5M5 17v-4h14v4"/><rect x="2" y="17" width="6" height="4" rx="1"/><rect x="16" y="17" width="6" height="4" rx="1"/>',
  edit:'<path d="m14 5 5 5M4 20l4.5-1 12-12a2 2 0 0 0-4-4l-12 12zM12 20h8"/>',
  shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
  star:'<path d="m12 2 2.9 6.4 7 .8-5.2 4.8 1.4 7-6.1-3.6L5.9 21l1.4-7L2 9.2l7.1-.8z"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  right:'<path d="m9 6 6 6-6 6"/>', down:'<path d="m6 9 6 6 6-6"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>', external:'<path d="M13 5h6v6m0-6-8 8m7 1v5H5V6h5"/>',
  comment:'<path d="M21 11.5a8 8 0 0 1-8 8H4l1.7-3A8 8 0 1 1 21 11.5Z"/><path d="M9 11h7m-7 4h4"/>',
  file:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
  clip:'<path d="m9 12 5.5-5.5a2.1 2.1 0 1 1 3 3l-7 7a3.5 3.5 0 1 1-5-5l8-8a5 5 0 1 1 7 7l-8 8"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1m-1 7h1m-1 7h1"/>',
  expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5"/>',
  school:'<path d="m3 9 9-5 9 5v2H3zm2 9h14m-16 3h18M7 11v7m5-7v7m5-7v7"/>',
  user:'<circle cx="12" cy="8" r="3.5"/><path d="M4 20c.4-4 3.6-6 8-6s7.6 2 8 6"/>',
  logout:'<path d="M11 4H4v16h7m-3-8h12m-4-4 4 4-4 4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  bars:'<path d="M4 20V4m0 16h16M8 8h11M8 12h8m-8 4h5"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  download:'<path d="M12 4v12m-5-5 5 5 5-5M4 17v3h16v-3"/>',
  link:'<path d="m10 13 4-4m-5 7-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m3 1 1-1a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  check:'<path d="m5 12 4 4L19 6"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>',
  like:'<path d="M7 10H3v10h4m0-10 4-7c2 0 3 1 3 3l-1 4h5a2 2 0 0 1 2 2l-1.5 6a2 2 0 0 1-2 2H7z"/>',
  dislike:'<g transform="rotate(180 12 12)"><path d="M7 10H3v10h4m0-10 4-7c2 0 3 1 3 3l-1 4h5a2 2 0 0 1 2 2l-1.5 6a2 2 0 0 1-2 2H7z"/></g>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/>',
  folder:'<path d="M3 6h7l2 2h9v12H3z"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m9 3-1 3-3 1-2 4 2 2v4l4 3 3-1 3 1 4-3v-4l2-2-2-4-3-1-1-3z"/>'
};
const icon = (name, className = 'icon') => `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const mark = `<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M6 21C2 13 22 8 30 13s-5 16-16 16c-5 0-8-2-8-5" fill="none" stroke="#9ac5fb" stroke-width="1.15" stroke-linecap="round"/><path d="M18 5c1.2 7.1 3 8.9 10 10-7 1.2-8.8 3-10 10-1.2-7-3-8.8-10-10 7-1.1 8.8-2.9 10-10Z" fill="#fff"/><path d="M27 20c.5 2.9 1.2 3.6 4 4-2.8.5-3.5 1.2-4 4-.5-2.8-1.2-3.5-4-4 2.8-.4 3.5-1.1 4-4Z" fill="#ffcb68"/><circle cx="8" cy="10" r="1.4" fill="#ffcb68"/></svg>`;
const constellation = `<svg class="constellation" viewBox="0 0 1120 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><pattern id="sky-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#acd2ff" stroke-opacity=".16"/></pattern></defs>
  <rect width="1120" height="270" fill="url(#sky-grid)"/>
  <g fill="none" stroke="#9ecbff" stroke-width="1" opacity=".47"><path d="M0 190 58 133 114 149 173 71 223 99M20 79l38 54 8 84 67 32M114 149l53 69 58-29M173 71 145 19M1120 185l-55 35-68-43-68 26-56-65-42 25m98 40 24 67m44-93 42-73 69 17m-69-17-55-36-8-68"/><circle cx="1048" cy="135" r="104" opacity=".3"/><circle cx="1048" cy="135" r="76" opacity=".35"/><circle cx="62" cy="165" r="120" opacity=".36"/></g>
  <g fill="#a9cefa" opacity=".8"><circle cx="58" cy="133" r="3"/><circle cx="114" cy="149" r="3"/><circle cx="66" cy="217" r="2.5"/><circle cx="167" cy="218" r="2"/><circle cx="223" cy="99" r="2"/><circle cx="145" cy="19" r="2"/><circle cx="929" cy="203" r="3.5"/><circle cx="997" cy="177" r="3"/><circle cx="984" cy="68" r="2"/><circle cx="1065" cy="220" r="3"/><circle cx="873" cy="138" r="2.5"/></g>
  <g fill="#ffcc72"><path d="M173 60q1 10 11 11-10 1-11 11-1-10-11-11 10-1 11-11ZM1039 88q2 14 16 16-14 2-16 16-2-14-16-16 14-2 16-16Z"/><circle cx="225" cy="189" r="2"/><circle cx="831" cy="163" r="2"/></g>
</svg>`;

const college = '生物医学工程与仪器科学学院';
const credits = '浙江大学生物医学工程与仪器科学学院学生会出品';
const defaultId = '21120430';
const campuses = ['紫金港','玉泉','西溪','华家池','之江','舟山','海宁'];
const colleges = [college,'信息与电子工程学院','控制科学与工程学院','计算机科学与技术学院'];
const terms = ['2026-2027学年秋冬','2025-2026学年春夏','2025-2026学年秋冬','2024-2025学年春夏','2024-2025学年秋冬','2023-2024学年秋冬'];
const viewNames = {login:'认证登录',home:'首页总览',courses:'全部课程',curriculum:'培养方案',detail:'课程详情',teacher:'教师课程',submit:'课程投稿',admin:'管理后台'};
const shortViews = ['登录','首页','全部课程','培养方案','课程详情','教师课程','课程投稿','审核后台'];
const definitions = [
  ['21120430','电路与模拟电子技术',college,3.5,['紫金港','玉泉'],4.6,28,14,['陈老师','李老师','王老师'],2,'大二秋冬'],
  ['21120450','数字电路分析与设计',college,3,['紫金港'],4.5,19,8,['陈老师','李老师'],2,'大二春夏'],
  ['21190120','生物医学传感器',college,2.5,['玉泉','紫金港'],4.7,16,6,['王老师'],3,'大三秋冬'],
  ['061B0090','常微分方程','数学科学学院',2,['紫金港'],4.3,12,7,['赵老师'],1,'大二秋冬'],
  ['061B0170','概率论与数理统计','数学科学学院',2.5,['紫金港','海宁'],4.4,24,9,['周老师'],1,'大二春夏'],
  ['081C0130','工程图学','机械工程学院',3,['紫金港'],4.2,9,4,['吴老师'],1,'大一春夏'],
  ['21120180','信号与系统',college,3,['玉泉'],4.5,22,10,['陈老师','许老师'],3,'大二春夏'],
  ['21190210','医学图像处理',college,2,['玉泉'],null,0,0,['许老师'],3,'大三春夏'],
  ['051F0010','思想道德与法治','马克思主义学院',3,['紫金港'],4.3,8,2,['何老师'],0,'大一秋冬'],
  ['051F0320','大学英语','外国语学院',3,['紫金港'],4.4,11,4,['孙老师'],0,'大一秋冬'],
  ['061B0120','微积分(甲)II','数学科学学院',4.5,['紫金港'],4.6,18,12,['赵老师'],0,'大一春夏'],
  ['061C0160','大学物理(甲)','物理学院',4,['紫金港'],4.3,14,7,['林老师'],0,'大一春夏'],
  ['061B0180','复变函数与积分变换','数学科学学院',2,['紫金港'],4.4,8,5,['周老师'],1,'大二秋冬'],
  ['21120431','电路与模拟电子技术实验',college,1,['紫金港'],4.4,15,5,['李老师'],2,'大二秋冬'],
  ['21120230','微机原理与接口技术',college,3,['玉泉'],4.2,8,4,['许老师'],3,'大三秋冬'],
  ['21190320','医学电子学',college,2.5,['玉泉'],4.5,6,3,['王老师'],3,'大三春夏']
];
const courses = definitions.map(([id,name,dept,credit,sites,rating,reviews,files,teachers,module,semester]) =>
  ({id,name,dept,credit,sites,rating,reviews,files,teachers,module,semester}));
const courseMap = new Map(courses.map(course => [course.id,course]));
const courseOf = id => courseMap.get(id) || courseMap.get(defaultId);
const metrics = [
  ['推荐程度', ['非常不推荐','不太推荐','一般','比较推荐','非常推荐'], 4.6, [0,0,1,9,18], '#F59E0B','gold'],
  ['内容难度', ['非常简单','较简单','适中','较困难','非常困难'], 4.1, [0,1,4,14,9], '#EF4444','red'],
  ['工作量', ['非常少','较少','适中','较大','非常大'], 3.8, [0,2,7,13,6], '#EF4444','red'],
  ['考核难度', ['非常简单','较简单','适中','较困难','非常困难'], 3.2, [1,4,13,9,1], '#F97316','orange'],
  ['课程收获', ['非常少','较少','一般','较丰富','非常丰富'], 4.5, [0,0,2,10,16], '#F59E0B','gold']
];
const moduleNames = ['通识必修与自然科学模块','专业基础课程 A','专业基础课程 B','专业必修与方向选修模块'];
const reviewSections = ['总体评价','课程内容','作业、实验与工作量','考核方式与给分体验','学习与复习建议','推荐资源'];
const sampleReviews = [
  {id:'r1',course:defaultId,author:'求是小星',term:terms[2],teacher:'陈老师',site:'紫金港',role:'专业必修',grade:'90-94',source:'原创',ratings:[5,4,4,3,5],up:42,down:2,date:'2026-03-05',attachments:['m1'],sections:[
    '前半学期是电路分析，后半学期做放大电路。把等效模型和实际电路对上以后，后续做传感器时会经常用到。',
    '从基尔霍夫定律、戴维南等效讲到二极管、三极管、运放与反馈。三极管的静态工作点和交流小信号分析最好分开梳理。',
    '作业以计算题为主，每周大概花两到三小时。配套实验另开课，提前预习示波器和信号发生器的用法会省不少时间。',
    '期末以电路分析和综合计算为主。建议把近年的练习当整卷限时做一遍，做完再对照讲义检查符号和方向。',
    '先画出直流通路再画交流等效图。推导卡住时，用仿真核对量级和趋势，再回头看假设是否合理。',
    '配套讲义里的运放例题，以及下面这份三极管与运放专题笔记。']},
  {id:'r2',course:defaultId,author:'匿名同学',term:terms[4],teacher:'李老师',site:'玉泉',role:'专业必修',grade:'不公开',source:'CC98 授权转载',ratings:[4,4,3,3,5],up:29,down:1,date:'2025-09-18',attachments:['m10'],sections:[
    '课上例题覆盖面广，最有帮助的是反复练习从实际电路简化出可计算的模型。',
    '重点是线性网络、基本放大电路与运放应用。反馈章节建议先弄清输入和输出信号如何取样。',
    '前几周题目短，后期一道综合题可能要推好几页。做完作业及时订正会比期末集中刷题轻松。',
    '期末有基础模型识别，也有跨章节综合题。增益、输入电阻和输出电阻建议在卷面上分开写。',
    '用一张纸列出常见放大电路的输入、输出端口，再从模型推一次，不用把表格逐项硬背。',
    '学在浙大的课堂例题和 CC98 学习讨论。']},
  {id:'r3',course:defaultId,author:'实验台 07',term:terms[2],teacher:'王老师',site:'紫金港',role:'跨专业选修',grade:'85-89',source:'原创',ratings:[5,5,4,4,4],up:16,down:0,date:'2026-03-18',attachments:[],sections:[
    '跨专业选修时，前半学期补基础花了些时间，后半学期能独立看懂简单运放电路，收获很明显。',
    '时域分析、三极管偏置和运放是我反复翻讲义的三块内容。','习题量逐渐增加，考前适合把错题按模型分类。',
    '建议留出检查单位与电流方向的时间，计算量比平时单道作业题大。','先补复数和基础物理，再跟着课堂推导做一遍。',
    '课程大纲和小信号模型复习笔记。']},
  {id:'r4',course:'21120180',author:'四季青',term:terms[1],teacher:'陈老师',site:'玉泉',role:'专业必修',grade:'90-94',source:'原创',ratings:[5,4,3,4,5],up:21,down:0,date:'2026-06-28',attachments:['s1'],sections:[
    '傅里叶变换建议跟着信号的时域图一起学，弄清为什么变换比背性质更重要。','从卷积到频域分析，和后续医学图像处理衔接紧密。',
    '平时练习重在推导，作业容易错在积分边界。','期末题型和作业接近，注意连续与离散信号的区别。',
    '画图先于套公式，卷积题最好先判断非零区间。','可参考附带的频域复习笔记。']},
  {id:'r5',course:'21190120',author:'匿名同学',term:terms[1],teacher:'王老师',site:'玉泉',role:'专业必修',grade:'不公开',source:'原创',ratings:[5,3,3,3,5],up:18,down:0,date:'2026-06-26',attachments:[],sections:[
    '喜欢把电路用在具体测量问题里的同学会很有收获。','从电阻、电容式传感器讲到生理信号采集。',
    '阅读和小组任务可以提前分工。','重点是理解测量链路和误差来源。','用系统框图串起激励、调理、采样三部分。','推荐回看电路课的运放部分。']}
];
const categories = ['全部','课件大纲','复习笔记','历年练习','实验指导','CC98 相关帖'];
const sampleFiles = [
  ['m1',defaultId,2,'PDF','电路与模拟电子技术_三极管与运放核心复习笔记_2025秋冬.pdf','2.4 MB','求是小星',126],
  ['m2',defaultId,2,'PDF','模拟电路_等效模型与反馈速查.pdf','1.1 MB','实验台 07',83],
  ['m3',defaultId,3,'ZIP','电路与模拟电子技术_历年练习与解析.zip','8.6 MB','生仪学习互助组',97],
  ['m4',defaultId,1,'PDF','电路与模拟电子技术_课程大纲.pdf','540 KB','生仪学习互助组',61],
  ['m5',defaultId,1,'PDF','模拟电子技术_章节与考核范围.pdf','420 KB','玉泉同学',42],
  ['m6',defaultId,1,'PDF','电路分析_配套讲义索引.pdf','640 KB','生仪学习互助组',37],
  ['m7',defaultId,2,'PDF','戴维南等效与叠加定理_例题.pdf','1.8 MB','玉泉同学',52],
  ['m8',defaultId,2,'PDF','小信号放大电路_计算思路.pdf','2.1 MB','求是小星',64],
  ['m9',defaultId,2,'PDF','模拟电路_期末复习提纲.pdf','3.2 MB','实验台 07',68],
  ['m10',defaultId,5,'LINK','CC98 / 模拟电路复习经验讨论','—','CC98 授权转载',43],
  ['m11',defaultId,3,'PDF','模拟电路_期中模拟练习.pdf','880 KB','玉泉同学',50],
  ['m12',defaultId,3,'ZIP','运算放大器_自测题与参考解.zip','1.3 MB','生仪学习互助组',49],
  ['m13',defaultId,4,'PDF','电路实验_示波器速查指南.pdf','1.2 MB','实验台 07',31],
  ['m14',defaultId,4,'PDF','模拟电路实验_预习记录模板.pdf','870 KB','生仪学习互助组',25],
  ['s1','21120180',2,'PDF','信号与系统_频域变换复习笔记.pdf','3.1 MB','四季青',68],
  ['s2','21120450',3,'ZIP','数字电路_时序逻辑练习.zip','4.2 MB','生仪学习互助组',56]
].map(([id,course,category,type,title,size,author,downloads]) => ({id,course,category,type,title,size,author,downloads,term:terms[2]}));
const editorTemplate = `## 总体评价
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
  {id:'q1',course:defaultId,author:'求是小星',signature:'nick',account:'323010xxxx',term:terms[2],teacher:'陈老师',source:'原创',body:'## 总体评价\n把小信号模型和实际放大电路对照着学，第二学期做传感器实验时很受用。\n\n## 学习与复习建议\n先分清直流工作点与交流通路，最后用模拟仿真检查数量级。',attachments:['m1'],mode:'review',status:'pending'},
  {id:'q2',course:'21120450',author:'匿名同学',signature:'anon',account:'324010xxxx',term:terms[2],teacher:'李老师',source:'原创',body:'时序逻辑建议把波形图画在草稿纸上再写状态转移表。',attachments:['s2'],mode:'review',status:'pending'},
  {id:'q3',course:'21120180',author:'四季青',signature:'nick',account:'323010xxxx',term:terms[1],teacher:'陈老师',source:'原创',body:'频域部分我整理了三张性质对照表，包含连续和离散两类例题。',attachments:['s1'],mode:'files',status:'pending'},
  {id:'q4',course:'21190120',author:'匿名同学',signature:'anon',account:'325010xxxx',term:terms[1],teacher:'王老师',source:'原创',body:'课设适合先画测量信号链，再根据噪声来源决定调理电路。',attachments:[],mode:'review',status:'pending'},
  {id:'q5',course:'061B0090',author:'小满',signature:'nick',account:'324010xxxx',term:terms[2],teacher:'赵老师',source:'原创',body:'一阶方程判断类型比直接试公式更快，建议把书后的典型题分类。',attachments:[],mode:'review',status:'pending'}
];

const currentRoute = () => location.hash.startsWith('#view=') ? location.hash : location.search;
const params = new URLSearchParams(currentRoute().replace(/^#/,''));
const validView = view => Object.hasOwn(viewNames,view);
const readState = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(`zju-prototype-v1-${key}`)) ?? fallback; }
  catch { return fallback; }
};
const saveState = (key, value) => {
  try { localStorage.setItem(`zju-prototype-v1-${key}`,JSON.stringify(value)); }
  catch { /* The current session remains interactive when storage is disabled. */ }
};
const draftDefaults = {course:'',term:'',teacher:'',classroom:'',site:'',role:'',grade:'',source:'原创',originalLink:'',originalAuthor:'',signature:'nick',nick:'',body:'',cc98:'',category:'复习笔记'};
const state = {
  view:validView(params.get('view')) ? params.get('view') : readState('signed',false) ? 'home' : 'login',
  clean:params.get('clean') === '1', course:courseOf(params.get('course')).id, teacher:params.get('teacher') || '陈老师',
  query:params.get('q') || '', dept:'', credit:'', campus:'', hasReviews:false, hasFiles:false, layout:'grid', expandPool:false,
  year:'2024',college, modules:new Set([0,1,2,3]), detailTab:'reviews', category:0, reviewTerm:'', reviewTeacher:'', reviewSort:'likes',
  submitMode:'review', draft:{...draftDefaults}, ratings:['','','','',''], submitFiles:[],
  loginEmail:'', emailCode:'', emailTarget:'', adminTab:'queue', adminSelected:'q1', adminEdits:{}, batchCourse:defaultId, batchFiles:[],
  votes:readState('votes',{}), downloads:readState('downloads',{}), decisions:readState('decisions',{}),
  posts:readState('posts',[]), batchResources:readState('batchResources',[]), mappings:readState('mappings',{}),
  access:readState('access','全校浙大统一认证强制登录'), admins:readState('admins',['3230100001','3230100002'])
};
const localFiles = new Map();
const $ = (selector, root = document) => root.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"'\u00b7]/g,char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','\u00b7':' / '})[char]);
const plain = value => String(value ?? '').replaceAll('\u00b7',' / ');
function renderMarkdown(value) {
  const inline = text => {
    const fragments = [];
    let position = 0;
    for (const match of text.matchAll(/`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g)) {
      const [raw,code,bold,label,url] = match;
      fragments.push(esc(text.slice(position,match.index)));
      const href = url && safeLink(url);
      fragments.push(code ? `<code>${esc(code)}</code>` : bold ? `<strong>${esc(bold)}</strong>`
        : href ? `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>` : esc(raw));
      position = match.index + raw.length;
    }
    return fragments.join('') + esc(text.slice(position));
  };
  return String(value ?? '').trim().split(/\r?\n/).map(line => {
    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    if (heading) return `<p class="prose-heading">${inline(heading[2])}</p>`;
    return line.trim() ? `<p>${inline(line)}</p>` : '';
  }).join('') || '<p class="hint">填写正文后可在此预览。</p>';
}
const pill = (copy, tone = '', symbol = '') => `<span class="pill ${tone}">${symbol ? icon(symbol) : ''}${esc(copy)}</span>`;
const btn = (copy, action, value = '', style = '', symbol = '', extra = '') => `<button type="button" class="btn ${style}" data-act="${action}" data-value="${esc(value)}" ${extra}>${symbol ? icon(symbol) : ''}${esc(copy)}</button>`;
const tile = (name,tone = '') => `<span class="tile-icon ${tone}">${icon(name)}</span>`;
const notice = (copy,tone = '',symbol = 'info') => `<div class="notice ${tone}">${icon(symbol)}<span>${esc(copy)}</span></div>`;
const select = (name, options, value, extra = '') => `<select class="control" name="${name}" ${extra}>${options.map(entry => {
  const [key,label] = Array.isArray(entry) ? entry : [entry,entry];
  return `<option value="${esc(key)}" ${key === value ? 'selected' : ''}>${esc(label)}</option>`;
}).join('')}</select>`;
const field = (label, contents, extra = '') => `<label class="field ${extra}"><span>${esc(label)}</span>${contents}</label>`;
const empty = (copy, symbol = 'folder') => `<div class="empty">${icon(symbol)}<p>${esc(copy)}</p></div>`;
const heading = (title, subtitle = '', label = '', symbol = '') => `<header class="page-heading">${label ? `<div class="overline">${symbol ? icon(symbol) : ''}${esc(label)}</div>` : ''}<h1>${esc(title)}</h1>${subtitle ? `<p>${esc(subtitle)}</p>` : ''}</header>`;
const brand = () => `<span class="brand"><span class="brand-mark">${mark}</span><span><strong>ZJU 摘星课程导航</strong><small>课程评价与学习资料共享平台</small></span></span>`;
const footer = () => `<footer class="footer">${icon('school')}${credits}</footer>`;
const urlFor = (view, options = {}, clean = state.clean) => {
  const search = new URLSearchParams({view,...options});
  if (clean) search.set('clean','1');
  return `${location.protocol === 'file:' ? '#' : '?'}${search}`;
};
const link = (view,copy,extra = {},classes = '',symbol = '') => `<a class="${classes}" data-nav href="${esc(urlFor(view,extra))}">${esc(copy)}${symbol ? icon(symbol) : ''}</a>`;
const navLink = (view,symbol,active) => `<a class="nav-link ${active ? 'active' : ''}" ${active ? 'aria-current="page"' : ''} data-nav href="${esc(urlFor(view))}">${icon(symbol)}${viewNames[view]}</a>`;
const switcher = () => {
  $('#switcher').hidden = state.clean;
  $('#switcher').innerHTML = state.clean ? '' : `<nav class="switchbar" aria-label="原型视图快速切换栏">
    <span class="switch-brand">${icon('grid')}原型视图切换</span><div class="switch-links">
    ${Object.keys(viewNames).map((view,index) => `<a data-nav href="${esc(urlFor(view,view === 'detail' ? {course:state.course} : view === 'teacher' ? {teacher:state.teacher} : {}))}" class="${view === state.view ? 'active' : ''}" ${view === state.view ? 'aria-current="page"' : ''}>${shortViews[index]}</a>`).join('')}
    </div><a class="clean-link" data-nav href="${esc(urlFor(state.view,currentOptions(),true))}">${icon('expand')}纯净视图</a>
  </nav>`;
};
function currentOptions() {
  if (state.view === 'detail') return {course:state.course,...(state.detailTab === 'files' ? {tab:'files'} : {})};
  if (state.view === 'teacher') return {teacher:state.teacher};
  if (state.view === 'courses' && state.query) return {q:state.query};
  if (state.view === 'submit') return {mode:state.submitMode,...(state.draft.course ? {course:state.draft.course} : {})};
  return {};
}
const shell = content => `<aside class="sidebar">
  <a data-nav href="${esc(urlFor('home'))}" aria-label="ZJU 摘星课程导航首页">${brand()}</a>
  <p class="nav-label">课程探索</p><nav class="side-nav" aria-label="课程探索">
    ${navLink('home','home',state.view === 'home')}${navLink('courses','book',['courses','detail','teacher'].includes(state.view))}${navLink('curriculum','tree',state.view === 'curriculum')}
  </nav><p class="nav-label">参与共建</p><nav class="side-nav" aria-label="参与共建">
    ${navLink('submit','edit',state.view === 'submit')}${navLink('admin','shield',state.view === 'admin')}
  </nav><div class="side-bottom"><div class="identity"><span class="avatar">Z</span><span><strong>浙大学习者</strong><small>原型演示账号</small></span>
  <button type="button" class="icon-only" data-act="logout" aria-label="退出演示登录" title="退出演示登录">${icon('logout')}</button></div></div>
  </aside><div class="shell"><header class="mast"><div class="breadcrumbs">${icon('school')}<a data-nav href="${esc(urlFor('home'))}">摘星课程导航</a>${icon('right')}<strong>${viewNames[state.view]}</strong></div>
  <div class="mast-status"><span class="status-dot"></span>浙大校内共享</div></header><main class="main" id="main" tabindex="-1">${content}</main>${footer()}</div>`;

function loginView() {
  return `<div class="login-shell"><main class="login-main" id="main" tabindex="-1">${constellation}
    <section class="card login-card"><header class="login-header">${constellation.replace('sky-grid','login-grid').replace('#sky-grid','#login-grid')}${brand()}</header>
    <div class="login-body"><div class="login-stats"><div><strong>312</strong><span>门课程</span></div><div><strong>648</strong><span>篇经验</span></div><div><strong>1,240</strong><span>份学习资料</span></div></div>
    ${notice('面向浙江大学在校师生开放，进站需完成校内实名身份核验','', 'shield')}
    ${btn('浙江大学统一身份认证登录','login','','primary','external')}
    <p class="hint">点击即可体验离线认证演示。</p>
    <details class="login-email" ${state.emailCode ? 'open' : ''}><summary>@zju.edu.cn 校内邮箱验证码登录</summary>
    <form class="stack" id="email-form">
      ${field('校内邮箱',`<input class="control" type="email" name="email" placeholder="name@zju.edu.cn" value="${esc(state.loginEmail)}" pattern="[^\\s@]+@zju\\.edu\\.cn" required>`)}
      <div class="row">${btn('发送 6 位验证码','send-code','','soft')}<span class="hint" id="email-code" aria-live="polite">${state.emailCode ? `演示验证码 ${state.emailCode}` : '验证码为离线演示'}</span></div>
      ${field('6 位验证码','<input class="control" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required>')}
      <button class="btn primary">验证并登录</button>
    </form></details></div></section></main>${footer()}</div>`;
}
function homeView() {
  const stats = [['book','','已建档课程','312'],['comment','gold','过审课程评价','648'],['folder','green','共享学习资料','1,240']];
  return `<section class="hero">${constellation}<div class="overline">${icon('star')}ZJU COURSE GUIDE</div><h1>摘星课程导航</h1><p>查课程、看修读经验、找学习资料。</p>
    <form class="hero-search" id="home-search">${icon('search')}<input name="q" type="search" autocomplete="off" placeholder="搜索课程号（如 21120430）、课程名称或任课教师..." aria-label="搜索课程号、课程名称或任课教师"><button class="btn primary">搜索${icon('arrow')}</button></form></section>
    <section class="stats" aria-label="平台收录概览">${stats.map(([symbol,tone,label,num]) => `<div class="card stat">${tile(symbol,tone)}<div><p>${label}</p><strong>${num}</strong></div></div>`).join('')}</section>
    <a class="card curriculum-banner" data-nav href="${esc(urlFor('curriculum'))}"><div class="row">${tile('tree')}<div><h2>生仪学院 2021-2026 级培养方案课程树</h2><p>按年级和培养模块查看课程及建议修读学期</p></div></div><span class="btn soft">查看方案${icon('arrow')}</span></a>
    <div class="twocol"><section class="card feed"><header class="row between"><h2 class="section-title">${icon('comment')}最新过审课程评价</h2>${link('courses','查找课程',{},'text-link','right')}</header>
      ${[...reviewsAll()].sort((a,b) => b.date.localeCompare(a.date)).slice(0,3).map(r => `<article class="feed-item">${tile('comment','gold')}<a class="min0" data-nav href="${esc(urlFor('detail',{course:r.course}))}"><span class="hint">${esc(r.date)} / ${esc(r.author)}</span><h3>${esc(courseOf(r.course).name)}</h3><p>${esc((r.sections?.[0] || r.body || '').replace(/^#+\s*/gm,'').slice(0,74))}</p></a></article>`).join('')}
    </section><section class="card feed"><header class="row between"><h2 class="section-title">${icon('folder')}近期新增学习资料</h2>${link('detail','查看资料库',{course:defaultId,tab:'files'},'text-link','right')}</header>
      ${[...publishedFiles().filter(r => !sampleFiles.includes(r)).reverse(),sampleFiles[0],sampleFiles[2],sampleFiles[14]].slice(0,3).map(r => `<article class="feed-item">${tile(r.type === 'LINK' ? 'link' : 'file')}<a class="min0" data-nav href="${esc(urlFor('detail',{course:r.course,tab:'files'}))}">${pill(r.type,'blue')}<h3>${esc(r.title)}</h3><p>${esc(courseOf(r.course).name)} / ${esc(r.size)}</p></a></article>`).join('')}
    </section></div>`;
}

const totalReviews = course => course.reviews + reviewsAll().filter(r => r.course === course.id && !sampleReviews.includes(r)).length;
const totalFiles = course => course.files + publishedFiles().filter(r => r.course === course.id && !sampleFiles.includes(r)).length;
const cardCourse = (course, inPlan = false) => `<a class="card course-card" data-nav href="${esc(urlFor('detail',{course:course.id}))}">
  <div><div class="row between"><span class="course-code">${course.id}</span>${course.rating ? pill(`${inPlan ? '推荐度 ' : ''}${course.rating.toFixed(1)}`,'gold','star') : ''}</div><h3>${esc(course.name)}</h3></div>
  <div class="course-meta">${inPlan ? pill(course.semester,'blue','clock') : pill(course.dept,'blue')}<span>${course.credit} 学分</span>
  ${inPlan && course.id === '21190210' ? pill('25级起培养方案调整','orange') : ''}</div>
  <div class="course-foot"><span>${icon('comment')}${totalReviews(course)} 篇评价</span><span>${icon('clip')}${totalFiles(course)} 份资料</span>${icon('right')}</div>
</a>`;
const courseMatches = course => {
  const query = state.query.trim().toLowerCase();
  return [course.id,course.name,...course.teachers].some(value => value.toLowerCase().includes(query))
    && (!state.dept || course.dept === state.dept) && (!state.credit || String(course.credit) === state.credit)
    && (!state.campus || course.sites.includes(state.campus)) && (!state.hasReviews || totalReviews(course)) && (!state.hasFiles || totalFiles(course));
};
const switchFilter = (name,label,checked) => `<label class="switch"><input name="${name}" type="checkbox" role="switch" ${checked ? 'checked' : ''}>${label}</label>`;
function courseResults() {
  const found = courses.filter(courseMatches);
  const filtered = state.query.trim() || state.dept || state.credit || state.campus || state.hasReviews || state.hasFiles;
  const visible = filtered || state.expandPool ? found : found.slice(0,8);
  return `<div class="result-head row between"><span>共 <strong>${found.length}</strong> 门演示课程 ${visible.length < found.length ? `/ 显示前 ${visible.length} 门` : ''}</span>${filtered ? btn('清除筛选','clear-filters') : ''}</div>
    ${visible.length ? `<div class="${state.layout === 'grid' ? 'course-grid' : 'course-list'}">${visible.map(c => cardCourse(c)).join('')}</div>` : `<div class="card">${empty('没有符合条件的课程，试试更换关键词或清除筛选。','search')}</div>`}
    ${visible.length < found.length ? `<div class="row" style="margin-top:12px">${btn('显示其余课程','expand-pool','','soft','down')}</div>` : ''}`;
}
function coursesView() {
  const depts = [...new Set(courses.map(c => c.dept))];
  const creditOptions = [...new Set(courses.map(c => c.credit))].sort((a,b) => a-b).map(c => [String(c),`${c} 学分`]);
  return `${heading('全部课程','全校课程共用一个课程池，每门课按唯一课程号建档。','课程目录','book')}
  <section class="card filters" aria-label="课程筛选">
  ${field('关键词',`<input class="control" type="search" id="course-search" value="${esc(state.query)}" placeholder="课程号 / 课程名 / 教师">`)}
  ${field('开课院系',select('dept',[['','全部院系'],...depts],state.dept))}
  ${field('学分',select('credit',[['','不限学分'],...creditOptions],state.credit))}
  ${field('上课校区',select('campus',[['','全部校区'],...campuses],state.campus))}
  <div class="filter-bottom"><div class="row">${switchFilter('hasReviews','仅看有评价',state.hasReviews)}${switchFilter('hasFiles','仅看有学习资料',state.hasFiles)}</div>
  <div class="segmented" aria-label="课程显示方式">${btn('网格','layout','grid',state.layout === 'grid' ? 'active' : '','grid',`aria-label="网格卡片视图" aria-pressed="${state.layout === 'grid'}"`)}${btn('列表','layout','list',state.layout === 'list' ? 'active' : '','list',`aria-label="紧凑列表视图" aria-pressed="${state.layout === 'list'}"`)}</div></div></section>
  <div id="course-results" aria-live="polite">${courseResults()}</div>`;
}
function curriculumView() {
  const imported = state.mappings[`${state.college}/${state.year}`];
  const display = imported || (state.college === college ? courses : []);
  return `${heading('培养方案','按学院与入学年级查找培养要求，所有课程卡片链接至共用课程档案。','学院 / 年级','tree')}
    <div class="stack"><section class="card chooser">${field('选择学院',select('college',colleges.map((c,i) => [c,i ? `${c} (二期拓展)` : c]),state.college))}
    <div><p class="field" id="year-label" style="margin-bottom:6px">选择年级版本</p><div class="row years" aria-labelledby="year-label">${['2026','2025','2024','2023','2022','2021'].map(year => btn(`${year}级`,'year',year,state.year === year ? 'active' : '','',`aria-pressed="${state.year === year}"`)).join('')}</div></div></section>
    ${notice(imported ? `正在查看 ${state.college} ${state.year} 级本地导入方案。` : state.college !== college ? `${state.college} ${state.year} 级为二期拓展，导入映射表后可浏览。` : `当前查看 ${state.year} 级方案。${Number(state.year) >= 2025 ? '医学图像处理自 2025 级起有调整，请核对建议修读学期。' : '建议结合对应年级的教务培养方案核对选课要求。'}`,'','tree')}
    ${display.length ? moduleNames.map((name,index) => {
      const matches = display.filter(c => c.module === index).map(c => !imported && Number(state.year) >= 2025 && c.id === '21190210' ? {...c,semester:'大三秋冬'} : c);
      return `<details class="card module" data-module="${index}" ${state.modules.has(index) ? 'open' : ''}>
      <summary><span class="tile-icon">${String(index+1).padStart(2,'0')}</span><h2 class="section-title">${name}</h2>${pill(`${matches.length} 门`)}${icon('down','icon chevron')}</summary>
      <div>${matches.length ? `<div class="course-grid">${matches.map(c => cardCourse(c,true)).join('')}</div>` : empty('本版本暂无该模块课程。')}</div></details>`;
    }).join('') : `<div class="card">${empty('该学院和年级暂未导入培养方案。','tree')}</div>`}</div>`;
}

const publishedPosts = () => [...queue,...state.posts].filter(post => state.decisions[post.id]?.status === 'approved');
function reviewsAll() {
  return [...sampleReviews,...publishedPosts().filter(post => post.mode === 'review').map(post => ({
    ...post,body:state.decisions[post.id].body,up:0,down:0,date:state.decisions[post.id].date
  }))];
}
function publishedFiles() {
  const approved = publishedPosts().flatMap(post => (post.resources || []).map(resource => ({
    ...resource,course:post.course,author:post.author,term:post.term,downloads:0
  })));
  return [...sampleFiles,...state.batchResources,...approved];
}
const typeFor = name => ({pdf:'PDF',zip:'ZIP',png:'IMG',jpeg:'IMG',jpg:'IMG',webp:'IMG',gif:'IMG'}[name.split('.').pop().toLowerCase()]);
const amount = bytes => bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1,Math.round(bytes / 1024))} KB`;
const tabBar = (choices,active,action,label) => `<div class="tabs" aria-label="${label}">${choices.map(([value,copy,num]) => `<button class="tab ${value === active ? 'active' : ''}" type="button" data-act="${action}" data-value="${value}" aria-pressed="${value === active}">${copy}${num == null ? '' : ` <span class="count">(${num})</span>`}</button>`).join('')}</div>`;
function detailView() {
  const course = courseOf(state.course);
  const isCircuit = course.id === defaultId;
  const matching = reviewsAll().filter(review => review.course === course.id);
  const title = `<span class="overline">${icon('book')}课程档案 / ${course.id}</span><h1>${esc(course.name)}</h1>
    <div class="row">${pill(isCircuit ? '生仪21-26级 专业基础B' : moduleNames[course.module],'blue')}${pill(course.dept)}</div>`;
  const facts = `<div class="facts"><div><small>学分</small><strong>${course.credit}</strong></div><div><small>开课学期</small><strong>${course.semester.slice(-2)}</strong></div><div><small>校区</small><strong>${course.sites.join(' / ')}</strong></div></div>`;
  const actions = `<div class="row action-row"><a class="btn primary" data-nav href="${esc(urlFor('submit',{course:course.id,mode:'review'}))}">${icon('plus')}写课程评价</a>
  <a class="btn soft" data-nav href="${esc(urlFor('submit',{course:course.id,mode:'files'}))}">${icon('plus')}上传学习资料</a></div>`;
  return `<div class="stack"><div class="twocol detail-grid"><section class="card pad">${title}${facts}
    <h2 class="section-title">任课教师</h2><div class="row teacher-chips">${course.teachers.map(teacher => `<a class="btn" data-nav href="${esc(urlFor('teacher',{teacher}))}">${icon('user')}${teacher}${icon('external')}</a>`).join('')}</div>
    <p class="hint">不设教师个人评分，点击教师查看其开设的全部课程 ↗</p>${actions}</section>
    <section class="card pad"><header class="metric-head"><div class="row between"><h2 class="section-title">${icon('bars')}五维量化评价</h2>${pill(`有效样本 N=${totalReviews(course)}`,'blue')}</div>
    <p class="hint">采用 1-5 分独立统计（支持不评价） / 难度与工作量等描述性指标不计入推荐程度</p></header>
    ${isCircuit ? `<div class="metric-list">${[0,4,1,2,3].map(i => metricRow(i,matching.filter(r => !sampleReviews.includes(r)))).join('')}</div>` : empty(course.reviews ? '本课程已建档，五维分布暂未导入。可在下方查看已收录的修读样例。' : '暂无五维数据，欢迎分享首次修读经验。','bars')}</section></div>
    ${isCircuit ? `<section class="card bridge" aria-label="课程衔接">${pill('← 建议先修：微积分(甲)II、大学物理(甲)','green')}${pill('→ 后续关联：数字电路分析与设计、生物医学传感器、医学电子学','blue')}</section>` : ''}
    ${tabBar([['reviews','课程评价与学习经验',totalReviews(course)],['files','学习资料库',totalFiles(course)]],state.detailTab,'detail-tab','课程详情标签')}
    ${state.detailTab === 'reviews' ? reviewPanel(course,matching) : filePanel(course)}</div>`;
}
function metricRow(index,newReviews) {
  const [name,labels,seed,base,originalColor,originalTone] = metrics[index];
  const distribution = [...base];
  const additional = newReviews.map(review => Number(review.ratings?.[index])).filter(value => value >= 1 && value <= 5);
  additional.forEach(value => { distribution[value-1]++; });
  const count = distribution.reduce((sum,value) => sum + value,0);
  const points = distribution.reduce((sum,value,index) => sum + value * (index+1),0);
  const score = additional.length ? Number((points / count).toFixed(1)) : seed;
  const tone = !additional.length || originalTone === 'gold' ? originalTone : score <= 2.4 ? 'green' : score <= 3.6 ? 'orange' : 'red';
  const color = additional.length && tone !== originalTone ? `var(--${tone})` : originalColor;
  const descriptions = distribution.map((number,i) => `${i+1} 分 ${number} 人`);
  return `<div class="metric-row" tabindex="0" aria-label="${name} ${score.toFixed(1)} / 5.0，${descriptions.join('，')}">
    <strong>${name}</strong><span class="track"><span style="width:${Math.round(score*20)}%;background:${color}"></span></span><span>${score.toFixed(1)} / 5.0</span>
    ${pill(labels[Math.round(score)-1],tone)}<span class="chart-tooltip" aria-hidden="true">${descriptions.map(copy => `<span>${copy}</span>`).join('')}</span></div>`;
}
const voter = (review, direction) => (review[direction] || 0) + Number(state.votes[review.id] === direction);
const attachment = id => publishedFiles().find(file => file.id === id) || state.posts.flatMap(post => post.resources || []).find(file => file.id === id);
function reviewPanel(course,reviews) {
  const active = reviews.filter(r => (!state.reviewTerm || r.term === state.reviewTerm) && (!state.reviewTeacher || r.teacher === state.reviewTeacher));
  active.sort(state.reviewSort === 'latest' ? (a,b) => b.date.localeCompare(a.date) : (a,b) => voter(b,'up') - voter(a,'up') || b.date.localeCompare(a.date));
  return `<div class="row"><label class="field">修读学期${select('reviewTerm',[['','全部学期'],...new Set([...reviews.map(r => r.term),...terms])],state.reviewTerm)}</label>
    <label class="field">任课教师${select('reviewTeacher',[['','全部教师'],...new Set([...course.teachers,...reviews.map(r => r.teacher).filter(Boolean)])],state.reviewTeacher)}</label>
    <label class="field">排序${select('reviewSort',[['likes','高赞优先'],['latest','最新发布']],state.reviewSort)}</label></div>
    ${active.length ? active.map(reviewCard).join('') : `<div class="card">${empty(reviews.length ? '当前筛选条件下暂无评价。' : '该课暂无可浏览的评价样例。','comment')}</div>`}`;
}
function reviewCard(r) {
  const names = [r.term,r.teacher && `任课：${r.teacher}`,r.site,r.role,r.grade && `成绩：${r.grade}`,r.source].filter(Boolean);
  const files = (r.attachments || []).map(attachment).filter(Boolean);
  return `<article class="card review"><header><div class="row between"><div class="row"><span class="avatar">${esc(r.author.slice(0,1))}</span><h3>${esc(r.author)} ${r.author !== '匿名同学' ? pill('昵称','blue') : ''}</h3></div><time class="hint" datetime="${r.date}">${r.date}</time></div>
    <div class="row" style="margin-top:8px">${names.map(n => pill(n)).join('')}</div></header>
    <div class="row" style="margin-top:8px">${metrics.map(([name],i) => {
      const rating = Number(r.ratings?.[i]);
      const tone = !rating ? '' : i === 0 || i === 4 ? 'gold' : rating <= 2 ? 'green' : rating === 3 ? 'orange' : 'red';
      return pill(`${name} ${rating || '不评价'}`,tone);
    }).join('')}</div>
    ${r.sections ? `<div class="copy">${r.sections.map((copy,i) => `<div><h4>${reviewSections[i]}</h4><p>${esc(copy)}</p></div>`).join('')}</div>` : `<div class="prose">${renderMarkdown(r.body)}</div>`}
    ${files.length ? `<div class="row">${files.map(file => btn(file.type === 'LINK' ? 'CC98 相关帖' : file.title,'resource',file.id,'soft',file.type === 'LINK' ? 'link' : 'clip')).join('')}</div>` : ''}
    <div class="row review-actions" data-review="${r.id}">${voteButtons(r)}</div></article>`;
}
function voteButtons(review) {
  return [['up','赞同','like'],['down','反对','dislike']].map(([value,label,symbol]) => {
    const active = state.votes[review.id] === value;
    return btn(`${label} (${voter(review,value)})`,'vote',value,active ? 'active' : '',symbol,`aria-pressed="${active}"`);
  }).join('');
}
function filePanel(course) {
  const files = publishedFiles().filter(file => file.course === course.id);
  const visible = files.filter(file => !state.category || state.category === file.category);
  return `<div class="row" aria-label="学习资料分类">${categories.map((name,i) => btn(`${name} (${i ? files.filter(file => file.category === i).length : files.length})`,'file-category',i,state.category === i ? 'active' : '','',`aria-pressed="${state.category === i}"`)).join('')}</div>
  <div class="stack" style="gap:8px">${visible.length ? visible.map(resourceCard).join('') : `<div class="card">${empty('这个分类暂无可浏览的资料。')}</div>`}</div>`;
}
const resourceCard = file => `<article class="card resource">${tile(file.type === 'LINK' ? 'link' : 'file',file.type === 'ZIP' ? 'gold' : '')}
    <div class="min0"><h3>${pill(file.type,'blue')} ${esc(file.title)}</h3><div class="course-meta">
    <span>${esc(file.term)}</span><span>/</span><span>${esc(file.size)}</span><span>/</span><span>${esc(file.author)}</span><span>/</span><span data-downloads="${file.id}">${(file.downloads || 0) + (state.downloads[file.id] || 0)} 次${file.type === 'LINK' ? '访问' : '下载'}</span></div></div>
    ${btn(file.type === 'LINK' ? '跳转 CC98 ↗' : '安全下载','resource',file.id,'soft',file.type === 'LINK' ? 'external' : 'download')}</article>`;
function teacherView() {
  const list = courses.filter(course => course.teachers.includes(state.teacher));
  const dept = list.find(course => course.dept === college)?.dept || list[0]?.dept || '院系待补充';
  return `<div class="stack"><section class="card pad"><div class="overline">${icon('user')}任课教师 / 课程索引</div><div class="teacher-head"><span class="avatar">${esc(state.teacher.slice(0,1))}</span>
  <div><h1>${esc(state.teacher)}</h1><div class="row">${pill(dept,'blue')}${pill(`共关联开设 ${list.length} 门课程`)}</div></div></div>
  ${notice('本平台坚持以课程为唯一评价主体，不对教师个人设置评分或评论区；点击下方课程可查看对应课程评价与学习资料。')}</section>
  <h2 class="section-title">${icon('book')}关联课程</h2>${list.length ? `<div class="course-grid">${list.map(c => cardCourse(c)).join('')}</div>` : `<div class="card">${empty('暂无该教师的关联课程。')}</div>`}</div>`;
}
const radioGroup = (name, label, choices, active) => `<fieldset><legend>${label}</legend><div class="row">${choices.map(([value,copy]) => `<label class="radio-chip"><input type="radio" name="${name}" value="${esc(value)}" ${value === active ? 'checked' : ''}>${esc(copy)}</label>`).join('')}</div></fieldset>`;
const inputDraft = (name,placeholder = '', attrs = '') => `<input class="control" name="${name}" value="${esc(state.draft[name])}" placeholder="${esc(placeholder)}" ${attrs}>`;
const courseOptions = () => courses.map(c => [c.id,`${c.id} / ${c.name}`]);
const fileInput = (key,title,copy,accept,multiple = true) => `<div class="drop" data-drop="${key}">${icon(key === 'import' ? 'tree' : 'upload')}<strong>${title}</strong><p class="hint">${copy}</p>
  <input id="upload-${key}" type="file" data-upload="${key}" accept="${accept}" ${multiple ? 'multiple' : ''} hidden>
  ${btn('选择文件','pick-file',key,'soft','folder')}</div>`;
const tokenFiles = (key,files) => files.map((file,i) => `<span class="pill blue file-token">${icon('file')}${esc(file.name)}
  <button type="button" class="icon-only" data-act="remove-file" data-value="${i}" data-file-group="${key}" aria-label="移除 ${esc(file.name)}">${icon('close')}</button></span>`).join('');
function submitView() {
  const isReview = state.submitMode === 'review';
  const course = courseMap.get(state.draft.course);
  const courseLabel = course ? `${course.id} / ${course.name}` : state.draft.course;
  const teacherCandidates = [...new Set([...(course?.teachers || []),...courses.flatMap(c => c.teachers),'多人授课','未知'])];
  return `${heading('课程投稿','分享你的修读经验或整理好的资料，投稿经审核后发布。','参与共建','edit')}
    <div class="stack"><div class="segmented" style="width:fit-content" aria-label="投稿模式">
    ${btn('撰写课程评价（可附带资料）','submit-mode','review',isReview ? 'active' : '','edit',`aria-pressed="${isReview}"`)}
    ${btn('仅上传课程学习资料（免写评价）','submit-mode','files',!isReview ? 'active' : '','upload',`aria-pressed="${!isReview}"`)}</div>
    <form class="stack" id="submit-form">
    <section class="card pad stack"><h2 class="section-title">${icon('file')}投稿基本信息</h2>
    <div class="form-grid">
      ${field('关联课程（必填）',`<input class="control" id="submit-course" name="course" list="course-options" required autocomplete="off" placeholder="搜索课程号或课程名" value="${esc(courseLabel)}"><datalist id="course-options">${courseOptions().map(([id,label]) => `<option value="${esc(label)}">${esc(id)}</option>`).join('')}</datalist>`,'wide')}
      ${field('修读学年及学期（必填）',select('term',[['','请选择学期'],...terms],state.draft.term,'required'))}
      ${field('任课教师（建议填写）',`${inputDraft('teacher','如陈老师 / 李老师','list="teacher-options"')}<datalist id="teacher-options">${teacherCandidates.map(t => `<option value="${esc(t)}"></option>`).join('')}</datalist><span class="hint">支持多人授课 / 未知，仅作为修读背景。</span>`)}
      ${field('教学班（选填）',inputDraft('classroom','如 001 班'))}
      ${field('上课校区（选填）',select('site',[['','请选择校区'],...campuses],state.draft.site))}
      ${field('修读身份（选填）',select('role',[['','请选择身份'],'专业必修','专业选修','跨专业选修','辅修'],state.draft.role))}
      ${field('最终成绩（选填）',inputDraft('grade','如 92 / A / 90-94 / 不公开'))}
    </div>
    ${radioGroup('source','稿件来源（必填）',[['原创','原创'],['CC98 转载','CC98 转载'],['其他授权转载','其他授权转载']],state.draft.source)}
    <div class="form-grid" id="source-fields" ${state.draft.source === '原创' ? 'hidden' : ''}>
      ${field('原帖链接',inputDraft('originalLink','https://',`type="url" ${state.draft.source === '原创' ? 'disabled' : ''}`),'wide')}${field('原作者署名',inputDraft('originalAuthor','填写获授权的署名',state.draft.source === '原创' ? 'disabled' : ''))}
    </div>
    ${radioGroup('signature','署名方式（必填）',[['nick','显示昵称'],['anon','匿名发布']],state.draft.signature)}
    ${notice('平台实行校内实名认证登录，后台可溯源提交账号；选择“匿名”前台将隐藏身份且自动放弃本次投稿奖品，如需申领投稿奖励请选择“显示昵称”并填写昵称，工作人员将根据认证学号联系发放。','warm','shield')}
    <div id="nick-field" ${state.draft.signature === 'anon' ? 'hidden' : ''}>${field('显示昵称',inputDraft('nick','你想在前台使用的昵称',`maxlength="24" ${state.draft.signature === 'anon' ? 'disabled' : ''}`))}</div></section>
    ${isReview ? `<section class="card pad"><header class="subhead"><h2 class="section-title">${icon('bars')}量化评价</h2><p class="hint">1-5 分独立统计，允许选择“不评价”。</p></header>
      ${metrics.map(([name,labels],i) => {
        const options = [...labels.map((label,index) => [String(index+1),`${index+1} ${label}`]),['','不评价']];
        return `<fieldset class="score-row"><legend>${name}</legend><div class="row">${options.map(([key,label]) => `<label class="radio-chip"><input type="radio" name="rating-${i}" value="${key}" ${state.ratings[i] === key ? 'checked' : ''}>${label}</label>`).join('')}</div></fieldset>`;
      }).join('')}</section>` : ''}
    <section class="card pad stack">
    <div class="row between"><h2 class="section-title">${icon('edit')}${isReview ? '正文与推荐资源' : '课程学习资料'}</h2>
      ${isReview ? btn('一键填入引导模板','template','','soft','edit') : ''}</div>
    ${isReview ? `${field('评价正文 / Markdown',`<textarea class="control" name="body" rows="10" required placeholder="可按引导模板撰写，也可以写一段短评。">${esc(state.draft.body)}</textarea>`)}
    <details class="card pad"><summary>正文预览</summary><div class="prose" id="draft-preview">${renderMarkdown(state.draft.body)}</div></details>` : ''}
    ${field('附件分类',select('category',categories.slice(1,5),state.draft.category))}
    <div>${fileInput('submit','拖拽学习资料到这里','支持 PDF / ZIP / 图片。上传前请先抹除个人姓名、学号水印。','.pdf,.zip,.png,.jpg,.jpeg,.webp,.gif')}
    <div class="file-list" id="submit-files">${tokenFiles('submit',state.submitFiles)}</div></div>
    ${field('CC98 帖子链接（选填）',inputDraft('cc98','https://www.cc98.org/topic/...','type="url"'))}</section>
    <div class="row between"><p class="hint">离线演示投稿将进入此浏览器的待审核队列。</p><button class="btn primary">${icon('check')}提交审核</button></div>
    </form></div>`;
}

const pending = () => [...queue,...state.posts].filter(post => !state.decisions[post.id]);
const selectedPost = () => pending().find(post => post.id === state.adminSelected) || pending()[0];
function adminView() {
  const tabs = [['queue','待审核队列',pending().length],['imports','培养方案与资料批量导入'],['settings','系统与权限设置']];
  return `${heading('后台审核与批量管理','审核校内投稿，维护课程映射、学习资料和访问权限。','平台管理','shield')}
    <div class="stack">${tabBar(tabs,state.adminTab,'admin-tab','管理子标签')}
    ${state.adminTab === 'queue' ? adminQueue() : state.adminTab === 'imports' ? adminImports() : adminSettings()}</div>`;
}
function adminQueue() {
  const post = selectedPost();
  const files = post?.attachments.map(attachment).filter(Boolean) || [];
  const pdf = files.find(file => file.type === 'PDF') || files[0];
  const approved = Object.values(state.decisions).filter(d => d.status === 'approved').length;
  const returned = Object.values(state.decisions).filter(d => d.status === 'returned').length;
  return `<div class="admin-tools"><div class="row">${pill(`已通过 ${approved}`,'green')}${pill(`已退回 ${returned}`,'orange')}</div>
    ${btn('导出过审昵称发奖名单 (.xlsx)','export-awards','','soft','download')}</div>
    <div class="queue"><section class="card pad"><h2 class="section-title subhead">${icon('list')}待审投稿</h2><div class="queue-list">
    ${pending().length ? pending().map(item => `<button type="button" class="queue-item ${item.id === post.id ? 'active' : ''}" data-act="select-post" data-value="${item.id}" aria-pressed="${item.id === post.id}">
      <strong>${esc(courseOf(item.course).name)}</strong><small>${esc(item.author)} / ${item.mode === 'files' ? '学习资料' : '课程评价'}</small></button>`).join('') : '<p class="hint">当前没有待审稿件。</p>'}</div></section>
    ${post ? `<section class="card pad"><header><h2 class="section-title">${icon('shield')}${esc(courseOf(post.course).name)}</h2><div class="row" style="margin-top:8px">
    ${pill(`后台实名认证学号 ${post.account}`,'blue')}${pill(post.signature === 'nick' ? `昵称：${post.author} [需发奖]` : '匿名 [免发奖]',post.signature === 'nick' ? 'gold' : '')}
    ${pill(post.source)}${pill(post.term)}</div></header>
    ${post.originalLink || post.originalAuthor ? `<p class="hint">原作者 ${esc(post.originalAuthor)} / 原帖 ${esc(post.originalLink)}</p>` : ''}
    <div class="workbench">${field('评价正文 / 审核微调',`<textarea class="control" id="admin-body" rows="8" placeholder="资料投稿无正文">${esc(state.adminEdits[post.id] ?? post.body)}</textarea>`)}
    <div class="preview"><strong class="small">附件隐私水印预览</strong><div class="paper">${icon('shield')}<strong>${esc(pdf?.title || '暂无附件')}</strong><span class="line"></span><span class="line short"></span><span class="line"></span></div>
    ${files.length ? `<div class="row">${files.map(file => btn(file.type === 'PDF' ? '查看水印 PDF' : `查看 ${file.type}`,'preview',file.id,'soft','file')).join('')}</div>` : '<p class="hint">当前稿件未附带资料。</p>'}</div></div>
    <div class="row">${btn('通过并发布','approve',post.id,'primary','check')}${btn('退回修改','return',post.id,'danger')}</div></section>` : `<section class="card">${empty('待审核稿件已处理完毕。','check')}</section>`}</div>`;
}
function adminImports() {
  return `<div class="twocol"><section class="card pad stack"><h2 class="section-title">${icon('tree')}导入学院-年级培养方案映射表</h2>
    <p class="hint">支持生仪 21-26 级和其他院系。映射使用已有课程号，导入后可在培养方案页面查看对应版本。</p>
    ${fileInput('import','拖拽培养方案 Excel 映射表','支持 .xlsx / .csv，列名可参照下方模板。','.xlsx,.csv',false)}
    <div class="row">${btn('下载映射表模板','mapping-template','','soft','download')}<span class="hint">已导入 ${Object.keys(state.mappings).length} 个年级版本</span></div></section>
    <section class="card pad stack"><h2 class="section-title">${icon('upload')}选定课程多附件批量拖拽直传台</h2>
    <p class="hint">离线演示支持批量入库。资料条目保存在浏览器内，附件内容仅在本次打开期间可用。</p>
    ${field('选定课程',select('batchCourse',courseOptions(),state.batchCourse))}
    <div>${fileInput('batch','拖拽多份学习资料','支持 PDF / ZIP / 图片，按所选课程归档。','.pdf,.zip,.png,.jpg,.jpeg,.webp,.gif')}
    <div class="file-list" id="batch-files">${tokenFiles('batch',state.batchFiles)}</div></div>
    <div class="row">${btn('批量入库','batch-save','','primary','upload')}</div></section></div>`;
}
function adminSettings() {
  const modes = ['内测白名单模式','全校浙大统一认证强制登录','公开目录模式'];
  return `<div class="twocol"><section class="card pad stack"><h2 class="section-title">${icon('settings')}访问门禁模式切换</h2>
    ${radioGroup('access','当前门禁配置',modes.map(mode => [mode,mode]),state.access)}
    <p class="hint">离线演示保存所选配置。快速切换栏可直达全部视图。</p>
    <div class="card pad backup"><div class="row"><span class="status-dot"></span><strong>每日数据库异地自动备份</strong>${pill('正常 / 演示状态','green')}</div><p class="hint" style="margin-top:5px">每日 03:00 执行，保留 30 天。</p></div></section>
    <section class="card pad stack"><h2 class="section-title">${icon('user')}管理员学号授权列表</h2>
    <div class="row">${state.admins.length ? state.admins.map(id => `<span class="pill blue">${esc(id)}<button class="icon-only" type="button" aria-label="移除管理员 ${esc(id)}" data-act="remove-admin" data-value="${esc(id)}">${icon('close')}</button></span>`).join('') : '<span class="hint">暂无授权学号。</span>'}</div>
    <form id="add-admin" class="row">${field('新增管理员学号','<input class="control" name="account" inputmode="numeric" pattern="[0-9]{10}" required placeholder="输入 10 位学号">')}<button class="btn primary" style="align-self:end">${icon('plus')}添加授权</button></form></section></div>`;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const crcTable = Uint32Array.from({length:256},(_,i) => {
  let crc = i;
  for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  return crc;
});
function zip(entries) {
  const pieces = [];
  const central = [];
  let offset = 0;
  let centralSize = 0;
  for (const [path,content] of entries) {
    const name = encoder.encode(path);
    const data = typeof content === 'string' ? encoder.encode(content) : content;
    let crc = 0xffffffff;
    for (const byte of data) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
    crc = (crc ^ 0xffffffff) >>> 0;
    const fields = (size,values) => {
      const buffer = new DataView(new ArrayBuffer(size));
      for (const [position,value,wide] of values) {
        if (wide) buffer.setUint32(position,value,true);
        else buffer.setUint16(position,value,true);
      }
      return new Uint8Array(buffer.buffer);
    };
    const header = fields(30,[[0,0x04034b50,true],[4,20],[6,2048],[12,33],[14,crc,true],[18,data.length,true],[22,data.length,true],[26,name.length]]);
    const directory = fields(46,[[0,0x02014b50,true],[4,20],[6,20],[8,2048],[14,33],[16,crc,true],[20,data.length,true],[24,data.length,true],[28,name.length],[42,offset,true]]);
    pieces.push(header,name,data);
    central.push(directory,name);
    offset += header.length + name.length + data.length;
    centralSize += directory.length + name.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);
  end.setUint16(8,entries.length,true);
  end.setUint16(10,entries.length,true);
  end.setUint32(12,centralSize,true);
  end.setUint32(16,offset,true);
  return new Blob([...pieces,...central,end.buffer],{type:'application/zip'});
}
function workbook(rows) {
  const ns = 'http://schemas.openxmlformats.org';
  const xml = str => esc(str).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'');
  const cells = rows.map((row,i) => `<row r="${i+1}">${row.map((cell,j) => `<c r="${String.fromCharCode(65+j)}${i+1}" t="inlineStr"><is><t xml:space="preserve">${xml(cell)}</t></is></c>`).join('')}</row>`).join('');
  return zip([
    ['[Content_Types].xml',`<Types xmlns="${ns}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`],
    ['_rels/.rels',`<Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${ns}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml',`<workbook xmlns="${ns}/spreadsheetml/2006/main" xmlns:r="${ns}/officeDocument/2006/relationships"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels',`<Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${ns}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`],
    ['xl/worksheets/sheet1.xml',`<worksheet xmlns="${ns}/spreadsheetml/2006/main"><sheetData>${cells}</sheetData></worksheet>`]
  ]);
}
function samplePdf(file, watermarked = false) {
  const labels = [
    ['ZJU COURSE GUIDE',24,652],['Offline prototype / sample resource',15,609],
    [`Course ID: ${file.course || defaultId}`,13,568],
    ['1. Identify the circuit and label the reference directions.',12,530],
    ['2. Check the assumptions used in the equivalent model.',12,509],
    ['3. Compare the calculated result with the expected range.',12,488]
  ];
  const printable = str => str.replace(/[^\x20-\x7e]/g,'').replace(/[\\()]/g,'\\$&');
  const contents = '0.05 0.20 0.39 rg\n' + labels.map(([label,size,y]) => `BT /F1 ${size} Tf 65 ${y} Td (${printable(label)}) Tj ET\n`).join('')
    + (watermarked ? '0.75 0.82 0.89 rg\nBT /F1 32 Tf 0.93 0.36 -0.36 0.93 105 305 Tm (REVIEW COPY) Tj ET\n' : '');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',`<< /Length ${contents.length} >>\nstream\n${contents}endstream`
  ];
  let text = '%PDF-1.4\n';
  const offsets = objects.map((entry,i) => {
    const offset = text.length;
    text += `${i+1} 0 obj\n${entry}\nendobj\n`;
    return offset;
  });
  const xref = text.length;
  text += `xref\n0 ${objects.length+1}\n0000000000 65535 f \n${offsets.map(n => `${String(n).padStart(10,'0')} 00000 n \n`).join('')}trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new Blob([text],{type:'application/pdf'});
}
function download(data,name) {
  const href = URL.createObjectURL(data);
  const element = document.createElement('a');
  element.href = href;
  element.download = plain(name);
  document.body.append(element);
  element.click();
  element.remove();
  setTimeout(() => URL.revokeObjectURL(href),10000);
}
let fileDatabase;
function accessFiles() {
  if (!fileDatabase) fileDatabase = new Promise((resolve,reject) => {
    const request = indexedDB.open('zju-prototype-files',1);
    request.onupgradeneeded = () => request.result.createObjectStore('attachments');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('本地文件库暂不可用'));
  });
  return fileDatabase;
}
async function fileRecord(id,file) {
  try {
    const db = await accessFiles();
    return await new Promise((resolve,reject) => {
      const transaction = db.transaction('attachments',file ? 'readwrite' : 'readonly');
      const store = transaction.objectStore('attachments');
      const request = file ? store.put(file,id) : store.get(id);
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } catch { return undefined; }
}
async function storeResources(files,category) {
  return Promise.all(files.map(async file => {
    const id = crypto.randomUUID ? crypto.randomUUID() : `file-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localFiles.set(id,file);
    await fileRecord(id,file);
    return {id,title:file.name,type:typeFor(file.name),size:amount(file.size),category,local:true};
  }));
}
const getFile = async file => localFiles.get(file.id) || await fileRecord(file.id);
function safeLink(value, requireCc98 = false) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password && (!requireCc98 || ['cc98.org','www.cc98.org'].includes(url.hostname))) return url.href;
  } catch { /* Invalid links stay in the form for correction. */ }
  return '';
}
let toastTimer;
function toast(copy) {
  const box = $('#toast');
  box.innerHTML = `<div class="toast-message">${esc(copy)}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { box.innerHTML = ''; },3800);
}
let previewUrl = '';
function showDialog(title,html) {
  const dialog = $('#dialog');
  dialog.innerHTML = `<div class="row between subhead"><h2 id="dialog-title">${esc(title)}</h2>
    <button type="button" class="icon-only" data-act="close-dialog" aria-label="关闭弹窗">${icon('close')}</button></div>${html}`;
  if (!dialog.open) dialog.showModal();
}
function countDownload(file) {
  state.downloads[file.id] = (state.downloads[file.id] || 0) + 1;
  saveState('downloads',state.downloads);
  const count = document.querySelector(`[data-downloads="${file.id}"]`);
  if (count) count.textContent = `${(file.downloads || 0) + state.downloads[file.id]} 次${file.type === 'LINK' ? '访问' : '下载'}`;
}
async function openResource(id, preview = false) {
  const file = attachment(id);
  if (!file) return;
  if (file.type === 'LINK') {
    const href = safeLink(file.href,true);
    showDialog('CC98 相关帖',`<div class="stack"><p class="hint">${href ? '继续访问需要网络，并可能要求登录 CC98。' : '这条是离线展示用的资料条目，可前往 CC98 首页。'}</p>
      <a class="btn primary" data-resource-link="${file.id}" href="${esc(href || 'https://www.cc98.org/')}" target="_blank" rel="noopener noreferrer">${href ? '打开 CC98 帖子' : '打开 CC98 首页'}${icon('external')}</a></div>`);
    return;
  }
  const blob = file.local ? await getFile(file) : file.type === 'PDF' ? samplePdf(file,preview) : zip([['README.txt',`ZJU Course Guide\nOffline prototype / sample archive\nCourse ID: ${file.course}`]]);
  if (!blob) {
    toast('本浏览器未保留该附件，请重新上传。');
    return;
  }
  if (!preview) {
    download(blob,file.title);
    countDownload(file);
    toast(file.local ? '已保存本地附件。' : '已下载离线演示样例。');
    return;
  }
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  const mime = file.type === 'PDF' ? 'application/pdf' : file.type === 'ZIP' ? 'application/zip' : blob.type;
  previewUrl = URL.createObjectURL(blob.slice(0,blob.size,mime));
  const surface = file.type === 'PDF' ? `<iframe title="附件 PDF" src="${previewUrl}"></iframe>`
    : file.type === 'IMG' ? `<img alt="投稿附件" style="max-width:100%;max-height:55vh;object-fit:contain" src="${previewUrl}">`
      : `<a class="btn soft" href="${previewUrl}" download="${esc(file.title)}">${icon('download')}下载压缩包</a>`;
  showDialog(file.title,`<div class="paper" style="display:block;padding:7px">${surface}</div>`);
}

function parseCsv(source) {
  const rows = [[]];
  const tokens = source.replace(/^\uFEFF/,'').matchAll(/("(?:[^"]|"")*"|[^,\r\n"]*)(,|\r\n|\n|\r|$)/g);
  for (const [,value,separator] of tokens) {
    rows.at(-1).push(value.startsWith('"') ? value.slice(1,-1).replaceAll('""','"') : value);
    if (separator && separator !== ',') rows.push([]);
  }
  return rows.filter(row => row.some(cell => cell.trim()));
}
async function readXlsx(bytes) {
  const buffer = new DataView(bytes);
  const files = new Map();
  let tail = buffer.byteLength - 22;
  while (tail >= 0 && buffer.getUint32(tail,true) !== 0x06054b50) tail--;
  if (tail < 0) throw new Error('无法识别 Excel 文件');
  let directory = buffer.getUint32(tail+16,true);
  const count = buffer.getUint16(tail+10,true);
  for (let i = 0; i < count; i++) {
    if (buffer.getUint32(directory,true) !== 0x02014b50) throw new Error('Excel 文件目录损坏');
    const nameLength = buffer.getUint16(directory+28,true);
    const path = decoder.decode(new Uint8Array(bytes,directory+46,nameLength));
    files.set(path,{
      method:buffer.getUint16(directory+10,true),size:buffer.getUint32(directory+20,true),
      expanded:buffer.getUint32(directory+24,true),offset:buffer.getUint32(directory+42,true)
    });
    directory += 46 + nameLength + buffer.getUint16(directory+30,true) + buffer.getUint16(directory+32,true);
  }
  async function read(path) {
    const entry = files.get(path);
    if (!entry) return null;
    if (entry.expanded > 10000000) throw new Error('映射表工作表过大');
    const offset = entry.offset + 30 + buffer.getUint16(entry.offset+26,true) + buffer.getUint16(entry.offset+28,true);
    const data = new Uint8Array(bytes,offset,entry.size);
    let result;
    if (entry.method === 0) result = data;
    else if (entry.method === 8) {
      const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      result = await new Response(stream).arrayBuffer();
    } else throw new Error('Excel 文件使用了不支持的压缩格式');
    const doc = new DOMParser().parseFromString(decoder.decode(result),'application/xml');
    if (doc.querySelector('parsererror')) throw new Error('Excel 单元格无法读取');
    return doc;
  }
  const main = await read('xl/workbook.xml');
  const relationships = await read('xl/_rels/workbook.xml.rels');
  const sheetId = main?.querySelector('sheet')?.getAttribute('r:id');
  const target = Array.from(relationships?.querySelectorAll('Relationship') || []).find(item => item.getAttribute('Id') === sheetId)?.getAttribute('Target');
  const path = target ? new URL(target,'https://local.invalid/xl/workbook.xml').pathname.slice(1) : 'xl/worksheets/sheet1.xml';
  const sheet = await read(path);
  if (!sheet) throw new Error('Excel 文件缺少工作表');
  const shared = Array.from((await read('xl/sharedStrings.xml'))?.querySelectorAll('si') || [],cell => cell.textContent);
  return Array.from(sheet.querySelectorAll('sheetData row'),row => {
    const cells = [];
    for (const cell of row.querySelectorAll('c')) {
      const column = (cell.getAttribute('r') || 'A').replace(/\d/g,'');
      const index = Array.from(column).reduce((sum,char) => sum*26 + char.charCodeAt(0)-64,0)-1;
      const value = cell.querySelector('v')?.textContent || '';
      cells[index] = cell.getAttribute('t') === 's' ? shared[Number(value)] || '' : cell.querySelector('is')?.textContent || value;
    }
    return cells;
  });
}
async function importMapping(file) {
  let rows;
  try {
    if (/\.csv$/i.test(file.name)) rows = parseCsv(await file.text());
    else if (/\.xlsx$/i.test(file.name)) rows = await readXlsx(await file.arrayBuffer());
    else throw new Error('请选择 .xlsx 或 .csv 文件');
    const [header = [],...records] = rows;
    const indexes = ['学院','年级','课程号','模块','建议修读学期'].map(label => header.findIndex(cell => cell?.trim() === label));
    if (indexes.slice(0,3).includes(-1)) throw new Error('缺少学院、年级或课程号列，请参照映射表模板');
    const groups = {};
    let invalid = 0;
    for (const row of records) {
      const [dept,yearValue,id,module,semester] = indexes.map(index => row[index]?.trim() || '');
      if (![dept,yearValue,id].some(Boolean)) continue;
      const year = yearValue.replace(/级$/,'').replace(/^(\d{2})$/,'20$1');
      const course = courseMap.get(id);
      if (!colleges.includes(dept) || !/^202[1-6]$/.test(year) || !course || (module && !moduleNames.includes(module))) {
        invalid++;
        continue;
      }
      const key = `${dept}/${year}`;
      groups[key] ??= new Map();
      groups[key].set(id,{...course,module:module ? moduleNames.indexOf(module) : course.module,semester:semester || course.semester});
    }
    if (!Object.keys(groups).length) throw new Error('未找到有效映射，请核对学院、年级、课程号与模块名称');
    for (const [key,group] of Object.entries(groups)) state.mappings[key] = [...group.values()];
    saveState('mappings',state.mappings);
    render(false);
    toast(`已导入 ${Object.keys(groups).length} 个年级版本${invalid ? `，跳过 ${invalid} 行无效记录` : '。'}`);
  } catch (error) {
    toast(`导入失败 / ${error.message}`);
  }
}

const views = {login:loginView,home:homeView,courses:coursesView,curriculum:curriculumView,detail:detailView,teacher:teacherView,submit:submitView,admin:adminView};
function render(resetScroll = false) {
  const focused = document.activeElement;
  const focusKey = focused?.dataset.act ? [focused.dataset.act,focused.dataset.value] : null;
  const focusName = focused?.name;
  document.body.classList.toggle('clean',state.clean);
  switcher();
  const content = views[state.view]();
  $('#app').innerHTML = state.view === 'login' ? content : shell(content);
  document.title = `${viewNames[state.view]} | ZJU 摘星课程导航`;
  if (resetScroll) {
    window.scrollTo(0,0);
    $('#main').focus({preventScroll:true});
  } else {
    const counterpart = focusKey ? Array.from(document.querySelectorAll('[data-act]')).find(control => control.dataset.act === focusKey[0] && control.dataset.value === focusKey[1])
      : focusName ? Array.from(document.getElementsByName(focusName)).find(control => control.type !== 'radio' || control.checked) : null;
    counterpart?.focus({preventScroll:true});
  }
}
function applyUrl(search, resetScroll) {
  const updated = new URLSearchParams(search.replace(/^#/,''));
  const next = updated.get('view');
  const previous = state.view;
  state.view = validView(next) ? next : readState('signed',false) ? 'home' : state.access === '公开目录模式' ? 'courses' : 'login';
  state.clean = updated.get('clean') === '1';
  if (state.view === 'courses' && updated.has('q')) {
    state.query = updated.get('q');
    Object.assign(state,{dept:'',credit:'',campus:'',hasReviews:false,hasFiles:false});
  }
  if (state.view === 'detail') {
    const nextCourse = courseOf(updated.get('course')).id;
    if (previous !== 'detail' || nextCourse !== state.course) Object.assign(state,{reviewTerm:'',reviewTeacher:'',reviewSort:'likes',category:0});
    state.course = nextCourse;
    state.detailTab = updated.get('tab') === 'files' ? 'files' : 'reviews';
  }
  if (state.view === 'teacher') state.teacher = updated.get('teacher') || '陈老师';
  if (state.view === 'submit') {
    if (courseMap.has(updated.get('course'))) state.draft.course = updated.get('course');
    if (updated.has('mode')) state.submitMode = updated.get('mode') === 'files' ? 'files' : 'review';
  }
  render(resetScroll);
}
function go(search, resetScroll = true, replace = false) {
  const method = replace ? 'replaceState' : 'pushState';
  if (search !== currentRoute()) {
    try { history[method](null,'',search); }
    catch {
      location.assign(search);
      return;
    }
  }
  applyUrl(search,resetScroll);
}
function signIn() {
  saveState('signed',true);
  state.emailCode = '';
  state.emailTarget = '';
  go(urlFor('home'));
  toast('已进入校内认证演示。');
}
const resolveCourse = value => {
  const text = value.trim();
  return courseMap.get(text.split(' / ')[0]) || courses.find(c => c.name === text);
};
const today = () => new Date().toISOString().slice(0,10);
function receiveFiles(key,files) {
  if (!files.length) return;
  if (key === 'import') {
    void importMapping(files[0]);
    return;
  }
  const valid = files.filter(file => typeFor(file.name));
  const target = state[`${key}Files`];
  const fresh = valid.filter(file => !target.some(item => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified));
  target.push(...fresh);
  $(`#${key}-files`).innerHTML = tokenFiles(key,target);
  if (valid.length !== files.length) toast('已跳过不支持的格式。请选择 PDF、ZIP 或图片。');
  else if (!fresh.length) toast('这些文件已在列表中。');
}
async function submitPost(form) {
  const courseField = form.elements.namedItem('course');
  const course = resolveCourse(courseField.value);
  if (!course) {
    courseField.setCustomValidity('请在建议列表中选择一门已建档课程。');
    courseField.reportValidity();
    return;
  }
  const draft = {...state.draft};
  const isReview = state.submitMode === 'review';
  for (const [name,condition,message] of [
    ['nick',draft.signature === 'nick' && !draft.nick.trim(),'请输入显示昵称。'],
    ['originalLink',draft.source !== '原创' && !safeLink(draft.originalLink),'请填写有效的 HTTPS 原帖链接。'],
    ['originalAuthor',draft.source !== '原创' && !draft.originalAuthor.trim(),'请填写原作者署名。'],
    ['cc98',draft.cc98 && !safeLink(draft.cc98,true),'请输入 cc98.org 的 HTTPS 帖子链接。'],
    ['body',isReview && !draft.body.trim(),'请填写评价正文。']
  ]) {
    if (condition) {
      const control = form.elements.namedItem(name);
      control.setCustomValidity(message);
      control.reportValidity();
      return;
    }
  }
  if (!isReview && !state.submitFiles.length && !draft.cc98) {
    toast('请至少添加一份资料或一个 CC98 帖子链接。');
    $('#upload-submit').parentElement.querySelector('button')?.focus();
    return;
  }
  const submit = $('button[type="submit"], button:not([type])',form);
  submit.disabled = true;
  const mode = state.submitMode;
  const ratings = [...state.ratings];
  const resources = await storeResources([...state.submitFiles],categories.indexOf(draft.category));
  const id = `p-${Date.now()}`;
  if (draft.cc98) resources.push({id:`${id}-cc98`,title:`CC98 / ${course.name}学习相关帖`,type:'LINK',size:'—',category:5,href:safeLink(draft.cc98,true)});
  state.posts.push({
    ...draft,id,course:course.id,mode,ratings,account:'323010xxxx',
    author:draft.signature === 'anon' ? '匿名同学' : plain(draft.nick.trim()),
    source:draft.source === 'CC98 转载' ? 'CC98 授权转载' : draft.source,
    originalLink:draft.source === '原创' ? '' : draft.originalLink,
    originalAuthor:draft.source === '原创' ? '' : draft.originalAuthor,
    body:isReview ? plain(draft.body.trim()) : '',resources,attachments:resources.map(file => file.id)
  });
  saveState('posts',state.posts);
  state.draft = {...draftDefaults};
  state.ratings = ['','','','',''];
  state.submitFiles = [];
  state.adminSelected = id;
  if (state.view === 'submit') go(urlFor('submit',{mode}),false,true);
  toast('投稿已提交，可在管理后台的待审核队列查看。');
}
async function saveBatch(control) {
  if (!state.batchFiles.length) {
    toast('请先选择需要入库的附件。');
    return;
  }
  control.disabled = true;
  const course = state.batchCourse;
  const files = [...state.batchFiles];
  const resources = await storeResources(files,2);
  state.batchResources.push(...resources.map(file => ({...file,course,term:'适用学期待补充',author:'后台批量导入',downloads:0})));
  state.batchFiles = state.batchFiles.filter(file => !files.includes(file));
  saveState('batchResources',state.batchResources);
  render(false);
  toast(`已将 ${files.length} 份资料入库至《${courseOf(course).name}》。`);
}
function decidePost(id,status,reason = '') {
  const post = pending().find(item => item.id === id);
  if (!post) return;
  const body = plain(state.adminEdits[id] ?? post.body);
  if (status === 'approved' && post.mode === 'review' && !body.trim()) {
    toast('课程评价正文为空，请补充后再发布。');
    $('#admin-body')?.focus();
    return;
  }
  state.decisions[id] = {status,body,reason,date:today()};
  saveState('decisions',state.decisions);
  delete state.adminEdits[id];
  render(false);
  toast(status === 'approved' ? '投稿已通过并发布。' : '稿件已退回修改。');
}
const actions = {
  login:signIn,
  logout() {
    saveState('signed',false);
    go(urlFor('login'));
  },
  'send-code'() {
    const email = $('#email-form').elements.email;
    if (!email.reportValidity()) return;
    state.loginEmail = email.value;
    state.emailTarget = email.value.toLowerCase();
    const random = crypto.getRandomValues(new Uint32Array(1))[0];
    state.emailCode = String(100000 + random % 900000);
    $('#email-code').textContent = `演示验证码 ${state.emailCode}`;
    $('#email-form').elements.code.setCustomValidity('');
    $('#email-form').elements.code.focus();
  },
  'clear-filters'() {
    Object.assign(state,{query:'',dept:'',credit:'',campus:'',hasReviews:false,hasFiles:false});
    go(urlFor('courses'),false,true);
    $('#course-search')?.focus();
  },
  'expand-pool'() {
    state.expandPool = true;
    render(false);
  },
  layout(value) { state.layout = value; render(false); },
  year(value) { state.year = value; render(false); },
  'detail-tab'(value) {
    go(urlFor('detail',{course:state.course,...(value === 'files' ? {tab:value} : {})}),false);
  },
  'file-category'(value) { state.category = Number(value); render(false); },
  vote(value,target) {
    const row = target.closest('[data-review]');
    const id = row.dataset.review;
    const review = reviewsAll().find(item => item.id === id);
    if (state.votes[id] === value) delete state.votes[id];
    else state.votes[id] = value;
    saveState('votes',state.votes);
    row.innerHTML = voteButtons(review);
    $(`[data-value="${value}"]`,row)?.focus({preventScroll:true});
  },
  resource(id) { void openResource(id); },
  preview(id) { void openResource(id,true); },
  'submit-mode'(mode) {
    go(urlFor('submit',{mode,...(courseMap.has(state.draft.course) ? {course:state.draft.course} : {})}),false,true);
  },
  template() {
    const editor = $('[name="body"]');
    if (!editor.value.trim()) {
      state.draft.body = editorTemplate;
      editor.value = editorTemplate;
      editor.setCustomValidity('');
      $('#draft-preview').innerHTML = renderMarkdown(editor.value);
      editor.focus();
      return;
    }
    showDialog('插入引导模板',`<p class="hint subhead">当前正文已有内容。可以在末尾附加模板，或者替换正文。</p><div class="row">${btn('附加到末尾','insert-template','append','primary')}${btn('替换正文','insert-template','replace')}${btn('取消','close-dialog')}</div>`);
  },
  'insert-template'(choice) {
    const editor = $('[name="body"]');
    state.draft.body = choice === 'append' ? `${editor.value}\n\n${editorTemplate}` : editorTemplate;
    editor.value = state.draft.body;
    editor.setCustomValidity('');
    $('#draft-preview').innerHTML = renderMarkdown(editor.value);
    $('#dialog').close();
    editor.focus();
  },
  'close-dialog'() { $('#dialog').close(); },
  'pick-file'(key) { $(`#upload-${key}`).click(); },
  'remove-file'(index,control) {
    const key = control.dataset.fileGroup;
    state[`${key}Files`].splice(Number(index),1);
    $(`#${key}-files`).innerHTML = tokenFiles(key,state[`${key}Files`]);
    $(`[data-drop="${key}"] button`)?.focus();
  },
  'admin-tab'(value) { state.adminTab = value; render(false); },
  'select-post'(id) { state.adminSelected = id; render(false); },
  'export-awards'() {
    const recipients = new Map();
    for (const post of publishedPosts()) {
      if (post.signature !== 'nick') continue;
      const key = JSON.stringify([post.account,post.author]);
      const row = recipients.get(key) || [post.account,post.author,0];
      row[2]++;
      recipients.set(key,row);
    }
    const rows = [['认证学号','昵称','过审篇数'],...recipients.values()];
    download(workbook(rows),'摘星_过审昵称发奖名单.xlsx');
    toast(`已导出 ${recipients.size} 条过审昵称投稿记录。`);
  },
  approve(id) { decidePost(id,'approved'); },
  return(id) {
    showDialog('退回稿件修改',`<form class="stack" id="return-form" data-id="${esc(id)}">
      ${field('修改说明','<textarea class="control" name="reason" rows="4" placeholder="例如，请删除附件中的姓名和学号" required></textarea>')}
      <div class="row"><button class="btn primary">确认退回</button>${btn('取消','close-dialog')}</div></form>`);
  },
  'mapping-template'() {
    const rows = [['学院','年级','课程号','模块','建议修读学期'],[college,'2024',defaultId,moduleNames[2],'大二秋冬'],[colleges[1],'2025','21120450',moduleNames[2],'大二春夏']];
    download(workbook(rows),'摘星_培养方案映射表模板.xlsx');
    toast('示例模板已下载。');
  },
  'batch-save'(_value,control) { void saveBatch(control); },
  'remove-admin'(id) {
    state.admins = state.admins.filter(account => account !== id);
    saveState('admins',state.admins);
    render(false);
    toast(`已移除学号 ${id} 的演示授权。`);
  }
};
document.addEventListener('click',event => {
  if (event.target.closest('.skip-link')) {
    event.preventDefault();
    $('#main').focus();
    return;
  }
  const nav = event.target.closest('a[data-nav]');
  if (nav && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    go(nav.getAttribute('href'));
    return;
  }
  const link = event.target.closest('[data-resource-link]');
  if (link) {
    const file = attachment(link.dataset.resourceLink);
    if (file) countDownload(file);
    $('#dialog').close();
  }
  const control = event.target.closest('button[data-act]');
  if (control) actions[control.dataset.act]?.(control.dataset.value,control);
});
document.addEventListener('input',event => {
  const target = event.target;
  if (target.id === 'course-search') {
    state.query = target.value;
    const query = urlFor('courses',state.query ? {q:state.query} : {});
    try { history.replaceState(null,'',query); } catch { /* Search stays live when history is unavailable. */ }
    $('#course-results').innerHTML = courseResults();
    switcher();
  }
  if (target.id === 'admin-body' && selectedPost()) state.adminEdits[selectedPost().id] = target.value;
  if (target.form?.id === 'submit-form') {
    target.setCustomValidity('');
    if (Object.hasOwn(state.draft,target.name) && target.type !== 'radio') {
      state.draft[target.name] = target.name === 'course' ? resolveCourse(target.value)?.id || target.value : target.value;
    }
    if (target.name === 'body') $('#draft-preview').innerHTML = renderMarkdown(target.value);
  }
  if (target.form?.id === 'email-form') {
    if (target.name === 'email') state.loginEmail = target.value;
    target.setCustomValidity('');
  }
});
document.addEventListener('change',event => {
  const target = event.target;
  if (target.dataset.upload) {
    receiveFiles(target.dataset.upload,Array.from(target.files));
    target.value = '';
    return;
  }
  if (target.form?.id === 'submit-form') {
    if (target.name.startsWith('rating-')) state.ratings[Number(target.name.slice(7))] = target.value;
    if (target.name === 'source' || target.name === 'signature') {
      state.draft[target.name] = target.value;
      const sourceFields = $('#source-fields');
      const nickField = $('#nick-field');
      sourceFields.hidden = state.draft.source === '原创';
      nickField.hidden = state.draft.signature === 'anon';
      $('input[name="originalLink"]').disabled = sourceFields.hidden;
      $('input[name="originalAuthor"]').disabled = sourceFields.hidden;
      $('input[name="nick"]').disabled = nickField.hidden;
    }
    return;
  }
  if (['dept','credit','campus','hasReviews','hasFiles','college','reviewTerm','reviewTeacher','reviewSort','batchCourse','access'].includes(target.name)) {
    state[target.name] = target.type === 'checkbox' ? target.checked : target.value;
    if (target.name === 'access') {
      saveState('access',state.access);
      toast('访问门禁配置已保存。');
    }
    if (state.view === 'courses') $('#course-results').innerHTML = courseResults();
    else if (target.name !== 'batchCourse' && target.name !== 'access') render(false);
  }
});
document.addEventListener('submit',event => {
  const form = event.target;
  event.preventDefault();
  if (form.id === 'home-search') go(urlFor('courses',{q:form.elements.q.value}));
  if (form.id === 'email-form') {
    const code = form.elements.code;
    if (!state.emailCode || form.elements.email.value.toLowerCase() !== state.emailTarget || code.value !== state.emailCode) {
      code.setCustomValidity('验证码不正确，请发送验证码后填写显示的 6 位数字。');
      code.reportValidity();
    } else signIn();
  }
  if (form.id === 'submit-form') void submitPost(form);
  if (form.id === 'return-form') {
    const reason = form.elements.reason.value.trim();
    if (!reason) return;
    $('#dialog').close();
    decidePost(form.dataset.id,'returned',reason);
  }
  if (form.id === 'add-admin') {
    const account = form.elements.account.value;
    if (state.admins.includes(account)) toast('该学号已在授权列表中。');
    else {
      state.admins.push(account);
      saveState('admins',state.admins);
      render(false);
      toast('演示授权已添加。');
    }
  }
});
for (const type of ['dragover','dragleave','drop']) {
  document.addEventListener(type,event => {
    const zone = event.target.closest('[data-drop]');
    if (!zone) {
      if (type !== 'dragleave' && Array.from(event.dataTransfer.types).includes('Files')) event.preventDefault();
      return;
    }
    event.preventDefault();
    if (type === 'dragover') zone.classList.add('dragging');
    if (type === 'dragleave' && !zone.contains(event.relatedTarget)) zone.classList.remove('dragging');
    if (type === 'drop') {
      zone.classList.remove('dragging');
      receiveFiles(zone.dataset.drop,Array.from(event.dataTransfer.files));
    }
  });
}
document.addEventListener('toggle',event => {
  if (event.target.tagName !== 'DETAILS' || event.target.dataset.module == null) return;
  const index = Number(event.target.dataset.module);
  if (event.target.open) state.modules.add(index);
  else state.modules.delete(index);
},true);
$('#dialog').addEventListener('close',() => {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = '';
  $('#dialog').innerHTML = '';
});
window.addEventListener('popstate',() => applyUrl(currentRoute(),true));
applyUrl(currentRoute(),false);
