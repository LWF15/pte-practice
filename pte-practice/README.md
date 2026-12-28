# PTE Practice Archive

## 启动
双击 start.cmd 或在本目录运行 npm start。浏览器打开 http://127.0.0.1:4173。
只绑定本机，关闭终端即停止网站；练习文件仍保存在 data 文件夹。
无需安装依赖（Node.js 22+）。练习数据每15秒自动刷新。

## 每日自动同步
每日任务生成后，写入 data/YYYY-MM-DD.json，按本目录中已有文件格式。
日期是澳洲 Adelaide 当地日期。必须包含完整题目、原文、参考答案和解析。
可用 node scripts/import.mjs <JSON文件路径> 导入，或通过网页导入按钮。
同一日期会更新该日期（不会产生重复档案）。其他日期保留。
如果云端无法访问本机目录，需下载生成的 JSON 后使用导入按钮；不能保证电脑离线期间自动写入本机。
学习进度（完成状态和个人作答）与题库分离，按日期及题目逐项保存到浏览器 localStorage 和 IndexedDB；首次打开新版本时自动迁移仍存在的旧 pte.progress 数据。网站更新、正常关闭或刷新不会清除进度。多标签页的不同题目互不覆盖。页面提供「导出进度」「恢复进度」「申请持久保存」，恢复时保留较新的记录。浏览器主动清除全部网站数据、无痕模式退出或切换浏览器时仍可能丢失或无法访问记录，请定期导出 JSON 备份。个人作答不会上传 GitHub，本地网站与在线网站的进度可通过备份文件手动迁移。
浏览器语音朗读使用系统可用的英语合成声音，澳洲英语未安装时自动回退；不是 Pearson 真人录音。
原文、答案默认隐藏。计时仅训练辅助，不是正式考试逻辑。

## JSON 格式
必填：date (YYYY-MM-DD), title, topic, difficulty, minutes (整数), goal, sections (数组)。
section: type (WFD/RS/RA/RL/FIB/MC/ASQ/DI/RTS/SGD/VOCAB), title, instructions, items。
item: prompt, answer, explanation；听力及复述请提供 script；单选和词汇可提供 choices (字符串数组)；图表可提供 chart [{label,value}]（百分比）。
review 可选。必须是 UTF-8 JSON，无 Markdown 代码围栏。
