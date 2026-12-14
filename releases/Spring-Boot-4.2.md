---
type: 版本
project: spring
id: Spring-Boot-4.2
title: Spring Boot 4.2 版本总览
version: 4.2.0
released: 2026-11-19      # spring.io 博客 GA 公告日期；GitHub 标签 v4.2.0 显示“19 Nov 22:00”发布（页面未显示年份和时区）
sources:
  - "[[来源-Spring-Wiki-发布说明]]"
  - "[[来源-Spring-官方博客]]"
  - "[[来源-Spring-GitHub-议题]]"
rating: A2                # 抓到的 4.2 Release Notes 页面只是预览，正文由各里程碑 / RC 发布说明和 GA 标签拼成
recorded: 2026-12-14
---

# Spring Boot 4.2 版本总览

## 概况
Spring Boot 4.2.0 于 2026-11-19 发布，spring.io 博客公告由 Moritz Halbritter 署名。公告点出的重点是：通用的和面向 RabbitMQ 的 AMQP 1.0 支持；可选开启的 OpenTelemetry 语义约定等可观测性改进；LDAP（包括内嵌 LDAP 服务器）支持 SSL bundle；Cloud Native Buildpacks 支持基于镜像仓库的构建缓存，默认镜像改为 Ubuntu 26.04；可执行 jar 启动更快。同时废弃 `RestTemplate` / `TestRestTemplate` 支持和 Apache Pulsar 支持。这一版基于 Spring Framework 7.1.0。

**关于来源：** 抓取到的 Spring-Boot-4.2-Release-Notes 页面（存档时间 2026-10-23，早于 GA）只有一句“4.2 发布后提供完整发布说明”和指向 M1、M2、RC1、RC2 发布说明的链接，没有正文。下面的内容按要求取自 4.2.0-M1、-M2、-RC1、-RC2 四份发布说明、GitHub 标签 v4.2.0 和 GA 公告；最终版发布说明是否增删了条目：未核实。里程碑发布说明正文没有议题编号，只有 v4.2.0 标签页上的条目带编号。

## 主要新功能

### 消息
- **AMQP 1.0（通用）：** 基于 Qpid Proton，支持任何兼容 AMQP 1.0 的 broker（M1）。
- **AMQP 1.0（RabbitMQ）：** 带 RabbitMQ 专有功能的 AMQP 1.0 支持（M1）；AMQP 0.9 支持仍保留，见升级要注意。
- **RabbitMQ AMQP 1.0 细化：** `username` / `password` 不再默认 `guest`，没配凭据就走匿名认证；配置 `spring.amqp.rabbitmq.ssl.bundle` 时端口默认 5671；`template.exchange`、`template.routing-key` 不再默认空字符串；健康检查的键从 `rabbit` 改为 `amqprabbit`，以便和 AMQP 0.9 的检查共存（RC2）。
- **专用 KafkaAdmin：** 可以分别用 `spring.kafka.template.admin` 和 `spring.kafka.listener.admin` 给 `KafkaTemplate` 和监听容器配置专用的 `KafkaAdmin`（M2）。
- **Kafka 监听器停止：** `spring.kafka.listener.await-async-results-on-stop` 让监听器停止时等待异步结果（M2）。

### 可观测性
- **OpenTelemetry 语义约定：** 把 `management.observations.conventions` 设为 `open-telemetry` 即可开启，只包含稳定的约定；开启后 `management.observations.http.server.requests.name` 等命名属性不再生效（M2、RC2）。见 [[Spring-Boot-4-opentelemetry-starter|OpenTelemetry starter]]。
- **共享 OTLP 配置：** `management.opentelemetry.otlp` 下统一配置 endpoint、header 和压缩，各信号自己的设置优先（M2）。
- **链路 MDC 键：** `management.tracing.mdc.trace-id-key`（默认 `traceId`）和 `management.tracing.mdc.span-id-key`（默认 `spanId`）可配置（M2）。
- **JMS 健康检查：** 启动超时可用 `management.health.jms.start-timeout` 配置（M1）。
- **健康端点路径：** 额外的健康端点路径支持多段路径（M2）。

