import { prisma } from '@/lib/prisma';
import {
  aggregateTopTags,
  searchCourseItems,
  type SearchableCourseRecord,
} from '@/lib/course-search';
import {
  computeCourseMetrics,
  normalizeSignatureMode,
  parseJsonArray,
  sanitizePublicAuthor,
} from '@/lib/metrics';
import type {
  CourseCardItem,
  CourseDetailResult,
  CourseSearchItem,
  CoursesFilterParams,
  CoursesResult,
  CurriculumResult,
  EnrollmentRole,
  HomeData,
  PublicResourceItem,
  PublicReviewItem,
  ResourceCategory,
  SourceType,
  SubmissionMode,
  TeacherCoursesResult,
} from '@/types/domain';

function toPublicReview(
  r: {
    id: string;
    manuscriptCode: string;
    term: string;
    teacherNamesText: string;
    teachingClass: string | null;
    campusesJson: string;
    campusOther: string | null;
    enrollmentRole: string | null;
    signatureMode: string;
    displayAuthor: string | null;
    sourceType: string;
    sourceUrlOrCitation: string | null;
    sourceAttributionNote: string | null;
    ratingRecommend: number | null;
    ratingDifficulty: number | null;
    ratingWorkload: number | null;
    ratingExam: number | null;
    ratingGain: number | null;
    submissionMode: string;
    contentMarkdown: string | null;
    documentFileName: string | null;
    documentFileUrl: string | null;
    externalContentUrl: string | null;
    externalAccessNote: string | null;
    recommendedResources: string | null;
    tagsJson?: string | null;
    publishedAt: Date | null;
    course: { code: string; name: string };
    votes: Array<{ voterKey: string; value: number }>;
  },
  currentVoterKey?: string,
): PublicReviewItem {
  let upvotes = 0;
  let downvotes = 0;
  let myVote: 1 | -1 | 0 = 0;

  for (const v of r.votes) {
    if (v.value > 0) upvotes += 1;
    else if (v.value < 0) downvotes += 1;
    if (currentVoterKey && v.voterKey === currentVoterKey) {
      myVote = v.value > 0 ? 1 : -1;
    }
  }

  return {
    id: r.id,
    manuscriptCode: r.manuscriptCode,
    courseCode: r.course.code,
    courseName: r.course.name,
    term: r.term,
    teacherNamesText: r.teacherNamesText,
    teachingClass: r.teachingClass,
    campuses: parseJsonArray(r.campusesJson),
    campusOther: r.campusOther,
    enrollmentRole: (r.enrollmentRole as EnrollmentRole | null) ?? null,
    signatureMode: normalizeSignatureMode(r.signatureMode),
    displayAuthor: sanitizePublicAuthor(r.signatureMode, r.displayAuthor),
    sourceType: (r.sourceType as SourceType) || 'ORIGINAL',
    sourceUrlOrCitation: r.sourceUrlOrCitation,
    sourceAttributionNote: r.sourceAttributionNote,
    ratingRecommend: r.ratingRecommend,
    ratingDifficulty: r.ratingDifficulty,
    ratingWorkload: r.ratingWorkload,
    ratingExam: r.ratingExam,
    ratingGain: r.ratingGain,
    submissionMode: (r.submissionMode as SubmissionMode) || 'INLINE_TEXT',
    contentMarkdown: r.contentMarkdown,
    documentFileName: r.documentFileName,
    documentFileUrl: r.documentFileUrl,
    externalContentUrl: r.externalContentUrl,
    externalAccessNote: r.externalAccessNote,
    recommendedResources: r.recommendedResources,
    tags: parseJsonArray(r.tagsJson),
    upvotes,
    downvotes,
    netVotes: upvotes - downvotes,
    myVote,
    publishedAt: r.publishedAt ? r.publishedAt.toISOString() : null,
  };
}

