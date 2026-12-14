---
type: 版本
project: java
id: JDK-27
title: JDK 27 版本总览
version: "27"
released: 2026-09-15
sources:
  - "[[来源-Java-Oracle-文档]]"
  - "[[来源-Java-OpenJDK-版本页]]"
rating: A1
recorded: 2026-12-14
---

# JDK 27 版本总览

## 概况
JDK 27 于 2026-09-15 正式发布（Oracle 发布说明的发布日期是这一天，Oracle 同日发布新闻稿宣布 Java 27 可用），完整版本号 build 27+35，对应规范 Java SE 27（JSR 402）。这一版交付 9 个 JEP，重点是两项默认值改动（G1 成为所有环境的默认回收器、紧凑对象头默认开启）和安全方面的后量子混合密钥交换（TLS 1.3）、JFR 记录在进程内脱敏；另外 Oracle 发布说明列出移除了实验性的 JVMCI 接口。

## 全部提案
共 9 个 JEP，Oracle 发布说明的“Major New Functionality”和新闻稿列出的都是这 9 个。

### 语言
- **JEP 532：** 模式匹配、`instanceof` 和 `switch` 支持所有基本类型。状态：第 5 次预览。

### 核心库
- **[[JEP-526|JEP 531]]：** Lazy Constants API，持有不可变数据、被 JVM 当作真正的常量优化，初始化时机比 `final` 字段灵活。状态：第 3 次预览。
- **[[JEP-505|JEP 533]]：** 结构化并发，把一组相关的并发子任务当成一个工作单元处理错误和取消。状态：第 7 次预览。
- **JEP 537：** Vector API，表达能在运行时编译成 CPU 向量指令的计算。状态：孵化（第 12 轮）。

### 安全
- **JEP 527：** 为 TLS 1.3 实现后量子混合密钥交换（把抗量子算法和传统算法结合，支持 X25519MLKEM768、SecP256r1MLKEM768、SecP384r1MLKEM1024），使用 `javax.net.ssl` 的应用无需改代码即可受益。状态：正式。
- **JEP 538：** 在密钥、证书、CRL 对象和 PEM 文本格式之间编码、解码的 API。状态：第 3 次预览。

### HotSpot、GC 与运行时
- **[[JEP-523|JEP 523]]：** G1 成为所有环境（不再只是服务器级环境）的默认垃圾回收器。状态：正式。
- **[[JEP-534|JEP 534]]：** 紧凑对象头成为 HotSpot 的默认对象头布局，64 位平台上对象头从 96 位降到 64 位。状态：正式。

### 监控与工具
- **JEP 536：** JFR 在数据离开进程前就对命令行参数、环境变量和系统属性的初始值做脱敏，避免记录泄露敏感信息。状态：正式。

## 其他重要变化
- **移除实验性的 JVM 编译器接口（JVMCI）：** 一并移除 `jdk.internal.vm.ci`、`jdk.graal.compiler` 等模块和所有名字含 JVMCI 的参数以及 `-XX:+UseGraalJIT`。
- **紧凑对象头默认开启，** 仍可用 `-XX:-UseCompactObjectHeaders` 关闭，但这个开关计划以后弃用并移除。
- **`UseCompressedClassPointers` 作废：** JVM 一律压缩类指针，传这个参数只会得到警告。
- **G1 的 `MinHeapFreeRatio`、`MaxHeapFreeRatio` 默认值从 40/70 改为 0/100，** 基本关掉了 Full GC 后据此触发的堆伸缩。
- **`-XX:InitiatingHeapOccupancyPercent` 改名为 `-XX:G1IHOP`，** 旧名作为已弃用的别名保留。
- **JFR 默认脱敏**（见 JEP 536），可用 `-XX:FlightRecorderOptions:redact-key=none,redact-argument=none` 关掉默认过滤；`jdk.SystemProcess` 事件不再记录命令行参数；使用分代 ZGC 时禁用 `jdk.OldObjectSample` 事件。
- **TLS：** 默认支持 TLS 1.3 证书压缩（zlib）；默认命名组去掉 ffdhe6144、ffdhe8192；`javax.net.debug` 的选项组合校验更严格。
- **ML-KEM、ML-DSA 私钥默认改用 seed 编码，** 这一版生成的私钥旧版本默认读不了，可用 `jdk.mlkem.pkcs8.encoding`、`jdk.mldsa.pkcs8.encoding` 设为 `expandedKey` 兼容。
- **内置 HttpServer 的路径匹配从字符串前缀改为路径前缀**（`/foo` 不再匹配 `/foobar`），可用新系统属性 `sun.net.httpserver.pathMatcher` 暂时恢复旧行为。
- **JSON 格式线程转储中的线程 ID、线程数和进程 ID 改为数字类型。**
- **`-XX:AOTMode=required` 成为 `-XX:AOTMode=on` 的别名，** 后者以后会弃用。
- **新增：** jcmd 的 Bash 自动补全脚本、`VM.security_properties` 诊断命令；安全属性 `jdk.security.password.allowSystemIn`；`KeyStore.getCreationInstant`；FFM 支持在下行调用前初始化线程本地执行状态；CLDR 升级到 48.2。

