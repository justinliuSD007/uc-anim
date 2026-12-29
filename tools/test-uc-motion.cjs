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
// The diagram can begin in flight. A request is not a boarding action.
const paxScenario=body=>frames(['sequenceDiagram','actor P as 乘员','participant A as GAC-A6',...body].join('\n'));
const callRows=paxScenario(['loop 飞行全程，按配置周期','A-)P: 通话可用状态','end',
 'P->>P: 发起应急通话请求','P->>A: 应急通话请求信息','A-->>P: 操控员回应语音']);
assert(callRows.every(m=>m.airborne&&m.inCabin&&m.seated));
assert.deepEqual(callRows.slice(1).map(m=>m.action),['call','voice','voice']);
const cabinSVG={dataset:{},setAttribute(){},querySelector(){return null},querySelectorAll(){return []}};
UCMotion.render(cabinSVG,callRows[1],.65);
for(const key of ['data-occupant="1"','data-cabin="seated"','data-m="lens"','data-m="dialArm"'])
 assert(cabinSVG.innerHTML.includes(key),key);
assert(!cabinSVG.innerHTML.includes('data-m="walker"'));
assert.equal((cabinSVG.innerHTML.match(/data-role="P"/g)||[]).length,1);
assert.equal(paxScenario(['P->>P: 发起应急通话请求'])[0].airborne,false);
const travel=paxScenario(['P->>P: 通过正常出入通道进入乘员舱','P->>A: 乘员经正常出入通道登机',
 'P->>P: 按座位编号就座','loop 下机进行中','A->>P: 乘员经正常出入通道离机',
 'P->>P: 经正常出入通道离机并进入安全区','end','A->>A: 清点人数']);
assert.deepEqual(travel.map(m=>m.inCabin),[false,true,true,true,true,false]);
assert.deepEqual(travel.map(m=>m.seated),[false,false,false,true,true,false]);
const evacuation=paxScenario(['A->>A: 执行紧急着陆','opt 需要应急撤离',
 'A->>A: 提供乘员离开乘员舱的应急撤离通道','P->>P: 通过应急撤离通道离开乘员舱','A->>P: 乘员应急撤离','end','A->>A: 汇总状态']);
assert.deepEqual(evacuation.map(m=>m.inCabin),[true,true,true,false,true]);
assert.equal(evacuation[2].action,'exit');
assert(!evacuation[1].airborne);
console.log('Cabin location, entry, seating and exit tests passed');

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

// A station is shared architecture, not an extra sequence lifeline.
assert.equal(cast.find(r=>r.name==='操控员').indoor,true);
assert.equal(cast.find(r=>r.name==='机队服务站').indoor,true);
assert.equal(cast.find(r=>r.name==='乘员').indoor,undefined);
assert.equal(position('F').x,position('O').x);
assert.notEqual(position('F').y,position('O').y);
const flightSteps=messages=>frames(['sequenceDiagram','actor O as 操控员','participant A as GAC-A6',...messages].join('\n'));
const stages=flightSteps([
 'O->>A: 一键起飞指令信息','A->>A: 执行一键起飞','A->>A: 起飞至悬停高度',
 'A->>A: 加速爬升至巡航','A-->>O: 巡航状态与飞行阶段信息',
 'alt 改航','A->>A: 切换至备降飞行计划','A->>A: 执行备降',
 'else 原航路','A->>A: 跟踪航路点','end',
 'O->>A: 一键降落指令信息','A->>A: 执行一键降落','A->>A: 下降至着陆点',
 'A->>A: 触地','A-->>O: 状态反馈'
]);
assert.deepEqual(stages.map(m=>m.phase),['station','spool','takeoff','climb','cruise',
 'alternate','divert','cruise','cruise','final','final','landed','landed']);
assert.equal(stages[0].endLevel,0);
assert(stages[1].endLevel<stages[2].endLevel&&stages[2].endLevel<stages[3].endLevel);
assert.equal(stages[4].level,stages[4].endLevel);
assert.equal(stages[10].endLevel,stages[11].level);
assert(stages[11].level>0&&!stages[12].airborne);
const diversion=flightSteps(['O->>A: 指点备降指令','A->>A: 校验备降点条件',
 'A->>A: 切换至备降飞行计划','A->>A: 依据切换后的飞行计划引导航空器飞往备降点',
 'A->>A: 执行进近','A->>A: 执行着陆','A->>A: 触地','A->>A: 触地停稳']);
assert.deepEqual(diversion.map(m=>m.phase),['select','select','alternate','divert','alternateFinal',
 'alternateFinal','alternateGround','alternateGround']);
