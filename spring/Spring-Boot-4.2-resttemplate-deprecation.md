---
type: 决策
project: spring
id: Spring-Boot-4.2-resttemplate-deprecation
title: Spring Framework 7.1 和 Spring Boot 4.2 正式废弃 RestTemplate，阻塞式 HTTP 调用统一改用 RestClient，计划在 Framework 8 移除
status: 已实现            # 指“废弃”这一步；移除还没有排期
proposed: 2025-09         # 2025-09-30 官方博客宣布废弃计划
decided: 2026-03          # spring-framework#36574 于 2026-03-31 关闭，里程碑 7.1.0-M1；Boot 侧 #51118 于 2026-07 进 4.2.0-M1
versions: "Framework 7.0 / Boot 4.0（2025-11）宣布意向；Framework 7.1.0-M1 给 RestTemplate 及相关类型加 @Deprecated；Boot 4.2.0-M1 废弃 RestTemplateBuilder 等自动配置和 TestRestTemplate；Boot 4.2.0 于 2026-11-19 发布（GitHub 发布标签时间），Framework 7.1.0 GA 的确切日期未核实；移除定在 Framework 8.0，日期未定"
topics:
  - "[[主题-向后兼容与破坏性变更]]"
  - "[[主题-并发模型]]"
sources:
  - "[[来源-Spring-官方博客]]"
  - "[[来源-Spring-Wiki-发布说明]]"
  - "[[来源-Spring-GitHub-议题]]"
rating: A1
recorded: 2026-12-14
review_after: 2027-12
---

# Spring Framework 7.1 和 Spring Boot 4.2 正式废弃 RestTemplate，阻塞式 HTTP 调用统一改用 RestClient，计划在 Framework 8 移除

## 问题
`RestTemplate` 随 Spring Framework 3.0 发布，已有 15 年以上，是 Spring 社区里最常用的 HTTP 客户端之一。官方博客列出它的问题：
- “模板式” API 在功能少时好用，功能一多就要靠重载方法堆出来，类型上的方法越来越多；
- 新功能加不进去：比如 Framework 7 的 API 版本控制，在 `RestTemplate` 上要新增构造器，会让 Java API 更混乱，最后没有给它做；
- 流式处理需要在整个流期间保持响应存活，模板模型很难表达；
- 同时维护两套阻塞式客户端，让一部分社区用户用不上新特性。

## 考虑过的方案
- **继续维护 `RestTemplate` 并给它加新功能：** 官方认为模板模式“已经到了极限，需要彻底重做”。
- **让响应式的 `WebClient` 成为唯一客户端：** 团队曾“希望社区最终收敛到一个方案”，但承认没有期望用户把整个应用改写成 WebFlux。`WebClient` 保留为响应式和流式场景的选择。
- **用流式 API 的 `RestClient` 取代，并分阶段废弃：** 被采纳。`RestClient` 是在哪个版本引入的，本卡来源里没有核实到。

## 最终选择
三步走：
1. Framework 7.0（2025-11）：在博客、升级指南和参考文档里宣布意向；
2. Framework 7.1：正式加上 `@Deprecated` 并标记待移除（#36574，2026-03-31 关闭，7.1.0-M1）；
3. Framework 8.0：彻底移除，日期未定。博客估计按目前节奏，`RestTemplate` 的开源支持“至少到 2029 年”。

Boot 跟进：4.2.0-M1 废弃 `RestTemplateAutoConfiguration`、`RestTemplateBuilder`、`RestTemplateCustomizer` 以及基于 `RestTemplate` 的测试支持（如 `MockServerRestTemplateCustomizer`），迁移目标是 `RestClient.Builder` 和 `RestClientCustomizer`（#51118）；`TestRestTemplate` 也一起废弃，改用 `RestTestClient`（#46632）。据 4.2.0-M1 发布说明，参考文档里“用 RestClient 和 WebClient 调用 REST 服务”一章不再介绍 `RestTemplate`。

