# 开源项目设计决策卡片盒

这里记录大型开源项目在关键时刻遇到了什么问题、考虑过哪些方案、最后怎么选、为什么这么选。目前追踪 Kafka、Spring 全家桶、Go 和 Java。

用 Obsidian 打开这个文件夹即可阅读，卡片之间用 `[[双链]]` 连接，主题卡把不同项目里的同类问题放在一起对照。GitHub 网页上双链不会变成可点的链接，建议在 Obsidian 里看。

## 卡片怎么组织
- **决策卡**（`kafka/`、`spring/`、`go/`、`java/`）：一张卡只写一个决策，标题是一句完整的话。正文分成问题、考虑过的方案、最终选择、理由、反对意见与代价、我的解读、结果回顾。前几节只写来源里有的事实，自己的判断只放在“我的解读”。
- **主题卡**（`hubs/`）：把同一类问题在不同项目里的决策链在一起，比如“并发模型”“向后兼容与破坏性变更”。跨项目的对照最值得看。
- **版本总览卡**（`releases/`）：每个正式版本一张，按官方发布公告和发布说明列出这一版的全部 KIP 或 JEP 和重要变化（不列普通 bug 修复），有决策卡的直接链过去。适合按版本浏览，决策卡适合按问题浏览。
- **来源卡**（`sources/`）：每个发布渠道一张，比如 Kafka 的 KIP 维基、OpenJDK 的 JEP 索引。可靠性只在这里评一次。
- **模板和规则**（`_templates/`）：新写卡片时复制模板，规则写在 [[写卡规则]]。

## 去哪里找原始材料
- **Kafka：** KIP（Kafka Improvement Proposals）维基、dev 邮件列表、发布公告。
- **Spring：** 没有正式提案流程，主要看 GitHub 议题、各项目 wiki 上的发布说明和迁移指南、spring.io 博客。
- **Go：** golang/proposal 里的设计文档、golang/go 的 proposal 议题、go.dev 博客和发布说明。
- **Java：** openjdk.org 上的 JEP、各项目（Loom、Amber、Valhalla）的设计笔记和邮件列表。

## 评级（Admiralty 代码）
每张卡的 `rating` 由两部分拼成，比如 A1：
- **来源可靠性：** A 完全可靠，B 通常可靠，C 还算可靠，D 通常不可靠，E 不可靠，F 无法判断。
- **内容可信度：** 1 已被其他独立来源证实，2 很可能是真的，3 可能是真的，4 存疑，5 不太可能，6 无法判断。

已经随正式版本发布、发布说明也写了的决策一般是 A1；只通过了提案还没落地的一般是 A2。

## 网页阅读（网站）
网站地址：<https://uncanny4049.github.io/oss-decision-cards/>，有按项目分组的目录、中文全文搜索、深色模式，还有一个能按项目、类型、状态、评级和主题筛选的[全部卡片](https://uncanny4049.github.io/oss-decision-cards/all/)页。网站用 Astro（Starlight 主题）生成，代码都在 `site/` 里：它把每张卡的 front matter 读成结构化数据，所有卡片的数据也能直接下载：<https://uncanny4049.github.io/oss-decision-cards/cards.json>。每次推送到 main，GitHub Actions 工作流 `.github/workflows/publish-site.yml` 都会重新生成并发布到 GitHub Pages。卡片本身不用为网站改格式，`_templates/` 里的模板不上网站。

本地预览：装好 Node.js 22.23 以上（或 24），运行 `cd site && npm ci && npm run dev`。这会在 `site/node_modules/` 里装很多文件，用 Obsidian 的话，可以在“设置 > 文件与链接 > 排除的文件”里加上 `site/`。

