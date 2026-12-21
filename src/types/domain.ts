export type UserRole = 'USER' | 'REVIEWER' | 'ADMIN';

export type SignatureMode = 'REAL_NAME' | 'NICKNAME' | 'ANONYMOUS';

export type SourceType = 'ORIGINAL' | 'CC98_REPOST' | 'AUTHORIZED_REPOST';

export type SubmissionMode = 'INLINE_TEXT' | 'DOCUMENT_FILE' | 'EXTERNAL_LINK';

export type ReviewStatus =
  | 'PENDING'
  | 'STAGED'
  | 'PUBLISHED'
  | 'NEEDS_REVISION'
  | 'REJECTED';

export type EnrollmentRole =
  | 'MAJOR_REQUIRED'
  | 'MAJOR_ELECTIVE'
  | 'CROSS_MAJOR_ELECTIVE'
  | 'MINOR'
  | 'GENERAL_ELECTIVE'
  | 'OTHER';

export type ResourceCategory =
  | 'SLIDES_SYLLABUS'
  | 'STUDY_NOTES'
  | 'PAST_EXAMS'
  | 'LAB_GUIDE'
  | 'CC98_LINK'
  | 'OTHER';

export type ArticleCategory = 'MAJOR_EXPERIENCE' | 'EXCHANGE_EXPERIENCE';

export type AccessMode = 'WHITELIST' | 'ZJU_ALL' | 'PUBLIC_CATALOG';

export const RATING_MIN_SAMPLE_SIZE = 4;

export const CAMPUSES = [
  '紫金港',
  '玉泉',
  '西溪',
  '华家池',
  '之江',
  '舟山',
  '海宁',
] as const;

export const SIGNATURE_MODE_LABELS: Record<SignatureMode, string> = {
  REAL_NAME: '实名展示',
  NICKNAME: '显示昵称',
  ANONYMOUS: '匿名发布',
};

export const SOURCE_TYPE_LABELS: Record<SourceType, string> = {
  ORIGINAL: '原创',
  CC98_REPOST: 'CC98 转载',
  AUTHORIZED_REPOST: '其他授权转载',
};

export const SUBMISSION_MODE_LABELS: Record<SubmissionMode, string> = {
  INLINE_TEXT: '直接填写正文',
  DOCUMENT_FILE: '上传评价文档',
  EXTERNAL_LINK: '仅提供稿件链接',
};

export const ENROLLMENT_ROLE_LABELS: Record<EnrollmentRole, string> = {
  MAJOR_REQUIRED: '专业必修',
  MAJOR_ELECTIVE: '专业选修',
  CROSS_MAJOR_ELECTIVE: '跨专业选修',
  MINOR: '辅修',
  GENERAL_ELECTIVE: '通识修读',
  OTHER: '其他',
};

export const RESOURCE_CATEGORY_LABELS: Record<ResourceCategory, string> = {
  SLIDES_SYLLABUS: '课件大纲',
  STUDY_NOTES: '复习笔记',
  PAST_EXAMS: '历年练习',
  LAB_GUIDE: '实验指导',
  CC98_LINK: 'CC98 相关帖',
  OTHER: '其他资料',
};

export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  PENDING: '待审核',
  STAGED: '待发布',
  PUBLISHED: '已发布',
  NEEDS_REVISION: '退回修改',
  REJECTED: '未收录',
};

/** 轻量课程特征快捷标签白名单（第二轮：投稿多选 + 课程卡/详情高频展示） */
export const COURSE_FEATURE_TAGS = [
  '闭卷',
  '开卷',
  '半开卷',
  '大作业',
  '实验重',
  '小组汇报',
  '考勤点名',
  '不点名',
  '给分好',
  '论文考核',
] as const;

export type CourseFeatureTag = (typeof COURSE_FEATURE_TAGS)[number];

export type ReportReason =
  | 'PRIVACY'
  | 'ABUSE'
  | 'BROKEN_LINK'
  | 'SPAM'
  | 'OTHER';

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  PRIVACY: '含个人隐私',
  ABUSE: '人身攻击 / 不当言论',
  BROKEN_LINK: '外链失效 / 提取码错误',
  SPAM: '广告引流 / 灌水',
  OTHER: '其他问题',
};