### 安全与 LDAP
- **LDAP 客户端 SSL bundle：** 自动配置的 `LdapContextSource` 支持 `spring.ldap.ssl.bundle` 和 `ldaps://` 地址，配置 bundle 后 `spring.ldap.urls` 默认 `ldaps://localhost:636`；`spring.ldap.ssl.enabled` 则使用平台默认的信任和密钥材料（M2）。
- **内嵌 LDAP：** 通过 `spring.ldap.embedded.ssl.bundle` 支持 LDAPS；使用内嵌服务器时由它来配置客户端，`spring.ldap.urls` 等客户端属性被忽略；可用 `spring.ldap.embedded.authentication-required-operation-types` 设置哪些操作需要认证（M2）。

### Web 与 HTTP
- **转发头支持细化（#52800）：** `FRAMEWORK` 策略默认使用 `X-Forwarded-*` 头，格式可用 `spring.mvc` / `spring.webflux` 下的 `forwarded-headers.header-format` 配置，且只作用于 Spring MVC 和 WebFlux；内嵌 Tomcat、Jetty、Reactor Netty 也能用属性选择头格式（M1、GA 标签）。
- **Jetty 优雅停机：** 改用 `GracefulHandle`，不再用 `StatisticsHandler`（M1）。

### 核心与配置
- **@DefaultValue 占位符：** `@DefaultValue` 支持属性占位符，在绑定时解析（M2）。
- **自定义 MessageSource：** 自动配置 `ResourceBasedMessageSourceConfigurer` Bean，把 `spring.messages.*` 属性应用到自定义的 MessageSource（M2）。
- **属性迁移器：** `spring-boot-properties-migrator` 新增一个属性，遇到错误或警告时让应用启动失败（RC1）。
- **重试全局超时：** `RetryPolicySettings` 可设置全局超时（M1）。
- **ApplicationHome / ApplicationTemp：** 提供 `java.nio.file.Path` 形式的访问（M1）。
- **可执行 jar 启动更快：** GA 公告列出；里程碑发布说明里没有对应条目，具体做法未核实。

### 构建与镜像
- **基于镜像的 Buildpacks 构建缓存：** 构建缓存可以发布到容器镜像仓库并从中恢复，CI 机器可以共享预热的缓存；可在 Gradle 和 Maven 插件里配置；`buildWorkspace` 和 `launchCache` 仍只支持本地缓存（M1）。
- **默认 builder 改为 Ubuntu Resolute：** 默认 builder 从 `builder-noble-java-tiny` 换成 `paketobuildpacks/ubuntu-resolute-builder`，镜像从 Ubuntu 24.04 换到 26.04（RC1）。
- **运行镜像兼容性检查：** 不再比较已废弃的 stack ID，改为比较 `io.buildpacks.base.distro.` 标签里的系统发行版，名字或版本不一致时打警告（RC1）。
- **SBOM 命令：** tools jar 模式新增 `sbom` 命令，打印和导出 uber jar / war 里打包的 SBOM（M2）。
- **hibernate-maven-plugin：** 加入插件管理，用 `spring-boot-starter-parent` 时可省略版本号（M1）。

## 其他重要变化

### 基线
- **Java / Kotlin / Jakarta EE 最低要求：** M1 发布说明有“Minimum Requirements Changes”标题但内容为空，其余几份没有这一节，GA 公告也没有写基线。是否有变化：未核实。
- **Spring Framework：** 7.1.0（#52701）。RestTemplate 的废弃就出自 Framework 7.1，见 [[Spring-Boot-4.2-resttemplate-deprecation|RestTemplate 废弃]]。
- **Kotlin：** M2 时升到 2.4.20；GA 时的版本：未核实。

### Spring 项目依赖升级（GA 标签 v4.2.0）
- Spring Framework 7.1.0（#52701）、Spring Security 7.2.0（#52708）、Spring Data 2026.1.0（#52700）、Spring Batch 6.1.0（#52699）、Spring Integration 7.2.0（#52704）、Spring AMQP 4.2.0（#52698）、Spring Kafka 4.2.0（#52705）、Spring Session 4.2.0（#52709）、Spring GraphQL 2.1.0（#52702）、Spring HATEOAS 3.2.0（#52703）、Spring LDAP 4.2.0（#52706）、Spring REST Docs 4.1.0（#52707）、Spring WS 5.1.0（#52710）。
- Micrometer 1.18.0（#52695）、Micrometer Tracing 1.8.0（#52696）、Reactor 2026.0.0（#52697）。

