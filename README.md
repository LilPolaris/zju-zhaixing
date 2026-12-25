# ZJU 摘星课程导航 | zju-zhaixing

> 轻量化、免登录的高校课程评价与学习资料导航平台

[![Live Site](https://img.shields.io/badge/Live-zjuzhaixing.com-003F88?style=flat-square)](https://zjuzhaixing.com)
[![Next.js](https://img.shields.io/badge/Next.js-15-111827?style=flat-square)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-16A34A?style=flat-square)](./LICENSE)

**ZJU 摘星课程导航** 面向同学提供查课、按培养方案浏览修读路线、查看多维课程评价与检索学习资料外链的一站式入口，并**同仓托管《摘星手册》统一数据源（`data/`）与 Typst 排版工程（`handbook/`）**，实现网站端与手册 PDF 单源维护与双向同步。当前线上站点已部署于 **[zjuzhaixing.com](https://zjuzhaixing.com)**，首发收录浙江大学生物医学工程 `2021–2026 级`（含 `2026 级普通班` 与 `2026 级脑机智能创新班`）培养方案课程、历史新旧课号映射及任课教师开课记录，底层数据模型支持无改造扩展至任意院系或高校。

![首页总览](./docs/assets/home.png)

| 培养方案导航 | 课程详情与档案 |
| :---: | :---: |
| ![培养方案页](./docs/assets/curriculum.png) | ![课程详情页](./docs/assets/course-detail.png) |

---

## 一、核心特性

- **免登录浏览与投稿**：前台浏览课程、培养方案、评价与资料链接无需注册登录；网页投稿支持匿名 / 昵称 / 实名展示，仅 `/admin` 审核后台需要管理员口令。
- **以课为本，不评教师**：评价、五维打分与学习资料严格归属于课程本身，不设教师个人评分或评论区；任课教师仅作修读背景标签展示，点击可查看该教师开设的所有课程。
- **公共课程池 + 动态培养方案树**：同一门课全站共享唯一档案；所属模块、建议修读学期、方案课号与学分差异沉淀在「学院 → 年级/班型 → 模块」映射上。
- **新旧课程号自动合并与历史跳转**：通过 `CourseCode` 表关联同一课程的新旧教务课号及学分变更，同时保留同名不同课的拆分能力；访问历史旧课号链接会自动 `307` 跳转至主课号页面。
- **多维模糊搜课**：支持主课号、历史曾用课号、课程名称、俗称别名（如 `高数`、`模电`）、拼音全拼/首字母、高频特征标签与错别字容错检索。
- **单维度 `<4` 保护与高频教师快捷选择**：五维评分按维度独立统计有效打分，不足 4 份时仅隐藏该维度均值与分布；投稿页自动合并官方开课教师与评价高频教师（≥ 3 次），提供实时过滤胶囊一键点选。
- **纯外链资料分发与分层审核**：学习资料统一以「外部网盘/文档链接 + 提取码 + 访问说明」形式索引，零站内大文件存储成本；支持默认分层自动审核与一键切回全量人工审核，内部核对字段与前台接口物理隔离。

---

## 二、技术栈与目录结构

- **全栈框架**：Next.js 15 (App Router) + React 19 + TypeScript 5
- **界面与样式**：Mantine UI 8 + Tailwind CSS + Tabler Icons
- **数据层**：Prisma ORM 6（本地默认零配置 SQLite；生产环境按 `DATABASE_URL` 自动切换 PostgreSQL 16）
- **检索与内容**：`fuse.js`、`pinyin-pro`、`zod`、`react-markdown`、`remark-gfm`

```text
.
├── data/               # 统一数据源（课程字典、评价 Markdown、经验专栏、公开外链与导出/校验脚本）
├── handbook/           # 《摘星手册》Typst 独立模板与协作发版说明（详见 handbook/README.md）
├── .github/workflows/  # PR 手册体检试编译、手动发版 Release、网站 ↔ GitHub 双向同步工作流
├── prisma/             # Prisma Schema、SQLite 初始化脚本与演示 Seed
├── scripts/            # 培养方案导入、评价/资料批量导入、Neon 双向同步与线上健康自检脚本
├── docs/               # 架构说明 (architecture.md) 与数据导入口径 (data-import.md)
└── src/
    ├── app/            # App Router 页面与 API Route Handlers
    ├── components/     # 首页、课程池、培养方案、课程详情、投稿与布局组件
    ├── data/           # 课程俗称别名词典 (course-aliases.json) 与强制拆分表 (course-code-splits.json)
    ├── lib/            # Prisma 实例、查询封装、搜课引擎、审核与教师工具函数
    └── types/          # 领域模型与接口类型定义
```

更完整的架构说明、数据字段映射与手册协作发版流程可查阅：
- [架构与产品设计说明](./docs/architecture.md)
- [数据导入与字段对照参考](./docs/data-import.md)
- [统一数据规范（`data/SCHEMA.md`）](./data/SCHEMA.md)
- [《摘星手册》协作编辑、编译与发版指南（`handbook/README.md`）](./handbook/README.md)

---

## 三、本地快速启动

### 方式 A：零配置 SQLite（推荐本地体验与开发）

```bash
git clone https://github.com/LilPolaris/zju-zhaixing.git
cd zju-zhaixing

# 1. 安装依赖
npm ci

# 2. 复制本地环境变量（默认使用本地 SQLite 并开启本地后台免密调试开关）
cp .env.example .env

# 3. 生成 Prisma Client、建表并写入演示数据
npm run setup

# 4. 启动开发服务器（http://localhost:3000）
npm run dev
```

首次运行 `npm run setup` 会自动初始化本地 SQLite 文件；重复运行会保留已有数据并按唯一键更新演示数据。如需单独重灌演示数据，可运行 `npm run db:seed`。

### 方式 B：Docker PostgreSQL 16 本地联调

在 `.env` 中设置 `POSTGRES_PASSWORD` 并将 `DATABASE_URL` 指向本地 PostgreSQL（例如 `postgresql://zhaixing:<密码>@127.0.0.1:5432/zhaixing?schema=public`），然后执行：

```bash
docker compose up -d --wait db
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

### 常用命令

| 命令 | 说明 |
| :--- | :--- |
| `npm run dev` | 启动本地开发服务器 |
| `npm run build` | 生成 Prisma Client 并执行生产构建 |
| `npm run typecheck` | TypeScript 类型检查 |
| `npm run lint` | ESLint 代码检查 |
| `npm run db:studio` | 打开 Prisma Studio 可视化查看本地库 |
| `npm run sync:from-neon` | 从线上库零 PII 拉取新发布投稿写入 `data/`（支持 `--dry-run`） |
| `npm run sync:to-neon` | 将 `data/exports/site/` 分块幂等回推线上 PostgreSQL（支持 `--dry-run` / `--allow-overwrite`） |
| `npm run verify:prod` | 校验生产环境变量或线上站点健康与隐私边界 |

---

## 四、部署与自定义扩展

### 生产部署（Vercel + Neon / 自托管）

项目与标准 PostgreSQL 16 之间无平台锁定，既可直接托管到 **Vercel + Neon PostgreSQL 16**，也可通过 `docker-compose.yml` 或 Node 服务自托管部署。上线前请对照 [`.env.example`](./.env.example) 配置关键环境变量：

- `DATABASE_URL`：生产 PostgreSQL 连接串（Neon 建议使用 `-pooler` 连接池地址）
- `DEV_AUTH_MOCK="false"`：线上务必关闭本地直通开关
- `ADMIN_PASSWORD`、`ADMIN_SESSION_SECRET`（≥ 32 位随机密钥）：后台 `/admin` 登录口令与会话签名密钥
- `MODERATION_MODE`：`auto`（分层自动发布，命中风控词或高频提交转人工）或 `manual`（全量先审后发）

### 扩展到其他院系或高校

1. **导入培养方案总览表**：按 [`docs/data-import.md`](./docs/data-import.md) 的工作表约定准备 `.xlsx`，使用内置脚本一键建档并自动合并新旧课号。
2. **自定义课程俗称**：编辑 [`src/data/course-aliases.json`](./src/data/course-aliases.json) 补充本院系常用简称或俗称。
3. **处理同名不同课**：默认同方案共存的同名课会自动保持独立；若跨方案仍有同名不同课需强制拆分，将课程号加入 [`src/data/course-code-splits.json`](./src/data/course-code-splits.json) 的 `forceSplitCodes` 即可。

---

## 五、数据导入与线上自检

### 1. 培养方案与开课教师导入

```bash
# 试跑解析统计（不写库）
npm run import:curriculum -- "课程总览.xlsx" --dry-run

# 写入 DATABASE_URL 指向的数据库（可幂等重复执行）
npm run import:curriculum -- "课程总览.xlsx"

# 正式上线前清空演示 seed 再导入
npm run import:curriculum -- "课程总览.xlsx" --clean-demo --yes

# 如需导出纯 SQL 在 Neon SQL Editor / psql 中执行（需 Python 3 + openpyxl）
python scripts/import-curriculum.py "课程总览.xlsx" --emit-sql curriculum-import.sql
```

### 2. 课程评价与资料外链批量导入

支持 `.xlsx`、`.csv`（自动兼容 UTF-8 / GB18030）与 `.json`，兼容标准英文列名与常见中文问卷列名：

```bash
# 预演检查（不写库）
npm run import:submissions -- "稿件汇总.xlsx" --kind review --dry-run --report import-preview.json

# 正式导入课程评价至待发布队列（支持按已有 manuscriptCode 原号返修）
npm run import:submissions -- "稿件汇总.xlsx" --kind review --report import-review-report.json

# 批量导入独立学习资料外链
npm run import:submissions -- "资料外链清单.csv" --kind resource --report import-resource-report.json
```

### 3. 线上环境与接口自检

```bash
# 校验生产环境变量文件
npm run verify:prod -- --env-file .env.production

# 校验线上站点健康、数据库连通性及未登录隐私边界
npm run verify:prod -- --url https://zjuzhaixing.com --expect-real-data
```

---

## 六、《摘星手册》PDF 协作、编译与双向同步

本仓库通过 `data/`（统一数据源）与 `handbook/template/`（独立 Typst 模板）同源生成《摘星手册》PDF，详细操作见 [`handbook/README.md`](./handbook/README.md) 与 [`data/SCHEMA.md`](./data/SCHEMA.md)。

### 本地一键体检与编译 PDF

```bash
# 安装 Python 依赖（内含 Typst 编译器，无需另装 CLI）
pip install -r data/requirements.txt

# 统一数据规范体检（YAML 字段、五分制绩点、外链、图片与隐私提醒）
python data/lint.py

# 生成 Typst 工程并严格零告警编译 PDF（输出至 handbook/dist/main.pdf）
python data/export_typst.py --compile --strict-warnings
```

> 仓库不提交 28 MB 字体文件与编译产物 PDF：本地可将 `NotoSerifSC-Regular.ttf` / `NotoSerifSC-Bold.ttf` 放入 gitignore 的 `handbook/fonts/`，或使用系统已安装的 `Noto Serif SC` / `Noto Serif CJK SC` 字体（GitHub Actions 会自动安装 `fonts-noto-cjk`）。

### GitHub Actions 自动化工作流

| 工作流 | 触发方式 | 作用 |
| :--- | :--- | :--- |
| `Handbook Lint & Preview` | 修改 `data/` 或 `handbook/` 的 PR / `main` push 自动触发 | 运行 `lint.py` + 严格零告警试编译，生成保留 7 天的预览版 PDF Artifact |
| `Handbook Release (Manual)` | 仅手动触发（按学期 / 学年定稿发版） | 编译正式版 `zhaixing-handbook.pdf` 并发布至 GitHub Releases |
| `Sync Website Submissions to PR (Zero-PII)` | 手动触发（需配置 Secret `DATABASE_URL`） | 仅拉取线上 `PUBLISHED` 新投稿（物理隔离所有 `internal*` 隐私字段），自动提 PR 交编委会人工审核 |
| `Push GitHub Data to Website DB (Manual)` | 手动触发（默认 `dry_run: true`） | 将 GitHub 侧的 `data/` 勘误导出并分批写回线上 PostgreSQL |

---

## 七、开源协议（License）

本项目基于 **[MIT License](./LICENSE)** 开源，版权归属 **浙江大学生物医学工程与仪器科学学院学生会（Zhejiang University CBEIS Student Union）**。
