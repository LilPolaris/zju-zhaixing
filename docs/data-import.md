# 数据导入与字段对照参考

本文档说明培养方案数据与批量评价/资料稿件的导入口径、清洗规则和数据库字段映射，配套 Schema 见 [`prisma/schema.prisma`](../prisma/schema.prisma)；统一数据源目录规范与手册双向同步指南见 [`data/SCHEMA.md`](../data/SCHEMA.md) 与 [`handbook/README.md`](../handbook/README.md)。

---

## 一、核心业务与数据口径

1. **三类公开署名与隐私隔离**
   - `REAL_NAME`（实名）与 `NICKNAME`（昵称）：必须提供公开署名 `displayAuthor`，`rewardEligible = true`。
   - `ANONYMOUS`（匿名）：`rewardEligible = false`，入库与公开读接口物理剥离作者标识及所有 `internal*` 字段，前台统一展示为「匿名同学」。
   - `internalName`、`internalStudentId`、`internalContact`、`internalNote` 仅限 `/admin` 后台核对与发奖导出使用，严禁返回给前台公开接口或在导入报告中打印明文。
2. **稿件提交形态**
   - `INLINE_TEXT`：直接填写 Markdown 正文。
   - `EXTERNAL_LINK`：提供外部文档/网盘链接（`externalContentUrl`，校验 `http://` / `https://`）及提取码或访问说明（`externalAccessNote`）。外链型课程评价过审后仍展示在课程详情页的「课程评价」栏并保留作者署名。
   - `DOCUMENT_FILE`：兼容历史问卷上传文件转存为外部网盘链接后的入库映射。
3. **课程号匹配与新旧课号合并**
   - 培养方案导入时，自动按 `(课程名称, 开课院系)` 将**不在同一份培养方案中共存**的新旧教务课号合并为同一条 `Course`（以新代码为主课号），并在 `CourseCode` 表中保留全部历史代码、代码体系与对应学分。
   - 若存在同名不同课需要强制拆分，可将课程号写入 [`src/data/course-code-splits.json`](../src/data/course-code-splits.json) 的 `forceSplitCodes` 数组。
   - 批量导入评价或资料时，支持按任意新/旧课程号（查 `CourseCode` 表）或课程名称自动绑定主课程，同时在 `courseCodeSnapshot` 中保留原提交课号快照。
4. **五维量化评分清洗**
   - 仅当有效分值为 `0.5..5.0`（支持 `0.5` 半星步长）时保留为数值；选择「不评价」或留空存为 `null`；多选冲突标红进入人工复核。
   - 前台展示时逐维度独立统计 `status = PUBLISHED` 且非空样本数，单维度 `< 4` 份时仅隐藏该维度均值与分布。
5. **唯一稿件编号与原号返修**
   - 课程评价：`ZX-YYYY-XXXX`
   - 独立课程资料：`ZX-FILE-YYYY-XXXX`
   - 预留经验专栏：`ZX-ART-YYYY-XXXX`
   - 批量导入默认进入 `status = STAGED`（待发布队列）；若导入行携带已有 `manuscriptCode`，则按原编号原地更新内容并递增 `revisionCount`。

---

## 二、培养方案总览表导入（`import-curriculum`）

支持从包含以下工作表的 `.xlsx` 工作簿一键同步课程目录、新旧课号映射、培养方案模块树及开课教师：

| 工作表名 | 对应表 | 说明 |
| :--- | :--- | :--- |
| `课程信息` | `Course` | 课程名称、开课院系、学分、校区、课程简介与英文名等基础字段 |
| `代码与培养方案` | `CourseCode` | 全部新/旧教务课程号、代码体系（新/旧）、各版本学分及主次关系 |
| `各届修读要求` | `CurriculumPlan` / `CurriculumModule` / `CurriculumCourse` | 学院、年级、班型、动态模块、建议修读学期、方案课号、方案学分及变更标注 |
| `开课记录` | `Teacher` / `CourseTeacher` | 历年开课教师记录（按 `[、,，;；/]+` 拆分，保留英文名中的空格） |