assert(diversion.slice(0,3).every(m=>m.level===1&&m.endLevel===1&&m.action!=='fly'));
const emergency=flightSteps(['O->>A: 执行紧急着陆','A->>A: 执行紧急着陆（IF-01-01）',
 'A->>A: 接收迫降请求并停止执行当前飞行计划','A->>A: 执行紧急着陆','A-->>O: 着陆反馈']);
assert.deepEqual(emergency.map(m=>m.endLevel),[1,1,1,0,0]);
assert.equal(emergency[3].phase,'emergency');
assert.equal(emergency[4].phase,'emergencyGround');
const avoidance=flightSteps(['O->>A: 避让指令','alt 左','A->>A: 执行左管道避让',
 'else 右','A->>A: 执行右管道避让','else 等待','A->>A: 悬停等待','end','A->>A: 继续飞行']);
assert.deepEqual(avoidance.map(m=>m.phase),['traffic','avoid','avoid','avoidHold','cruise']);
assert.deepEqual(avoidance.slice(1,3).map(m=>m.action),['avoidLeft','avoidRight']);
console.log('UC terminal and flight phase tests passed');

// Read the ground-track layer from the renderer, without a browser or SDK.
function laneFrame(m,p){
 const transforms={};
 const marker={dataset:{m:'traverse'},getAttribute(){return ''},hasAttribute(){return false},
  setAttribute(k,v){transforms[k]=v}};
 const svg={dataset:{},setAttribute(){},querySelector(){return null},
  querySelectorAll(q){return q==='[data-m]'?[marker]:[]}};
 UCMotion.render(svg,m,p);
 assert.equal((svg.innerHTML.match(/data-lane="/g)||[]).length,3);
 assert(svg.innerHTML.includes('data-projection="1"'));
 return transforms.transform.trim().slice(10,-1).split(' ').map(Number);
}
const shifts=avoidance.slice(1,3).map(row=>{
 assert.deepEqual(laneFrame(row,0),[0,0]);
 return laneFrame(row,1);
});
const forward=([x,y])=>x+y/.42, lateral=([x,y])=>y/.42-x;
assert(lateral(shifts[0])<0 && lateral(shifts[1])>0);
assert(forward(shifts[0])>0 && Math.abs(forward(shifts[0])-forward(shifts[1]))<1e-6);
assert.deepEqual(laneFrame(avoidance[3],1),[0,0]);
// A new player instance for the same diagram must not lose the side at a join.
function newTrip(){
 const src=['sequenceDiagram','participant A as GAC-A6','alt 左','A->>A: 执行左管道避让',
  'else 右','A->>A: 执行右管道避让','end','A->>A: 显示状态'].join('\n');
 return {...UCMotion.timeline(SeqView.parse(src),src),i:2};
}
for(const side of [-1,0,1]){
 const before=newTrip(),after=newTrip();
 UCMotion.plan(before)[2].corridor.trip.side=side;
 const snapshot=UCMotion.position(before);
 UCMotion.restorePosition(after,snapshot);
 assert.equal(UCMotion.position(after).side,side);
 const different=newTrip();different.i=0;
 UCMotion.restorePosition(different,snapshot);
 assert.equal(UCMotion.position(different).side,0);
}
const home=flightSteps(['A->>A: 执行左管道避让','A->>A: 按回中指令从左或右管道返回中管道'])[1];
assert.equal(home.action,'recenter');
for(const side of [-1,1]){
 home.corridor.trip.side=side;
 const shift=laneFrame(home,1);
 assert(forward(shift)>0 && side*lateral(shift)<0);
}
console.log('Heading-relative avoidance, hover and recentering passed');

const guided=flightSteps([
 'A->>A: 向自动飞行导引发出迫降导引请求',
 'A->>A: 根据迫降导引请求生成紧急着陆导引指令',
 'A->>A: 按紧急着陆导引指令调节推力大小',
 'A->>A: 按紧急着陆导引指令调节推力方向',
 'A->>A: 产生飞行所需推力','A->>A: 提供航空器接地或离地状态',
 'break 尚未确认接地','A->>A: 等待状态确认','end',
 'A->>A: 依据接地状态报告迫降着陆结果','A-->>O: 迫降状态'
]);
assert.equal(stages[1].endLevel,0);
assert.equal(stages[2].level,0);
assert.deepEqual(guided.slice(0,2).map(m=>m.endLevel),[1,1]);
assert(guided.slice(2,5).every(m=>m.level>m.endLevel&&m.endLevel>0));
assert(guided.slice(5,7).every(m=>m.airborne&&m.phase==='emergency'));
assert(guided.slice(7).every(m=>!m.airborne&&m.phase==='emergencyGround'));
console.log('Separate takeoff and emergency guidance steps passed');

// Combined fragments do not consume message numbers. Test the route by
// occurrence, independently of any repeated ACT/IF identifiers.
function scenario(body){
 const code=['sequenceDiagram','actor A as 操控员','participant B as GAC-A6',...body].join('\n');
 return UCMotion.timeline(SeqView.parse(code),code);
}
const fork=scenario([
 'A->>B: 运行','alt 允许','B->>B: 开始','opt 待核','B-->>A: 回传','end',
 'else 拒绝','B->>A: 拒绝通知','else 等待','Note over A: 等待处理','end',
 'B-->>A: 合流','break 中断','Note over A: 未完成','end','A->>A: 下一步'
]);
const hop=(from,id,index=0,skip=false)=>UCMotion.route(fork,from,id===undefined?undefined:{id,index,skip});
assert.deepEqual(fork.steps.map(s=>s.num),[1,2,3,4,5,6]);
assert.deepEqual(fork.blocks[0].arms.map(a=>[a.start,a.stop]),[[1,3],[3,4],[4,4]]);
assert.deepEqual(fork.blocks[0].arms[2].notes,['等待处理']);
assert.deepEqual(fork.steps[4].notes,[]);
assert.deepEqual(fork.steps[5].notes,[]);
assert.equal(fork.steps[2].scope,'alt [允许] / opt [待核]');
assert.equal(fork.steps[3].scope,'alt [拒绝]');
assert.deepEqual(hop(0),{ask:0});
assert.deepEqual(hop(-1,0),{i:1});
assert.deepEqual(hop(1),{ask:1});
assert.deepEqual(hop(-1,1,0,true),{i:4});
assert.deepEqual(hop(2),{i:4});
assert.deepEqual(hop(-1,0,1),{i:3});
assert.deepEqual(hop(-1,0,2),{i:4});
assert.deepEqual(hop(4),{ask:2});
assert.deepEqual(hop(-1,2),{halt:2});
assert.deepEqual(hop(-1,2,0,true),{i:5});
assert.deepEqual(hop(5),{end:true});
const body=scenario(['par 一路','A->>B: 发送','and 二路','B->>A: 应答','end',
 'loop 按条件','A->>A: 复核','end','break 中断','B->>A: 异常反馈','end','A->>B: 后续']);
assert.deepEqual(UCMotion.route(body,0),{i:1});
assert.deepEqual(UCMotion.route(body,1),{i:2});
assert.deepEqual(UCMotion.route(body,2),{ask:2});
assert.deepEqual(UCMotion.route(body,3),{halt:2});
console.log('Combined fragment structure and playback tests passed');

const timedCase=scenario(['A->>A: 观察','A->>A: 核对全部可用条件并反馈结果',
 'opt 条件变化','A->>A: 观察','A->>A: 观察','end','B-->>A: 回执']);
const timedRows=UCMotion.plan(timedCase);
const [short,long,inside,repeat,reply]=timedRows.map(UCMotion.timing);
assert(long.total>short.total && inside.total>repeat.total);
assert.equal(short.total,repeat.total);
assert.equal(timedRows[4].dash,true);
for (const row of timedRows) {
 const {lead,act,hold,total}=UCMotion.timing(row);
 assert(lead>800 && act>=2000 && hold>=1000);
 assert.equal(total,lead+act+hold);
 assert.equal(UCMotion.pose(row,lead/total/2),0);
 assert(Math.abs(UCMotion.pose(row,(lead+act/2)/total)-.5)<1e-6);
 assert.equal(UCMotion.pose(row,1-hold/total/2),1);
}
timedCase.i=4;
timedCase.speed=2;
assert.equal(UCMotion.stepMS(timedCase),reply.total/2);
assert.deepEqual(UCMotion.route(timedCase,3),{i:4});
assert.deepEqual(timedRows.map(m=>m.num),[1,2,3,4,5]);
console.log('Reading time, cue phases, speed and source numbering passed');

// The landing position after a jump may close several unvisited fragments.
const skipNested=scenario(['A->>A: 开始','opt 需要处理','A->>B: 请求',
 'break 处理失败','Note over A: 终止','end','end','A->>A: 汇合']);
assert.deepEqual(UCMotion.route(skipNested,-1,{id:0,skip:true}),{i:2});
assert.deepEqual(UCMotion.route(skipNested,1),{ask:1});
assert.deepEqual(UCMotion.route(skipNested,-1,{id:1,index:0}),{halt:1});
assert.deepEqual(UCMotion.route(skipNested,-1,{id:1,skip:true}),{i:2});
const branchExit=scenario(['alt 路径一','A->>A: 独立处理','else 路径二',
 'Note over A: 已处理','else 路径三','break 需要中止','B->>A: 中断','end','end',
 'opt 可选检查','A->>A: 核对','end','A->>B: 共同后继']);
assert.deepEqual(UCMotion.route(branchExit,0),{ask:2});
assert.deepEqual(UCMotion.route(branchExit,-1,{id:0,index:1}),{ask:2});
assert.deepEqual(UCMotion.route(branchExit,-1,{id:0,index:2}),{ask:1});
assert.deepEqual(UCMotion.route(branchExit,1),{halt:1});
const outer=scenario(['break 中断','opt 可选','break 内层','Note over A: 说明',
 'end','end','end','A->>B: 后续']);
assert.deepEqual(UCMotion.route(outer,-1,{id:1,skip:true}),{halt:0});
assert.deepEqual(UCMotion.route(outer,-1,{id:0,skip:true}),{i:0});
const last=scenario(['A->>A: 核对','break 不符','Note over A: 未通过','end']);
last.i=0;
assert.equal(UCMotion.atEnd(last),false);
assert.deepEqual(UCMotion.route(last,0),{ask:0});
assert.deepEqual(UCMotion.route(last,-1,{id:0,skip:true}),{end:true});
console.log('Skipped nested breaks, note-only choices and terminal decisions passed');

const semantic=UCMotion.plan(scenario(['A->>B: 查看（ACT-01-01）',
 'B-)A: 状态（IF-01-01）','B-->>A: 状态（IF-01-01）','B--)A: 状态（IF-01-01）',
 'A-xB: 信息','B--xA: 回复','A->>A: 自检（ACT-01-02）']));
assert.deepEqual(semantic.map(s=>s.status),['执行动作','异步发送','答复','异步答复','未送达','答复未送达','']);
assert.deepEqual(semantic.filter(s=>s.lost).map(s=>s.num),[5,6]);
assert.deepEqual(semantic.filter(s=>s.directed).map(s=>s.num),[1]);
assert.notEqual(semantic[0].action,'send');
assert.deepEqual(semantic.map(s=>s.sourceRow),[4,5,6,7,8,9,10]);

// Render the scroll window without a browser, including pinned continuations.
const guardText='甲乙双方在指定工作范围内均已完成所有前置准备并确认继续执行的条件已满足';
const noteText='各方均保留原有结果并按既定次序进入后续流程，等待新一轮指令确认后再继续执行。';
const folded=scenario(['opt '+guardText,...Array(8).fill('A->>B: 通知'),
 'break '+guardText,'Note over A: '+noteText,'end','end','A->>A: 结束']);
const svg={dataset:{},parentElement:{clientWidth:410},setAttribute(){}};
const unwrap=()=>svg.innerHTML.replace(/<title>.*?<\/title>/g,'').replace(/<[^>]*>/g,'');
folded.i=7;
const display=UCMotion.diagram(svg,folded,360,()=>{});
assert(display.visible.some(t=>t.pinned));
assert(display.visible.some(t=>t.i===7));
assert(unwrap().includes(guardText));
folded.off=folded.blocks[1].arms[0].head;
UCMotion.diagram(svg,folded,490,()=>{});
assert(unwrap().includes(noteText));
assert(!unwrap().includes('…'));
console.log('Per-message semantics, wrapped notes and pinned guards passed');

// Relay direction comes from adjacent arrows on this path. Both internal
// occurrences can legally have the same title and behavior ID.
{
 const call=frames(['sequenceDiagram','actor P as 乘员','actor O as 操控员','participant V as GAC-A6',
   'P->>P: 发起应急通话请求','P->>V: 舱内需求通话信息','V->>V: 传递通话语音',
   'V->>O: 乘员需求通报信息','O->>O: 判读乘员需求','O->>O: 回应乘员需求',
   'O-->>V: 回应乘员需求信息','V->>V: 传递通话语音','V-->>P: 操控员回应语音'].join('\n'));
 const relays=call.filter(m=>m.visual?.kind==='relaySpeech');
 assert.deepEqual(relays.map(m=>m.visual.back),[false,true]);
 assert.equal(relays[0].visual.sign,-relays[1].visual.sign);
 assert.deepEqual(call.slice(4,6).map(m=>m.visual.kind),['listen','speak']);
 assert.equal(paxScenario(['A->>A: 传递通话语音'])[0].visual,null);
 const model=scenario(['B->>B: 校验请求','B->>B: 切换至备降飞行计划','B->>B: 发出请求','B->>B: 接收请求']);
 assert.deepEqual(UCMotion.plan(model).map(m=>m.visual.kind),['review','reroute','issue','receive']);
 const saved=UCMotion.position({...model,i:1,curP:.38,hold:true,stopAfter:true});
 const next={...model,i:1};UCMotion.restorePosition(next,saved);
 assert.deepEqual([next.curP,next.hold,next.stopAfter],[.38,true,true]);
 const other={...model,i:0};UCMotion.restorePosition(other,saved);
 assert.equal(other.curP,undefined);
 console.log('Contextual speech, distinct local actions and mid-step resume passed');
}
