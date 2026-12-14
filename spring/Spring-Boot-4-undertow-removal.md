---
type: 决策
project: spring
id: Spring-Boot-4-undertow-removal
title: Spring Boot 4 因 Undertow 不支持 Servlet 6.1 而移除对它的支持，Undertow 跟上之后也决定不再恢复
status: 已实现
proposed: 2025-08         # 议题 #46917（wilkinsona）2025-08-20 开出
decided: 2025-08          # 同日关闭，里程碑 4.0.0-M2；“不再恢复”的决定在 2026-04-08
versions: "4.0.0-M2（2025-08）移除 Undertow starter 和内嵌服务器支持；4.0.0（2025-11-20 GA）起不再提供；2026-04-08 维护者宣布不再恢复，4.1、4.2 均无 Undertow"
topics:
  - "[[主题-向后兼容与破坏性变更]]"
  - "[[主题-被否决或撤回的提案]]"
sources:
  - "[[来源-Spring-GitHub-议题]]"
  - "[[来源-Spring-Wiki-发布说明]]"
rating: A1
recorded: 2026-12-14
review_after: 2027-12
---

# Spring Boot 4 因 Undertow 不支持 Servlet 6.1 而移除对它的支持，Undertow 跟上之后也决定不再恢复

## 问题
Spring Boot 4 的基线是 Jakarta EE 11，对应 Servlet 6.1。Boot 一直支持三种内嵌 Servlet 容器（Tomcat、Jetty、Undertow），但 2025 年夏天的 Undertow 2.3 还不支持 Servlet 6.1。要么等 Undertow，要么让 Undertow 掉队。

## 考虑过的方案
- **为了 Undertow 推迟或降低 Servlet 基线：** 来源里没有看到被讨论的记录。迁移指南反而明确建议不要把 Boot 4 应用部署到不兼容 Servlet 6.1 的容器上。
- **暂时移除，“至少等到情况改变”：** 被采纳（#46917 的原话）。
- **Undertow 跟上之后重新加回官方模块：** 2026-04 有用户提出，维护者讨论后没有采纳。
- **交给社区维护一个模块：** 维护者推荐的替代路径，愿意把它列进 starters 的 README。

## 最终选择
#46917 在 2025-08-20 开出当天就关闭，进入 4.0.0-M2，标签是 `for: upgrade-attention`。4.0 迁移指南把“Undertow 支持（包括 starter 和内嵌服务器）”列为移除项。

之后 Undertow 那边逐步跟上：Servlet 6.1 的实现（UNDERTOW-2523）先进了 2.4.0.Alpha1，2.4.0.Beta1 在 2026-02 发布，Servlet 部分还被拆进一个单独的 `io.undertow.ee` 子项目（UNDERTOW-2646）。2026-04-06，有用户在议题里提出“至少等到情况改变”的条件已经满足，问能否在之后的 4.x 恢复。philwebb 当天回复需要团队讨论，并说 4.1 无论如何来不及；2026-04-08 philwebb 发了置顶评论：团队决定不再恢复 Undertow 支持，需求强烈的话建议做社区模块。

## 理由
- 基线一致：Boot 4 整体要求 Servlet 6.1，不为单个容器开例外。
- philwebb 在置顶评论里把这和模块化联系起来：模块化已经完成，如果需求强烈，可以做一个社区模块，官方愿意把它列进 starters 的 README。团队内部具体怎么权衡，评论里没有展开。

## 反对意见与代价
- 置顶的“不恢复”评论收到 10 个“困惑”表情，是这个议题里最明显的不满信号。
- 用户的诉求主要是“什么时候能回来”：有人追问 Undertow 的发布时间，有人指出原话是“至少等到情况改变”，而这个条件已经满足。Undertow 维护者 fl4via 在 2025-09 表示 Servlet 6.1 支持“很快”会加上。
- 议题里没有人具体说明为什么离不开 Undertow（比如性能或内存），所以用户选 Undertow 的理由在这里查不到。
- 代价是用 Undertow 的应用升级到 Boot 4 时必须换到 Tomcat 或 Jetty，或者等社区模块。写卡时没有查到已经出现的社区模块。

## 我的解读
（解读）这张卡最有意思的地方是前后两次决定的理由不同。第一次是被动的：上游没跟上基线，只能拿掉。第二次是主动的：上游跟上了，团队仍然选择不加回来，等于借这次机会少维护一个容器。模块化在这里起了作用，它让“交给社区”从一句客套话变成可行的路。可以和 [[KIP-896|Kafka 移除旧协议版本]] 对照：Kafka 删掉之后又恢复了一部分，Spring 则守住了删除。同一时期的 [[Spring-Boot-4-spock-groovy5|Spock 集成]] 也是因为上游不兼容被拿掉，但在 4.1 就恢复了，两者的差别值得复查时再看。

## 结果回顾
（待补：过一两年回来写，当初的判断对不对。比如是否出现了被广泛使用的社区 Undertow 模块，以及 Undertow 2.4 Final 之后官方是否改口。）

## 相关卡片
- [[主题-向后兼容与破坏性变更]]
- [[主题-被否决或撤回的提案]]
- [[Spring-Framework-6-Java17-Jakarta|Spring 6 / Boot 3 的 Java 17 + Jakarta 基线]]
- [[Spring-Boot-4-modularization|Spring Boot 4 拆分自动配置大 jar]]
- [[Spring-Boot-4-spock-groovy5|Spring Boot 4 暂时去掉 Spock 集成，4.1 恢复]]
- [[KIP-896|Kafka 4.0 移除旧客户端协议版本，之后又恢复一部分]]

## 来源
- [spring-boot#46917 Drop support for Undertow as it is not Servlet 6.1 compatible（含 2026-04-08 置顶评论）](https://github.com/spring-projects/spring-boot/issues/46917) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 1
- [Spring Boot 4.0 Migration Guide：Removed Features / Undertow](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot 4.0.0-M2 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0.0-M2-Release-Notes) （“Spring Boot 4.0 requires a Servlet 6.1 baseline, with which Undertow is not yet compatible”），来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [UNDERTOW-2523 Servlet 6.1 实现（Red Hat JIRA，由议题评论引用）](https://issues.redhat.com/browse/UNDERTOW-2523) ，来源卡 [[来源-Spring-下游项目议题]]，本条内容可信度 3（没有直接打开，只依据议题评论）