export type FeedbackCategory =
  | 'COURSE_CORRECTION'
  | 'COPYRIGHT_COMPLAINT'
  | 'PRIVACY_DELETE'
  | 'BROKEN_RESOURCE'
  | 'FEATURE_SUGGESTION';

export const FEEDBACK_CATEGORY_LABELS: Record<FeedbackCategory, string> = {
  COURSE_CORRECTION: '课程勘误',
  COPYRIGHT_COMPLAINT: '版权与侵权投诉',
  PRIVACY_DELETE: '隐私删除申请',
  BROKEN_RESOURCE: '外链失效与资料问题',
  FEATURE_SUGGESTION: '功能建议',
};

/** 问卷 A Q23 对应的 8 段引导参考模板 */
export const REVIEW_TEMPLATE_MARKDOWN = `### 【总体评价】
适合哪些同学？是否值得选修？主要收获或不足是什么？

### 【课程内容】
主要章节、知识点、先修课程/技能，与其他课程的联系。

### 【授课与学习体验】
授课形式、互动、教材、进度及自主学习情况。

### 【作业、实验与工作量】
作业频率、实验报告、小组项目、大作业、答辩及实际时间投入。

### 【考核方式与给分体验】
考勤/作业/实验/期中/期末/大作业占比，开闭卷、题型、复习难度；请注明对应修读学期，个人体验不等于固定规则。

### 【学习与复习建议】
秋冬/春夏节奏、重点章节、实验/考试/大作业准备和踩坑经验。

### 【推荐资源】
教材、课程网站/学在浙大、原创笔记、公开资料、CC98 帖子及有权分享的附件。

### 【其他补充】
自由发挥。
`;

export interface AuthSessionUser {
  id: string;
  zjuId: string;
  name: string;
  nickname: string | null;
  email: string | null;
  college: string | null;
  role: UserRole;
  isWhitelisted: boolean;
  isMock: boolean;
}

export type DimensionKey =
  | 'recommend'
  | 'difficulty'
  | 'workload'
  | 'exam'
  | 'gain';

export interface DimensionStat {
  key: DimensionKey;
  label: string;
  kind: 'value' | 'pressure';
  validCount: number;
  hidden: boolean; // true 表示有效打分 < 4 份，前台仅隐藏该维度均值/柱长/分布
  average: number | null;
  distribution: [number, number, number, number, number] | null; // 1~5 分人数分布
}

export interface CourseMetricsSummary {
  dimensions: DimensionStat[];
  recommendAverage: number | null;
  recommendValidCount: number;
}

export interface CourseCodeVariant {
  code: string;
  codeSystem: 'NEW' | 'OLD';
  credits: number;
  isPrimary: boolean;
}

export interface CourseCardItem {
  id: string;
  code: string;
  name: string;
  departmentName: string;
  credits: number;
  /** 合并归档的曾用/其他教务代码（不含当前主代码，按较新到较旧排序） */
  formerCodes?: CourseCodeVariant[];
  campuses: string[];
  teachers: Array<{ id: string; name: string }>;
  recommendAverage: number | null;
  recommendValidCount: number;
  reviewCount: number;
  resourceCount: number;
  mappingId?: string;
  /** 培养方案卡片专用：该届培养方案当年实际列出的课程代码与学分文本 */
  planCourseCode?: string | null;
  planCredits?: string | null;
  category?: string;
  recommendedTerm?: string | null;
  changeBadge?: string | null;
  /** 第二轮：课程高频特征标签（最多展示 3 个） */
  topTags?: Array<{ tag: string; count: number }>;
  /** 第二轮：模糊搜索命中原因提示（如 别名命中：高数 / 拼音命中 / 曾用代码：15120461） */
  matchReason?: string | null;
}