## 网页阅读（Wiki）
仓库的 [Wiki](https://github.com/Uncanny4049/oss-decision-cards/wiki) 由 `scripts/build_wiki.py` 从卡片自动生成：每次推送到 main，GitHub Actions 工作流 `.github/workflows/publish-wiki.yml` 都会重新生成并推送。要改内容就改仓库里的卡片，直接在 Wiki 上改会在下次同步时被覆盖。

## 维护习惯
- 每张卡都写了版本和写卡日期，`review_after` 是建议回来复查的时间，到时补上“结果回顾”，看当初的判断对不对。
- 卡片 front matter 里标了“未核实”的日期或细节，是写卡时原始页面没能确认的，复查时优先补。

## 主题卡
- [[主题-并发模型]]
- [[主题-泛型与类型系统]]
- [[主题-错误处理与空值]]
- [[主题-向后兼容与破坏性变更]]
- [[主题-默认值与用户选择]]
- [[主题-把外部组件收进核心]]
- [[主题-性能与资源占用]]
- [[主题-被否决或撤回的提案]]
- [[主题-预览与实验阶段]]

## 决策卡索引（截至 2026-12-14）

### 版本总览卡（9 张）
- **Kafka：** [[Kafka-4.2|4.2.0]]（2026-02-17）、[[Kafka-4.3|4.3.0]]（2026-05-22）、[[Kafka-4.4|4.4.0]]（2026-10-22）
- **Java：** [[JDK-25|JDK 25]]（2025-09-16）、[[JDK-26|JDK 26]]（2026-03-17）、[[JDK-27|JDK 27]]（2026-09-15）
- **Spring Boot：** [[Spring-Boot-4.0|4.0]]（2025-11-20）、[[Spring-Boot-4.1|4.1]]（2026-06-10）、[[Spring-Boot-4.2|4.2]]（2026-11-19）

### Kafka（14 张）
- [[KIP-1023|Kafka 允许分层存储主题的空 follower 从“最后上传位移”开始复制，把当年被否决的快速方案做成默认关闭的开关]]（已实现）
- [[KIP-1034|Kafka Streams 把死信队列做进异常处理器的返回值，而不是在 DSL 里加新算子]]（已实现）
- [[KIP-1071|Kafka Streams 不直接复用消费者组协议，而是新建 streams 组类型，把任务分配和拓扑元数据搬到 broker 端]]（已实现）
- [[KIP-1150|Kafka 接受“无盘主题”方向，让按主题选择的新主题类型直接以对象存储为主存储]]（已接受）
- [[KIP-1191|Kafka 让 broker 为共享组写死信队列，并用命名前缀、主题级开关和默认不自动建主题来防止越权写入]]（已实现）
- [[KIP-1241|Kafka 允许分层存储推迟上传仍在本地保留期内的日志段，用时间和字节两个阈值控制，默认仍立即上传]]（已实现）
- [[KIP-1244|Kafka 依据下载量和维护状况，决定 4.3 弃用、5.0 删除 Kafka Streams 的 Scala 封装库 streams-scala]]（已接受）
- [[KIP-1274|Kafka 分三个大版本把 KafkaConsumer 从经典再平衡协议迁走：4.3 只提示，5.0 改默认并弃用，6.0 移除]]（已接受）
- [[KIP-405|Kafka 引入分层存储，把已写完的日志段挪到对象存储等远端系统]]（已实现）
- [[KIP-500|Kafka 用内置的 Raft 元数据仲裁（KRaft）取代 ZooKeeper]]（已实现）
- [[KIP-848|Kafka 把消费者组的分区分配从客户端搬到 broker 端，并取消全组同步的再平衡]]（已实现）
- [[KIP-892|Kafka Streams 用“写入先进事务缓冲、随提交落盘”的事务状态存储，让精确一次模式出错后不再清空重建本地状态]]（已实现）
- [[KIP-896|Kafka 在 4.0 放弃“永远支持所有协议版本”，移除 2.1 之前的旧客户端协议版本]]（已实现）
- [[KIP-932|Kafka 用“共享组”在普通主题上支持队列式消费，而不是新增一种队列对象]]（已实现）

### Spring 全家桶（13 张）
- [[Spring-AOT-native-in-core|Spring 把实验项目 Spring Native 的 AOT 引擎收进 Framework 6 和 Boot 3，原生镜像成为正式支持]]（已实现）
- [[Spring-Boot-4-api-versioning|Spring Framework 7 和 Spring Boot 4 内置 API 版本控制，只提供构件和配置项，不替用户规定版本策略]]（已实现）
- [[Spring-Boot-4-jackson-3|Spring Boot 4 默认改用 Jackson 3，Jackson 2 只保留为一个已废弃的过渡模块]]（已实现）
- [[Spring-Boot-4-launch-script-removal|Spring Boot 4 移除“完全可执行 jar”的内嵌启动脚本，uber jar 只保留 java -jar 一种运行方式]]（已实现）
- [[Spring-Boot-4-modularization|Spring Boot 4 把单个 spring-boot-autoconfigure 大 jar 拆成按技术划分的模块，并用 classic starter 过渡]]（已实现）
- [[Spring-Boot-4-opentelemetry-starter|Spring Boot 4 推出自己的 spring-boot-starter-opentelemetry，用 Micrometer 埋点加 OTLP 协议接入 OpenTelemetry，而不是推荐 OTel 的 Java agent 或其官方 starter]]（已实现）
- [[Spring-Boot-4-spock-groovy5|Spring Boot 4 为升级到 Groovy 5 暂时去掉 Spock 集成，等 Spock 支持 Groovy 5 之后在 4.1 恢复]]（已实现）
- [[Spring-Boot-4-undertow-removal|Spring Boot 4 因 Undertow 不支持 Servlet 6.1 而移除对它的支持，Undertow 跟上之后也决定不再恢复]]（已实现）
- [[Spring-Boot-4.2-resttemplate-deprecation|Spring Framework 7.1 和 Spring Boot 4.2 正式废弃 RestTemplate，阻塞式 HTTP 调用统一改用 RestClient，计划在 Framework 8 移除]]（已实现）
- [[Spring-Boot-virtual-threads-opt-in|Spring Boot 3.2 支持虚拟线程，但要用户用 spring.threads.virtual.enabled 主动打开]]（已实现）
- [[Spring-Framework-6-Java17-Jakarta|Spring Framework 6 和 Spring Boot 3 把基线一次提到 Java 17 和 Jakarta EE（javax 改为 jakarta）]]（已实现）
- [[Spring-Framework-7-JSpecify|Spring Framework 7 改用 JSpecify 声明空值安全，废弃自家基于 JSR 305 的空值注解]]（已实现）
- [[Spring-Framework-7-core-resilience|Spring Framework 7 把精简后的重试和并发限流收进核心，独立的 Spring Retry 项目随之归档]]（已实现）

### Go（7 张）
- [[Go-32437|Go 拒绝了 try 内置函数，并在 2025 年宣布不再推进错误处理的语法改动]]（已拒绝）
- [[Go-43651|Go 用“以接口为约束的类型参数”加入泛型，放弃了单独的 contracts 设计]]（已实现）
- [[Go-58894|Go 把工具链遥测从“默认开启、可退出”改为“默认只存本地、上传需用户主动开启”]]（已实现）
- [[Go-60078|Go 1.22 把 for 循环变量改成每次迭代一份，并用 go.mod 的 go 版本行控制新旧语义]]（已实现）
- [[Go-61405|Go 1.23 允许 for range 遍历函数，以“推送式”迭代器作为标准迭代协议]]（已实现）
- [[Go-71497|Go 新建 encoding/json/v2 和 jsontext，并把 v1 改为在 v2 之上实现，而不是直接修改 v1 的行为]]（已实现）
- [[Go-73581|Go 换用按内存页扫描的 Green Tea 垃圾回收器，先实验一版再设为默认]]（已实现）

### Java（15 张）
- [[JEP-401|Java 以“没有身份的值对象”作为 Valhalla 的第一步，在 JDK 28 预览，并把 Integer、LocalDate 等现有类就地迁移成值类]]（已接受）
- [[JEP-411|Java 弃用并最终永久禁用 Security Manager，不再提供进程内沙箱]]（已实现）
- [[JEP-444|Java 用 JVM 调度的虚拟线程（用户态线程）支持高并发，而不是引入 async/await 或推广响应式风格]]（已实现）
- [[JEP-451|Java 要求在运行中加载 agent 必须由应用方在启动参数里明确允许（“完整性默认”的一步）]]（已实现）
- [[JEP-465|Java 在两轮预览后撤回 String Templates，不在 JDK 23 中继续预览]]（已撤回）
- [[JEP-471|Java 分阶段弃用并移除 sun.misc.Unsafe 的内存访问方法，改用 VarHandle 和 FFM API]]（已实现）
- [[JEP-500|Java 准备让 final 真正不可变：通过深度反射修改 final 字段先打印警告，以后默认禁止，只有应用方能用启动参数放开]]（已实现）
- [[JEP-505|Java 结构化并发连续多轮预览，并在 JDK 25 的第五次预览中重做 API（工厂方法加 Joiner）]]（预览中）
- [[JEP-512|Java 为初学者和小程序提供“紧凑源文件”和实例 main 方法，定稿时宁可多写 IO. 前缀，也不让小程序和普通类成为两种写法]]（已实现）
- [[JEP-517|Java 的 HttpClient 支持 HTTP/3，但默认版本仍是 HTTP/2，要由应用主动选 HTTP/3，也不公开底层的 QUIC API]]（已实现）
- [[JEP-523|Java 不再在小内存、单核环境里默认选 Serial，所有环境默认都用 G1 垃圾回收器]]（已实现）
- [[JEP-526|Java 在第二次预览中把 Stable Values 改名为 Lazy Constants，去掉命令式的 set 方法，只保留“构造时给出计算函数”一种用法]]（预览中）
- [[JEP-534|Java 把紧凑对象头分三步从实验特性变成默认布局，旧的 12 字节对象头先弃用、暂不移除]]（已实现）
- [[JEP-540|Java 在 JDK 里加一个刻意做小的 JSON API（孵化模块），只管解析、遍历和生成，数据绑定和流式处理留给 Jackson 等第三方库]]（已接受）
- [[Java-generics-erasure|Java 在 JDK 5 用类型擦除实现泛型，以保证现有类能平滑地泛型化]]（已实现）

