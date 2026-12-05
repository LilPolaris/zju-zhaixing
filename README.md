# ZJU 摘星课程导航 | zju-zhaixing

> 低门槛、实用化的课程评价与学习资料导航平台

![首页总览 v2](./docs/assets/02-home.png)

---

## 一、核心设计文档与原型入口

1. **[01-网站总体设计方案](./docs/01-网站总体设计方案.md)**
   - 轻量化产品定位与 4 条核心准则（点开免登录浏览、免登录手填联系信息投稿、纯外链+提取码资料分发、课程主体不评教师）、公共课程池与学院-年份培养方案树架构、后台审核台及 Vercel + Neon 轻量部署方案。
2. **[02-网站组开发分工方案](./docs/02-网站组开发分工方案.md)**
   - 「组长兜底底座与后台 + 核心开发 / 前端包 A / 前端包 B」四人梯度分工表、目录物理隔离与防冲突铁律、`12.12` 前初步本地版和 `12.20` 正式上线目标及 4 步极简 Git 协作指南。
3. **[03-问卷—投稿页—导入工具字段对照表](./docs/03-问卷-投稿页-导入工具字段对照表.md)**
   - 基于 3 份正式问卷 PDF 冻结的字段映射、免登录手填内部核对字段与纯外链转化口径、矩阵多选清洗规则、单维度 `<4` 样本隐藏口径及二期 `/articles` 字段预留。
4. **[交互式网页原型 v2 (`prototype/index.html`)](./prototype/index.html)**
   - 本地双击打开 `prototype/index.html` 可预览当前 v2 极简纯白学院风视觉样板（已移除单一院系专属品牌抬头并刷新全套配图，保留示例院系与培养方案数据；前台登录栏与外链+提取码输入格微调由正式站优先落地）。

---

## 二、核心设计准则

- **点开即用、免登录浏览与投稿（仅后台鉴权）**：前台浏览课程、培养方案、评价与资料外链无需注册登录；网页投稿无需账号，手填可选姓名/学号/联系方式供后台核奖与联络；仅 `/admin` 后台需管理员登录，保持轻量先审后发把关。
- **以课程为唯一主体，不评教师个人**：按标准课程号唯一建档；任课教师仅作修读背景标签，点击跳转开设课程汇总页，严禁设置教师个人评分或评论区。
- **前台署名可控 + 纯外链轻量化资料分发**：支持 `实名 / 昵称 / 匿名` 三种前台署名，内部联系信息严禁在公开接口返回；站内不托管大文件，所有资料统一以「网盘/文档链接 + 提取码 + 访问说明」形式提交与展示。
- **公共课程池 + 动态培养方案树解耦**：同一课程号全站共享唯一档案；所属模块（含微辅修）、建议修读学期与变更角标归属于具体「学院-年级-班型」映射记录，跨年级差异在详情页清晰呈现；五维评分逐维度独立统计有效打分（排除「不评价」，`<4` 份仅隐藏该项均值与分布）。

---

## 三、技术栈与四人并行目录边界

正式站采用单一全栈仓库：**Next.js 15 (App Router + TypeScript) + Mantine UI 8 + Tailwind CSS + PostgreSQL 16 + Prisma ORM 6**，线上采用 **Vercel + Neon PostgreSQL 16（新加坡区）+ 自购独立域名** 的轻量免备案方案，学习资料纯走外链+提取码。

| 角色代称 | 负责模块与路由 | 专属可写目录 |
| :--- | :--- | :--- |
| **组长** | 工程底座、公开读写与外链资料接口、管理员鉴权、`/admin/*`、Vercel/Neon 上线 | `prisma/`、`src/lib/`、`src/types/`、`src/app/layout.tsx`、`src/app/login/`、`src/app/admin/`、`src/app/api/` |
| **核心开发** | `/courses/[code]`（五维柱图、赞踩、外链资料库）、`/submit`（免登录投稿与外链录入） | `src/app/courses/[code]/`、`src/app/submit/`、`src/components/course-detail/`、`src/components/submit/` |
| **前端包 A** | `/`（首页总览）、`/courses`（全校课程池筛选与视图切换） | `src/app/page.tsx`、`src/app/courses/page.tsx`、`src/components/home/`、`src/components/courses/` |
| **前端包 B** | `/curriculum`（培养方案树）、`/teachers/[id]`、`/about` | `src/app/curriculum/`、`src/app/teachers/[id]/`、`src/app/about/`、`src/components/curriculum/` |

> **协作防冲突铁律**：不直推 `main`，各模块从 `main` 拉取功能分支后提 Pull Request；`package.json`、`prisma/schema.prisma`、`src/app/layout.tsx` 与 `src/lib/` 由组长统一维护。

---

## 四、快速克隆与本地一键启动

```bash
git clone https://github.com/LilPolaris/zju-zhaixing.git
cd zju-zhaixing

# 1. 安装锁定版本的依赖
npm ci

# 2. 复制本地环境变量（默认开启 DEV_AUTH_MOCK=true 与零配置 SQLite 本地库）
cp .env.example .env

# 3. 一键生成 Prisma Client、建表并注入演示 Seed 假数据
npm run setup

# 4. 启动本地开发服务器（http://localhost:3000）
npm run dev
```

- **当前阶段**：Next.js (App Router + TypeScript) + Mantine UI + Tailwind CSS + Prisma 工程骨架、字段对照表、纯白 v2 左侧导航外壳、四大只读查询封装（`getHomeData` / `getCourses` / `getCurriculum` / `getTeacherCourses`）、投稿与投票写入接口契约以及一键 Seed 假数据均已就绪。

首次运行 `npm run setup` 会自动创建配置指向的 SQLite 文件。再次运行会保留已有数据库，并按唯一键写入演示数据。

### PostgreSQL 16 本地联调

核对真实课程的组员可从[开发资料目录](https://github.com/LilPolaris/zju-zhaixing/tree/codex/dev-reference-materials/dev-reference)取得总览工作簿、分年级方案和空白问卷。

使用 Docker 的同学可在本机 `.env` 设置 `POSTGRES_PASSWORD` 为随机十六进制密码，并把 `DATABASE_URL` 改为 `postgresql://zhaixing:该密码@127.0.0.1:5432/zhaixing?schema=public`。首次创建容器时初始化数据库密码。项目根据连接串选择 Prisma 提供方，共用一份模型定义。切换提供方后重新生成 Prisma Client 并重启开发服务器。

```sh
docker compose up -d --wait db
npm run db:push
# 需要 Python 3 和 openpyxl。总览可从 codex/dev-reference-materials 的 dev-reference/培养方案 获取
python scripts/import-curriculum.py "dev-reference/培养方案/2021-2026课程总览.xlsx"
npm run dev
```

导入工具在一个事务中写入课程目录与培养方案，可重复执行。默认普通方案和特色班按班型区分，保留同一大模块下各课程类别的修读要求。开课与教师历史记录另行导入。仅要联调演示数据时可使用 `npm run db:seed`。本地数据库由 Compose 命名卷保存；原有 SQLite 文件可以继续使用。

- **分支规范**：前端包 A 使用 `feat/home-courses`，前端包 B 使用 `feat/curriculum-pages`，核心开发使用 `feat/core-detail-submit`（详见 [02-网站组开发分工方案](./docs/02-网站组开发分工方案.md#六极简-git-协同操作指南4-步上手)）。
