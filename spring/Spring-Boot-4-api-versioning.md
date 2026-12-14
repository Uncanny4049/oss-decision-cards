---
type: 决策
project: spring
id: Spring-Boot-4-api-versioning
title: Spring Framework 7 和 Spring Boot 4 内置 API 版本控制，只提供构件和配置项，不替用户规定版本策略
status: 已实现
proposed: 2024-09         # spring-framework#33599 于 2024-09-26 开出
decided: 2025-07          # 伞形议题 spring-framework#34565（2025-03-10 开出）于 2025-07-02 关闭，里程碑 7.0.0-M7
versions: "Framework 7.0.0-M7（2025-07）完成服务端、客户端和测试支持；Framework 7.0（2025-11-13）/ Boot 4.0（2025-11-20）GA，Boot 提供 spring.mvc.apiversion.*、spring.webflux.apiversion.* 和客户端的 spring.http.client.restclient.apiversion.* 等属性"
topics:
  - "[[主题-默认值与用户选择]]"
  - "[[主题-向后兼容与破坏性变更]]"
sources:
  - "[[来源-Spring-官方博客]]"
  - "[[来源-Spring-GitHub-议题]]"
  - "[[来源-Spring-参考文档]]"
  - "[[来源-Spring-Wiki-发布说明]]"
rating: A1
recorded: 2026-12-14
review_after: 2027-12
---

# Spring Framework 7 和 Spring Boot 4 内置 API 版本控制，只提供构件和配置项，不替用户规定版本策略

## 问题
给 HTTP API 加版本号是很常见的需求，但 Spring 一直没有“版本”这个概念：用户只能靠 `@RequestMapping` 上的路径、请求头或参数条件自己拼，版本是不透明的字符串，没法比较大小。#33599 的开题者说这样做“能实现，但工作量很大”，Rossen Stoyanchev 梳理伞形议题 #34565 的子任务后也认同这一点。另一方面，版本控制本身没有公认的最佳做法，网上的建议互相矛盾，Roy Fielding 甚至建议不要做。

## 考虑过的方案
- **维持现状，靠用户自定义 `RequestCondition`：** 议题里有用户指出扩展 `RequestMappingHandlerMapping` 已经能做到。
- **像 Micronaut 那样加一个 `@Version` 注解，或在 `@RequestMapping` 上加 version 属性：** #33599 的原始提议。bclozel 指出 Micronaut 的做法覆盖不了按媒体类型区分版本。
- **只内置一种方式（比如路径前缀）：** 讨论里有人反对假定用户只用一种方式；bclozel 担心最佳实践差异太大，而且把版本规则放在映射之外配置，会让请求格式变得不直观，还会牵连 HTTP 接口客户端。
- **每个版本一个独立上下文或独立应用：** quaff 的意见，认为版本属于整个 API 而不是单个端点。
- **提供一组可组合的构件，不规定策略：** 被采纳。

## 最终选择
核心契约是 `ApiVersionStrategy`，负责解析、校验版本，知道支持的版本范围，并能发出废弃提示。版本可以来自请求头、查询参数、媒体类型参数或路径段；默认按语义化版本（主.次.补丁）解析，因此可以比较，也能换成按日期等别的格式。映射上可以写固定版本 `"1.2"` 或基线版本 `"1.2+"`（从这个版本起一直匹配，直到有更新的处理方法）。废弃处理器按 RFC 9745 和 RFC 8594 设置 `Deprecation`、`Sunset`、`Link` 响应头。客户端侧由 `ApiVersionInserter` 决定版本放在哪里，`RestClient`、`WebClient`、HTTP 接口客户端和测试客户端都支持。

默认值上的取舍：一旦开启版本控制，版本默认是必填的，缺失时抛 `MissingApiVersionException` 返回 400；可以改成可选（此时使用最新版本）或指定默认版本；支持的版本默认从控制器映射里自动收集。Boot 4 只是把这些暴露成配置属性，并允许用户提供 `ApiVersionResolver`、`ApiVersionParser`、`ApiVersionDeprecationHandler` bean 做高级定制。

## 理由
- 官方博客说，目标是“为一个非常常见的实践和需求提供必要的构件”，而不是推荐某种版本方案；作者明确表示不在文章里讨论版本控制该怎么做。
- 用户反馈和关注度：#34565 开出时就得到不少支持（7 个表情反应），#33599 被它取代。
- 版本控制也是 Framework 7 决定不再给 `RestTemplate` 加新功能的例子之一：这个特性只做在 `RestClient` 上（见 [[Spring-Boot-4.2-resttemplate-deprecation|RestTemplate 废弃卡]]）。

## 反对意见与代价
- bclozel 在 #33599 里的保留意见：最佳实践因团队而异，版本没有统一含义，带外配置会隐藏请求格式。最终设计用“不选策略、只给构件”回应了前两点，第三点仍然存在：版本放在哪里是全局配置决定的，看单个控制器方法看不出来。
- 基线版本 `"1.2+"` 让一个方法同时服务多个版本，少写重复代码，但之后某个版本要改行为时，就得拆出新方法。
- 路径版本要在映射里声明 URI 变量，官方建议作为统一前缀配置，这会把路由和配置绑在一起。
- 默认必填：开启后所有没带版本的请求都会得到 400，旧客户端要么补版本，要么由服务端显式设成可选或给默认版本。
- 议题里没有看到对整体方向的反对。

## 我的解读
（解读）这里的“默认值”取舍很典型：框架拒绝替用户选“路径还是请求头”这种有争议的策略，但在“开了就要严格”这一点上给了一个偏保守的默认值（版本必填）。这和 [[Spring-Boot-virtual-threads-opt-in|虚拟线程默认关闭]] 是同一种性格：提供能力，把有争议的选择交给用户。从跨项目看，它和 [[KIP-896|Kafka 的协议版本]]、[[Go-60078|Go 用 go.mod 版本行决定语义]] 是同一类问题：怎么让新旧客户端在一个系统里共存，只是 Spring 把这套机制交给了用户自己的 API。

## 结果回顾
（待补：过一两年回来写，当初的判断对不对。比如社区最后主要用哪种版本方式，默认必填有没有被放宽。）

## 相关卡片
- [[主题-默认值与用户选择]]
- [[主题-向后兼容与破坏性变更]]
- [[Spring-Boot-4.2-resttemplate-deprecation|Spring 7.1 / Boot 4.2 废弃 RestTemplate]]
- [[Spring-Boot-virtual-threads-opt-in|Spring Boot 3.2 的虚拟线程默认关闭]]
- [[KIP-896|Kafka 4.0 移除旧客户端协议版本]]
- [[Go-60078|Go 1.22 用 go.mod 的 go 版本行控制循环变量语义]]

## 来源
- [API Versioning in Spring（2025-09-16，Rossen Stoyanchev）](https://spring.io/blog/2025/09/16/api-versioning-in-spring/) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 1
- [spring-framework#34565 API Versioning Support](https://github.com/spring-projects/spring-framework/issues/34565) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 1
- [spring-framework#33599 Support Versioning in Request Mappings](https://github.com/spring-projects/spring-framework/issues/33599) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 2
- [Spring Framework 参考文档：API Versioning（7.0 版）](https://docs.spring.io/spring-framework/reference/7.0-SNAPSHOT/web/webmvc-versioning.html) ，来源卡 [[来源-Spring-参考文档]]，本条内容可信度 1（抓取到的是 7.0.13-SNAPSHOT 页面）
- [Spring Boot 4.0 Release Notes：API Versioning](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Release-Notes) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
