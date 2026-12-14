---
type: 版本
project: kafka
id: Kafka-4.4
title: Kafka 4.4.0 版本总览
version: 4.4.0
released: 2026-10-22
sources:
  - "[[来源-Kafka-发布说明]]"
  - "[[来源-Kafka-官方文档]]"
rating: A1
recorded: 2026-12-14
---

# Kafka 4.4.0 版本总览

## 概况
Kafka 4.4.0 于 2026-10-22 发布，发布公告由 Omnia Ibrahim 署名，共 25 个 KIP，自 4.3.0 以来有 963 次提交，致谢 151 位人类贡献者和 8 个 AI 贡献者。重点是：共享组支持死信队列（KIP-1191），Kafka Streams 支持事务状态存储（KIP-892），Streams 组在 broker 端支持自定义任务分配器和拓扑描述插件，分层存储可以推迟上传（KIP-1241），以及 `broker.id` 开始弃用。

## 全部提案
状态一栏只写公告或升级说明里明确写了的；没写状态的，就是随本版正式交付、公告没另加标签。

### Kafka broker 与服务端
- **KIP-1170：** 统一集群元数据的引导方式；`kafka-storage` 格式化的目录不再向前兼容，broker 版本必须不低于格式化它的工具，与 `--release-version` 无关。
- **KIP-1200：** 弃用 `ClientQuotaCallback#updateClusterMetadata`，并提供默认的空实现，自定义实现不必再覆写它。（弃用，5.0 移除）
- **KIP-1232：** 弃用 broker 配置 `broker.id`，改用 `node.id`。（弃用，5.0 移除）
- **[[KIP-1241|KIP-1241]]：** 新增 `remote.copy.lag.ms` 和 `remote.copy.lag.bytes`（以及 broker 级对应配置），推迟上传分层存储日志段，减少本地和远端重复存放的数据。
- **KIP-1291：** 通过 JMX 暴露 `/proc/self/io` 的全部 7 个字段，新增 5 个 Linux I/O 指标，用于分析页缓存命中率、写放大、系统调用和压缩时的 I/O。
- **KIP-1301：** 弃用 GroupCoordinatorMetrics 里剩下的基于 Yammer 的经典组指标（NumGroups、NumOffsets 和四个组状态 gauge），改用 `kafka.server:type=group-coordinator-metrics` 下的 Kafka Metrics 指标。（弃用，5.0 移除）
- **KIP-1312：** 支持从集群元数据里注销 controller，新增 `kafka-cluster.sh unregister-controller`、`kafka-metadata-quorum.sh remove-controller --unregister`、`Admin#unregisterController` 和 UnregisterController RPC；需要元数据版本 `4.4-IV2`。
- **KIP-1319：** 让 TxnOffsetCommit API 向 OffsetCommit API 看齐：新增 v6，改用主题 ID，`GenerationId` 改名为 `GenerationIdOrMemberEpoch`，并返回更细的错误码，不再一律报 `ILLEGAL_GENERATION`。

### 客户端（生产者、消费者、Admin）
- **KIP-909：** 新增 `bootstrap.resolve.timeout.ms`，DNS 解析 bootstrap 地址失败时客户端可以重试；默认 0 保持同步解析，设为正数时改为异步解析，失败以 `BootstrapResolutionException` 报出。（状态：演进中，可能在小版本里变化；Kafka Streams 和 Connect 暂不支持）
- **KIP-1242：** 客户端连接时发送集群和节点信息，从而能发现并处理连错 broker 的连接。

### 共享组（Kafka 队列）
- **[[KIP-1191|KIP-1191]]：** 共享组支持死信队列：超过最大投递次数被释放、或被消费者拒绝的记录可以写进死信主题，需把 `share.version` 升到 2，用五个 `errors.deadletterqueue.*` 配置动态控制。
- **KIP-1323：** `kafka-share-groups.sh` 可以从文件初始化共享组位移，也可以取某个消费者组的已提交位移。

