---
type: 决策
project: spring
id: Spring-Boot-4-jackson-3
title: Spring Boot 4 默认改用 Jackson 3，Jackson 2 只保留为一个已废弃的过渡模块
status: 已实现
proposed: 2025-05         # 议题 #45535（philwebb）2025-05-13 开出，标题是“让 Jackson 支持改为要求 Jackson 3”
decided: 2025-09          # 2025-09-02 wilkinsona 宣布不再完整支持两个版本；#45535 于 2025-09-09 关闭，里程碑 4.0.0-M3
versions: "4.0.0-M3 起自动配置改用 Jackson 3；4.0.0-RC1 加入 spring.jackson.use-jackson2-defaults；4.0.0（2025-11-20 GA）发布时 spring-boot-jackson2 已标为废弃；到 4.2.0 文档仍写“将在未来某个 4.x 版本移除”，具体版本未定"
topics:
  - "[[主题-向后兼容与破坏性变更]]"
  - "[[主题-默认值与用户选择]]"
sources:
  - "[[来源-Spring-官方博客]]"
  - "[[来源-Spring-Wiki-发布说明]]"
  - "[[来源-Spring-参考文档]]"
  - "[[来源-Spring-GitHub-议题]]"
rating: A1
recorded: 2026-12-14
review_after: 2027-12
---

# Spring Boot 4 默认改用 Jackson 3，Jackson 2 只保留为一个已废弃的过渡模块

## 问题
Jackson 3.0 在 2025 年秋季 GA（官方博客只说 Spring 的文章发在 GA 之后“几天”，确切日期未核实）。它是一次破坏性的大版本：坐标和包名从 `com.fasterxml.jackson` 改成 `tools.jackson`（只有 `jackson-annotations` 保持不变）；可变的 `ObjectMapper` 换成不可变、带自己构建器的 `JsonMapper`；默认值也变了，比如属性按字母排序、日期默认写成 ISO-8601 字符串。Spring Boot 的 JSON 自动配置、HTTP 消息转换器、`@JsonTest` 都建立在 Jackson 之上，必须决定 Boot 4 以哪个版本为准、另一个版本还给多少支持。

## 考虑过的方案
- **两个版本都完整支持：** 维护者 wilkinsona 在 #45535 里说，事实证明“完整支持 Jackson 2 和 Jackson 3 会太复杂”，因此放弃。
- **只要求 Jackson 3，Jackson 2 只做依赖管理：** 2025-09 的计划。自动配置和 `JsonTest` 全部改到 Jackson 3，Jackson 2 只保留版本管理，并排使用时需要用户自己配置。
- **Jackson 3 默认 + 一个废弃的 Jackson 2 过渡模块 + Jackson 2 兼容默认值开关：** 最终形态。`spring-boot-jackson2` 模块是在 2025-09 到 2025-10 之间加回来的，具体是哪个议题未核实。
- **继续以 Jackson 2 为默认：** 来源里没有看到被正式讨论的记录。

## 最终选择
Boot 4.0 自动配置一个 `JsonMapper` 和 `XmlMapper`；用户自己定义 `ObjectMapper` bean 不再能替换它们，要改为定义 `JsonMapper`。`@JsonComponent` 改名 `@JacksonComponent`，`Jackson2ObjectMapperBuilderCustomizer` 换成 `JsonMapperBuilderCustomizer`，类路径上的 Jackson 模块默认全部自动注册。给不同迁移节奏留了三条路，官方博客按推荐顺序排列：
1. 直接迁到 Jackson 3；
2. 迁到 Jackson 3，同时设 `spring.jackson.use-jackson2-defaults=true`，让默认值对齐 Boot 3.x；
3. 暂时留在 Jackson 2：排除 `spring-boot-jackson`，改用已废弃的 `spring-boot-jackson2`，配置前缀改成 `spring.jackson2`。

两个版本同时在类路径上时，可以用 `spring.http.converters.preferred-json-mapper=jackson2` 等属性指定 Jackson 2。4.1 又补了一层：读写特性改为在 `spring.jackson.read.*` / `spring.jackson.write.*` 下跨格式统一配置（#48870）。4.2.0 文档仍保留 Jackson 2 一节，并写明它只为方便迁移，“不应长期依赖”。

## 理由
- 官方博客说 Jackson 3 在安全、API、默认配置和能力上都有改进，Framework 7、Security 7、Data 4 同步切到 Jackson 3，Boot 跟随整个组合。
- 不可变的 `JsonMapper` 和 Jackson 自带的构建器取代了 Spring 自己的 `Jackson2ObjectMapperBuilder`，Spring 不再维护一套平行的构建器。
- 两个版本都完整支持的复杂度太高（#45535）。
- `use-jackson2-defaults` 的设计在 #47470 里讨论：以 Jackson 3 自带的 `configureForJackson2()` 为起点，再关掉 `WRITE_DATES_AS_TIMESTAMPS` 和 `WRITE_DURATIONS_AS_TIMESTAMPS`，因为 Boot 3 本来就改过 Jackson 2 的这两个默认值。