## 理由
- `RestClient` 用流式 API，减少每个类型上的方法数，IDE 补全更集中；它复用 `RestTemplate` 的底层 HTTP 设施、放在同一个包里，可以直接从已有的 `RestTemplate` 创建，迁移成本较低。已有的请求工厂和拦截器都能复用。
- Framework 7 的新特性（API 版本控制、消息转换器配置、HTTP 接口分组、`RestTestClient`）都只做在 `RestClient` 上。
- 团队认为当初保留阻塞式 API 是对的：结构化并发让 `RestClient` 不用改也能做异步组合。
- 官方建议分步迁移：先用 `RestClient` 包住现有的 `RestTemplate` 实例，再整理共享配置。

## 反对意见与代价
- 博客承认 `RestTemplate` “在 Spring 社区非常流行”，迁移工作量落在大量存量代码上。
- `RestClient` 的流式支持仍没有定论，博客说“Java 平台目前没有清晰的路径”。
- 议题里没有看到集中的反对：Framework #36574 和 Boot #51118 都没有评论。#46632 里只有用户确认“是不是简单换个类”。
- 时间上有点别扭：4.1 刚把 `TestRestTemplate` 的 cookie 处理改成和 `RestTemplate` 一致（#48607 讨论了 28 条评论），4.2 就把它废弃了。
- 使用 `RestTemplateBuilder` 定制的团队（包括可观测性埋点和测试里的 `MockRestServiceServer`）都要改写配置。

## 我的解读
（解读）这是 Spring 版的“先警告、再废弃、最后移除”，和 [[JEP-471|Java 分阶段移除 sun.misc.Unsafe 内存访问]] 一样，用好几年把一个极常用的 API 退役，而且在废弃前就准备好替代品和迁移路径。更值得注意的是理由里那句“结构化并发让阻塞式 API 也能异步组合”：Spring 实际上押注 [[JEP-444|虚拟线程]] 和 [[JEP-505|结构化并发]]，而不是让普通应用改用响应式。这和 [[Spring-Boot-virtual-threads-opt-in|Boot 的虚拟线程开关]] 是同一条路线。

## 结果回顾
（待补：过一两年回来写，当初的判断对不对。比如 Framework 8.0 的时间、RestClient 是否补上流式支持。）

## 相关卡片
- [[主题-向后兼容与破坏性变更]]
- [[主题-并发模型]]
- [[Spring-Boot-4-api-versioning|Spring 7 / Boot 4 内置 API 版本控制]]
- [[Spring-Boot-virtual-threads-opt-in|Spring Boot 3.2 的虚拟线程默认关闭]]
- [[Spring-Boot-4-modularization|Spring Boot 4 拆分自动配置大 jar（restclient / webclient starter）]]
- [[JEP-471|Java 分阶段移除 sun.misc.Unsafe 内存访问方法]]
- [[JEP-444|Java 虚拟线程]]
- [[JEP-505|Java 结构化并发]]

## 来源
- [The state of HTTP clients in Spring（2025-09-30，Brian Clozel）](https://spring.io/blog/2025/09/30/the-state-of-http-clients-in-spring) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 1
- [Spring Framework 7.1 Release Notes：Deprecations（抓取时仍是 preview 页）](https://github.com/spring-projects/spring-framework/wiki/Spring-Framework-7.1-Release-Notes) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot 4.2.0-M1 Release Notes：Deprecation of RestTemplate support](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.2.0-M1-Release-Notes) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [spring-framework#36574 Deprecate RestTemplate and related types](https://github.com/spring-projects/spring-framework/issues/36574) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 1
- [spring-boot#51118 Deprecate RestTemplate support](https://github.com/spring-projects/spring-boot/issues/51118) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 1
- [spring-boot#46632 Deprecate TestRestTemplate in favor of RestTestClient](https://github.com/spring-projects/spring-boot/issues/46632) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 2
- [spring-boot#48607 让 TestRestTemplate 的默认 cookie 处理与 RestTemplate 一致](https://github.com/spring-projects/spring-boot/issues/48607) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 2（只核对了标题、评论数和里程碑）