export interface PublicReviewItem {
  id: string;
  manuscriptCode: string;
  courseCode: string;
  courseName: string;
  term: string;
  teacherNamesText: string;
  teachingClass: string | null;
  campuses: string[];
  campusOther: string | null;
  enrollmentRole: EnrollmentRole | null;
  signatureMode: SignatureMode;
  /** 匿名发布时已在服务端脱敏为 "匿名同学"，绝不包含任何 internal* 字段 */
  displayAuthor: string;
  sourceType: SourceType;
  sourceUrlOrCitation: string | null;
  sourceAttributionNote: string | null;
  ratingRecommend: number | null;
  ratingDifficulty: number | null;
  ratingWorkload: number | null;
  ratingExam: number | null;
  ratingGain: number | null;
  submissionMode: SubmissionMode;
  contentMarkdown: string | null;
  documentFileName: string | null;
  documentFileUrl: string | null;
  externalContentUrl: string | null;
  externalAccessNote: string | null;
  recommendedResources: string | null;
  /** 第二轮：该评价勾选的课程特征标签 */
  tags: string[];
  upvotes: number;
  downvotes: number;
  netVotes: number;
  myVote: 1 | -1 | 0;
  publishedAt: string | null;
}

export interface PublicResourceItem {
  id: string;
  manuscriptCode: string | null;
  courseCode: string;
  courseName: string;
  title: string;
  category: ResourceCategory;
  resourceKind: 'FILE' | 'EXTERNAL_LINK';
  fileName: string | null;
  fileSizeBytes: number | null;
  storageKey: string | null;
  externalUrl: string | null;
  accessCode: string | null;
  accessNote: string | null;
  term: string | null;
  displayAuthor: string;
  downloadCount: number;
  publishedAt: string | null;
}

export interface HomeData {
  stats: {
    totalCourses: number;
    totalReviews: number;
    totalResources: number;
    pendingReviews: number;
  };
  defaultCollegeCode: string;
  defaultEntryYear: number;
  availableYears: number[];
  curriculumPreview: Array<{
    moduleId: string;
    moduleName: string;
    courseCount: number;
    courses: CourseCardItem[];
  }>;
  latestReviews: PublicReviewItem[];
  latestResources: PublicResourceItem[];
  hotCourses: CourseCardItem[];
}

export interface CoursesFilterParams {
  q?: string;
  department?: string;
  campus?: string;
  credits?: number;
  hasReviews?: boolean;
  hasResources?: boolean;
  sort?: 'hot' | 'rating' | 'code' | 'relevance';
}

export interface CoursesResult {
  items: CourseCardItem[];
  total: number;
  facets: {
    departments: string[];
    campuses: string[];
    credits: number[];
  };
}

export interface CurriculumResult {
  colleges: Array<{
    id: string;
    code: string;
    name: string;
    shortName: string;
    isPrimary: boolean;
  }>;
  selectedCollege: {
    id: string;
    code: string;
    name: string;
    shortName: string;
  } | null;
  availableYears: number[];
  selectedYear: number | null;
  plans: Array<{ id: string; entryYear: number; track: string }>;
  selectedPlanId: string | null;
  planTitle: string | null;
  modules: Array<{
    id: string;
    name: string;
    creditRequirement: number | null;
    courses: CourseCardItem[];
  }>;
}

export interface TeacherCoursesResult {
  teacher: {
    id: string;
    name: string;
    departmentName: string | null;
    title: string | null;
  };
  courses: CourseCardItem[];
}

