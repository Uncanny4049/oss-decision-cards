---
type: 版本
project: spring
id: Spring-Boot-4.0
title: Spring Boot 4.0 版本总览
version: 4.0.0
released: 2025-11-20      # spring.io 博客 GA 公告日期；GitHub 标签 v4.0.0 显示“20 Nov”发布（页面未显示年份）
sources:
  - "[[来源-Spring-Wiki-发布说明]]"
  - "[[来源-Spring-官方博客]]"
  - "[[来源-Spring-GitHub-议题]]"
rating: A1
recorded: 2026-12-14
---

# Spring Boot 4.0 版本总览

## 概况
Spring Boot 4.0.0 于 2025-11-20 发布，spring.io 博客公告由 Phil Webb 署名。这一版基于 Spring Framework 7，公告点出的重点是：代码库完全模块化、jar 更小更专一；整个 Spring 组合改用 JSpecify 声明空值安全；一等支持 Java 25，同时保持 Java 17 兼容；REST 应用的 API 版本控制和 HTTP 服务客户端。公告提醒这次升级“比平常要麻烦一些”，另有单独的 4.0 迁移指南。

Wiki 发布说明正文没有给出 GitHub 议题编号，下面的条目都没有编号；相关议题见各决策卡。模块化、JSpecify、Jackson 3 默认、各项移除等内容出自迁移指南，发布说明正文没有单列。

## 主要新功能

### 核心与配置
- **模块化：** 原来的大 jar 拆成按技术划分的 `spring-boot-<technology>` 模块和对应的 `spring-boot-starter-<technology>`，包名改为 `org.springframework.boot.<module>`，另有 classic starter 过渡（迁移指南）。见 [[Spring-Boot-4-modularization|模块化]]。
- **JSpecify 空值注解：** Spring Boot 的 API 加上 JSpecify 空值注解，可能让启用空值检查的构建或 Kotlin 编译报错（迁移指南）。见 [[Spring-Framework-7-JSpecify|JSpecify 空值注解]]。
- **外部类型的配置属性元数据：** `@ConfigurationProperties` 类型可以引用其他模块里的类型，用 `@ConfigurationPropertiesSource` 标注。
- **任务装饰：** 有多个 `TaskDecorator` Bean 时合并成一个 `CompositeTaskDecorator`，按 `@Order` / `Ordered` 排序。
- **控制台日志开关：** 新属性 `logging.console.enabled`，设为 `false` 关闭控制台日志。
- **Log4j 3：** 改进了 Log4j Core 3 的配置文件检测。
- **绑定报错：** 因缺少类而导致属性绑定失败时，错误信息更清楚。
- **云平台识别：** AWS ECS 成为可识别的 `CloudPlatform`。

### Web 与 HTTP 客户端
- **HTTP 服务客户端：** 为加了 `@HttpExchange` 的普通 Java 接口提供自动配置和配置属性，自动生成实现。
- **API 版本控制：** 为 Spring MVC 和 WebFlux 提供自动配置，属性为 `spring.mvc.apiversion.*` 和 `spring.webflux.apiversion.*`，可用 `ApiVersionResolver`、`ApiVersionParser`、`ApiVersionDeprecationHandler` Bean 精细控制。见 [[Spring-Boot-4-api-versioning|API 版本控制]]。
- **虚拟线程：** `spring.threads.virtual.enabled=true` 时，基于 JDK `HttpClient` 的客户端也使用虚拟线程。见 [[Spring-Boot-virtual-threads-opt-in|虚拟线程开关]]。
- **Tomcat：** 新属性 `server.tomcat.resource.cache-max-size` 设置静态资源缓存大小。

### JSON 与序列化
- **Jackson 3 成为默认：** 包名从 `com.fasterxml.jackson` 改为 `tools.jackson`（`jackson-annotations` 除外），自动配置 `JsonMapper`、`XmlMapper` 等按格式区分的 Bean（迁移指南）。见 [[Spring-Boot-4-jackson-3|Jackson 3]]。
- **Kotlin Serialization：** 新模块 `spring-boot-kotlinx-serialization-json` 和 `spring-boot-starter-kotlin-serialization`，提供 `Json` Bean 和一个兜底的 `HttpMessageConverter`。

