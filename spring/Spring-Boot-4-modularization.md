---
type: 决策
project: spring
id: Spring-Boot-4-modularization
title: Spring Boot 4 把单个 spring-boot-autoconfigure 大 jar 拆成按技术划分的模块，并用 classic starter 过渡
status: 已实现
proposed: 2025-03
decided: 2025-11
versions: "Spring Boot 4.0.0（2025-11-20 GA）起；spring-boot-starter-classic / spring-boot-starter-test-classic 作为过渡"
topics:
  - "[[主题-向后兼容与破坏性变更]]"
  - "[[主题-性能与资源占用]]"
  - "[[主题-默认值与用户选择]]"
sources:
  - "[[来源-Spring-官方博客]]"
  - "[[来源-Spring-Wiki-发布说明]]"
  - "[[来源-Spring-GitHub-议题]]"
rating: A1
recorded: 2026-12-14
review_after: 2027-12
---

# Spring Boot 4 把单个 spring-boot-autoconfigure 大 jar 拆成按技术划分的模块，并用 classic starter 过渡

## 问题
Boot 1.0（2014）的 `spring-boot-autoconfigure` 只有 182 KiB，到 3.5 已涨到 2 MiB。每支持一项新技术，这个 jar 就再大一点，而对任何一个具体应用来说，大部分类都用不上。IDE 会给出一大堆无关的类和配置属性补全；“有某个 jar 就自动配置”的机制也带来意外：比如只想用 `WebClient`，却连带触发服务端 Web 自动配置，得手动设 `WebApplicationType.NONE`。

## 考虑过的方案
官方博客没有讨论模块化以外的替代方案。能看到的是两种迁移路径：
- **一步到位改用细粒度模块和 starter：** 推荐的终点。
- **先用 classic starter 原样升级：** 它包含所有模块但不带传递依赖，帮团队先升到 4.0、再慢慢迁移，官方建议最终要离开。

## 最终选择
每项技术一个模块，包名为 `org.springframework.boot.<模块>`，测试支持放进对应的测试模块（如 `spring-boot-data-jdbc-test`），每个 starter 也有对应的测试 starter。原来“有 jar 就生效”的技术现在要加自己的 starter（如 Flyway 要 `spring-boot-starter-flyway`）；`web` starter 改名 `webmvc`；HTTP 客户端分成 `spring-boot-starter-restclient` 和 `spring-boot-starter-webclient`。从 Wiki 的 “Restructuring” 页可以看到，2025-03 时团队已在按固定步骤把代码从旧的 `spring-boot-autoconfigure-all` 迁到新模块。

## 理由
- 可维护性：模块边界被强制，每个领域更容易理解，IDE 只显示相关内容。
- 更小的体积：只引入需要的模块，减少类路径开销、启动扫描和磁盘占用。
- 意图更清楚，减少意外的自动配置。
- 新用法：可以只用 Micrometer 指标而不拉进整套 Actuator，这在 Boot 3 很难做到。

## 反对意见与代价
- 多数应用只需改构建文件和一些 import，但自动配置支持类的包名变了，自定义 starter 和共享库都要重新审视；官方强烈不建议一个构件同时支持 Boot 3 和 4。
- 回归在议题里出现：有用户把 Kafka 示例从 3.5.9 升到 4.0.1 后，`spring-boot-starter-kafka` 不再带来事务相关的自动配置，事务悄悄失效。维护者 wilkinsona 起初认为不需要额外依赖，后来确认是回归，认为 `spring-boot-kafka` 应像 spring-kafka 暴露 `spring-tx` 那样暴露 `spring-boot-transaction`。
- 文档也要跟着改：有议题指出“自己写 starter”一节仍用旧的 autoconfigure 命名，需要重写。

## 我的解读
（解读）这是“单体便利”和“按需组合”的典型取舍。Spring 用 classic starter 给了一个可回退的默认值，把破坏性拆成“能先升级、后整理”两步。真正的成本藏在依赖传递关系里：拆分后谁该把谁暴露为 API 依赖，只能靠用户踩坑来发现。可以和 Java 平台的 JPMS 模块化、其他框架拆分“全家桶”时的做法对照。

## 结果回顾
（待补：过一两年回来写，当初的判断对不对。比如 classic starter 什么时候被移除。）

## 相关卡片
- [[主题-向后兼容与破坏性变更]]
- [[主题-性能与资源占用]]
- [[主题-默认值与用户选择]]
- [[Spring-AOT-native-in-core|Spring 把 AOT 和原生镜像支持收进核心]]
- [[Spring-Framework-7-JSpecify|Spring Framework 7 改用 JSpecify]]
- [[Spring-Boot-4-opentelemetry-starter|Spring Boot 4 的 OpenTelemetry starter]]（模块化后“该由哪个模块带进来”的又一个例子）

## 来源
- [Modularizing Spring Boot（2025-10-28，The Spring Boot Team）](https://spring.io/blog/2025/10/28/modularizing-spring-boot) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 1
- [Spring Boot 4.0 Migration Guide：Module Dependencies / Classic Starters](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot Wiki：Restructuring（2025-03-19 编辑）](https://github.com/spring-projects/spring-boot/wiki/Restructuring) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 2
- [The state of HTTP clients in Spring（2025-09-30，Brian Clozel，提到新的 HTTP 客户端 starter）](https://spring.io/blog/2025/09/30/the-state-of-http-clients-in-spring) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 1
- [spring-boot#48880 Boot 4 下 spring-boot-starter-kafka 缺少事务自动配置](https://github.com/spring-projects/spring-boot/issues/48880) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 2
- [spring-boot#48317 Review "Creating Your Own Starter"](https://github.com/spring-projects/spring-boot/issues/48317) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 2
