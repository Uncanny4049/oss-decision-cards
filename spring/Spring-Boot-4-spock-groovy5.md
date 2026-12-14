---
type: 决策
project: spring
id: Spring-Boot-4-spock-groovy5
title: Spring Boot 4 为升级到 Groovy 5 暂时去掉 Spock 集成，等 Spock 支持 Groovy 5 之后在 4.1 恢复
status: 已实现
proposed: 2025-10         # 议题 #47650（philwebb）2025-10-15 开出
decided: 2025-10          # 2025-10-16 关闭，里程碑 4.0.0-RC1；恢复议题 #48513（snicoll）2025-12-12 开出、12-19 关闭，里程碑 4.1.0-M1
versions: "4.0.0-RC1（2025-10）去掉；4.0.0（2025-11-20 GA）无 Spock 集成；Spock 2.4 的 Groovy 5 版本据议题评论于 2025-12-11 发布；4.1.0-M1 恢复，4.1.0（spring.io 公告日期 2026-06-10）发布说明写明以 Spock 2.4 恢复支持"
topics:
  - "[[主题-向后兼容与破坏性变更]]"
  - "[[主题-被否决或撤回的提案]]"
sources:
  - "[[来源-Spring-GitHub-议题]]"
  - "[[来源-Spring-Wiki-发布说明]]"
rating: A1
recorded: 2026-12-14
review_after: 2027-06
---

# Spring Boot 4 为升级到 Groovy 5 暂时去掉 Spock 集成，等 Spock 支持 Groovy 5 之后在 4.1 恢复

## 问题
Boot 4.0 管理的 Groovy 版本升到 5（从迁移指南“Spock 还不支持 Groovy 5”的说法推断，升级本身的议题没有核实），而 Groovy 写的测试框架 Spock 当时还没有支持 Groovy 5 的正式版。Boot 和 Spock 的集成很薄：主要是计算测试上下文缓存键时过滤掉 Spock 自己的注解，避免同样配置的测试反复创建 `ApplicationContext`。为什么不先停在 Groovy 4，来源里没有说明（未核实）。

## 考虑过的方案
- **Groovy 留在 4，等 Spock 跟上：** 来源里没有看到被讨论的记录。
- **暂时去掉 Spock 集成，等 Spock 支持 Groovy 5 再加回：** 被采纳（#47650 标题就是 “Drop Spock until it supports Groovy 5”）。
- **在 4.0.x 补丁版本里尽快恢复：** 用户问过，维护者认为恢复算新功能，应该进 4.1 而不是补丁版本。

## 最终选择
#47650 在 4.0.0-RC1 去掉集成，迁移指南的说法是“Spock 还不支持 Groovy 5”。2025-12-11 Spock 2.4（Groovy 5 版）发布后，snicoll 第二天开了 #48513 “既然 Spock 已支持 Groovy 5，恢复对它的支持”，进入 4.1.0-M1；4.1 发布说明写明“以 Spock 2.4 for Groovy 5 恢复 Spock 支持”。

## 理由
- 不让一个测试框架的兼容性挡住整个 4.0 的依赖升级。
- 维护者强调影响有限：wilkinsona 说 `@SpringBean` 是 Spock 自己的功能，照样能用，变化只是缓存键不再过滤 Spock 注解，可能多建一些上下文；bclozel 说最坏的结果是测试变慢，这“不应该挡住你的升级”，并提醒所谓“官方 Spock 支持”其实只是很小的集成。
- 恢复走正常的版本策略：新功能进次版本，不进补丁版本。

## 反对意见与代价
- 用户 radarsh 一开始不清楚“去掉 Spock 集成”到底意味着什么，追问 `@SpringBean` 还能不能用。说明一句移除说明在用户那里可能被理解得比实际更严重。
- 用户 aggeboe 的团队有几百个组件和服务的测试建立在 Spock 和 Groovy 上，表示在“官方支持”回来之前不想冒险升级，急着从 3.5.x 升到 4.x。维护者的回应是先自己跑一遍测试。
- 代价是 4.0.x 期间用 Spock 的团队要么接受可能更慢的测试，要么推迟升级大约半年（到 4.1）。

## 我的解读
（解读）这张卡最好和 [[Spring-Boot-4-undertow-removal|Undertow 的移除]] 放在一起看。两者都是“上游跟不上新基线就先拿掉”，结局却相反：Spock 很快回来，Undertow 被决定不再恢复。可以看到的差别是集成的大小（Spock 只是一个缓存键过滤，Undertow 是整套内嵌服务器）和上游跟上的速度（Spock 两个月，Undertow 一年多还在 RC）。这也像 [[KIP-896|Kafka 删掉旧协议版本后又恢复了一部分]]：被撤回的移除，往往是因为移除的成本比预想的大、而恢复的成本很小。

## 结果回顾
（待补：过一两年回来写，当初的判断对不对。）

## 相关卡片
- [[主题-向后兼容与破坏性变更]]
- [[主题-被否决或撤回的提案]]
- [[Spring-Boot-4-undertow-removal|Spring Boot 4 移除 Undertow 且不再恢复]]
- [[KIP-896|Kafka 4.0 移除旧客户端协议版本，之后又恢复一部分]]

## 来源
- [spring-boot#47650 Drop Spock until it supports Groovy 5](https://github.com/spring-projects/spring-boot/issues/47650) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 1
- [spring-boot#48513 Reinstate support for Spock now that it supports Groovy 5](https://github.com/spring-projects/spring-boot/issues/48513) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 1
- [Spring Boot 4.0 Migration Guide：Spock Integration](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot 4.1 Release Notes：Testing / Spock](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.1-Release-Notes) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot 4.1.0 available now（2026-06-10，Andy Wilkinson）](https://spring.io/blog/2026/06/10/spring-boot-4/) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 1（只核对了标题、作者和日期）
