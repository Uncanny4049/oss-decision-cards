---
type: 版本
project: java
id: JDK-26
title: JDK 26 版本总览
version: "26"
released: 2026-03-17
sources:
  - "[[来源-Java-Oracle-文档]]"
  - "[[来源-Java-OpenJDK-版本页]]"
rating: A1
recorded: 2026-12-14
---

# JDK 26 版本总览

## 概况
JDK 26 于 2026-03-17 正式发布（Oracle 发布说明的发布日期和 Oracle 新闻稿日期都是这一天），完整版本号 build 26+35，对应规范 Java SE 26（JSR 401）。这一版交付 10 个 JEP：HttpClient 支持 HTTP/3，AOT 对象缓存可配合任何垃圾回收器使用，G1 吞吐量提升；同时开始为“完整性默认”铺路，通过深度反射修改 `final` 字段会打印警告，并正式移除 Applet API。

## 全部提案
共 10 个 JEP，Oracle 发布说明的“Major New Functionality”和新闻稿列出的都是这 10 个。

### 语言
- **JEP 530：** 模式匹配、`instanceof` 和 `switch` 支持所有基本类型。状态：第 4 次预览。

### 核心库
- **[[JEP-517|JEP 517]]：** HttpClient API 支持 HTTP/3，现有代码只需少量改动就能和 HTTP/3 服务器通信（默认版本仍是 HTTP/2）。状态：正式。
- **[[JEP-526|JEP 526]]：** Lazy Constants API（由 Stable Values 改名重做），持有不可变数据、被 JVM 当作真正的常量优化。状态：第 2 次预览。
- **[[JEP-505|JEP 525]]：** 结构化并发，把一组相关的并发子任务当成一个工作单元处理错误和取消。状态：第 6 次预览。
- **JEP 529：** Vector API，表达能在运行时编译成 CPU 向量指令的计算。状态：孵化（第 11 轮）。

### 安全
- **JEP 524：** 在密钥、证书、CRL 对象和 PEM 文本格式之间编码、解码的 API。状态：第 2 次预览。

### HotSpot、GC 与运行时
- **JEP 522：** 减少应用线程和 G1 回收线程之间所需的同步，提高使用 G1 时的吞吐量。状态：正式。
- **JEP 516：** AOT 缓存中的 Java 对象改用与 GC 无关的格式顺序加载，因而可以配合任何垃圾回收器（包括 ZGC）使用。状态：正式。

### 移除与为以后的限制预警
- **[[JEP-500|JEP 500]]：** 通过深度反射修改 `final` 字段时打印警告，为以后默认禁止做准备；应用方可以用启动参数有选择地放开。状态：正式（默认 `warn` 阶段）。
- **JEP 504：** 移除 JDK 17 起标为待移除的 Applet API。状态：正式。

## 其他重要变化
- **HttpServer 的上下文属性默认不再与 `HttpExchange` 共享，** 每个 exchange 有自己的属性表，可用系统属性 `jdk.httpserver.attributes` 恢复旧行为。
- **虚拟线程等待别的线程执行类初始化时，多数情况下会从载体线程卸载，** 不再钉住载体（减少线程耗尽导致的死锁）。
- **默认初始堆大小改为 `MinHeapSize`：** 去掉了 `InitialRAMPercentage`（原为物理内存的 1/64）的默认值，以加快默认配置下的启动；要旧行为可显式设 `-XX:InitialRAMPercentage=1.5625` 或 `-Xms`。
- **HttpClient 的请求超时现在也覆盖读取响应体，** 不再只管到收到响应头为止；HTTP/1.1 下除 POST、PUT 外的空体请求不再发送 `Content-Length` 头。
- **通过 `SslRMIClientSocketFactory` 的 RMI TLS 连接默认开启端点识别，** 证书的 SAN 与主机名不符的连接会失败。
- **keytool 和 KeyStore API 使用 JKS、JCEKS 密钥库时会警告，** 这两种格式以后会移除，建议用 `keytool -importkeystore` 迁到 PKCS12。
- **2026-03-17 之后签发、以 Chunghwa 根证书为锚的 TLS 服务器证书不再受信任。**
- **新 API：** `Process` 实现 `AutoCloseable`；`Comparator` 新增 `min`、`max` 默认方法；支持生成 UUIDv7；HPKE（混合公钥加密）；签名 JAR 支持 ML-DSA；新增安全属性 `jdk.crypto.disabledAlgorithms` 在 JCE 层限制算法。
- **Unicode 升级到 17.0，CLDR 升级到 48；** API 文档增加深色主题。
- **`java.nio.ByteOrder` 改为枚举；** `DecimalFormat` 改用 `Double.toString(double)` 的算法；源文件启动器拒绝只有私有无参构造器的程序。

