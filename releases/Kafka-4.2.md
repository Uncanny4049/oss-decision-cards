---
type: 版本
project: kafka
id: Kafka-4.2
title: Kafka 4.2.0 版本总览
version: 4.2.0
released: 2026-02-17
sources:
  - "[[来源-Kafka-发布说明]]"
  - "[[来源-Kafka-官方文档]]"
rating: A1
recorded: 2026-12-14
---

# Kafka 4.2.0 版本总览

## 概况
Kafka 4.2.0 于 2026-02-17 发布，发布公告由 Christo Lolov 署名，共提到 38 个 KIP，致谢 155 位贡献者。这一版最大的两件事是：Kafka 队列（共享组，KIP-932）宣布可用于生产；Kafka Streams 的服务端再平衡协议（KIP-1071）以“有限功能集”宣布正式可用（GA）。公告点名的其他亮点有：支持 Java 25、JsonConverter 可用外部 schema、远端日志管理器线程池可动态配置、组协调器自适应批处理、Admin API 返回成员的机架 ID。

## 全部提案
状态一栏只写公告或升级说明里明确写了的；没写状态的，就是随本版正式交付、公告没另加标签。

### Kafka broker 与服务端
- **KIP-1100：** 统一指标命名，弃用此前改成 `org.apache.kafka.组件` 格式的指标，新增 `kafka.组件` 格式的同名指标。（旧指标弃用，5.0 移除）
- **KIP-1157：** `KafkaPrincipalBuilder` 改为继承 `KafkaPrincipalSerde`，在编译期就强制自定义实现支持序列化。
- **KIP-1161：** 统一校验逗号分隔的列表型配置：拒绝 null 或空值、忽略重复项、在解析阶段就报错。
- **KIP-1179：** 新增可动态修改的 `remote.log.manager.follower.thread.pool.size`，单独设置分层存储 follower 线程池大小。
- **KIP-1180：** 新增指标，显示各特性已最终确定的级别以及支持的最小、最大级别。
- **KIP-1186：** 在 AddRaftVoterRequest 里加 `AckWhenCommitted` 标志，让自动加入投票者集合的 controller 能立即拿到响应。
- **KIP-1190：** 新增 `AvgIdleRatio` 指标，反映 controller 事件线程的空闲程度。
- **KIP-1193：** 对 MX4j 支持打出弃用警告。（弃用，5.0 移除）
- **KIP-1197：** 用 BrokerReadyCallback 让 TopicBasedRemoteLogMetadataManager 等 broker 就绪后再初始化，修复初始化失败。
- **KIP-1207：** 修正 KRaft 混合模式下 RequestHandlerAvgIdlePercent 指标，并分别新增 broker 和 controller 的指标。
- **KIP-1217：** 在 ClientTelemetryReceiver 的上下文里加入推送间隔，便于识别过期的客户端遥测数据。
- **KIP-1224：** 组协调器和共享协调器改为自适应批处理，不用手动调参就能去掉原来 5 毫秒的延迟下限。
- **KIP-1228：** 在 WriteTxnMarkersRequest 里加 TransactionVersion 字段，在事务版本 2 下做更严格的 epoch 校验。
- **KIP-1229：** 给 KRaft 的 MetadataLoader 加 `AvgIdleRatio` 指标。

### 客户端（生产者、消费者、Admin）
- **KIP-1136：** 弃用 ConsumerGroupMetadata 的构造函数，它将改为接口。（弃用，5.0 移除）
- **KIP-1160：** `describeFeatures` 增加可选的节点 ID 参数，可以查询某一台 broker 支持哪些特性。
- **KIP-1175：** ProducerConfig 里自适应分区常量拼错了，新增拼写正确的常量，旧的弃用。（旧常量弃用，5.0 移除）
- **KIP-1205：** 用双重检查锁和 volatile 字段让 RecordHeader 线程安全，可并发读取同一条记录的各个 header。
- **KIP-1227：** Admin API 返回的消费者组和共享组成员描述里加入 `rackId` 字段。

### 共享组（Kafka 队列）
- **[[KIP-932|KIP-932]]：** 共享组让多个消费者并发处理同一批分区的记录，按条确认并统计投递次数。（状态：可用于生产）
- **KIP-1206：** 为共享拉取新增 `ShareAcquireMode` 配置，分软限制的 `batch_optimized` 和严格限制的 `record_limit` 两种模式。
- **KIP-1222：** 新增 RENEW 确认类型，显式确认模式下的共享消费者可以延长记录的获取锁超时。
- **KIP-1226：** 新增共享分区的滞后量指标，用于监控消费进度，也为以后的自动扩缩容做准备。

