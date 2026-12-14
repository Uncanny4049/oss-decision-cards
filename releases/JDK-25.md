---
type: 版本
project: java
id: JDK-25
title: JDK 25 版本总览
version: "25"
released: 2025-09-16
sources:
  - "[[来源-Java-Oracle-文档]]"
  - "[[来源-Java-JEP]]"
  - "[[来源-Java-OpenJDK-版本页]]"
rating: A1
recorded: 2026-12-14
---

# JDK 25 版本总览

## 概况
JDK 25 于 2025-09-16 正式发布（Oracle 发布说明的发布日期和 Oracle 新闻稿日期都是这一天），完整版本号 build 25+37，对应规范 Java SE 25（JSR 400）。Oracle 新闻稿称这一版交付 18 个 JEP，并计划为 Java 25 提供至少八年的长期支持（LTS）。重点是一批语言特性定稿（模块导入声明、紧凑源文件和实例 main 方法、灵活的构造器体）、作用域值和 KDF API 转正，以及围绕 AOT 缓存（Leyden）和 JFR 的启动、监控改进。

## 全部提案
共 18 个 JEP。前 16 个见 Oracle 发布说明的“Major New Functionality”和新闻稿；JEP 503、521 Oracle 发布说明没有列出，依据 openjdk.org 的 JEP 页面（状态 Closed / Delivered，Release 25）。

### 语言
- **JEP 507：** 模式匹配、`instanceof` 和 `switch` 支持所有基本类型。状态：第 3 次预览。
- **JEP 511：** 模块导入声明，一句 `import module` 就能导入某个模块导出的全部包，导入方本身不必是模块。状态：正式。
- **[[JEP-512|JEP 512]]：** 紧凑源文件和实例 main 方法，初学者不必先学类、`static` 等大程序用的概念就能写第一个程序。状态：正式。
- **JEP 513：** 灵活的构造器体，允许在 `super(...)`/`this(...)` 之前写语句（不能引用正在构造的对象，但可以初始化字段、做校验）。状态：正式。

### 核心库
- **[[JEP-526|JEP 502]]：** Stable Values API，JVM 把它当常量优化，初始化时机比 `final` 字段灵活（JDK 26 改名为 Lazy Constants）。状态：第 1 次预览。
- **[[JEP-505|JEP 505]]：** 结构化并发，把一组相关的并发子任务当成一个工作单元处理错误和取消；这一版重做了 API（工厂方法加 Joiner）。状态：第 5 次预览。
- **JEP 506：** 作用域值（Scoped Values），在线程内和子线程间共享不可变数据，比 ThreadLocal 更易推理、开销更低。状态：正式。
- **JEP 508：** Vector API，表达能在运行时编译成 CPU 向量指令的计算。状态：孵化（第 10 轮）。

### 安全
- **JEP 470：** 在密钥、证书、CRL 对象和 PEM 文本格式之间编码、解码的 API。状态：第 1 次预览。
- **JEP 510：** 密钥派生函数（KDF）API，如 HKDF。状态：正式。

### HotSpot、GC 与运行时
- **[[JEP-534|JEP 519]]：** 紧凑对象头从实验特性变为产品特性，`-XX:+UseCompactObjectHeaders` 不再需要解锁实验选项，但默认仍关闭。状态：正式。
- **JEP 514：** AOT 命令行易用性，简化常见场景下创建 AOT 缓存所需的命令，加快应用启动。状态：正式。
- **JEP 515：** AOT 方法剖析，把上一次运行的方法执行剖析数据放进 AOT 缓存，JIT 启动后即可编译热点代码，缩短预热。状态：正式。
- **JEP 521：** Shenandoah 的分代模式从实验特性变为产品特性。状态：正式（Oracle 发布说明未列，依据 JEP 页面）。

### 监控与工具
- **JEP 509：** JFR 在 Linux 上采集更准确的 CPU 时间剖析数据。状态：实验。
- **JEP 518：** JFR 协作式采样，只在安全点遍历线程栈，提高异步采样的稳定性。状态：正式。
- **JEP 520：** JFR 通过字节码插桩支持方法计时和调用追踪。状态：正式。

### 移除
- **JEP 503：** 移除 32 位 x86 移植的源代码和构建支持（JDK 24 由 JEP 501 标为待移除）。状态：正式（Oracle 发布说明未列，依据 JEP 页面）。

## 其他重要变化
- **Oracle JDK 移除实验性的 Graal JIT：** Oracle 发布说明把它列在“Removed Features and Options”，只涉及 Oracle JDK 里原本可选的 Graal JIT。
- **ForkJoinPool 实现 ScheduledExecutorService：** 新增 `submitWithTimeout`；`CompletableFuture`、`SubmissionPublisher` 中未指定 Executor 的异步方法一律使用公共池，即使公共池并行度小于 2 也不再为每个任务新建线程。
- **TLS/DTLS 1.2 握手签名默认禁用 SHA-1。**
- **非本地 `file://server/...` URL 不再回退到 FTP，** 改为抛 `MalformedURLException`。
- **JFR 的 Socket、文件读写事件阈值从 20 ms 降到 1 ms，** 同时默认限流每秒 100 个；异常事件也默认限流。
- **`System.console()` 默认实现不再基于 JLine，** 恢复为 JDK 20、21 时的需要主动开启。
- **Windows 上 `File.delete` 不再删除只读文件，** 可用 `-Djdk.io.File.allowDeleteReadOnlyFiles=true` 恢复旧行为。
- **jpackage 生成运行时镜像时默认不再包含服务绑定，** 需要时加 jlink 的 `--bind-services`。
- **新增系统属性 `stdin.encoding`；** `Inflater`、`Deflater` 实现 `AutoCloseable`；HttpClient 新增限制响应体字节数的 `limiting` 方法。
- **G1 减少记忆集开销、改进混合回收的区域选择以降低停顿尖峰。**