### 消息
- **JmsClient：** JMS 自动配置支持 Framework 7 的 `JmsClient`，`JmsTemplate` 和 `JmsMessagingTemplate` 不变。
- **Redis 静态主从：** 用 `spring.data.redis.masterreplica.nodes` 自动配置静态主从拓扑，只支持 Lettuce。

### 可观测性
- **OpenTelemetry starter：** 新增 `spring-boot-starter-opentelemetry`，自动配置 OpenTelemetry SDK，通过 OTLP 导出指标和链路。见 [[Spring-Boot-4-opentelemetry-starter|OpenTelemetry starter]]。
- **Redis 观测：** 自动配置 `MicrometerTracing`，取代 `MicrometerCommandLatencyRecorder`。
- **Micrometer 注解：** `@Counted` 和 `@Timed` 方法上支持 `@MeterTag`（基于 SpEL 的解析器）；支持 `@ObservationKeyValue`。
- **SSL 健康检查：** 在 `management.health.ssl.certificate-validity-warning-threshold` 内即将过期的证书链放进新的 `expiringChains` 条目，不再使用 `WILL_EXPIRE_SOON` 状态。
- **SSL 信息：** 去掉证书有效期阈值，原来的 `WILL_EXPIRE_SOON` 显示为 `VALID`，起止日期仍保留。

### 数据
- **MongoDB 健康检查：** 不再依赖 Spring Data MongoDB，从 `spring-boot-data-mongodb` 移到 `spring-boot-mongodb`，包名随之改变。
- **MongoDB 属性：** 新增 `spring.data.mongodb.representation.big-decimal`，另有若干属性改名（见升级要注意）。
- **Elasticsearch：** 支持 API key 认证（`spring.elasticsearch.api-key`），新增控制 sniffer 的属性。

### 测试
- **RestTestClient：** 可以注入使用，既可绑定 `MockMvc`（配合 `@AutoConfigureMockMvc`），也可在集成测试里连运行中的服务器。
- **Testcontainers：** `@ServiceConnection` 支持 `MongoDBAtlasLocalContainer`。
- **HtmlUnit：** `LocalHostWebClient`、`LocalHostWebConnectionHtmlUnitDriver` 被 `UriBuilderFactoryWebClient`、`UriBuilderFactoryWebConnectionHtmlUnitDriver` 取代。

### 构建与工具
- **Gradle 9：** 支持用 Gradle 9 构建，Gradle 8.14 及以上仍然支持。
- **Maven Central：** 从 4.0.0-M1 起，里程碑和 RC 版也发布到 Maven Central，不只在 repo.spring.io。
- **开发工具 jar：** `MANIFEST.MF` 里写 `Spring-Boot-Jar-Type: development-tool` 的依赖不会打进 uber jar。
- **DevTools：** 优化了重启时的资源查找。

## 其他重要变化

### 基线（迁移指南“Review System Requirements”与 GA 公告）
- **Java：** 最低 Java 17，鼓励用最新 LTS；GA 公告称一等支持 Java 25。Java 17 基线的由来见 [[Spring-Framework-6-Java17-Jakarta|Java 17 与 Jakarta EE 基线]]。
- **Kotlin：** 2.2 及以上（依赖表里是 Kotlin 2.2.20）。
- **GraalVM：** native-image 25 及以上。原生镜像正式支持的由来见 [[Spring-AOT-native-in-core|AOT 与原生镜像]]。
- **Jakarta EE：** 以 Jakarta EE 11、Servlet 6.1 为基线。
- **Spring Framework：** 7.x（依赖表写 Framework 7.0）。

### Spring 项目依赖升级
- Spring Framework 7.0、Spring Security 7.0、Spring Data 2025.1、Spring Batch 6.0、Spring Integration 7.0、Spring AMQP 4.0、Spring Kafka 4.0、Spring Session 4.0、Spring GraphQL 2.0、Spring HATEOAS 3.0、Spring LDAP 4.0、Spring Pulsar 2.0、Spring REST Docs 4.0、Spring WS 5.0。
- Micrometer 1.16、Micrometer Tracing 1.6、Reactor 2025.0。

