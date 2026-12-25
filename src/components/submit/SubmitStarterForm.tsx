'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  IconAlertCircle,
  IconChevronDown,
  IconChevronUp,
  IconEdit,
  IconLink,
  IconLock,
  IconPlus,
  IconTrash,
  IconUpload,
} from '@tabler/icons-react';
import {
  CAMPUSES,
  COURSE_FEATURE_TAGS,
  ENROLLMENT_ROLE_LABELS,
  RESOURCE_CATEGORY_LABELS,
  REVIEW_TEMPLATE_MARKDOWN,
  SIGNATURE_MODE_LABELS,
  SOURCE_TYPE_LABELS,
  type CreateResourceResponse,
  type CreateReviewResponse,
  type EnrollmentRole,
  type ResourceCategory,
  type SignatureMode,
  type SourceType,
} from '@/types/domain';
import {
  getZjuTermOptions,
  hasMeaningfulReviewContent,
  isSafeHttpUrl,
} from '@/lib/client-utils';
import { CourseSearchSelect, type CourseOption } from './CourseSearchSelect';
import { MarkdownEditorWithPreview } from './MarkdownEditorWithPreview';
import {
  RATING_QUESTIONS,
  RatingMatrixInput,
  type RatingFieldKey,
  type RatingsState,
} from './RatingMatrixInput';
import { SubmitSuccessCard, type SubmittedManuscriptItem } from './SubmitSuccessCard';

interface SubmitStarterFormProps {
  courses: CourseOption[];
  defaultCourseCode?: string;
  defaultMode?: 'review' | 'files';
  rewardCollectionEnabled?: boolean;
  moderationMode?: 'auto' | 'manual';
}

interface AttachedRecommendedResource {
  key: string;
  title: string;
  externalUrl: string;
  accessCode: string;
  accessNote: string;
}

interface ResourceDraftItem {
  key: string;
  title: string;
  category: ResourceCategory;
  externalUrl: string;
  accessCode: string;
  accessNote: string;
}

const SEMESTER_OPTIONS = [
  { value: '秋冬', label: '秋冬学期' },
  { value: '春夏', label: '春夏学期' },
  { value: '秋', label: '秋学期' },
  { value: '冬', label: '冬学期' },
  { value: '春', label: '春学期' },
  { value: '夏', label: '夏学期' },
  { value: '短', label: '短学期（小学期）' },
] as const;

const INITIAL_RATINGS: RatingsState = {
  ratingRecommend: undefined,
  ratingGain: undefined,
  ratingDifficulty: undefined,
  ratingWorkload: undefined,
  ratingExam: undefined,
};

const MAX_FEATURE_TAGS = 6;

function createEmptyResourceDraft(): ResourceDraftItem {
  return {
    key: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: '',
    category: 'STUDY_NOTES',
    externalUrl: '',
    accessCode: '',
    accessNote: '',
  };
}

function createEmptyAttachedResource(): AttachedRecommendedResource {
  return {
    key: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: '',
    externalUrl: '',
    accessCode: '',
    accessNote: '',
  };
}

function formatAttachedResourcesMarkdown(items: AttachedRecommendedResource[]): string | undefined {
  const valid = items.filter((item) => item.title.trim() || item.externalUrl.trim());
  if (valid.length === 0) return undefined;

  const lines = valid.map((item, idx) => {
    const rawLabel = item.title.trim() || `推荐资料 ${idx + 1}`;
    const safeLabel = rawLabel.replace(/[[\]]/g, '\\$&');
    const safeUrl = item.externalUrl.trim().replace(/[<>]/g, '');
    const urlPart = safeUrl ? `[${safeLabel}](<${safeUrl}>)` : rawLabel;
    const extras = [
      item.accessCode.trim() ? `提取码：\`${item.accessCode.trim()}\`` : '',
      item.accessNote.trim(),
    ]
      .filter(Boolean)
      .join(' · ');
    return extras ? `- ${urlPart}（${extras}）` : `- ${urlPart}`;
  });

  return lines.join('\n');
}

/**
 * 免登录双模式投稿表单：写课程评价（POST /api/reviews）与分享资料外链（POST /api/resources）
 */
