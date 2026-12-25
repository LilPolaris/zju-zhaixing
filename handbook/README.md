# 《摘星手册》协作编辑、编译与发布指南

本目录（`handbook/`）与上游统一数据源（[`../data/`](../data/SCHEMA.md)）共同构成 **《摘星手册》PDF 排版工程**，与摘星网站共享同一份单源数据（Single Source of Truth）。

---

## 一、目录结构

```text
data/                          # 唯一数据源（网站 & 手册共用）
├── SCHEMA.md                  # 字段与五分制绩点归一化规范
├── courses.json               # 标准课程主字典（含新旧课号、学分、建议学期）
├── reviews/<courseCode>/      # 课程评价 Markdown（1 篇 = 1 个 .md 文件）
├── articles/study|exchange/   # 学习备考 & 对外交流经验分享
├── resources.json             # 公开学习资料外链清单（不含本地附件）
├── assets/images/             # 手册与文章配图
├── lint.py                    # 数据规范体检脚本
├── export_typst.py            # 生成 Typst 工程并离线编译 PDF
└── export_site.py             # 导出网站 JSON 导入包（生成至 data/exports/，不进 Git）

handbook/                      # 手册独立 Typst 模板与本地构建目录
├── template/                  # 干净自包含的 Typst 样式、封面、卷首与工具库
├── fonts/                     # 本地可选字体目录（.ttf/.otf 已 gitignore，不进仓库）
└── dist/                      # 编译输出目录（已 gitignore，含生成后的 .typ 与 PDF）
```

---

## 二、协作修改流程（网页即可完成，无需装环境）

### 1. 修改已有课程评价、经验文章或课程信息

1. 在 GitHub 网页端进入 `data/reviews/<课程号>/ZX-2026-XXXX.md`（或 `data/courses.json`、`data/resources.json`）。
2. 点击右上角铅笔图标编辑内容，提交到新分支并创建 **Pull Request（PR）**。
3. PR 创建后，GitHub Actions 会自动触发 **`Handbook Lint & Preview`**：
   - 运行 `python data/lint.py` 检查字段格式、五分制成绩、外链、图片引用和敏感手机号提醒；
   - 运行 `python data/export_typst.py --compile --strict-warnings` 试编译全书 PDF；
   - 在该 PR 的 Actions 页面生成保留 7 天的预览版 PDF（`zhaixing-handbook-preview`），审校人员可直接下载抽查版面，确认无误后再 Merge。

### 2. 本地离线编译手册（Windows / macOS / Linux）

前置依赖：Python 3.10+。

```bash
# 1. 安装 Python 依赖（内含 Typst 编译器，无需额外安装 typst CLI）
pip install -r data/requirements.txt

# 2. 数据规范体检
python data/lint.py

# 3. 生成 Typst 工程并编译 PDF（输出至 handbook/dist/main.pdf）
python data/export_typst.py --compile --strict-warnings
```

> **关于中文字体**：仓库不提交 28 MB 的字体文件。
> - 本地可将 `NotoSerifSC-Regular.ttf` 与 `NotoSerifSC-Bold.ttf` 放到 `handbook/fonts/` 目录，脚本会自动识别并优先使用；
> - 若未放置本地字体，系统已安装 `Noto Serif SC` / `Noto Serif CJK SC` 时同样可直接编译（GitHub Actions 环境自动安装 `fonts-noto-cjk`）。

---

## 三、与网站端联动（Neon PostgreSQL ↔ GitHub）

> **重要前提**：网站默认采用「先发后审」（`MODERATION_MODE=auto`），而本仓库为**公开仓库**且承载年度/学期正式版手册。因此网站新增投稿**不会自动直推 `main`**，而是统一通过 PR 进入编委会人工核查。

### 首次配置仓库 Secret 与权限

1. 在 GitHub 仓库 `Settings → Secrets and variables → Actions` 中添加：
   - `DATABASE_URL`：生产环境 Neon PostgreSQL 连接串（建议直接复用 Vercel 上的 `-pooler` 连接串）。
2. 在 `Settings → Actions → General → Workflow permissions` 中勾选 **Allow GitHub Actions to create and approve pull requests**（供同步工作流自动创建审校 PR）。

### 1. 拉取网站新发布投稿 → 自动提 PR 审核

每学期/阶段性收稿整理前，在 GitHub `Actions` 页手动运行 **`Sync Website Submissions to PR (Zero-PII)`**：

- 仅查询 `status = 'PUBLISHED'` 的课程评价与学习资料外链；
- 代码层使用严格字段白名单，**绝对不读取** `internalName`、`internalStudentId`、`internalContact`、`internalNote` 等后台隐私字段；
- 自动归一化修读学期、五分制绩点、署名与外链，并生成带人工核查清单的 PR；
- 编委在 PR 中剔除水贴/敏感表述/隐私信息并确认 `Handbook Lint & Preview` 通过后，点击合并即可入册。

### 2. 将 GitHub 侧的勘误回推到线上网站

当编委在 GitHub 上修正了课程信息或存量评价错别字，可在 `Actions` 页手动运行 **`Push GitHub Data to Website DB (Manual)`**：

- 默认开启 `dry_run = true`（仅预演不写库），确认日志汇总无误后再取消勾选 `dry_run` 正式执行；
- 若需覆盖更新线上已有同 `manuscriptCode` 的评价/资料，勾选 `allow_overwrite = true`。

### 3. 年度 / 学期正式版手册发版（GitHub Release）

手册 PDF 按学期或学年集中发版，平时提交 PR 不产生正式版 Release。当编委会定稿准备发版时：

1. 在 GitHub `Actions` 页选择 **`Handbook Release (Manual)`**，点击 `Run workflow`；
2. 填写标签（如 `handbook-2026`）、标题（如 `《摘星手册》（2026版）`）及更新说明；
3. 工作流自动完成全量体检、零告警严格编译，并将 `zhaixing-handbook.pdf` 挂载至对应 GitHub Release，供全院同学永久下载。

---

## 四、Vercel 部署省流提示（可选）

为避免仅修改 `data/` 或 `handbook/` 文档时触发不必要的 Vercel 网站重新构建，可在 Vercel 项目设置 `Settings → Git → Ignored Build Step` 中填入：

```bash
git diff --quiet HEAD^ HEAD -- src prisma public package.json package-lock.json next.config.ts prisma.config.ts
```

当一次提交仅改动 `data/`、`handbook/` 或 `.github/` 时，Vercel 会自动跳过构建；改动网站代码时照常触发部署。

---

## 五、隐私与公开仓库红线

1. **严禁提交** `.env`、`.env.production`、`data/internal/`（含实名/学号/联系方式发奖台账）及任何本地分工表 `.xlsx`；
2. **严禁提交** 原始回忆卷、真题 PDF/Word 附件或未授权网盘私密文件，资料库仅保留公开可访问的外部链接；
3. 合并网站同步 PR 或外部 PR 前，务必关注 `lint.py` 的手机号告警与编委人工核查项。