## 反对意见与代价
- **默认值变化会打破测试和已存数据：** 博客点名了属性排序和日期格式；兼容开关本身也出过错，4.0.6 / 4.1.0-RC1 修复了“开启 `use-jackson2-defaults` 后 `FAIL_ON_UNKNOWN_PROPERTIES` 反而被打开”的问题（#49951、#49957）。
- **配置“不生效”的抱怨：** #48382 里，用户升级后发现 `JsonMapperBuilderCustomizer` 对部分转换器无效：有人发现 Boot 建了两个 `JacksonJsonHttpMessageConverter`，有人是因为用了 `@EnableWebMvc`，有人的项目里还混着 Jackson 2 依赖。维护者反复要求最小复现样例，议题因缺少反馈而关闭，问题本身没有定论。
- **生态跟不上：** 博客承认 Couchbase、Elasticsearch 等驱动内部仍用 Jackson 2；Spring Data REST 和 Spring HATEOAS 没有 Jackson 2 运行模式，用它们的应用必须迁移。迁移指南说 Jersey 4.0 还不支持 Jackson 3，Jersey 用户只能用 `spring-boot-jackson2`；让 Jersey starter 默认用 Jackson 3 的拉取请求 #51936 在 2026-10 才开出，写卡时仍未合并。
- **两个版本并存的边角问题：** 例如两者都在类路径上时 `@JsonTest` 因重复 bean 失败（#48198，4.0.0 修复）。博客也承认并存“可能需要额外的依赖和配置调整”。
- 配置属性先在 4.0 挪到 `spring.jackson.json.read/write`，4.1 又加回跨格式的 `spring.jackson.read/write`，用户要跟着改两次。

## 我的解读
（解读）这个决定可以和 [[Go-71497|Go 的 encoding/json/v2]] 对照：两边都是 JSON 库出了不兼容的新大版本，都用新的导入路径让新旧两版可以共存。区别在于谁来消化差异：Go 把 v1 改成在 v2 之上实现，旧代码不改也能用上新实现；Spring 不控制 Jackson，只能选默认值，再用“兼容默认值”的开关和一个注定要删的模块把迁移拆成几步。Spring 起初想直接只支持 Jackson 3，后来又加回了 Jackson 2 模块，说明一旦底层库换代，框架很难完全不背旧版本：下游驱动和 Jersey 的节奏不由 Spring 决定。

## 结果回顾
（待补：过一两年回来写，当初的判断对不对。比如 spring-boot-jackson2 在哪个 4.x 版本被移除、Jersey starter 何时改用 Jackson 3。）

## 相关卡片
- [[主题-向后兼容与破坏性变更]]
- [[主题-默认值与用户选择]]
- [[Go-71497|Go 新建 encoding/json/v2，并让 v1 在 v2 之上实现]]
- [[Spring-Boot-4-modularization|Spring Boot 4 拆分自动配置大 jar]]
- [[Spring-Framework-6-Java17-Jakarta|Spring 6 / Boot 3 一次性切换 javax 到 jakarta]]

## 来源
- [Introducing Jackson 3 support in Spring（2025-10-07，Sébastien Deleuze）](https://spring.io/blog/2025/10/07/introducing-jackson-3-support-in-spring/) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 1
- [Spring Boot 4.0 Migration Guide：Jackson 3 / Jersey 一节](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot 4.1 Release Notes（Jackson 配置属性）](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.1-Release-Notes) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot 参考文档：JSON（4.2.0 版）](https://docs.spring.io/spring-boot/4.2/reference/features/json.html) ，来源卡 [[来源-Spring-参考文档]]，本条内容可信度 1
- [spring-boot#45535 Update Jackson support to require Jackson 3](https://github.com/spring-projects/spring-boot/issues/45535) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 1
- [spring-boot#47470 为 Jackson 3 提供对齐 Boot 3 默认值的配置属性](https://github.com/spring-projects/spring-boot/issues/47470) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 1
- [spring-boot#49951 开启 use-jackson2-defaults 后 FAIL_ON_UNKNOWN_PROPERTIES 被打开](https://github.com/spring-projects/spring-boot/issues/49951) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 2
- [spring-boot#48382 Spring Boot is not respecting Jackson configuration](https://github.com/spring-projects/spring-boot/issues/48382) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 3（用户各自的情况，未复现）
- [spring-boot#48198 两个 Jackson 版本并存时 @JsonTest 重复 bean](https://github.com/spring-projects/spring-boot/issues/48198) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 2
- [spring-boot#51936 Use Jackson 3 by default in the Jersey starter（拉取请求，未合并）](https://github.com/spring-projects/spring-boot/pull/51936) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 2