function toPublicResource(res: {
  id: string;
  manuscriptCode: string | null;
  title: string;
  category: string;
  resourceKind: string;
  fileName: string | null;
  fileSizeBytes: number | null;
  storageKey: string | null;
  externalUrl: string | null;
  accessCode: string | null;
  accessNote: string | null;
  term: string | null;
  signatureMode: string;
  displayAuthor: string | null;
  downloadCount: number;
  publishedAt: Date | null;
  course: { code: string; name: string };
}): PublicResourceItem {
  return {
    id: res.id,
    manuscriptCode: res.manuscriptCode,
    courseCode: res.course.code,
    courseName: res.course.name,
    title: res.title,
    category: (res.category as ResourceCategory) || 'OTHER',
    resourceKind: res.resourceKind === 'FILE' ? 'FILE' : 'EXTERNAL_LINK',
    fileName: res.fileName,
    fileSizeBytes: res.fileSizeBytes,
    storageKey: res.storageKey,
    externalUrl: res.externalUrl,
    accessCode: res.accessCode,
    accessNote: res.accessNote,
    term: res.term,
    displayAuthor: sanitizePublicAuthor(res.signatureMode, res.displayAuthor),
    downloadCount: res.downloadCount,
    publishedAt: res.publishedAt ? res.publishedAt.toISOString() : null,
  };
}

/** 左侧导航栏徽标只读统计 */
export async function getShellMeta(): Promise<{
  totalCourses: number;
  pendingReviews: number;
}> {
  const [totalCourses, pendingReviews, pendingResources, pendingFeedbacks] = await Promise.all([
    prisma.course.count(),
    prisma.review.count({ where: { status: { in: ['PENDING', 'STAGED'] } } }),
    prisma.courseResource.count({ where: { status: { in: ['PENDING', 'STAGED'] } } }),
    prisma.contentReport.count({ where: { targetType: 'SITE_FEEDBACK' } }),
  ]);
  return {
    totalCourses,
    pendingReviews: pendingReviews + pendingResources + pendingFeedbacks,
  };
}

/**
 * 1. 首页总览只读查询（前端包 A 直接调用）
 */
