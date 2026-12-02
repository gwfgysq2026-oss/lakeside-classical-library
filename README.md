# 清新湖畔 · 古典书房 (Lakeside Classical Library)

一个基于 **Astro v5** 与 **Tailwind CSS v3** 构建的纯静态个人古典文学与读书笔记书房站点，提供沉静护眼的古籍阅读体验与本地书架管理。

## 在线访问

* **在线预览**：`https://Lakeside Classical Library.pages.dev`（部署于 Cloudflare Pages）
* **源码仓库**：[gwfgysq2026-oss/lakeside-classical-library](https://github.com/gwfgysq2026-oss/lakeside-classical-library)

## 核心功能

* **古典阅读工作台**：支持单页与双页仿真排版、字体与字号调节、划线摘录与批注、TTS 语音朗读。
* **三套阅读主题**：内置「日间羊皮纸」「夜间护眼」「夜间模式」切换。
* **本地书房管理**：支持藏书浏览、个人书架排序、笔记整理、阅读统计与全文检索，支持导入本地 `.md` / `.txt` 文本并导出 JSON 备份。
* **纯静态架构**：所有阅读进度、书架、批注与导入图书均保存在访问者浏览器本地（`localStorage` / `IndexedDB`），无需后端数据库。

## 技术栈

* **框架**：Astro v5（静态输出 `output: "static"`）
* **样式**：Tailwind CSS v3
* **内容管理**：Astro Content Collections（`src/content/books/`）
* **托管部署**：Cloudflare Pages

## 本地开发与构建

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发服务器（默认 http://localhost:4321）
npm run dev

# 3. 类型检查与静态构建（输出至 dist/）
npm run build