export function SubmitStarterForm({
  courses,
  defaultCourseCode,
  defaultMode = 'review',
  rewardCollectionEnabled = true,
  moderationMode = 'auto',
}: SubmitStarterFormProps) {
  const formTopRef = useRef<HTMLDivElement>(null);
  const ratingsSectionRef = useRef<HTMLElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'review' | 'files'>(defaultMode);

  useEffect(() => {
    setActiveTab(defaultMode);
  }, [defaultMode]);

  // 蜜罐（正常用户不可见、不填写）
  const [honeypot, setHoneypot] = useState('');

  // 仅当深链接课程号有效时预选，避免默认选中第一门课导致误投
  const initialCourseCode = useMemo(() => {
    if (defaultCourseCode && courses.some((c) => c.code === defaultCourseCode)) {
      return defaultCourseCode;
    }
    return '';
  }, [courses, defaultCourseCode]);

  const invalidDefaultCourseCode = useMemo(() => {
    if (!defaultCourseCode) return null;
    return courses.some((c) => c.code === defaultCourseCode) ? null : defaultCourseCode;
  }, [courses, defaultCourseCode]);

  const { academicYears, quickPresets } = useMemo(() => getZjuTermOptions(), []);

  const [courseCode, setCourseCode] = useState(initialCourseCode);
  const [termYear, setTermYear] = useState<string>('');
  const [termSemester, setTermSemester] = useState<string>('');
  const [resourceTermYear, setResourceTermYear] = useState<string>('');
  const [resourceTermSemester, setResourceTermSemester] = useState<string>('');

  const term = termYear && termSemester ? `${termYear}${termSemester}` : '';
  const resourceTerm = resourceTermYear
    ? `${resourceTermYear}${resourceTermSemester}`
    : '';

  useEffect(() => {
    if (defaultCourseCode && courses.some((c) => c.code === defaultCourseCode)) {
      setCourseCode(defaultCourseCode);
    }
  }, [courses, defaultCourseCode]);

  const selectedCourse = useMemo(
    () => courses.find((c) => c.code === courseCode) ?? null,
    [courses, courseCode],
  );

  // 署名与内部核对信息；评价与资料的授权确认严格独立
  const [signatureMode, setSignatureMode] = useState<SignatureMode>('NICKNAME');
  const [displayAuthor, setDisplayAuthor] = useState('');
  const [internalName, setInternalName] = useState('');
  const [internalStudentId, setInternalStudentId] = useState('');
  const [internalContact, setInternalContact] = useState('');
  const [reviewRightsConfirmed, setReviewRightsConfirmed] = useState(false);
  const [filesRightsConfirmed, setFilesRightsConfirmed] = useState(false);
  const [courseSwitchNotice, setCourseSwitchNotice] = useState<string | null>(null);

  // 评价专属字段
  const [teacherNamesText, setTeacherNamesText] = useState('');
  const [showAllTeachers, setShowAllTeachers] = useState(false);
  const [showOptionalBg, setShowOptionalBg] = useState(false);
  const [teachingClass, setTeachingClass] = useState('');
  const [selectedCampuses, setSelectedCampuses] = useState<string[]>([]);
  const [otherCampusEnabled, setOtherCampusEnabled] = useState(false);
  const [campusOther, setCampusOther] = useState('');
  const [enrollmentRole, setEnrollmentRole] = useState<EnrollmentRole | ''>('');
  const [enrollmentRoleOther, setEnrollmentRoleOther] = useState('');
  const [finalGrade, setFinalGrade] = useState('');
  const [authorCollege, setAuthorCollege] = useState('');

  const [sourceType, setSourceType] = useState<SourceType>('ORIGINAL');
  const [sourceUrlOrCitation, setSourceUrlOrCitation] = useState('');
  const [sourceAttributionNote, setSourceAttributionNote] = useState('');

  const [ratings, setRatings] = useState<RatingsState>(INITIAL_RATINGS);
  const [showRatingValidation, setShowRatingValidation] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const [submissionMode, setSubmissionMode] = useState<'INLINE_TEXT' | 'EXTERNAL_LINK'>('INLINE_TEXT');
  const [contentMarkdown, setContentMarkdown] = useState('');
  const [externalContentUrl, setExternalContentUrl] = useState('');
  const [externalAccessCode, setExternalAccessCode] = useState('');
  const [externalAccessNote, setExternalAccessNote] = useState('');

  const [attachedResources, setAttachedResources] = useState<AttachedRecommendedResource[]>([]);
  const [internalNote, setInternalNote] = useState('');

  // 独立资料外链模式字段（支持一次添加多条外链卡片）
  const [resourceDrafts, setResourceDrafts] = useState<ResourceDraftItem[]>([
    createEmptyResourceDraft(),
  ]);

  // 提交状态与结果
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    kind: 'review' | 'files';
    courseCode: string;
    courseName?: string;
    items: SubmittedManuscriptItem[];
  } | null>(null);

  useEffect(() => {
    if (successInfo) {
      formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [successInfo]);

  useEffect(() => {
    if (error && !showRatingValidation) {
      errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [error, showRatingValidation]);

  const switchTab = (tab: 'review' | 'files') => {
    if (submitting) return;
    setActiveTab(tab);
    setError(null);
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (tab === 'files') {
        params.set('mode', 'files');
      } else {
        params.delete('mode');
      }
      const qs = params.toString();
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${qs ? `?${qs}` : ''}`,
      );
    }
  };

  const handleSignatureModeChange = (nextMode: SignatureMode) => {
    if (nextMode === signatureMode) return;
    setSignatureMode(nextMode);
    setReviewRightsConfirmed(false);
    setFilesRightsConfirmed(false);
    if (nextMode === 'ANONYMOUS') {
      setInternalName('');
      setInternalStudentId('');
      setInternalContact('');
    }
  };

  const selectedTeacherList = useMemo(
    () =>
      teacherNamesText
        .split(/[、，,;/；]+/)
        .map((s) => s.trim())
        .filter((s) => Boolean(s) && s !== '未知'),
    [teacherNamesText],
  );

  const teacherQuickState = useMemo(() => {
    const all = selectedCourse?.teachers ?? [];
    if (all.length === 0) {
      return { items: [] as string[], hiddenCount: 0, filtering: false };
    }
    const rawParts = teacherNamesText.split(/[、，,;/；]+/);
    const lastPart = (rawParts[rawParts.length - 1] ?? '').trim();
    const lastLower = lastPart.toLowerCase();
    const isExactSelected = all.some((t) => t.toLowerCase() === lastLower);
    const filtering = Boolean(lastPart) && lastPart !== '未知' && !isExactSelected;

    const matched = filtering
      ? all.filter((t) => t.toLowerCase().includes(lastLower))
      : all;

    // 已勾选的老师排在前面，方便取消；其余保持后端按热度/近期授课排好的顺序
    const ordered = [...matched].sort((a, b) => {
      const aSelected = selectedTeacherList.includes(a) ? 1 : 0;
      const bSelected = selectedTeacherList.includes(b) ? 1 : 0;
      return bSelected - aSelected;
    });

    const limit = 10;
    if (showAllTeachers || ordered.length <= limit) {
      return { items: ordered, hiddenCount: 0, filtering };
    }
    return {
      items: ordered.slice(0, limit),
      hiddenCount: ordered.length - limit,
      filtering,
    };
  }, [selectedCourse, teacherNamesText, selectedTeacherList, showAllTeachers]);

  const handleToggleTeacher = (name: string) => {
    const rawParts = teacherNamesText.split(/[、，,;/；]+/).map((s) => s.trim());
    const lastPart = rawParts[rawParts.length - 1] ?? '';
    const allTeachers = selectedCourse?.teachers ?? [];
    const existing = rawParts.filter((s) => Boolean(s) && s !== '未知');

    if (existing.includes(name)) {
      setTeacherNamesText(existing.filter((t) => t !== name).join('、'));
      return;
    }

    // 若末尾正在输入半截姓名片段并命中了该老师，直接将半截片段补全为完整姓名
    const isPartialFragment =
      Boolean(lastPart) &&
      lastPart !== '未知' &&
      !allTeachers.some((t) => t.toLowerCase() === lastPart.toLowerCase()) &&
      name.toLowerCase().includes(lastPart.toLowerCase());

    const base = isPartialFragment ? existing.slice(0, -1) : existing;
    setTeacherNamesText([...base, name].join('、'));
  };

  const handleToggleCampus = (campus: string) => {
    setSelectedCampuses((prev) =>
      prev.includes(campus) ? prev.filter((c) => c !== campus) : [...prev, campus],
    );
  };

  const handleToggleFeatureTag = (tag: string) => {
    setSelectedTags((prev) => {
      if (prev.includes(tag)) return prev.filter((t) => t !== tag);
      if (prev.length >= MAX_FEATURE_TAGS) return prev;
      return [...prev, tag];
    });
  };

  /** 切换关联课程时清理上一门课的专属修读信息与双表单授权勾选，不静默清空已写草稿并给出明确提示 */
  const handleCourseChange = (nextCode: string) => {
    if (submitting || nextCode === courseCode) return;
    const prevCourseCode = courseCode;
    setCourseCode(nextCode);
    setShowAllTeachers(false);
    setTeacherNamesText('');
    setTeachingClass('');
    setSelectedCampuses([]);
    setOtherCampusEnabled(false);
    setCampusOther('');
    setEnrollmentRole('');
    setEnrollmentRoleOther('');
    setFinalGrade('');
    setRatings(INITIAL_RATINGS);
    setSelectedTags([]);
    setShowRatingValidation(false);
    setReviewRightsConfirmed(false);
    setFilesRightsConfirmed(false);

    const hasReviewDraft =
      contentMarkdown.trim().length > 0 ||
      externalContentUrl.trim().length > 0 ||
      attachedResources.some((item) => item.title.trim() || item.externalUrl.trim());
    const hasResourceDraft = resourceDrafts.some(
      (item) =>
        item.title.trim() ||
        item.externalUrl.trim() ||
        item.accessCode.trim() ||
        item.accessNote.trim(),
    );

    if (prevCourseCode && (hasReviewDraft || hasResourceDraft)) {
      const nextCourse = courses.find((c) => c.code === nextCode);
      const label = nextCourse ? `${nextCourse.code} ${nextCourse.name}` : nextCode;
      setCourseSwitchNotice(
        `已切换课程为 ${label}，并重置原课程的教师、校区、修读身份、打分、标签与授权勾选；请核对已填评价正文、附带资料或外链草稿是否属于当前课程后再重新勾选授权。`,
      );
    } else {
      setCourseSwitchNotice(null);
    }
  };

  const handleRatingChange = (field: RatingFieldKey, val: number | 'skip' | undefined) => {
    setRatings((prev) => ({ ...prev, [field]: val }));
  };

  const handleSkipRemainingRatings = () => {
    setRatings((prev) => {
      const next = { ...prev };
      for (const { field } of RATING_QUESTIONS) {
        if (next[field] === undefined) {
          next[field] = 'skip';
        }
      }
      return next;
    });
  };

  const handleReviewSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessInfo(null);

    if (!courseCode) {
      setError('请先选择要评价的课程');
      return;
    }
    if (!termYear || !termSemester) {
      setError('请选择修读学年及学期');
      return;
    }
    if (!teacherNamesText.trim()) {
      setError('请填写任课教师（如不确定可点选“未知”）');
      return;
    }

    const missingRatings = RATING_QUESTIONS.some((q) => ratings[q.field] === undefined);
    if (missingRatings) {
      setShowRatingValidation(true);
      setError('请完成五维量化评价（每项可选择 1–5 分或“不评价”）');
      ratingsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setShowRatingValidation(false);

    if (sourceType !== 'ORIGINAL' && !sourceUrlOrCitation.trim()) {
      setError('转载稿件请填写原文链接或可核对的出处');
      return;
    }

    if (submissionMode === 'INLINE_TEXT') {
      if (!contentMarkdown.trim()) {
        setError('选择直接填写正文时，正文内容不能为空');
        return;
      }
      if (!hasMeaningfulReviewContent(contentMarkdown, REVIEW_TEMPLATE_MARKDOWN)) {
        setError('请填写真实的课程评价内容，不要直接提交未修改的 8 段参考模板');
        return;
      }
    }
    if (submissionMode === 'EXTERNAL_LINK') {
      if (!externalContentUrl.trim()) {
        setError('选择提供稿件外链时，请填写网盘或文档链接');
        return;
      }
      if (!isSafeHttpUrl(externalContentUrl)) {
        setError('稿件外链地址必须以 http:// 或 https:// 开头');
        return;
      }
    }

    for (let idx = 0; idx < attachedResources.length; idx += 1) {
      const item = attachedResources[idx];
      if (
        (item.accessCode.trim() || item.accessNote.trim()) &&
        !item.title.trim() &&
        !item.externalUrl.trim()
      ) {
        setError(`第 ${idx + 1} 条附带推荐资料缺少名称和外链地址，请补充完整或删除该条`);
        return;
      }
      if (item.externalUrl.trim() && !isSafeHttpUrl(item.externalUrl)) {
        setError(`附带推荐资料「${item.title || `第 ${idx + 1} 条`}」的外链地址必须以 http:// 或 https:// 开头`);
        return;
      }
    }

    if (signatureMode !== 'ANONYMOUS' && !displayAuthor.trim()) {
      setError('选择实名或昵称署名时，必须填写公开显示的署名');
      return;
    }
    if (!reviewRightsConfirmed) {
      setError('请先勾选内容使用授权与隐私自查确认声明');
      return;
    }

    const combinedExternalAccessNote = [
      externalAccessCode.trim() ? `提取码：${externalAccessCode.trim()}` : '',
      externalAccessNote.trim(),
    ]
      .filter(Boolean)
      .join(' · ')
      .slice(0, 300);

    const campusesPayload = [
      ...selectedCampuses,
      ...(otherCampusEnabled && !selectedCampuses.includes('其他/线上') ? ['其他/线上'] : []),
    ];

    setSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          website: honeypot || undefined,
          courseCode,
          term: term.trim(),
          teacherNamesText: teacherNamesText.trim(),
          teachingClass: teachingClass.trim() || undefined,
          campuses: campusesPayload.length > 0 ? campusesPayload : undefined,
          campusOther: otherCampusEnabled ? campusOther.trim() || undefined : undefined,
          enrollmentRole: enrollmentRole || undefined,
          enrollmentRoleOther:
            enrollmentRole === 'OTHER' ? enrollmentRoleOther.trim() || undefined : undefined,
          finalGrade: finalGrade.trim() || undefined,
          signatureMode,
          displayAuthor: signatureMode === 'ANONYMOUS' ? undefined : displayAuthor.trim(),
          internalName:
            rewardCollectionEnabled && signatureMode !== 'ANONYMOUS'
              ? internalName.trim() || undefined
              : undefined,
          internalStudentId:
            rewardCollectionEnabled && signatureMode !== 'ANONYMOUS'
              ? internalStudentId.trim() || undefined
              : undefined,
          internalContact:
            rewardCollectionEnabled && signatureMode !== 'ANONYMOUS'
              ? internalContact.trim() || undefined
              : undefined,
          authorCollege: authorCollege.trim() || undefined,
          sourceType,
          sourceUrlOrCitation:
            sourceType !== 'ORIGINAL' ? sourceUrlOrCitation.trim() || undefined : undefined,
          sourceAttributionNote:
            sourceType !== 'ORIGINAL' ? sourceAttributionNote.trim() || undefined : undefined,
          ratingRecommend:
            typeof ratings.ratingRecommend === 'number' ? ratings.ratingRecommend : null,
          ratingDifficulty:
            typeof ratings.ratingDifficulty === 'number' ? ratings.ratingDifficulty : null,
          ratingWorkload:
            typeof ratings.ratingWorkload === 'number' ? ratings.ratingWorkload : null,
          ratingExam: typeof ratings.ratingExam === 'number' ? ratings.ratingExam : null,
          ratingGain: typeof ratings.ratingGain === 'number' ? ratings.ratingGain : null,
          submissionMode,
          contentMarkdown: submissionMode === 'INLINE_TEXT' ? contentMarkdown : undefined,
          externalContentUrl:
            submissionMode === 'EXTERNAL_LINK' ? externalContentUrl.trim() : undefined,
          externalAccessNote:
            submissionMode === 'EXTERNAL_LINK' ? combinedExternalAccessNote || undefined : undefined,
          recommendedResources: formatAttachedResourcesMarkdown(attachedResources),
          tags: selectedTags.length > 0 ? selectedTags : undefined,
          rightsConfirmed: reviewRightsConfirmed,
          internalNote: internalNote.trim() || undefined,
        }),
      });

      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        setError(json?.error || '提交失败，请检查填写内容后重试');
        return;
      }

      const data = json as CreateReviewResponse;
      const hasInternalContact = Boolean(
        rewardCollectionEnabled &&
          signatureMode !== 'ANONYMOUS' &&
          internalContact.trim(),
      );
      setSuccessInfo({
        kind: 'review',
        courseCode,
        courseName: selectedCourse?.name,
        items: [
          {
            manuscriptCode: data.manuscriptCode,
            rewardEligible: data.rewardEligible,
            status: data.status,
            anonymous: signatureMode === 'ANONYMOUS',
            hasInternalContact,
            moderationReasons: data.moderationReasons,
          },
        ],
      });

      // 清空本次课程专属字段、内部核奖信息、正文与打分
      setTeacherNamesText('');
      setTeachingClass('');
      setSelectedCampuses([]);
      setOtherCampusEnabled(false);
      setCampusOther('');
      setEnrollmentRole('');
      setEnrollmentRoleOther('');
      setFinalGrade('');
      setRatings(INITIAL_RATINGS);
      setSelectedTags([]);
      setShowRatingValidation(false);
      setSourceType('ORIGINAL');
      setSourceUrlOrCitation('');
      setSourceAttributionNote('');
      setContentMarkdown('');
      setExternalContentUrl('');
      setExternalAccessCode('');
      setExternalAccessNote('');
      setAttachedResources([]);
      setInternalNote('');
      setInternalName('');
      setInternalStudentId('');
      setInternalContact('');
      setReviewRightsConfirmed(false);
      setCourseSwitchNotice(null);
    } catch {
      setError('网络请求失败，请检查网络连接后重试');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResourceSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessInfo(null);

    if (!courseCode) {
      setError('请先选择关联课程');
      return;
    }

    for (let idx = 0; idx < resourceDrafts.length; idx += 1) {
      const item = resourceDrafts[idx];
      if (!item.title.trim() || item.title.trim().length < 2) {
        setError(`第 ${idx + 1} 条资料请填写名称（至少 2 个字）`);
        return;
      }
      if (!item.externalUrl.trim()) {
        setError(`第 ${idx + 1} 条资料「${item.title.trim()}」请填写网盘或文档外链地址`);
        return;
      }
      if (!isSafeHttpUrl(item.externalUrl)) {
        setError(`第 ${idx + 1} 条资料的外链地址必须以 http:// 或 https:// 开头`);
        return;
      }
    }

    if (signatureMode !== 'ANONYMOUS' && !displayAuthor.trim()) {
      setError('选择实名或昵称署名时，必须填写公开显示的署名');
      return;
    }
    if (!filesRightsConfirmed) {
      setError('请先勾选内容授权与外链无隐私确认声明');
      return;
    }

    setSubmitting(true);
    const succeeded: SubmittedManuscriptItem[] = [];
    const remaining: ResourceDraftItem[] = [];

    try {
      for (let idx = 0; idx < resourceDrafts.length; idx += 1) {
        const item = resourceDrafts[idx];
        const res = await fetch('/api/resources', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            website: honeypot || undefined,
            courseCode,
            title: item.title.trim(),
            category: item.category,
            externalUrl: item.externalUrl.trim(),
            accessCode: item.accessCode.trim() || undefined,
            accessNote: item.accessNote.trim() || undefined,
            term: resourceTerm.trim() || undefined,
            signatureMode,
            displayAuthor: signatureMode === 'ANONYMOUS' ? undefined : displayAuthor.trim(),
            internalName:
              rewardCollectionEnabled && signatureMode !== 'ANONYMOUS'
                ? internalName.trim() || undefined
                : undefined,
            internalStudentId:
              rewardCollectionEnabled && signatureMode !== 'ANONYMOUS'
                ? internalStudentId.trim() || undefined
                : undefined,
            internalContact:
              rewardCollectionEnabled && signatureMode !== 'ANONYMOUS'
                ? internalContact.trim() || undefined
                : undefined,
            rightsConfirmed: filesRightsConfirmed,
          }),
        });

        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          remaining.push(...resourceDrafts.slice(idx));
          const prefix =
            succeeded.length > 0
              ? `前 ${succeeded.length} 条已提交成功（${succeeded.map((s) => s.manuscriptCode).join('、')}）；第 ${idx + 1} 条失败：`
              : `第 ${idx + 1} 条资料提交失败：`;
          setError(`${prefix}${json?.error || '请检查字段后重试'}`);
          setResourceDrafts(remaining);
          return;
        }

        const data = json as CreateResourceResponse;
        const hasInternalContact = Boolean(
          rewardCollectionEnabled &&
            signatureMode !== 'ANONYMOUS' &&
            internalContact.trim(),
        );
        succeeded.push({
          manuscriptCode: data.manuscriptCode,
          title: item.title.trim(),
          rewardEligible: data.rewardEligible,
          status: data.status,
          anonymous: signatureMode === 'ANONYMOUS',
          hasInternalContact,
          moderationReasons: data.moderationReasons,
        });
      }

      setSuccessInfo({
        kind: 'files',
        courseCode,
        courseName: selectedCourse?.name,
        items: succeeded,
      });
      setResourceDrafts([createEmptyResourceDraft()]);
      setResourceTermYear('');
      setResourceTermSemester('');
      setInternalName('');
      setInternalStudentId('');
      setInternalContact('');
      setFilesRightsConfirmed(false);
      setCourseSwitchNotice(null);
    } catch {
      if (succeeded.length > 0) {
        setResourceDrafts(resourceDrafts.slice(succeeded.length));
        setError(
          `前 ${succeeded.length} 条已提交成功（${succeeded.map((s) => s.manuscriptCode).join('、')}），后续网络异常，请检查剩余条目后重试`,
        );
      } else {
        setError('网络请求失败，请检查网络连接后重试');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const renderSignatureAndInternalBlock = () => (
    <section className="space-y-4 rounded-xl border border-[#E8ECF1] bg-white p-5 sm:p-6">
      <div className="border-b border-[#F0F2F5] pb-2.5">
        <h2 className="font-serif text-[16px] font-bold text-[#16202C]">
          {activeTab === 'review' ? '四、署名与核对信息' : '二、署名与核对信息'}
        </h2>
      </div>

      {/* 三选一公开署名分段控件 */}
      <div className="space-y-2">
        <span className="block text-[13px] font-medium text-[#16202C]">公开署名方式 *</span>
        <div className="grid gap-2 sm:grid-cols-3">
          {(Object.entries(SIGNATURE_MODE_LABELS) as Array<[SignatureMode, string]>).map(
            ([mode, label]) => {
              const active = signatureMode === mode;
              const desc =
                mode === 'REAL_NAME'
                  ? rewardCollectionEnabled
                    ? '前台公开姓名 · 可核发奖励'
                    : '前台公开姓名'
                  : mode === 'NICKNAME'
                    ? rewardCollectionEnabled
                      ? '前台展示昵称 · 可核发奖励'
                      : '前台展示昵称'
                    : rewardCollectionEnabled
                      ? '隐藏作者身份 · 放弃投稿奖品'
                      : '隐藏作者身份';
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleSignatureModeChange(mode)}
                  className={[
                    'rounded-xl border px-3.5 py-2.5 text-left transition-colors',
                    active
                      ? 'border-[#003F88] bg-[#EEF5FD] ring-1 ring-[#003F88]/20'
                      : 'border-[#E8ECF1] bg-[#F7F9FB]/60 hover:border-[#D5DCE4] hover:bg-white',
                  ].join(' ')}
                >
                  <div
                    className={[
                      'text-[13px] font-semibold',
                      active ? 'text-[#003F88]' : 'text-[#16202C]',
                    ].join(' ')}
                  >
                    {label}
                  </div>
                  <div className="mt-0.5 text-[11.5px] text-[#647080]">{desc}</div>
                </button>
              );
            },
          )}
        </div>
      </div>

      {signatureMode !== 'ANONYMOUS' ? (
        <label className="block space-y-1 text-[13px]">
          <span className="font-medium text-[#16202C]">
            希望公开显示的署名 *
            <span className="ml-1.5 text-[11.5px] font-normal text-[#647080]">
              （{signatureMode === 'REAL_NAME' ? '将公开展示于评价/资料卡片' : '可用昵称或“23级同学”'}）
            </span>
          </span>
          <input
            type="text"
            value={displayAuthor}
            onChange={(e) => setDisplayAuthor(e.target.value)}
            maxLength={60}
            required
            placeholder={signatureMode === 'REAL_NAME' ? '例如：张同学' : '例如：玉泉夜航星'}
            className="h-[38px] w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px] outline-none focus:border-[#0B5CAD]"
          />
        </label>
      ) : (
        <div className="rounded-lg border border-[#F5DFB0] bg-[#FEF6E6]/70 px-3.5 py-2.5 text-[12px] text-[#424D5C]">
          已选匿名：前台只显示「匿名同学」，不参与投稿奖励。
        </div>
      )}

      {/* 内部核对信息（仅后台可见；首发默认关闭个人身份收集） */}
      <div className="rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-4">
        <div className="flex items-start gap-2 text-[12.5px] font-medium text-[#16202C]">
          <IconLock size={15} className="mt-0.5 shrink-0 text-[#003F88]" />
          <span>
            {!rewardCollectionEnabled
              ? '当前暂不收集姓名、学号与联系方式。'
              : signatureMode === 'ANONYMOUS'
                ? '匿名投稿不收集姓名、学号与联系方式。'
                : '内部核对信息（选填，仅后台核奖与沟通修改用，不会公开）'}
          </span>
        </div>

        {rewardCollectionEnabled && signatureMode !== 'ANONYMOUS' && (
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            <label className="block space-y-1 text-[12px]">
              <span className="text-[#424D5C]">姓名（选填）</span>
              <input
                type="text"
                value={internalName}
                onChange={(e) => setInternalName(e.target.value)}
                maxLength={60}
                placeholder="仅供后台核对"
                className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px] outline-none focus:border-[#0B5CAD]"
              />
            </label>
            <label className="block space-y-1 text-[12px]">
              <span className="text-[#424D5C]">学号（选填，领奖建议填）</span>
              <input
                type="text"
                value={internalStudentId}
                onChange={(e) => setInternalStudentId(e.target.value)}
                maxLength={32}
                placeholder="10 位学号"
                className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-3 font-mono text-[13px] outline-none focus:border-[#0B5CAD]"
              />
            </label>
            <label className="block space-y-1 text-[12px]">
              <span className="text-[#424D5C]">联系方式（选填）</span>
              <input
                type="text"
                value={internalContact}
                onChange={(e) => setInternalContact(e.target.value)}
                maxLength={100}
                placeholder="微信 / 手机号 / 邮箱"
                className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px] outline-none focus:border-[#0B5CAD]"
              />
            </label>
          </div>
        )}

        {activeTab === 'review' && (
          <label className="mt-3 block space-y-1 text-[12px]">
            <span className="text-[#424D5C]">
              给编委会的补充说明（选填，不公开，请勿填写学号/手机号等个人敏感信息）
            </span>
            <input
              type="text"
              value={internalNote}
              onChange={(e) => setInternalNote(e.target.value)}
              maxLength={2000}
              placeholder="例如：希望保留哪些细节、课程号备注等"
              className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px] outline-none focus:border-[#0B5CAD]"
            />
          </label>
        )}
      </div>

      {/* 内容授权确认（评价与资料各自独立确认） */}
      <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#E8ECF1] bg-white p-3 text-[12.5px] leading-relaxed text-[#424D5C]">
        <input
          type="checkbox"
          required
          checked={activeTab === 'review' ? reviewRightsConfirmed : filesRightsConfirmed}
          onChange={(e) => {
            if (activeTab === 'review') {
              setReviewRightsConfirmed(e.target.checked);
            } else {
              setFilesRightsConfirmed(e.target.checked);
            }
          }}
          className="mt-1 h-4 w-4 rounded border-[#D5DCE4] text-[#003F88]"
        />
        <span>
          <strong className="text-[#16202C]">内容使用授权确认 *</strong>：我确认本次提交内容与所附外链为本人原创或已获合法授权、同意收录展示于摘星课程导航，且已自查外链文件不含个人学号/姓名水印与隐私信息。
        </span>
      </label>
    </section>
  );

  return (
    <div ref={formTopRef} className="space-y-5">
      {/* 顶部双模式切换 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="投稿模式切换"
          className="inline-flex rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-1 text-[13px]"
        >
          <button
            type="button"
            role="tab"
            disabled={submitting}
            aria-selected={activeTab === 'review'}
            onClick={() => switchTab('review')}
            className={[
              'inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-medium transition-colors disabled:opacity-60',
              activeTab === 'review'
                ? 'bg-white text-[#003F88] shadow-sm'
                : 'text-[#647080] hover:text-[#16202C]',
            ].join(' ')}
          >
            <IconEdit size={15} />
            <span>写课程评价（可附资料外链）</span>
          </button>
          <button
            type="button"
            role="tab"
            disabled={submitting}
            aria-selected={activeTab === 'files'}
            onClick={() => switchTab('files')}
            className={[
              'inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-medium transition-colors disabled:opacity-60',
              activeTab === 'files'
                ? 'bg-white text-[#003F88] shadow-sm'
                : 'text-[#647080] hover:text-[#16202C]',
            ].join(' ')}
          >
            <IconUpload size={15} />
            <span>仅分享资料外链（免写评价）</span>
          </button>
        </div>
      </div>

      {/* 提交成功卡片 */}
      {successInfo && (
        <SubmitSuccessCard
          kind={successInfo.kind}
          courseCode={successInfo.courseCode}
          courseName={successInfo.courseName}
          items={successInfo.items}
          onContinue={() => setSuccessInfo(null)}
          onSwitchToFiles={() => {
            setSuccessInfo(null);
            setActiveTab('files');
          }}
        />
      )}

      {activeTab === 'review' ? (
        <form onSubmit={handleReviewSubmit} noValidate className="space-y-5">
          <fieldset disabled={submitting} className="space-y-5 disabled:opacity-80">
          {/* 蜜罐字段 */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          {/* 一、投稿基本信息 */}
          <section className="space-y-4 rounded-xl border border-[#E8ECF1] bg-white p-5 sm:p-6">
            <div className="border-b border-[#F0F2F5] pb-2.5">
              <h2 className="font-serif text-[16px] font-bold text-[#16202C]">
                一、课程与修读信息
              </h2>
            </div>

            <div className="space-y-1 text-[13px]">
              <span className="block font-medium text-[#16202C]">关联课程 *</span>
              <CourseSearchSelect
                courses={courses}
                value={courseCode}
                onChange={handleCourseChange}
              />
              {!courseCode && invalidDefaultCourseCode && (
                <p
                  role="status"
                  className="mt-1.5 rounded-lg border border-[#F5DFB0] bg-[#FEF6E6]/80 px-3 py-2 text-[12px] text-[#8A5400]"
                >
                  链接中的课程号「{invalidDefaultCourseCode}」未在当前目录中找到，请重新选择关联课程。
                </p>
              )}
              {courseSwitchNotice && (
                <p
                  role="status"
                  className="mt-1.5 rounded-lg border border-[#F5DFB0] bg-[#FEF6E6]/80 px-3 py-2 text-[12px] text-[#8A5400]"
                >
                  {courseSwitchNotice}
                </p>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5 text-[13px]">
                <span className="block font-medium text-[#16202C]">修读学年及学期 *</span>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="修读学年"
                    value={termYear}
                    onChange={(e) => setTermYear(e.target.value)}
                    required
                    className="h-[38px] w-full rounded-lg border border-[#D5DCE4] bg-white px-2.5 text-[13px] text-[#16202C] outline-none focus:border-[#0B5CAD]"
                  >
                    <option value="">请选择学年</option>
                    {academicYears.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="修读学期"
                    value={termSemester}
                    onChange={(e) => setTermSemester(e.target.value)}
                    required
                    className="h-[38px] w-full rounded-lg border border-[#D5DCE4] bg-white px-2.5 text-[13px] text-[#16202C] outline-none focus:border-[#0B5CAD]"
                  >
                    <option value="">请选择学期</option>
                    {SEMESTER_OPTIONS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {quickPresets.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setTermYear(preset.year);
                        setTermSemester(preset.semester);
                      }}
                      className={[
                        'rounded-md border px-2 py-0.5 font-mono text-[11px] transition-colors',
                        term === preset.label
                          ? 'border-[#003F88] bg-[#EEF5FD] font-medium text-[#003F88]'
                          : 'border-[#E8ECF1] bg-[#F7F9FB] text-[#647080] hover:text-[#16202C]',
                      ].join(' ')}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 text-[13px]">
                <span className="block font-medium text-[#16202C]">
                  任课教师 *
                  <span className="ml-1.5 text-[11.5px] font-normal text-[#8C96A4]">
                    仅作修读背景参考
                  </span>
                </span>
                <input
                  type="text"
                  value={teacherNamesText}
                  onChange={(e) => setTeacherNamesText(e.target.value)}
                  required
                  maxLength={120}
                  placeholder="多位请用顿号分隔，未知可点下方“未知”"
                  className="h-[38px] w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px] outline-none focus:border-[#0B5CAD]"
                />
                <div className="flex flex-wrap items-center gap-1.5">
                  {teacherQuickState.items.map((tName) => {
                    const active = selectedTeacherList.includes(tName);
                    return (
                      <button
                        key={tName}
                        type="button"
                        onClick={() => handleToggleTeacher(tName)}
                        className={[
                          'rounded-full border px-2.5 py-0.5 text-[11.5px] transition-colors',
                          active
                            ? 'border-[#003F88] bg-[#EEF5FD] font-medium text-[#003F88]'
                            : 'border-[#E8ECF1] bg-[#F7F9FB] text-[#424D5C] hover:border-[#0B5CAD]',
                        ].join(' ')}
                      >
                        {active ? `✓ ${tName}` : `+ ${tName}`}
                      </button>
                    );
                  })}
                  {teacherQuickState.hiddenCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowAllTeachers(true)}
                      className="rounded-full border border-dashed border-[#D5DCE4] bg-white px-2.5 py-0.5 text-[11.5px] text-[#0B5CAD] transition-colors hover:border-[#0B5CAD] hover:bg-[#EEF5FD]/60"
                    >
                      展开其余 {teacherQuickState.hiddenCount} 位
                    </button>
                  )}
                  {showAllTeachers && (selectedCourse?.teachers?.length ?? 0) > 10 && (
                    <button
                      type="button"
                      onClick={() => setShowAllTeachers(false)}
                      className="rounded-full border border-[#E8ECF1] bg-white px-2.5 py-0.5 text-[11.5px] text-[#647080] hover:text-[#16202C]"
                    >
                      收起
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setTeacherNamesText('未知')}
                    className={[
                      'rounded-full border px-2.5 py-0.5 text-[11.5px] transition-colors',
                      teacherNamesText.trim() === '未知'
                        ? 'border-[#003F88] bg-[#EEF5FD] font-medium text-[#003F88]'
                        : 'border-[#E8ECF1] bg-white text-[#647080] hover:text-[#16202C]',
                    ].join(' ')}
                  >
                    未知
                  </button>
                </div>
              </div>
            </div>

            {/* 稿件来源 */}
            <div className="space-y-2 pt-1">
              <span className="block text-[13px] font-medium text-[#16202C]">稿件来源 *</span>
              <div className="flex flex-wrap gap-2">
                {(Object.entries(SOURCE_TYPE_LABELS) as Array<[SourceType, string]>).map(
                  ([type, label]) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSourceType(type)}
                      className={[
                        'rounded-lg border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors',
                        sourceType === type
                          ? 'border-[#003F88] bg-[#EEF5FD] text-[#003F88]'
                          : 'border-[#E8ECF1] bg-[#F7F9FB] text-[#424D5C] hover:bg-white',
                      ].join(' ')}
                    >
                      {label}
                    </button>
                  ),
                )}
              </div>

              {sourceType !== 'ORIGINAL' && (
                <div className="grid gap-3 rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-3.5 sm:grid-cols-2">
                  <label className="block space-y-1 text-[12.5px]">
                    <span className="font-medium text-[#16202C]">原文链接或可核对的出处 *</span>
                    <input
                      type="text"
                      required
                      maxLength={500}
                      value={sourceUrlOrCitation}
                      onChange={(e) => setSourceUrlOrCitation(e.target.value)}
                      placeholder="https://www.cc98.org/topic/... 或出处说明"
                      className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px] outline-none focus:border-[#0B5CAD]"
                    />
                  </label>
                  <label className="block space-y-1 text-[12.5px]">
                    <span className="font-medium text-[#16202C]">原作者、署名要求及转载说明（选填）</span>
                    <input
                      type="text"
                      maxLength={300}
                      value={sourceAttributionNote}
                      onChange={(e) => setSourceAttributionNote(e.target.value)}
                      placeholder="例如：已获 CC98 原作者授权转载"
                      className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px] outline-none focus:border-[#0B5CAD]"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* 可折叠：补充修读背景 */}
            <div className="border-t border-[#F0F2F5] pt-3">
              <button
                type="button"
                onClick={() => setShowOptionalBg((prev) => !prev)}
                aria-expanded={showOptionalBg}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#0B5CAD] hover:text-[#003F88]"
              >
                {showOptionalBg ? <IconChevronUp size={15} /> : <IconChevronDown size={15} />}
                <span>
                  {showOptionalBg
                    ? '收起选填修读背景'
                    : '展开选填修读背景（教学班、上课校区、修读身份、最终成绩、所在学院）'}
                </span>
              </button>

              {showOptionalBg && (
                <div className="mt-3 space-y-3.5 rounded-xl border border-[#E8ECF1] bg-[#F7F9FB]/80 p-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="block space-y-1 text-[12.5px]">
                      <span className="font-medium text-[#424D5C]">教学班（选填）</span>
                      <input
                        type="text"
                        maxLength={80}
                        value={teachingClass}
                        onChange={(e) => setTeachingClass(e.target.value)}
                        placeholder="如：001 班"
                        className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px]"
                      />
                    </label>

                    <label className="block space-y-1 text-[12.5px]">
                      <span className="font-medium text-[#424D5C]">修读身份（选填）</span>
                      <select
                        value={enrollmentRole}
                        onChange={(e) => setEnrollmentRole(e.target.value as EnrollmentRole | '')}
                        className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-2.5 text-[13px]"
                      >
                        <option value="">不填写</option>
                        {(
                          Object.entries(ENROLLMENT_ROLE_LABELS) as Array<[EnrollmentRole, string]>
                        ).map(([role, label]) => (
                          <option key={role} value={role}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block space-y-1 text-[12.5px]">
                      <span className="font-medium text-[#424D5C]">最终成绩（选填）</span>
                      <input
                        type="text"
                        maxLength={40}
                        value={finalGrade}
                        onChange={(e) => setFinalGrade(e.target.value)}
                        placeholder="如：94/4.8、90-94、不公开"
                        className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px]"
                      />
                    </label>
                  </div>

                  {enrollmentRole === 'OTHER' && (
                    <label className="block space-y-1 text-[12.5px]">
                      <span className="font-medium text-[#424D5C]">其他修读身份说明</span>
                      <input
                        type="text"
                        maxLength={80}
                        value={enrollmentRoleOther}
                        onChange={(e) => setEnrollmentRoleOther(e.target.value)}
                        placeholder="请补充修读身份"
                        className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px]"
                      />
                    </label>
                  )}

                  <div className="space-y-1.5 text-[12.5px]">
                    <span className="block font-medium text-[#424D5C]">上课校区（选填，可多选）</span>
                    <div className="flex flex-wrap gap-1.5">
                      {CAMPUSES.map((c) => {
                        const active = selectedCampuses.includes(c);
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => handleToggleCampus(c)}
                            className={[
                              'rounded-full border px-2.5 py-1 text-[12px] transition-colors',
                              active
                                ? 'border-[#003F88] bg-[#EEF5FD] font-medium text-[#003F88]'
                                : 'border-[#D5DCE4] bg-white text-[#424D5C] hover:border-[#0B5CAD]',
                            ].join(' ')}
                          >
                            {c}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => setOtherCampusEnabled((prev) => !prev)}
                        className={[
                          'rounded-full border px-2.5 py-1 text-[12px] transition-colors',
                          otherCampusEnabled
                            ? 'border-[#003F88] bg-[#EEF5FD] font-medium text-[#003F88]'
                            : 'border-[#D5DCE4] bg-white text-[#424D5C] hover:border-[#0B5CAD]',
                        ].join(' ')}
                      >
                        其他 / 线上
                      </button>
                    </div>
                    {otherCampusEnabled && (
                      <input
                        type="text"
                        maxLength={80}
                        value={campusOther}
                        onChange={(e) => setCampusOther(e.target.value)}
                        placeholder="请填写校区或线上教学形式"
                        className="mt-1.5 h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px]"
                      />
                    )}
                  </div>

                  <label className="block space-y-1 text-[12.5px]">
                    <span className="font-medium text-[#424D5C]">投稿者所在学院（选填）</span>
                    <input
                      type="text"
                      maxLength={80}
                      value={authorCollege}
                      onChange={(e) => setAuthorCollege(e.target.value)}
                      placeholder="选填，填写你所在的学院名称"
                      className="h-9 w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px] sm:max-w-md"
                    />
                  </label>
                </div>
              )}
            </div>
          </section>

          {/* 二、五维量化评价 */}
          <section
            ref={ratingsSectionRef}
            className="space-y-3 rounded-xl border border-[#E8ECF1] bg-white p-5 sm:p-6"
          >
            <div className="border-b border-[#F0F2F5] pb-2.5">
              <h2 className="font-serif text-[16px] font-bold text-[#16202C]">
                二、五维量化评价
              </h2>
            </div>
            <RatingMatrixInput
              values={ratings}
              onChange={handleRatingChange}
              onSkipRemaining={handleSkipRemainingRatings}
              showValidationError={showRatingValidation}
            />

            <div className="border-t border-[#F0F2F5] pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#16202C]">
                  课程特征快捷标签
                  <span className="ml-1.5 text-[11.5px] font-normal text-[#647080]">
                    （选填，最多 6 个）
                  </span>
                </span>
                <span className="font-mono text-[11.5px] text-[#647080]">
                  已选 {selectedTags.length}/{MAX_FEATURE_TAGS}
                </span>
              </div>
              <p className="mt-0.5 text-[12px] leading-relaxed text-[#647080]">
                勾选后会随评价一起提交，并汇总展示在课程详情页与课程池卡片的特征标签中。
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {COURSE_FEATURE_TAGS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  const disabled = !active && selectedTags.length >= MAX_FEATURE_TAGS;
                  return (
                    <button
                      key={tag}
                      type="button"
                      aria-pressed={active}
                      disabled={disabled}
                      onClick={() => handleToggleFeatureTag(tag)}
                      className={[
                        'rounded-full border px-2.5 py-1 text-[12px] transition-colors',
                        active
                          ? 'border-[#003F88] bg-[#EEF5FD] font-medium text-[#003F88]'
                          : 'border-[#D5DCE4] bg-white text-[#424D5C] hover:border-[#0B5CAD]',
                        disabled ? 'cursor-not-allowed opacity-40' : '',
                      ].join(' ')}
                    >
                      {active ? `✓ ${tag}` : tag}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 三、稿件提交形态、正文与推荐资料外链 */}
          <section className="space-y-4 rounded-xl border border-[#E8ECF1] bg-white p-5 sm:p-6">
            <div className="border-b border-[#F0F2F5] pb-2.5">
              <h2 className="font-serif text-[16px] font-bold text-[#16202C]">
                三、评价正文与资料链接
              </h2>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setSubmissionMode('INLINE_TEXT')}
                className={[
                  'rounded-xl border px-4 py-2.5 text-left transition-colors',
                  submissionMode === 'INLINE_TEXT'
                    ? 'border-[#003F88] bg-[#EEF5FD] ring-1 ring-[#003F88]/20'
                    : 'border-[#E8ECF1] bg-[#F7F9FB]/60 hover:bg-white',
                ].join(' ')}
              >
                <div
                  className={[
                    'text-[13px] font-semibold',
                    submissionMode === 'INLINE_TEXT' ? 'text-[#003F88]' : 'text-[#16202C]',
                  ].join(' ')}
                >
                  直接写正文
                </div>
                <div className="mt-0.5 text-[11.5px] text-[#647080]">
                  短评或长文都可以，可一键填入参考模板
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSubmissionMode('EXTERNAL_LINK')}
                className={[
                  'rounded-xl border px-4 py-2.5 text-left transition-colors',
                  submissionMode === 'EXTERNAL_LINK'
                    ? 'border-[#003F88] bg-[#EEF5FD] ring-1 ring-[#003F88]/20'
                    : 'border-[#E8ECF1] bg-[#F7F9FB]/60 hover:bg-white',
                ].join(' ')}
              >
                <div
                  className={[
                    'text-[13px] font-semibold',
                    submissionMode === 'EXTERNAL_LINK' ? 'text-[#003F88]' : 'text-[#16202C]',
                  ].join(' ')}
                >
                  贴外部链接
                </div>
                <div className="mt-0.5 text-[11.5px] text-[#647080]">
                  网盘、飞书文档或 CC98 帖子链接
                </div>
              </button>
            </div>

            {submissionMode === 'INLINE_TEXT' ? (
              <MarkdownEditorWithPreview
                value={contentMarkdown}
                onChange={setContentMarkdown}
              />
            ) : (
              <div className="space-y-3 rounded-xl border border-[#D6E6F8] bg-[#EEF5FD]/40 p-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="block space-y-1 text-[13px] sm:col-span-2">
                    <span className="font-medium text-[#16202C]">稿件外链地址 *</span>
                    <input
                      type="url"
                      required
                      maxLength={500}
                      value={externalContentUrl}
                      onChange={(e) => setExternalContentUrl(e.target.value)}
                      placeholder="https://（飞书文档、CC98 帖子、百度/夸克网盘等）"
                      className="h-[38px] w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px] outline-none focus:border-[#0B5CAD]"
                    />
                  </label>

                  <label className="block space-y-1 text-[13px]">
                    <span className="font-medium text-[#16202C]">提取码 / 密码（选填）</span>
                    <input
                      type="text"
                      maxLength={40}
                      value={externalAccessCode}
                      onChange={(e) => setExternalAccessCode(e.target.value)}
                      placeholder="如：zju6"
                      className="h-[38px] w-full rounded-lg border border-[#D5DCE4] bg-white px-3 font-mono text-[13px] outline-none focus:border-[#0B5CAD]"
                    />
                  </label>
                </div>

                <label className="block space-y-1 text-[13px]">
                  <span className="font-medium text-[#16202C]">访问说明（选填）</span>
                  <input
                    type="text"
                    maxLength={240}
                    value={externalAccessNote}
                    onChange={(e) => setExternalAccessNote(e.target.value)}
                    placeholder="如：公开只读链接 / CC98 校内直连（请勿填写个人账号密码）"
                    className="h-[38px] w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px] outline-none focus:border-[#0B5CAD]"
                  />
                </label>
              </div>
            )}

            {/* 选填附带推荐资料外链 */}
            <div className="space-y-2.5 border-t border-[#F0F2F5] pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[13px] font-medium text-[#16202C]">
                    附带推荐资料外链（选填）
                  </span>
                  <span className="ml-2 text-[11.5px] text-[#647080]">
                    如评价中想顺便推荐笔记/网盘/CC98 帖，可填在这里
                  </span>
                </div>
                {attachedResources.length < 5 && (
                  <button
                    type="button"
                    onClick={() =>
                      setAttachedResources((prev) => [...prev, createEmptyAttachedResource()])
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D5DCE4] bg-[#F7F9FB] px-2.5 py-1 text-[12px] font-medium text-[#16202C] hover:border-[#0B5CAD] hover:text-[#003F88]"
                  >
                    <IconPlus size={13} />
                    <span>添加一条推荐资料外链</span>
                  </button>
                )}
              </div>

              {attachedResources.map((res, idx) => (
                <div
                  key={res.key}
                  className="space-y-2.5 rounded-xl border border-[#E8ECF1] bg-[#F7F9FB]/70 p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#16202C]">
                      <IconLink size={13} className="text-[#0B5CAD]" />
                      <span>附带资料 #{idx + 1}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAttachedResources((prev) => prev.filter((item) => item.key !== res.key))
                      }
                      className="inline-flex items-center gap-1 text-[11.5px] text-[#647080] hover:text-[#D13D38]"
                    >
                      <IconTrash size={13} />
                      <span>移除</span>
                    </button>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-3">
                    <input
                      type="text"
                      value={res.title}
                      onChange={(e) =>
                        setAttachedResources((prev) =>
                          prev.map((item) =>
                            item.key === res.key ? { ...item, title: e.target.value } : item,
                          ),
                        )
                      }
                      placeholder="资料名称（如：期末速查笔记）"
                      className="h-9 rounded-lg border border-[#D5DCE4] bg-white px-3 text-[12.5px]"
                    />
                    <input
                      type="url"
                      value={res.externalUrl}
                      onChange={(e) =>
                        setAttachedResources((prev) =>
                          prev.map((item) =>
                            item.key === res.key ? { ...item, externalUrl: e.target.value } : item,
                          ),
                        )
                      }
                      placeholder="https:// 网盘或文档外链"
                      className="h-9 rounded-lg border border-[#D5DCE4] bg-white px-3 text-[12.5px]"
                    />
                    <input
                      type="text"
                      value={res.accessCode}
                      onChange={(e) =>
                        setAttachedResources((prev) =>
                          prev.map((item) =>
                            item.key === res.key ? { ...item, accessCode: e.target.value } : item,
                          ),
                        )
                      }
                      placeholder="提取码（选填）"
                      className="h-9 rounded-lg border border-[#D5DCE4] bg-white px-3 font-mono text-[12.5px]"
                    />
                  </div>

                  <input
                    type="text"
                    value={res.accessNote}
                    onChange={(e) =>
                      setAttachedResources((prev) =>
                        prev.map((item) =>
                          item.key === res.key ? { ...item, accessNote: e.target.value } : item,
                        ),
                      )
                    }
                    placeholder="访问说明（选填，如：夸克网盘分享，长期有效）"
                    className="h-[34px] w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[12.5px]"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* 四、署名与内部核对 */}
          {renderSignatureAndInternalBlock()}

          </fieldset>

          {error && (
            <div
              ref={errorRef}
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[#F5C2C0] bg-[#FCECEB] px-4 py-3 text-[13px] text-[#D13D38]"
            >
              <IconAlertCircle size={17} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-4">
            <span className="text-[12px] text-[#647080]">
              提交后会生成稿件编号（<span className="font-mono">ZX-2026-XXXX</span>）
              {moderationMode === 'manual' ? '，审核通过后展示。' : '。'}
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#003F88] px-6 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#00326D] disabled:opacity-60"
            >
              <span>{submitting ? '正在提交评价...' : '提交课程评价'}</span>
            </button>
          </div>
        </form>
      ) : (
        /* 模式 2：仅分享学习资料外链 */
        <form onSubmit={handleResourceSubmit} noValidate className="space-y-5">
          <fieldset disabled={submitting} className="space-y-5 disabled:opacity-80">
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          <section className="space-y-4 rounded-xl border border-[#E8ECF1] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0F2F5] pb-2.5">
              <div>
                <h2 className="font-serif text-[16px] font-bold text-[#16202C]">
                  一、课程与资料链接
                </h2>
                <p className="mt-0.5 text-[12px] text-[#647080]">
                  填写网盘、飞书或 CC98 链接和提取码，最多一次添加 5 条。
                </p>
              </div>
              {resourceDrafts.length < 5 && (
                <button
                  type="button"
                  onClick={() =>
                    setResourceDrafts((prev) => [...prev, createEmptyResourceDraft()])
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D6E6F8] bg-[#EEF5FD] px-3 py-1.5 text-[12px] font-medium text-[#003F88] hover:bg-[#D6E6F8]"
                >
                  <IconPlus size={14} />
                  <span>再加一条资料外链</span>
                </button>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1 text-[13px]">
                <span className="block font-medium text-[#16202C]">关联课程 *</span>
                <CourseSearchSelect
                  courses={courses}
                  value={courseCode}
                  onChange={handleCourseChange}
                />
                {!courseCode && invalidDefaultCourseCode && (
                  <p
                    role="status"
                    className="mt-1.5 rounded-lg border border-[#F5DFB0] bg-[#FEF6E6]/80 px-3 py-2 text-[12px] text-[#8A5400]"
                  >
                    链接中的课程号「{invalidDefaultCourseCode}」未在当前目录中找到，请重新选择关联课程。
                  </p>
                )}
                {courseSwitchNotice && (
                  <p
                    role="status"
                    className="mt-1.5 rounded-lg border border-[#F5DFB0] bg-[#FEF6E6]/80 px-3 py-2 text-[12px] text-[#8A5400]"
                  >
                    {courseSwitchNotice}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 text-[13px]">
                <span className="block font-medium text-[#16202C]">适用学年学期（选填）</span>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="适用学年（选填）"
                    value={resourceTermYear}
                    onChange={(e) => {
                      setResourceTermYear(e.target.value);
                      if (!e.target.value) setResourceTermSemester('');
                    }}
                    className="h-10 w-full rounded-lg border border-[#D5DCE4] bg-white px-2.5 text-[13px] text-[#16202C] outline-none focus:border-[#0B5CAD]"
                  >
                    <option value="">不限学年</option>
                    {academicYears.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="适用学期（选填）"
                    value={resourceTermSemester}
                    disabled={!resourceTermYear}
                    onChange={(e) => setResourceTermSemester(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#D5DCE4] bg-white px-2.5 text-[13px] text-[#16202C] outline-none focus:border-[#0B5CAD] disabled:bg-[#F7F9FB] disabled:text-[#8C96A4]"
                  >
                    <option value="">不限学期</option>
                    {SEMESTER_OPTIONS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-3.5 pt-1">
              {resourceDrafts.map((item, idx) => (
                <div
                  key={item.key}
                  className="space-y-3 rounded-xl border border-[#E8ECF1] bg-[#F7F9FB]/70 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[12px] font-semibold text-[#003F88]">
                      资料外链 #{idx + 1}
                    </span>
                    {resourceDrafts.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setResourceDrafts((prev) => prev.filter((r) => r.key !== item.key))
                        }
                        className="inline-flex items-center gap-1 text-[12px] text-[#647080] hover:text-[#D13D38]"
                      >
                        <IconTrash size={13} />
                        <span>删除本条</span>
                      </button>
                    )}
                  </div>

                  <div className="grid gap-3 md:grid-cols-3">
                    <label className="block space-y-1 text-[13px] md:col-span-2">
                      <span className="font-medium text-[#16202C]">资料名称 *</span>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={item.title}
                        onChange={(e) =>
                          setResourceDrafts((prev) =>
                            prev.map((r) =>
                              r.key === item.key ? { ...r, title: e.target.value } : r,
                            ),
                          )
                        }
                        placeholder="如：2025 模电期末复习笔记与思维导图"
                        className="h-[38px] w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px] outline-none focus:border-[#0B5CAD]"
                      />
                    </label>

                    <label className="block space-y-1 text-[13px]">
                      <span className="font-medium text-[#16202C]">资料分类 *</span>
                      <select
                        value={item.category}
                        onChange={(e) =>
                          setResourceDrafts((prev) =>
                            prev.map((r) =>
                              r.key === item.key
                                ? { ...r, category: e.target.value as ResourceCategory }
                                : r,
                            ),
                          )
                        }
                        className="h-[38px] w-full rounded-lg border border-[#D5DCE4] bg-white px-2.5 text-[13px]"
                      >
                        {(
                          Object.entries(RESOURCE_CATEGORY_LABELS) as Array<[ResourceCategory, string]>
                        ).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="grid gap-3 md:grid-cols-3">
                    <label className="block space-y-1 text-[13px] md:col-span-2">
                      <span className="font-medium text-[#16202C]">网盘 / 文档外链地址 *</span>
                      <input
                        type="url"
                        required
                        maxLength={600}
                        value={item.externalUrl}
                        onChange={(e) =>
                          setResourceDrafts((prev) =>
                            prev.map((r) =>
                              r.key === item.key ? { ...r, externalUrl: e.target.value } : r,
                            ),
                          )
                        }
                        placeholder="https://（支持浙大云盘、百度/夸克/123云盘、飞书、CC98 等）"
                        className="h-[38px] w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px] outline-none focus:border-[#0B5CAD]"
                      />
                    </label>

                    <label className="block space-y-1 text-[13px]">
                      <span className="font-medium text-[#16202C]">提取码 / 密码（选填）</span>
                      <input
                        type="text"
                        maxLength={40}
                        value={item.accessCode}
                        onChange={(e) =>
                          setResourceDrafts((prev) =>
                            prev.map((r) =>
                              r.key === item.key ? { ...r, accessCode: e.target.value } : r,
                            ),
                          )
                        }
                        placeholder="如：zju6（留空表示无需提取码）"
                        className="h-[38px] w-full rounded-lg border border-[#D5DCE4] bg-white px-3 font-mono text-[13px] outline-none focus:border-[#0B5CAD]"
                      />
                    </label>
                  </div>

                  <label className="block space-y-1 text-[13px]">
                    <span className="font-medium text-[#16202C]">访问说明（选填）</span>
                    <input
                      type="text"
                      maxLength={300}
                      value={item.accessNote}
                      onChange={(e) =>
                        setResourceDrafts((prev) =>
                          prev.map((r) =>
                            r.key === item.key ? { ...r, accessNote: e.target.value } : r,
                          ),
                        )
                      }
                      placeholder="如：夸克网盘分享，长期有效（请勿填写个人账号密码）"
                      className="h-[38px] w-full rounded-lg border border-[#D5DCE4] bg-white px-3 text-[13px] outline-none focus:border-[#0B5CAD]"
                    />
                  </label>
                </div>
              ))}
            </div>
          </section>

          {/* 二、署名与内部核对 */}
          {renderSignatureAndInternalBlock()}
          </fieldset>

          {error && (
            <div
              ref={errorRef}
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[#F5C2C0] bg-[#FCECEB] px-4 py-3 text-[13px] text-[#D13D38]"
            >
              <IconAlertCircle size={17} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-4">
            <span className="text-[12px] text-[#647080]">
              每条资料会生成独立稿号（<span className="font-mono">ZX-FILE-2026-XXXX</span>）
              {moderationMode === 'manual' ? '，审核通过后展示。' : '。'}
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#003F88] px-6 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#00326D] disabled:opacity-60"
            >
              <span>
                {submitting
                  ? '正在提交资料外链...'
                  : `提交学习资料外链（共 ${resourceDrafts.length} 条）`}
              </span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
