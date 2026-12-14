---
type: 版本
project: spring
id: Spring-Boot-4.1
title: Spring Boot 4.1 版本总览
version: 4.1.0
released: 2026-06-10      # spring.io 博客 GA 公告日期；GitHub 标签 v4.1.0 显示“10 Jun”发布（页面未显示年份）
sources:
  - "[[来源-Spring-Wiki-发布说明]]"
  - "[[来源-Spring-官方博客]]"
  - "[[来源-Spring-GitHub-议题]]"
rating: A1
recorded: 2026-12-14
---

# Spring Boot 4.1 版本总览

## 概况
Spring Boot 4.1.0 于 2026-06-10 发布，spring.io 博客公告由 Andy Wilkinson 署名，并包含 4.0.7 的全部修复。公告点出的重点是：Spring gRPC 支持、更新后的 Jackson 配置属性和定制方式、用 `InetAddressFilter` 缓解 HTTP 客户端的 SSRF、OpenTelemetry 等一批可观测性改进，以及 Log4j 的日志文件滚动。这一版仍基于 Spring Framework 7.0.x，并恢复了 4.0 去掉的 Spock 集成。

Wiki 发布说明正文没有给出 GitHub 议题编号，下面的条目都没有编号。

## 主要新功能

### gRPC
- **Spring gRPC：** 支持 gRPC 服务端和客户端，可独立运行（基于 Netty），也可基于 Servlet 走 HTTP/2。

### JSON
- **Jackson 读写特性：** 常用的读写特性可用 `spring.jackson.read.*`、`spring.jackson.write.*` 配置，mapper 使用由 Bean 支撑的 `HandlerInstantiator`。见 [[Spring-Boot-4-jackson-3|Jackson 3]]。
- **Jackson factory：** 新增 `spring.jackson.factory` 属性，以及 JSON、CBOR、XML 的 factory builder 定制器。

### HTTP 客户端与 Web
- **Cookie 处理：** `TestRestTemplate` 新增 `withCookieHandling`，`RestTemplateBuilder`、`HttpClientSettings` 支持 cookie 设置，新属性 `spring.http.clients.cookie-handling`。
- **SSRF 缓解：** `InetAddressFilter` 可以拦截阻塞式和响应式客户端发往特定地址的请求。
- **响应压缩：** `server.compression.additional-mime-types` 可追加可压缩的响应类型。
- **WebFlux HTML 转义：** `spring.webflux.default-html-escape` 设置全局 HTML 转义。
- **Mustache：** 统一使用 `Charset`。

### 可观测性
- **@Async 上下文传播：** 观测上下文传到 `@Async` 方法。
- **观测约定：** Kafka 和 Rabbit 的观测约定自动应用；JVM 指标约定作用于自动配置的 JVM 指标。
- **OpenTelemetry 开关与 SDK 属性：** `management.opentelemetry.enabled` 可关闭 SDK（换成空实现）；新增批量日志处理器、采样器、span / 日志上限等属性。见 [[Spring-Boot-4-opentelemetry-starter|OpenTelemetry starter]]。
- **OTLP：** `OtlpRegistry` 支持 exemplar，OTLP 导出器支持 SSL bundle，指标可用 `management.otlp.metrics.export.compression-mode` 压缩，`publishMaxGaugeForHistograms` 可配置。
- **OpenTelemetry 环境变量：** 读取大部分标准 OTel 环境变量，映射成 Spring Boot 属性。
- **OTLP 日志导出器：** 新增 OTLP HTTP 和 gRPC 日志记录导出器 builder 的定制器。
- **Exemplar 过滤：** `management.tracing.exemplars.filter` 更细地选择 exemplar。
- **证书指标：** 信任库证书的过期时间作为指标暴露。

### 消息
- **RabbitMQ Streams SSL：** 用 `spring.rabbitmq.stream.ssl.*` 自动配置 SSL，Docker Compose 和 Testcontainers 也支持。
- **RabbitMQ Streams 服务连接：** Testcontainers（`RabbitStreamConnectionDetails`）和 Docker Compose（启用 `rabbitmq_stream` 插件）支持服务连接。
- **JMS：** 新增 `SimpleJmsMessageListener` 的 configurer，与已有的监听容器工厂 configurer 对应。
- **Redis 监听器：** 自动配置 `@RedisListener` 端点、默认容器和 `spring.data.redis.listener.*` 选项，starter 会带上 `spring-messaging`。
- **KafkaTemplate：** 可配置 `closeTimeout` 和 `allowNonTransactional`。