### Kafka Streams
- **[[KIP-892|KIP-892]]：** 事务状态存储，用 `enable.transactional.statestores` 开启（默认 false）；精确一次模式出错后不再清空本地状态，只丢失并重放上次提交之后的写入；另新增 `statestore.uncommitted.max.bytes` 和 `default.interactive.query.isolation.level`。
- **KIP-1245：** 创建 `StreamsConfig` 时就校验 `application.server`，必须为空或合法的 `host:port`，否则抛 `ConfigException`。
- **KIP-1283：** 澄清 `KafkaStreams#cleanUp()` 的语义：只剩进程元数据和锁文件导致状态目录删不掉时，不再打 WARN，视为成功。
- **KIP-1284：** 新增 `GroupMembershipOperation.DEFAULT` 作为 `CloseOptions` 的默认值；在 streams 再平衡协议下，动态成员关闭时离组，静态成员留在组里。
- **KIP-1321：** `StreamPartitioner` 新增能拿到记录 header 的 `partitions` 重载，不带 header 的旧方法弃用。
- **KIP-1331：** Streams 组拓扑描述插件：broker 端用可插拔的后端保存可读的拓扑描述，设置 `group.streams.topology.description.plugin.class` 后客户端自动推送，可用 `Admin#describeStreamsGroups` 或 `kafka-streams-groups.sh --describe --topology` 查看。
- **KIP-1340：** Streams 和 GlobalKTable 做连接时可同时拿到映射后的 key 和流里的 key，新增 `ValueJoinerWithStreamAndMappedKey` 接口和对应的 `join`/`leftJoin` 重载；原来 `ValueJoinerWithKey` 的重载弃用，行为不变。
- **KIP-1356：** 为带 header 的状态存储（KIP-1271）新增四种 IQv2 查询类型，查询结果带记录 header。
- **KIP-1357：** Streams 组支持 broker 端自定义任务分配器，用 broker 配置 `group.streams.assignors` 注册、组配置 `streams.assignor.name` 选择；扩展的是 [[KIP-1071|KIP-1071]] 的 streams 组。

### Kafka Connect 与 MirrorMaker
- **KIP-1209：** 分布式 worker 新增 `internal.topics.automatic.creation.enable`（默认 true）；设为 false 时 Connect 不再自动建内部主题，缺了就启动失败，可用新工具 `connect-internal-topics.sh` 手动创建。

### 工具与运维
- **KIP-1220：** `kafka-cluster.sh` 新增 `api-versions` 命令，`--bootstrap-server` 和 `--bootstrap-controller` 都能用；`kafka-broker-api-versions.sh` 弃用。（旧脚本下一个大版本移除）
- **KIP-1265：** 新增构建期的 `api-checker`，依据 `@InterfaceAudience` 注解检查，内部类被公共 API 引用或暴露时让构建失败。
- **KIP-1299：** `kafka-producer-perf-test` 新增 `--record-key-range`、`--key-distribution`（`range` 或 `random`）和 `--random-seed`，控制记录 key 的分布并让测试可复现。

## 其他重要变化
以下来自 4.4 升级说明，公告的 KIP 列表里没有对应条目：
- 协议消息读取时限制内存分配：数组或集合超过 1,000,000 个元素、或 tagged field 超过 10,000 个的请求会被拒绝；初始容量最多 1,000，按需增长。
- 内存中的 PEM 密钥库改用 `KeyStore.getDefaultType()`，不再写死 PKCS12。
- Streams 组支持机架感知的备用副本分配：broker 配置 `group.streams.rack.aware.assignment.tags` 和组配置 `streams.rack.aware.assignment.tags`；缺少所列 `client.tag.<key>` 的成员会收到新的心跳状态 `MISSING_CLIENT_TAGS`（6）。内置的 `sticky` 分配器暂时还不用这些标签。升级说明没给这一项标 KIP 编号。
- Kafka Streams 在 `group.protocol=streams` 下支持静态成员（`group.instance.id`），要求 broker 和客户端都是 4.4 或更新。
- 分层存储主题：日志段最大时间戳在未来时，`local.retention.ms` 改用文件的最后修改时间计算年龄；以前这类段不会被按时间清理，只能靠 `local.retention.bytes`（KAFKA-20609）。
- `org.apache.kafka.automatic.config.providers` 白名单现在也作用于动态 broker 配置的校验和生效。
- 发布说明（RELEASE_NOTES.html）这次没能打开，里面的依赖升级等非 KIP 变化：未核实。

## 弃用与移除
- broker 配置 `broker.id`（KIP-1232），5.0 移除，改用 `node.id`。到 5.0，分层存储插件 `RemoteStorageManager` 和 `RemoteLogMetadataManager` 不再收到 `broker.id`，插件应改读 `node.id`。
- `ClientQuotaCallback#updateClusterMetadata`（KIP-1200），5.0 移除。
- 基于 Yammer 的组协调器指标（KIP-1301），5.0 移除：`NumGroups` 改用带 `protocol=classic` 的 `group-count`，`NumOffsets` 改用 `offset-count`，`NumGroups<状态>` 改用带 `state` 标签的 `classic-group-count`。
- `kafka-broker-api-versions.sh`（KIP-1220），下一个大版本移除，改用 `kafka-cluster.sh api-versions`。
- KStream 和 GlobalKTable 连接中接受 `ValueJoinerWithKey` 的重载（KIP-1340），弃用但行为不变；公告没写移除版本。
- `StreamPartitioner` 不带 header 的 `partitions` 方法（KIP-1321），弃用；公告没写移除版本。
- 公告和升级说明都没写本版真正移除了什么功能。

