---
type: 决策
project: spring
id: Spring-Framework-7-JSpecify-28797
title: Spring Framework 7 改用 JSpecify 声明空值安全，废弃自家基于 JSR 305 的空值注解
status: 已实现
proposed: 未核实（议题 #28797 的开启日期没能从页面读到）
decided: 2025-01
versions: "Framework 7.0.0-M1（2025-01）首批迁移；Framework 7.0（2025-11-13 GA）、Boot 4.0（2025-11-20）及同期的 Data 4、Security 7 等随之发布；org.springframework.lang 注解自 7.0 起废弃"
topics:
  - "[[主题-错误处理与空值]]"
  - "[[主题-泛型与类型系统]]"
  - "[[主题-向后兼容与破坏性变更]]"
sources:
  - "[[来源-Spring-GitHub-议题]]"
  - "[[来源-Spring-官方博客]]"
  - "[[来源-Spring-参考文档]]"
  - "[[来源-Spring-Wiki-发布说明]]"
rating: A1
recorded: 2026-12-14
review_after: 2027-12
---

# Spring Framework 7 改用 JSpecify 声明空值安全，废弃自家基于 JSR 305 的空值注解

## 问题
Java 的类型系统不表达“能不能为 null”，开发者只能翻 Javadoc 或源码，`NullPointerException` 常常到生产环境才暴露。Spring 从 5.0（2017）起用 `org.springframework.lang` 里的 `@Nullable`、`@NonNullApi` 等注解，它们借用的是一个“沉睡但广泛使用”的 JSR 305。官方自己承认这套方案因技术限制、地位不明、缺少正式规范而“远非完美”：它只能标在字段、参数、返回值上，管不到泛型、数组元素和可变参数；JSR 305 还会在 JPMS 下造成拆分包（split package）问题。

## 考虑过的方案
- **保留 JSR 305 注解：** 因上述缺陷放弃。
- **给 Spring 注解加 JSpecify 元注解，两套并存：** 早期计划，但 JSpecify 不提供这种元注解，于是作罢。
- **用 `Optional<T>`：** 官方认为在 Valhalla 值类型到来前有运行时开销，增加 API 复杂度，不适合参数，还会破坏现有签名。
- **等 JDK 原生的可空类型：** 相关 JEP 仍在提案阶段，时间线和目标都不同。
- **直接用 JSpecify，废弃 Spring 自己的注解：** 被采纳。

## 最终选择
7.0 全部代码改用 JSpecify：包级别 `@NullMarked` 默认非空，只对例外标 `@Nullable`（类型使用注解），并在构建中用 NullAway 检查一致性。旧注解在 7.0 废弃。Boot 4.0 以及 Data、Security、Batch、Kafka 等十几个项目和 Micrometer、Reactor 同步提供空值安全 API；Spring AI、Spring Session、多数 Spring Cloud 当时还没覆盖。

## 理由
JSpecify 由 Google 牵头，JetBrains、Oracle、Uber、VMware/Broadcom 等共同制定，有正式规范、不绑定某个检查工具、依赖坐标唯一、无拆分包问题，能精确描述泛型、数组和可变参数的空值。Kotlin 2 会自动把 JSpecify 注解翻译成 Kotlin 的可空类型，平台类型消失。团队还认为，有了构建期的 NullAway 检查，将来切换到 JDK 原生方案会更容易。

## 反对意见与代价
- 议题里没人反对迁移本身。xenoterracide 指出 JSpecify 1.0 不覆盖延迟初始化字段，对 JPA 这类场景不是完整方案，并关心推断能否支持。
- 迁移不是简单换 import：数组要从 `@Nullable Object[]` 改写成 `Object @Nullable []`，字段和返回值的注解位置要挪到类型旁边；JSpecify 注解在方法覆盖时不继承。
- Actuator 端点参数不再认 `org.springframework.lang.Nullable`，必须换成 JSpecify。
- 应用自己开启检查后会暴露大量需要显式处理的空值；未加注解的第三方库仍在检查之外。

## 我的解读
（解读）Spring 主动放弃自己的注解，去加入一个跨公司标准，用一次破坏性变更换来生态统一和 Kotlin 互操作。它把“等 JDK 原生支持”和“现在就要”之间的空档用一个社区标准填上。这与各语言把空值写进类型系统（Kotlin、C# 可空引用类型）是同一方向，只是 Java 生态只能靠注解加外部检查器。

## 结果回顾
（待补：过一两年回来写，当初的判断对不对。比如 JDK 的可空类型 JEP 落地后，Spring 如何迁移。）

## 相关卡片
- [[主题-错误处理与空值]]
- [[主题-泛型与类型系统]]
- [[主题-向后兼容与破坏性变更]]
- [[Spring-Boot-4-modularization|Spring Boot 4 拆分自动配置大 jar]]

## 来源
- [spring-framework#28797 Migrate to JSpecify annotations for nullability constraints](https://github.com/spring-projects/spring-framework/issues/28797) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 1
- [spring-framework#32475 Refine null-safety with NullAway build-time checks（6.2 M1）](https://github.com/spring-projects/spring-framework/issues/32475) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 2
- [Spring Framework 7.0.0-M1 Available Now（2025-01-23，Brian Clozel）](https://spring.io/blog/2025/01/23/spring-framework-7-0-0-M1-available-now) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 1
- [Null Safety in Spring applications with JSpecify and NullAway（2025-03-10，Sébastien Deleuze）](https://spring.io/blog/2025/03/10/null-safety-in-spring-apps-with-jspecify-and-null-away/) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 2
- [Null-safe applications with Spring Boot 4（2025-11-12，Sébastien Deleuze）](https://spring.io/blog/2025/11/12/null-safe-applications-with-spring-boot-4/) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 1
- [Spring Framework 参考文档：Null-safety（7.0 版）](https://docs.spring.io/spring-framework/reference/7.0/core/null-safety.html) ，来源卡 [[来源-Spring-参考文档]]，本条内容可信度 1
- [Spring Framework 7.0 Release Notes](https://github.com/spring-projects/spring-framework/wiki/Spring-Framework-7.0-Release-Notes) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot 4.0 Migration Guide（Actuator 的 Nullable 变更）](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
