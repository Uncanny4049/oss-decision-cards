---
type: 版本
project: kafka
id: Kafka-4.3
title: Kafka 4.3.0 版本总览
version: 4.3.0
released: 2026-05-22
sources:
  - "[[来源-Kafka-发布说明]]"
  - "[[来源-Kafka-官方文档]]"
rating: A1
recorded: 2026-12-14
---

# Kafka 4.3.0 版本总览

## 概况
Kafka 4.3.0 于 2026-05-22 发布，发布公告由 Mickael Maison 署名，共 25 个 KIP，自 4.2.0 以来有 600 多次提交，致谢 147 位人类贡献者和 3 个 AI 贡献者。这一版没有单个的大功能，重点是几项规划性的弃用（Streams 的 Scala 封装库、经典再平衡协议迁移第一阶段、`group.coordinator.rebalance.protocols`），以及分层存储、组协调器和 Streams 带 header 的状态存储上的一批改进。

## 全部提案
公告这一版没有给任何 KIP 标“早期访问”“预览”或“正式可用”，下面的状态只写弃用信息。

### Kafka broker 与服务端
- **[[KIP-1023|KIP-1023]]：** 新增 `follower.fetch.last.tiered.offset.enable`（默认 false），开启后新加入的 follower 从最后上传到分层存储的位移开始复制。
- **KIP-1066：** 新增 `cordoned.log.dirs`，可以“封锁”broker 的日志目录，新分区不再放到上面，方便扩缩容或下线。
- **KIP-1196：** 给组协调器和共享协调器的缓冲区设上限，并新增缓冲区用量指标。公告写的配置名是 `group.coordinator.append.max.buffer.size` 和 `share.coordinator.append.max.buffer.size`，升级说明写的是 `group.coordinator.cached.buffer.max.bytes` 和 `share.coordinator.cached.buffer.max.bytes`；两组名字是否都存在：未核实。
- **KIP-1208：** 新增 `remote.log.metadata.admin.` 前缀，单独配置分层存储元数据管理器用的 Admin 客户端。
- **KIP-1211：** 修正建主题时 `num.partitions` 和 `default.replication.factor` 两个配置生效方式不一致的问题。
- **KIP-1219：** 新增 `controller.quorum.fetch.max.bytes` 和 `controller.quorum.fetch.snapshot.max.bytes`，限制 KRaft 的 Fetch 和 FetchSnapshot 请求一次返回的数据量。
- **KIP-1235：** 新增 `remote.log.metadata.topic.min.isr`（默认 2），设置分层存储内部主题 `__remote_log_metadata` 的最小同步副本数。
- **KIP-1237：** 弃用 broker 配置 `group.coordinator.rebalance.protocols`。（弃用，5.0 移除）
- **KIP-1251：** 为消费者组引入“分配 epoch”，改进成员 epoch 校验，避免不必要地把组成员隔离（fence）掉。
- **KIP-1257：** 新增指标，显示每个主题分区占用了最大保留量的百分之多少。
- **KIP-1263：** 组协调器分配的批处理与卸载（KIP 标题 Group Coordinator Assignment Batching and Offload），改进分配逻辑，不必要时不再重算分配。

### 客户端（生产者、消费者、Admin）
- **KIP-1258：** OAuth 的 client_credentials 授权方式支持客户端断言（client assertion）认证，安全性和与身份提供方的兼容性更好。
- **[[KIP-1274|KIP-1274]]：** 经典再平衡协议迁移的第一阶段：KafkaConsumer 用 `classic` 协议启动时打日志，建议改用新协议（[[KIP-848|KIP-848]]）。（只提示，尚未弃用）

### 共享组（Kafka 队列）
- **KIP-1240：** 为共享组新增若干 broker 配置和组配置，如投递次数上限、每分区最多锁定的记录数、是否允许续期确认。

### Kafka Streams
- **KIP-1035：** `StateStore` API 新增管理 changelog 位移的方法；属于内部改动，主要影响自定义状态存储实现。4.4 的 [[KIP-892|KIP-892]] 依赖它。
- **[[KIP-1244|KIP-1244]]：** 弃用 Kafka Streams 的 Scala 封装库 streams-scala。（弃用，5.0 移除）
- **KIP-1247：** 把 `Bytes` 工具类纳入公共 API，出现在 Javadoc 里。
- **KIP-1250：** 新增指标，统计内存状态存储里的 key 数量。
- **KIP-1259：** 新增 `state.cleanup.dir.max.age.ms`，启动时删除超过这个时长未修改的本地状态目录。
- **KIP-1270：** 新增 `processing.exception.handler.global.enabled`，让 `ProcessingExceptionHandler` 也能处理 `GlobalKTable` 的异常。
- **KIP-1271：** 扩展 Processor API，让状态存储能保存记录的 header。
- **KIP-1285：** 通过 DSL 提供 KIP-1271 的带 header 状态存储，需主动开启。

### Kafka Connect 与 MirrorMaker
- **KIP-1239：** 新增 `RemoteClusterUtils.translateOffsets()`，一次为多个消费者组转换已提交位移。
- **KIP-1273：** 新增所有 Connect 插件都实现的 `ConnectPlugin` 接口，给插件统一的公共方法，便于发现可配置组件。
- **KIP-1280：** MirrorMaker 改用 KIP-877 的机制发指标，`MirrorSourceConnector` 和 `MirrorCheckpointConnector` 新增 `metric.names.formats`，可选用新指标名。（旧指标弃用，5.0 移除）