export interface CourseDetailResult {
  course: {
    id: string;
    code: string;
    name: string;
    englishName: string | null;
    departmentName: string;
    credits: number;
    /** 含当前主代码与全部曾用代码及其教务学分（主代码排首位） */
    codes: CourseCodeVariant[];
    /** 历年不同教务代码之间是否存在学分变动 */
    hasCreditChange: boolean;
    campuses: string[];
    description: string | null;
    teachers: Array<{ id: string; name: string; departmentName: string | null }>;
  };
  curriculumMappings: Array<{
    id: string;
    planId: string;
    track: string;
    category: string;
    collegeCode: string;
    collegeName: string;
    entryYear: number;
    moduleName: string;
    courseCode: string | null;
    planCredits: string | null;
    recommendedTerm: string | null;
    changeBadge: string | null;
  }>;
  prerequisites: Array<{ code: string; name: string; note: string | null }>;
  followUps: Array<{ code: string; name: string; note: string | null }>;
  metrics: CourseMetricsSummary;
  /** 第二轮：已发布评价中高频课程特征标签汇总 */
  topTags: Array<{ tag: string; count: number }>;
  /** 第二轮：修读成绩分布参考（有效样本 < 4 时隐藏，与五维口径一致） */
  gradeDistribution: {
    validCount: number;
    hidden: boolean;
    items: Array<{ label: string; count: number; ratio: number }>;
  };
  reviews: PublicReviewItem[];
  resources: PublicResourceItem[];
}

export interface CourseSearchItem {
  code: string;
  name: string;
  departmentName: string;
  credits: number;
  formerCodes?: string[];
  reviewCount: number;
  resourceCount: number;
  matchReason: string | null;
}

// ============================================================================
// 核心写入接口契约类型（组长提供，核心开发在 /courses/[code] 与 /submit 调用）
// ============================================================================

export interface CreateReviewPayload {
  /** 原编号返修时传入已有 manuscriptCode；新投稿留空 */
  manuscriptCode?: string;
  courseCode: string;
  term: string;
  teacherNamesText: string;
  teachingClass?: string;
  campuses?: string[];
  campusOther?: string;
  enrollmentRole?: EnrollmentRole;
  enrollmentRoleOther?: string;
  finalGrade?: string;
  signatureMode: SignatureMode;
  displayAuthor?: string;
  internalName?: string;
  internalStudentId?: string;
  internalContact?: string;
  authorCollege?: string;
  sourceType: SourceType;
  sourceUrlOrCitation?: string;
  sourceAttributionNote?: string;
  ratingRecommend?: number | null;
  ratingDifficulty?: number | null;
  ratingWorkload?: number | null;
  ratingExam?: number | null;
  ratingGain?: number | null;
  submissionMode: SubmissionMode;
  contentMarkdown?: string;
  documentFileName?: string;
  documentFileUrl?: string;
  externalContentUrl?: string;
  externalAccessNote?: string;
  recommendedResources?: string;
  /** 第二轮：课程特征快捷标签（白名单多选） */
  tags?: string[];
  rightsConfirmed: boolean;
  internalNote?: string;
}

export interface CreateReviewResponse {
  ok: true;
  id: string;
  manuscriptCode: string;
  status: ReviewStatus;
  revisionCount: number;
  rewardEligible: boolean;
  moderationReasons?: string[];
  message: string;
}

export interface VoteReviewPayload {
  /** 1 = 赞同，-1 = 反对，0 = 取消投票 */
  value: 1 | -1 | 0;
}

export interface VoteReviewResponse {
  ok: true;
  reviewId: string;
  myVote: 1 | -1 | 0;
  upvotes: number;
  downvotes: number;
  netVotes: number;
}

export interface CreateResourcePayload {
  courseCode: string;
  title: string;
  category: ResourceCategory;
  externalUrl: string;
  accessCode?: string;
  accessNote?: string;
  term?: string;
  signatureMode: SignatureMode;
  displayAuthor?: string;
  internalName?: string;
  internalStudentId?: string;
  internalContact?: string;
  rightsConfirmed: boolean;
}

export interface CreateResourceResponse {
  ok: true;
  id: string;
  manuscriptCode: string;
  status: ReviewStatus;
  rewardEligible: boolean;
  moderationReasons?: string[];
  message: string;
}

export interface CreateReportPayload {
  targetType: 'REVIEW' | 'RESOURCE';
  targetId: string;
  reason: ReportReason;
  detail?: string;
}

export interface CreateReportResponse {
  ok: true;
  targetType: 'REVIEW' | 'RESOURCE';
  targetId: string;
  reportCount: number;
  autoHidden: boolean;
  message: string;
}