### 主要第三方依赖升级
- **JSON：** Jackson 3.0、Gson 2.13.2、Kotlin Serialization 1.9。
- **Jakarta 规范：** Jakarta Servlet 6.1、Persistence 3.2、Validation 3.1、WebSocket 2.2、WS RS 4.0、Annotation 3.0。
- **Web 服务器：** Tomcat 11.0、Jetty 12.1。
- **持久化：** Hibernate 7.2、Hibernate Validator 9.0、HikariCP 7.0、Flyway 11.11、Liquibase 5.0、H2 2.4、MongoDB Java Driver 5.6.0、Neo4j Java Driver 6.0、Elasticsearch Client 9.1、Couchbase Client 3.9。
- **消息与缓存：** Kafka 4.1.0、Pulsar 4.1.0、Artemis 2.43.0、RabbitMQ Java Client 5.27、Lettuce 6.8.1、Jedis 6.2.0、Ehcache3 3.11.1。
- **语言与测试：** Kotlin 2.2.20、Groovy 5.0、Testcontainers 2.0、Mockito 5.20、Selenium 4.37。
- **可观测性与工具：** OpenTelemetry 1.54.0、Brave 6.3、Native Build Tools 0.11。

### 默认行为变化（迁移指南）
- Liveness 和 readiness 探针默认开启，可用 `management.endpoint.health.probes.enabled` 关闭。
- Logback 日志文件默认 UTF-8；控制台优先用控制台字符集，没有时用 UTF-8。
- DevTools 的 LiveReload 默认关闭，要用 `spring.devtools.livereload.enabled=true` 打开。
- `spring-boot-starter-batch` 默认在内存里运行，不再把元数据存进数据库，要存库改用 `spring-boot-starter-batch-jdbc`。
- Maven 插件默认不把 optional 依赖打进 uber jar，需要时设 `<includeOptional>true</includeOptional>`。
- `PropertyMapper` 默认跳过 null 值，旧行为用 `always()`。
- `@SpringBootTest` 不再默认提供 MockMvc、`WebClient` 或 `TestRestTemplate`，要分别加 `@AutoConfigureMockMvc`、`@AutoConfigureTestRestTemplate` 或 `@AutoConfigureRestTestClient`。
- `/fonts/**` 加进 `PathRequest#toStaticResources` 的常用静态资源位置。

## 弃用与移除

### 弃用
- **Jackson 2：** 以已废弃的 `spring-boot-jackson2` 模块（`spring.jackson2.*` 属性）形式保留，作为过渡。见 [[Spring-Boot-4-jackson-3|Jackson 3]]。
- **EnvironmentPostProcessor：** `org.springframework.boot.env.EnvironmentPostProcessor` 被 `org.springframework.boot.EnvironmentPostProcessor` 取代，旧接口废弃保留。
- **OperationMethod：** 构造器 `OperationMethod(Method, OperationType)` 废弃，改用带 `Predicate<Parameter>` 的新构造器。
- **HttpMessageConverters：** 废弃，改用 `ClientHttpMessageConvertersCustomizer` 和 `ServerHttpMessageConvertersCustomizer`。
- **改名的 starter：** 如 `spring-boot-starter-web` 改为 `spring-boot-starter-webmvc`，OAuth2 相关 starter 改为 `spring-boot-starter-security-oauth2-*`，旧名废弃。