### 工具与运维
- 公告这一版没有单列工具类的 KIP。

## 其他重要变化
以下来自 4.3 升级说明，不在公告的 KIP 列表里，或是 KIP 带来的默认值改动：
- `kafka-configs.sh --alter --delete-config` 删除不存在的配置不再报错，改为什么都不做，从而可以通过 `--bootstrap-controller` 管理离线 broker（KAFKA-20506）。
- 动态配置现在也能在动态仲裁的 controller 上修改，不再只限 broker 和静态 controller（KAFKA-18928）。
- `ListOffsets` 升到版本 11，新增 `EARLIEST_PENDING_UPLOAD_TIMESTAMP`（-6），可以查询 leader 上最早一个还没上传到分层存储的位移（KIP-1023）。
- Streams 新增 `dsl.store.format`（`DEFAULT` 或 `HEADERS`），用来开启带 header 的状态存储；状态存储供应方 API 用 `DslStoreFormat` 枚举（`PLAIN`、`TIMESTAMPED`、`HEADERS`），没有 `DslStoreFormat.DEFAULT`（KIP-1271、KIP-1285）。
- 共享组新增组配置 `share.delivery.count.limit`、`share.partition.max.record.locks`、`share.renew.acknowledge.enable`，并配有 broker 端的最小、最大值（KIP-1240）。
- 发布说明（RELEASE_NOTES.html）这次没能打开，里面的依赖升级等非 KIP 变化：未核实。

## 弃用与移除
- Kafka Streams 的 Scala 封装库 `kafka-streams-scala`（KIP-1244），5.0 移除，官方文档有迁移到 Java API 的指南。
- broker 配置 `group.coordinator.rebalance.protocols`（KIP-1237），5.0 移除。到 5.0 所有协议始终开启，改由 `kafka-features.sh` 设置的 `group.version`、`streams.version`、`share.version` 控制。
- MirrorMaker 现有指标（KIP-1280），5.0 移除，要改用新指标名。
- KafkaConsumer 的经典再平衡协议（KIP-1274）：本版只打日志提示，公告说会在以后的版本里弃用。
- 公告和升级说明都没写本版真正移除了什么功能。

## 升级要注意
- 只能从 KRaft 集群升级：软件和元数据版本至少是 3.3.x，更老的集群先升到 3.9.x，ZooKeeper 集群要先迁到 KRaft。
- 滚动升级：逐台停 broker、更新、重启并验证，最后执行 `bin/kafka-features.sh --bootstrap-server localhost:9092 upgrade --release-version 4.3` 定版。4.3 有元数据改动，定版后不支持元数据降级。
- 默认值改动（KIP-1263）：新增 `group.coordinator.background.threads`，负责正则订阅更新的线程池默认从 1 个线程变成 2 个；新增 `group.consumer.assignment.interval.ms`、`group.share.assignment.interval.ms`、`group.streams.assignment.interval.ms`，分配更新间隔默认 1 秒，以前实际上是 0。
- 已有的 `__remote_log_metadata` 主题不会自动改成新的最小同步副本数 2，要用 `kafka-configs.sh` 手动修正（KIP-1235）。
- 用经典协议的消费者升级后会看到建议迁移的日志（KIP-1274），这只是提示，行为不变。
- 后续补丁版本：下载页列出 4.3.1（2026-06-25），修复了一个严重的 Kafka Streams RocksDB 原生内存泄漏（KAFKA-20616）；4.3.2（2026-10-23）修复了两个可能丢数据的问题（KAFKA-20732、KAFKA-20979），并升级了有公开 CVE 的依赖。
- Java 最低版本要求：升级说明里只有 4.0 的规定（客户端和 Streams 要 Java 11，broker、Connect 和工具要 Java 17），4.3 没有新写。4.3 是否沿用这一要求：未核实。

## 有决策卡的
- [[KIP-1023|Kafka 允许分层存储主题的空 follower 从“最后上传位移”开始复制，把当年被否决的快速方案做成默认关闭的开关]]
- [[KIP-1244|Kafka 依据下载量和维护状况，决定 4.3 弃用、5.0 删除 Kafka Streams 的 Scala 封装库 streams-scala]]
- [[KIP-1274|Kafka 分三个大版本把 KafkaConsumer 从经典再平衡协议迁走：4.3 只提示，5.0 改默认并弃用，6.0 移除]]

## 相关卡片
- 上一版：[[Kafka-4.2|Kafka 4.2.0 版本总览]]
- 下一版：[[Kafka-4.4|Kafka 4.4.0 版本总览]]

## 来源
- [Apache Kafka 4.3.0 Release Announcement](https://kafka.apache.org/blog/2026/05/22/apache-kafka-4.3.0-release-announcement/)（2026-05-22），来源卡 [[来源-Kafka-发布说明]]，本条内容可信度 1
- [Kafka 4.4 文档：Upgrading（含 Upgrading to 4.3.0 和 Notable changes in 4.3.0）](https://kafka.apache.org/44/getting-started/upgrade/)，来源卡 [[来源-Kafka-官方文档]]，本条内容可信度 1
- [Apache Kafka 下载页](https://kafka.apache.org/community/downloads/)（发布日期和补丁版本），来源卡 [[来源-Kafka-发布说明]]，本条内容可信度 1
- 4.3.0 的 RELEASE_NOTES.html 这次没能打开，本卡没有用到其中内容。
