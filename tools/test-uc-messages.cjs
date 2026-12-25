const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
global.window={};
require('../seq.js');
require('./uc-motion.js');
const {SeqView,UCMotion}=window;
const rec=fs.readFileSync(__dirname+'/../uc-anim/src/block/index.html','utf8');
const section=(a,b)=>rec.slice(rec.indexOf(a),rec.indexOf(b,rec.indexOf(a)));
const ctx={};
vm.runInNewContext(section('function readSequence(mermaid)','function parse(mermaid)')+
 section('function validateMermaid(text)','function renderLint()'),ctx);
const pre='sequenceDiagram\nparticipant A as 甲\nparticipant B as 乙\n';
const tokens=['->>','-->>','-)','--)','-x','--x','->','-->'];
const source=pre+tokens.map(op=>'A'+op+'B: 测试（IF-01-01）').join('\n');
for(const parse of [SeqView.parse,ctx.readSequence]){
 const timeline=UCMotion.timeline(parse(source),source);
 const plan=UCMotion.plan(timeline);
 assert.equal(plan.length,tokens.length);
 plan.forEach((f,i)=>{
  assert.equal(f.arrow,tokens[i]);
  assert.equal(f.dash,tokens[i].startsWith('--'));
  assert.equal(f.sourceRow,i+4);
 });
}
for(const check of [SeqView.validate,ctx.validateMermaid]){
 assert.equal(check(source).errs.length,0);
 assert.equal(check(source).warns.length,2);
 for(const bad of ['alt 甲\nand 乙\nend','A<<->>B: 双向','A-)C: 未声明','A->>B: '])
  assert.ok(check(source+'\n'+bad).errs.length);
}
console.log('UC message types, validation and source positions passed');
