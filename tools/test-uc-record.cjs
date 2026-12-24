// 用合成记录验证飞书连接、取数、失败和恢复，无需联网。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../uc-anim/src/block/index.html'), 'utf8');
const portion = (a, b) => {
  const start = html.indexOf(a), end = html.indexOf(b, start);
  assert(start >= 0 && end > start);
  return html.slice(start, end);
};
const functions = portion('const recordHost =', 'const DATA =') +
  portion('function matchUC(', '(function init(){');
const source = 'sequenceDiagram\nA->>B: 请求';
const fields = ['时序图源码', '场景用例名称', '场景用例编号'];
async function run(mode) {
  const ui = {}, state = {};
  let refresh, value = source;
  const table = {
    id:'demo', getFieldMetaList:async()=>fields.map(name=>({name,id:name})),
    getCellValue:async name=>[value,'示例用例','UC-99'][fields.indexOf(name)]
  };
  const base = {
    async getActiveTable(){ if(mode==='timeout')throw Error('timeout'); return table; },
    async getSelection(){ return mode==='none'?{}:{recordId:'example'}; },
    onSelectionChange(cb){refresh=cb;}
  };
  const context = {
    location:{hostname:'demo.feishupkg.com',search:''}, URLSearchParams,
    window:{BlockBitable:{bitable:{base}},addEventListener(){}},
    document:{getElementById:id=>(ui[id]??={dataset:{}})},
    S:state, DATA:{ucs:[]}, UCMotion:{release(){}}, raf:null,
    cancelAnimationFrame(){},setTimeout(){},clearTimeout(){},
    loadFromSource(mermaid,title,uc){
      state.steps=[1];return state.uc={mermaid,title,uc};
    },
    loadUC(){assert.fail('记录模式不能回退到示例用例');}
  };
  await vm.runInNewContext(functions+'\ninitBase()',context);
  if(mode!=='active'){
    assert.equal(ui.app.dataset.recordStatus,'error');
    assert.equal(state.uc,null);
    return;
  }
  assert.equal(state.uc.uc,'UC-99');
  assert.equal(state.uc.mermaid,source);
  value='';await refresh();
  assert.equal(state.uc,null);
  assert.equal(ui.app.dataset.recordStatus,'error');
  value=source;await refresh();
  assert.equal(state.uc.uc,'UC-99');
  assert.equal(ui.recordStatus.hidden,true);
}
Promise.all(['active','none','timeout'].map(run))
  .then(()=>console.log('UC record source tests passed'))
  .catch(error=>{console.error(error);process.exitCode=1;});