### 数据
- **Spring Batch MongoDB：** 新增自动配置和 `spring-boot-batch-data-mongo` starter，可选初始化 schema。
- **延迟获取 JDBC 连接：** `spring.datasource.connection-fetch=lazy` 用 `LazyConnectionDataSourceProxy` 包装连接池。
- **JPA 后台启动：** `spring.jpa.bootstrap` 可开启异步后台启动。
- **EntityManagerFactoryBuilder：** 可以添加 `PersistenceUnitPostProcessor`。
- **Spring Data REST：** 新属性 `spring.data.rest.return-body-on-delete`。

### 安全
- **OAuth2 资源服务器：** 可以用 SpEL 表达式从 JWT 提取权限，权限前缀可配置；资源服务器也能用在非 Web 应用里。
- **内嵌 LDAP：** 通过 `spring.ldap.embedded.ssl.bundle` 支持 LDAPS。

### 核心与配置
- **配置导入编码：** `spring.config.import` 导入 properties 文件时可指定编码。
- **Optional 绑定：** 构造器绑定的 `Optional` 参数绑定为 `Optional.empty()`，不再是 `null`。
- **空值处理：** 空的 YAML 对象保留在属性源里；属性定义为空时也能绑定默认值。
- **FailureAnalyzedException：** 新增的异常类型。
- **Log4j 文件滚动：** 支持四种策略：按大小（默认）、按时间、按大小和时间、按 cron。

### Actuator
- **info 端点：** 新增进程运行时长、启动时间、当前时间、时区、区域设置和工作目录，并返回信任库证书。

### 测试
- **Spock：** Spock 2.4 支持 Groovy 5 后恢复 Spock 集成。见 [[Spring-Boot-4-spock-groovy5|Spock 与 Groovy 5]]。
- **Kotlin：** `TestEntityManager` 新增 Kotlin 扩展。
- **AssertJ：** 自带断言在适用处加 `@CheckReturnValue`。
- **Testcontainers：** 新的失败分析器，诊断 Docker 环境问题。
- **MockRestServiceServer：** `MockRestServiceServiceAutoConfiguration` 的 Bean 加上 `@ConditionalOnMissingBean`。
- **@AutoConfigureWebServer：** 新的测试注解。

### 构建与工具
- **Gradle bootBuildImage：** 支持 `--environment`，命令行的值覆盖构建脚本。
- **Gradle BuildInfo：** 输出改为 `META-INF/build-info.properties`，文件名可用 `filename` 定制，任务输出作为 main 资源目录。
- **Maven 分层：** 可从插件 classpath 上的 `META-INF/spring/layers/<name>.xml` 加载分层配置。
- **Docker Compose：** 启动失败时按 `spring.docker.compose.start.log-level` 输出日志；支持 Elasticsearch 镜像。

## 其他重要变化

### 基线
- **Java：** 发布说明没有写最低 Java 版本的变化，只说明 jOOQ 3.20 起要求 Java 21 或更高。整个 Boot 4.1 的最低 Java 版本：未核实（4.0 迁移指南写的是 Java 17+）。
- **Kotlin：** 依赖升级到 2.3.21；最低 Kotlin 版本是否随之提高：未核实。
- **Jakarta EE：** 发布说明没写，未核实。
- **Spring Framework：** 依赖表写 7.0.8（该条链接指向 v7.0.7 的发布页，以文字为准）。

### Spring 项目依赖升级
- Spring Framework 7.0.8、Spring Security 7.1.0、Spring Data 2026.0.0、Spring AMQP 4.1.0、Spring Kafka 4.1.0、Spring Integration 7.1.0、Spring Session 4.1.0、Spring LDAP 4.1.0、Spring HATEOAS 3.1.0、Spring GraphQL 2.0.4、Spring gRPC 1.1.0。
- Micrometer 1.17.0、Micrometer Tracing 1.7.0、Reactor 2025.0.6。