### 移除
- **Undertow：** 因为还不兼容 Servlet 6.1 而移除。见 [[Spring-Boot-4-undertow-removal|Undertow 移除]]。
- **嵌入式启动脚本：** 移除“完全可执行”uber jar 的启动脚本，uber jar 仍可用 `java -jar` 运行。见 [[Spring-Boot-4-launch-script-removal|启动脚本移除]]。
- **Spock 集成：** 因 Spock 还不支持 Groovy 5 而移除。见 [[Spring-Boot-4-spock-groovy5|Spock 与 Groovy 5]]。
- **Pulsar Reactive：** 移除响应式 Pulsar 客户端及其自动配置。
- **Spring Session Hazelcast / MongoDB：** 不再直接支持，分别改由 Hazelcast 团队和 MongoDB 团队维护。
- **Spring Retry 依赖管理：** 移除，要么自己写版本号，要么改用 Spring Framework 自带的重试。见 [[Spring-Framework-7-core-resilience|核心内置重试]]。
- **Spring Authorization Server 依赖管理：** 移除，改用 `spring-security.version`。
- **`@MockBean` / `@SpyBean`：** 移除，改用 `@MockitoBean` / `@MockitoSpyBean`；`MockitoTestExecutionListener` 也已移除。
- **classic uber jar 加载器：** 移除，要删掉 Maven / Gradle 里的 `CLASSIC` 加载器设置。
- **Actuator 空值注解：** 不再识别 `javax.annotations.NonNull` 和 `org.springframework.lang.Nullable`，可选参数要用 `org.jspecify.annotations.Nullable`。
- **自动配置类的公共成员：** 除常量外移除，被自动配置导入的配置类改为包内可见。
- **SSL 信息的有效期阈值：** 移除（见上文 SSL 信息）。
- **3.x 中废弃的内容：** 全部移除。

## 升级要注意
- 先升到最新的 3.5.x，清掉对废弃 API 的调用，再升 4.0。
- 运行时临时加 `spring-boot-properties-migrator`，启动时会提示并临时迁移改名的属性，迁完再删。
- 迁移策略二选一：直接换成按技术划分的新 starter，或先用 `spring-boot-starter-classic` / `spring-boot-starter-test-classic` 恢复旧的完整 classpath，再逐步替换。Flyway、Liquibase 等现在需要各自的 starter。见 [[Spring-Boot-4-modularization|模块化]]。
- 自己写 starter 的项目：迁移指南强烈不建议一个构件同时支持 Boot 3 和 4。
- Jackson 3：`@JsonComponent` / `@JsonMixin` 改名为 `@JacksonComponent` / `@JacksonMixin`，`spring.jackson.read/write` 移到 `spring.jackson.json` 下；想保留 Jackson 2 的默认行为可设 `spring.jackson.use-jackson2-defaults`。
- Jersey 4.0 还不支持 Jackson 3，要配合或改用 `spring-boot-jackson2`。
- `spring-boot-starter-aop` 改名为 `spring-boot-starter-aspectj`，先确认是否真的需要它。
- WAR 部署要把 `spring-boot-starter-tomcat` 换成 `spring-boot-starter-tomcat-runtime`；`server.forward-headers-strategy` 不再作用于外部容器里的 WAR，要自己定义 `ForwardedHeaderFilter`。
- `BootstrapRegistry` 移到 `org.springframework.boot.bootstrap`，`EnvironmentPostProcessor` 移到 `org.springframework.boot`，`spring.factories` 要相应修改。
- 属性改名：`management.tracing.enabled` 改为 `management.tracing.export.enabled`；`spring.dao.exceptiontranslation.enabled` 改为 `spring.persistence.exceptiontranslation.enabled`；Spring Session 的 Redis / MongoDB 属性移到 `spring.session.data.redis` / `spring.session.data.mongodb`。
- MongoDB：大部分连接属性从 `spring.data.mongodb` 移到 `spring.mongodb`；UUID 和 BigDecimal 的表示方式不再有默认值，要显式设置。
- Elasticsearch 低层客户端从 `RestClient` 换成 `Rest5Client`，定制改用 `Rest5ClientBuilderCustomizer`。
- `@EntityScan` 移到新的 `spring-boot-persistence` 模块，包名为 `org.springframework.boot.persistence.autoconfigure`；`hibernate-jpamodelgen` 换成 `hibernate-processor`。
- Spring Kafka 和 Spring AMQP 的重试改用 Spring Framework 的重试：`spring.kafka.retry.topic.backoff.random` 改为 `...backoff.jitter`，Rabbit 改用 `RabbitTemplateRetrySettingsCustomizer` / `RabbitListenerRetrySettingsCustomizer`。见 [[Spring-Framework-7-core-resilience|核心内置重试]]。
- `TestRestTemplate` 要加测试依赖 `spring-boot-resttestclient`，包名改为 `org.springframework.boot.resttestclient`。
- `@MockitoBean` 只能用在测试类字段上，不能放进 `@Configuration` 类，共享的 mock 要放到测试类或自定义注解上。
- 一并看 Spring Framework 7.0、Security 7.0、Data 2025.1、Batch 6.0 等各项目的发布说明；Spring Cloud 等不受 Boot 管理的依赖要自己核对版本。

