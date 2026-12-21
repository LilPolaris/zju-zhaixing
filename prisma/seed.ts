import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 开始初始化 ZJU 摘星课程导航演示数据...');

  // 1. 演示用户
  const adminUser = await prisma.user.upsert({
    where: { zjuId: '3230100001' },
    update: {},
    create: {
      zjuId: '3230100001',
      name: '求是小星',
      nickname: '求是小星',
      email: '3230100001@zju.edu.cn',
      college: '生物医学工程与仪器科学学院',
      role: 'ADMIN',
      isWhitelisted: true,
    },
  });

  const reviewerUser = await prisma.user.upsert({
    where: { zjuId: '3220100008' },
    update: {},
    create: {
      zjuId: '3220100008',
      name: '陈学姐',
      nickname: '摘星编委',
      email: '3220100008@zju.edu.cn',
      college: '生物医学工程与仪器科学学院',
      role: 'REVIEWER',
      isWhitelisted: true,
    },
  });

  const studentUser = await prisma.user.upsert({
    where: { zjuId: '3230100002' },
    update: {},
    create: {
      zjuId: '3230100002',
      name: '林同学',
      nickname: '玉泉夜航星',
      email: '3230100002@zju.edu.cn',
      college: '生物医学工程与仪器科学学院',
      role: 'USER',
      isWhitelisted: true,
    },
  });

  // 2. 院系（一期生仪学院 + 全校扩展位）
  const collegeDefs = [
    { code: 'CBEIS', name: '生物医学工程与仪器科学学院', shortName: '生仪学院', isPrimary: true, sortOrder: 1 },
    { code: 'MATH', name: '数学科学学院', shortName: '数学学院', isPrimary: false, sortOrder: 2 },
    { code: 'ISEE', name: '信息与电子工程学院', shortName: '信电学院', isPrimary: false, sortOrder: 3 },
    { code: 'CS', name: '计算机科学与技术学院', shortName: '计算机学院', isPrimary: false, sortOrder: 4 },
    { code: 'ME', name: '机械工程学院', shortName: '机械学院', isPrimary: false, sortOrder: 5 },
    { code: 'PHY', name: '物理学院', shortName: '物理学院', isPrimary: false, sortOrder: 6 },
  ];

  const collegeMap = new Map<string, string>();
  for (const col of collegeDefs) {
    const record = await prisma.college.upsert({
      where: { code: col.code },
      update: col,
      create: col,
    });
    collegeMap.set(col.code, record.id);
  }

  // 3. 教师（仅作课程背景标签，不设教师个人评分）
  const teacherDefs = [
    { name: '陈老师', departmentName: '生物医学工程与仪器科学学院', title: '教授' },
    { name: '李老师', departmentName: '生物医学工程与仪器科学学院', title: '副教授' },
    { name: '王老师', departmentName: '生物医学工程与仪器科学学院', title: '教授' },
    { name: '许老师', departmentName: '生物医学工程与仪器科学学院', title: '研究员' },
    { name: '赵老师', departmentName: '数学科学学院', title: '副教授' },
    { name: '周老师', departmentName: '数学科学学院', title: '教授' },
    { name: '吴老师', departmentName: '机械工程学院', title: '副教授' },
    { name: '林老师', departmentName: '物理学院', title: '教授' },
  ];

  const teacherMap = new Map<string, string>();
  for (const t of teacherDefs) {
    const record = await prisma.teacher.upsert({
      where: { name_departmentName: { name: t.name, departmentName: t.departmentName } },
      update: { title: t.title },
      create: t,
    });
    teacherMap.set(t.name, record.id);
  }

  // 4. 全校公共课程池（按唯一课程号建档）
  const courseDefs = [
    {
      code: '21120430',
      name: '电路与模拟电子技术',
      deptCode: 'CBEIS',
      departmentName: '生物医学工程与仪器科学学院',
      credits: 3.5,
      campuses: ['紫金港', '玉泉'],
      teachers: ['陈老师', '李老师', '王老师'],
      description: '生仪学院核心专业基础课，覆盖基本电路分析、二极管、三极管与运放电路设计。',
    },
    {
      code: '21120431',
      name: '电路与模拟电子技术实验',
      deptCode: 'CBEIS',
      departmentName: '生物医学工程与仪器科学学院',
      credits: 1.0,
      campuses: ['紫金港'],
      teachers: ['李老师'],
      description: '配套模电实验，包含示波器使用、基本放大电路调试与综合小系统搭建。',
    },
    {
      code: '21120450',
      name: '数字电路分析与设计',
      deptCode: 'CBEIS',
      departmentName: '生物医学工程与仪器科学学院',
      credits: 3.0,
      campuses: ['紫金港'],
      teachers: ['陈老师', '李老师'],
      description: '组合逻辑与时序逻辑电路分析设计，结合 Verilog/FPGA 实践入门。',
    },
    {
      code: '21120180',
      name: '信号与系统',
      deptCode: 'CBEIS',
      departmentName: '生物医学工程与仪器科学学院',
      credits: 3.0,
      campuses: ['玉泉'],
      teachers: ['陈老师', '许老师'],
      description: '连续与离散时间信号系统、傅里叶/拉普拉斯/Z变换及系统稳定性分析。',
    },
    {
      code: '21190120',
      name: '生物医学传感器',
      deptCode: 'CBEIS',
      departmentName: '生物医学工程与仪器科学学院',
      credits: 2.5,
      campuses: ['玉泉', '紫金港'],
      teachers: ['王老师'],
      description: '介绍生理电、光学、力学与化学传感原理及其在医疗仪器中的应用。',
    },
    {
      code: '21190210',
      name: '医学图像处理',
      deptCode: 'CBEIS',
      departmentName: '生物医学工程与仪器科学学院',
      credits: 2.0,
      campuses: ['玉泉'],
      teachers: ['许老师'],
      description: '医学影像增强、分割、配准与重建算法基础（小样本验收示例课程）。',
    },
    {
      code: '21120230',
      name: '微机原理与接口技术',
      deptCode: 'CBEIS',
      departmentName: '生物医学工程与仪器科学学院',
      credits: 3.0,
      campuses: ['玉泉'],
      teachers: ['许老师'],
      description: '嵌入式处理器架构、中断系统与常用外设接口开发实践。',
    },
    {
      code: '061B0120',
      name: '微积分(甲)II',
      deptCode: 'MATH',
      departmentName: '数学科学学院',
      credits: 4.5,
      campuses: ['紫金港'],
      teachers: ['赵老师'],
      description: '多元函数微积分、曲线曲面积分与无穷级数。',
    },
    {
      code: '061B0090',
      name: '常微分方程',
      deptCode: 'MATH',
      departmentName: '数学科学学院',
      credits: 2.0,
      campuses: ['紫金港'],
      teachers: ['赵老师'],
      description: '常微分方程求解方法、线性方程组与稳定性理论基础。',
    },
    {
      code: '061B0170',
      name: '概率论与数理统计',
      deptCode: 'MATH',
      departmentName: '数学科学学院',
      credits: 2.5,
      campuses: ['紫金港', '海宁'],
      teachers: ['周老师'],
      description: '随机变量、极限定理、参数估计与假设检验。',
    },
    {
      code: '061C0160',
      name: '大学物理(甲)',
      deptCode: 'PHY',
      departmentName: '物理学院',
      credits: 4.0,
      campuses: ['紫金港'],
      teachers: ['林老师'],
      description: '力学、电磁学、波动光学与近代物理基础。',
    },
    {
      code: '081C0130',
      name: '工程图学',
      deptCode: 'ME',
      departmentName: '机械工程学院',
      credits: 3.0,
      campuses: ['紫金港'],
      teachers: ['吴老师'],
      description: '机械制图规范、三视图投影与三维 CAD 建模基础。',
    },
  ];

  const courseMap = new Map<string, string>();
  for (const c of courseDefs) {
    const record = await prisma.course.upsert({
      where: { code: c.code },
      update: {
        name: c.name,
        departmentId: collegeMap.get(c.deptCode),
        departmentName: c.departmentName,
        credits: c.credits,
        campusesJson: JSON.stringify(c.campuses),
        description: c.description,
      },
      create: {
        code: c.code,
        name: c.name,
        departmentId: collegeMap.get(c.deptCode),
        departmentName: c.departmentName,
        credits: c.credits,
        campusesJson: JSON.stringify(c.campuses),
        description: c.description,
      },
    });
    courseMap.set(c.code, record.id);

    await prisma.courseCode.upsert({
      where: { code: c.code },
      update: {
        courseId: record.id,
        codeSystem: /^[A-Z]{2,}/.test(c.code) ? 'NEW' : 'OLD',
        credits: c.credits,
        isPrimary: true,
        sortOrder: 0,
      },
      create: {
        courseId: record.id,
        code: c.code,
        codeSystem: /^[A-Z]{2,}/.test(c.code) ? 'NEW' : 'OLD',
        credits: c.credits,
        isPrimary: true,
        sortOrder: 0,
      },
    });

    for (const tName of c.teachers) {
      const teacherId = teacherMap.get(tName);
      if (teacherId) {
        await prisma.courseTeacher.upsert({
          where: { courseId_teacherId: { courseId: record.id, teacherId } },
          update: {},
          create: { courseId: record.id, teacherId, recentTerm: '2025-2026学年秋冬' },
        });
      }
    }
  }

  // 先修与后续课程关联
  const relations: Array<[string, string, 'PREREQUISITE' | 'FOLLOW_UP', string]> = [
    ['21120430', '061B0120', 'PREREQUISITE', '微积分与微分方程基础'],
    ['21120430', '21120180', 'FOLLOW_UP', '后续衔接信号与系统'],
    ['21120430', '21190120', 'FOLLOW_UP', '传感器前端模拟调理电路'],
  ];
  for (const [fromCode, toCode, relationType, note] of relations) {
    const courseId = courseMap.get(fromCode);
    const relatedCourseId = courseMap.get(toCode);
    if (courseId && relatedCourseId) {
      await prisma.courseRelation.upsert({
        where: { courseId_relatedCourseId_relationType: { courseId, relatedCourseId, relationType } },
        update: { note },
        create: { courseId, relatedCourseId, relationType, note },
      });
    }
  }

  // 5. 生仪学院 2021–2026 级培养方案树（含跨年级学期差异、变更角标与微辅修动态模块）
  const cbeisId = collegeMap.get('CBEIS')!;
  for (const entryYear of [2021, 2022, 2023, 2024, 2025, 2026]) {
    const plan = await prisma.curriculumPlan.upsert({
      where: { collegeId_entryYear_track: { collegeId: cbeisId, entryYear, track: '' } },
      update: { title: `生物医学工程与仪器科学学院 ${entryYear}级培养方案` },
      create: {
        collegeId: cbeisId,
        entryYear,
        title: `生物医学工程与仪器科学学院 ${entryYear}级培养方案`,
        versionNote: '2026 摘星手册同步版本',
      },
    });

    const modulesSpec: Array<{
      name: string;
      sortOrder: number;
      creditRequirement?: number;
      items: Array<{ code: string; term: string; badge?: string }>;
    }> = [
      {
        name: '通识必修与自然科学',
        sortOrder: 1,
        creditRequirement: 32,
        items: [
          { code: '061B0120', term: '大一春夏' },
          { code: '061C0160', term: '大一春夏' },
          { code: '061B0090', term: '大二秋冬' },
          { code: '061B0170', term: '大二春夏' },
        ],
      },
      {
        name: '专业基础课程 A',
        sortOrder: 2,
        creditRequirement: 18,
        items: [
          { code: '081C0130', term: '大一春夏' },
          { code: '21120430', term: '大二秋冬' },
          { code: '21120431', term: '大二秋冬' },
          { code: '21120450', term: '大二春夏' },
        ],
      },
      {
        name: '专业必修与方向选修',
        sortOrder: 3,
        creditRequirement: 24,
        items: [
          { code: '21120180', term: '大二春夏' },
          {
            code: '21190120',
            term: entryYear >= 2025 ? '大三秋冬' : '大三春夏',
            badge: entryYear >= 2025 ? '2025级起调至大三秋冬' : undefined,
          },
          { code: '21120230', term: '大三秋冬' },
          { code: '21190210', term: '大三春夏' },
        ],
      },
      {
        name: '微辅修（医工交叉方向）',
        sortOrder: 4,
        creditRequirement: 10,
        items: [{ code: '21190210', term: '大三春夏', badge: '微辅修可选' }],
      },
    ];

    for (const modSpec of modulesSpec) {
      const mod = await prisma.curriculumModule.upsert({
        where: { planId_name: { planId: plan.id, name: modSpec.name } },
        update: { sortOrder: modSpec.sortOrder, creditRequirement: modSpec.creditRequirement },
        create: {
          planId: plan.id,
          name: modSpec.name,
          sortOrder: modSpec.sortOrder,
          creditRequirement: modSpec.creditRequirement,
        },
      });

      for (let idx = 0; idx < modSpec.items.length; idx += 1) {
        const item = modSpec.items[idx];
        const courseId = courseMap.get(item.code);
        if (!courseId) continue;
        await prisma.curriculumCourse.upsert({
          where: { moduleId_courseId_category: { moduleId: mod.id, courseId, category: '' } },
          update: {
            courseCode: item.code,
            recommendedTerm: item.term,
            changeBadge: item.badge ?? null,
            sortOrder: idx + 1,
          },
          create: {
            moduleId: mod.id,
            courseId,
            courseCode: item.code,
            recommendedTerm: item.term,
            changeBadge: item.badge ?? null,
            sortOrder: idx + 1,
          },
        });
      }
    }
  }

  // 6. 课程评价数据
  // 重点验收场景 1：21120430 共 10 篇已发布评价，其中「考核难度」仅 2 份有效打分（其余为 null），验收单维度 <4 隐藏口径！
  const circuitId = courseMap.get('21120430')!;
  interface SeedReviewInput {
    manuscriptCode: string;
    authorUserId: string | null;
    term: string;
    teacherNamesText: string;
    campusesJson: string;
    enrollmentRole: string;
    finalGrade: string | null;
    signatureMode: string;
    displayAuthor: string | null;
    internalName?: string | null;
    internalStudentId?: string | null;
    ratingRecommend: number | null;
    ratingDifficulty: number | null;
    ratingWorkload: number | null;
    ratingExam: number | null;
    ratingGain: number | null;
    submissionMode: string;
    contentMarkdown?: string | null;
    documentFileName?: string | null;
    documentFileUrl?: string | null;
    externalContentUrl?: string | null;
    externalAccessNote?: string | null;
    rewardEligible: boolean;
  }

  const circuitReviews: SeedReviewInput[] = [
    {
      manuscriptCode: 'ZX-2026-0001',
      authorUserId: studentUser.id,
      term: '2025-2026学年秋冬',
      teacherNamesText: '陈老师',
      campusesJson: JSON.stringify(['紫金港']),
      enrollmentRole: 'MAJOR_REQUIRED',
      finalGrade: '94/4.8',
      signatureMode: 'NICKNAME',
      displayAuthor: '玉泉夜航星',
      ratingRecommend: 5,
      ratingDifficulty: 4,
      ratingWorkload: 4,
      ratingExam: 4, // 有效考核难度打分 #1
      ratingGain: 5,
      submissionMode: 'INLINE_TEXT',
      contentMarkdown:
        '### 【总体评价】\n生仪必经的核心硬课，前半学期电路分析节奏紧凑，后半学期模电运放和放大电路非常实用。\n\n### 【学习与复习建议】\n课后习题和历年期末卷一定要亲手推一遍，画小信号等效电路会越画越顺手。',
      rewardEligible: true,
    },
    {
      manuscriptCode: 'ZX-2026-0002',
      authorUserId: null,
      term: '2024-2025学年秋冬',
      teacherNamesText: '李老师',
      campusesJson: JSON.stringify(['紫金港']),
      enrollmentRole: 'MAJOR_REQUIRED',
      finalGrade: '90-94',
      signatureMode: 'REAL_NAME',
      displayAuthor: '张同学',
      internalName: '张同学',
      internalStudentId: null, // 验收：历史问卷未填学号 + 仅提供稿件链接 + 实名保留
      ratingRecommend: 5,
      ratingDifficulty: 4,
      ratingWorkload: 3,
      ratingExam: 3, // 有效考核难度打分 #2
      ratingGain: 5,
      submissionMode: 'EXTERNAL_LINK',
      externalContentUrl: 'https://www.cc98.org/topic/5900001',
      externalAccessNote: 'CC98 校内直连，无需提取码；内含个人整理的模电思维导图。',
      rewardEligible: true,
    },
    {
      manuscriptCode: 'ZX-2026-0003',
      authorUserId: adminUser.id,
      term: '2024-2025学年秋冬',
      teacherNamesText: '王老师',
      campusesJson: JSON.stringify(['玉泉']),
      enrollmentRole: 'MAJOR_REQUIRED',
      finalGrade: '88/4.2',
      signatureMode: 'ANONYMOUS',
      displayAuthor: null,
      ratingRecommend: 4,
      ratingDifficulty: 4,
      ratingWorkload: 4,
      ratingExam: null, // 不评价
      ratingGain: 4,
      submissionMode: 'DOCUMENT_FILE',
      documentFileName: '电路与模电修读攻略_匿名整理版.pdf',
      documentFileUrl: '/mock-storage/circuit-guide-2026.pdf',
      contentMarkdown: '已将各章重点与易错点整理为 PDF 文档，下载后可直接对照 PPT 复习。',
      rewardEligible: false,
    },
  ];

  // 补齐 7 篇（共 10 篇），考核难度均为 null（保持考核难度有效样本 = 2 < 4）
  for (let i = 4; i <= 10; i += 1) {
    circuitReviews.push({
      manuscriptCode: `ZX-2026-00${String(i).padStart(2, '0')}`,
      authorUserId: i % 2 === 0 ? studentUser.id : reviewerUser.id,
      term: i % 2 === 0 ? '2025-2026学年秋冬' : '2024-2025学年秋冬',
      teacherNamesText: i % 3 === 0 ? '王老师' : '陈老师、李老师',
      campusesJson: JSON.stringify(['紫金港']),
      enrollmentRole: 'MAJOR_REQUIRED',
      finalGrade: i % 2 === 0 ? '91/4.5' : '不公开',
      signatureMode: i % 3 === 0 ? 'ANONYMOUS' : 'NICKNAME',
      displayAuthor: i % 3 === 0 ? null : `生仪${20 + (i % 5)}级同学`,
      ratingRecommend: i % 4 === 0 ? 4 : 5,
      ratingDifficulty: 4,
      ratingWorkload: i % 2 === 0 ? 4 : 3,
      ratingExam: null,
      ratingGain: 5,
      submissionMode: 'INLINE_TEXT',
      contentMarkdown: `第 ${i} 篇示例评价：课程干货非常足，建议同步做好配套实验课（21120431），考前两周集中刷历年题提升明显。`,
      rewardEligible: i % 3 !== 0,
    });
  }

  for (const rev of circuitReviews) {
    await prisma.review.upsert({
      where: { manuscriptCode: rev.manuscriptCode },
      update: {},
      create: {
        ...rev,
        courseId: circuitId,
        sourceType: 'ORIGINAL',
        rightsConfirmed: true,
        status: 'PUBLISHED',
        publishedAt: new Date('2026-12-01T12:00:00Z'),
      },
    });
  }

  // 重点验收场景 2：21190210 医学图像处理 仅 2 篇评价（全部维度 <4 隐藏）
  const imgCourseId = courseMap.get('21190210')!;
  for (const [idx, code] of ['ZX-2026-0021', 'ZX-2026-0022'].entries()) {
    await prisma.review.upsert({
      where: { manuscriptCode: code },
      update: {},
      create: {
        manuscriptCode: code,
        courseId: imgCourseId,
        authorUserId: studentUser.id,
        term: '2025-2026学年春夏',
        teacherNamesText: '许老师',
        campusesJson: JSON.stringify(['玉泉']),
        signatureMode: 'NICKNAME',
        displayAuthor: `影像探索者${idx + 1}`,
        ratingRecommend: 5,
        ratingDifficulty: 3,
        ratingWorkload: 3,
        ratingExam: 3,
        ratingGain: 5,
        submissionMode: 'INLINE_TEXT',
        contentMarkdown: '课程结合临床 CT/MRI 实际案例，Python 实验很有趣，适合对医学影像算法感兴趣的同学。',
        rightsConfirmed: true,
        rewardEligible: true,
        status: 'PUBLISHED',
        publishedAt: new Date('2026-12-02T10:00:00Z'),
      },
    });
  }

  // 重点验收场景 3：后台待审核 (PENDING) 与待发布 (STAGED，实名+仅交链接+未填学号样稿)
  await prisma.review.upsert({
    where: { manuscriptCode: 'ZX-2026-0101' },
    update: {},
    create: {
      manuscriptCode: 'ZX-2026-0101',
      courseId: courseMap.get('21120180')!,
      authorUserId: studentUser.id,
      term: '2025-2026学年春夏',
      teacherNamesText: '陈老师',
      campusesJson: JSON.stringify(['玉泉']),
      signatureMode: 'NICKNAME',
      displayAuthor: '傅里叶变换爱好者',
      internalName: '林同学',
      internalStudentId: '3230100002',
      ratingRecommend: 5,
      ratingDifficulty: 4,
      ratingWorkload: 4,
      ratingExam: 4,
      ratingGain: 5,
      submissionMode: 'INLINE_TEXT',
      contentMarkdown: '待审核队列演示稿件：信号与系统对后续医学图像处理与数字信号处理极其关键。',
      rightsConfirmed: true,
      rewardEligible: true,
      status: 'PENDING',
    },
  });

  await prisma.review.upsert({
    where: { manuscriptCode: 'ZX-2026-0102' },
    update: {},
    create: {
      manuscriptCode: 'ZX-2026-0102',
      courseId: courseMap.get('21190120')!,
      authorUserId: null,
      term: '2025-2026学年秋冬',
      teacherNamesText: '王老师',
      campusesJson: JSON.stringify(['玉泉']),
      signatureMode: 'REAL_NAME',
      displayAuthor: '李明（样稿）',
      internalName: '李明',
      internalStudentId: null, // 刻意留空，验收“实名、仅交链接、未填学号”样稿
      ratingRecommend: 5,
      ratingDifficulty: 3,
      ratingWorkload: 2,
      ratingExam: null,
      ratingGain: 5,
      submissionMode: 'EXTERNAL_LINK',
      externalContentUrl: 'https://feishu.cn/docx/example-sensor-review-2026',
      externalAccessNote: '公开只读飞书文档，二审确认后可直接发布至课程评价栏。',
      rightsConfirmed: true,
      rewardEligible: true,
      status: 'STAGED',
      importBatchId: 'BATCH-2026-SEED-01',
    },
  });

  // 7. 学习资料库演示数据（纯外链 + 提取码）
  const resourceDefs = [
    {
      manuscriptCode: 'ZX-FILE-2026-0001',
      courseCode: '21120430',
      title: '电路与模拟电子技术期末知识点思维导图（已抹除水印）',
      category: 'STUDY_NOTES',
      resourceKind: 'EXTERNAL_LINK',
      externalUrl: 'https://pan.zju.edu.cn/link/example-21120430-notes',
      accessCode: 'zju6',
      accessNote: '浙大云盘公开外链，含 PDF 思维导图与重点整理',
      term: '2025-2026学年秋冬',
      displayAuthor: '玉泉夜航星',
      downloadCount: 128,
    },
    {
      manuscriptCode: 'ZX-FILE-2026-0002',
      courseCode: '21120430',
      title: 'CC98 模电历年卷与复习经验汇总贴',
      category: 'CC98_LINK',
      resourceKind: 'EXTERNAL_LINK',
      externalUrl: 'https://www.cc98.org/topic/5900002',
      accessCode: null,
      accessNote: 'CC98 原帖直达，需校内网或 WebVPN 访问',
      term: '2024-2025学年秋冬',
      displayAuthor: '匿名同学',
      downloadCount: 84,
    },
    {
      manuscriptCode: 'ZX-FILE-2026-0003',
      courseCode: '21120180',
      title: '信号与系统常用变换性质速查表',
      category: 'SLIDES_SYLLABUS',
      resourceKind: 'EXTERNAL_LINK',
      externalUrl: 'https://feishu.cn/docs/example-21120180-cheatsheet',
      accessCode: 'bme2',
      accessNote: '飞书只读文档，支持在线预览与导出 PDF',
      term: '2025-2026学年春夏',
      displayAuthor: '摘星编委',
      downloadCount: 63,
    },
  ];

  for (const res of resourceDefs) {
    const courseId = courseMap.get(res.courseCode)!;
    await prisma.courseResource.upsert({
      where: { manuscriptCode: res.manuscriptCode },
      update: {},
      create: {
        manuscriptCode: res.manuscriptCode,
        courseId,
        uploaderUserId: adminUser.id,
        title: res.title,
        category: res.category,
        resourceKind: res.resourceKind,
        externalUrl: res.externalUrl,
        accessCode: res.accessCode,
        accessNote: res.accessNote,
        term: res.term,
        signatureMode: res.displayAuthor === '匿名同学' ? 'ANONYMOUS' : 'NICKNAME',
        displayAuthor: res.displayAuthor === '匿名同学' ? null : res.displayAuthor,
        rewardEligible: res.displayAuthor !== '匿名同学',
        rightsConfirmed: true,
        watermarkChecked: true,
        status: 'PUBLISHED',
        downloadCount: res.downloadCount,
        publishedAt: new Date('2026-12-01T14:00:00Z'),
      },
    });
  }

  // 8. 二期 /articles 经验专栏预留示例（问卷 B & 问卷 C）
  await prisma.article.upsert({
    where: { manuscriptCode: 'ZX-ART-2026-0001' },
    update: {},
    create: {
      manuscriptCode: 'ZX-ART-2026-0001',
      category: 'MAJOR_EXPERIENCE',
      title: '生仪学院生物医学工程方向选择与大二大三选课路线图',
      applicableScope: '生物医学工程、智能诊疗、数字仪器',
      targetGradesJson: JSON.stringify(['大一', '大二']),
      topicTagsJson: JSON.stringify(['专业认知', '方向选择', '选课规划']),
      authorBackground: '2022级生物医学工程方向本科生',
      signatureMode: 'NICKNAME',
      displayAuthor: '生仪指南针',
      sourceType: 'ORIGINAL',
      submissionMode: 'INLINE_TEXT',
      contentMarkdown: '### 【专业认知与方向选择】\n结合生仪学院培养方案，梳理医电、医学影像与仪器三个子方向的课程衔接。',
      rightsConfirmed: true,
      rewardEligible: true,
      status: 'STAGED',
    },
  });

  await prisma.article.upsert({
    where: { manuscriptCode: 'ZX-ART-2026-0002' },
    update: {},
    create: {
      manuscriptCode: 'ZX-ART-2026-0002',
      category: 'EXCHANGE_EXPERIENCE',
      title: '2025暑期新加坡国立大学（NUS）生仪院级交流项目全攻略',
      programName: '浙江大学-新加坡国立大学暑期科研与课程交流项目',
      destinationInstitution: '新加坡 · 新加坡国立大学 (NUS)',
      programType: 'COLLEGE_EXCHANGE',
      programPeriod: '2025年7—8月，6周',
      programChannel: '学院通知',
      officialProgramUrl: 'https://cbeis.zju.edu.cn',
      authorBackground: '2023级生仪学院本科生',
      signatureMode: 'REAL_NAME',
      displayAuthor: '林同学',
      sourceType: 'ORIGINAL',
      submissionMode: 'INLINE_TEXT',
      contentMarkdown: '### 【项目简介】\n围绕新加坡项目申请时间线、课程学分认定与费用预算整理的经验分享。',
      rightsConfirmed: true,
      rewardEligible: true,
      status: 'STAGED',
    },
  });

  // 9. 系统默认配置
  await prisma.systemSetting.upsert({
    where: { key: 'ACCESS_MODE' },
    update: {},
    create: {
      key: 'ACCESS_MODE',
      value: 'WHITELIST',
      description: '访问门禁策略：WHITELIST（内测白名单）| ZJU_ALL（全校浙大认证）| PUBLIC_CATALOG',
    },
  });

  await prisma.systemSetting.upsert({
    where: { key: 'ARTICLES_ENABLED' },
    update: {},
    create: {
      key: 'ARTICLES_ENABLED',
      value: 'false',
      description: '二期 /articles 经验专栏左侧导航展示开关',
    },
  });

  console.log('✅ Seed 演示数据初始化完成！');
}

main()
  .catch((err) => {
    console.error('❌ Seed 失败：', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
