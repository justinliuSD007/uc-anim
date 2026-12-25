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


// Cast membership follows the whole sequence, including passive lifelines.
// A reference aircraft is scenery, never an extra message endpoint.
const fullSource = [
  'sequenceDiagram',
  'box 主执行者',
  'actor P as 操控员',
  'end',
  'box 相关方',
  'participant T as 机队服务站',
  'actor X as 乘员',
  'end',
  'participant A as GAC-A6',
  'P->>T: 提交请求',
  'T-->>P: 回执',
  'A->>A: 动力自检'
].join('\n');
function frames(text) {
  return UCMotion.plan(UCMotion.timeline(SeqView.parse(text),text));
}
const worldRows=frames(fullSource);
assert.equal(worldRows.length,3);
const cast=worldRows[0].world.cast;
assert.deepEqual(cast.map(r=>r.id),['P','T','X','A']);
assert.equal(new Set(cast.map(r=>r.slot)).size,4);
assert.deepEqual(cast.filter(r=>r.lead).map(r=>r.id),['P']);
assert(worldRows.every(row=>row.world===worldRows[0].world));
assert(worldRows[1].dash&&worldRows[2].self);
const withoutPlane=frames(fullSource.replace('participant A as GAC-A6\n','').replace('A->>A: 动力自检',''));
assert.equal(withoutPlane.length,2);
assert.deepEqual(withoutPlane[1].world.cast.filter(r=>r.reference).map(r=>r.id),[null]);
const many=frames(fullSource.replace('actor X as 乘员',Array.from({length:11},(_,i)=>'participant D'+i+' as 设备'+i).join('\n')));
assert.equal(new Set(many[0].world.cast.map(r=>r.slot)).size,14);
assert(many[0].world.cast.every(r=>r.ly<many[0].world.height));
const cabin=frames(['sequenceDiagram','actor X as 乘员','participant A as GAC-A6','alt 登机',
  'X->>X: 通过正常出入通道进入乘员舱','X->>A: 就座','else 取消','X->>X: 等候','end'].join('\n'));
assert.deepEqual(cabin.map(m=>m.inCabin),[false,true,false]);
console.log('UC full scene tests passed');


// A busy route gets more room on screen. The layout stays fixed through the return.
const busy = frames([
  'sequenceDiagram', 'box 主执行者', 'actor O as 操控员','end',
  'participant A as GAC-A6','participant F as 机队服务站',
  'O->>A: 操作请求','A-->>O: 请求回执','F->>A: 通知'
].join('\n'));
const position=id=>busy[0].world.cast.find(r=>r.id===id);
assert.equal(busy[0].world,busy[1].world);
assert(position('A').x-position('O').x>position('F').x-position('A').x);
for(const r of busy[0].world.cast) {
  assert(r.x-r.width/2>=20 && r.x+r.width/2<=1060);
  assert(r.ly+22<busy[0].world.height);
}
assert(busy[1].dash&&busy[0].fromId===busy[1].toId);
console.log('UC transmission spacing tests passed');
