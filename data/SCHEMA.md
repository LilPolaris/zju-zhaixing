# 摘星统一数据中心 · 标准字段与格式规范（v1.0）

本目录（`data/`）是 **「摘星网站（zju-zhaixing）」** 与 **「《摘星手册》PDF 工程（`handbook/`）」** 共同的唯一上游数据源（Single Source of Truth）。所有内容在此统一校验后，分别一键导出网站导入包和 Typst 排版工程；协作编辑与发版指南见 [`../handbook/README.md`](../handbook/README.md)。

---

## 一、四条不可违背的铁律

1. **绝不擅自改写作者正文**：不润色、不扩写、不替作者重写句子；仅做结构化头部字段归一化、纯技术性格式转义（如剥离 CC98 小程序分享文案壳）和版式容器统一。
2. **正文不强拆固定 8 小节**：采用 **「强归一化 YAML 头部 + 自由干净的 Markdown 正文」**。原稿若有自然小标题（或存量 `.typ` 已有分节）按 `##` 保留，没有则保持原段落流。
3. **只留公开外链，不收录本地纯资料附件**：回忆卷、真题、答案、PPT、讲义、多章笔记等本地文件（`.pdf`/`.docx`/`.zip`）一律不收录；作者主动分享的公开外链（个人笔记网站、CC98 帖、公开网盘链接 + 提取码）统一收进 `resources.json`。
4. **准入与隐私红线**：
   - 排除 `不录用`、`待返修`、`待大改` 及测试稿；
   - 公开文件严禁出现实名核对信息、学号、手机号、微信号等个人隐私；内部发奖与溯源信息物理隔离在 `internal/`（不入库、不进 Git）。

---

## 二、目录结构

```text
data/
├─ SCHEMA.md                 # 本规范
├─ requirements.txt          # Python 依赖（pyyaml / pillow / typst）
├─ courses.json              # 全量课程主字典（含新旧课号、学分、建议学期与手册考核形式）
├─ reviews/                  # 课程评价（1 文件 = 1 门标准课 × 1 篇评价，综合长帖拆课后分存）
│   └─ <courseCode>/
│       └─ ZX-2026-XXXX.md
├─ resources.json            # 课程公开外链清单（仅存公开链接，对应网站 CourseResource 与手册资料索引）
├─ articles/                 # 经验专栏（对齐网站 Article 表）
│   ├─ study/                # 专业学习方法、备考与自学（雅思/托福/GRE/JLPT/水测/体测等）
│   └─ exchange/             # 对外交流经验（暑研、交换、访学、国际竞赛）
├─ assets/images/            # 手册与经验文章配图
├─ lint.py                   # 统一数据规范体检脚本
├─ export_typst.py           # 生成 Typst 工程并离线编译 PDF（输出至 handbook/dist/）
├─ export_site.py            # 导出网站 JSON 导入包（输出至 data/exports/site/，已 gitignore）
└─ internal/                 # （本地专用，已 gitignore，严禁提交 Git）保密核对台账
```

---

## 三、课程评价（`reviews/<courseCode>/ZX-2026-XXXX.md`）字段规范

> **选填字段原则**：可不填（留 `null` 或省略），**但凡填写，必须严格遵循以下归一化格式**；模糊/无法换算的表述直接留空，不硬填。

