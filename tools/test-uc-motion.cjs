// 无需 SDK、网络或表数据。运行 node tools/test-uc-motion.cjs
const assert = require('node:assert/strict');
global.window = {};
require('../func-graph/src/block-data/seq.js');
require('./uc-motion.js');
const {SeqView, UCMotion} = window;
const source = [
  'sequenceDiagram',
  'actor OP as 操控员',
  'participant A as GAC-A6',
  'OP->>A: 一键起飞指令信息（IF-01-01）',
  'Note over OP,A: 检查条件',
  'alt 条件符合',
  'A->>A: 执行一键起飞（ACT-01-01）',
  'A-->>OP: 回传状态（IF-01-02）',
  'else 条件不符合',
  'A->>A: 拒绝执行一键起飞（ACT-01-02）',
  'A-->>OP: 回传状态（IF-01-02）',
  'end',
  'A->>A: 悬停等待（ACT-01-03）',
  'A->>A: 下降至悬停点（ACT-01-04）',
  'A->>A: 下降至着陆点（ACT-01-05）'
].join('\n');
const parsed = SeqView.parse(source);
assert.deepEqual(parsed.unknown, []);
const timeline=UCMotion.timeline(parsed,source);
const m=UCMotion.plan(timeline);
assert.equal(m.length,8);
assert.deepEqual(m.map(s => s.num), [1,2,3,4,5,6,7,8]);
assert.equal(m[0].actors,'操控员 → GAC-A6');
assert.equal(m[0].notes[0].text,'检查条件');
assert.notEqual(m[0].action,'lift');
assert.equal(m[1].action,'lift');
assert.equal(m[2].actors,'GAC-A6 → 操控员');
assert.equal(m[2].dash,true);
assert.equal(m[2].reverse,true);
assert.equal(m[2].airborne,true);
assert.equal(m[3].airborne,false);
assert.notEqual(m[3].action,'lift');
assert.equal(m[2].tag,m[4].tag);
assert.notEqual(m[2].sourceRow,m[4].sourceRow);
assert.notEqual(m[2].context,m[4].context);
assert.equal(m[5].context,'');
assert.deepEqual(m.slice(5).map(s => s.action), ['hover','approach','land']);
assert.equal(UCMotion.plan(timeline),m);
console.log('UC motion scene tests passed');
