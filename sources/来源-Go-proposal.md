---
type: 来源
id: 来源-Go-proposal
publisher: Go 项目（Google Go 团队与提案评审组）
kind: 正式提案库 | 议题跟踪
reliability: A
recorded: 2026-12-14
---

# Go 提案库与提案议题（golang/proposal + golang/go issues/discussions）

- **是什么：** Go 的正式提案流程。设计文档放在 golang/proposal 仓库的 `design/` 目录（文件名以议题编号开头，如 `43651-type-parameters.md`），讨论和最终裁决在 golang/go 的议题和 GitHub Discussions 里，由提案评审组（proposal review group）给出“接受 / 拒绝 / 撤回”的结论。
- **网址：** https://go.googlesource.com/proposal （镜像 https://github.com/golang/proposal ），议题 https://github.com/golang/go/issues
- **可靠性评级：** A，项目官方维护，语言和标准库变更以这里的结论为准。
- **要留意的偏差：**
  - 设计文档由提案作者撰写，天然偏向自己的方案；反对意见主要在议题评论里，且评论动辄数百条，抓取时常被截断。
  - GitHub 页面经常不显示评论的具体日期，“何时被接受”有时只能靠发布说明反推。
  - 设计文档里的版本号常是占位（如 loopvar 文档里的“Go 1.30”），落地版本要以发布说明为准。

## 引用这个来源的卡片
（Obsidian 的反向链接面板会自动列出，这里可以不写。）
