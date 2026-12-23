# 更新日志

## 0.1.1

- 修复 npm 包中 `package.json` 的 UTF-8 BOM，保证可由严格 JSON 解析器读取。
- 增加包清单编码回归测试及发布 tarball 的 JSON 校验。
- 配套 Mineflayer Beyond 更新至 `0.1.1`，Minecraft 版本及数据内容保持一致。

## 0.1.0

首个版本，提供 Minecraft Java 26.2 至 26.4.1 的协议和版本数据，配套 Mineflayer Beyond 0.1.0。

### 新增

| Minecraft Java | 协议号 | Data Version | 数据内容 |
| --- | ---: | ---: | --- |
| 26.2 | 776 | 4903 | 独立协议，复用 26.1 静态数据 |
| 26.3 | 777 | 5023 | 独立协议，复用 26.1 静态数据 |
| 26.4 | 778 | 5136 | 独立协议和 24 个静态数据文件 |
| 26.4.1 | 779 | 5141 | 独立协议，复用 26.4 静态数据 |

- 增加 schema 1 版本清单，记录 Data Version、协议号、数据基线、原生类型、来源及 SHA-256。
- 提供 `versions()`、`pack()`、`packs()`、`latest()` 和 `manifest` 查询接口。
- 增加数据文件完整性校验、版本一致性检查与读取缓存。
- 支持 Node.js 18+。

### 数据校正

- 26.2 的 `entity_action` 动作名称统一为 minecraft-data 标准名称。
- 26.3 使用正式版协议数据，保留 `entityDelta` 原生类型声明。
- 26.4 引入与新版注册表匹配的独立静态数据，并声明 `entityDeltaV2`、`nullableVarInt` 类型。
- 26.4.1 使用独立协议号 779，修正 gamerule 请求的注册表 ID 编码。

### 验证与发布

- 12 项自动化测试，覆盖版本清单、数据文件、协议定义及版本差异。
- 26.4 和 26.4.1 的官方数据生成器报告已交叉核对，配套插件通过原版离线服务器连接验证。
- 提供 Linux / Windows 多 Node.js 版本 CI、打包验证和基于 Git tag 的 npm 发布流程。
