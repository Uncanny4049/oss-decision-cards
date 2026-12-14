---
type: 决策
project: spring
id: Spring-Boot-4-opentelemetry-starter
title: Spring Boot 4 推出自己的 spring-boot-starter-opentelemetry，用 Micrometer 埋点加 OTLP 协议接入 OpenTelemetry，而不是推荐 OTel 的 Java agent 或其官方 starter
status: 已实现
proposed: 未核实          # 最早提出加这个 starter 的议题没有找到；2025-07 的 #46549 显示 4.0.0-M1 的依赖清单里已有它
decided: 2025-08          # 4.0.0-M2 发布说明宣布新增该 starter；#46842（2025-08-20 关闭）让它单独引入即可导出 OTLP
versions: "4.0.0-M2（2025-08）新增；4.0.0（2025-11-20 GA）发布；4.1 加 management.opentelemetry.enabled、采样器属性、@Async 上下文传播等；4.2.0-M2 加 management.observations.conventions=open-telemetry（只含稳定的语义约定）和共享的 management.opentelemetry.otlp 配置"
topics:
  - "[[主题-把外部组件收进核心]]"
  - "[[主题-默认值与用户选择]]"
sources:
  - "[[来源-Spring-官方博客]]"
  - "[[来源-Spring-Wiki-发布说明]]"
  - "[[来源-Spring-GitHub-议题]]"
rating: A1
recorded: 2026-12-14
review_after: 2027-12
---

# Spring Boot 4 推出自己的 spring-boot-starter-opentelemetry，用 Micrometer 埋点加 OTLP 协议接入 OpenTelemetry，而不是推荐 OTel 的 Java agent 或其官方 starter

## 问题
OpenTelemetry 已经成为可观测性的通用标准，用户希望 Spring Boot 应用能直接把指标、链路和日志发给支持 OTel 的后端。但 Spring 各项目的埋点用的是 Micrometer 的 Observation API，而 OTel 社区自己也提供 Java agent 和一个 Spring Boot starter，用户面前有三条互相重叠的路。直到 4.0 的早期里程碑，要真正导出 OTLP 仍得用户自己凑齐 Micrometer OTLP 注册表、链路桥接和 OTLP 导出器几个依赖（#46842 的描述）。

## 考虑过的方案
官方博客把三条路并列比较：
- **OpenTelemetry Java agent：** 用 `-javaagent` 挂上，靠字节码改写埋点，“零代码改动”。代价是 agent 要和库的版本紧密匹配，不匹配时很难排查；GraalVM 原生镜像和 Java 的 AOT 缓存需要额外工作；可能和其他 agent 冲突。
- **OTel 社区的 Spring Boot starter：** OTel 自己说默认选择是 agent，starter “只在不能用 agent 时使用”；它虽标为稳定，却会拉进带 alpha 后缀的依赖。
- **Boot 自己的 `spring-boot-starter-opentelemetry`：** 被采纳。博客原话是“我们可能有偏见，但这是我们最喜欢的方式”。

## 最终选择
starter 包含 OpenTelemetry API、`micrometer-registry-otlp`（指标经 OTLP 导出）、`micrometer-tracing-bridge-otel`（Micrometer 链路桥接到 OTel），并自动配置 OTel SDK 和经 HTTP 或 gRPC 的 OTLP 链路导出器。日志导出的基础设施也在，但默认不装日志 appender。#46842 把它从“只配好 SDK、引入后没有任何输出”改成“单独引入就能导出指标和链路”；开题者承认这会让 starter 更有主见。后续版本逐步补齐：4.1 加了关闭 SDK 的总开关、采样器和限额属性、`@Async` 的上下文传播；4.2.0-M2 允许用 `management.observations.conventions=open-telemetry` 切到 OTel 语义约定。

## 理由
- 博客的核心论点是“重要的是协议，不是用哪个库”：只要说 OTLP，Spring 的信号就能进任何支持 OTel 的后端。
- Micrometer 的一次 Observation 可以同时产生指标和链路，Spring 全家桶的现有埋点都能直接复用。
- 不依赖 agent，原生镜像和 AOT 缓存不受影响，也没有版本匹配问题（这是博客对 agent 的批评，反过来就是选自家方案的理由）。

## 反对意见与代价
- 博客自己列出的限制：日志 appender 只有 alpha 版本，Boot 不自动安装；不自动配置 OTel 的指标 API，也“不推荐”用它代替 Micrometer；语义约定默认不开（4.2 才提供开关，且只含稳定部分，开启后部分指标命名属性失效）；跨线程的上下文传播当时要手动配置；HTTP 客户端必须从自动配置的构建器创建，自己 `new` 出来的不会传播链路上下文。
- #52910（2026-11）：有用户只想用 Micrometer 的 OTLP 指标导出、不想要整个 starter，发现缺了 `spring-boot-opentelemetry` 模块自动配置就不生效，质疑“starter 不应该是自包含的吗”。wilkinsona 回答自包含不是通用规则；bclozel 说这是有意设计：Boot 4 起 OTel 自动配置在独立模块里，基于 Micrometer 的 starter 刻意保持对后端中立，按“符合设计”关闭。
- 对习惯 OTel agent 的团队来说，Spring 的推荐意味着要接受 Micrometer 这一层抽象，而不是 OTel 原生 API。

## 我的解读
（解读）Spring 的选择是“埋点 API 自己掌握，在线路协议上对齐标准”。这和 [[Spring-Framework-7-JSpecify|JSpecify]] 的做法正好相反：那次 Spring 放弃自家注解、直接采用外部标准的 API；这次保留 Micrometer，只在 OTLP 这一层接上标准。原因可能在于埋点散布在整个 Spring 组合里，换 API 的成本远大于换注解。它也像 [[Spring-Framework-7-core-resilience|把重试收进核心]] 一样，先给一个最小可用的 starter，再按版本补功能，而不是一次做全。

## 结果回顾
（待补：过一两年回来写，当初的判断对不对。比如日志 appender 是否转正、OTel 语义约定是否改成默认。）

## 相关卡片
- [[主题-把外部组件收进核心]]
- [[主题-默认值与用户选择]]
- [[Spring-Boot-4-modularization|Spring Boot 4 拆分自动配置大 jar]]
- [[Spring-Framework-7-JSpecify|Spring Framework 7 改用 JSpecify]]
- [[Spring-Framework-7-core-resilience|Spring Framework 7 把重试和并发限流收进核心]]
- [[Spring-AOT-native-in-core|Spring 把 AOT 和原生镜像支持收进核心]]

## 来源
- [OpenTelemetry with Spring Boot（2025-11-18，Moritz Halbritter）](https://spring.io/blog/2025/11/18/opentelemetry-with-spring-boot/) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 1
- [Spring Boot 4.0.0-M2 Release Notes（新增 spring-boot-starter-opentelemetry）](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0.0-M2-Release-Notes) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot 4.0 Release Notes：OpenTelemetry Starter](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Release-Notes) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot 4.1 Release Notes：OpenTelemetry / Observability](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.1-Release-Notes) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot 4.2.0-M2 Release Notes：OpenTelemetry semantic conventions](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.2.0-M2-Release-Notes) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [spring-boot#46842 Make spring-boot-starter-opentelemetry produce OTLP output from instrumentation](https://github.com/spring-projects/spring-boot/issues/46842) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 2
- [spring-boot#52910 Can't use micrometer otlp metrics exporter without OpenTelemetry starter](https://github.com/spring-projects/spring-boot/issues/52910) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 2