## 弃用与移除
- **移除：** JVMCI 及 Graal 编译器相关模块和参数；Linux 上 `jdk.lang.Process.launchMechanism=VFORK`；`ThreadPoolExecutor.finalize()`；`java.locale.useOldISOCodes` 的支持（设置后无效并警告）；启动器选项 `-noclassgc`、`-noverify`、`-verifyremote` 和 `-Xverify:none`；LDAP 服务提供者不再默认设置 `java.naming.factory.control/object/state`；无人维护的翻译资源（只保留英、日、德、简体中文，`java.desktop` 例外）；SA 的 `printmdo` 命令。
- **作废：** `UseCompressedClassPointers`。
- **弃用：** `-XX:InitiatingHeapOccupancyPercent` 这个旧名；Oracle 发布说明这一版没有单独的“Deprecated Features and Options”小节，有无其他弃用项未核实。

## 升级要注意
- 小内存、单核容器里原来默认用 Serial 的服务，升级后会改用 G1，内存和吞吐表现可能不同；需要 Serial 的要显式指定 `-XX:+UseSerialGC`（见 [[JEP-523|JEP-523]]）。
- 紧凑对象头默认开启，堆占用通常会下降；遇到问题可以先用 `-XX:-UseCompactObjectHeaders` 关闭，但这个开关计划以后弃用并移除（见 [[JEP-534|JEP-534]]）。
- 启动脚本里还带着 `-noverify`、`-Xverify:none`、`-noclassgc`、`UseCompressedClassPointers` 或任何 JVMCI、`UseGraalJIT` 参数的，要先清理。
- 子类覆盖 `ThreadPoolExecutor.finalize()` 并调用 `super.finalize()` 的代码会改为调用 `Object.finalize()`，可能因 `throws Throwable` 编译失败。
- 和旧版本交换 ML-KEM、ML-DSA 私钥，或用不支持 Generic 密钥的自定义 JCE 提供者做 TLS 1.3 密钥协商的，要先测试；后者握手失败时可设 `jdk.tls.t13KeyDerivationAlgorithm=TlsPremasterSecret` 恢复旧行为。
- 解析 JFR 记录或 JSON 线程转储的工具：脱敏和字段类型变化会影响输出。

## 有决策卡的
- [[JEP-523|Java 不再在小内存、单核环境里默认选 Serial，所有环境默认都用 G1 垃圾回收器]]（JEP 523）
- [[JEP-534|Java 把紧凑对象头分三步从实验特性变成默认布局，旧的 12 字节对象头先弃用、暂不移除]]（JEP 534）
- [[JEP-505|Java 结构化并发连续多轮预览，并在 JDK 25 的第五次预览中重做 API（工厂方法加 Joiner）]]（JEP 533）
- [[JEP-526|Java 在第二次预览中把 Stable Values 改名为 Lazy Constants，去掉命令式的 set 方法，只保留“构造时给出计算函数”一种用法]]（JEP 531）

## 相关卡片
- 上一版：[[JDK-26|JDK 26 版本总览]]
- 下一版：JDK 28 版本总览（尚未写卡；JDK 28 计划 2027-03 GA，见 [[JEP-401|值对象]]、[[JEP-540|JSON API]] 两张卡）

## 来源
- [JDK 27 Release Notes（Oracle）](https://www.oracle.com/java/technologies/javase/27-relnote-issues.html)，来源卡 [[来源-Java-Oracle-文档]]，本条内容可信度 1（发布日期、9 个 JEP 和各项变化与 Oracle 新闻稿一致）
- [Oracle Releases Java 27 and Strengthens Post-Quantum Cryptography Support（Oracle 新闻稿，2026-09-15）](https://www.oracle.com/news/announcement/oracle-releases-java-27-and-strengthens-post-quantum-cryptography-support-2026-09-15/)，来源卡 [[来源-Java-Oracle-文档]]，本条内容可信度 1（宣布 Java 27 可用、交付 9 个 JEP）
- [JDK 27 项目页](https://openjdk.org/projects/jdk/27/)，来源卡 [[来源-Java-OpenJDK-版本页]]，本条内容可信度 2（写卡时 openjdk.org 无法直接访问，缓存快照只列了 JEP 527，不能用来核对完整列表）
- 交叉核对：InfoQ《Java 27 released》（2026-09）同样列出这 9 个 JEP；InfoQ 没有来源卡，只用来核对数量
