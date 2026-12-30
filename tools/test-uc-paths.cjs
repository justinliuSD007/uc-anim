// Regression tests for scene views, ordered path occurrences and stale references.
// Uses only in-memory synthetic tables. Run with node tools/test-uc-paths.cjs.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const hash = s => createHash('sha256').update(s).digest('hex');
global.window = {};
require('../seq.js');
global.SeqView = window.SeqView;
require('../ucview.js');
global.loadAllRecords = async t => t.records;
const msg = 'A->>B: 发送测试消息 (IF-01-01)';
const note = 'Note over B: 仅说明';
const source = ['sequenceDiagram','participant A as 甲','participant B as 乙',
  'alt 第一次',msg,'else 第二次',msg,note,'end'].join('\n');
const point = (kind,line,occurrence,guard) => ({
  uc:'UC-01',kind,sha256:hash(line),occurrence,context:[guard],ref:kind==='message'?['IF-01-01']:[]
});
function fixture() {
  const definitions = {
    version:1, sources:{'UC-01':{recordId:'u',sourceHash:hash(source)}},
    anchors:{a:point('message',msg,1,'alt 第一次'),b:point('message',msg,2,'else 第二次'),n:point('note',note,1,'else 第二次')},
    steps:['a','b','n'].map((key,i)=>({stepId:'S'+(i+1),uc:'UC-01',branch:key,anchors:[key]}))
  };
  const link = id => [{record_ids:[id]}];
  const tables = {};
  function table(id,recordId,fields,targets={}) {
    tables[id] = {name:id+'_test',id,records:[{recordId,fields}],
      fields:Object.keys(fields).map(name=>({id:name,name,property:{tableId:targets[name]}})),
      async getFieldMetaList(){return this.fields}};
    return fields;
  }
  const u = table('A04','u',{场景用例编号:'UC-01',场景用例名称:'测试',运行场景:link('s'),时序图源码:source},{运行场景:'A02'});
  const p = table('A12','p',{路径编号:'P',路径名称:'测试',运行场景:link('s'),涉及用例:link('u'),飞行阶段:link('f'),
      执行路径定义:JSON.stringify(definitions)},{运行场景:'A02',涉及用例:'A04',飞行阶段:'A08'});
  table('A08','f',{代号:'TEST',任务阶段:'示例'});
  const choice={type:'pathRange',path:'P',pathRecordId:'p',fromStep:'S2',throughStep:'S3',definitionHash:hash(p.执行路径定义)};
  table('A02','s',{场景编号:'SCN',场景名称:'测试','04_场景用例-运行场景':link('u'),
    场景视图配置:JSON.stringify({version:1,scene:'SCN',sceneRecordId:'s',views:[
      {viewId:'demo',selections:[choice]},{viewId:'draft',stage:'候选主题',title:'候选'}]})},{'04_场景用例-运行场景':'A04'});
  const base={getTableMetaList:async()=>Object.values(tables),getTable:async id=>tables[id]};
  const read=(id='A04')=>window.UCPaths.read({table:tables[id],...tables[id],base});
  const change=()=>{p.执行路径定义=JSON.stringify(definitions)};
  return {definitions,change,p,u,tables,read};
}
(async()=>{
  for(const entry of ['A02','A04','A12']){
    const result=await fixture().read(entry),[r]=result.paths,[s]=result.scenes;
    assert.equal(result.entry,entry);
    assert.deepEqual([result.issues,r.warnings,s.warnings],[[],[],[]]);
    assert.deepEqual(r.steps.map(x=>x.marks[0].s.num),[1,2,undefined]);
    assert.equal(r.steps[2].marks[0].s.kind,'note');
    assert.deepEqual(s.candidates,['候选']);
    const [choice]=s.views[0].choices;
    assert.deepEqual([choice.lo,choice.hi,choice.direct],[1,2,true]);
  }
  const drift=fixture();
  drift.definitions.anchors.b.occurrence=1;
  drift.change();
  const bad=await drift.read();
  assert.deepEqual(bad.paths[0].steps.map(s=>!!s.issue),[false,true,false]);
  assert.ok(bad.scenes[0].views[0].choices[0].issue);
  const changed=fixture();
  changed.u.时序图源码+='\n'+msg;
  assert.ok((await changed.read()).paths[0].steps.every(s=>s.issue));
  const wrong=fixture();
  wrong.definitions.sources['UC-01'].recordId='other';
  wrong.change();
  assert.ok((await wrong.read()).paths[0].warnings.length);
  const incompatible=fixture();
  incompatible.definitions.version=2;
  incompatible.change();
  assert.equal((await incompatible.read()).paths[0].steps.length,0);
  const offline=fixture();
  delete offline.tables.A12;
  const degraded=await offline.read();
  assert.ok(degraded.issues.some(s=>s.startsWith('A12')));
  assert.equal(degraded.scenes[0].ucs.length,1);
  console.log('Scene links, ordered path steps, source drift and read failures passed');
})().catch(e=>{console.error(e);process.exitCode=1});
