// Synthetic sequence only. Run with node tools/test-uc-activity.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
global.window = {};
require('../seq.js');
const js = fs.readFileSync(__dirname + '/../func-graph/src/block-data/ucview.js', 'utf8');
const section = (from,to) => {
  const i = js.indexOf(from), j = js.indexOf(to,i);
  assert.ok(i >= 0 && j > i);
  return js.slice(i,j);
};
const fixture = (no, lines = [], result = '') => ({
  no, name:no,
  rec: {
    时序图源码:['sequenceDiagram','participant A as 甲','participant B as 乙',
      'A->>B: 测试消息 (IF-01-01)',...lines].join('\n'),
    可选结果:result
  }
});
const ucs = [
  fixture('UC-01',[
    'alt 条件一',
    'Note over B: 转 UC-02《处理》，紧急时转 UC-03《终止》',
    'else 条件二',
    'Note over B: 转 UC-02《处理》',
    'end',
    'Note over B: 见 UC-03，未转 UC-02，转 UC-99'
  ],'转 UC-03'),
  fixture('UC-02',['Note over B: 转 UC-01']),
  fixture('UC-03'),fixture('UC-04')
];
const env = {ucs,SeqView:window.SeqView,plain:(r,k)=>r[k]||'',findField:k=>k};
vm.runInNewContext(section('function collectPaths(){','let disposeJourney=') +
  section('function groupLinks(u,kind){','const stamp=JSON.stringify') +
  'this.graph=collectPaths();',env);
const {graph,groupLinks} = env;
const a = graph['UC-01'], b = graph['UC-02'];
const out = groupLinks(a,'outs'), back = groupLinks(b,'ins');
assert.deepEqual(Array.from(out,g=>[g.code,g.items.length]),[['UC-02',2],['UC-03',1]]);
assert.deepEqual(Array.from(out[0].items,e=>e.context),['条件一','条件二']);
assert.equal(back[0].peer,a);
assert.equal(groupLinks(a,'ins')[0].peer,b);
assert.equal(back[0].items[1],out[0].items[1]);
assert.equal(out[0].items[0].i,out[1].items[0].i);
assert.notEqual(out[0].items[0].offset,out[1].items[0].offset);
const refs = groupLinks(a,'refs');
assert.deepEqual(Array.from(refs,g=>[g.code,g.items.length]),[['UC-02',1],['UC-03',2],['UC-99',1]]);
assert.equal(refs[1].items[1].i,null);
assert.equal(refs[2].peer,undefined);
assert.equal(groupLinks(graph['UC-04'],'outs').length,0);
console.log('Ordered UC groups, reverse lookup, repeated clauses and references passed');

// Edge labels must retain conditional actions and separate shared source notes.
vm.runInNewContext(section('function shortGuard(s){','function collectPaths(){'),env);
const {legText} = env;
const sample = (text,context,...codes) => {
  const u = {};
  u.outs = codes.map(code=>({u,i:1,code,offset:text.indexOf(code),text,context}));
  return u.outs;
};
const [manual] = sample('终止本次处理。详情见 UC-03，需人工介入时转 UC-02','超出范围','UC-02');
assert.equal(legText(manual),'需人工介入');
assert.match(manual.text,/终止本次处理/);
const [start,other] = sample('接续 UC-02。核实状态。需要接手时按“确认”，转 UC-03','状态发生变化','UC-02','UC-03');
assert.doesNotMatch(legText(start),/接手/);
assert.equal(legText(other),'需要接手时按“确认”');
const [first,second] = sample('按 UC-02《处理》处理，例外优先转 UC-03','普通条件成立或例外条件成立','UC-02','UC-03');
first.delegation=true;
assert.equal(legText(first),'普通条件成立，例外优先');
assert.equal(legText(second),'例外优先');
second.context='条件甲或条件乙';
assert.equal(legText(second),second.context);
const [x,y]=sample('检查不通过转 UC-02，部件故障转 UC-03','检查结束','UC-02','UC-03');
assert.equal(legText(x),'检查不通过');
assert.equal(legText(y),'部件故障');
const [unexpected]=sample('转 UC-02','仍未确认或不满足条件','UC-02');
assert.equal(legText(unexpected),unexpected.context);
const [changed]=sample('需人工复核且确认时转 UC-02','航空器飞出电子围栏','UC-02');
assert.equal(legText(changed),'飞出电子围栏，需人工复核且确认');
console.log('Concise labels, source changes, conditional actions and priority passed');

// A single note may point to two UCs, or refer to the same UC twice.
// The displayed excerpt must be tied to the chosen occurrence and direction.
const {legReading,legSpan}=env;
const excerpt=e=>{
  const {start,end}=legSpan(e);
  return e.text.slice(start,end);
};
second.context=first.context;
assert.equal(legReading(second).routes.length,2);
assert.equal(legReading(second).routes[0].edge,second);
assert.equal(legReading(first).routes[1].edge,first);
assert.equal(legReading(first).routes[0].guard,'例外条件成立');
assert.equal(excerpt(first),'按 UC-02《处理》处理');
assert.equal(excerpt(second),'例外优先转 UC-03');
assert.equal(excerpt(other),'需要接手时按“确认”，转 UC-03');
assert.equal(legReading(other).routes.length,1);
assert.equal(legReading(y).routes.length,1);
assert.equal(excerpt(y),'部件故障转 UC-03');
const [again]=sample('参照 UC-02 的说明。确认失败时转 UC-02','确认失败','UC-02');
again.offset=again.text.lastIndexOf('UC-02');
assert.equal(excerpt(again),'确认失败时转 UC-02');
second.context='新条件甲或新条件乙';
assert.equal(legReading(second).routes.length,1);
assert.equal(legReading(second).routes[0].guard,second.context);
assert.equal(legReading(manual).routes[0].effect,'');
assert.equal(legReading(manual).routes[0].edge,manual);
console.log('Transition reading, guard changes, shared notes and mention offsets passed');