### Kafka Streams
- **[[KIP-1034|KIP-1034]]：** 通过新的 Response 类和 `handleError()` 方法，让异常处理器支持死信队列。
- **[[KIP-1071|KIP-1071]]：** 服务端驱动的 Streams 再平衡协议。（状态：以有限功能集正式可用；升级说明的说法是“核心功能可用于生产”）
- **KIP-1146：** `schedule()` 增加可选的 `startTime` 参数，支持锚定到指定起点的墙钟时间标点（punctuation）。
- **KIP-1153：** 新的流式 CloseOptions API，用 GroupMembershipOperation 枚举控制关闭时是否发离组请求，取代已弃用的布尔参数 API。
- **KIP-1195：** 弃用并将移除 Kafka Streams 里的 BrokerNotFoundException。（弃用，5.0 移除）
- **KIP-1216：** 为任务撤销、任务分配、任务丢失三个再平衡回调新增延迟指标。
- **KIP-1221：** 给 client-state 这个 JMX 指标加上 application-id 标签。
- **KIP-1230：** 新增需主动开启的 `allow.os.group.write.access`，允许操作系统用户组写状态目录。

### Kafka Connect 与 MirrorMaker
- **KIP-1054：** JsonConverter 新增可选配置 `schema.content`，schema 可以从外部提供。
- **KIP-1120：** 给 Connect worker 和 MirrorMaker 2 的 AppInfo 指标加上 client-id 标签。（不带标签的旧指标弃用，5.0 移除）
- **KIP-1188：** 新增“Allowlist”连接器客户端配置覆盖策略，由管理员列出允许覆盖的配置。（5.0 起成为默认策略）

### 工具与运维
- **KIP-1052：** 生产者性能测试工具新增可选的预热记录数参数，把启动阶段和稳定阶段的统计分开。
- **KIP-1147：** 统一各命令行工具的参数名，如 `--bootstrap-server`、`--command-config`，旧参数弃用。（旧参数 5.0 移除）
- **KIP-1172：** 改进 EndToEndLatency 工具：改用具名参数，并可选带消息 key 和 header。
- **KIP-1192：** ConsumerPerformance 工具新增 `--include` 正则参数，可一次测试多个主题。

## 其他重要变化
以下来自 4.2 升级说明，公告的 KIP 列表里没有对应条目：
- 支持 Java 25（公告点名）。
- `KafkaStreams#removeStreamThread` 的行为变了：消费者不再立即被移除，而是等 StreamThread 的 `run` 方法结束后才离组。
- `num.replica.fetchers` 的最小值改为 1。
- `QuorumConfig` 新增 `controller.quorum.auto.join.enable`（默认 false），允许 KRaft controller 自动加入投票者集合（KIP-853）。开启后，要先关掉 controller 再把它移出投票者集合，否则它会再加回来。
- 新增 `AvgIdleRatio` 指标，覆盖 `ControllerEventManager` 和 `MetadataLoader` 两组，取值 0.0（一直忙）到 1.0（一直闲）。
- `FeatureCommand` 新增可选 `--node-id` 参数，不指定时随机挑一个节点查询。
- KIP-1161 带来的列表型配置变化：若干原本是 STRING 的配置改成 LIST，部分默认值有调整；`cleanup.policy` 可以设为空，表示无限保留。
- 发布说明（RELEASE_NOTES.html）这次没能打开，里面的依赖升级等非 KIP 变化：未核实。