## 弃用与移除
- **移除：** 32 位 x86 移植（JEP 503）；Oracle JDK 的实验性 Graal JIT；一批旧 JMX 兼容系统属性（如 `jmx.invoke.getters`）；PerfData 周期采样及 `-XX:PerfDataSamplingInterval`（已作废）；`sun.rt._sync*` 性能计数器（改用 JFR 事件）；SunPKCS11 的 PBE 相关 `SecretKeyFactory` 实现；诊断参数 `GCLockerRetryAllocationCount`；Swing `BasicSliderUI()` 无参构造器；cacerts 中过期的 Baltimore CyberTrust 根证书和两个 Camerfirma 根证书。
- **行为收紧：** 带 `stream` 参数的两个 `java.net.Socket` 构造器传 `false` 时抛 `IllegalArgumentException`，不能再用来建数据报套接字，以后会移除。
- **弃用：** `-XX:UseCompressedClassPointers`（以后只保留压缩类指针模式）；Linux 上 `jdk.lang.Process.launchMechanism=VFORK`；`java.locale.useOldISOCodes`（设为 true 已不起作用并打印警告）；JMX `DescriptorSupport` 的 XML 互转（待移除）。
- **待移除的权限类：** `RuntimePermission`、`FilePermission`、`PropertyPermission`、`ReflectPermission` 等二十多个只在 Security Manager 下才有用的权限类，以及 `URLConnection.getPermission`，都标为待移除（背景见 [[JEP-411|Security Manager 被弃用并永久禁用]]）。

## 升级要注意
- 用 `--enable-preview` 的代码：结构化并发在 JDK 25 重做了 API，JDK 21–24 的预览写法要改（见 [[JEP-505|JEP-505]]）；Stable Values 到 JDK 26 又改名重做（见 [[JEP-526|JEP-526]]）。
- 依赖 Socket/文件 JFR 事件默认阈值的监控，在 JDK 25 默认配置下会看到更多、但被限流的事件。
- 已知问题：`LocalDate`、`YearMonth` 等几个 `java.time` 类的 **Class 对象**（不是实例）序列化与旧版本不兼容；`ClassValue.get` 在调用过 `remove` 后变慢（影响 Scala 2.12 标准库等）；THP 为 `madvise` 模式时 `-XX:+UseTransparentHugePages` 对 G1 不生效。以上来自发布说明的 Known Issues，后续更新版本是否修复未核实。
- Windows 上依赖 `File.delete` 删除只读文件、或依赖带尾随空格路径的代码会表现不同。
- 还在用 32 位 x86 构建的环境无法升级到 JDK 25。

## 有决策卡的
- [[JEP-512|Java 为初学者和小程序提供“紧凑源文件”和实例 main 方法，定稿时宁可多写 IO. 前缀，也不让小程序和普通类成为两种写法]]（JEP 512）
- [[JEP-505|Java 结构化并发连续多轮预览，并在 JDK 25 的第五次预览中重做 API（工厂方法加 Joiner）]]（JEP 505）
- [[JEP-526|Java 在第二次预览中把 Stable Values 改名为 Lazy Constants，去掉命令式的 set 方法，只保留“构造时给出计算函数”一种用法]]（JEP 502）
- [[JEP-534|Java 把紧凑对象头分三步从实验特性变成默认布局，旧的 12 字节对象头先弃用、暂不移除]]（JEP 519）

## 相关卡片
- 下一版：[[JDK-26|JDK 26 版本总览]]
- 背景：[[JEP-411|Java 弃用并最终永久禁用 Security Manager，不再提供进程内沙箱]]（本版把一批权限类标为待移除）
- 背景：[[JEP-444|Java 用 JVM 调度的虚拟线程（用户态线程）支持高并发，而不是引入 async/await 或推广响应式风格]]（作用域值、结构化并发都以虚拟线程为前提）

## 来源
- [JDK 25 Release Notes（Oracle）](https://www.oracle.com/java/technologies/javase/25-relnote-issues.html)，来源卡 [[来源-Java-Oracle-文档]]，本条内容可信度 1（发布日期、16 个 JEP 和各项变化与 Oracle 新闻稿一致）
- [Oracle Releases Java 25（Oracle 新闻稿，2025-09-16）](https://www.oracle.com/news/announcement/oracle-releases-java-25-2025-09-16/)，来源卡 [[来源-Java-Oracle-文档]]，本条内容可信度 1（18 个 JEP、LTS 计划）
- [JEP 503: Remove the 32-bit x86 Port](https://openjdk.org/jeps/503)、[JEP 521: Generational Shenandoah](https://openjdk.org/jeps/521)，来源卡 [[来源-Java-JEP]]，本条内容可信度 2（只读到页面的缓存副本，状态为 Closed / Delivered、Release 25；与新闻稿“18 个 JEP”的总数吻合）
- [JDK 25 项目页](https://openjdk.org/projects/jdk/25/)，来源卡 [[来源-Java-OpenJDK-版本页]]，本条内容可信度 2（写卡时 openjdk.org 无法直接访问，只读到较早的缓存快照，GA 日期 2025-09-16 与 Oracle 一致，JEP 列表不完整）