### 主要第三方依赖升级
- **持久化：** Hibernate 7.4、Hibernate Validator 9.1、Flyway 12.4.0、jOOQ 3.21.5、MongoDB 5.8.0、MySQL 9.7.0、Oracle Database 23.26.2.0.0、Infinispan 16.1.4、Couchbase Client 3.11.3、Ehcache3 3.12.0。
- **消息与缓存：** Artemis 2.53.0、ActiveMQ 6.2.6、RabbitMQ AMQP Client 5.30.0、RabbitMQ Stream Client 1.6.0、Lettuce 7.5.2、Jedis 7.4.1。
- **语言与 RPC：** Kotlin 2.3.21、Kotlin Serialization 1.11.0、gRPC Java 1.80.0、Byte Buddy 1.18.10。
- **HTTP 与测试：** HttpClient5 5.6.1、Mockito 5.23.0、HtmlUnit 4.21.0、Selenium 4.43.0。
- **可观测性：** OpenTelemetry 1.62.0、Prometheus Client 1.5.1。
- **构建插件：** Maven Compiler / Dependency Plugin 3.15.0、Maven Jar / Resources Plugin 3.5.0 等一批 Maven 插件。

### 默认行为变化
- Web 服务器的临时目录在上下文关闭时删除；Tomcat 的临时 base 目录同样清理，要保留就设置 `server.tomcat.basedir`。
- Reactor HTTP 客户端 builder 的默认值改为与 Spring Framework 一致，`HttpClient` 上设置 `proxyWithSystemProperties()`。
- Windows 11 及以上默认开启 ANSI 控制台输出。

## 弃用与移除

### 弃用
- **Derby：** `DatabaseDriver.DERBY` 和 `EmbeddedDatabaseConnection.DERBY` 废弃，因为 Apache 已让 Derby 项目退役，建议换 H2 或 HSQL。
- **Dynatrace V1：** V1 API 相关属性和类废弃，改用 V2。
- **DevTools LiveReload：** 废弃，没有替代。

### 移除
- **4.0 中废弃的类、方法和属性：** 全部移除。
- **layertools jar 模式：** 移除，改用 `tools`。

## 升级要注意
- 先检查代码里是否还在用 4.0 中废弃的 API，它们在 4.1 已删除。
- 用 layertools jar 模式的脚本（比如 Dockerfile）要改用 `tools` 模式。
- Maven 的 `-DskipTests` 不再跳过 AOT 测试处理，只有 `maven.test.skip` 会跳过。
- `spring.data.jpa.repositories.bootstrap-mode` 行为变化：`deferred` 没有合适的异步执行器会失败，`lazy` 不再设置启动执行器。
- 依赖 Tomcat 临时目录在关闭后仍存在的，要显式设置 `server.tomcat.basedir`。
- Reactor HTTP 客户端的默认设置变了，依赖旧默认值（尤其是代理）的要复查。
- 用 jOOQ 的项目：jOOQ 3.20 起要求 Java 21。
- 用 Derby 的项目尽早换库。

## 有决策卡的
- [[Spring-Boot-4-spock-groovy5|Spring Boot 4 为升级到 Groovy 5 暂时去掉 Spock 集成，等 Spock 支持 Groovy 5 之后在 4.1 恢复]]
- [[Spring-Boot-4-opentelemetry-starter|Spring Boot 4 推出自己的 spring-boot-starter-opentelemetry，用 Micrometer 埋点加 OTLP 协议接入 OpenTelemetry，而不是推荐 OTel 的 Java agent 或其官方 starter]]
- [[Spring-Boot-4-jackson-3|Spring Boot 4 默认改用 Jackson 3，Jackson 2 只保留为一个已废弃的过渡模块]]

## 相关卡片
- 上一版：[[Spring-Boot-4.0|Spring Boot 4.0 版本总览]]
- 下一版：[[Spring-Boot-4.2|Spring Boot 4.2 版本总览]]

## 来源
- [Spring Boot 4.1.0 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.1-Release-Notes)（正式版发布说明，非预览），来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot 4.1.0 available now](https://spring.io/blog/2026/06/10/spring-boot-4/)（spring.io 博客，2026-06-10，Andy Wilkinson），来源卡 [[来源-Spring-官方博客]]，本条内容可信度 1
- [GitHub 发布标签 v4.1.0](https://github.com/spring-projects/spring-boot/releases/tag/v4.1.0)（显示 spring-builds 于 6 月 10 日发布），来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 1