## 升级要注意
- 滚动升级步骤：升级说明里“Upgrading Servers to 4.4.0 from any version 3.3.x through 4.3.0”一节是空的，没有写 `--release-version 4.4` 定版命令，也没说是否支持元数据降级。KIP-1312 需要元数据版本 `4.4-IV2`，说明 4.4 有新的元数据版本，但能否降级：未核实。
- `kafka-storage` 格式化的目录不再向前兼容（KIP-1170）：不要用新版工具格式化目录、再拿旧版 broker 启动。
- broker 端 OAUTHBEARER JWT 校验变严：设置了 `sasl.oauthbearer.jwks.endpoint.url` 却没设 `sasl.oauthbearer.expected.audience` 或 `sasl.oauthbearer.expected.issuer` 时，broker 启动失败；确实要接受任意 audience 或 issuer，需把新增的 `sasl.oauthbearer.allow.unverified.audience` 或 `sasl.oauthbearer.allow.unverified.issuer` 设为 true（默认都是 false）。
- `group.consumer.assignors` 里有两项解析成同一个名字（比如内置分配器同时按名字和类名写了一遍）时，broker 启动直接报 `ConfigException`，以前要到加载组协调器时才失败（KAFKA-20843）。
- Streams 静态成员：在 streams 协议下用了 `group.instance.id` 的应用，连到低于 4.4 的 broker 会收到 `INVALID_REQUEST`，这是致命错误，Streams 客户端会停掉；把 broker 降到 4.4 以下之前，先从 Streams 应用里去掉 `group.instance.id`。
- 共享组死信队列（KIP-1191）默认不启用：要把 `share.version` 升到 2，在组上设置 `errors.deadletterqueue.topic.name`（默认空），主题名必须以 `errors.deadletterqueue.topic.name.prefix`（默认 `dlq.`）开头；`errors.deadletterqueue.auto.create.topics.enable` 默认 false，不自动建主题时要手动建好并在主题上设 `errors.deadletterqueue.group.enable=true`；默认只写元数据，要带原始记录需设 `errors.deadletterqueue.copy.record.enable=true`。
- 异步 DNS 解析（KIP-909）一旦失败不可恢复，之后每次调用都会再抛同一个异常，只能修好配置或 DNS 后关闭并重建客户端；Kafka Streams 和 Connect 的内部客户端会把这个值强制为 0，用户设的正数会被忽略并打警告。
- 下载页截至写卡时还没有列出 4.4.1。
- Java 最低版本要求：升级说明里只有 4.0 的规定（客户端和 Streams 要 Java 11，broker、Connect 和工具要 Java 17），4.4 没有新写。4.4 是否沿用这一要求：未核实。

## 有决策卡的
- [[KIP-892|Kafka Streams 用“写入先进事务缓冲、随提交落盘”的事务状态存储，让精确一次模式出错后不再清空重建本地状态]]
- [[KIP-1191|Kafka 让 broker 为共享组写死信队列，并用命名前缀、主题级开关和默认不自动建主题来防止越权写入]]
- [[KIP-1241|Kafka 允许分层存储推迟上传仍在本地保留期内的日志段，用时间和字节两个阈值控制，默认仍立即上传]]

## 相关卡片
- 上一版：[[Kafka-4.3|Kafka 4.3.0 版本总览]]

## 来源
- [Apache Kafka 4.4.0 Release Announcement](https://kafka.apache.org/blog/2026/10/22/apache-kafka-4.4.0-release-announcement/)（2026-10-22），来源卡 [[来源-Kafka-发布说明]]，本条内容可信度 1
- [Kafka 4.4 文档：Upgrading（含 Upgrading to 4.4.0 和 Notable changes in 4.4.0）](https://kafka.apache.org/44/getting-started/upgrade/)，来源卡 [[来源-Kafka-官方文档]]，本条内容可信度 1
- [Apache Kafka 下载页](https://kafka.apache.org/community/downloads/)（发布日期），来源卡 [[来源-Kafka-发布说明]]，本条内容可信度 1
- 4.4.0 的 RELEASE_NOTES.html 这次没能打开，本卡没有用到其中内容。
