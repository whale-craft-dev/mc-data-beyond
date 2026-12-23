'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')

const data = require('..')

test('package.json 是无 BOM 的有效 JSON', () => {
  assert.doesNotThrow(() => JSON.parse(readFileSync(require.resolve('../package.json'), 'utf8')))
})

test('清单里列出的版本按 dataVersion 升序', () => {
  assert.deepEqual(data.versions(), ['26.2', '26.3', '26.4', '26.4.1'])
})

test('每个 pack 的 version.json 与清单一致', () => {
  for (const version of data.versions()) {
    const pack = data.pack(version)
    assert.equal(pack.minecraftVersion, version)
    assert.equal(pack.versionJson.minecraftVersion, version)
    assert.equal(pack.versionJson.version, pack.protocolVersion)
    assert.ok(pack.dataVersion > 0)
    assert.match(pack.baseVersion, /^\d+\.\d+/)
  }
})

test('协议号与已知发布版本对得上', () => {
  assert.equal(data.pack('26.2').protocolVersion, 776)
  assert.equal(data.pack('26.3').protocolVersion, 777)
  assert.equal(data.pack('26.4').protocolVersion, 778)
  assert.equal(data.pack('26.4.1').protocolVersion, 779)
  assert.deepEqual(data.pack('26.3').versionJson, {
    version: 777,
    minecraftVersion: '26.3',
    majorVersion: '26.3',
    releaseType: 'release'
  })
})

test('protocol.json 含全部状态段', () => {
  for (const version of data.versions()) {
    const protocol = data.pack(version).protocol
    for (const state of ['types', 'handshaking', 'status', 'login', 'configuration', 'play']) {
      assert.ok(protocol[state], `${version} 缺少 ${state}`)
    }
    const playPackets = protocol.play.toClient.types.packet
    assert.ok(Array.isArray(playPackets), `${version} 的 play.toClient 没有 packet 定义`)
  }
})

test('26.2 的 login_success 带 sessionId（和正式服一致）', () => {
  const fields = data.pack('26.2').protocol.login.toClient.types.packet_success[1]
  assert.ok(fields.some(field => field.name === 'sessionId'))
})

test('26.2 的实体动作映射使用 minecraft-data 的标准名称', () => {
  const fields = data.pack('26.2').protocol.play.toServer.types.packet_entity_action[1]
  const action = fields.find(field => field.name === 'actionId')
  assert.deepEqual(action.type[1].mappings, {
    0: 'stop_sleeping',
    1: 'start_sprinting',
    2: 'stop_sprinting',
    3: 'start_riding_jump',
    4: 'stop_riding_jump',
    5: 'open_inventory',
    6: 'start_fall_flying'
  })
})

test('26.3 声明了需要运行时补的 entityDelta 原生类型', () => {
  assert.deepEqual(data.pack('26.3').nativeTypes, ['entityDelta'])
  assert.equal(data.pack('26.3').protocol.types.entityDelta, 'native')
  const relMove = data.pack('26.3').protocol.play.toClient.types.packet_rel_entity_move
  assert.ok(JSON.stringify(relMove).includes('entityDelta'))
})

test('latest() 返回 dataVersion 最大的版本', () => {
  assert.equal(data.latest().minecraftVersion, '26.4.1')
})

test('26.4.x 的注册表复用 26.4，但协议号和 gamerule 请求独立', () => {
  const main = data.pack('26.4')
  const patch = data.pack('26.4.1')
  assert.equal(main.staticData.blocks.length, 1311)
  assert.ok(main.staticData.registries['minecraft:block'])
  assert.equal(patch.baseVersion, '26.4')
  assert.equal(patch.majorVersion, '26.4')
  assert.deepEqual(patch.nativeTypes, ['entityDeltaV2', 'nullableVarInt'])
  assert.equal(patch.protocol.play.toServer.types.packet_set_game_rule[1][0].type[1].type[1][0].type, 'varint')
})

test('未知版本给出生错误信息', () => {
  assert.throws(() => data.pack('26.9'), /没有 26\.9 的数据包/)
})

test('pack 是冻结的，调用方改不动', () => {
  const pack = data.pack('26.2')
  assert.ok(Object.isFrozen(pack))
  assert.ok(Object.isFrozen(pack.versionJson))
  assert.ok(Object.isFrozen(pack.nativeTypes))
})

test('数据来源可追溯', () => {
  const pack = data.pack('26.2')
  assert.match(pack.source.commit, /^[0-9a-f]{40}$/)
  assert.equal(pack.source.branch, 'pc_26_2')
  assert.equal(data.pack('26.3').source.pullRequest, 1345)
})
