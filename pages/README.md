# PTE Practice Archive — 在线版

在线版由 GitHub Pages 托管，原来的 `pte-practice/` 本地 Node.js 网站完全保留。网页使用现有前端，构建时改为读取 `./days.json` 静态数据，并取消在线导入功能（避免向服务器写入）。在线作答进度仅保存在当前浏览器的 localStorage，与本地网站不同源、不跨设备同步。所有公开题库的答案都在公开 JSON 中，隐藏按钮只是练习用途，不是访问控制。

## 首次启用
1. 打开 GitHub 仓库 Settings → Pages。
2. 在 Build and deployment → Source 选择 GitHub Actions。
3. 打开 Actions → Publish PTE Practice to GitHub Pages → Run workflow，选择 main。
4. 等部署成功，在 Pages 设置页确认 URL，通常是 https://lwf15.github.io/pte-practice/。

## 每日更新
每天的题目仍写入 `pte-practice/data/YYYY-MM-DD.json`。推送到 main 后，工作流验证所有日期题库，生成静态网页并自动部署。每天另有一次计划构建作为补偿；GitHub 计划任务可能延迟。在线网页每60秒（可见时）检查一次题库，也可点击刷新档案。部署和缓存可能需要数分钟。

## 本地测试
在仓库根目录运行 `node pages/build.mjs` 和 `node --check pages-dist/app.js`。产物位于 pages-dist（无需提交）；使用任意静态 HTTP 服务预览，不能直接双击 file:// 预览。原本本地网站仍通过 pte-practice/start.cmd 启动；原有 Git 自动拉取脚本不变。构建依赖 Node.js 22+，无第三方项目依赖。