### 主要第三方依赖升级
- **GA 标签列出的：** Hibernate 7.4.15.Final（#52746）、Jetty 12.1.15（#52747）、OpenTelemetry 1.68.0（#52765）、Elasticsearch Client 9.5.6（#52713）、Couchbase Client 3.13.1（#52805）、RabbitMQ Client 5.37.1（#52714）、RabbitMQ AMQP Client 1.7.0（#52715）、Thymeleaf 3.1.7（#52792）、Thymeleaf Extras SpringSecurity 3.1.7（#52793）。
- **RC2 列出的：** Jackson 3 BOM 3.1.8、Jackson 2 BOM 2.21.8、Netty 4.2.20.Final、AspectJ 1.9.27、Byte Buddy 1.18.17、MariaDB 3.5.11、MySQL 26.10.0、Infinispan 16.3.1、Native Build Tools 1.1.18。
- **M1 / M2 列出的：** JUnit Jupiter 6.1.3、Kotlin 2.4.20、Kotlin Coroutines 1.11.0、Groovy 5.1.2、Flyway 12.11.0、HikariCP 7.1.0、H2 2.5.250、MongoDB 5.11.1、Neo4j Java Driver 6.2.1、Hazelcast 5.7.0、Jedis 8.0.0、Lettuce 7.7.0、Artemis 2.57.0、ActiveMQ 6.3.1（RC2 时为 6.3.3）、Qpid ProtonJ2 1.3.0、Logback 1.6.1、Log4j2 2.26.1、HtmlUnit 5.5.0、Selenium 4.49.0、Json Path 3.0.0、GraphQL Java 26.1。这些是里程碑时的版本，GA 时是否又升级：未核实。
- RC1 发布说明的依赖升级一节只写了“TBD”。

### 默认行为变化
- `server.tomcat.servlet.use-relative-redirects` 默认改为 `true`（M2）。
- 活跃 Observation 不再默认配置 LongTaskTimer，要保留就设 `management.metrics.observations.include-active-long-task-timer=true`（M2）。
- `spring-boot-micrometer-metrics-test` 默认不再把 `MeterRegistry` Bean 加进全局注册表，恢复旧行为用 `@AutoConfigureMetrics(useGlobalRegistry = true)` 或 `management.metrics.use-global-registry=true`（M1）。
- `server.forward-headers-strategy=native` 或 WebFlux 用 `framework` 时，默认不再使用 `X-Forwarded-Prefix`（RC2）。
- 配置属性里的 Set 和 Map 绑定后保持配置时的顺序（M1）。

## 弃用与移除

### 弃用
- **RestTemplate / TestRestTemplate 支持：** `RestTemplateAutoConfiguration`、`RestTemplateBuilder`、`RestTemplateCustomizer`、`MockRestServiceServerAutoConfiguration` 等一组类型废弃，`TestRestTemplate` 也废弃；改用 `RestClient.Builder`、`RestClientCustomizer` 和 `RestTestClient`（`@AutoConfigureRestTestClient`）（M1）。见 [[Spring-Boot-4.2-resttemplate-deprecation|RestTemplate 废弃]]。
- **Apache Pulsar 支持（#52752）：** 废弃。GA 公告的说法是“following its move to the Apache Software Foundation”，没有说明迁走的是什么（Pulsar 本身早已是 Apache 项目，指的可能是 Spring for Apache Pulsar 项目），未核实。
- **Micrometer JVM 约定类：** `JvmMemoryMeterConventions`、`JvmThreadMeterConventions`、`JvmClassLoadingMeterConventions`、`JvmCpuMeterConventions` 废弃，换成按单个指标拆分的约定类（M2）。
- **`server.tomcat.use-relative-redirects`：** 废弃，改为 `server.tomcat.servlet.use-relative-redirects`（M2）。
- **KafkaProperties 的 `buildProperties` 方法：** 废弃，改用 `KafkaConfigBuilder`（M2）。

