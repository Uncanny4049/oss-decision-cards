---
type: 决策
project: spring
id: Spring-AOT-native-in-core
title: Spring 把实验项目 Spring Native 的 AOT 引擎收进 Framework 6 和 Boot 3，原生镜像成为正式支持
status: 已实现
proposed: 2021-12
decided: 2022-11
versions: "Spring Native 0.11（2021-12）引入新 AOT 引擎；Framework 6.0.0-M3（2022-03）合入 AOT 基础设施；Framework 6.0 / Boot 3.0（2022-11）正式支持 GraalVM 原生镜像；Spring Native 停止发布并归档（2023-02 公告）"
topics:
  - "[[主题-预览与实验阶段]]"
  - "[[主题-把外部组件收进核心]]"
  - "[[主题-性能与资源占用]]"
sources:
  - "[[来源-Spring-官方博客]]"
  - "[[来源-Spring-参考文档]]"
  - "[[来源-Spring-Wiki-发布说明]]"
  - "[[来源-Spring-GitHub-议题]]"
rating: A1
recorded: 2026-12-14
review_after: 2027-12
---

# Spring 把实验项目 Spring Native 的 AOT 引擎收进 Framework 6 和 Boot 3，原生镜像成为正式支持

## 问题
GraalVM 原生镜像能大幅缩短启动时间、降低内存，但它在构建期做静态分析，看不懂反射、动态代理、资源加载，而 Spring 正是靠运行时反射和条件判断来装配应用的。基于 Boot 2.x 的实验项目 Spring Native 需要大量项目特定的定制来弥补这个缺口。

## 考虑过的方案
- **继续作为独立实验项目：** 定制分散，难以覆盖整个 Spring 生态。来源没有展开评估，只说实验项目的目标本来就是“毕业”。
- **运行时仍靠反射装配，只补原生配置：** 0.11 的新引擎改为在构建期评估条件、生成编程式注册 bean 的代码，减少运行时反射；官方与 0.10 对比：内存降低 20%–26%，启动快 16%–35%。
- **构建期 AOT 处理 + 收进核心：** 被采纳。Framework 6 M3 的文章说明，他们在注解处理、字节码生成和生成 Java 源码之间选了生成源码，认为它在开发体验和优化空间之间最平衡。

## 最终选择
AOT 引擎在构建期创建并检查（不启动）`ApplicationContext`，把条件判断提前做完，生成以编程方式注册 bean 的 Java 代码和 `RuntimeHints`（反射、资源、序列化、代理提示）。它进入 Framework 核心模块而不是一个附加模块，Boot 3.0 在此之上提供 GraalVM 原生镜像支持。Spring Native 仓库归档到 spring-attic，不再发布新版本。

## 理由
- 集成进现有核心模块，项目特定的定制要么并入框架，要么因引擎自动处理而不再需要。
- 引擎与原生镜像无关，在 JVM 上也能用，可以先在 JVM 上验证优化后的应用。
- 官方称 Boot 3 的原生支持不再需要 GraalVM substitution 去修补 Spring 或 JVM 库，安全性、可调试性和可维护性更好，但也承认“显然不完美”。

## 反对意见与代价
- “封闭世界”假设：类路径在构建期固定；bean 定义不能在运行时改变；`@Profile` 在构建期选定；影响 bean 是否创建的属性（如 `@ConditionalOnProperty`、`.enabled` 属性）不支持；实例 supplier 形式的 bean 和手动注册的单例无法提前转换。
- 原生镜像仍需要额外提示，第三方库要自己贡献元数据（Spring 是 GraalVM 元数据仓库的最大贡献者）。
- 议题里的摩擦：Boot 3.1 时有用户排除某个自动配置后，连带丢了它导入的运行时提示，原生镜像启动失败，维护者同意应把提示注册和自动配置解耦；Framework 团队成员之间对 `NativeDetector` 在 GraalVM 追踪代理下是否该返回 true 也有分歧。

## 我的解读
（解读）这是典型的“实验项目验证路线，再把引擎收进核心”。收进核心的代价是框架必须接受“封闭世界”这一新约束，并把它写进文档：动态性是 Spring 的传统卖点，这里为了启动速度和内存主动让出了一部分。值得和 Java 的 Project Leyden、各语言的提前编译取舍对照。

## 结果回顾
（待补：过一两年回来写，当初的判断对不对。）

## 相关卡片
- [[主题-把外部组件收进核心]]
- [[主题-性能与资源占用]]
- [[Spring-Framework-6-Java17-Jakarta|Spring 6 / Boot 3 的 Java 17 + Jakarta 基线]]
- [[Spring-Boot-4-modularization|Spring Boot 4 拆分自动配置大 jar]]
- [[主题-预览与实验阶段]]
- [[Spring-Boot-4-launch-script-removal|Spring Boot 4 移除内嵌启动脚本]]
- [[Spring-Boot-4-opentelemetry-starter|Spring Boot 4 的 OpenTelemetry starter]]（不推荐 agent 的理由之一是原生镜像）

## 来源
- [New AOT Engine Brings Spring Native to the Next Level（2021-12-09，Sébastien Deleuze）](https://spring.io/blog/2021/12/09/new-aot-engine-brings-spring-native-to-the-next-level) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 2
- [Initial AOT support in Spring Framework 6.0.0-M3（2022-03-22，Stéphane Nicoll）](https://spring.io/blog/2022/03/22/initial-aot-support-in-spring-framework-6-0-0-m3) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 1
- [From Spring Native to Spring Boot 3（2023-02-23，Sébastien Deleuze）](https://spring.io/blog/2023/02/23/from-spring-native-to-spring-boot-3) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 1
- [Spring Boot 3.0 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Release-Notes) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Framework 参考文档：Ahead of Time Optimizations（7.1.0 版）](https://docs.spring.io/spring-framework/reference/core/aot.html) ，来源卡 [[来源-Spring-参考文档]]，本条内容可信度 1
- [Spring Boot 参考文档：Introducing GraalVM Native Images（4.2.0 版）](https://docs.spring.io/spring-boot/reference/packaging/native-image/introducing-graalvm-native-images.html) ，来源卡 [[来源-Spring-参考文档]]，本条内容可信度 1
- [spring-boot#35682 排除自动配置导致原生镜像属性绑定失败](https://github.com/spring-projects/spring-boot/issues/35682) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 2
- [spring-framework#30511 GraalVM 追踪代理下的 AOT 检测不一致](https://github.com/spring-projects/spring-framework/issues/30511) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 2