## 弃用与移除
以下标“5.0 移除”的，公告或升级说明都写明计划在 Kafka 5.0 删除。
- ConsumerGroupMetadata 的构造函数（KIP-1136），5.0 移除。
- MX4j 支持（系统属性 `kafka_mx4jenable`，KIP-1193），5.0 移除。
- Kafka Streams 的 BrokerNotFoundException（KIP-1195），5.0 移除。
- ProducerConfig 里拼错的常量 `PARTITIONER_ADPATIVE_PARTITIONING_ENABLE_CONFIG`，改用 `PARTITIONER_ADAPTIVE_PARTITIONING_ENABLE_CONFIG`（KIP-1175），5.0 移除。
- 各命令行工具的旧参数名（KIP-1147），5.0 移除。例如 `kafka-producer-perf-test.sh` 的 `--producer-props` 改为 `--command-property`，控制台消费者的 `--property` 改为 `--formatter-property`，控制台生产者的 `--property` 改为 `--reader-property`，性能测试工具的 `--messages` 改为 `--num-records`，各种配置文件参数统一改为 `--command-config`。
- `kafka-console-producer` 的 `--max-partition-memory-bytes`，改用 `--batch-size`，5.0 移除。
- 不带 `client-id` 标签的 AppInfo 指标 `start-time-ms`、`commit-id`、`version`（KIP-1120），5.0 移除。
- `AssignmentsManager.QueuedReplicaToDirAssignments`、`RemoteStorageThreadPool.RemoteLogReaderTaskQueueSize`、`RemoteStorageThreadPool.RemoteLogReaderAvgIdlePercent` 三个指标（KIP-1100），5.0 移除，替代指标在 `kafka.server` 和 `kafka.log.remote` 下。
- `KafkaStreams$CloseOptions` 及相关 `close` 方法，改用 `org.apache.kafka.streams.CloseOptions`（KIP-1153）。
- Connect 的 `PrincipalConnectorClientConfigOverridePolicy`（KIP-1188），5.0 移除。
- `org.apache.kafka.disallowed.login.modules`，改用 `org.apache.kafka.allowed.login.modules`。
- `remote.log.manager.thread.pool.size`，改用 `remote.log.manager.follower.thread.pool.size`。
- 公告和升级说明都没写本版真正移除了什么功能。

## 升级要注意
- 只能从 KRaft 集群升级：软件和元数据版本至少是 3.3.x，更老的集群先升到 3.9.x，ZooKeeper 集群要先迁到 KRaft。
- 滚动升级：逐台停 broker、更新、重启并验证，最后执行 `bin/kafka-features.sh --bootstrap-server localhost:9092 upgrade --release-version 4.2` 定版。4.2 没有元数据改动，所以支持元数据降级（前提是中间版本也没有元数据改动）。
- 共享组：内部主题 `__share_group_state` 默认 3 副本，broker 少于 3 台的集群要先把 `share.coordinator.state.topic.replication.factor` 和 `share.coordinator.state.topic.min.isr` 设为 1 再用。
- Streams 再平衡协议：4.2.0 有一个 broker 端问题（KAFKA-20254），升级说明不建议在 4.2.0 上把经典组迁成 streams 组，修复在 4.2.1；新建的 streams 组不受影响。
- 自定义 `KafkaPrincipalBuilder` 现在必须实现 `KafkaPrincipalSerde`（KIP-1157），否则编译不过。
- 列表型配置校验变严（KIP-1161）：null 值会被拒绝（默认就是 null 的除外），不支持重复的配置出现重复项会被忽略并警告，空列表会在一些配置上被禁止。升级前检查配置文件。
- 后续补丁版本：下载页列出 4.2.1（2026-05-30）和 4.2.2（2026-09-29）。
- Java 最低版本要求：升级说明里只有 4.0 的规定（客户端和 Streams 要 Java 11，broker、Connect 和工具要 Java 17），4.2 没有新写。4.2 是否沿用这一要求：未核实。

## 有决策卡的
- [[KIP-932|Kafka 用“共享组”在普通主题上支持队列式消费，而不是新增一种队列对象]]
- [[KIP-1034|Kafka Streams 把死信队列做进异常处理器的返回值，而不是在 DSL 里加新算子]]
- [[KIP-1071|Kafka Streams 不直接复用消费者组协议，而是新建 streams 组类型，把任务分配和拓扑元数据搬到 broker 端]]

## 相关卡片
- 下一版：[[Kafka-4.3|Kafka 4.3.0 版本总览]]

## 来源
- [Apache Kafka 4.2.0 Release Announcement](https://kafka.apache.org/blog/2026/02/17/apache-kafka-4.2.0-release-announcement/)（2026-02-17），来源卡 [[来源-Kafka-发布说明]]，本条内容可信度 1
- [Kafka 4.4 文档：Upgrading（含 Upgrading to 4.2.0 和 Notable changes in 4.2.0）](https://kafka.apache.org/44/getting-started/upgrade/)，来源卡 [[来源-Kafka-官方文档]]，本条内容可信度 1
- [Apache Kafka 下载页](https://kafka.apache.org/community/downloads/)（发布日期和补丁版本），来源卡 [[来源-Kafka-发布说明]]，本条内容可信度 1
- 4.2.0 的 RELEASE_NOTES.html 这次没能打开，本卡没有用到其中内容。