### 移除
- **4.1 中废弃的类、方法和属性：** 全部移除，发布说明没有逐项列出（M1）。
- **`management.metrics.observations.ignored-meters`：** 移除（M2）。
- **Janino 依赖管理：** 移除，其他地方用到 Janino 要自己管理版本（M2）。
- **LDAP 客户端的 SSL bundle 重新加载：** 不再支持（RC2）。

## 升级要注意
- 先检查代码里是否还在用 4.1 中废弃的 API。
- 用 `RestTemplate` 的应用开始迁到 `RestClient.Builder`，`RestTemplateCustomizer` 换成 `RestClientCustomizer`，用 `MockRestServiceServer` 的测试改为配置 `RestClient.Builder`，`TestRestTemplate` 换成 `RestTestClient`。见 [[Spring-Boot-4.2-resttemplate-deprecation|RestTemplate 废弃]]。
- AMQP：要继续用 AMQP 0.9 就迁到 `spring-boot-starter-rabbitmq`；要用 AMQP 1.0 就用 `spring-boot-starter-amqp-rabbitmq`。
- 转发头：`FRAMEWORK` 策略的默认头格式和作用范围变了（只作用于 MVC 和 WebFlux）；依赖 `X-Forwarded-Prefix` 的要用 `use-forwarded-prefix` 属性重新打开。
- Tomcat 的 Servlet 专用属性（`additional-tld-skip-patterns`、`redirect-context-root`、`use-relative-redirects`）移到 `server.tomcat.servlet` 下；相对重定向默认开启，要旧行为就设为 `false`。
- 开启 `spring.ldap.embedded.ssl.enabled` 时必须同时设置 `spring.ldap.embedded.ssl.bundle`。
- gRPC、LDAP 客户端或内嵌 LDAP 服务器、OTLP 链路 / 日志导出器使用带 options 的 SSL bundle 时，应用会启动失败。
- Micrometer：同时存在某个已废弃的 JVM 约定类和它的替代类时，应用启动失败。
- Redis 的 database 设置现在也作用于主从连接，以前总是用 0 号库；要保持 0 就删掉该属性或设为 0。
- Buildpacks：默认运行镜像 `ubuntu-resolute-run-tiny` 没有 shell；builder 不再固定运行镜像版本，要可复现就同时设置 `builder` 和 `runImage`；想保持旧 builder 就把 `builder` 设为 `paketobuildpacks/builder-noble-java-tiny`。
- 用 Janino（比如 Logback 条件配置）的项目要自己写版本号。
- 用 Pulsar 的项目注意该支持已废弃。

## 有决策卡的
- [[Spring-Boot-4.2-resttemplate-deprecation|Spring Framework 7.1 和 Spring Boot 4.2 正式废弃 RestTemplate，阻塞式 HTTP 调用统一改用 RestClient，计划在 Framework 8 移除]]
- [[Spring-Boot-4-opentelemetry-starter|Spring Boot 4 推出自己的 spring-boot-starter-opentelemetry，用 Micrometer 埋点加 OTLP 协议接入 OpenTelemetry，而不是推荐 OTel 的 Java agent 或其官方 starter]]

## 相关卡片
- 上一版：[[Spring-Boot-4.1|Spring Boot 4.1 版本总览]]
- 下一版：还没有（截至 2026-12-14）

## 来源
- [Spring Boot 4.2 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.2-Release-Notes)（抓到的是 GA 前的预览页，只有里程碑链接），来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 2
- [Spring Boot 4.2.0-M1 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.2.0-M1-Release-Notes)，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 2
- [Spring Boot 4.2.0-M2 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.2.0-M2-Release-Notes)，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 2
- [Spring Boot 4.2.0-RC1 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.2.0-RC1-Release-Notes)，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 2
- [Spring Boot 4.2.0-RC2 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.2.0-RC2-Release-Notes)，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 2
- [Spring Boot 4.2.0 available now](https://spring.io/blog/2026/11/19/spring-boot-4-2-0-available-now)（spring.io 博客，2026-11-19，Moritz Halbritter），来源卡 [[来源-Spring-官方博客]]，本条内容可信度 1
- [GitHub 发布标签 v4.2.0](https://github.com/spring-projects/spring-boot/releases/tag/v4.2.0)（显示 11 月 19 日 22:00 发布，列出 GA 阶段的新功能和依赖升级），来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 1
