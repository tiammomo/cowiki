# CoWiki 只读插件示例

给 [CoWiki #234](https://github.com/CoWikiAI/cowiki/issues/234) 的独立插件。每份 JSON 既是源码，也是完整安装包。可以用文本编辑器改，保存后直接安装。这里没有 CoWiki 的私有源码、构建脚本或运行时依赖。

- [今日重点](focus-1.0.0.json)（需要支持今天和逾期筛选的新版客户端）
- [待办整理](follow-up-1.0.1.json)
- [周复盘 1.0.0 按日期分组](weekly-1.0.0.json)
- [周复盘 1.1.0 按笔记分组](weekly-1.1.0.json)
- [四条示例任务](产品调研.md)
- [公开接口说明](https://github.com/tiammomo/cowiki/blob/1847cc14d21fe2294eac3c8439eb6eb179c5269c/docs/local-preview-plugins.md)

## 用同一个桌面客户端试两版周复盘

这次用的宿主是 [CoWiki 0.1.1 · 1446e50](https://github.com/tiammomo/cowiki/commit/1446e5081ef59a9cbf8ef6a96ff55cfc0fcd6a40)，支持预览 API 0。旧版只有内置插件的客户端缺少这个入口。下载本目录的 ZIP 后请先解压，安装时选 JSON 文件。

1. 在一个测试用的本地 Space 开启任务模块，准备一页[示例笔记](产品调研.md)。**如果今天不在 2026 年 12 月 21 日至 27 日之间，请把前两条的完成日期改成本周一和今天，第三条改成上周日，第四条保持未完成。** 周一是每周第一天。再准备一个空的本地 Space。
2. 此时[侧栏没有复盘命令](checks/00-before.png)。打开「设置 → 本地插件」，选择 [1.0.0](weekly-1.0.0.json)。核对标识和权限，点「安装，暂不启用」。先不授权，关掉设置，确认仍然没有入口。
3. 回到「本地插件」，点[允许读取任务并启用](checks/03-grant.png)。关掉桌面应用再打开，点击左边的「预览本周复盘」。应该看到两条任务和三个提示。点任一来源可跳到原文对应行。重复操作不增加复选框。
4. 切换到空 Space。应当[没有命令](checks/09-no-grant.png)。在这个 Space 授权后再运行，应该看到[空结果](checks/10-empty.png)。
5. 回到第一个 Space，选择 [1.1.0](weekly-1.1.0.json)，点[替换并撤销所有授权](checks/11-replace.png)。重新允许读取任务，确认标题变成「本周复盘 · 按笔记」，同一篇笔记下的任务归到一组。第二个 Space 需要重新授权。
6. 点「停用」后入口消失。点「卸载」移除本机安装包。日记、任务和闪卡仍然可用。

## 待办整理

开会前想知道手头还在推进什么、哪件事还没开始，可以装 [follow-up-1.0.1.json](follow-up-1.0.1.json)。这个包只用同一个 `tasks.read` 权限，查询 `doing` 和 `todo`，不加日期条件。

在一个新的测试 Space 放入[产品调研](产品调研.md)和[设计评审](设计评审.md)。安装并授权后点击「待办整理」，预期看到[一条进行中和两条待办](checks/22-follow.png)，按来源笔记分组。两条没有日期的 Logseq 任务也会出现。点来源，分别跳到[设计评审](checks/23-source.png)和[产品调研](checks/24-source.png)。

1.0.1 只调整了名称。已装过 1.0.0 的用户可以用同一 ID 替换，替换后需要重新授权。

## 今日重点

如果只想看已经逾期、今天要做的待办，选 [今日重点](focus-1.0.0.json)。它用两个任务块分别查询 `overdue` 和 `today`，只收录 `todo`。想看进行中或未标日期的任务，请用「待办整理」。

这份示例需要支持 `bucket` 字段的[新版客户端](https://github.com/tiammomo/cowiki/commit/1847cc14d21fe2294eac3c8439eb6eb179c5269c)，旧版不支持。可以在安装预览中点「试用示例」，用示例任务查看效果。试用不读取笔记。安装并授权后，从侧栏打开报告，点任务回到原文。

## 历史验收记录

2026-12-24，在 Linux x86_64 上运行嵌入生产前端的 Tauri 桌面程序，使用独立用户目录、三个临时 Space、WebKitGTK 和 Xvfb。通过系统文件选择器安装。两个插件、三份安装包都使用同一份可执行文件。记录来自实际桌面进程，仍欢迎其他人独立复现。

| 检查 | 结果 |
| --- | --- |
| 退出再启动 | [侧栏命令保留](checks/05-restart.png) |
| 四条任务，只有两条本周完成 | [按日期显示两条](checks/06-preview.png)，分别[跳至第 9 行](checks/07-source.png)和[第 8 行](checks/08-source.png)。行号包含应用管理的页头。 |
| 只改版本号、标题、分组 | [按笔记显示两条](checks/13-updated.png)，[旧授权撤销](checks/14-revoked.png) |
| 停用和卸载 | [停用](checks/16-disabled.png)、[卸载](checks/17-uninstalled.png)后可打开[日记](checks/18-journals.png)、[任务](checks/19-tasks.png)、[闪卡](checks/20-flashcards.png) |
| 同一客户端、原文不变 | [可执行文件校验记录](checks/native.txt)，首次安装前和卸载退出后所有 Markdown 的 [SHA-256 清单](checks/before.sha256)与[复查清单](checks/after.sha256)一致，三份 Git 工作区均干净。 |

包只声明任务查询和显示方式。宿主在本机解释数据，不执行插件代码、不调用模型、不写笔记。
