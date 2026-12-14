---
type: 决策
project: spring
id: Spring-Framework-7-core-resilience
title: Spring Framework 7 把精简后的重试和并发限流收进核心，独立的 Spring Retry 项目随之归档
status: 已实现
proposed: 2025-06
decided: 2025-11
versions: "Framework 7.0.0-M6（2025-06）把重试并入 spring-core；7.0（2025-11-13 GA）提供 @Retryable、@ConcurrencyLimit、RetryTemplate；7.1 文档延续；Spring Retry 仓库已归档"
topics:
  - "[[主题-把外部组件收进核心]]"
  - "[[主题-并发模型]]"
sources:
  - "[[来源-Spring-官方博客]]"
  - "[[来源-Spring-Wiki-发布说明]]"
  - "[[来源-Spring-参考文档]]"
  - "[[来源-Spring-GitHub-议题]]"
rating: A1
recorded: 2026-12-14
review_after: 2027-06
---

# Spring Framework 7 把精简后的重试和并发限流收进核心，独立的 Spring Retry 项目随之归档

## 问题
Spring 社区长期依赖独立的 Spring Retry 项目做重试，Spring Batch、Integration、Kafka 等项目都把它当依赖。另一方面，虚拟线程没有线程池上限，原来靠线程池大小顺带实现的“同时最多 N 个调用”消失了，需要一个显式的并发限流手段；此前只能用 `SimpleAsyncTaskExecutor` 的 `concurrencyLimit` 或很老的 `ConcurrencyThrottleInterceptor`。

## 考虑过的方案
来源没有列出正式比较过的方案，只能看到：
- **继续依赖 Spring Retry：** 最终放弃。
- **把 Spring Retry 原样搬进框架：** 没有这样做，官方说是“修剪并重新审视 API”后才合入。
- **在框架底层提供最小的重试和限流：** 被采纳。熔断器等更完整的韧性功能没有放进来，参考文档只在侧栏指向 Spring Cloud Circuit Breaker。

## 最终选择
重试位于 `spring-core` 的 `org.springframework.core.retry`（`RetryTemplate`、`RetryPolicy`、`RetryListener`），声明式的 `@Retryable` 和 `@ConcurrencyLimit` 在 `spring-context`，用 `@EnableResilientMethods` 开启，基于代理生效。`@Retryable` 默认对任何异常重试 3 次、间隔 1 秒，支持退避、抖动，也支持返回 Reactor 类型的方法。据 2025-09 的博客，Boot、Batch、Integration、AMQP、Kafka、Pulsar 已开始改用新实现（Batch 并未完全去掉旧依赖，见下文），Spring Retry 的 README 写明它已被 Framework 7 取代并归档。

## 理由
- 把重试放在整个 Spring 组合的最底层，所有项目共用一套，不再各自依赖外部库。
- 设计上借鉴 Spring Retry，但只保留最常用的部分。
- `@ConcurrencyLimit` 被明确定位为虚拟线程时代的补位：`@ConcurrencyLimit(1)` 相当于给 bean 加锁。

## 反对意见与代价
- 语义变了：Spring Retry 的 `maxAttempts` 包含首次调用，新实现只计重试次数（当前 7.1 文档里参数名为 `maxRetries`，总尝试次数 = 1 + maxRetries），迁移时要调整。
- 功能比 Spring Retry 少，议题里很快出现补齐请求：例如按异常的 cause 匹配（Spring Retry 有 `traversingCauses()`，#35583，7.0.0-RC1 关闭）；让 `@Retryable` 也调用 `RetryListener` bean（#35526，被并入 #35382）。
- 默认“任何异常都重试”可能重试注定失败的错误，官方建议收窄异常类型。
- 下游迁移并不轻松：Spring Batch 仍在用 Spring Retry 的 `classify` API，去掉依赖涉及容错相关的 API 变化，被推迟到 Batch 7，届时要把 `classify` 代码复制进 Batch。

## 我的解读
（解读）这是“把外部小项目收编进核心并刻意缩小范围”的例子：Spring 只吸收了重试和限流这两个最基础、最被依赖的能力，把熔断留给专门的库，避免核心变成一个韧性框架。收编的同时顺手改了 `maxAttempts` 的语义，说明团队愿意借机修正旧 API 的不直观之处，代价由迁移者承担。

## 结果回顾
（待补：过一两年回来写，当初的判断对不对。比如功能补齐的速度、Batch 7 的迁移结果。）

## 相关卡片
- [[主题-把外部组件收进核心]]
- [[主题-并发模型]]
- [[JEP-444]]
- [[Spring-Boot-virtual-threads-opt-in|Spring Boot 3.2 的虚拟线程默认关闭]]
- [[Spring-AOT-native-in-core|Spring 把 AOT 和原生镜像支持收进核心]]

## 来源
- [Spring Framework 7.0.0-M6 available now（2025-06-12，Brian Clozel）](https://spring.io/blog/2025/06/12/spring-framework-7-0-0-M6-available-now) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 1
- [Core Spring Resilience Features: @ConcurrencyLimit, @Retryable, and RetryTemplate（2025-09-09，Sam Brannen）](https://spring.io/blog/2025/09/09/core-spring-resilience-features/) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 1
- [Spring Framework 7.0 Release Notes](https://github.com/spring-projects/spring-framework/wiki/Spring-Framework-7.0-Release-Notes) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Framework 参考文档：Resilience Features（7.1.0 版）](https://docs.spring.io/spring-framework/reference/core/resilience.html) ，来源卡 [[来源-Spring-参考文档]]，本条内容可信度 1
- [spring-projects/spring-retry 仓库 README（已归档）](https://github.com/spring-projects/spring-retry) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 1
- [spring-framework#35583 Match against exception causes in @Retryable and RetryPolicy](https://github.com/spring-projects/spring-framework/issues/35583) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 2
- [spring-framework#35526 SimpleRetryInterceptor could use RetryListener beans](https://github.com/spring-projects/spring-framework/issues/35526) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 2
- [spring-batch#4868 Remove dependency to Spring Retry](https://github.com/spring-projects/spring-batch/issues/4868) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 2
