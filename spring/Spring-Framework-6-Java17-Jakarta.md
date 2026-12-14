---
type: 决策
project: spring
id: Spring-Framework-6-Java17-Jakarta
title: Spring Framework 6 和 Spring Boot 3 把基线一次提到 Java 17 和 Jakarta EE（javax 改为 jakarta）
status: 已实现
proposed: 2021-09
decided: 2022-11
versions: "Spring Framework 6.0（2022-11 GA）、Spring Boot 3.0（2022-11 GA）起要求 JDK 17+ 和 Jakarta EE 9+；Framework 7.0 / Boot 4.0 保持 JDK 17，Jakarta EE 提到 11"
topics:
  - "[[主题-向后兼容与破坏性变更]]"
sources:
  - "[[来源-Spring-官方博客]]"
  - "[[来源-Spring-Wiki-发布说明]]"
  - "[[来源-Spring-下游项目议题]]"
rating: A1
recorded: 2026-12-14
review_after: 2027-12
---

# Spring Framework 6 和 Spring Boot 3 把基线一次提到 Java 17 和 Jakarta EE（javax 改为 jakarta）

## 问题
Spring Framework 5.3 要同时支持 JDK 8 到 17、Java EE 7/8（javax 包名）。Java EE 移交 Eclipse 基金会后改名 Jakarta EE，API 包名从 `javax.*` 换成 `jakarta.*`，Tomcat 10、Jetty 11 等新版本只支持新包名。继续兼容旧基线，就用不上新的 Java 语言和 JVM 能力，也接不上 Jakarta EE 的后续版本。

## 考虑过的方案
- **以 Java 11 为基线：** 博客没有正式讨论，只指出 JDK 11 是过渡性的 LTS，商业支持比 JDK 8 短（2023 年底开始退出），JDK 17 带来的改进更多。
- **同时支持 javax 和 jakarta：** 来源里没有提到被评估过。
- **一次性切到 Java 17 + Jakarta EE 9：** 被采纳。

## 最终选择
2021-09 SpringOne 上宣布，Juergen Hoeller 随后发文：Framework 6 和 Boot 3 要求 JDK 17+、Jakarta EE 9+，运行环境至少 Tomcat 10 / Jetty 11。2022-11 两者 GA，Boot 3.0 在可能的地方直接选了 Jakarta EE 10 兼容的依赖。后来的调整：Framework 7.0（2025-11）保留 JDK 17 基线但推荐 JDK 25，Jakarta EE 提到 11；Boot 4.0 因此要求 Servlet 6.1，并移除了尚不兼容的 [[Spring-Boot-4-undertow-removal|Undertow]]（2026-04 维护者决定不再恢复）。

## 理由
- 新基线能带来更好的 API 设计和集成，为框架和用户“面向未来”。
- 到 2022 年底 JDK 17 已发布一年多，6.x 整条线可以继续吸收后续 Java 特性，计划支持到 JDK 29。
- 用长期维护换升级空间：5.3.x 和 Boot 2.x 进入延长的开源维护（5.3 开源支持到 2024，商业支持到 2026），用户可以按自己的节奏升级。2022-03 的跟进文章引用调查数据，说 62% 的受访者计划一年内升级到 JDK 17，并称反馈“非常正面”。

## 反对意见与代价
- 官方博客承认这个要求“乍听之下可能很激进”，但没有报告社区的反对声音。
- 代价落在生态上：要继续支持 Java 8 的库没法直接依赖 Spring 6。kubernetes-client/java 讨论过复制一份 spring-6 包（会造成代码重复和功能漂移），最后改成一个模块同时兼容 Boot 2/3、另加一个只给 Boot 3 用的 AOT 模块。openzipkin/brave 到 2024-02 才开议题支持 Spring 6，因为它还要编译出 Java 6/7 字节码，只能改成用多套 JDK 构建。
- 用户要改源码里的包名，还要同时升级容器。
- Reactor、Micrometer 等基础项目当时仍留在 JDK 8 基线，以便驱动类库继续跨栈发布。

## 我的解读
（解读）Spring 的做法是“大版本一次性跳到位 + 旧主线长期维护”，把兼容成本从框架内部转移到旧分支的维护期上，而不是在一个版本里同时背两套包名。这和 Java 自己用 LTS 节奏推动升级是一套逻辑：Spring 把 JDK 17 当作生态的“集合点”。值得对比的是，Spring 7 没有继续抬 JDK 基线，说明一次大跳之后，团队更愿意稳住最低要求。

## 结果回顾
（待补：过一两年回来写，当初的判断对不对。）

## 相关卡片
- [[主题-向后兼容与破坏性变更]]
- [[Spring-AOT-native-in-core|Spring 把 AOT 和原生镜像支持收进核心]]
- [[Spring-Boot-virtual-threads-opt-in|Spring Boot 3.2 的虚拟线程默认关闭]]
- [[Spring-Boot-4-undertow-removal|Spring Boot 4 移除 Undertow]]

## 来源
- [A Java 17 and Jakarta EE 9 baseline for Spring Framework 6（2021-09-02，Juergen Hoeller）](https://spring.io/blog/2021/09/02/a-java-17-and-jakarta-ee-9-baseline-for-spring-framework-6) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 1
- [An update on Java 17+ adoption（2022-03-28，Juergen Hoeller）](https://spring.io/blog/2022/03/28/an-update-on-java-17-adoption) ，来源卡 [[来源-Spring-官方博客]]，本条内容可信度 2
- [Spring Boot 3.0 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Release-Notes) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Framework 7.0 Release Notes](https://github.com/spring-projects/spring-framework/wiki/Spring-Framework-7.0-Release-Notes) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot 4.0 Migration Guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [kubernetes-client/java#2452 How to handle Spring + Java 8?](https://github.com/kubernetes-client/java/issues/2452) ，来源卡 [[来源-Spring-下游项目议题]]，本条内容可信度 2
- [openzipkin/brave#1418 Support spring 6](https://www.github.com/openzipkin/brave/issues/1418) ，来源卡 [[来源-Spring-下游项目议题]]，本条内容可信度 2
