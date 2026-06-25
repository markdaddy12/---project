# 英语辅导助手

帮助小学英语辅导班老师减轻负担：**上课记录、作业催交、AI 批改、家长反馈、周报错题**。

## 功能一览

### 第一梯队
- 拍照上传 + AI 批改 + 老师确认
- 一键家长反馈（课堂 / 作业 / 周报）
- 作业催交清单（谁交了、谁没交、一键催）
- 学生档案（错题统计、最近表现、上次反馈）

### 第二梯队
- 课后 30 秒课堂记录 → 自动生成今日反馈
- 作业模板（单词默写、抄写、阅读等）
- 周报 / 月报一键生成

### 第三梯队
- 错题本打印 / 存 PDF
- 班级共性错题分析（备课参考）
- 课程表 + 首页上课提醒

## 快速开始

```bash
npm install
cp .env.example .env   # 填入 OPENAI_API_KEY
npm run db:push
npm run db:seed
npm run dev
```

打开 http://localhost:3000

## 手机版（Android / iOS）

### 方式 A：添加到主屏幕（最快，免打包）

1. 电脑运行 `npm run dev:mobile`（允许局域网访问）
2. 手机浏览器打开 `http://电脑IP:3000`
3. Android：Chrome → 添加到主屏幕；iPhone：Safari → 添加到主屏幕

### 方式 B：打包成 App（Capacitor）

详见 [mobile/README.md](mobile/README.md)

```bash
# .env 中设置 CAPACITOR_SERVER_URL=http://你的电脑IP:3000
npm run mobile:init    # 首次
npm run mobile:sync
npm run mobile:android   # 需 Android Studio
npm run mobile:ios       # 需 Mac + Xcode
```

## 日常使用流程

1. **课前** — 首页查看课程提醒
2. **课后** — 「课堂」→ 记出勤和表现 → 复制反馈发家长
3. **布置作业** — 「作业」→ 从模板布置 → 复制作业说明发群
4. **收作业** — 首页看待交名单 → 一键催交
5. **批改** — 拍照上传 → AI 批改 → 确认 → 复制反馈
6. **周末** — 「更多」→ 周报 / 错题本 PDF / 班级错题

## 技术栈

Next.js 14 · TypeScript · Tailwind · Prisma PostgreSQL · 阿里云通义视觉 · Vercel

## 部署到 Vercel

完整步骤见 **[DEPLOY.md](DEPLOY.md)**（Neon 数据库 + Vercel Blob + 阿里云 API）