| 字段 | 必填 | 网站对应字段 | 强归一化规则 |
| :--- | :---: | :--- | :--- |
| `manuscriptCode` | 是 | `manuscriptCode` | 唯一稿号：`ZX-2026-XXXX`（用于网站幂等更新与原号返修） |
| `feishuId` | 否 | *(溯源用)* | 原飞书台账编号（如 `2026-ZYBX-047`），无则 `null` |
| `courseCode` | 是 | `courseId` / `courseCodeSnapshot` | 必须命中 `courses.json` 中的**现行主课程代码**（如 `EE2004F`、`PPAE0065G`） |
| `courseName` | 是 | *(展示校验)* | 与 `courses.json` 标准课名一致 |
| `term` | 否 | `term`（网站缺省填 `未知`） | 统一 `YYYY-YYYY学年{秋\|冬\|秋冬\|春\|夏\|春夏\|短学期}`，如 `2025-2026学年秋冬`；无法确定具体学年时留 `null` |
| `teacherNamesText` | 否 | `teacherNamesText`（网站缺省填 `未知`） | 仅留真实姓名，去“老师/教授”后缀；多位用顿号 `、` 分隔（如 `孙盾`） |
| `teachingClass` | 否 | `teachingClass` | 教学班或班型备注（如 `H班`、`全英班`），无则 `null` |
| `campuses` | 否 | `campusesJson` | 字符串数组，严格枚举：`紫金港`/`玉泉`/`西溪`/`华家池`/`之江`/`舟山`/`海宁`/`其他·线上` |
| `enrollmentRole` | 否 | `enrollmentRole` | 严格枚举：`MAJOR_REQUIRED`/`MAJOR_ELECTIVE`/`CROSS_MAJOR_ELECTIVE`/`MINOR`/`GENERAL_ELECTIVE`/`OTHER` |
| `finalGrade` | 否 | `finalGrade`（**手册统一印 `4.5/5.0`**） | **统一换算为浙大官方五分制绩点（见第四节）**，存储纯净值 `"4.8"`/`"5.0"`/`"通过"`，手册统一渲染为 `4.8/5.0`；模糊表述留 `null` |
| `signatureMode` | 是 | `signatureMode` | 三选一：`REAL_NAME` / `NICKNAME` / `ANONYMOUS` |
| `displayAuthor` | 条件必填 | `displayAuthor` | 非匿名必填且剥离手机号/`（cc98账号）`等后缀；匿名时强制 `null` |
| `authorCollege` | 否 | `authorCollege` | 作者所在学院，无则 `""` |
| `sourceType` | 是 | `sourceType` | 三选一：`ORIGINAL` / `CC98_REPOST` / `AUTHORIZED_REPOST` |
| `sourceUrlOrCitation` | 否 | `sourceUrlOrCitation` | 纯净 `https://...` URL（已剥离小程序分享文案）或文字出处 |
| `sourceAttributionNote` | 否 | `sourceAttributionNote` | 转载/节选说明（如 `CC98 原帖 · 课程节选`） |
| `ratings` | 否 | `ratingRecommend` 等 5 项 | `{recommend, difficulty, workload, exam, gain}`，每项为 `0.5..5.0` 数值（支持 `0.5` 小数）或 `null` |
| `tags` | 否 | `tagsJson` | 仅允许网站白名单：`闭卷`/`开卷`/`半开卷`/`大作业`/`实验重`/`小组汇报`/`考勤点名`/`不点名`/`给分好`/`论文考核` |
| `recommendedResources` | 否 | `recommendedResources` | 评价附带的公开外链说明（无则 `null`） |
| `rightsConfirmed` | 是 | `rightsConfirmed` | 布尔值（`true`/`false`） |

---

## 四、浙大官方五分制绩点换算表（`finalGrade` 唯一标准）

严格按照浙江大学现行本科课程成绩评定标准（3 分阶梯制）统一换算，保留 1 位小数：

| 百分制成绩 | 统一绩点 | 百分制成绩 | 统一绩点 |
| :---: | :---: | :---: | :---: |
| **95 – 100**（含“满绩”） | `5.0` | **74 – 76** | `3.0` |
| **92 – 94** | `4.8` | **71 – 73** | `2.7` |
| **89 – 91** | `4.5` | **68 – 70** | `2.4` |
| **86 – 88** | `4.2` | **65 – 67** | `2.1` |
| **83 – 85** | `3.9` | **62 – 64** | `1.8` |
| **80 – 82** | `3.6` | **60 – 61** | `1.5` |
| **77 – 79** | `3.3` | **< 60** | `0.0` |

- **已有五分制小数**（如 `4.8`、`4.5`、`3.5`）：直接保留 1 位小数字符串；
- **五级制**：优 → `4.5`、良 → `3.5`、中 → `2.5`、及格 → `1.5`、不及格 → `0.0`（A+→`5.0`、A→`4.5`、A-→`4.2`）；
- **二级制**：统一记 `通过` / `不通过`；
- **分数区间**（如 `90–94`）：按两端换算为区间 `4.5–4.8`；
- **模糊或无法换算表述**（如“还行”“旧四分制”“不错”）：**直接留 `null`，不填**。

---

## 五、经验专栏（`articles/`）与公开外链（`resources.json`）

- **`articles/study/*.md`**（`category: MAJOR_EXPERIENCE`）：含 `applicableScope`、`targetGrades`、`topicTags`、`handbookSection`（区分「专业学习」或「备考与自学」）、署名、来源 + 自由 Markdown 正文（支持 `![图注](images/...)`）。
- **`articles/exchange/*.md`**（`category: EXCHANGE_EXPERIENCE`）：含 `programName`、`destinationInstitution`、`programType`、`programPeriod`、`programChannel`、`officialProgramUrl`、署名、来源 + 自由 Markdown 正文。
- **`resources.json`**（仅收公开外链）：每条含 `manuscriptCode`（`ZX-FILE-2026-XXXX`）、`courseCode`（可为空表示通用自学外链）、`title`、`category`（`SLIDES_SYLLABUS`/`STUDY_NOTES`/`PAST_EXAMS`/`LAB_GUIDE`/`CC98_LINK`/`OTHER`）、`externalUrl`（纯 `https://...`）、`accessCode`、`accessNote`、`term`、`displayAuthor`、`sourceType`。
