---
type: 决策
project: spring
id: Spring-Boot-4-launch-script-removal
title: Spring Boot 4 移除“完全可执行 jar”的内嵌启动脚本，uber jar 只保留 java -jar 一种运行方式
status: 已实现
proposed: 2025-10         # 议题 #47666（vpavic）2025-10-16 开出；更早在 #28453 里提过，日期未核实
decided: 2025-10          # 2025-10-20 关闭，里程碑 4.0.0-RC1
versions: "4.0.0-RC1（2025-10）移除；4.0.0（2025-11-20 GA）起 Maven 插件不再接受 executable 参数；4.1 发布说明和 4.2 各里程碑的发布说明里都没有恢复"
topics:
  - "[[主题-向后兼容与破坏性变更]]"
  - "[[主题-性能与资源占用]]"
sources:
  - "[[来源-Spring-GitHub-议题]]"
  - "[[来源-Spring-Wiki-发布说明]]"
rating: A1
recorded: 2026-12-14
review_after: 2027-12
---

# Spring Boot 4 移除“完全可执行 jar”的内嵌启动脚本，uber jar 只保留 java -jar 一种运行方式

## 问题
Boot 的 Maven / Gradle 插件可以在 uber jar 前面拼上一段 shell 脚本，让 jar 在 Unix 上直接 `./app.jar` 运行，还能当作 SysVinit（init.d）服务管理。#47666 的开题者指出：systemd 成为主流发行版默认已经约十年；SysVinit 这部分支持复杂、文档不全；启动脚本的集成测试又慢又耗资源。

## 考虑过的方案
- **先废弃、再移除 SysVinit 部分，保留脚本本身：** 这是 #47666 原本提出的范围。
- **整段移除启动脚本：** 讨论后被采纳，比原提议走得更远。
- **保持现状：** 维护者认为长期维护和测试成本不值得。
- **用户侧的替代：** 维护者建议 Gradle 的 application 插件、Maven 的 assembly 插件，即“发一个 zip，解压后运行 bin 下的脚本”；作为服务运行则交给 systemd 等 init 系统。

## 最终选择
4.0.0-RC1 删除了嵌入启动脚本的能力。迁移指南写明：“完全可执行” jar 的内嵌启动脚本已移除，uber jar 仍可用 `java -jar` 运行，替代方案是 Gradle 的 application 插件。到 4.0.0 GA，Maven 插件遇到旧的 `executable` 参数会直接报“未知参数”。同一版本还移除了 classic uber jar loader，并且默认不再把 optional 依赖打进 uber jar。

## 理由
- 迁移指南：脚本只适用于 Unix，而且和官方的“高效部署”建议冲突。
- wilkinsona：团队规模小，要集中精力；bash 不是团队的长项，脚本有些问题团队修不好，维护和测试成本是持续的。
- philwebb 宣布整段移除时说，脚本给一些工具带来问题，也和最近“把 jar 解开运行以提升性能”的方向不一致。
- snicoll：启动脚本也不适合命令行工具，CLI 应该绕过 Boot 的 loader 以便快速启动。vpavic 补充说，脚本处理的很多事本该由 init 系统负责。

## 反对意见与代价
- 议题里有用户贴出自救办法：用 Ant 插件或 Exec 插件把自己的脚本拼到 jar 前面。garretwilson 认为在父 POM 里额外生成脚本、改权限是“一个巨大、丑陋的 hack”，并担心跨平台问题；wildcart 的办法也只在 Linux 上测过。
- wildcart 希望 Maven 插件文档注明 `executable` 已在 Boot 4 移除，方便升级时构建失败的人找到原因。
- #48287（4.0.0 发布后）：有用户在多个项目里用 `executable` 参数把应用打成 Debian 包里的服务，升级即失败。wilkinsona 只回复了迁移指南和 #47666 的链接。
- 代价由靠 init.d 或 `./app.jar` 部署的团队承担，需要改用 systemd unit、打包插件或自己维护脚本。

## 我的解读
（解读）这是一个“能力被收回、没有一对一替代品”的决定，和 [[JEP-411|Java 移除 Security Manager]] 的逻辑相似：维护者判断这块能力的使用者少、维护成本高，而且和主线方向冲突，于是选择删除而不是修。主线方向在这里是容器化和“解开 jar 运行”（配合 CDS / AOT 缓存），和 [[Spring-AOT-native-in-core|AOT 收进核心]] 一脉相承。原提议只想去掉 SysVinit，结果整段删除，说明维护者一旦开始算成本，往往会顺势砍得更多。

## 结果回顾
（待补：过一两年回来写，当初的判断对不对。比如是否出现了被广泛使用的第三方替代插件。）

## 相关卡片
- [[主题-向后兼容与破坏性变更]]
- [[主题-性能与资源占用]]
- [[Spring-AOT-native-in-core|Spring 把 AOT 和原生镜像支持收进核心]]
- [[Spring-Boot-4-modularization|Spring Boot 4 拆分自动配置大 jar]]
- [[JEP-411|Java 弃用并永久禁用 Security Manager]]

## 来源
- [spring-boot#47666 Remove support for embedded jar launch scripts](https://github.com/spring-projects/spring-boot/issues/47666) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 1
- [spring-boot#48287 Release 4.0.0 - spring-boot-maven-plugin: missing executable parameter](https://github.com/spring-projects/spring-boot/issues/48287) ，来源卡 [[来源-Spring-GitHub-议题]]，本条内容可信度 2
- [Spring Boot 4.0 Migration Guide：Embedded executable uber jar launch scripts](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 1
- [Spring Boot 4.1 Release Notes（没有恢复启动脚本的条目）](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.1-Release-Notes) ，来源卡 [[来源-Spring-Wiki-发布说明]]，本条内容可信度 2
