---
type: 决策
project: spring
id: Spring-Boot-virtual-threads-opt-in
title: Spring Boot 3.2 支持虚拟线程，但要用户用 spring.threads.virtual.enabled 主动打开
status: 已实现
proposed: 2023-07
decided: 2023-11
versions: "Spring Boot 3.2.0-M1（2023-07）引入，3.2.0（2023-11-23）GA；到 Boot 4.2.0 仍默认关闭"
topics:
  - "[[主题-并发模型]]"
  - "[[主题-默认值与用户选择]]"
  - "[[主题-性能与资源占用]]"
sources:
  - "[[来源-Spring-Wiki-发布说明]]"
  - "[[来源-Spring-参考文档]]"
  - "[[来源-Spring-官方博客]]"
  - "[[来源-Spring-GitHub-议题]]"
rating: A1
recorded: 2026-12-14
review_after: 2027-12
---

# Spring Boot 3.2 支持虚拟线程，但要用户用 spring.threads.virtual.enabled 主动打开

## 问题
Java 21 正式提供虚拟线程（JEP 444）。Spring 的阻塞式代码（Servlet 请求处理、`@Async`、调度任务）原本跑在固定大小的线程池上，I/O 多的应用很容易被线程数卡住。Spring 要决定：怎样让用户用上虚拟线程，以及要不要默认开启。

## 考虑过的方案
- **引入新的编程模型：** 2022 年 Mark Paluch 的文章明确说 Spring 不打算这样做，而是通过配置执行器（executor）接入。
- **在 Java 21 上自动开启：** 来源里没有看到被正式讨论或否决的记录。
- **一个总开关、默认关闭：** 被采纳。

## 最终选择
在 Java 21+ 上设 `spring.threads.virtual.enabled=true` 后：Tomcat、Jetty 用虚拟线程处理请求；`applicationTaskExecutor` 变成基于虚拟线程的 `SimpleAsyncTaskExecutor`，覆盖 `@Async`、MVC 异步和 WebFlux 阻塞执行；`taskScheduler` 变成 `SimpleAsyncTaskScheduler`；RabbitMQ、Kafka 监听器等也跟着切换。同时新增 `spring.main.keep-alive`。Boot 4.0 又让基于 JDK `HttpClient` 的自动配置 HTTP 客户端跟随这个开关。当前 4.2.0 文档仍要求手动开启，并“强烈建议” Java 24 以上。

## 理由
官方没有一句话写明“为什么不默认开”，但文档把开关前的注意事项列得很清楚，可以看出顾虑：
- 有的应用会因为“被钉住的虚拟线程”（pinning）吞吐反而下降，建议先读 Oracle 文档并用 JFR 或 `jcmd` 检测。
- 开启后，配置线程池的属性全部失效。
- 虚拟线程是守护线程，如果靠 `@Scheduled` 维持进程，JVM 可能直接退出，所以要配 `spring.main.keep-alive=true`。
- 2022 年的文章建议用户针对自己的负载做基准测试，并指出收益主要来自 I/O 密集、尚未异步化的应用。

## 反对意见与代价
- 有用户（spring-boot#38883，2023-12）认为一个全局开关会鼓励“到处打开”，而 Spring 并不能完全正确地配合虚拟线程：他在 `spring-boot-starter-mail` 上用 JFR 看到三次发送有 59 次 pinning，单次被钉 100–900 毫秒。他要求红字警告和更细粒度的控制注解。
- 维护者 philwebb 的回应：细粒度控制另开 Framework 议题跟踪；Boot 文档不应为一个新 JDK 特性“无限膨胀”，同意加一般性警告，但标红“有点过头”，改为链接 Oracle 文档。议题标题从“虚拟线程的潜在风险”改成“补充虚拟线程限制的文档”，在 3.2.2 完成。
- 代价是用户要自己判断依赖库是否在 `synchronized` 里做阻塞 I/O。

## 我的解读
（解读）Spring 选择“提供开关、不替你决定”，把 JDK 层面的不成熟（pinning 在 Java 24 的 JEP 491 才大幅缓解）挡在默认值之外。一个全局开关而非逐个组件开关，是为了易用；代价是用户无法局部启用。这正好可以和 Java 自身对虚拟线程的定位对照：JDK 提供能力，框架决定默认值。

## 结果回顾
（待补：过一两年回来写，当初的判断对不对。比如 Java 25 成为主流后，Spring 会不会改为默认开启。）

## 相关卡片
- [[主题-并发模型]]
- [[主题-默认值与用户选择]]
- [[主题-性能与资源占用]]
- [[JEP-444]]
- [[Spring-Framework-7-core-resilience|Spring Framework 7 把重试和并发限流收进核心]]

## 来源
- [Spring Boot 3.2 Release Notes：Virtual Threads 一节](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.2-Release-Notes) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot 3.2.0-M1 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.2.0-M1-Release-Notes) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot 3.2.0 available now（2023-11-23）](https://spring.io/blog/2023/11/23/spring-boot-3-2-0-available-now/) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 1（只核对了标题和日期）
- [Spring Boot 4.0 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Release-Notes) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot 参考文档：SpringApplication / Virtual threads（4.2.0 版）](https://docs.spring.io/spring-boot/reference/features/spring-application.html) ，来源卡 [[来源-Spring-参考文档]]，本条内容可信度 1
- [Embracing Virtual Threads（2022-10-11，Mark Paluch）](https://spring.io/blog/2022/10/11/embracing-virtual-threads) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 2
- [spring-boot#38883 Document virtual threads limitations](https://github.com/spring-projects/spring-boot/issues/38883) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 2