## 有决策卡的
- [[Spring-Boot-4-modularization|Spring Boot 4 把单个 spring-boot-autoconfigure 大 jar 拆成按技术划分的模块，并用 classic starter 过渡]]
- [[Spring-Framework-7-JSpecify|Spring Framework 7 改用 JSpecify 声明空值安全，废弃自家基于 JSR 305 的空值注解]]
- [[Spring-Boot-4-api-versioning|Spring Framework 7 和 Spring Boot 4 内置 API 版本控制，只提供构件和配置项，不替用户规定版本策略]]
- [[Spring-Boot-4-jackson-3|Spring Boot 4 默认改用 Jackson 3，Jackson 2 只保留为一个已废弃的过渡模块]]
- [[Spring-Boot-4-opentelemetry-starter|Spring Boot 4 推出自己的 spring-boot-starter-opentelemetry，用 Micrometer 埋点加 OTLP 协议接入 OpenTelemetry，而不是推荐 OTel 的 Java agent 或其官方 starter]]
- [[Spring-Boot-4-undertow-removal|Spring Boot 4 因 Undertow 不支持 Servlet 6.1 而移除对它的支持，Undertow 跟上之后也决定不再恢复]]
- [[Spring-Boot-4-launch-script-removal|Spring Boot 4 移除“完全可执行 jar”的内嵌启动脚本，uber jar 只保留 java -jar 一种运行方式]]
- [[Spring-Boot-4-spock-groovy5|Spring Boot 4 为升级到 Groovy 5 暂时去掉 Spock 集成，等 Spock 支持 Groovy 5 之后在 4.1 恢复]]
- [[Spring-Framework-7-core-resilience|Spring Framework 7 把精简后的重试和并发限流收进核心，独立的 Spring Retry 项目随之归档]]
- [[Spring-Boot-virtual-threads-opt-in|Spring Boot 3.2 支持虚拟线程，但要用户用 spring.threads.virtual.enabled 主动打开]]（背景卡，4.0 只是把开关扩展到 JDK HttpClient）
- [[Spring-Framework-6-Java17-Jakarta|Spring Framework 6 和 Spring Boot 3 把基线一次提到 Java 17 和 Jakarta EE（javax 改为 jakarta）]]（背景卡，4.0 保持 Java 17、Jakarta EE 提到 11）
- [[Spring-AOT-native-in-core|Spring 把实验项目 Spring Native 的 AOT 引擎收进 Framework 6 和 Boot 3，原生镜像成为正式支持]]（背景卡，4.0 要求 GraalVM native-image 25+）

## 相关卡片
- 下一版：[[Spring-Boot-4.1|Spring Boot 4.1 版本总览]]
- [[主题-向后兼容与破坏性变更]]

## 来源
- [Spring Boot 4.0 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Release-Notes)，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot 4.0 Migration Guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot 4.0.0 available now](https://spring.io/blog/2025/11/20/spring-boot-4-0-0-available-now/)（spring.io 博客，2025-11-20，Phil Webb），来源卡 [[来源-Spring-官方博客]]，本条内容可信度 1
- [GitHub 发布标签 v4.0.0](https://github.com/spring-projects/spring-boot/releases/tag/v4.0.0)（显示 spring-builds 于 11 月 20 日发布），来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 1