## 弃用与移除
- **移除：** Applet API（JEP 504）；`Thread.stop()`（JDK 20 起已无条件抛异常，现在用到它的代码无法编译）；实验性的 `jrunscript` 工具；`jdk.jsobject` 模块（已随 JavaFX 24 及以后版本提供）；Linux 上 InfiniBand SDP 支持和 `com.sun.sdp.conf`；`MulticastSocket.setTTL/getTTL` 等已终止弃用的方法；JMX `DescriptorSupport` 的 XML 互转及 `XMLParseException`；`javax.imageio.stream` 类不再使用终结（finalization）；四个 AffirmTrust 根证书和 Sun Microsystems JCE 代码签名根 CA。
- **弃用：** `java.net.SocketPermission`（待移除）；`Socket`、`ServerSocket`、`SocketImpl` 的 `setPerformancePreferences`（一直是空操作，待移除）；HotSpot 参数 `-Xmaxjitcodesize`、`AggressiveHeap`、`MaxRAM`（同时去掉其默认值）、`AlwaysActAsServerClassMachine` 和 `NeverActAsServerClassMachine`。

## 升级要注意
- 序列化、依赖注入、mock 框架等如果通过反射改 `final` 字段，会开始打印警告；确有需要的应用用 `--enable-final-field-mutation` 明确放开（详见 [[JEP-500|JEP-500]]），以后默认会改为禁止。
- 还在调用 `Thread.stop()`、Applet API 或 `jrunscript` 的代码和脚本要先改掉。
- 没有显式设置 `-Xms` 的服务，启动时初始堆会变小，堆增长行为和以前不同；依赖 `MaxRAM`、`AggressiveHeap` 或 `Always/NeverActAsServerClassMachine` 选回收器的启动脚本应改为显式指定。
- HttpClient 设置了请求超时、且响应体很大或很慢的调用，现在可能在读取响应体时超时。
- 用到 `--enable-preview` 的代码：Stable Values 已改名为 Lazy Constants 并去掉命令式 set（见 [[JEP-526|JEP-526]]），要改写。
- 已知问题：`ObjectMethods.bootstrap` 在传入权限不足的 Lookup 时可能抛异常（发布说明 Known Issues）。

## 有决策卡的
- [[JEP-500|Java 准备让 final 真正不可变：通过深度反射修改 final 字段先打印警告，以后默认禁止，只有应用方能用启动参数放开]]（JEP 500）
- [[JEP-517|Java 的 HttpClient 支持 HTTP/3，但默认版本仍是 HTTP/2，要由应用主动选 HTTP/3，也不公开底层的 QUIC API]]（JEP 517）
- [[JEP-505|Java 结构化并发连续多轮预览，并在 JDK 25 的第五次预览中重做 API（工厂方法加 Joiner）]]（JEP 525）
- [[JEP-526|Java 在第二次预览中把 Stable Values 改名为 Lazy Constants，去掉命令式的 set 方法，只保留“构造时给出计算函数”一种用法]]（JEP 526）

## 相关卡片
- 上一版：[[JDK-25|JDK 25 版本总览]]
- 下一版：[[JDK-27|JDK 27 版本总览]]
- 背景：[[JEP-471|Java 分阶段弃用并移除 sun.misc.Unsafe 的内存访问方法，改用 VarHandle 和 FFM API]]（JEP 498 曾设想 JDK 26 或更晚把默认改为 `deny`；JDK 26 发布说明没有提到这项变化）
- 背景：[[JEP-411|Java 弃用并最终永久禁用 Security Manager，不再提供进程内沙箱]]（本版继续把 `SocketPermission` 等权限 API 标为待移除）

## 来源
- [JDK 26 Release Notes（Oracle）](https://www.oracle.com/java/technologies/javase/26-relnote-issues.html)，来源卡 [[来源-Java-Oracle-文档]]，本条内容可信度 1（发布日期、10 个 JEP 和各项变化与 Oracle 新闻稿一致）
- [Oracle Releases Java 26（Oracle 新闻稿，2026-03-17）](https://www.oracle.com/news/announcement/oracle-releases-java-26-2026-03-17/)，来源卡 [[来源-Java-Oracle-文档]]，本条内容可信度 1（宣布 Java 26 可用、交付 10 个 JEP）
- [JDK 26 项目页](https://openjdk.org/projects/jdk/26/)，来源卡 [[来源-Java-OpenJDK-版本页]]，本条内容可信度 2（写卡时 openjdk.org 无法直接访问，缓存快照只列了 JEP 504，不能用来核对完整列表）
- 交叉核对：InfoQ《Java 26 released》（2026-03）同样列出这 10 个 JEP；InfoQ 没有来源卡，只用来核对数量
