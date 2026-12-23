# mc-data-beyond

**当前版本 `0.1.0` · Minecraft Java 版本数据包**

`@whale-craft/mc-data-beyond` 提供 minecraft-data 尚未收录的 Java 版 Minecraft 协议和静态数据，为 [mineflayer-beyond](https://github.com/whale-craft-dev/mineflayer-beyond) 的运行时兼容层提供统一数据源。

项目采用 CommonJS，支持 **Node.js 18 或更高版本**，无需 npm 运行时依赖。

## 版本对应关系

| 组件 | 版本 |
| --- | --- |
| `@whale-craft/mc-data-beyond` | **0.1.0** |
| 配套 `@whale-craft/mineflayer-beyond` | **0.1.0** |
| 配套插件绑定的 `mineflayer` | 4.39.1 |
| 静态数据基础 `minecraft-data` | 3.119.0 |

本数据包以 minecraft-data 26.1 的既有数据为基础，补充 26.2 至 26.4.1 正式版。实际连接、协议原生类型注册及玩法兼容由配套插件完成。

## 收录的 Minecraft Java 版本

| Minecraft Java | 协议号 | Data Version | `baseVersion` | 所需原生类型 |
| --- | ---: | ---: | --- | --- |
| 26.2 | 776 | 4903 | 26.1 | — |
| 26.3 | 777 | 5023 | 26.1 | `entityDelta` |
| 26.4 | 778 | 5136 | 26.1 | `entityDeltaV2`、`nullableVarInt` |
| **26.4.1** | **779** | **5141** | 26.4 | `entityDeltaV2`、`nullableVarInt` |

- 26.2、26.3 提供独立的协议和版本定义，复用 26.1 静态数据。
- 26.4 提供 24 个独立静态数据文件，包括 1,311 种方块及物品、实体、生物群系、注册表等数据。
- 26.4.1 复用 26.4 的静态数据，同时携带协议 779 的独立协议和版本文件。

数据包当前收录四个正式版本。快照及预发布版尚未收录。

## 安装与使用

```bash
npm install @whale-craft/mc-data-beyond@0.1.0
```

```js
const data = require('@whale-craft/mc-data-beyond')

console.log(data.versions())
// [ '26.2', '26.3', '26.4', '26.4.1' ]

const pack = data.pack('26.4')
console.log(pack.protocolVersion) // 778
console.log(pack.staticData.blocks.length) // 1311

console.log(data.latest().minecraftVersion) // 26.4.1
```

### API

| API | 说明 |
| --- | --- |
| `schema` | 数据清单的 schema 版本，目前为 `1`。 |
| `versions()` | 按 Data Version 升序返回收录的正式版本。 |
| `pack(version)` | 获取指定版本的数据包，首次读取时进行校验并缓存。未知版本会抛出错误。 |
| `packs()` | 获取全部已收录的数据包。 |
| `latest()` | 获取 Data Version 最大的数据包。 |
| `manifest` | 原始版本清单，包含协议号、来源和文件哈希等信息。 |

数据包包含以下主要字段。

- 版本信息：`minecraftVersion`、`majorVersion`、`protocolVersion`、`dataVersion`、`releaseType`。
- 数据基线：`baseVersion`、`chunkBase`、`physicsBase`。
- 数据内容：`protocol`、`versionJson`、`staticData`、`nativeTypes`。
- 数据来源：`source`。

`staticData` 包含该版本独立提供的静态数据。对于复用其他版本的数据包，使用方需根据 `baseVersion` 获取继承的数据。数据包及清单应作为只读数据使用。

## 目录结构

```text
data/
  manifest.json
  pc/26.2/
    protocol.json
    version.json
  pc/26.3/
    protocol.json
    version.json
  pc/26.4/
    protocol.json
    version.json
    blocks.json
    items.json
    entities.json
    registries.json
    ...其他静态数据
  pc/26.4.1/
    protocol.json
    version.json
lib/
  packs.js
```

每个数据文件在 `manifest.json` 中记录 SHA-256、来源仓库及对应版本信息。`pack()` 在首次读取时校验文件哈希、协议号、版本标识和协议阶段是否齐全。

## 数据来源与校正

| Minecraft Java | 来源 | 固定提交 |
| --- | --- | --- |
| 26.2 | [PrismarineJS/minecraft-data · pc_26_2](https://github.com/PrismarineJS/minecraft-data/pull/1219) | `282f19b0` |
| 26.3 | [suisarbre/minecraft-data · port-26.3](https://github.com/PrismarineJS/minecraft-data/pull/1345) | `312f3cad` |
| 26.4 | [VolmitSoftware/minecraft-data · multiplexor-26.4](https://github.com/PrismarineJS/minecraft-data/pull/1359) | `a2dc0aed` |
| 26.4.1 | 基于 26.4 的数据，结合 26.4.1 原版服务端报告和协议检查修正 | `a2dc0aed` + 本包修正 |

重要的本地协议修正包括 26.2 的实体动作映射标准化，以及 26.4.1 中 `ServerboundSetGameRulePacket.Entry` 使用 GAME_RULE 注册表 ID 的布局变化。

官方 26.4 和 26.4.1 数据生成器的 `packets.json`、`blocks.json`、`registries.json`、`commands.json` 报告已逐字节核对一致。两个版本都已通过配套插件的原版离线服务器连接和常用玩法验证。

## 开发与测试

```bash
npm test
```

0.1.0 包含 12 项自动化测试，覆盖版本清单、数据文件校验、协议阶段、原生类型声明及 26.4.x 协议差异。

新增版本的数据应包含独立的 `protocol.json`、`version.json` 及需要更新的静态数据。更新 `data/manifest.json` 时同步填写协议号、Data Version、数据基线、原生类型、来源及每个文件的 SHA-256，并使用真实服务端验证协议。

## CI 与 npm 发布

`ci.yml` 在 master 更新、Pull Request 或手动触发时，使用 Linux / Windows 和 Node.js 18 / 22 / 24 验证数据文件及包内容。

首次发布前，在 GitHub Actions Secrets 配置拥有 `@whale-craft` scope 发布权限、允许 CI 发布的 npm granular access token `NPM_TOKEN`。提交并推送版本源码后，创建对应 tag。

```bash
git tag v0.1.0
git push origin v0.1.0
```

`publish.yml` 会验证版本、执行测试，并检查 npm tarball 在干净目录中的数据读取。所有检查通过后自动发布，稳定版本使用 `latest`，预发布版本使用 `next`。

配套插件的发布依赖本数据包。确认 `npm view @whale-craft/mc-data-beyond@0.1.0 version` 返回目标版本后，即可发布依赖该版本数据包的 mineflayer-beyond。

首次发布后可在 npm 包设置中配置 Trusted Publisher。GitHub 组织为 `whale-craft-dev`，仓库为 `mc-data-beyond`，Workflow filename 为 `publish.yml`。配置生效后即可移除 `NPM_TOKEN`，使用 OIDC 发布认证。详见 [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/)。

版本变更记录见 [CHANGELOG.md](CHANGELOG.md)。

## AI 使用声明

本项目大量代码由 AI 生成。作者不保证代码的安全性与可靠性，也不对人工审查作出任何承诺。使用或衍生开发即表示你已知情并自行承担相关风险，同时遵守项目许可证与贡献指南。

项目作者不对使用本项目代码产生的安全问题或其他问题负责，只是接受相关反馈，并在能力范围内优化和修复，不承诺响应时间或修复结果。但是，有意制造漏洞、注入后门甚至实施攻击的情况，不适用此条免责。

项目积极接受人工编写和 AI 生成等各种形式的贡献，同时保留视具体情况接受或拒绝贡献的权利。我们坚决反对人身攻击、歧视、骚扰，以及因开发方式不同而进行的极端批判。是否使用 AI，不应成为攻击他人的理由。

在适用法律允许的范围内，项目按具体开源许可证发布。贡献者提交内容即确认其有权按该项目许可证发布相关内容。AI 生成内容的可版权性因法域而异，本项目不对其版权归属作额外保证。特殊情况另行说明。

### AI 模型与工具

我们在此统一公示开发过程中使用的 AI 模型与相关工具。我们没有在代码注释、提交信息中，或按贡献者、子模块逐一标注相关信息的承诺和要求。

由于模型具体版本可能未知、开发工具版本不固定，也可能频繁更换或短期使用某些模型和工具，公示信息不能保证完全准确、毫无遗漏，恕不另行声明。

贡献者提交的更改达到一定规模时，需要更新此处信息，声明自己新使用的模型和工具。较小更改无需专门声明，以保证信息的纯净性和精简性。

**模型：**

- DeepSeek V4.1 Flash
- GPT-6.2 Sol

**工具：**

- DeepSeek Harness
- Codex

（最后更新：2026.12.23）

## 许可

本项目采用 [MIT 许可证](LICENSE)。数据及协议定义来源于 MIT 许可的 [PrismarineJS/minecraft-data](https://github.com/PrismarineJS/minecraft-data) 及相关贡献分支，具体来源见版本清单。
