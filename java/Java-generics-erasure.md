---
type: 决策
project: java
id: generics-erasure
title: Java 在 JDK 5 用类型擦除实现泛型，以保证现有类能平滑地泛型化
status: 已实现
proposed: 2004-09
decided: 2004-09
versions: "JDK 5 引入泛型（擦除实现）；JDK 28 预览值对象（JEP 401），特化泛型尚无 JEP"
topics:
  - "[[主题-泛型与类型系统]]"
  - "[[主题-向后兼容与破坏性变更]]"
  - "[[主题-性能与资源占用]]"
sources:
  - "[[来源-Java-Valhalla-设计笔记]]"
  - "[[来源-Java-JEP]]"
rating: A1
recorded: 2026-12-14
review_after: 2027-12
---

# Java 在 JDK 5 用类型擦除实现泛型，以保证现有类能平滑地泛型化

## 问题
JDK 5 加泛型时，已经有大量代码在用非泛型的 `ArrayList` 等集合。Brian Goetz 在设计笔记里把核心约束称为“渐进迁移兼容”：一个已有的非泛型类必须能以二进制兼容、源码兼容的方式变成泛型类。否则泛型化 `ArrayList` 就意味着整个生态必须在同一天一起重新编译，这对 Java 不现实。

## 考虑过的方案
- **同构翻译（擦除）：** 每个泛型类只生成一个 class 文件，所有实例化共享。支持通配符、代码体积小，但运行时丢失类型参数。
- **异构翻译（类似 C++ 模板）：** 每种实例化生成一份代码，类型信息更具体、能做特化优化，但代码膨胀，不同实例化之间变成互不相关的类型。笔记以 Scala 的 `@specialized` 为例，说明组合爆炸有多快。
- **具体化（reification）：** 笔记把它拆成三种用途：反射（便利）、布局特化（性能）、运行时类型检查（安全），三者代价不同，运行时类型检查基本被排除。
- **C# 的做法：** 升级虚拟机、让旧库失效，再推出新集合。C# 当时代码存量少才走得通，Java 走不了。

## 最终选择
采用擦除。编译器检查类型并插入合成的强制转换，运行时只看到原始类型。

## 理由
笔记列出的压力包括：迁移兼容的硬约束、异构翻译的运行时成本、运行时泛型子类型检查的开销、需要约十几家 JVM 厂商达成一致、交付风险、Scala 等其他 JVM 语言的需要，以及旧 class 文件反正会长期存在、照样会带来堆污染。

## 反对意见与代价
- 类型参数不能是基本类型，只能写 `List<Integer>`，有装箱开销。
- 运行时拿不到可靠的元素类型。
- 存在堆污染：原始类型、未检查转换会让错误推迟到合成转换处才暴露。笔记的辩护是：只要编译没有 unchecked 或 raw 警告，这些转换就不会失败。

## Valhalla 的后续计划（按来源）
- 《State of Valhalla》把泛型改进分成两个阶段：先是“通用泛型”，让类型变量也能覆盖基本类型和值类型，但仍用擦除实现；最后才是“特化泛型”，由 JVM 做布局和代码特化，同时保持迁移兼容。该页没说擦除最终会不会保留。
- 2021 年的 JEP 草案“Universal Generics (Preview)”已在 2023 年标为 Withdrawn，页面没写原因。
- JEP 401（值类，写卡时 openjdk.org 页面状态为 Submitted）明确说：泛型字段擦除成 `Object` 后不能扁平化，特化留给修订后的 JEP 218 等后续工作。

## 我的解读
这是典型的“兼容性压倒一切”的决策：Java 宁可让泛型二十年都有缺陷，也不搞生态断代。和 Go 晚十年才加泛型（[[Go-43651]]）对照很有意思：Go 用的是延迟，Java 用的是擦除，两边都在为不破坏已有代码付出代价。Valhalla 想在不推翻擦除的前提下补上性能，这就是这个决策的长尾成本。

## 结果回顾
（待补：值类正式发布、特化泛型 JEP 出现后，回来看擦除是否被保留。）

## 相关卡片
- [[主题-泛型与类型系统]]
- [[主题-向后兼容与破坏性变更]]
- [[主题-性能与资源占用]]
- [[Go-43651|Go 加入泛型]]
- [[JEP-444|Java 虚拟线程]]（同样沿用旧 API、不分裂生态）
- [[JEP-401|Java 以值对象作为 Valhalla 的第一步]]（JDK 28 预览）

## 来源
- [Brian Goetz：Background: How We Got the Generics We Have（In Defense of Erasure，2020-06）](https://openjdk.org/projects/valhalla/design-notes/in-defense-of-erasure)，来源卡 [[来源-Java-Valhalla-设计笔记]]，本条内容可信度 1
- [State of Valhalla：Background](https://openjdk.org/projects/valhalla/design-notes/state-of-valhalla/01-background)，来源卡 [[来源-Java-Valhalla-设计笔记]]，本条内容可信度 2（路线图，未落地）
- [JEP draft: Universal Generics (Preview)](https://openjdk.org/jeps/8261529)，来源卡 [[来源-Java-JEP]]，本条内容可信度 1（已撤回这一点）
- [JEP 401: Value Classes and Objects (Preview)](https://openjdk.org/jeps/401)，来源卡 [[来源-Java-JEP]]，本条内容可信度 2
- 注：JDK 5 的发布年月（2004-09）来自常识，写卡时没有找到 openjdk.org 上的原始页面核对。
