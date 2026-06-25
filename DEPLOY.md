# 部署到 Vercel（含阿里云 AI + 数据库）

## 一、准备账号

1. [Vercel](https://vercel.com) — 部署网站  
2. [Neon](https://neon.tech) — 免费 PostgreSQL 数据库  
3. 阿里云 Model Studio — 你已有 API Key 和 Base URL  

> **安全提醒**：API Key 曾在聊天中暴露，建议在阿里云控制台 **重新生成** 并更新 Vercel 环境变量。

---

## 二、创建数据库（Neon）

1. 登录 [console.neon.tech](https://console.neon.tech)  
2. **New Project** → 选离新加坡近的区（如 `ap-southeast-1`）  
3. 复制连接串，形如：  
   `postgresql://user:pass@ep-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`  

---

## 三、推送代码到 GitHub

```bash
cd "补习班project"
git init
git add .
git commit -m "Initial commit: English tutor assistant"
```

在 GitHub 新建仓库，然后：

```bash
git remote add origin https://github.com/你的用户名/english-tutor.git
git push -u origin main
```

---

## 四、在 Vercel 部署

1. [vercel.com/new](https://vercel.com/new) → **Import** 你的 GitHub 仓库  
2. **Environment Variables** 添加：

| 变量名 | 值 |
|--------|-----|
| `DATABASE_URL` | Neon 连接串 |
| `OPENAI_API_KEY` | 阿里云 API Key |
| `OPENAI_BASE_URL` | `https://ws-9lo8b6q876evpl78.ap-southeast-1.maas.aliyuncs.com/compatible-mode/v1` |
| `OPENAI_MODEL` | `qwen-vl-plus`（或控制台里开通的视觉模型名） |

3. 点击 **Deploy**  

首次部署会自动执行 `prisma db push` 建表。

---

## 五、配置图片存储（Vercel Blob）

1. Vercel 项目 → **Storage** → **Create Database** → **Blob**  
2. 连接到当前项目，会自动添加 `BLOB_READ_WRITE_TOKEN`  
3. **Redeploy** 一次  

没有 Blob 时，Vercel 上无法持久保存上传的图片（本地开发仍用 `public/uploads`）。

---

## 六、初始化数据

部署成功后访问：

```
https://你的项目.vercel.app
```

在 Vercel 项目 → **Settings** → **Functions** 可运行一次性 seed，或本地连 Neon 执行：

```bash
# .env 里 DATABASE_URL 填 Neon 连接串
npm run db:push
npm run db:seed
```

---

## 七、手机 App 地址

部署完成后，在 `.env` 或 Capacitor 配置中设置：

```env
CAPACITOR_SERVER_URL=https://你的项目.vercel.app
```

然后 `npm run mobile:sync` 重新打包 App。

---

## 八、本地开发（连云端数据库）

```bash
npm install
# .env 填 DATABASE_URL + 阿里云三个变量
npm run db:push
npm run db:seed
npm run dev
```

---

## 常见问题

| 问题 | 解决 |
|------|------|
| AI 批改报错 | 检查 `OPENAI_MODEL` 是否为已开通的视觉模型（如 `qwen-vl-plus`） |
| 数据库连接失败 | `DATABASE_URL` 末尾加 `?sslmode=require` |
| 图片上传后看不到 | 在 Vercel 创建 Blob 并 Redeploy |
| 构建失败 prisma | 确认 `DATABASE_URL` 已在 Vercel 环境变量中配置 |

## 阿里云模型参考

视觉批改推荐（以你控制台已开通为准）：

- `qwen-vl-plus` — 性价比高  
- `qwen-vl-max` — 效果更好  

在 [Model Studio 控制台](https://modelstudio.console.aliyun.com/) 查看你的套餐支持哪些模型。
