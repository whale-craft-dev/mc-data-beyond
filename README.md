# @whale-craft/mc-data-beyond

mineflayer 生态的**版本数据包**：把 `minecraft-data` 还没收录的 Minecraft 版本（协议定义、版本号、数据基线）以纯数据的形式独立带进来。

它不依赖、也不修改 `minecraft-data`。把数据注册进 `minecraft-data` 是使用方的事 —— 见 [`@whale-craft/mineflayer-beyond`](https://github.com/whale-craft-dev/mineflayer-beyond)。

## 为什么需要它

`minecraft-data` 的版本数据跟着上游 PR 走，合并和发布都有延迟。截至本包发布时：

- Mojang 已发布 **26.4.1**（协议号 779）。
- 本插件使用的发布版 `minecraft-data@3.119.0` 完整 Java 数据到 **26.1**。
- 26.2 至 26.4.1 的数据由本包补充。

`mineflayer` 的 `testedVersions` 同样停在 26.1，于是新版本连「被认识」都做不到。这个包只负责一件事：**把缺的那部分数据准备好**，怎么接进去由插件决定。

## 内容

```
data/
  manifest.json          # 版本清单：协议号、dataVersion、数据基线、原生类型、来源 commit、文件 sha256
  pc/26.2/protocol.json  # 协议编解码定义（约 330 KB）
  pc/26.2/version.json   # 协议号 776
  pc/26.3/protocol.json  # 协议号 777（含 entityDelta 原生类型声明）
  pc/26.3/version.json
  pc/26.4/               # 协议 778、完整注册表及静态数据
  pc/26.4.1/protocol.json # 协议 779，独立 gamerule 请求布局
  pc/26.4.1/version.json
```

26.2、26.3 的静态数据通过 `baseVersion` 复用 26.1。26.4 的方块、物品、实体和其他注册表发生变化，清单通过 `staticData` 提供独立数据。26.4.1 和 26.4 的官方静态注册表及方块状态报告一致，因此复用 26.4 的静态数据。

## 用法

```js
const data = require('@whale-craft/mc-data-beyond')

data.versions()        // ['26.2', '26.3', '26.4', '26.4.1']
data.pack('26.4')      // { minecraftVersion, protocolVersion: 778, dataVersion, baseVersion, nativeTypes, protocol, versionJson, staticData, source }
data.latest()          // 26.4.1 的 pack
```

`pack()` 第一次读取时会做三件事：校验文件 sha256、校验 `version.json` 与清单一致、确认 `protocol.json` 含全部状态段。任何一项不对都会直接抛错，避免把坏数据接进游戏。

## 小版本（26.3.1 这种）

补丁版本通常沿用 major 版本的协议号。自动探测按协议号反查，所以**服务器是 26.3.1 也会被识别成 26.3 并正常连接**；显式写 `version: '26.3.1'` 时，插件会把它折成 `26.3`。

26.4.1 使用独立的协议号 779，拥有自己的 pack。`baseVersion` 指向 26.4，复用静态数据。

## 加一个新版本

1. 拿到该版本的 `protocol.json` / `version.json`（上游分支/PR，或自己用 `minecraft-data` 的工具生成）；
2. **用真实服务端验证过**再放进来 —— 上游分支不等于正式版，26.3 就踩过这个坑；
3. 放到 `data/pc/<version>/`；
4. 在 `data/manifest.json` 里加一条，填写 `protocolVersion`、`dataVersion`、`baseVersion`、`chunkBase` / `physicsBase`、`nativeTypes`、`source`、各文件的 `sha256`。需要独立静态数据时添加 `staticData` 清单；
5. `npm test` —— 清单与文件的一致性由测试和运行时双重校验。

## 数据来源

26.3 的正式版协议和上游 `pc_26_3` 分支**对不上**（分支是 26.3 快照时期的布局：包 id 整体偏移、`login_success` 少 `sessionId`、实体移动还按旧的扁平 delta 编码）。实际可用的数据来自上游 PR：

| 内容 | 来源 | commit |
| --- | --- | --- |
| 26.2 协议数据 | `PrismarineJS/minecraft-data` 分支 `pc_26_2` | `282f19b0` |
| 26.3 协议数据 | `suisarbre/minecraft-data` 分支 `port-26.3`（PR #1345，stacked on #1301） | `312f3cad` |
| 26.4 协议和静态数据 | `VolmitSoftware/minecraft-data` 分支 `multiplexor-26.4`（[PR #1359](https://github.com/PrismarineJS/minecraft-data/pull/1359)） | `a2dc0aed` |
| 26.4.1 协议 | 基于 26.4，核对官方 26.4.1 数据生成器报告和 `ServerboundSetGameRulePacket` | 本包修正 |

26.2 的 `entity_action` 统一使用 minecraft-data 的标准动作名称，与 mineflayer 4.39.1 一致，动作编号保持不变。

26.3 的协议声明了原生类型 `entityDelta`（新的分级实体移动编码），当前 `minecraft-protocol@1.68.0` 还没有实现（上游 PR #1538 / #1553）。清单里的 `nativeTypes` 就是在告诉插件「这个版本需要运行时补这个类型」。

26.4.x 声明 `entityDeltaV2` 和 `nullableVarInt` 原生类型。官方 26.4 与 26.4.1 的 `packets.json`、`blocks.json`、`registries.json` 和 `commands.json` 报告逐字节一致。26.4.1 更改了 `ServerboundSetGameRulePacket.Entry`，使用 GAME_RULE 注册表 ID。两个版本均经过本地原版离线服务器登录验证。

## 数据来源与许可

`minecraft-data` 以 MIT 许可发布；本包沿用 MIT（见 `LICENSE`）。协议数据描述的是 Mojang 的网络协议格式，不含游戏代码或素材。

上游合并后，对应版本可以从这里删掉，插件会优先使用 `minecraft-data` 自带的数据。

## GitHub CI 与 npm 发布

`ci.yml` 在 master 更新、Pull Request 或手动触发时，使用 Linux / Windows 和 Node.js 18 / 22 / 24 校验所有数据包和 npm 打包结果。

`publish.yml` 在推送 `v*` tag 时触发，也可选择对应 tag 手动运行。它校验 tag 与 `package.json` 版本一致，运行测试并安装生成的 tarball 验证 SHA256 及数据读取，再把同一个经过验证的包发布到 npm，稳定版本使用 `latest`，预发布版本使用 `next`。

首次发布前，应在 GitHub 仓库的 Actions Secrets 中添加有 `@whale-craft` scope 发布权限的 granular token `NPM_TOKEN`，并允许其在 CI 中发布。提交并推送代码之后，执行：

```bash
git tag v0.1.0
git push origin v0.1.0
```

确认 `npm view @whale-craft/mc-data-beyond@0.1.0 version` 返回目标版本后，再发布依赖该版本的 `mineflayer-beyond`。

首次发布完成后，可在 npm 包设置中配置 Trusted Publisher，GitHub 组织为 `whale-craft-dev`、Repository 为 `mc-data-beyond`、Workflow filename 为 `publish.yml`，允许 `npm publish`。之后移除仓库的 `NPM_TOKEN`，采用 OIDC 发布认证。参见 [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/)。

## 边界

- 只支持**正式版**，且只收录用真实服务端验证过的版本。
- 快照（如 26.4-snapshot-7）协议号是 `1073742xxx` 且每两周变一次，没有稳定来源，暂不收录。
- 只解决「数据缺失」，不解决行为差异；行为差异（如 26.3 的 `entityDelta`、mineflayer 的字段名）由插件侧的兼容层处理。