export async function getHomeData(currentVoterKey?: string): Promise<HomeData> {
  const [
    totalCourses,
    totalReviews,
    totalResources,
    pendingReviewCount,
    pendingResourceCount,
    latestReviewsRaw,
    latestResourcesRaw,
    coursesRaw,
    primaryCollege,
  ] = await Promise.all([
    prisma.course.count(),
    prisma.review.count({ where: { status: 'PUBLISHED' } }),
    prisma.courseResource.count({ where: { status: 'PUBLISHED' } }),
    prisma.review.count({ where: { status: { in: ['PENDING', 'STAGED'] } } }),
    prisma.courseResource.count({ where: { status: { in: ['PENDING', 'STAGED'] } } }),
    prisma.review.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      take: 6,
      include: {
        course: { select: { code: true, name: true } },
        votes: { select: { voterKey: true, value: true } },
      },
    }),
    prisma.courseResource.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      take: 6,
      include: {
        course: { select: { code: true, name: true } },
      },
    }),
    prisma.course.findMany({
      include: {
        teachers: { include: { teacher: { select: { id: true, name: true } } } },
        reviews: {
          where: { status: 'PUBLISHED' },
          select: {
            ratingRecommend: true,
            ratingDifficulty: true,
            ratingWorkload: true,
            ratingExam: true,
            ratingGain: true,
          },
        },
        resources: {
          where: { status: 'PUBLISHED' },
          select: { id: true },
        },
      },
    }),
    prisma.college.findFirst({
      orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }],
      select: {
        code: true,
        curriculumPlans: {
          where: { isActive: true },
          orderBy: [{ entryYear: 'desc' }, { track: 'asc' }],
          select: { id: true, entryYear: true },
        },
      },
    }),
  ]);

  const allCourseCards: CourseCardItem[] = coursesRaw.map((c) => {
    const metrics = computeCourseMetrics(c.reviews);
    return {
      id: c.id,
      code: c.code,
      name: c.name,
      departmentName: c.departmentName,
      credits: c.credits,
      campuses: parseJsonArray(c.campusesJson),
      teachers: c.teachers.map((t) => t.teacher),
      recommendAverage: metrics.recommendAverage,
      recommendValidCount: metrics.recommendValidCount,
      reviewCount: c.reviews.length,
      resourceCount: c.resources.length,
    };
  });

  const courseCardById = new Map(allCourseCards.map((card) => [card.id, card]));

  const hotCourses: CourseCardItem[] = [...allCourseCards]
    .sort((a, b) => b.reviewCount - a.reviewCount || (b.recommendAverage ?? 0) - (a.recommendAverage ?? 0))
    .slice(0, 8);

  const defaultPlanMeta = primaryCollege?.curriculumPlans[0] ?? null;
  const availableYears = [...new Set(primaryCollege?.curriculumPlans.map((p) => p.entryYear) ?? [])];

  const defaultPlanModules = defaultPlanMeta
    ? await prisma.curriculumModule.findMany({
        where: { planId: defaultPlanMeta.id },
        orderBy: { sortOrder: 'asc' },
        select: {
          id: true,
          name: true,
          _count: { select: { courses: true } },
          courses: {
            orderBy: { sortOrder: 'asc' },
            take: 4,
            select: {
              id: true,
              courseId: true,
              category: true,
              recommendedTerm: true,
              changeBadge: true,
            },
          },
        },
      })
    : [];

  const curriculumPreview = defaultPlanModules.map((mod) => ({
    moduleId: mod.id,
    moduleName: mod.name,
    courseCount: mod._count.courses,
    courses: mod.courses
      .map((mapping) => {
        const card = courseCardById.get(mapping.courseId);
        if (!card) return null;
        return {
          ...card,
          mappingId: mapping.id,
          category: mapping.category,
          recommendedTerm: mapping.recommendedTerm,
          changeBadge: mapping.changeBadge,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null),
  }));

  return {
    stats: {
      totalCourses,
      totalReviews,
      totalResources,
      pendingReviews: pendingReviewCount + pendingResourceCount,
    },
    defaultCollegeCode: primaryCollege?.code ?? '',
    defaultEntryYear: defaultPlanMeta?.entryYear ?? 2025,
    availableYears,
    curriculumPreview,
    latestReviews: latestReviewsRaw.map((r) => toPublicReview(r, currentVoterKey)),
    latestResources: latestResourcesRaw.map(toPublicResource),
    hotCourses,
  };
}

/**
 * 2. 全校公共课程池只读查询（前端包 A 直接调用）
 */
export async function getCourses(params: CoursesFilterParams = {}): Promise<CoursesResult> {
  const coursesRaw = await prisma.course.findMany({
    include: {
      teachers: { include: { teacher: { select: { id: true, name: true } } } },
      reviews: {
        where: { status: 'PUBLISHED' },
        select: {
          ratingRecommend: true,
          ratingDifficulty: true,
          ratingWorkload: true,
          ratingExam: true,
          ratingGain: true,
          tagsJson: true,
        },
      },
      resources: {
        where: { status: 'PUBLISHED' },
        select: { id: true },
      },
    },
    orderBy: { code: 'asc' },
  });

  const departmentSet = new Set<string>();
  const campusSet = new Set<string>();
  const creditSet = new Set<number>();

  const searchableRecords: SearchableCourseRecord[] = coursesRaw.map((c) => {
    const campuses = parseJsonArray(c.campusesJson);
    departmentSet.add(c.departmentName);
    campuses.forEach((site) => campusSet.add(site));
    creditSet.add(c.credits);
    const metrics = computeCourseMetrics(c.reviews);
    const tagArrays = c.reviews.map((r) => parseJsonArray(r.tagsJson));
    const topTags = aggregateTopTags(tagArrays, 3);

    const card: CourseCardItem = {
      id: c.id,
      code: c.code,
      name: c.name,
      departmentName: c.departmentName,
      credits: c.credits,
      campuses,
      teachers: c.teachers.map((t) => t.teacher),
      recommendAverage: metrics.recommendAverage,
      recommendValidCount: metrics.recommendValidCount,
      reviewCount: c.reviews.length,
      resourceCount: c.resources.length,
      topTags,
    };

    return {
      card,
      tagList: topTags.map((t) => t.tag),
    };
  });

  const q = params.q?.trim();
  const baseItems: CourseCardItem[] = q
    ? searchCourseItems(searchableRecords, q).map((hit) => hit.card)
    : searchableRecords.map((r) => r.card);

  let filtered = baseItems.filter((item) => {
    if (params.department && item.departmentName !== params.department) {
      return false;
    }
    if (params.campus && !item.campuses.includes(params.campus)) {
      return false;
    }
    if (typeof params.credits === 'number' && item.credits !== params.credits) {
      return false;
    }
    if (params.hasReviews && item.reviewCount === 0) {
      return false;
    }
    if (params.hasResources && item.resourceCount === 0) {
      return false;
    }
    return true;
  });

  if (params.sort === 'rating') {
    filtered = [...filtered].sort(
      (a, b) => (b.recommendAverage ?? -1) - (a.recommendAverage ?? -1) || b.reviewCount - a.reviewCount,
    );
  } else if (params.sort === 'hot') {
    filtered = [...filtered].sort(
      (a, b) => b.reviewCount - a.reviewCount || b.resourceCount - a.resourceCount,
    );
  } else if (params.sort === 'code') {
    filtered = [...filtered].sort((a, b) => a.code.localeCompare(b.code));
  }
  // sort === 'relevance' 或未指定且有 q 时，保持 searchCourseItems 返回的相关度顺序

  return {
    items: filtered,
    total: filtered.length,
    facets: {
      departments: Array.from(departmentSet).sort(),
      campuses: Array.from(campusSet),
      credits: Array.from(creditSet).sort((a, b) => a - b),
    },
  };
}

/**
 * 2b. 实时联想搜课轻量目录查询（严禁读取评价正文，仅查课程目录与聚合计数，并带 60s 进程缓存）
 */
const QUICK_CATALOG_TTL_MS = 60 * 1000;
let quickCatalogCache: { expiresAt: number; records: SearchableCourseRecord[] } | null = null;

async function getQuickSearchCatalog(): Promise<SearchableCourseRecord[]> {
  const now = Date.now();
  if (quickCatalogCache && quickCatalogCache.expiresAt > now) {
    return quickCatalogCache.records;
  }

  const [coursesRaw, reviewAggs, resourceAggs] = await Promise.all([
    prisma.course.findMany({
      select: {
        id: true,
        code: true,
        name: true,
        departmentName: true,
        credits: true,
        campusesJson: true,
        teachers: {
          select: {
            teacher: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { code: 'asc' },
    }),
    prisma.review.groupBy({
      by: ['courseId'],
      where: { status: 'PUBLISHED' },
      _count: { _all: true },
    }),
    prisma.courseResource.groupBy({
      by: ['courseId'],
      where: { status: 'PUBLISHED' },
      _count: { _all: true },
    }),
  ]);

  const reviewMap = new Map(reviewAggs.map((row) => [row.courseId, row._count._all]));
  const resourceMap = new Map(resourceAggs.map((row) => [row.courseId, row._count._all]));

  const records: SearchableCourseRecord[] = coursesRaw.map((c) => ({
    card: {
      id: c.id,
      code: c.code,
      name: c.name,
      departmentName: c.departmentName,
      credits: c.credits,
      campuses: parseJsonArray(c.campusesJson),
      teachers: c.teachers.map((t) => t.teacher),
      recommendAverage: null,
      recommendValidCount: 0,
      reviewCount: reviewMap.get(c.id) ?? 0,
      resourceCount: resourceMap.get(c.id) ?? 0,
      topTags: [],
    },
    tagList: [],
  }));

  quickCatalogCache = { expiresAt: now + QUICK_CATALOG_TTL_MS, records };
  return records;
}

export async function searchCoursesQuick(
  query: string,
  limit = 8,
): Promise<CourseSearchItem[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const catalog = await getQuickSearchCatalog();
  return searchCourseItems(catalog, trimmed)
    .slice(0, limit)
    .map(({ card: item }) => ({
      code: item.code,
      name: item.name,
      departmentName: item.departmentName,
      credits: item.credits,
      reviewCount: item.reviewCount,
      resourceCount: item.resourceCount,
      matchReason: item.matchReason ?? null,
    }));
}

/**
 * 3. 培养方案「学院 - 年份」动态模块树只读查询（前端包 B 直接调用）
 */
export async function getCurriculum(params?: {
  collegeCode?: string;
  entryYear?: number;
  planId?: string;
}): Promise<CurriculumResult> {
  const colleges = await prisma.college.findMany({
    orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }],
    select: {
      id: true,
      code: true,
      name: true,
      shortName: true,
      isPrimary: true,
    },
  });

  const selectedCollege =
    colleges.find((c) => c.code === params?.collegeCode) ??
    colleges.find((c) => c.isPrimary) ??
    colleges[0] ??
    null;

  if (!selectedCollege) {
    return {
      colleges: [],
      selectedCollege: null,
      availableYears: [],
      selectedYear: null,
      plans: [],
      selectedPlanId: null,
      planTitle: null,
      modules: [],
    };
  }

  const plans = await prisma.curriculumPlan.findMany({
    where: { collegeId: selectedCollege.id, isActive: true },
    orderBy: [{ entryYear: 'desc' }, { track: 'asc' }],
    select: { id: true, entryYear: true, title: true, track: true },
  });

  const availableYears = [...new Set(plans.map((p) => p.entryYear))];
  const targetPlanMeta =
    plans.find((p) => p.id === params?.planId && (!params?.entryYear || p.entryYear === params.entryYear)) ??
    plans.find((p) => p.entryYear === params?.entryYear) ?? plans[0] ?? null;

  if (!targetPlanMeta) {
    return {
      colleges,
      selectedCollege,
      availableYears: [],
      selectedYear: null,
      plans: [],
      selectedPlanId: null,
      planTitle: null,
      modules: [],
    };
  }

  const plan = await prisma.curriculumPlan.findUnique({
    where: { id: targetPlanMeta.id },
    include: {
      modules: {
        orderBy: { sortOrder: 'asc' },
        include: {
          courses: {
            orderBy: { sortOrder: 'asc' },
            include: {
              course: {
                include: {
                  teachers: { include: { teacher: { select: { id: true, name: true } } } },
                  reviews: {
                    where: { status: 'PUBLISHED' },
                    select: {
                      ratingRecommend: true,
                      ratingDifficulty: true,
                      ratingWorkload: true,
                      ratingExam: true,
                      ratingGain: true,
                    },
                  },
                  resources: {
                    where: { status: 'PUBLISHED' },
                    select: { id: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  return {
    colleges,
    selectedCollege,
    availableYears,
    selectedYear: targetPlanMeta.entryYear,
    plans,
    selectedPlanId: targetPlanMeta.id,
    planTitle: plan?.title ?? null,
    modules:
      plan?.modules.map((mod) => ({
        id: mod.id,
        name: mod.name,
        creditRequirement: mod.creditRequirement,
        courses: mod.courses.map((mapping) => {
          const c = mapping.course;
          const metrics = computeCourseMetrics(c.reviews);
          return {
            id: c.id,
            code: c.code,
            name: c.name,
            departmentName: c.departmentName,
            credits: c.credits,
            campuses: parseJsonArray(c.campusesJson),
            teachers: c.teachers.map((t) => t.teacher),
            recommendAverage: metrics.recommendAverage,
            recommendValidCount: metrics.recommendValidCount,
            reviewCount: c.reviews.length,
            resourceCount: c.resources.length,
            mappingId: mapping.id,
            category: mapping.category,
            recommendedTerm: mapping.recommendedTerm,
            changeBadge: mapping.changeBadge,
          };
        }),
      })) ?? [],
  };
}

/**
 * 4. 教师开设课程汇总只读查询（前端包 B 直接调用；严格不设教师个人评分/评论）
 */
export async function getTeacherCourses(
  teacherId: string,
): Promise<TeacherCoursesResult | null> {
  const teacher = await prisma.teacher.findUnique({
    where: { id: teacherId },
    include: {
      courses: {
        include: {
          course: {
            include: {
              teachers: { include: { teacher: { select: { id: true, name: true } } } },
              reviews: {
                where: { status: 'PUBLISHED' },
                select: {
                  ratingRecommend: true,
                  ratingDifficulty: true,
                  ratingWorkload: true,
                  ratingExam: true,
                  ratingGain: true,
                },
              },
              resources: {
                where: { status: 'PUBLISHED' },
                select: { id: true },
              },
            },
          },
        },
      },
    },
  });

  if (!teacher) {
    return null;
  }

  const courses: CourseCardItem[] = teacher.courses
    .map(({ course: c }) => {
      const metrics = computeCourseMetrics(c.reviews);
      return {
        id: c.id,
        code: c.code,
        name: c.name,
        departmentName: c.departmentName,
        credits: c.credits,
        campuses: parseJsonArray(c.campusesJson),
        teachers: c.teachers.map((t) => t.teacher),
        recommendAverage: metrics.recommendAverage,
        recommendValidCount: metrics.recommendValidCount,
        reviewCount: c.reviews.length,
        resourceCount: c.resources.length,
      };
    })
    .sort((a, b) => a.code.localeCompare(b.code));

  return {
    teacher: {
      id: teacher.id,
      name: teacher.name,
      departmentName: teacher.departmentName,
      title: teacher.title,
    },
    courses,
  };
}

/**
 * 5. 课程详情页只读查询（核心开发在 /courses/[code] 直接调用）
 */
export async function getCourseDetail(
  code: string,
  currentVoterKey?: string,
): Promise<CourseDetailResult | null> {
  const course = await prisma.course.findUnique({
    where: { code },
    include: {
      teachers: {
        include: {
          teacher: { select: { id: true, name: true, departmentName: true } },
        },
      },
      curriculumMappings: {
        include: {
          module: {
            include: {
              plan: {
                include: {
                  college: { select: { code: true, name: true } },
                },
              },
            },
          },
        },
      },
      // CourseRelation 写入时统一以当前课程为 courseId、关联课程为 relatedCourseId，
      // 再按 relationType 区分先修与后续，因此统一通过 courseId 侧关系读取后分流。
      prerequisites: {
        include: { relatedCourse: { select: { code: true, name: true } } },
      },
      reviews: {
        where: { status: 'PUBLISHED' },
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        include: {
          course: { select: { code: true, name: true } },
          votes: { select: { voterKey: true, value: true } },
        },
      },
      resources: {
        where: { status: 'PUBLISHED' },
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        include: {
          course: { select: { code: true, name: true } },
        },
      },
    },
  });

  if (!course) {
    return null;
  }

  const metrics = computeCourseMetrics(course.reviews);

  return {
    course: {
      id: course.id,
      code: course.code,
      name: course.name,
      englishName: course.englishName,
      departmentName: course.departmentName,
      credits: course.credits,
      campuses: parseJsonArray(course.campusesJson),
      description: course.description,
      teachers: course.teachers.map((t) => t.teacher),
    },
    curriculumMappings: course.curriculumMappings
      .map((m) => ({
        id: m.id,
        planId: m.module.plan.id,
        track: m.module.plan.track,
        category: m.category,
        collegeCode: m.module.plan.college.code,
        collegeName: m.module.plan.college.name,
        entryYear: m.module.plan.entryYear,
        moduleName: m.module.name,
        recommendedTerm: m.recommendedTerm,
        changeBadge: m.changeBadge,
      }))
      .sort((a, b) => b.entryYear - a.entryYear),
    prerequisites: course.prerequisites
      .filter((r) => r.relationType === 'PREREQUISITE')
      .map((p) => ({
        code: p.relatedCourse.code,
        name: p.relatedCourse.name,
        note: p.note,
      })),
    followUps: course.prerequisites
      .filter((r) => r.relationType === 'FOLLOW_UP')
      .map((f) => ({
        code: f.relatedCourse.code,
        name: f.relatedCourse.name,
        note: f.note,
      })),
    metrics,
    topTags: aggregateTopTags(
      course.reviews.map((r) => parseJsonArray(r.tagsJson)),
      6,
    ),
    // 首发暂不公开单篇原始成绩与成绩分布，待分桶清洗与隐私回归完成后于 12.20 后开放
    gradeDistribution: {
      validCount: 0,
      hidden: true,
      items: [],
    },
    reviews: course.reviews.map((r) => toPublicReview(r, currentVoterKey)),
    resources: course.resources.map(toPublicResource),
  };
}