执行命令见 [README 数据导入章节](../README.md#五数据导入与线上自检)。

---

## 三、课程评价批量导入字段对照（`Review` 表）

`scripts/import-submissions.ts --kind review` 支持 `.xlsx`、`.csv`（自动兼容 UTF-8 / GB18030）与 `.json`，同时识别标准英文列名和常见中文问卷列名：

| 逻辑字段 | 必填 | `Review` 表字段 | 清洗与校验规则 | 前台可见 |
| :--- | :--- | :--- | :--- | :--- |
| 关联课程（课号或名称） | 是 | `courseId`、`courseCodeSnapshot` | 去空格并大写课号，优先查 `CourseCode.code`，其次查 `Course.name` | 是 |
| 修读学年及学期 | 是 | `term` | 规范化连字符，格式如 `2025-2026学年秋冬` | 是 |
| 任课教师 | 是 | `teacherNamesText` | 规范分隔文本，支持多位教师或「未知」，仅作修读背景标签 | 是 |
| 教学班 | 否 | `teachingClass` | `trim()`，空值存 `null` | 是 |
| 上课校区 | 否 | `campusesJson`、`campusOther` | 拆分为 JSON 字符串数组；勾选其他/线上时记录说明 | 是 |
| 修读身份 | 否 | `enrollmentRole`、`enrollmentRoleOther` | 映射 `MAJOR_REQUIRED` / `MAJOR_ELECTIVE` / `CROSS_MAJOR_ELECTIVE` / `MINOR` / `GENERAL_ELECTIVE` / `OTHER` | 是 |
| 最终成绩 | 否 | `finalGrade` | 原样留存（公开读接口默认隐藏原始单条成绩） | 否（隐私收口） |
| 公开署名方式 | 是 | `signatureMode`、`rewardEligible` | `REAL_NAME` / `NICKNAME` / `ANONYMOUS`；匿名强制 `rewardEligible = false` | 是 |
| 前台显示署名 | 条件必填 | `displayAuthor` | 仅非匿名时留存；匿名强制 `null` | 是 |
| 内部姓名 / 学号 / 联系方式 | 否 | `internalName` / `internalStudentId` / `internalContact` | 仅后台核奖与返修联络用；报告与日志均不输出明文 | **严禁公开** |
| 所在学院 | 是 | `authorCollege` | 合并「其他学院」填写值 | 背景/后台统计 |
| 稿件来源与转载说明 | 是 | `sourceType`、`sourceUrlOrCitation`、`sourceAttributionNote` | `ORIGINAL` / `CC98_REPOST` / `AUTHORIZED_REPOST`；转载须附出处或链接 | 是 |
| 五维评分（推荐/难度/工作量/考核/收获） | 是（可不评价） | `ratingRecommend` / `ratingDifficulty` / `ratingWorkload` / `ratingExam` / `ratingGain` | `0.5..5.0`（支持 `0.5` 小数）或 `null`；多选冲突标红复核 | 是（单维度 `<4` 隐藏） |
| 课程特征标签 | 否 | `tagsJson` | 按 `COURSE_FEATURE_TAGS` 白名单过滤存 JSON 数组 | 是 |
| 提交方式 | 是 | `submissionMode` | `INLINE_TEXT` / `EXTERNAL_LINK` / `DOCUMENT_FILE` | 是 |
| 评价正文 | 条件必填 | `contentMarkdown` | Markdown 正文，规范换行 | 是 |
| 稿件外链与访问说明 | 条件必填 | `externalContentUrl`、`externalAccessNote` | 校验 `http(s)://`，拆分提取码与访问说明 | 是 |
| 推荐资源补充 | 否 | `recommendedResources` | 原样留存，可同步整理为 `CourseResource` | 是 |
| 内容授权确认 | 是 | `rightsConfirmed` | 布尔值留痕 | 后台留痕 |
| 内部备注 | 否 | `internalNote` | 仅后台审核备注 | **严禁公开** |

---

## 四、独立资料外链与预留经验文章

### 1. 独立课程资料（`CourseResource` 表，`--kind resource`）
- 必填字段：关联课程（课号或名称）、资料标题（`title`）、资料分类（`category`：`SLIDES_SYLLABUS` / `STUDY_NOTES` / `PAST_EXAMS` / `LAB_GUIDE` / `CC98_LINK` / `OTHER`）、外链地址（`externalUrl`，仅允许 `http://` / `https://`）、授权确认。
- 选填字段：提取码（`accessCode`）、访问说明（`accessNote`）、来源与署名信息、内部核对字段（严禁公开）。

### 2. 预留经验专栏（`Article` 表）
- 通过 `category` 区分 `MAJOR_EXPERIENCE`（专业学习经验）与 `EXCHANGE_EXPERIENCE`（对外交流经验），共用署名、来源、正文/外链及隐私隔离字段，另按类别预留 `applicableScope`、`targetGradesJson`、`topicTagsJson`、`programName`、`destinationInstitution`、`programType`、`programPeriod` 等结构化字段。
