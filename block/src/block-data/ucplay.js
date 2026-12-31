/* BEGIN UC-MOTION · generated from tools/uc-motion.js */
/* GOVY · UC 场景分镜 / 1.2.5
 * 按关联模型解析时序，离线预览保留时序来源。图形和插值复用同一组定义，不请求网络或写入业务数据。
 * 每个消息箭头对应一个分镜，分支和注释随消息显示。示意图不替代实物或设计定义。
 */
(function(){
'use strict';
const B='#42469A', M='#AB3E90', G='#2E7D32', R='#B54146', N='#202D4B', muted='#586886', white='#fff';
const safe=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const floor=Math.floor, sat=x=>Math.max(0,Math.min(1,x)), smooth=x=>(x=sat(x),x*x*(3-2*x));
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const path=(d,f='none',c='none',w=1,o='')=>'<path d="'+d+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+w+'" '+o+'/>';
const line=(d,c,w=2,o)=>path(d,'none',c,w,o);
const rect=(x,y,w,h,r,f,o='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" '+o+'/>';
const oval=(x,y,rx,ry,f,o='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" '+o+'/>';
const dot=(x,y,r,f,o)=>oval(x,y,r,r,f,o);
const group=(t,s,o='')=>'<g transform="'+t+'" '+o+'>'+s+'</g>';
const at=(x,y,s,k=1,o='')=>group('translate('+x+' '+y+') scale('+k+')',s,o);
const move=(key,s)=>'<g data-m="'+key+'">'+s+'</g>';
const label=(x,y,s,z=16,c=N,b=600,a='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'" font-weight="'+b+'" text-anchor="'+a+'" fill="'+c+'">'+safe(s)+'</text>';
const dash='stroke-dasharray="6 8"', fade=v=>'opacity="'+v+'"';
const grad=(id,colors,dir='x2="0" y2="1"')=>'<linearGradient id="@'+id+'" '+dir+'>'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
const fill=id=>'url(#@'+id+')';
const defs=grad('sky',['#fff','#f5f8fe'])+grad('ceramic',['#fff','#f6faff','#d6dfee','#a6b4cf'],'x1=".15" y1="0" x2=".74" y2="1"')+
 grad('edge',['#eef4ff','#b1c0da','#899cbd'],'x1=".15" y1="0" x2=".75" y2=".7"')+
 grad('glass',['#1b2949','#425c80','#7f9bb4','#283760'],'x1=".2" y1="0" x2=".8" y2="1"')+
 grad('monitor',['#1a2746','#304a71'])+grad('ribbon',[B,M],'x2="1" y2="0"')+
 grad('uniform',['#5361b3','#32387e'])+grad('vest',['#ffda79','#f1a037'])+
 grad('platform',['#fcfdff','#e3eaf7'])+grad('skin',['#ffd4ae','#eaa47f'])+
 '<radialGradient id="@shade"><stop stop-color="#3a5082" stop-opacity=".27"/><stop offset="1" stop-color="#495d85" stop-opacity="0"/></radialGradient>';
const shade=(x,y,w,h)=>oval(x,y,w,h,fill('shade'));
function prism(x,y,w,d,h,top=white,left='#d4def1',right='#aebedc'){
 const a=w*.40,b=d*.40;
 return at(x,y,path('M0 0 l'+w+' '+(-a)+' v'+h+' l-'+w+' '+a+'Z',right)+path('M0 0 l-'+d+' -'+b+' v'+h+' l'+d+' '+b+'Z',left)+path('M0 0 l-'+d+' -'+b+' '+w+' -'+a+' '+d+' '+b+'Z',top));
}
function platform(w=186,y=55){
 return shade(0,y-39,w+30,64)+at(0,y,prism(0,0,w,w,11,fill('platform'),'#d1dbed','#b0c3e0')+line('M-'+w+' -'+w*.4+' L0 0 '+w+' -'+w*.4,white,2));
}
// One projected V on the actual pad. The field lifeline uses the windsock.
function pad(k=1){
 return at(0,0,shade(1,38,274,80)+oval(0,15,243,88,'#a5b6d0')+
  oval(0,7,243,88,'#f4f8ff','stroke="#c5d2e8" stroke-width="2"')+
  oval(0,7,215,77,'#98acc6','stroke="#fff" stroke-width="3"')+
  oval(0,7,184,66,'#7389a7','stroke="#fff" stroke-width="5"')+
  rep(12,i=>group('translate(0 7) scale(1 .36) rotate('+i*30+')',line('M0 -194V-207',i%3===0?'#ffe19a':white,7)))+
  path('M-102 -33H-58L0 34L58 -33H102L20 53H-20Z',white,'none',0,'data-pad="V"'),k);
}

// Geometry in the same three-quarter view as the official AirCab front/side turnaround.
// Each of the two skids is a translation of a single projected footprint.
function undercarriage(far){
 const ink=far?'#343c50':'#131b2a', glint=far?'#717e90':'#566276';
 const rail='M430 530L696 560', heel='M517 382Q493 384 469 431L431 504Q416 528 430 530';
 const rear=far?'M428 383L422 508Q422 529 430 530':heel;
 const nose=far?'M638 476Q677 473 685 501L696 549Q700 560 696 560':'M696 560Q705 560 710 544L737 465Q747 435 771 435';
 const tread='M522 538L566 492Q576 480 599 482L715 495L697 545Q695 553 684 552L522 538Z M557 533L591 500Q595 494 611 495L700 506L689 540Z';
 return group(far?'translate(151 -91)':'translate(0 0)',
  line(rail,ink,far?12:15,'data-skid="'+(far?'far':'near')+'"')+line(rear+' '+nose,ink,far?12:15)+
  line(rail,glint,2.5,'transform="translate(0 -4)"')+line(rear+' '+nose,glint,2.5,'transform="translate(-2 -2)"')+
  path(far?'M502 535L535 488Q542 478 558 479L668 491L683 553Z M531 528L553 495L657 506L663 544Z':tread,far?'#96a3b7':fill('ceramic'),ink,4,'fill-rule="evenodd"')+
  (far?'':line('M527 536L570 492Q579 483 598 486L712 499',white,4)+
   line('M552 520l15 -16','#8e99ad',3)+rect(497,369,34,24,6,ink)+rect(742,422,41,23,6,ink)),
  'data-gear="'+(far?'far':'near')+'"');
}
function motor(x,y,i,live){
 const blade=(y,j)=>group('translate(0 '+y+') scale(1 .168)',
   (live?dot(0,0,137,'#aac2e2','opacity=".32" stroke="#7c92b9" stroke-width="3"'):'')+
   group('rotate('+(i*12-22+j*48)+')',path('M-138 4Q-117 -9 -20 -11L-6 -8L8 -9Q58 -21 138 -4Q116 9 20 11L6 8L-8 9Q-58 21 -138 4Z','#172232')+
   line('M-133 2L-31 -1M133 -2L31 1','#657389',3),live?'data-spin="'+(j?-1:1)+'" data-a="'+(i*12-22+j*48)+'"':''));
 const flip=x<600?-1:1;
 return at(x,y,blade(40,1)+rect(-17,-40,34,80,7,'#1e283a')+rect(-18,-31,36,62,6,'#111829')+
  group('scale('+flip+' 1)',rect(-38,-22,77,46,12,fill('edge'),'stroke="#98a8bf" stroke-width="2"')+
   path('M-34 -17Q-33 -23 4 -21L30 -19L30 15Q28 21 -32 18Z',fill('ceramic'))+
   rect(4,-17,32,34,6,'#202939')+rect(8,-14,24,28,5,'#101927')+line('M-26 12h19','#94a0b4',3)+
   rect(-26,18,53,4,2,flip<0?'#20c992':'#fa625c'))+
  line('M-16 -30H16M-15 30H15','#637186',2)+blade(-40,0)+oval(0,-41,18,4,'#1f2a3c'),1,'data-motor="'+i+'"');
}
function air(live=false,door='',occupant=''){
 // The near runners, seat pans, glazing and pods are layered separately.
 const legs=undercarriage(true)+undercarriage(false);
 const struts=[
  [401,79,'M565 161Q514 98 401 79'],[704,79,'M600 158Q636 99 704 79'],
  [228,133,'M566 157Q500 136 228 133'],[935,133,'M638 162Q710 142 935 133'],
  [425,173,'M573 167Q528 149 425 173'],[840,173,'M655 169Q718 148 840 173']
 ];
 function arms(chosen){
  return chosen.map(i=>{
   const [x,y,d]=struts[i];
   return line(d,'#8e9bb2',34)+line(d,fill('ceramic'),31)+line(d,white,5,'transform="translate(0 -9)" opacity=".83"')+
   line(d,'#2c3544',33,'stroke-linecap="butt" stroke-dasharray="0 '+[80,71,154,160,43,48][i]+' 7 450"')+
   motor(x,y,i,live);
  }).join('');
 }
 const shell=path('M430 200Q437 173 493 160Q534 131 580 143Q654 129 717 192Q809 268 831 317Q847 371 803 414Q793 436 739 432Q605 427 549 399Q482 365 437 286Q426 243 430 200Z',fill('ceramic'),'#8292ae',3)+
   path('M437 202Q499 180 560 194Q628 182 707 269Q786 348 765 418L734 422Q616 412 561 392Q501 374 446 280Z','#f1f5fc')+
   path('M449 288Q512 367 557 385Q627 413 750 416L789 409L777 429Q623 424 552 399Q494 374 449 298Z','#aab8d0')+
   path('M435 199Q461 161 525 182L543 190Q630 183 695 237L738 287Q668 186 592 176L493 169Z',white)+
   line('M439 203L524 210','#acb8cd',1.5)+
   group('matrix(1 .08 0 1 484 245)',label(0,5,'AIR',25,'#1a2539',650)+label(0,23,'C A B',12,N,500)+line('M-7 -25h26','#7e8ba0',5));
 const windowFrame='M532 217Q533 200 599 213Q675 220 742 321Q763 348 747 399Q744 414 721 412L629 401Q587 397 557 352Q532 320 532 292Z';
 function seat(x,y){
  return at(x,y,path('M0 4Q3 -12 26 -8Q46 -7 48 3L58 65L108 83Q131 89 118 111L80 118Q56 121 28 101L14 81Z','#ae9581','#735d4b',2)+
    path('M2 2Q12 -11 37 -5Q40 45 52 72L111 88Q121 91 112 98L78 105Q34 107 20 70Z','#e7d4bb')+
    path('M11 7Q22 -2 32 7L38 34L18 35Z','#faf2dd')+
    line('M23 41Q40 97 58 96L91 91','#c0a891',4)+
    path('M47 69L103 79L109 86L52 77Z','#998573'));
 }
 const interior=path(windowFrame,'#162134','#111924',5)+path('M548 223Q598 207 652 250Q702 287 731 343L723 391L612 382L553 316Z','#536277')+
   seat(590,245)+seat(548,238)+path('M577 348L657 361Q697 371 729 354L724 392L620 382Z','#4e4c50')+
   line('M602 386Q671 402 729 399','#283649',6)+
   (occupant?group('',at(601,380,person('乘员',occupant==='board'||occupant==='inside'?'stand':'seat'),.86,'data-occupant="1"'),
    occupant==='board'||occupant==='exit'?'data-m="occupant"':''):'');
 const glass=path(windowFrame,'#162135','#0a1529',4,occupant?'fill-opacity=".08"':'fill-opacity=".28"')+
   path('M542 224Q598 212 645 238L578 353Q553 331 543 298Z','#a7c6e3','none',0,'fill-opacity=".33"')+
   path('M660 250L680 269L608 376L590 366Z',white,'none',0,'opacity=".16"')+
   path('M563 320L645 328Q659 329 665 349L584 341Q572 339 563 320Z',fill('ceramic'),'#273042',4)+line('M572 324l29 3 5 8 -27 -4Z',white,3)+
   path('M597 367Q654 380 729 369L725 393L626 385Z','#182539','none',0,'opacity=".75"');
 const front=path('M671 206Q695 195 721 201Q797 263 823 315Q830 334 825 345L790 355Q781 358 769 340Q738 287 671 223Q662 213 671 206Z','#142032','#101a2a',4)+
   path('M676 213L712 206Q788 269 816 320L817 339L789 347Q731 262 676 213Z',fill('glass'))+
   path('M686 214L702 210Q781 277 799 324Q743 252 686 214Z','#d2e1f5','none',0,'opacity=".52"')+
   line('M778 311L807 309','#344558',3)+
   group('matrix(.91 -.33 0 1 816 362)',label(0,0,'GOVY',10,'#33445b',750))+
   path('M784 377L831 365Q831 405 784 412Q771 413 784 377Z','#7b8aa6',white,3)+
   line('M789 393l30 -10','#b3d8f6',3.5)+line('M788 399l24 -8','#cfebff',2.2);
 const cowl=path('M432 197Q435 175 469 169Q527 165 531 140Q609 150 641 131Q666 149 693 166L725 196Q656 184 632 205Q566 185 532 202Z',fill('ceramic'))+
  line('M491 175Q551 146 590 158Q658 142 700 180',white,5);
 const hatch=door?group(door==='open'?'matrix(.39 .08 0 1 246 -50)':'',glass,door==='open'?'opacity=".68"':'data-m="'+door+'"'):glass;
 return group('scale(.48) translate(-600 -320)',arms([0,1,2,3])+legs+shell+interior+front+hatch+cowl+arms([4,5]),'data-aircab="1"');
}


// Local origin at the feet; upper and lower limbs have separate pivots.
function person(role,action='stand',flip=false){
 const worker=/地勤|维修员|应急/.test(role), guest=/乘员/.test(role), pilot=/操控员/.test(role), dispatcher=/签派/.test(role);
 const coat=worker?fill('vest'):guest?'#b14883':pilot?fill('uniform'):dispatcher?'#344567':'#4c6689';
 const dark=worker?'#c88621':guest?'#833362':pilot?'#323878':'#273b5e', pants=guest?'#496f91':'#263753';
 const skin=fill('skin'), hair='#24324b',walk=action==='walk', seated=action==='seat'||action==='phone';
 function leg(side){
  let x=side*9, dy=side*3;
  return at(x,-72+dy,(seated?
    line('M0 0l31 -6 3 42',pants,15)+line('M34 37l14 2',N,9):
    line('M0 0L'+side*2+' 32',pants,16)+at(side*2,32,line('M0 0L0 35',side===1?'#344a69':pants,14)+line('M-2 35l9 1 6 3H-3Z',N,7)+line('M-6 42h22','#8895ad',2),1,walk?'data-m="knee'+side+'"':'')),1,walk?'data-m="leg'+side+'"':'');
 }
 const torso=path('M-16 -76Q-20 -124 -13 -129Q0 -138 17 -126L20 -72Q4 -65 -16 -76',coat)+
 path('M-15 -124L-6 -118L-2 -73L-16 -75Z',dark)+
 (worker?line('M-15 -90l35 4M0 -130l1 40M14 -126l1 37','#fff9cb',5)+line('M-15 -76l34 3',N,6):
  guest?line('M-7 -128L18 -82','#e88eb2',4):path('M1 -131L16 -128L11 -99Z',white)+path('M7 -128l5 1 2 17 -3 5 -4 -6Z',dispatcher?M:'#8bd9db')+rect(1,-107,10,12,1,'#fff')+rect(2,-106,8,3,1,M));
 const head=rect(-4,-145,14,18,4,'#df9879')+path('M-16 -155Q-16 -175 7 -173Q22 -172 21 -151L24 -146L21 -144Q20 -130 9 -133L-4 -136Z',skin)
 +path('M-13 -136Q-26 -149 -17 -166Q-10 -179 8 -175Q27 -173 22 -161Q8 -158 1 -162L-2 -147L-5 -143L-5 -136Z',hair)
 +dot(-4,-146,4.6,'#f1b890')+dot(15,-150,1.65,N)+line('M14 -140l4 -1','#aa604f',1.3)
 +(dispatcher?dot(-17,-166,11,hair)+line('M-2 -151l11 -2m0 1q6 -3 12 -1l-1 6h-9Z',N,1.7):'')
 +(pilot||dispatcher?line('M-10 -148Q-15 -178 8 -176Q16 -175 17 -168','#8493bb',4)+rect(-15,-156,15,20,7,N)+rect(-13,-153,10,14,4,'#95a9ca')+line('M-7 -140Q0 -133 14 -138',N,2.4)+dot(14,-138,2.6,N):'')
 +(worker?path('M-20 -153Q-22 -178 1 -178Q19 -178 22 -162L32 -158L13 -155Z',fill('vest'))+line('M-19 -156L28 -158','#fff5b6',3):'');
 const pointing=action==='reach'||seated;
 function arm(far){
   if(action==='phone')return '';
   const dx=far?14:-12, color=worker?'#354968':far?dark:coat;
   return at(dx,-119,line('M0 0L'+(pointing?13:-1)+' 26',color,13)+
     at(pointing?13:-1,26,line('M0 0L'+(pointing?28:8)+' '+(pointing?-11:23),color,11)+
       line(pointing?'M27 -10l9 -3':'M8 23l2 7','#f8c29e',9)+
       (pointing?line('M34 -14l7 -4','#f8c29e',4):''),1,pointing&&!far?'data-m="hand"':''),1,
       walk?'data-m="arm'+(far?1:-1)+'"':pointing&&!far?'data-m="reach"':'');
 }
 return group(flip?'scale(-1 1)':'',leg(1)+leg(-1)+arm(true)+torso+move('head',head)+arm(false));
}
function foliage(x,y,k=1){
 return at(x,y,shade(0,2,31,10)+path('M-13 -30H13L9 0Q0 5 -9 0Z',fill('edge'))+
 oval(0,-30,13,5,'#51688a')+rep(6,i=>group('rotate('+(i*24-60)+' 0 -30)',path('M0 -30Q-14 -55 0 '+(-66-8*(i%3))+' Q13 -57 0 -30',i%2?'#519c96':'#74b7aa'))),k);
}
function chart(purple=false,action=''){
 const fence=action==='fence', route=action==='route';
 return rect(-54,-32,108,64,4,purple?'#484c96':fill('monitor'))+
 rep(5,i=>line('M-48 '+(i*11-23)+'h96M'+(-43+i*21)+' -26v50','#7e94b9',.65,fade(.6)))+
 path('M-49 18L-21 -16L-4 -7L20 -24L41 -5L23 18Z',fence?'#f6a4dd':'#68cccf','#5fcdd4',1.3,fade(.32))+
 (fence?line('M-49 18L-21 -16L-4 -7L20 -24L45 -5L23 22Z','#ffa8d7',2.5,'data-track="236" stroke-dasharray="236"'):'')+
 line('M-42 19L-18 0L-2 10L24 -15L43 -9','#93ffff',2.6,route?'data-track="110" stroke-dasharray="110"':'')+
 [[-42,19],[-18,0],[-2,10],[24,-15],[43,-9]].map(([x,y])=>dot(x,y,3.2,white)).join('')+
 path('M1 -7L11 2L4 1L1 7Z','#ffc457');
}
function consoleUnit(role,action){
 const disp=role.includes('签派'), op=role.includes('操控'),device=/终端/.test(role);
 let screens=group('matrix(.92 .32 0 1 49 -131)',rect(-59,-37,118,74,5,N)+chart(disp,action)+dot(48,34,1.4,'#71e1d7'))+
 group('matrix(.8 -.28 0 1 131 -120)',rect(-36,-36,72,72,5,N)+rect(-32,-31,64,63,3,fill('monitor'))+
  rep(4,i=>rect(-24,-23+i*13,33+(i%2)*13,4,2,i===0?'#f2a0c4':'#b0c9e4')+dot(23,-21+i*13,2.3,'#72e0d9'))+move('blink',rect(-25,24,48,2,1,'#8fe6ff')));
 let chair=prism(-75,0,43,34,5,'#8e9fc2')+line('M-77 0v-36','#6d7c98',8)+rect(-110,-52,66,16,6,'#536381');
 let seat=path('M-121 -98Q-106 -108 -75 -88L-66 -41L-114 -50Z',fill('uniform'))+line('M-110 -85l25 9M-107 -76l23 9','#8999d4',2);
 return (op||role.includes('遥控站')?'':platform(176,57))+foliage(-123,-19,.79)+shade(15,2,153,48)+
 prism(9,-50,120,118,60,'#99a5c9','#c4d2e5','#95aace')+prism(18,-68,143,125,13,fill('ceramic'),'#d6e0f0','#9eafd1')+
 line('M19 -55L155 -109',B,3)+rep(3,i=>line('M82 '+(-61+i*7)+'l45 -18','#7185a8',3))+
 line('M45 -87v-32M113 -97v-28','#4c5c7c',7)+screens+
 (op?prism(6,-77,48,31,5,N)+line('M12 -93l-4 -19',N,5)+dot(8,-112,6,white)+dot(-1,-86,4,M)+line('M56 -92l20 -8','#81cad1',4):
 prism(36,-81,39,42,3,white)+line('M32 -92l23 -9M17 -95l22 -9','#9aaaca',2)+rect(60,-117,14,17,3,M)+oval(67,-117,7,3,white))+
 (device?'':chair+at(-68,28,person(role,'seat'),1.1)+seat)+
 (op?at(110,-53,line('M0 -107V0','#6e83a9',4)+dot(0,-108,5,B)+move('beacon',line('M-9 -115q-8 8 0 16M9 -115q8 8 0 16M-15 -121q-14 14 0 28M15 -121q14 14 0 28',M,2.5))):'');
}
function system(role){
 const cloud=role.includes('云'),fs=role.includes('机队服务'),power=role.includes('补能'),cargo=role.includes('仓库');
 let racks=rep(3,i=>at(-42+i*48,8-i*19,prism(0,-114,52,45,114,fill('ceramic'),'#e0e9f9','#abbae0')+
  group('matrix(1 .4 0 1 -41 -125)',rect(0,0,37,102,3,'#334669')+rep(6,j=>rect(3,4+j*16,30,12,1,'#566990')+line('M7 '+(10+j*16)+'h14',white,1.5)+move('blink',dot(28,10+j*16,2,'#7cf0d5'))))));
 if(fs) racks=at(-8,-25,racks,.9)+at(-4,-7,group('matrix(1 .33 0 1 0 -48)',rect(-61,-37,122,74,6,'#1b2e52')+chart()))+prism(-13,20,83,80,8,'#edf1fa');
 if(cargo||power) racks=prism(-8,-87,94,88,111,fill('ceramic'),'#e1e8f6','#a7b8d8')+
  (cargo?rep(3,i=>line('M-87 '+(-87+i*36)+'l65 26',B,7)):group('matrix(.84 .34 0 1 -48 -56)',rect(-24,-35,48,70,4,B)+path('M3 -23L-14 5H-2L-5 23L14 -5H3Z',white)));
 return (fs?'':platform(161,46))+shade(0,-9,129,51)+racks+(cloud?move('float',at(0,-200,path('M-49 12Q-64 9 -62 -10Q-60 -32 -39 -32Q-28 -73 9 -60Q34 -55 36 -34Q66 -29 65 -7Q64 13 43 13Z',fill('ceramic'),'#9cafd5',2)+line('M0 8V-33M-14 -19L0 -33L14 -19',B,5))):'');
}
function building(role){
 if(/起降场/.test(role))return pad(.7)+at(-94,-12,line('M0 0V-120',N,4)+path('M1 -118L66 -105L62 -89L1 -99Z','#da805f')+line('M19 -113L17 -99M42 -108L40 -95',white,9));
 if(/环境/.test(role))return platform(148,52)+foliage(85,0,1.4)+foliage(46,20,1.2)+foliage(-83,-5,.8)+dot(-36,-142,35,'#f8c879')+
 move('float',path('M-44 -77Q-85 -80 -62 -109L-42 -112Q-37 -162 4 -156Q44 -150 45 -123Q90 -138 94 -99Q94 -76 68 -76Z',fill('ceramic'),'#acbedc',2));
 if(role.includes('卫星'))return at(0,-87,group('rotate(-23)',rect(-138,-23,276,46,2,B)+rep(16,i=>line('M'+(i*17-128)+' -21v42','#8ba2dd'))+rect(-34,-37,68,74,9,fill('edge'))+oval(0,28,45,13,white)+line('M0 29v18',N,4)+move('beacon',line('M-21 57Q0 76 21 57 M-34 69Q0 93 34 69',M,3))));
 return platform(154,46)+prism(-2,-100,94,99,116,fill('ceramic'),'#d2dcef','#96accd')+
 rep(4,i=>line('M-95 '+(-122+i*25)+'l92 37 88 -35','#486489',11))+prism(-2,-119,100,105,14,white,'#bacbe3','#95a6cb')+
 prism(8,-149,64,48,34,'#eaf2fe')+foliage(111,0,.9)+foliage(-77,12,.64);
}


// Render intents from the actual action, not from a word in a command, report or guard.
const guards={alt:'互斥分支',opt:'可选分支',loop:'循环',break:'中断条件',par:'并行',critical:'关键区段',rect:'区段'};
const planCache=new WeakMap();
const passenger=name=>name==='乘员'||name==='乘客';
// The player also runs offline from a sequence without table metadata.
// Infer only unambiguous physical exchanges. In particular, “载荷” can
// refer to a removed payload or to a load applied to the vehicle.
function mediumFor(m){
 if(m.self||m.directed||m.lost||!m.tag.startsWith('IF-'))return null;
 const t=m.title;
 if(/信息|通知|告警|请求|指令|反馈|状态|结果|数据|记录|报告|确认|标识/.test(t))return null;
 for(const [re,category,glyph] of transportKinds){
   if(re.test(t))return {category,glyph};
 }
 return null;
}
const transportKinds=[
 [/^乘员(?:经正常出入通道(?:登机|离机)|应急撤离)$/,'人员','traveller'],
 [/^随身物品带[入出]乘员舱$/,'物料','luggage'],
 [/^(?:外部空气进入(?:设备|乘员)舱|(?:设备|乘员)舱排出的空气|供乘员呼吸的新鲜空气)$/,'物料','airFlow'],
 [/^乘员取用的舱内应急设备$/,'物料','aidKit'],
 [/^(?:拆下|装回|拆出)的(?:螺旋桨|桨叶)$/,'物料','blade'],
 [/^拆出的电池$/,'物料','cell'],
 [/^(?:设备(?:拆出|装入)设备舱|拆下的故障件|装入的更换件|拆出的(?:载荷|涉密件))$/,'物料','part'],
 [/^(?:外部光线|透过窗户及风挡的可见光)$/,'能量','light'],
 [/^环境温度$/,'能量','heat'],
 [/^外界传入的振动$/,'能量','shake'],
 [/^(?:外界传入的噪声|降噪后乘员接收的声音)$/,'能量','noise'],
 [/^地面补能装置输入的充电电能$/,'能量','electric'],
 [/(?:操作力|握持力|支撑力|约束力|牵引力|系留拉力|载荷|支撑反力与着陆冲击)$/,'能量','force']
];
function transportGlyph(glyph,c){
 switch(glyph){
 case 'energyFlow':return line('M-21 0H20M10 -9L20 0L10 9',c,4);
 case 'traveller':return dot(0,-15,6,c)+line('M-13 -1L0 -7L13 -1M0 -6V5L-9 18M0 5L10 18',c,5);
 case 'luggage':return rect(-18,-11,36,26,5,c)+line('M-6 -10V-17H6V-10',c,4)+line('M-9 -8V12M9 -8V12',white,2);
 case 'airFlow':return line('M-19 -8h22a5 5 0 1 0 -5 -5M-18 0h31a5 5 0 1 0 -5 -5M-16 8H8a5 5 0 1 1 -5 5',c,3.4);
 case 'light':return dot(0,0,8,c)+rep(8,i=>group('rotate('+45*i+')',line('M0 14v6',c,3.6)));
 case 'heat':return line('M-4 7V-14a5 5 0 0 1 10 0V7M12 -11h5M12 -3h4',c,3.6)+dot(1,10,8,c);
 case 'shake':return rect(-7,-10,14,20,4,c)+line('M-13 -10Q-21 0 -13 10M13 -10Q21 0 13 10',c,3.6);
 case 'noise':return path('M-18 -6H-12L-3 -13V13L-12 6H-18Z',c)+line('M4 -7Q11 0 4 7M11 -13Q24 0 11 13',c,3.3);
 case 'electric':return path('M4 -20L-15 2H-3L-7 20L15 -4H3Z',c);
 case 'blade':return group('rotate(-25)',oval(0,0,21,5,c)+dot(0,0,6,white,'stroke="'+c+'" stroke-width="3"'));
 case 'part':return prism(0,10,23,23,19,'#dbe6f8',c,'#677dac');
 case 'cell':return icon('power',c);
 case 'aidKit':return rect(-18,-13,36,26,4,c)+line('M-8 0H8M0 -8V8',white,5);
 default:return icon(glyph,c);
 }
}

function interpret(m){
 const t=m.title, own=m.self;
 if(m.kind!=='msg')return m.kind;
 if(own && m.from==='GAC-A6' && !m.tag.startsWith('IF-')){
   if(/^产生(?:所需飞行|飞行所需)推力$/.test(t))return 'thrust';
   if(t==='触地')return 'contact';
   if(t==='执行进近'||t==='在进近阶段减速下降')return 'approach';
   if(t==='执行左管道避让'||t==='向左侧子管道避让')return 'avoidLeft';
   if(t==='执行右管道避让'||t==='向右侧子管道避让')return 'avoidRight';
   if(/^按回中指令.*返回(?:中管道|中间子管道)$/.test(t))return 'recenter';
   if(/^(?:执行备降|依据切换后的飞行计划引导航空器飞往备降点|跟踪航路点|执行指点飞行)$/.test(t))return 'fly';
   if(t==='动力自检')return 'rotorCheck';
   if(/^(?:悬停等待|保持悬停|减速至悬停)$/.test(t))return 'hover';
   if(/^(?:下降减速至进近|下降至悬停点)$/.test(t))return 'approach';
   if(/^(?:对准着陆点|修正着陆偏差)$/.test(t))return 'align';
 }
 if(own && m.from==='GAC-A6' && !m.tag.startsWith('IF-')&&!/指令|请求|反馈|信息|建议|条件|拒绝|取消|禁止|失败/.test(t)){
   if(/^(执行一键起飞|起飞至|垂直起飞)/.test(t))return 'lift';
   if(/^(?:执行一键降落|垂直降落|降落至.*|执行紧急着陆|实施着陆|执行着陆|下降至着陆点)$/.test(t))return 'land';
   if(/^加速爬升|^继续飞行$|^沿.*飞行/.test(t))return 'fly';
   if(/^舱门机构.*开启/.test(t))return 'unseal';
   if(/^舱门机构.*关闭/.test(t))return 'seal';
 }
 if(own&&passenger(m.from)&&!m.tag.startsWith('IF-')){
   if(/^(?:乘员经正常出入通道登机|通过正常出入通道进入乘员舱)/.test(t))return 'board';
   if(/^(?:乘员经正常出入通道离机|经正常出入通道离机|通过应急撤离通道离开乘员舱|离开乘员舱)/.test(t))return 'exit';
   if(/^发起应急通话请求/.test(t))return 'call';
   if(/就座$/.test(t))return 'sit';
 }
 if((passenger(m.from)||passenger(m.to))&&/语音|通话/.test(t))return 'voice';
 if(own&&m.from==='GAC-A6'){
   if(/^向动力装置分配高压电能/.test(t))return 'distribute';
   if(/^操作界面传递/.test(t))return 'command';
   if(/^提供航空器接地或离地状态/.test(t))return 'liftState';
   if(/^显示起飞与离地状态|^显示.*飞行阶段|^提供航空器姿态/.test(t))return 'flightStatus';
   if(/^提供航空器.*(?:高度|爬升率|下降率)/.test(t))return 'height';
   if(/^提供航空器.*速度/.test(t))return 'speed';
   if(/^提供航空器.*航向/.test(t))return 'heading';
   if(/^通过外部灯光/.test(t))return 'signalLight';
 }
 if(/操作力|支撑反力|牵引力|受力|载荷|系留拉力|拆卸力|握持力|冲击力/.test(t)&&!own)return 'force';
 if(/连接部位|接合部位|系留装置|连接外部|断开外部|拆装|拆下/.test(t))return 'repair';
 if(/充电过温|压差越限|充电中止|中止充电/.test(t))return 'alert';
 if(/探测|障碍物|雷达|避障/.test(t)&&!/指令|设置|告警/.test(t))return 'radar';
 if(/告警|报警|超限|告知.*异常|预警/.test(t))return 'alert';
 if(/核对|检查|校核|复核|校验|审核|审批|自检|测试|评估|清点|确认/.test(t))return 'review';
 if(/^(划定电子围栏|划设电子围栏)/.test(t))return 'fence';
 if(/^(编制适用航线|规划航线)/.test(t))return 'route';
 if(/航线|围栏|航路|航点|航迹|位置|区域|导航|航向|航程|飞行计划/.test(t))return 'map';
 if(/电量|电池|补能|充电|供电|高压电能|剩余可飞/.test(t))return 'power';
 if(/安全带|锁定|锁闭|认证|鉴别|登录|权限|密钥/.test(t))return 'lock';
 if(/维修|拆卸|安装|更换|故障|构型|保养/.test(t))return 'repair';
 if(/^(批准|同意|签署|签收)/.test(t)&&!/未|失败|拒绝|不通过|请求/.test(t))return 'confirm';
 if(/链路|同步|网络|通道状态|连接|接入|信号/.test(t))return 'link';
 if(/显示|传递|操作界面|屏幕|指令|解锁|控制|操纵/.test(t))return 'panel';
 if(/记录|存档|上传|数据|日志|登记|任务|申报|报告/.test(t))return 'file';
 if(m.directed&&/耳机/.test(t))return 'headset';
 if(m.directed&&/引导|辅助/.test(t))return 'assist';
 return own||m.directed?'work':'send';
}
// Only a message arrow advances the animation. Keep the surrounding source structure
// as context on the actual message occurrence, including repeated ACT and IF codes.
// A control row owns a range of source messages. Its screen position must
// never become a message index (including for an arm with just a Note).
const fragments=new WeakMap();
const palette={
 alt:['#425477','#eef3fa','#adbed7'],opt:['#42469a','#f0efff','#a4a5db'],
 loop:['#24734b','#ebf8ee','#86c2a3'],par:['#146c85','#e6f6fb','#7cb8cc'],
 break:['#a15412','#fff4e3','#e5ae73'],critical:['#983852','#ffedf2','#c88fa1'],rect:['#425477','#eef3fa','#adbed7']
};
const tagOf=a=>a.type;
const armTitle=a=>a.guard||({else:'其他情况',and:'并行路径'}[a.kind]||guards[a.type]||a.type);
const guardLabel=a=>{
 const name=a.guard||(a.kind==='else'?'else':armTitle(a));
 return name.startsWith('[')&&name.endsWith(']')?name:'['+name+']';
};
const controlTitle=a=>tagOf(a)+' '+guardLabel(a);
const rangeOf=a=>a.stop===a.start?'仅说明':'#'+(a.start+1)+(a.stop===a.start+1?'':' – '+a.stop);
/* BEGIN UC-MODEL · linked record mappings */
// Model binding shared by the record player, A04 player and mapping inspector.
// Stable record identities are scoped to the linked rows of the current UC.
// The compact signatures are for change detection, not authentication.
const fingerprint=value=>{
 const s=String(value);let x=5381,y=2166136261;
 for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);x=(Math.imul(x,33)^c)>>>0;y=Math.imul(y^c,16777619)>>>0}
 return x.toString(36)+'-'+y.toString(36);
};
const fieldValue=(v)=>Array.isArray(v)?v.map(fieldValue).join(''):String(v?.text??v?.name??v??'').trim();
const compactText=v=>fieldValue(v).replace(/\s+/g,'').replace(/[（）]/g,x=>x==='（'?'(':')');
function idsOf(value){
 const links=[];
 for(const v of [].concat(value||[])){
  if(!v)continue;
  for(const id of (v.record_ids||v.recordIds||[v.recordId||v.id||(typeof v==='string'?v:null)]))if(id)links.push(id);
 }
 return [...new Set(links)];
}
function dataGrid(fields,records){
 const f=new Map(fields.map(v=>[v.name,v]));
 const read=(r,k)=>r?.fields?.[f.get(k)?.id];
 const cells=(r,k)=>idsOf(read(r,k));
 const dest=k=>{const p=f.get(k)?.property;return p?.tableId||p?.table_id};
 return {fields,records,read,cells,dest,byId:new Map(records.map(r=>[r.recordId,r])),text:(r,k)=>fieldValue(read(r,k))};
}
const sigLinks=(g,r,keys)=>fingerprint(keys.map(k=>g.cells(r,k).map(idKey).sort().join(':')).join('|'));
const idKey=id=>String(id).startsWith('local-row:')?id.slice(10):fingerprint(id);
const axis=['承载功能（10）','依赖功能（10）'],ports=['发出功能','接收功能','FICD接口'];
const principal=(g,r)=>g.text(r,'相关方编号')==='GAC-A6'?'GAC-A6':g.text(r,'名称');
const branchKey=raw=>fingerprint(JSON.stringify(raw.steps.filter(x=>x.kind!=='msg').map(x=>[x.kind,x.type,compactText(x.guard||x.text)])));
const sequenceKey=raw=>fingerprint(JSON.stringify(raw.steps.map(x=>[x.kind,x.type,x.frm,x.to,x.arrow,x.code])));
const sourceBindings=new WeakMap();
// A branch edit must not silently reuse a physical interpretation of the
// previous condition. Keep per-occurrence signatures to limit the impact.
const scopeKey=m=>fingerprint(JSON.stringify(m.conditions.map(c=>[c.type,c.index,compactText(c.guard)])));
const scopeList=frames=>frames.map(scopeKey);

// Explicit offline mode never upgrades a code-only match to a linked record.
function offlineContext(raw){
 const candidates=new Map(Object.entries(catalog.roles).map(([k,r])=>[r[1],k]));
 const uc=Object.values(catalog.uc).find(u=>u[2]===sequenceKey(raw)&&u[1]===branchKey(raw));
 return {candidates,uc,offline:true};
}
function offlineBinding(m,ctx){
 const from=ctx.candidates.get(m.from),to=ctx.candidates.get(m.to);
 const def=byCode.get(m.tag);
 if(!def||def[1]!==fingerprint(compactText(m.title))||def[2]!==from||def[3]!==to||!ctx.uc){
  if(!m.tag&&from&&to&&!m.self&&from!==aircraftId&&to!==aircraftId)return {state:'dialogue',action:'send'};
  return {state:'pending',note:'离线内容与快照不一致',neutral:true};
 }
 const [action,spec]=catalog.recipes[def[5]],act=m.tag.startsWith('ACT-');
 return {state:'snapshot',action,token:def[6],spec:act&&spec?{kind:spec[0],caption:spec[1]}:null,
  medium:!act&&spec!=='信息'?{category:spec,glyph:action}:null};
}
function detailReason(m){
 const b=m.binding;
 if(!b)return '';
 const def=catalog.defs[b.recordKey],name=k=>catalog.roles[k]?.[1];
 if(b.reason==='name'&&b.sourceName)return '关联记录写的是“'+b.sourceName+'”';
 if(def&&b.reason==='changed'&&def[6])return '原动作为“'+def[6]+'”，请复核变化';
 if(def&&b.reason==='actor')return '原执行主体为'+name(def[2])+'，与现行记录不一致';
 if(def&&['direction','peer'].includes(b.reason))return b.note+'，原对应关系为'+name(def[2])+' → '+name(def[3]);
 return b.note||'';
}
function mappingCaption(m){
 if(m.binding?.neutral)return '仅显示原文';
 const local={lift:'起飞',prepareLift:'起飞准备',hover:'悬停等待',land:'下降着陆',contact:'触地',approach:'进近',
  resumeDescent:'继续下降',fly:phaseTitles[m.phase]||'继续飞行',avoidLeft:'向左避让',avoidRight:'向右避让',
  recenter:'返回中管道',board:'进入乘员舱',exit:'离开乘员舱',align:'对准着陆点',thrust:'产生推力',sit:'就座',
  seal:'关闭舱门',unseal:'开启舱门',call:'通话',decelerate:'减速下降',rotorCheck:'检查旋翼'};
 const name=m.visual?.caption||local[m.action]||m.medium?.category||'主体动作提示';
 return name;
}
function finalizeBinding(raw,frames,ctx,changes,roles){
 // A renumbered row can still represent exactly the same occurrence.
 let n=0;
 const normalized=raw.steps.map(s=>{
   if(s.kind!=='msg')return s;
   const binding=frames[n++]?.binding;
   const known=catalog.defs[binding?.recordKey];
   return known&&!binding.neutral?{...s,code:known[0]}:s;
 });
 const order=sequenceKey({steps:normalized});
 const sameOrder=ctx.uc?.[2]===order,scopes=ctx.uc?.[3];
 // A note or a sibling frame can move while this occurrence stays intact.
 const sameMessages=ctx.uc?.[4]===fingerprint(JSON.stringify(normalized.filter(s=>s.kind==='msg').map(s=>[s.frm,s.to,s.arrow,s.code])));
 if(ctx.uc&&!sameOrder)changes.push('时序结构或消息顺序已变动');
 const changed=!sameOrder||ctx.uc?.[1]!==branchKey(raw);
 for(const [i,s] of frames.entries()){
  const b=s.binding;
  if(!b||b.neutral||!changed)continue;
  const sameScope=(sameOrder||sameMessages)&&scopes?.[i]===scopeKey(s);
  // Retain safe telemetry, but never perform a context-sensitive manoeuvre
  // based on a new, unresolved branch or an unknown ordering of messages.
  if(!sameScope&&(flightActs.has(b.action)||['exit','board','sit','seal','unseal'].includes(b.action)||
    ['切换至备降飞行计划','依据接地状态报告迫降着陆结果','抵达末航路点'].includes(b.token))){
    s.binding={...b,neutral:true,state:'review',note:'动作所处分支或先后次序变化，等待核对'};
  }
 }
 const task=ctx.task==='diversion'?'diversion':ctx.task==='route'?'route':null;
 const corridorFrom=Number.isInteger(ctx.corridorFrom)?ctx.corridorFrom:null;
 const stamp=fingerprint(JSON.stringify([ctx.code,task,corridorFrom,branchKey(raw),sequenceKey(raw),changes,frames.map(s=>[s.text,s.binding])]));
 sourceBindings.set(frames,{changes,roles,stamp,task,corridorFrom});
}

// Resolve by a linked record, then look up the approved depiction by identity.
// Codes locate references in text, never an arbitrary row in another UC.
const catalog={roles:{
 "1wcv61l-1phjwpf":["SH-P-01","飞行主管"],
 "1wcwfh8-3wt98":["SH-P-02","签派员"],
 "1wcsfuk-1po2p6a":["SH-P-03","操控员"],
 "1wcryyj-10a0mkh":["SH-P-04","备份操控员"],
 "1wcuj5q-fg88go":["SH-P-05","机务地勤"],
 "1wcvsp2-5otwry":["SH-P-06","地面服务员"],
 "1wcvpl1-m0m1qr":["SH-P-07","维修主管"],
 "1wcu7ax-1tyjg29":["SH-P-08","维修员"],
 "1wcsd7h-1bq0c47":["SH-P-09","机队仓库管理"],
 "1wcujeu-lpocja":["SH-P-10","空域属地管理方"],
 "1wcvi4y-1oiqt0u":["SH-P-11","乘员"],
 "1wctrs8-vlvn5k":["SH-P-12","应急保障团队"],
 "1wcrall-17i11wd":["SH-P-13","运营方"],
 "1wcugrs-whcqzs":["SH-P-14","局方"],
 "1wcver2-q93fm6":["SH-P-15","高域"],
 "1wcu49f-1gl02qb":["SH-S-01","机队服务站"],
 "1wcu1hw-4tvbuq":["SH-S-02","维护升级终端"],
 "1wcw9cq-maoq8g":["SH-S-03","高域云服务器"],
 "1wcvmcu-1uc4p2q":["SH-S-04","航站点"],
 "1wcr2oz-1c0xewt":["SH-S-05","航材备件管理系统"],
 "1wcw7wj-nxhjhv":["SH-S-06","乘客交互端"],
 "1wcv61f-1s9fxn5":["SH-S-07","运控中心"],
 "1wcsgy6-3sehwe":["SH-S-08","气象服务系统"],
 "1wcui0r-172ea7b":["SH-S-09","导航服务系统"],
 "1wcsvvn-fzip7x":["SH-S-10","空域管理平台（UOM）"],
 "1wcv6ci-1jcbdaa":["SH-S-11","维修系统"],
 "1wcu9n4-h9pahy":["SH-S-12","飞行服务中心"],
 "1wcrix1-1giypph":["SH-S-13","其他空域用户"],
 "1wcr2r2-p34s2m":["SH-E-01","自然环境"],
 "1wcuz9n-1f92t3r":["SH-E-02","空域环境"],
 "1wcum02-wxviye":["SH-E-03","起降场地"],
 "9ffju2-asybhy":["GAC-A6","GAC-A6"],
 "1lgasck-1v5cjw4":["SH-S-14","卫星导航系统"],
 "5ns19r-3u392d":["SH-S-15","地面补能装置"]
},uc:{
 "150fmmw-5i1vwk":["UC-01","1ngkzpp-pt1wun","13j455n-1crdp09",["3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1cfz5us-f26s3q","1cfz5us-f26s3q","1cfz5us-f26s3q","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","a1at9q-27pczi","a1at9q-27pczi","a1at9q-27pczi","oj688b-m7f4nx","3hntv-w7k42t","3hntv-w7k42t","1s3wde3-o0pvin","1s3wde3-o0pvin","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"h4duz8-1y2s8mu"],
 "150f6aj-33ot1":["UC-02","5sr02h-pvqeef","hxdbww-1stvwri",["3hntv-w7k42t","3hntv-w7k42t","1mmq1mr-oxwma5","3hntv-w7k42t","3hntv-w7k42t"],"edggr4-1y01qz2"],
 "150fl4u-nv34g8":["UC-03","amcw4k-1ukwt6m","1gd07mr-3gtokh",["3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1uy34yk-1ozk3xu","1uy34yk-1ozk3xu","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1404xug-1mnlgqw","1404xug-1mnlgqw","1404xug-1mnlgqw","1404xug-1mnlgqw","1404xug-1mnlgqw"],"1h1u8we-9yxmg"],
 "150dtns-1as52b4":["UC-04","1s4pgqr-ju6snd","6slslq-1af0tky",["use07w-f4avto","use07w-f4avto","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1h3l1z4-x1euv4","1h3l1z4-x1euv4","1h3l1z4-x1euv4","1h3l1z4-x1euv4","1h3l1z4-x1euv4","1h3l1z4-x1euv4","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","gdlvb0-1x7ezmg","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"1qwdmfi-1efqpvs"],
 "150eabj-1761dnb":["UC-05","1ys8cuw-1g38e2o","yy6ofc-1bvftgq",["3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","17e2qo3-1u2cxrp","17e2qo3-1u2cxrp","17e2qo3-1u2cxrp","17e2qo3-1u2cxrp","17e2qo3-1u2cxrp","17e2qo3-1u2cxrp","17e2qo3-1u2cxrp","17e2qo3-1u2cxrp","17e2qo3-1u2cxrp","1otxz9l-1d1p691","1otxz9l-1d1p691","1otxz9l-1d1p691","1otxz9l-1d1p691","1otxz9l-1d1p691","1otxz9l-1d1p691","1otxz9l-1d1p691","1otxz9l-1d1p691","1otxz9l-1d1p691","es8g7i-1v4gv72","es8g7i-1v4gv72","es8g7i-1v4gv72","1ayq273-4rdf7v","1ayq273-4rdf7v","1ayq273-4rdf7v","1ayq273-4rdf7v","1ayq273-4rdf7v","1ayq273-4rdf7v","1ayq273-4rdf7v","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"8tf21z-x28191"],
 "150g39x-jz3ejl":["UC-06","zlqrtr-cu26j7","5nf5iw-1dud78w",["3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1cswzsu-1cnbb1g","1cswzsu-1cnbb1g","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","trvrfd-9uqzgf","trvrfd-9uqzgf","trvrfd-9uqzgf","trvrfd-9uqzgf","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1srbykr-weq49t","1srbykr-weq49t","1srbykr-weq49t","18cwbue-115lcp2","18cwbue-115lcp2","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1qfst8t-1dcx94h","1qfst8t-1dcx94h","1qfst8t-1dcx94h","1qfst8t-1dcx94h","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","abo5gm-a006eo","abo5gm-a006eo","abo5gm-a006eo","abo5gm-a006eo","abo5gm-a006eo","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"16skoid-1xuinzl"],
 "150fewa-1ws1xta":["UC-07","18p1nr5-yqpzmz","qpmnhj-1758yjh",["3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1cswzsu-1cnbb1g","1cswzsu-1cnbb1g","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1xb6aci-1uwgzeo","1xb6aci-1uwgzeo","1xb6aci-1uwgzeo","1xb6aci-1uwgzeo","1xb6aci-1uwgzeo","9bdec4-1kz4lnk","9bdec4-1kz4lnk","9bdec4-1kz4lnk","9bdec4-1kz4lnk","1xb6aci-1uwgzeo","1xb6aci-1uwgzeo","1xb6aci-1uwgzeo","lp7whv-br6jo7","lp7whv-br6jo7","1xb6aci-1uwgzeo","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","e3xitg-wvh6vu","e3xitg-wvh6vu","e3xitg-wvh6vu","e3xitg-wvh6vu","e3xitg-wvh6vu","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"17fo2ug-1rd4bk6"],
 "150e53j-1jyi9pl":["UC-08","1nqf77s-6jpqe4","tthfin-dgui9t",["3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1cjqyoz-12ve9n1","1cjqyoz-12ve9n1","1cjqyoz-12ve9n1","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","15tt9pg-e7uoy8","15tt9pg-e7uoy8","15tt9pg-e7uoy8","15tt9pg-e7uoy8","15tt9pg-e7uoy8","15tt9pg-e7uoy8","15tt9pg-e7uoy8","15tt9pg-e7uoy8","15tt9pg-e7uoy8","15tt9pg-e7uoy8","15tt9pg-e7uoy8","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","jp9sjr-uvvsxl","jp9sjr-uvvsxl","18qi9zm-be5b6s","18qi9zm-be5b6s","fk094m-1xnwqgu","fk094m-1xnwqgu","fk094m-1xnwqgu","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","9iutuk-rta5pw","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1b4ikzr-173axwp","1b4ikzr-173axwp","1b4ikzr-173axwp","1b4ikzr-173axwp","1b4ikzr-173axwp","1b4ikzr-173axwp","q7poen-144t9nt","q7poen-144t9nt","q7poen-144t9nt","q7poen-144t9nt","1we7tmb-13srhpl","1we7tmb-13srhpl","1we7tmb-13srhpl","1we7tmb-13srhpl","t1l9p6-1fdmrvq","t1l9p6-1fdmrvq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","pk7r6v-17d6m8n","pk7r6v-17d6m8n","vi7f1b-1jeo7l1","vi7f1b-1jeo7l1","1qfm0et-187slh","1qfm0et-187slh","mmn38s-116bod8","mmn38s-116bod8","1wv0t52-jwhy46","1wv0t52-jwhy46","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","1kluhj7-17m6dvt","1nbewyb-1txxqrh","1nbewyb-1txxqrh","1nbewyb-1txxqrh","1sbu3og-1ams77c","damhw4-jc3xbq","damhw4-jc3xbq","damhw4-jc3xbq","1hgmvwv-14pkj4z","1hgmvwv-14pkj4z","16gw3jb-1g6am63","flzkt2-vva74y","hjip6t-3fq3uf","hjip6t-3fq3uf","hjip6t-3fq3uf","hjip6t-3fq3uf","1u9eeop-1vshxjz","1u9eeop-1vshxjz","1u9eeop-1vshxjz","1u9eeop-1vshxjz","1u9eeop-1vshxjz","aabfq6-1uz2i48","aabfq6-1uz2i48","1cxen5o-knj6iq","1cxen5o-knj6iq","1cxen5o-knj6iq","1cxen5o-knj6iq","fw6j75-1t2j8ol","fw6j75-1t2j8ol","fw6j75-1t2j8ol","fw6j75-1t2j8ol","fw6j75-1t2j8ol","fw6j75-1t2j8ol","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","18nbc05-cflk27","18nbc05-cflk27","18nbc05-cflk27","18nbc05-cflk27","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","qhn8g4-bfgqzq","t1l9p6-1fdmrvq","t1l9p6-1fdmrvq","t1l9p6-1fdmrvq","t1l9p6-1fdmrvq","t1l9p6-1fdmrvq","4cgfm-1iti1to","4cgfm-1iti1to","19ik60-3ttf10","1bod5w2-met9a2","1bod5w2-met9a2","mkqt37-elwj8l","kuzz4j-qqzzqr","kuzz4j-qqzzqr","kuzz4j-qqzzqr","3lfd6b-17tglwz","3lfd6b-17tglwz","3lfd6b-17tglwz","12hu6jo-1ro3er6","12hu6jo-1ro3er6","12hu6jo-1ro3er6","12hu6jo-1ro3er6","12hu6jo-1ro3er6","12hu6jo-1ro3er6","12hu6jo-1ro3er6","12hu6jo-1ro3er6","12hu6jo-1ro3er6","12hu6jo-1ro3er6","14f7g98-1lh9686","14f7g98-1lh9686","14f7g98-1lh9686","14f7g98-1lh9686","14f7g98-1lh9686","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1i77sgj-bd300z","1i77sgj-bd300z","3hntv-w7k42t","vpahof-3u58f7","vpahof-3u58f7","vpahof-3u58f7","1l4esqn-1vm4fs5","1l4esqn-1vm4fs5","1l4esqn-1vm4fs5","1l4esqn-1vm4fs5","1l4esqn-1vm4fs5","1l4esqn-1vm4fs5","1oc7w8l-1k069gb","1oc7w8l-1k069gb","1oc7w8l-1k069gb","1oc7w8l-1k069gb"],"1vpgg8y-15vdydk"],
 "150fipo-1c9b2pa":["UC-09","ugqsik-16l7r5q","3hgihq-7o6t3o",["3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","i38mmr-8hr0o1","i38mmr-8hr0o1","i38mmr-8hr0o1","i38mmr-8hr0o1","i38mmr-8hr0o1","i38mmr-8hr0o1","swz4ar-ie0sc1","1rzcaa6-1mzudoe","shsfsn-et2ovr","shsfsn-et2ovr","shsfsn-et2ovr","shsfsn-et2ovr","1q374sk-lzq596","1e6ckac-1jyljog","1e6ckac-1jyljog","1e6ckac-1jyljog","1mftkzr-yg6fgl","shsfsn-et2ovr","shsfsn-et2ovr","1obnc8l-egezsn","yyhlms-cc3m4y","shsfsn-et2ovr","shsfsn-et2ovr","shsfsn-et2ovr","shsfsn-et2ovr","shsfsn-et2ovr","shsfsn-et2ovr","shsfsn-et2ovr","shsfsn-et2ovr","shsfsn-et2ovr","shsfsn-et2ovr","9d9gfq-12a52m2","9d9gfq-12a52m2","9d9gfq-12a52m2","9d9gfq-12a52m2","1ugndjm-1596bw4","1ugndjm-1596bw4","1ugndjm-1596bw4","1ugndjm-1596bw4","1ugndjm-1596bw4","1ugndjm-1596bw4","1ugndjm-1596bw4","1ugndjm-1596bw4","1ugndjm-1596bw4","shsfsn-et2ovr","shsfsn-et2ovr","shsfsn-et2ovr","shsfsn-et2ovr","pj854c-1x4r8s6","lmq9xw-g9o7xu","lmq9xw-g9o7xu","8uo5to-1ax68pk","8uo5to-1ax68pk","8uo5to-1ax68pk","1l0q9z-hk3o3z","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"1hv5g29-1ifzrtp"],
 "150ga1k-1rn1ozg":["UC-10","1gayr87-1uggnv","1ahwryw-1t3p3ia",["1shz6bk-1kjthea","1shz6bk-1kjthea","1rd18mm-1m0abga","168nubg-14nrcqk","168nubg-14nrcqk","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","r93y8k-136wqs","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","x187tc-dyjink","1so230g-3mve1k","1so230g-3mve1k","3hntv-w7k42t","3hntv-w7k42t","zlq7-vz146z","zlq7-vz146z","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"1opn8uv-1pefe73"],
 "150eais-sf88gu":["UC-11","1u41z5o-az39vw","1jxdr5f-1q6190f",["3hntv-w7k42t","3hntv-w7k42t","1322551-18r25vh","1logeqy-1q6mmiu","1logeqy-1q6mmiu","1logeqy-1q6mmiu","1logeqy-1q6mmiu","15n2kl3-il5h79","15n2kl3-il5h79","15n2kl3-il5h79","nrpdto-2ylugu","nrpdto-2ylugu","nrpdto-2ylugu","xvsgg3-4oiq9p","xvsgg3-4oiq9p","xvsgg3-4oiq9p","xvsgg3-4oiq9p","xvsgg3-4oiq9p","urwk0f-h2w67l","137oj2g-1b1bbla","vedevd-kuia4h","vedevd-kuia4h","vedevd-kuia4h","vedevd-kuia4h","vedevd-kuia4h","vedevd-kuia4h","ujuf92-yot1b0","ujuf92-yot1b0","1r2drts-wn2k64","1r2drts-wn2k64","1r2drts-wn2k64","1bliakx-1stx665","1bliakx-1stx665","z2nyqz-1lz62mx","z2nyqz-1lz62mx","okla5n-1odg0h5","okla5n-1odg0h5","154jgwu-1np430k","154jgwu-1np430k","154jgwu-1np430k","154jgwu-1np430k","1rgyox9-1bm1z5n","1rgyox9-1bm1z5n","8jvs7g-7zqe80","1wdhsq6-qc7j6s","1wdhsq6-qc7j6s","1tavyew-1msqyyi","1tavyew-1msqyyi","12p8oll-17d6d3p","12p8oll-17d6d3p","3hntv-w7k42t","3hntv-w7k42t","6wbnmu-1muln76","6wbnmu-1muln76","6wbnmu-1muln76","6wbnmu-1muln76","6wbnmu-1muln76","1s1r9or-9a7jp5","skg11r-kibkl5","skg11r-kibkl5","9g2yj6-2bo0z6","9g2yj6-2bo0z6","9g2yj6-2bo0z6","r2lqpg-1r8pc22","r2lqpg-1r8pc22","r2lqpg-1r8pc22","le8wcx-s3uizb","le8wcx-s3uizb","le8wcx-s3uizb","hgz0xs-9wmgbk","hgz0xs-9wmgbk","3hntv-w7k42t","2st8dl-1rg4a9b","2st8dl-1rg4a9b"],"16zb0oh-ni71a9"],
 "150eulh-cs26xl":["UC-12","bsiz44-s4vavq","15jw4kz-1vn8ee1",["1831fi2-cn49vo","1831fi2-cn49vo","1831fi2-cn49vo","1831fi2-cn49vo","1831fi2-cn49vo","1831fi2-cn49vo","1831fi2-cn49vo","1831fi2-cn49vo","1831fi2-cn49vo","dtcy4r-1v51m81","dtcy4r-1v51m81","dtcy4r-1v51m81","dtcy4r-1v51m81","1ipxlcg-1ch6k28","dtcy4r-1v51m81","dtcy4r-1v51m81","dtcy4r-1v51m81","dtcy4r-1v51m81","dtcy4r-1v51m81","dtcy4r-1v51m81","dtcy4r-1v51m81","dtcy4r-1v51m81","3g07n8-4y3lc2","3g07n8-4y3lc2","3g07n8-4y3lc2","3g07n8-4y3lc2","11rme7o-e3y8ug","11rme7o-e3y8ug","11rme7o-e3y8ug","11rme7o-e3y8ug","11rme7o-e3y8ug","11rme7o-e3y8ug","4smvl5-4y6wmh","4smvl5-4y6wmh","4smvl5-4y6wmh","4smvl5-4y6wmh","1dyvoet-2hx4gf","dtcy4r-1v51m81","dtcy4r-1v51m81","doec3b-11y13r5","doec3b-11y13r5","doec3b-11y13r5","doec3b-11y13r5","1nfzp64-1ycavtc","doec3b-11y13r5","doec3b-11y13r5","doec3b-11y13r5","doec3b-11y13r5","doec3b-11y13r5","1r5yy14-jz2748","17tycip-ip3byj","15whx3a-9kaxqu","15whx3a-9kaxqu","p0rl95-nok0dp","p0rl95-nok0dp","1r5yy14-jz2748","1r5yy14-jz2748","h60ban-1ha4md5","h60ban-1ha4md5","1r5yy14-jz2748","1r5yy14-jz2748","1r5yy14-jz2748","jv8sm8-1izosrk","jv8sm8-1izosrk","whc6lm-mskh0a","1q56rlv-10vmmhd","1fl9gc3-11rkfev","1fl9gc3-11rkfev","r3n0cs-3aema4","r3n0cs-3aema4","r3n0cs-3aema4","r3n0cs-3aema4","r3n0cs-3aema4","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","n8cmb8-1ijmdjg","n8cmb8-1ijmdjg","n8cmb8-1ijmdjg","n8cmb8-1ijmdjg","1n2acos-3bal7a","1n2acos-3bal7a","1n2acos-3bal7a","1n2acos-3bal7a","1n2acos-3bal7a","1n2acos-3bal7a","1n2acos-3bal7a","1n2acos-3bal7a","1n2acos-3bal7a","1n2acos-3bal7a","1n2acos-3bal7a","1n2acos-3bal7a","1n2acos-3bal7a","14on042-1vl5ygc","14on042-1vl5ygc","14on042-1vl5ygc","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1wmf32f-1qvzzyb","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","vuaf68-1wbduvk","vuaf68-1wbduvk","vuaf68-1wbduvk","vuaf68-1wbduvk","vuaf68-1wbduvk","3hntv-w7k42t","1qqaf49-13cyszz","1qqaf49-13cyszz"],"rr5poz-ngdio7"],
 "150dw7e-vvifmm":["UC-13","1l6dmxd-5fu65n","x94p9b-17py42n",["1t3n6d3-cwhy2t","13nkis-1nyxo7e","13nkis-1nyxo7e","18czz06-f02hyk","3hntv-w7k42t","1obxv6y-sx5jwm","1obxv6y-sx5jwm","1obxv6y-sx5jwm","8u6f0a-1h1vpvg","uj7edi-x7dszs","uj7edi-x7dszs","jfzfhq-8upr28","jfzfhq-8upr28","jfzfhq-8upr28","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1gu3nj4-uyexe2","1gu3nj4-uyexe2","1gu3nj4-uyexe2","1gu3nj4-uyexe2","3hntv-w7k42t"],"hostua-123u4om"],
 "150fj3r-1ni922r":["UC-14","3semt1-1gzadoj","2zf1ap-j7tpbn",["165vdsf-tlo4pj","165vdsf-tlo4pj","165vdsf-tlo4pj","165vdsf-tlo4pj","165vdsf-tlo4pj","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","ewyksu-p39kyc","ewyksu-p39kyc","ewyksu-p39kyc","7aghf1-tragot","7aghf1-tragot","7aghf1-tragot","7aghf1-tragot","7aghf1-tragot","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","b5pt7f-158a6z5","b5pt7f-158a6z5","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","mgtl64-cmblsw","mgtl64-cmblsw","mgtl64-cmblsw","mgtl64-cmblsw","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"1oovmke-1gh3az2"],
 "150edi5-15nlkp9":["UC-15","5ss1pu-19xto64","1n0juec-1iphf40",["f407eg-jf3aus","f407eg-jf3aus","uifaeh-s4dy7l","uifaeh-s4dy7l","f407eg-jf3aus","f407eg-jf3aus","k69rh3-1o8dsex","k69rh3-1o8dsex","f407eg-jf3aus","f407eg-jf3aus","1xgb8qc-1guw7as","1xgb8qc-1guw7as","1xgb8qc-1guw7as","1xgb8qc-1guw7as","1j4baj0-1i3wffm","1j4baj0-1i3wffm","1j4baj0-1i3wffm","1j4baj0-1i3wffm","1j4baj0-1i3wffm","1j4baj0-1i3wffm","1j4baj0-1i3wffm","1xgb8qc-1guw7as","1xgb8qc-1guw7as","1xgb8qc-1guw7as","1xgb8qc-1guw7as","1xgb8qc-1guw7as","1xgb8qc-1guw7as","1xgb8qc-1guw7as","1xgb8qc-1guw7as","1dal8bt-cj8b2f","1dal8bt-cj8b2f","1dal8bt-cj8b2f","1dal8bt-cj8b2f","1dal8bt-cj8b2f","1dal8bt-cj8b2f","1dal8bt-cj8b2f","1butwu4-g8ejyi","1butwu4-g8ejyi","1butwu4-g8ejyi","1butwu4-g8ejyi","1butwu4-g8ejyi","1butwu4-g8ejyi","1butwu4-g8ejyi","1butwu4-g8ejyi","1butwu4-g8ejyi","1dal8bt-cj8b2f"],"1pdg297-5f94uf"],
 "150eq80-lriiz4":["UC-16","1sruzy4-a5952e","11f1c8l-zz48r1",["3hntv-w7k42t","3hntv-w7k42t"],"1t1bmgn-4c5tm9"],
 "150dn1c-1ql2yu0":["UC-17","1n3ep5x-1lbwxal","1heje83-1t8k3l1",["x62bps-13yn2fy","x62bps-13yn2fy","x62bps-13yn2fy","dqmb4y-11jp3vk","1wwf16v-1k0gycv","1wwf16v-1k0gycv","1wwf16v-1k0gycv","1wwf16v-1k0gycv","1wwf16v-1k0gycv","1mt20wv-tz5vux","1mt20wv-tz5vux","1mt20wv-tz5vux","1mt20wv-tz5vux","akwy1f-uocdjb","1vf6jl0-1eelxh2","1vf6jl0-1eelxh2","1adgi92-tnpazg","1adgi92-tnpazg","1adgi92-tnpazg","1adgi92-tnpazg","1adgi92-tnpazg","1adgi92-tnpazg","1adgi92-tnpazg","1adgi92-tnpazg","13vxuce-1nsfb8k","13vxuce-1nsfb8k","13vxuce-1nsfb8k","13vxuce-1nsfb8k","olkn6m-i18l0q","olkn6m-i18l0q","aml8k0-1r5qe8g","ey6p46-1hhbhay","ey6p46-1hhbhay","ey6p46-1hhbhay","ey6p46-1hhbhay","ey6p46-1hhbhay","ey6p46-1hhbhay","1mvkep4-1w2ese8","3hntv-w7k42t","o3wij7-1nasgd1","o3wij7-1nasgd1","17uciqa-eaaamu"],"kr6sh-rlm5sr"],
 "150aiwn-8q1g9n":["UC-18","1yvz5ks-zq98t6","34lrq4-hy97ew",["3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","r93y8k-136wqs","1b4dmu7-1i5zdv1","3hntv-w7k42t","abmuw8-6hug04","abmuw8-6hug04","3hntv-w7k42t","3hntv-w7k42t","1pg8tgs-1c6vtek","1y5v7j5-lasoqz","1pg8tgs-1c6vtek","1pg8tgs-1c6vtek","spo2lq-1kgx8v4","spo2lq-1kgx8v4","spo2lq-1kgx8v4","spo2lq-1kgx8v4","spo2lq-1kgx8v4","spo2lq-1kgx8v4","spo2lq-1kgx8v4","spo2lq-1kgx8v4","spo2lq-1kgx8v4","spo2lq-1kgx8v4","spo2lq-1kgx8v4","spo2lq-1kgx8v4","spo2lq-1kgx8v4","1gywpgw-1y10zxy","1gywpgw-1y10zxy","1w7z9bo-ttdhi4","1w7z9bo-ttdhi4","1rm0x47-d569oz","1rm0x47-d569oz","1rm0x47-d569oz","8sd91n-lhdxe3","8sd91n-lhdxe3","8sd91n-lhdxe3","8sd91n-lhdxe3","8sd91n-lhdxe3","5bhj59-13j0gnp","5bhj59-13j0gnp","zy5cw3-k1p4zf","zy5cw3-k1p4zf","zy5cw3-k1p4zf","zy5cw3-k1p4zf","zy5cw3-k1p4zf","zy5cw3-k1p4zf","zy5cw3-k1p4zf","zy5cw3-k1p4zf","1bb39e9-dfy9gt","1bb39e9-dfy9gt","y2u48g-1wmjsjw","y2u48g-1wmjsjw","1v3tatr-1jelz31","1v3tatr-1jelz31","zy5cw3-k1p4zf","zy5cw3-k1p4zf","zy5cw3-k1p4zf","1c6vord-1mwy2d3","1c6vord-1mwy2d3","1c6vord-1mwy2d3","1c6vord-1mwy2d3","xuwk2n-1r6zv8d","xuwk2n-1r6zv8d","1ao1lqh-9tjv89","3hntv-w7k42t","1b1me2i-1vygl04","1b1me2i-1vygl04","1b1me2i-1vygl04","1qqpwh2-bdrnrs","1qqpwh2-bdrnrs","1qqpwh2-bdrnrs","1qqpwh2-bdrnrs","1qqpwh2-bdrnrs","1qqpwh2-bdrnrs","1qqpwh2-bdrnrs","1qqpwh2-bdrnrs","z0tsbh-x4gv9r","yvsrjq-16ma554","1qqpwh2-bdrnrs","1qqpwh2-bdrnrs","1qqpwh2-bdrnrs","1qqpwh2-bdrnrs","1qqpwh2-bdrnrs","1qqpwh2-bdrnrs","1qqpwh2-bdrnrs","1d2we3p-bj70o5","1d2we3p-bj70o5","1d2we3p-bj70o5","1d2we3p-bj70o5","1d2we3p-bj70o5","egzgge-1pg67n2","3hntv-w7k42t","konxlo-ayo4sg","konxlo-ayo4sg","17uciqa-eaaamu"],"8ix5um-iu31we"],
 "150ezv9-1khbuuj":["UC-19","jugyz2-1vpzkg4","1w8cpf4-1bnwtg4",["2xht49-llvvhr","2xht49-llvvhr","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","z6r044-62x5m6","z6r044-62x5m6","z6r044-62x5m6","z6r044-62x5m6","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1j99be6-1f8452s","1j99be6-1f8452s","1j99be6-1f8452s","1j99be6-1f8452s","1j99be6-1f8452s","1j99be6-1f8452s","1j99be6-1f8452s","1j99be6-1f8452s"],"cxp99u-yg6dn8"],
 "150e7ss-xdwk9c":["UC-20","1sueqbj-1mjbsf1","e3106u-ngbj3g",["am54wr-pud9j3","am54wr-pud9j3","13hr507-1mrc8pd","13hr507-1mrc8pd","13hr507-1mrc8pd","13hr507-1mrc8pd","11l2wty-p0o2my","jdrb78-9wc0la","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1m3qkma-19wdgo4","1m3qkma-19wdgo4","1m3qkma-19wdgo4","1m3qkma-19wdgo4","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","dsdkby-c92d6e","dsdkby-c92d6e","dsdkby-c92d6e","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1fteph3-1nv9orj","1fteph3-1nv9orj","1fteph3-1nv9orj","1fteph3-1nv9orj","1fteph3-1nv9orj","1xjhog-vzgx0","1xjhog-vzgx0","1xjhog-vzgx0","1xjhog-vzgx0","1xjhog-vzgx0","1xjhog-vzgx0","1g613t5-18crumn","1g613t5-18crumn","1g613t5-18crumn","1g613t5-18crumn","1g613t5-18crumn","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"106svv-jhdbbh"],
 "150ei23-1qoqzih":["UC-21","rucp5y-1ru6jus","dwzkvo-tlqyes",["3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","ddbvde-xc7jbc","ddbvde-xc7jbc","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"9nra50-q5qm32"],
 "150eloo-2ju5m6":["UC-22","wi8x9m-16qfku8","1e3a4xe-1hgnmfq",["19q0j6u-gamube","19q0j6u-gamube","19q0j6u-gamube","19q0j6u-gamube","19q0j6u-gamube","ikwuq0-5u0we","ino0oy-1hat4re","1ssbuiy-aajwtk","1o1soao-1b4aqcm","3hntv-w7k42t","1pq3qil-urw1a7","1pq3qil-urw1a7","1pq3qil-urw1a7"],"vuctf4-owzcwc"],
 "150fatq-1i77b82":["UC-23","saz0n3-ah3t0z","yrrp81-lbtg8n",["3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","15ehkxk-136du40","w1kgjd-xerhij","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1xrjf9u-1gfq3ky","1xrjf9u-1gfq3ky","1xrjf9u-1gfq3ky","1ixjhtz-1in7ltj","1ixjhtz-1in7ltj","1ixjhtz-1in7ltj","ujkxno-1ulbiae","ujkxno-1ulbiae","ujkxno-1ulbiae","zengye-m14oj6","zengye-m14oj6","1ixjhtz-1in7ltj","1o1hpyy-1pj1ftw","1o1hpyy-1pj1ftw","1o1hpyy-1pj1ftw","1o1hpyy-1pj1ftw","1o1hpyy-1pj1ftw","1o1hpyy-1pj1ftw","1o1hpyy-1pj1ftw","1o1hpyy-1pj1ftw","1o1hpyy-1pj1ftw","1o1hpyy-1pj1ftw"],"1bqbtpv-1xysgkh"],
 "150be1r-130rwej":["UC-24","yx43kd-1bu3t9v","1m70m9c-f4bvuy",["3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","abmuw8-6hug04","abmuw8-6hug04","ldk8bu-pgapxy","ldk8bu-pgapxy","1y36x6r-ztikt","ldk8bu-pgapxy","1ta4m9f-1pw2dar","ioipvo-11w5duu"],"195idyq-1detf04"],
 "150ft30-1wjybgu":["UC-25","j8lu2j-1bjkjb9","1yra6tf-59lsx3",["3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"13rroku-x6g2pm"],
 "150e9ig-1w9zt00":["UC-26","1tpelhm-1sjr870","1td7aws-vb4vc2",["3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","ucpy14-x03ur4","ucpy14-x03ur4","ucpy14-x03ur4","mkhwtf-1low0if","mkhwtf-1low0if","mkhwtf-1low0if","1c5zw4n-1qnqsl9","tij8r1-g01tll","tij8r1-g01tll","tij8r1-g01tll","t1mwog-hvimr8"],"8jcv1t-18hcnkh"],
 "150g01f-c04lt3":["UC-27","1qc3u44-19qctao","fs77m5-ipjydp",["3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","u25hh0-1o3ss5q","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"56inxc-8ybrsw"],
 "150bdr2-13y2pos":["UC-28","cd67ln-1h7j66t","fvl3nc-1wme8lw",["3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","14600a6-1hzdfw2","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1ku1v8m-18flsj0","1ku1v8m-18flsj0","1ku1v8m-18flsj0","abgzk3-dxo2yv","abgzk3-dxo2yv","abgzk3-dxo2yv","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1qksexr-1uuipib","1qksexr-1uuipib","1qksexr-1uuipib","1qksexr-1uuipib","dn7owl-1kz4iih","dn7owl-1kz4iih","dn7owl-1kz4iih","1xqm7pa-1yay90k","1xqm7pa-1yay90k","1xqm7pa-1yay90k","1xqm7pa-1yay90k","1xqm7pa-1yay90k","1xqm7pa-1yay90k","1xqm7pa-1yay90k","1xqm7pa-1yay90k","fqbbkj-ibshs5","fqbbkj-ibshs5","fqbbkj-ibshs5","1kxvfdi-u9chv0","1kxvfdi-u9chv0","1kxvfdi-u9chv0","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"1axf3aw-8mwr3c"],
 "150bv1s-1di8dao":["UC-29","4s9rja-4j6on6","dymhyu-1p62wry",["1lq2cxj-ci31vb","1lq2cxj-ci31vb","3hntv-w7k42t","3hntv-w7k42t","72lk69-1o8y88d","72lk69-1o8y88d","72lk69-1o8y88d","72lk69-1o8y88d","1ku1v8m-18flsj0","1ku1v8m-18flsj0","1ku1v8m-18flsj0","abgzk3-dxo2yv","abgzk3-dxo2yv","abgzk3-dxo2yv","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","sj59kt-1bmldwz","sj59kt-1bmldwz","sj59kt-1bmldwz","1owm6od-1co27wr","1owm6od-1co27wr","1owm6od-1co27wr","3hntv-w7k42t","3hntv-w7k42t","8rtm2m-lim9sy","8rtm2m-lim9sy","8rtm2m-lim9sy","8rtm2m-lim9sy","8rtm2m-lim9sy","8rtm2m-lim9sy","8rtm2m-lim9sy","8rtm2m-lim9sy","8rtm2m-lim9sy","16utdv8-1ipgbxw","16utdv8-1ipgbxw","16utdv8-1ipgbxw","16utdv8-1ipgbxw","16utdv8-1ipgbxw","16utdv8-1ipgbxw","16utdv8-1ipgbxw","16utdv8-1ipgbxw","8rtm2m-lim9sy","8rtm2m-lim9sy","fqbbkj-ibshs5","fqbbkj-ibshs5","fqbbkj-ibshs5","1kxvfdi-u9chv0","1kxvfdi-u9chv0","1kxvfdi-u9chv0","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"4ilck6-1edi4a"],
 "150f7f7-ajulc7":["UC-30","18mijbj-hdljad","n0v2t9-crg2a3",["1btyp4c-14hw258","1btyp4c-14hw258","1btyp4c-14hw258","1btyp4c-14hw258","1btyp4c-14hw258","1btyp4c-14hw258","1btyp4c-14hw258","1btyp4c-14hw258","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1ptwbkb-1aiqvir","3hntv-w7k42t","3hntv-w7k42t","pq6fe2-lzjtew","pq6fe2-lzjtew","pq6fe2-lzjtew","1uh4kdd-kb2fsf","1uh4kdd-kb2fsf","1uh4kdd-kb2fsf","1uh4kdd-kb2fsf","1uh4kdd-kb2fsf","1uh4kdd-kb2fsf","1uh4kdd-kb2fsf","3hntv-w7k42t","1wlaaoc-1hmebwa","1wlaaoc-1hmebwa","s75rcx-5eo1wf","s75rcx-5eo1wf","s75rcx-5eo1wf","1af4y01-1ps8eu3","1af4y01-1ps8eu3","w6n8an-dsp3qb","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","ddbvde-xc7jbc","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"1i3s8ls-t37e32"],
 "150arpw-xerp5o":["UC-31","bjchp8-j7x3gs","d8d1h1-1jsf6wp",["3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1qti7gc-15acsn8","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","zi3ov6-1mlcygs","zi3ov6-1mlcygs","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"1a7oa1j-1lww94f"],
 "150ff47-1rccrtv":["UC-32","6v2i55-3hsebb","bbda98-qeztd6",["3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"1984k7g-a3lzvc"],
 "150ei2d-1tcyt0r":["UC-33","1k5etuh-127ckrt","86qrv3-1qk7yut",["d11miv-fmer13","d11miv-fmer13","d11miv-fmer13","mlnhu2-1l6epf4","mlnhu2-1l6epf4","mlnhu2-1l6epf4","mlnhu2-1l6epf4","17pysxb-1jnvsxp","mlnhu2-1l6epf4","mlnhu2-1l6epf4","mlnhu2-1l6epf4","mlnhu2-1l6epf4","132kmy6-1lggk72","132kmy6-1lggk72","1d99hiv-1sv73t1","1d99hiv-1sv73t1"],"1dsg3gi-1aqj5qw"],
 "150eeiv-1ehu33f":["UC-34","1io9iiv-1s56dsp","16s8fs4-hxnox6",["3hntv-w7k42t","1sk34aj-uw8tph","1ws3pyi-vkuih4","1ws3pyi-vkuih4","3hntv-w7k42t","1rb1qqg-296b3m","1rb1qqg-296b3m","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","1kz1id-3xmupr","1kz1id-3xmupr","1cf8iid-10jz98l","1cf8iid-10jz98l","1cf8iid-10jz98l","1pstbm1-11hwvkt","1cf8iid-10jz98l","1cf8iid-10jz98l","1cf8iid-10jz98l","1cf8iid-10jz98l"],"ty5755-12ezlwt"],
 "150eiim-nyqg6g":["UC-35","klowlz-t8rv4t","4vto9k-1luw70w",["3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","16o8y2x-154ruoh","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","45tljn-x5vt6t","45tljn-x5vt6t","45tljn-x5vt6t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"tyvj6g-p8i49w"],
 "150ft6v-1cmetv5":["UC-36","1hhykpo-b0unee","1j5r12q-49isy",["3hntv-w7k42t","pmnvjt-19vt4on","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","n1tph5-17711lz","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t","3hntv-w7k42t"],"qyhf82-1jdl1h4"]
},recipes:[["route",null],["fence",null],["file",null],["review",["review","核查"]],["review",null],["review",["read","等待审批"]],["map","信息"],["file",["store","记录"]],["review","信息"],["panel","信息"],["command",["relayControl","传递指令"]],["panel",null],["send","信息"],["panel",["pausePlan","执行暂停"]],["work",["standby","待命"]],["file","信息"],["work",["endurance","续航信息"]],["panel",["endurance","续航信息"]],["command",["relayControl","传递查询"]],["panel",["receive","接收处理"]],["map",["waypoint","生效航线"]],["panel",["resumePlan","执行恢复"]],["heading",["heading","航向"]],["map",["position","位置"]],["map",null],["link",["issue","发出"]],["link","信息"],["command",["relayControl","传递请求"]],["link",null],["map",["receive","接收处理"]],["review",["receive","接收处理"]],["power",["endurance","航时核算"]],["alert",["warning","告警"]],["work",["issue","发出"]],["command",["relayControl","界面传递"]],["file",["receive","接收处理"]],["lock",null],["work",["cancel","取消加载"]],["lock",["locked","锁定"]],["liftState",["contactState","接地状态"]],["work",["aisle","开舱准备"]],["work",["handleOpen","操作开门"]],["force","能量"],["unseal",null],["assist",null],["work",["grip","出入扶手"]],["work",["aisle","出入通道"]],["board",null],["traveller","人员"],["work",["seat","乘员座位"]],["luggage","物料"],["work",["baggage","随身物品"]],["headset",null],["sit",null],["work",["fasten","系紧约束"]],["work",["fasten","扣紧约束"]],["light","能量"],["work",["outside","舱外观察"]],["review",["belt","核对约束"]],["work",["speaker","语音播报"]],["work",["handleClose","操作关门"]],["seal",null],["review",["receive","接收回执"]],["work",["releaseBelt","解除约束"]],["work",["belt","座位约束"]],["work",["aisle","通往出口"]],["exit",null],["work",["review","核查"]],["work",["evacuate","引导离机"]],["review",["relayControl","转发指令"]],["rotorCheck",null],["review",["read","自检结论"]],["file",["review","核查"]],["panel",["unlock","动力解锁"]],["work",["auto","自动飞行"]],["work",["receive","接收处理"]],["lift",null],["work",["broadcast","广播识别"]],["link",["broadcast","转报识别"]],["work",["broadcast","转报识别"]],["work",["time","时间基准"]],["work",["attitude","姿态"]],["speed",["groundSpeed","水平地速"]],["height",["verticalSpeed","垂直速度"]],["height",["altitude","高度"]],["work",["force","推力大小"]],["map",["vector","推力方向"]],["distribute",["drive","动力供电"]],["thrust",null],["flightStatus",null],["power",["supply","低压供电"]],["signalLight",["lights","机外灯光"]],["fly",null],["airFlow","物料"],["panel",["fan","通风"]],["heat","能量"],["work",["temp","舱温"]],["shake","能量"],["work",["fan","通风"]],["noise","能量"],["work",["audio","舱内声音"]],["voice",null],["voice","信息"],["work",["read","采集信息"]],["work",["detect","目标探测"]],["radar",["detect","目标探测"]],["alert","信息"],["radar",["pickSetting","选择抑制"]],["radar",["toggleOff","停止响应"]],["radar",["pickSetting","选择解除"]],["radar",["toggleOn","恢复响应"]],["map",["deviation","航迹比对"]],["map",["review","核查"]],["alert",null],["work",["manual","退出自动"]],["work",["mode","飞行模式"]],["work",["lanes","回管道"]],["review",["landKey","二次确认"]],["review",["relayControl","传递请求"]],["work",["review","判断紧急性"]],["file",["read","采集信息"]],["panel",["camera","机外视频"]],["power",["battery","电量监测"]],["power",["endurance","续航信息"]],["power","信息"],["hover",null],["land",null],["approach",null],["align",null],["contact",null],["work",["impact","机体受力"]],["work",["inhibit","动力加锁"]],["work",["powerOff","紧急下电"]],["work",["identity","操控席位"]],["alert",["issue","发出"]],["panel",["force","推力大小"]],["panel",["vector","推力方向"]],["work",["envelope","飞行包线"]],["radar",null],["radar","信息"],["work",["handoff","接替操控"]],["map",["options","显示候选点"]],["review",["options","提供选项"]],["work",["point","选定位置"]],["review",["point","确认选点"]],["panel",["issue","发出"]],["review",["issue","发出"]],["link",["receive","接收处理"]],["map",["reroute","切换计划"]],["review",["issue","发出请求"]],["panel",["guidance","生成导引"]],["work",["aid","应急保障"]],["aidKit","物料"],["work",["landingSite","接机准备"]],["work",["options","准备选点"]],["work",["assess","判断备降"]],["work",["point","自动选点"]],["review",["options","候选状态"]],["work",["cancel","申请取消"]],["map",["issue","发出"]],["map",["waypoint","航迹监视"]],["link",["radio","链路监测"]],["map",["radio","链路监测"]],["link",["lostLink","失联保持"]],["link",["store","记录"]],["review",["assess","备降评估"]],["link",["lostLink","失联状态"]],["link",["switchLink","主备切换"]],["alert",["receive","接收处理"]],["work",["reduce","缩减业务"]],["work",["primary","主链恢复"]],["lock","信息"],["work",["identity","身份信息"]],["lock",["store","记录"]],["work",["review","可用操作"]],["link",["identity","身份信息"]],["link",["blocked","拒绝接入"]],["link",["review","核查"]],["lock",["key","链路密钥"]],["alert",["review","核查"]],["alert",["read","闭环状态"]],["repair","信息"],["work",["lanes","判断位置"]],["radar",["issue","发出"]],["radar",["review","响应判断"]],["work",["optionsLane","避让选择"]],["work",["waypoint","航迹监视"]],["map",["optionsLane","避让选择"]],["work",["segment","规划航段"]],["avoidLeft",null],["avoidRight",null],["alert",["clearAlert","清除告警"]],["panel",["read","恢复就绪"]],["recenter",null],["call",null],["work",["connect","建立通道"]],["work",["disconnect","回收状态"]],["work",null],["work",["aid","应急协调"]],["work",["store","汇总记录"]],["work",["search","搜寻范围"]],["work",["search","搜寻"]],["work",["position","核实落点"]],["work",["boundary","警戒区"]],["work",["evacuate","人员疏散"]],["work",["store","处置记录"]],["work",["pack","封装交付"]],["file",["pausePlan","暂停任务"]],["work",["hoist","整机吊运"]],["repair",["load","载荷"]],["work",["tether","装车固定"]],["work",["load","装卸载荷"]],["work",["read","拆解要求"]],["repair",null],["work",["removeUnit","拆解"]],["work",["mark","加贴标识"]],["work",["supply","上电"]],["work",["supply","低压供电"]],["panel",["supply","高压上电"]],["work",["lights","机外灯光"]],["repair",["review","核查"]],["power",["plug","接入"]],["power",["chargeData","充电参数"]],["power",["charging","电能传输"]],["electric","能量"],["power",["balance","电池均衡"]],["alert",["chargeWarn","充电异常"]],["alert",["chargeStop","中止充电"]],["power",["safePower","电池防护"]],["power",["chargeStop","停止供电"]],["power",["battery","电池状态"]],["power",["unplug","断开"]],["file",["issue","发出"]],["repair",["mount","安装小车"]],["repair",["tow","牵引受力"]],["repair",["tether","系留固定"]],["work",["tether","系留固定"]],["repair",["unmount","拆下小车"]],["work",["fold","折叠支臂"]],["work",["offRotor","拆下桨叶"]],["blade","物料"],["work",["loadTruck","装车"]],["work",["transport","地面运输"]],["work",["untether","拆除系留"]],["work",["unloadTruck","卸车"]],["work",["unfold","展开支臂"]],["work",["onRotor","装回桨叶"]],["work",["issue","提出申请"]],["work",["service","维护模式"]],["repair",["plug","接入"]],["link",["plug","接入"]],["repair",["coolIn","连接冷却"]],["link",["coolIn","连接冷却"]],["repair",["store","记录"]],["work",["removeUnit","拆出部件"]],["part","物料"],["work",["fitUnit","装入部件"]],["repair",["unplug","断开"]],["work",["unplug","断开"]],["repair",["coolOut","断开冷却"]],["work",["coolOut","断开冷却"]],["work",["mode","模式切换"]],["repair",["receive","接收处理"]],["work",["service","排故"]],["work",["warning","暂缓放行"]],["work",["software","软件升级"]],["work",["software","写入软件"]],["work",["software","写入参数"]],["review",["store","汇总记录"]],["work",["pair","设备配对"]],["work",["pair","配对信息"]],["work",["review","处理差异"]],["work",["segment","界定架次"]],["work",["time","寿命统计"]],["review",["store","记录"]],["work",["standby","暂停处置"]],["work",["review","处置选择"]],["work",["store","记录"]],["work",["resetCount","重置累计"]],["work",["store","更新台账"]],["work",["erase","清除登记"]],["work",["blocked","禁止使用"]],["work",["drain","储能泄放"]],["power",["battery","拆离准备"]],["repair",["removeBattery","拆下电池"]],["cell","物料"],["work",["shred","介质销毁"]],["work",["retire","退役标识"]]],defs:{
 "vs55m6-1u8dl6i":["ACT-01-01","195wz8a-1oiwd5s","1wcsfuk-1po2p6a","1wcu49f-1gl02qb","3t21-1x3o5rv",0,""],
 "vrz449-3xqjqf":["ACT-01-02","160ltbn-1o0zjf5","1wcsfuk-1po2p6a","1wcu49f-1gl02qb","3t21-1x3o5rv",1,""],
 "vs04ad-oi52r7":["ACT-01-03","5z0fg-1hfjo9g","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",2,""],
 "vs1j9i-1bxdm4k":["ACT-01-04","1xf7sph-1c7qzd5","1wcwfh8-3wt98","1wcwfh8-3wt98","3t21-1x3o5rv",3,""],
 "vrzam5-igqp79":["ACT-01-05","l0a9nw-1vy44qo","1wcwfh8-3wt98","1wcu49f-1gl02qb","1drzlzz-ywqt0j",4,""],
 "unxbuu-pxqlj4":["ACT-01-06","zd3mba-129jg52","1wcwfh8-3wt98","1wcu49f-1gl02qb","3t21-1x3o5rv",4,""],
 "vs14fy-1ds7tbk":["ACT-01-07","11m8eor-ogbzqd","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",3,""],
 "vs61ge-zknq78":["ACT-01-08","16n84kf-7h4nbb","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",5,""],
 "vs1zqx-urzt6b":["ACT-01-09","1i1e4d2-130cuqy","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",2,""],
 "vs1hpg-m83if6":["ACT-01-10","5fmslj-1qbp4z5","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",2,""],
 "unjrgg-vg9by2":["IF-01-01","1qitmh1-1y9pq3p","1wcu49f-1gl02qb","1wcw9cq-maoq8g","1qativn-1rv3tkz",6,""],
 "yijt8c-14un4q8":["ACT-01-11","1dzrqot-mb7dgn","1wcw9cq-maoq8g","1wcw9cq-maoq8g","3t21-1x3o5rv",7,""],
 "uwhqa7-yu2omp":["IF-01-02","l28nf-11l2h0h","1wcw9cq-maoq8g","1wcu49f-1gl02qb","1dy5h8e-uas2ga",8,""],
 "vrydut-1uthzbd":["ACT-02-03","ra288d-1pv8nl5","1wcwfh8-3wt98","1wcwfh8-3wt98","3t21-1x3o5rv",3,""],
 "12vt5zz-1v7x3hf":["IF-03-01","4zl99y-7grrac","1wcsfuk-1po2p6a","9ffju2-asybhy","1g8y47j-1s9tpaz",9,""],
 "1kh6hux-qz7flr":["ACT-03-05","1txlfg5-1n1k4d9","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",10,"操作界面传递暂停指令"],
 "po1837-elv7k1":["ACT-03-09","1rliq89-1iuwciv","9ffju2-asybhy","9ffju2-asybhy","kaqjxu-ddrn9u",3,""],
 "kpoo0a-v432ym":["ACT-03-06","fndhif-1uncbr","9ffju2-asybhy","9ffju2-asybhy","12iefmm-1v0crly",11,""],
 "12vso3y-vrkgze":["IF-03-05","2t3h4t-1u6bclf","9ffju2-asybhy","1wcsfuk-1po2p6a","1hvcu45-brqmkb",12,""],
 "vs19l7-xktjff":["ACT-03-01","1v90ogj-1y52zxn","9ffju2-asybhy","9ffju2-asybhy","kaqjxu-ddrn9u",13,"执行暂停指令"],
 "vs1igv-1fvdbv7":["ACT-03-02","rw39x0-dmb4ri","9ffju2-asybhy","9ffju2-asybhy","1o1hhcj-1htil15",14,""],
 "12uaoa5-l5h0oh":["IF-03-02","10pzite-16pen0m","9ffju2-asybhy","1wcsfuk-1po2p6a","10efbdp-ih2g89",8,""],
 "12u9km9-12alzl":["IF-03-03","bugp8q-qxya6k","9ffju2-asybhy","1wcu49f-1gl02qb","18j83dh-le9ref",15,""],
 "vrz3q3-1wqxg9j":["ACT-03-03","16oca4u-1t9szyu","1wcu49f-1gl02qb","1wcu49f-1gl02qb","ssgtf2-fk47os",2,""],
 "vs5v9m-2qn2im":["ACT-03-04","e9cgie-5soay0","9ffju2-asybhy","9ffju2-asybhy","1o2siml-6pyayv",14,""],
 "pnz8bz-1he0la3":["ACT-02-16","v9c0jc-1hbpw96","9ffju2-asybhy","9ffju2-asybhy","1az37bz-djwznf",2,""],
 "1us78yd-1m4wh83":["ACT-02-02","143u5dx-12bglur","9ffju2-asybhy","9ffju2-asybhy","1rwwyfx-dkxp",16,""],
 "kpno66-yfpblg":["ACT-03-07","1gop5g7-cmkret","9ffju2-asybhy","9ffju2-asybhy","r9fgkm-4ybtm",17,""],
 "12vung1-8c7ya1":["IF-03-04","1bb1m4d-vg2u5x","9ffju2-asybhy","1wcsfuk-1po2p6a","pltyam-1qm79g",12,""],
 "12u8gub-1hztmoh":["IF-04-01","37yhqx-1ppd5o5","1wcsfuk-1po2p6a","9ffju2-asybhy","1kt956-16eq5aw",12,""],
 "1kh6vos-dgicyo":["ACT-02-09","dz1sw2-1w7lyyq","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",18,""],
 "p1u77v-1o3ivjf":["ACT-02-14","1smqvog-1d56g0m","9ffju2-asybhy","9ffju2-asybhy","15a62yf-11grn81",2,""],
 "p1tvxg-1ai6ats":["ACT-02-15","1l74pti-zkklmq","9ffju2-asybhy","9ffju2-asybhy","17qnjql-175e0t",2,""],
 "vs11j2-nf7rwy":["ACT-02-01","p9h80v-mnvi7h","9ffju2-asybhy","9ffju2-asybhy","g90ipm-1rcn5oe",2,""],
 "kpoe7s-1132z46":["ACT-02-11","1psj3cv-9kk5sl","9ffju2-asybhy","9ffju2-asybhy","1w0151w-1q03ekw",11,""],
 "12vtshh-a0j1xx":["IF-04-02","1fe1kid-1cpzo6t","9ffju2-asybhy","1wcsfuk-1po2p6a","6v3i8a-agimy8",15,""],
 "1erq2kz-1montgj":["ACT-04-01","12rr3st-ynt8sf","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","ywo77r-19f0xb1",3,""],
 "12ua1gs-jtcapg":["IF-04-03","683ksn-c1zwjn","1wcsfuk-1po2p6a","9ffju2-asybhy","1anwngi-v8riw8",9,""],
 "1kh5q5q-1uvi8ls":["ACT-04-05","1udawec-1qmz376","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",10,""],
 "po58ci-15bn1sy":["ACT-04-11","1qxghdf-2nsr87","9ffju2-asybhy","9ffju2-asybhy","kaqjxu-ddrn9u",3,""],
 "kpk2xi-1voxwqy":["ACT-04-07","5o9lhy-xiug04","9ffju2-asybhy","9ffju2-asybhy","12iefmm-1v0crly",11,""],
 "12vt605-837c6l":["IF-04-06","1rt3bwp-1i1kdq9","9ffju2-asybhy","1wcsfuk-1po2p6a","14wipnd-170w0st",12,""],
 "12u9li7-1ql5ibt":["IF-04-07","1aajogc-szm9vy","1wcsfuk-1po2p6a","9ffju2-asybhy","1prwl0u-w6wfik",9,""],
 "1kh97oa-1y2hjmy":["ACT-04-06","1fwdcun-i582dn","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",10,""],
 "po5avg-1q9p5ee":["ACT-04-09","1h6t6eq-1dloy40","9ffju2-asybhy","9ffju2-asybhy","kaqjxu-ddrn9u",19,""],
 "po0xie-1wzufvs":["ACT-04-10","1duuots-16bg3ew","9ffju2-asybhy","9ffju2-asybhy","17qnjql-175e0t",20,""],
 "1ersi5s-1dq0m9k":["ACT-04-02","1uexele-f0p74","9ffju2-asybhy","9ffju2-asybhy","1y297j0-1et8qvk",21,""],
 "p1wdus-qucio2":["ACT-21-23","aajf5f-e95ix","9ffju2-asybhy","9ffju2-asybhy","f1ucnk-14nofg0",22,""],
 "3lnko-gpx13q":["ACT-08-56","9gzd58-1313a4e","9ffju2-asybhy","9ffju2-asybhy","mm1gpy-ged1ga",23,""],
 "1ers1ax-o3w27h":["ACT-04-03","19ldq7h-j0ypfx","9ffju2-asybhy","9ffju2-asybhy","ej2sr3-e5q6qj",24,""],
 "12vth5k-rfhcs2":["IF-04-04","hu6io5-1st0bnp","9ffju2-asybhy","1wcsfuk-1po2p6a","128hl28-vjinv0",8,""],
 "12vtu5f-1h3vcbp":["IF-04-05","bugp8q-qxya6k","9ffju2-asybhy","1wcu49f-1gl02qb","1mluwhh-1ygysfr",15,""],
 "1ers7fs-1ll8ifk":["ACT-04-04","16kq15w-8bi778","1wcu49f-1gl02qb","1wcu49f-1gl02qb","ssgtf2-fk47os",2,""],
 "1r19bzs-1i5aq9a":["ACT-05-15","1gcv80-bjlfz6","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","1ywn6jv-d2zp4r",25,""],
 "1q7hlhv-1if1jgz":["IF-05-14","gygu99-udhabv","1wcsfuk-1po2p6a","9ffju2-asybhy","1000n13-qxob77",26,""],
 "1kh5fs0-wghxlw":["ACT-05-17","94ik4u-vrdsmi","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",27,""],
 "1kh76d2-1cjupo6":["ACT-05-18","1cptee7-1torm39","9ffju2-asybhy","9ffju2-asybhy","pb9jyp-1slt8h9",28,""],
 "1q7idnl-4nkhyx":["IF-05-15","gygu99-udhabv","9ffju2-asybhy","1wcu49f-1gl02qb","1th87j9-b4wkeb",26,""],
 "1wpndmb-1ix8f27":["IF-05-17","1qn3wwb-10dvjbb","1wcw9cq-maoq8g","1wcu49f-1gl02qb","1w89zxn-1igpda1",6,""],
 "t6yn94-3ggs2e":["ACT-05-28","lnfx1d-hja6af","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",29,""],
 "suiwpk-1j6vqgq":["IF-05-01","1qn3wwb-10dvjbb","1wcu49f-1gl02qb","9ffju2-asybhy","1x7tmzf-1t2hyp",6,""],
 "p1xtdn-rdqftx":["ACT-05-31","1j2966a-1kfs8v6","9ffju2-asybhy","9ffju2-asybhy","14whfke-equn6y",24,""],
 "p22duu-1b6fn8c":["ACT-05-30","ruoe7e-194kirk","9ffju2-asybhy","9ffju2-asybhy","14whfke-equn6y",28,""],
 "po5bok-1q0fyv0":["ACT-05-36","98xu1c-vk8rtk","9ffju2-asybhy","9ffju2-asybhy","16x9f5d-zm9vuj",30,""],
 "e0hzc9-1jsurip":["ACT-05-01","dz9f0e-s3x858","9ffju2-asybhy","9ffju2-asybhy","1lropa8-vooavq",2,""],
 "p1xixa-14noemu":["ACT-05-29","1de5wgg-1co0s7m","9ffju2-asybhy","9ffju2-asybhy","ocazbv-15tq50t",31,"计算剩余可飞时间和任务可达性"],
 "e0e8vv-20dps7":["ACT-05-05","16xeiiy-f4l4gs","9ffju2-asybhy","9ffju2-asybhy","lc8j9-1yh5qhr",3,""],
 "e0idt8-wywhhc":["ACT-05-06","11z4ztz-1l78yzj","9ffju2-asybhy","9ffju2-asybhy","181l0ts-xg6n5y",32,""],
 "sunjui-co5cq2":["IF-05-07","1nkmag3-kq4ik5","9ffju2-asybhy","1wcsfuk-1po2p6a","d0p1v1-3vcf4d",8,""],
 "e0innt-uzh6h5":["ACT-05-07","lyup8m-n1mewu","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","3t21-1x3o5rv",33,""],
 "sunt7t-146cn6n":["IF-05-08","16b1u70-1pw22oq","1wcsfuk-1po2p6a","9ffju2-asybhy","6hc13k-1qc6do4",12,""],
 "1kh4new-eu48ee":["ACT-05-22","1agz71b-17iy0br","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",34,""],
 "1kh4deb-1uemgh5":["ACT-05-23","1w1x86z-1tyfipt","9ffju2-asybhy","9ffju2-asybhy","op356w-szcly4",35,""],
 "sv4pk6-8senam":["IF-05-09","1bbrpjm-89w4nu","9ffju2-asybhy","1wcu49f-1gl02qb","1xrsovj-1r3k9a5",12,""],
 "1r197jo-chis56":["ACT-05-16","19845e3-17fbjzn","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",28,""],
 "1wplec7-dtncwd":["IF-05-16","1v5v6a2-1hytkgi","1wcu49f-1gl02qb","1wcw9cq-maoq8g","1v5scoc-ll5oiy",26,""],
 "suim7v-so9g25":["IF-05-10","kfx2d8-zbhr6","1wcu49f-1gl02qb","9ffju2-asybhy","lsfj9u-11yt5zs",6,""],
 "e0gviq-1ykxcnu":["ACT-05-08","rylihv-v89pwt","9ffju2-asybhy","9ffju2-asybhy","15a62yf-11grn81",36,""],
 "suit8r-1jj74on":["IF-05-12","kiwjvz-1gp5h1z","9ffju2-asybhy","1wcu49f-1gl02qb","xuhgar-d9x4yr",12,""],
 "e0bpje-19qu84":["ACT-05-09","16jbl1x-1i5w05z","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",2,""],
 "e0iti7-ri1i7b":["ACT-05-10","1asl4i3-1llx9qb","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","a43o86-6mg706",37,""],
 "sunc1s-1203tr0":["IF-05-11","tkvqud-fpo6tn","1wcsfuk-1po2p6a","9ffju2-asybhy","1ozehix-vmmfdl",12,""],
 "1kh5481-1n3mrmx":["ACT-05-24","1hi8q08-qb23ie","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",10,""],
 "po011f-1i6d6xp":["ACT-05-33","1pz3czk-t0yc9q","9ffju2-asybhy","9ffju2-asybhy","op356w-szcly4",19,""],
 "sunjxj-v96p9b":["IF-05-13","12zdnev-1nmkbqz","9ffju2-asybhy","1wcu49f-1gl02qb","1onfa89-10y3u89",12,""],
 "kpk7ri-1toz2k2":["ACT-05-25","kqamfd-1qlqz6v","9ffju2-asybhy","9ffju2-asybhy","1qxgw5g-gsa1jm",24,""],
 "sun5hr-1pmv365":["IF-05-02","oyg95t-1i8lv1r","9ffju2-asybhy","1wcsfuk-1po2p6a","1yztge9-1edpe8p",6,""],
 "po5d24-94b44a":["ACT-05-35","1rl18k9-14giih3","9ffju2-asybhy","9ffju2-asybhy","rjzlmw-1ltmps4",2,""],
 "e0ec2h-yzzgd7":["ACT-05-02","c6yyks-1jl31li","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","gdvb9u-xr4suo",2,""],
 "e0bn85-1ihp0mh":["ACT-05-03","yrnv72-1vjpd3e","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","gyxz3r-feyau5",3,""],
 "suipit-xbn5it":["IF-05-03","1en4w2p-138ny1v","1wcsfuk-1po2p6a","9ffju2-asybhy","vcvedt-aw8whb",9,""],
 "1kh4kyy-9eekmg":["ACT-05-19","p1n2o2-oaum1g","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",10,""],
 "e0ikee-er5hgu":["ACT-05-04","c3c8zo-1ai13v2","9ffju2-asybhy","9ffju2-asybhy","op356w-szcly4",38,""],
 "e0gf6b-1x8mld5":["ACT-05-11","14r8zxs-10wkj3w","9ffju2-asybhy","9ffju2-asybhy","15a62yf-11grn81",2,""],
 "t6xjmy-1filzgi":["ACT-05-27","kc23uq-1doepc8","9ffju2-asybhy","9ffju2-asybhy","1slfpy5-1x9nx1n",29,""],
 "po643m-f6mji6":["ACT-05-32","mdcao9-1dowfsn","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",24,""],
 "e0drdn-1ql0qi1":["ACT-05-12","1k0z9ql-6emr0j","9ffju2-asybhy","9ffju2-asybhy","xi4oj4-19okhpk",24,""],
 "po08k7-1uzduxv":["ACT-05-34","hz9u30-1m1o73w","9ffju2-asybhy","9ffju2-asybhy","nbouf7-9vlfxr",29,""],
 "sun9wl-1bsb2r3":["IF-05-04","st9ud7-1t85x99","9ffju2-asybhy","1wcsfuk-1po2p6a","kvs4m7-1trzq9x",6,""],
 "e0j3i6-1v7bv6m":["ACT-05-13","11meklu-5we268","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","a43o86-6mg706",3,""],
 "suj0bo-1c7vzy4":["IF-05-05","1pkja22-11qw20c","1wcsfuk-1po2p6a","9ffju2-asybhy","vq7sld-1e2rssj",8,""],
 "1kh4kwj-793zg5":["ACT-05-20","qybjub-9zdszv","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",27,""],
 "1kh78sj-lvp16j":["ACT-05-21","1d2dj6f-5lybat","9ffju2-asybhy","9ffju2-asybhy","op356w-szcly4",30,""],
 "sukvji-1k6nbk0":["IF-05-06","h8jzak-u569f0","9ffju2-asybhy","1wcu49f-1gl02qb","18z326v-sqecr",15,""],
 "e0eiah-1wunah5":["ACT-05-14","16o5bpp-16p0xpr","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",2,""],
 "t9g9f9-1pbhmkh":["ACT-06-21","qg12ac-1bc7ptm","9ffju2-asybhy","9ffju2-asybhy","8lv20f-75drpl",3,""],
 "p23yqs-1n7gl20":["ACT-08-90","1r8nxux-4x5vu7","9ffju2-asybhy","9ffju2-asybhy","5my71h-1r3zgp1",39,"提供航空器接地或离地状态"],
 "ocvdcz-zsh6yb":["IF-06-01","3xl9w0-1djpq4e","9ffju2-asybhy","1wcuj5q-fg88go","rc56pb-e23iad",12,""],
 "4ab73z-19y8fbh":["ACT-06-01","ulqz0y-13oyavs","1wcuj5q-fg88go","1wcuj5q-fg88go","1jb8pv3-gfxvh",3,""],
 "4a2zs9-1drd7w7":["ACT-06-02","9to9zj-i2byzh","1wcuj5q-fg88go","1wcuj5q-fg88go","j39l8p-30utjv",3,""],
 "4a6i3p-bbve59":["ACT-06-03","12gt3q7-1kgc3qr","1wcuj5q-fg88go","1wcuj5q-fg88go","1jb8pv3-gfxvh",40,""],
 "4aaz3g-8thkdi":["ACT-06-04","fiozni-pb9i00","1wcuj5q-fg88go","1wcuj5q-fg88go","1jb8pv3-gfxvh",11,""],
 "8trle0-py06h0":["ACT-06-17","13crikv-19mnps7","1wcuj5q-fg88go","1wcuj5q-fg88go","1jb8pv3-gfxvh",41,""],
 "1wplueu-1j0jctm":["IF-06-12","uh4zud-1wya5bj","1wcuj5q-fg88go","9ffju2-asybhy","12i8v2u-1af498k",42,""],
 "pnzwor-1h4rtoh":["ACT-06-28","5yxvi7-1bfootf","9ffju2-asybhy","9ffju2-asybhy","8lv20f-75drpl",43,"舱门机构在地勤操作下解锁并开启"],
 "az5pog-pwmpks":["ACT-06-05","hiq73c-1adwj3q","1wcuj5q-fg88go","1wcvi4y-1oiqt0u","c6al0h-15zui19",44,""],
 "8tq247-1qur9ql":["ACT-06-19","rylnf9-bbj72d","1wcvi4y-1oiqt0u","1wcvi4y-1oiqt0u","1it6qh9-hv2yxf",45,""],
 "xantia-z4op9m":["IF-06-11","1c0z5t3-y9wjuz","1wcvi4y-1oiqt0u","9ffju2-asybhy","1lt9hi3-10sf3xj",42,""],
 "t6ygas-1s13sy8":["ACT-06-22","15nbtcl-1c3eqjx","9ffju2-asybhy","9ffju2-asybhy","9msp71-1bjaqrf",45,""],
 "1wplhsk-yd5ey":["IF-06-16","1xr7333-1uotn73","9ffju2-asybhy","1wcvi4y-1oiqt0u","bimupg-1ork2l0",42,""],
 "t702y5-e9uiqd":["ACT-06-23","10simfq-v3yhx6","9ffju2-asybhy","9ffju2-asybhy","8lv20f-75drpl",46,""],
 "8ttere-oqlfx6":["ACT-06-18","1jx0lyy-b2q6jy","1wcvi4y-1oiqt0u","1wcvi4y-1oiqt0u","waq5g7-1fr0pon",47,"通过正常出入通道进入乘员舱"],
 "6zapw2-bx0jmk":["IF-06-07","x47so6-w50fjm","1wcvi4y-1oiqt0u","9ffju2-asybhy","1q27mw0-1egmb2c",48,""],
 "t9nos9-1xt5sfv":["ACT-06-24","1pm1ln2-133bxcg","9ffju2-asybhy","9ffju2-asybhy","1w5ptu5-1nwvxar",49,""],
 "1oimu83-1oehdez":["ACT-06-32","1emqe3f-1kr1kbf","9ffju2-asybhy","9ffju2-asybhy","15m4wj6-1e7dh3e",24,""],
 "14nqkq-681cuo":["IF-06-17","7pkht7-1lff479","9ffju2-asybhy","1wcvi4y-1oiqt0u","zwsrf7-uq2asl",6,""],
 "1oht3fa-ek52pi":["ACT-06-33","1biqxw5-1sptrad","1wcvi4y-1oiqt0u","1wcvi4y-1oiqt0u","4t7s5u-oy68ts",24,""],
 "6zf0hq-1gdr2v0":["IF-06-08","f8zk57-1bsximj","1wcvi4y-1oiqt0u","9ffju2-asybhy","1diaviv-pzy03t",50,""],
 "t9fw3y-19pa2tc":["ACT-06-25","13ngkmo-1pm69ou","9ffju2-asybhy","9ffju2-asybhy","136znzv-1yq0idl",51,""],
 "4aapb9-11pqvln":["ACT-06-06","j876ey-1w4ycd4","1wcuj5q-fg88go","1wcvi4y-1oiqt0u","1mvqk6j-1yzoi61",44,""],
 "az4105-liz27h":["ACT-06-07","gih19g-1i1thgk","1wcuj5q-fg88go","1wcvi4y-1oiqt0u","1sx3s6b-emhvh1",52,""],
 "4a8tfi-ybaiyq":["ACT-06-08","1hrwzap-3iefxn","1wcvi4y-1oiqt0u","1wcvi4y-1oiqt0u","1mvqk6j-1yzoi61",53,"按座位编号就座"],
 "1u6vhm2-1737kh2":["IF-06-09","18vk5tb-2cw5l1","1wcvi4y-1oiqt0u","9ffju2-asybhy","1fkj4y9-1wz9q4x",42,""],
 "po1ake-1kz5jn6":["ACT-06-30","jsqwn-1j4f4zd","9ffju2-asybhy","9ffju2-asybhy","hprtpn-1o8lhvp",49,""],
 "4aax4i-fqaai6":["ACT-06-09","13b4eiz-3ocj7r","1wcvi4y-1oiqt0u","1wcvi4y-1oiqt0u","1mvqk6j-1yzoi61",54,"系紧约束装置"],
 "1wpmy6k-1a3dqe0":["IF-06-13","fym01x-9bkpkx","1wcvi4y-1oiqt0u","9ffju2-asybhy","ucvrb-dsygrv",42,""],
 "po0tbx-rfmcd9":["ACT-06-31","1e74u5d-49g05p","9ffju2-asybhy","9ffju2-asybhy","hprtpn-1o8lhvp",55,"约束装置在乘员操作下扣紧"],
 "1u62krk-16ufxqy":["IF-06-10","16dlmnh-1cr31tv","1wcr2r2-p34s2m","9ffju2-asybhy","4kavum-13zccjc",56,""],
 "po6xs6-tdjhvu":["ACT-06-27","a6m5zo-jidgm8","9ffju2-asybhy","9ffju2-asybhy","1s6o36a-1bqccua",11,""],
 "1wpmcx4-1hxn2su":["IF-06-14","yd95t7-7tanz","9ffju2-asybhy","1wcvi4y-1oiqt0u","lw7uds-10969le",56,""],
 "f2nkw-1fen6xq":["ACT-06-10","59qf83-1rjhzpn","1wcvi4y-1oiqt0u","1wcvi4y-1oiqt0u","1o695ki-qjldv8",57,""],
 "4a5isc-1ijjjh0":["ACT-06-11","wuf85m-a8ievg","1wcuj5q-fg88go","1wcuj5q-fg88go","1mvqk6j-1yzoi61",58,""],
 "z7fz5d-1d3xpnf":["ACT-06-12","18us3ot-2pe4jb","1wcuj5q-fg88go","1wcuj5q-fg88go","10q1f4j-1u5a71v",3,""],
 "4aaty5-ovfoyx":["ACT-06-13","17q94go-msyr6u","1wcuj5q-fg88go","1wcuj5q-fg88go","1mvqk6j-1yzoi61",49,""],
 "z7dhwr-1irv7e5":["ACT-06-14","5yv3ng-1qhjlwk","1wcuj5q-fg88go","1wcuj5q-fg88go","1unsy7v-gk92kl",51,""],
 "4a323z-34wwel":["ACT-06-15","43urza-ctcu42","9ffju2-asybhy","9ffju2-asybhy","zotydj-1twvser",59,""],
 "od12v3-vqst3v":["IF-06-02","1hrjt2o-nlyy88","9ffju2-asybhy","1wcvi4y-1oiqt0u","1jgrdvi-1xnooo",12,""],
 "1oioqha-13wimgs":["ACT-06-34","bjc3ad-1ghyel7","1wcvi4y-1oiqt0u","1wcvi4y-1oiqt0u","l8nqfb-1lrmgr7",3,""],
 "ocrlzo-hplieg":["IF-06-03","w102tk-1b6s1hq","1wcvi4y-1oiqt0u","9ffju2-asybhy","tm1ukz-1mqryzn",8,""],
 "t9l3zy-1voy1c4":["ACT-06-26","1jqf5a6-1kdhqg2","9ffju2-asybhy","9ffju2-asybhy","zotydj-1twvser",30,""],
 "ocwe56-1itjye2":["IF-06-04","q19g2b-1q8y4zv","9ffju2-asybhy","1wcvi4y-1oiqt0u","1rarv9e-q5q57w",8,""],
 "ocurwt-4kb3j7":["IF-06-05","vlp6s8-42amlu","1wcvi4y-1oiqt0u","9ffju2-asybhy","126wq3d-1txhhhf",8,""],
 "1cr5x9h-1nwgeof":["ACT-07-12","1674q82-un3b6s","1wcuj5q-fg88go","1wcuj5q-fg88go","1jb8pv3-gfxvh",60,""],
 "1cralxt-16opv1p":["ACT-07-13","c4ar47-5k5rtf","1wcuj5q-fg88go","1wcuj5q-fg88go","1jb8pv3-gfxvh",38,""],
 "1wqk1d5-ugx1xh":["IF-06-15","1jiqst9-17uh0ax","1wcuj5q-fg88go","9ffju2-asybhy","y951gh-s0au0v",42,""],
 "po0tqm-17hw6we":["ACT-06-29","ctw61j-4m3wmt","9ffju2-asybhy","9ffju2-asybhy","8lv20f-75drpl",61,"舱门机构在地勤操作下关闭并锁定"],
 "4a9mt1-18t5var":["ACT-06-16","1wo8t2t-gcf0nt","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","a43o86-6mg706",3,""],
 "ocvlxl-gjwmm7":["IF-06-06","1w92om4-1dcp05e","1wcsfuk-1po2p6a","9ffju2-asybhy","d4o4hl-nyyqjf",8,""],
 "1kh4dv9-jer2s5":["ACT-06-20","b6ox9h-9cl6w9","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",62,"操作界面接收起飞前就绪确认回执"],
 "12vt0wu-1hm47z0":["IF-07-01","3xl9w0-1djpq4e","9ffju2-asybhy","1wcuj5q-fg88go","5flr6n-9n1ybp",12,""],
 "1cr57gx-s1oo1d":["ACT-07-01","w3ybov-1oc5bux","1wcuj5q-fg88go","1wcuj5q-fg88go","3t21-1x3o5rv",3,""],
 "1crad8y-j3omlo":["ACT-07-02","3weux4-17f775w","1wcuj5q-fg88go","1wcuj5q-fg88go","3t21-1x3o5rv",3,""],
 "1wqkgsn-2p6l4l":["IF-07-08","uh4zud-1wya5bj","1wcuj5q-fg88go","9ffju2-asybhy","12i8v2u-1af498k",42,""],
 "1cr67w2-sgxj2k":["ACT-07-03","j7zvjh-1ay8zqt","1wcuj5q-fg88go","1wcvi4y-1oiqt0u","1jb8pv3-gfxvh",44,""],
 "1cr0t1f-u4d1kt":["ACT-07-04","fiki57-1ym3q15","1wcvi4y-1oiqt0u","1wcvi4y-1oiqt0u","1mvqk6j-1yzoi61",63,"解除约束"],
 "1wplfqb-j90n2v":["IF-07-09","txks66-19aeq3w","1wcvi4y-1oiqt0u","9ffju2-asybhy","i0z6gp-s1lxtt",42,""],
 "pnzbzz-jz4xl5":["ACT-07-19","6rf0m3-lazx1n","9ffju2-asybhy","9ffju2-asybhy","hprtpn-1o8lhvp",63,"约束装置在乘员操作下解除约束"],
 "po0fnb-yjzng7":["ACT-07-20","76qsy-1uydqdo","9ffju2-asybhy","9ffju2-asybhy","hprtpn-1o8lhvp",64,""],
 "12vva5u-1lpl5ay":["IF-07-02","1te8gp5-10aqnmn","9ffju2-asybhy","1wcvi4y-1oiqt0u","1r9d44c-1ujlidm",12,""],
 "1wpm01v-awvleb":["IF-07-10","1c0z5t3-y9wjuz","1wcvi4y-1oiqt0u","9ffju2-asybhy","1lt9hi3-10sf3xj",42,""],
 "1wqkydn-q6hc59":["IF-07-12","1xr7333-1uotn73","9ffju2-asybhy","1wcvi4y-1oiqt0u","bimupg-1ork2l0",42,""],
 "t9knng-1lhpqjc":["ACT-07-15","g9c1f3-1si3ie1","9ffju2-asybhy","9ffju2-asybhy","136znzv-1yq0idl",65,""],
 "t9k80e-14braus":["ACT-07-16","1wf7v9v-fnmmzl","9ffju2-asybhy","9ffju2-asybhy","hsjowd-ved723",46,""],
 "6zb6uo-lfxay8":["IF-07-06","x480fa-1tioj1u","9ffju2-asybhy","1wcvi4y-1oiqt0u","bl493x-1hpqlqz",48,""],
 "6zc6zo-1dulyyu":["IF-07-07","fvsyro-10nyu44","9ffju2-asybhy","1wcvi4y-1oiqt0u","1hp5elp-jqaeq5",50,""],
 "1cr0km9-qdgu8p":["ACT-07-05","t7rket-v2dawh","1wcvi4y-1oiqt0u","1wcvi4y-1oiqt0u","waq5g7-1fr0pon",66,"经正常出入通道离机并进入安全区"],
 "1cr5xnx-1q8sjlh":["ACT-07-06","152mub6-18onrno","1wcuj5q-fg88go","1wcuj5q-fg88go","3t21-1x3o5rv",3,""],
 "1craar1-1ikm3b5":["ACT-07-07","1w9eglc-g9lpz4","1wcuj5q-fg88go","1wcuj5q-fg88go","1unsy7v-gk92kl",67,""],
 "1crap6g-1unjeka":["ACT-07-08","19hi72u-tyxi1o","1wcuj5q-fg88go","1wcuj5q-fg88go","1unsy7v-gk92kl",51,""],
 "1cr5qwj-1m0ff5l":["ACT-07-09","1ghyiw6-17l29ja","1wcuj5q-fg88go","1wcuj5q-fg88go","1jb8pv3-gfxvh",68,""],
 "1cr4zrw-1xgfuqm":["ACT-07-10","1shmla8-v9r9sw","1wcuj5q-fg88go","1wcuj5q-fg88go","1unsy7v-gk92kl",51,""],
 "1cr9yae-z9j4i8":["ACT-07-11","1wkz5lq-zc7flw","1wcuj5q-fg88go","1wcuj5q-fg88go","1unsy7v-gk92kl",3,""],
 "12u96hd-199q8k9":["IF-07-03","rqxf6k-1wp9e90","1wcuj5q-fg88go","9ffju2-asybhy","1kwsy99-13df9cl",8,""],
 "t9fxk1-olc8t":["ACT-07-18","1b2vlby-7c1h88","9ffju2-asybhy","9ffju2-asybhy","1az37bz-djwznf",30,""],
 "1wpoaar-hkuegv":["IF-07-11","1jiqst9-17uh0ax","1wcuj5q-fg88go","9ffju2-asybhy","y951gh-s0au0v",42,""],
 "1cr9die-1h35ew0":["ACT-07-14","jfln9w-c33xim","9ffju2-asybhy","9ffju2-asybhy","1az37bz-djwznf",2,""],
 "12vv8aa-m97zis":["IF-07-04","1yfq1n9-obffvp","9ffju2-asybhy","1wcuj5q-fg88go","15lm5aj-1excxx7",15,""],
 "1cvca9g-1i86qyu":["ACT-08-01","3quiq-a8b6go","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","wgc50t-1tz0lw9",3,""],
 "17sqmdj-1428re3":["IF-08-01","1ihflsp-88bkcf","1wcsfuk-1po2p6a","9ffju2-asybhy","1lxvlm4-7bcgpw",9,""],
 "1kh5m0q-hox8ug":["ACT-08-65","iynlp6-a39o72","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",10,""],
 "1kh5ijn-vqus17":["ACT-08-66","tqdeqj-1ps8g0r","9ffju2-asybhy","9ffju2-asybhy","1wldvh9-1ppz3cr",69,""],
 "1cvcbln-f6qral":["ACT-08-02","15sibto-oddptq","9ffju2-asybhy","9ffju2-asybhy","dnbz6r-i8xfu1",70,"动力自检"],
 "kpkbhv-gadyql":["ACT-08-75","1yrymxk-1ggp9nk","9ffju2-asybhy","9ffju2-asybhy","65hqbv-18nwk69",71,""],
 "17sr1i2-unqwco":["IF-08-02","cwdee5-19qwgx9","9ffju2-asybhy","1wcsfuk-1po2p6a","12orzei-j1o68s",8,""],
 "17swg7n-lgmenb":["IF-08-03","tuc8bf-90k3f9","9ffju2-asybhy","1wcsfuk-1po2p6a","73q5vy-5zy3ks",8,""],
 "1cvct6f-18ehvwt":["ACT-08-03","14pzs4n-1ou1n35","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","ybkmsq-q03tic",72,""],
 "1cvat4l-1lgpo47":["ACT-08-04","15silro-18x6824","9ffju2-asybhy","9ffju2-asybhy","15l4tiw-1n9qpsq",73,""],
 "p1y1ct-1trp25b":["ACT-08-99","9xvr24-od3lig","9ffju2-asybhy","9ffju2-asybhy","awofqf-46zvpf",11,""],
 "kpnvy1-1eprjsj":["ACT-08-77","1or24g7-8j85n5","9ffju2-asybhy","9ffju2-asybhy","1mfqgt1-1qqfuyz",11,""],
 "17sqcuc-1oz9cny":["IF-08-04","1g5ys8d-1tlig1t","9ffju2-asybhy","1wcsfuk-1po2p6a","3bt0nx-1g2adx7",9,""],
 "17sqfr4-g6024e":["IF-08-05","75ft3t-6bpxkj","1wcsfuk-1po2p6a","9ffju2-asybhy","fqy2sc-2ctpf2",9,""],
 "1kh4ww6-13322cc":["ACT-08-67","aso5sq-cd5w8i","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",10,""],
 "p1yd0b-57y4a1":["ACT-08-96","1lqnw5-1dec6u1","9ffju2-asybhy","9ffju2-asybhy","20hegc-1f5i3ok",11,""],
 "104loms-1gkupyo":["ACT-08-26","12zrm2s-e0vpgq","9ffju2-asybhy","9ffju2-asybhy","15a62yf-11grn81",24,""],
 "p1ygx4-phw7p4":["ACT-08-93","11lpwhk-1658gwm","9ffju2-asybhy","9ffju2-asybhy","1482d3f-1knkd6p",11,""],
 "p1uyii-dyrt0g":["ACT-08-94","15og7a7-r6t2tb","9ffju2-asybhy","9ffju2-asybhy","171dg6x-y1mwhh",11,""],
 "p1xphp-12eznt7":["ACT-08-95","7r2tjx-atz3vj","9ffju2-asybhy","9ffju2-asybhy","ria3o3-11aiddl",24,""],
 "6rjoqr-9wf4c1":["ACT-08-39","1exzuwi-buzqhe","9ffju2-asybhy","9ffju2-asybhy","rko5we-cf5muo",74,""],
 "153ugnr-1uvq321":["ACT-08-76","1i7mnin-d4d8ov","9ffju2-asybhy","9ffju2-asybhy","17qnjql-175e0t",11,""],
 "104cfxu-k2sbhg":["ACT-08-27","5oe657-1saoi6l","9ffju2-asybhy","9ffju2-asybhy","99oyff-1atk0qx",11,""],
 "p22qh9-9f1o7p":["ACT-08-98","1yajb8z-1xnhnrz","9ffju2-asybhy","9ffju2-asybhy","o6dg3d-1fuid15",75,""],
 "ci7429-1fmxc2p":["IF-08-21","185scen-1ejr3bd","1wcsfuk-1po2p6a","9ffju2-asybhy","xms65g-q8ax0",9,""],
 "1kh6ti0-19kgsos":["ACT-08-70","18z1e6k-17dfo34","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",10,"操作界面传递一键起飞指令"],
 "104g2qi-1lk2k4c":["ACT-08-28","1h35pl-104uy9p","9ffju2-asybhy","9ffju2-asybhy","20hegc-1f5i3ok",76,"执行一键起飞"],
 "16vnnbe-1ry3gxy":["ACT-18-02","us6s1a-uy0ypi","9ffju2-asybhy","9ffju2-asybhy","1sgzirj-1elje1p",77,""],
 "fzuvi5-1ksyald":["IF-08-46","1o2ze24-of5ezg","9ffju2-asybhy","1wcrix1-1giypph","ixd9ty-s2m7ke",12,""],
 "pv0pq-1urh2i6":["ACT-08-84","f3kprl-1iu999l","9ffju2-asybhy","9ffju2-asybhy","1sgzirj-1elje1p",78,""],
 "fzsi3q-iyj2b2":["IF-08-47","1lyd7ch-1fk4dw5","9ffju2-asybhy","1wcu49f-1gl02qb","tc3jgl-mh1b4l",12,""],
 "q0tqe-1snbcfg":["ACT-08-85","1xk8d8n-3bx69f","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",79,""],
 "fzzo2w-1htfiqk":["IF-08-48","1uz7gnr-crn1pv","1wcu49f-1gl02qb","1wcsvvn-fzip7x","1ym85jf-rt4m03",12,""],
 "pw8j8-1v29tjk":["ACT-08-86","v2lkr4-1emdkf2","1wcsvvn-fzip7x","1wcsvvn-fzip7x","3t21-1x3o5rv",75,""],
 "p21pn6-18km0g4":["ACT-21-22","tmtzqe-1mogn3k","9ffju2-asybhy","9ffju2-asybhy","16bae6o-19c1ksm",80,""],
 "1mnita7-1v2av6v":["ACT-21-09","14orrmp-kh0a0r","9ffju2-asybhy","9ffju2-asybhy","jcvm9l-18z9fu1",81,""],
 "p1wfkd-ddqoc3":["ACT-21-24","f594n5-6d0k85","9ffju2-asybhy","9ffju2-asybhy","1e7wvwb-nkdla5",82,""],
 "p2431d-g2gi1n":["ACT-21-25","l7hsst-pgj7px","9ffju2-asybhy","9ffju2-asybhy","1yrbgyq-mrgbh2",83,""],
 "p1yjee-wkp73e":["ACT-21-26","1npr85m-f70j1g","9ffju2-asybhy","9ffju2-asybhy","3bawm7-kzp715",84,""],
 "p22w8p-aj7cm1":["ACT-08-97","wpkt3m-17npf6w","9ffju2-asybhy","9ffju2-asybhy","2y4mx-1g5hpwd",24,""],
 "p1t5jz-2ox1hh":["ACT-08-53","vw1ons-1yin13u","9ffju2-asybhy","9ffju2-asybhy","o019o1-1yjmsdx",85,"根据速度目标调节推力大小"],
 "104lb3l-171whnl":["ACT-08-31","1oj2k-t1z4cg","9ffju2-asybhy","9ffju2-asybhy","foxpev-1g5gd0h",86,"按航迹目标调节推力方向"],
 "8tqe09-16if2kj":["ACT-08-48","14frkjg-td1gc","9ffju2-asybhy","9ffju2-asybhy","1oyr5ly-neo0vw",87,""],
 "8tqjtt-jkkwvl":["ACT-08-49","80oxh8-1078l7k","9ffju2-asybhy","9ffju2-asybhy","17d7pe9-1cua3c9",88,"产生飞行所需推力"],
 "1cvb0a5-uj3q3f":["ACT-08-05","1sjsbg1-v28s7b","9ffju2-asybhy","9ffju2-asybhy","14rex9t-1crxznp",76,"起飞至悬停高度"],
 "kpn655-11nq7nn":["ACT-08-78","188lzkq-xhl29s","9ffju2-asybhy","9ffju2-asybhy","1ukdbw6-xci4wo",89,"显示起飞与离地状态"],
 "17svmes-1kiadkq":["IF-08-06","xi2xdc-p47dvs","9ffju2-asybhy","1wcsfuk-1po2p6a","gbhmdm-1jf7gmc",12,""],
 "po0ia5-1a09bpp":["ACT-21-28","12kzt70-zm7rxi","9ffju2-asybhy","9ffju2-asybhy","ixs8ne-1tp33k2",90,""],
 "8tqjpw-1hw99ae":["ACT-08-52","70i3om-j21i3u","9ffju2-asybhy","9ffju2-asybhy","erz49z-11hupn9",91,""],
 "1wqh1kb-d2ptqv":["IF-08-42","1slqmxj-17f0iaz","9ffju2-asybhy","1wcrix1-1giypph","9q9kjs-qh1484",6,""],
 "1cvctvg-1pv60ta":["ACT-08-06","ijsrhl-1qwbw5h","9ffju2-asybhy","9ffju2-asybhy","yoq2we-ma2f6e",92,"加速爬升至巡航"],
 "1u6utcr-1ri8tbv":["IF-08-30","1bja1oj-1numkih","1wcr2r2-p34s2m","9ffju2-asybhy","dbnmdk-xevbdk",93,""],
 "1ymoyy5-wjimpl":["ACT-08-38","1dckcco-15tbzdu","9ffju2-asybhy","9ffju2-asybhy","1ac17gb-10pe3dx",94,""],
 "1wqgsfy-1r0qzr2":["IF-08-36","4h1ien-xb0tz5","9ffju2-asybhy","1wcr2r2-p34s2m","r0w0vm-78r4sc",93,""],
 "xarjeq-1mnxeiq":["IF-08-32","11ek3fq-rp55vo","1wcr2r2-p34s2m","9ffju2-asybhy","dw0cyc-tz154y",95,""],
 "1ymolnh-vpf1gx":["ACT-08-37","wxstpf-1he13ph","9ffju2-asybhy","9ffju2-asybhy","7rc68x-q13s4j",96,""],
 "xaqh3g-8wxk2o":["IF-08-34","kfk7i1-8oxlmz","1wcr2r2-p34s2m","9ffju2-asybhy","1k85yc4-1wztxe8",97,""],
 "8toupf-kei8y5":["ACT-08-46","ak2mzg-ghmr8i","9ffju2-asybhy","9ffju2-asybhy","147f3bx-vfkbt7",11,""],
 "1u62g5w-1cdxcas":["IF-08-29","1buoplm-r4pd5g","1wcr2r2-p34s2m","9ffju2-asybhy","12a0e7i-1xdyrmk",93,""],
 "8toyhi-1edh7x4":["ACT-08-44","nf94id-ndt6ll","9ffju2-asybhy","9ffju2-asybhy","15n34ff-pxcgwb",98,""],
 "1wpm7c0-m22ete":["IF-08-35","6nkafq-1pxsw9m","9ffju2-asybhy","1wcr2r2-p34s2m","1issx3q-suet7i",93,""],
 "8tip3z-1be8s4n":["ACT-08-47","1bsq8wg-1xfr5f0","9ffju2-asybhy","9ffju2-asybhy","hprtpn-1o8lhvp",49,""],
 "1wpnu4a-bpkmuy":["IF-08-37","m6puy6-1tz21i4","9ffju2-asybhy","1wcvi4y-1oiqt0u","10oes5f-1p94cv",42,""],
 "1wqjn7j-1thcd45":["IF-08-41","1htws3g-mb4rfo","9ffju2-asybhy","1wcvi4y-1oiqt0u","cmiyj-hv1ojn",93,""],
 "xan4iy-jij2qq":["IF-08-31","kfsyro-13mfd32","1wcr2r2-p34s2m","9ffju2-asybhy","1w0hacy-1tpd1xa",99,""],
 "8tohwt-it7yo7":["ACT-08-45","1240ktr-1t8908n","9ffju2-asybhy","9ffju2-asybhy","m4qf37-3iwz3d",100,""],
 "1wqgxvi-1nk3qle":["IF-08-38","1mp860-1t26x2s","9ffju2-asybhy","1wcvi4y-1oiqt0u","r1vzpi-1qul2mg",99,""],
 "8tnhii-8njdjm":["ACT-08-51","n4qold-a72xjp","1wcvi4y-1oiqt0u","1wcvi4y-1oiqt0u","160nqvv-1xhi249",101,"使用舱内语音通信与其他乘员交谈"],
 "1wplndu-1kg0xgi":["IF-08-39","6v3p4z-mfhnit","1wcvi4y-1oiqt0u","9ffju2-asybhy","1w0bcyy-5o7m80",102,""],
 "t9kt1z-1r5ryd5":["ACT-08-89","ldaeqh-k3ljfz","9ffju2-asybhy","9ffju2-asybhy","yzu6fv-jnygsh",100,""],
 "1wqhezj-1r3en4h":["IF-08-40","1ti7p4d-86l695","9ffju2-asybhy","1wcvi4y-1oiqt0u","1uak3e1-lf6p1t",102,""],
 "1ympfev-1cmx8ox":["ACT-08-36","1dben92-1v2ojg2","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","a43o86-6mg706",96,""],
 "1wd0c64-76i636":["IF-08-28","1nm5knd-1jpw7vp","1wcsfuk-1po2p6a","9ffju2-asybhy","ojry45-1jmg5rt",12,""],
 "1kh4j09-1dd8c4l":["ACT-08-74","1mojwl5-7ai2f5","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",10,""],
 "8tp3ee-162sbfi":["ACT-08-50","1ej2y2i-1r5v7t4","9ffju2-asybhy","9ffju2-asybhy","ot79mx-1a8o7tj",96,""],
 "kpmhyb-ljcv71":["ACT-08-79","18lf5u5-1g0jyf9","9ffju2-asybhy","9ffju2-asybhy","12iefmm-1v0crly",89,""],
 "17svlth-1op3q1f":["IF-08-07","1wfzd1k-vebmr0","9ffju2-asybhy","1wcsfuk-1po2p6a","1bsupy0-16unnus",12,""],
 "1cvd94l-1anppx9":["ACT-08-07","81tflt-1afpt53","9ffju2-asybhy","9ffju2-asybhy","1u8ccrl-l4yl5z",103,""],
 "1q0qrqy-1waj6qo":["ACT-09-23","dgjeyg-x22y3c","9ffju2-asybhy","9ffju2-asybhy","h1it5a-nyl9q2",104,""],
 "pnykro-1l299f8":["ACT-09-20","1ovz9ck-hn64dk","9ffju2-asybhy","9ffju2-asybhy","1912zdx-2aypm9",105,""],
 "6rlycc-1pndog2":["ACT-08-43","19svbz6-1gr927c","9ffju2-asybhy","9ffju2-asybhy","qhd1cl-zkja71",32,""],
 "cib9w3-wezxmv":["IF-08-23","wk9w77-hsw1f1","9ffju2-asybhy","1wcsfuk-1po2p6a","1dsfnvf-1fysudv",106,""],
 "ofhl3f-16g6cb7":["ACT-08-61","19e0wa9-9q2r27","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","a43o86-6mg706",107,"选择抑制避障悬停"],
 "cibqg1-1wzkxmd":["IF-08-24","1mhyxrm-14bnery","1wcsfuk-1po2p6a","9ffju2-asybhy","14dvw91-3uq2m1",9,""],
 "ofhw5d-aq6q4v":["ACT-08-62","thmhhk-q61eke","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",11,"向自动飞行导引传递抑制避障悬停指令"],
 "104bdds-7pdrtc":["ACT-08-32","nwhl5w-1qfn2j4","9ffju2-asybhy","9ffju2-asybhy","kaqjxu-ddrn9u",108,"停止响应避障悬停请求"],
 "offvh8-1pt4pws":["ACT-08-63","1br5r2u-1kkz88","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","a43o86-6mg706",109,"选择解除避障悬停抑制"],
 "ci7qvt-1lisaan":["IF-08-25","rfc0wl-1pmoj4x","1wcsfuk-1po2p6a","9ffju2-asybhy","msmndj-t7q0rj",9,""],
 "ofilid-eu5jtd":["ACT-08-64","yjgj3j-1e5eosx","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",11,"向自动飞行导引传递解除避障悬停抑制指令"],
 "104m94a-1p3h6aw":["ACT-08-33","jszdt4-1e8843u","9ffju2-asybhy","9ffju2-asybhy","kaqjxu-ddrn9u",110,"恢复对避障悬停请求的响应"],
 "p1ur0c-teifxk":["ACT-08-92","124clbt-k1ekf","9ffju2-asybhy","9ffju2-asybhy","v50bvv-1yccbdv",111,""],
 "16auuhh-zz06qr":["ACT-09-07","ffjfqp-1dq6tsf","9ffju2-asybhy","9ffju2-asybhy","v50bvv-1yccbdv",112,""],
 "3p8fh-7rzyyr":["ACT-08-57","1e4xewe-12f8mmy","9ffju2-asybhy","9ffju2-asybhy","1382m1c-1cel6vu",24,""],
 "3hwpx-1jfr5xx":["ACT-08-58","kdw1mq-l7tdl6","9ffju2-asybhy","9ffju2-asybhy","rtvlyr-v8832x",24,""],
 "vs68d1-1g776nz":["ACT-17-02","8zfpsp-wpyqzz","9ffju2-asybhy","9ffju2-asybhy","1hylgfy-ufdw2m",113,""],
 "3i1q0-1wkmn0e":["ACT-08-59","8mt6m-1xsx2fg","9ffju2-asybhy","9ffju2-asybhy","1m0kp9w-13d84ke",32,""],
 "1s30pl6-1c6oliu":["IF-08-44","v3g327-1vrr9jn","9ffju2-asybhy","1wcsfuk-1po2p6a","1fzn60z-1c8d367",106,""],
 "3hcfq-1l6v44e":["ACT-08-60","9o9cja-sve08c","9ffju2-asybhy","9ffju2-asybhy","1pubk97-7t1lsv",3,"根据越界状态检查自动飞行模式是否启用"],
 "1cvcdfr-rkg7y1":["ACT-08-13","1xkymht-17u065z","9ffju2-asybhy","9ffju2-asybhy","wglvjv-1s5oywt",114,"退出自动飞行模式"],
 "kpjp4y-nxpkdw":["ACT-08-83","5je5so-1dcc48o","9ffju2-asybhy","9ffju2-asybhy","bm4pvk-15699ic",11,""],
 "17squ1n-16h5t5p":["IF-08-12","1nsxgw1-xev0o7","9ffju2-asybhy","1wcsfuk-1po2p6a","6hqtdm-1p0kmcy",12,""],
 "kdbtv3-nopaop":["ACT-17-25","1mhh22f-1g07mbh","9ffju2-asybhy","9ffju2-asybhy","jh64gx-bz9inp",113,""],
 "1az8w9u-7h0yfm":["IF-08-49","1tnhg8s-c84ck2","9ffju2-asybhy","1wcsfuk-1po2p6a","1lkjtm2-1oh17ki",106,""],
 "p1xzne-4b5jkq":["ACT-11-20","nirbrt-143owdp","9ffju2-asybhy","9ffju2-asybhy","1o1hhcj-1htil15",115,"提供当前自动飞行模式状态"],
 "kdarwj-1a2vjd":["ACT-09-24","1vhde50-1vjoyni","9ffju2-asybhy","9ffju2-asybhy","jzcf5z-cfujdd",116,""],
 "kpo5ea-mmsrqo":["ACT-08-80","1glfa9l-1qdewx","9ffju2-asybhy","9ffju2-asybhy","1bt2d8j-htk04f",24,""],
 "17sqlm0-1b12luq":["IF-08-08","10ofz4j-mte8k1","9ffju2-asybhy","1wcsfuk-1po2p6a","o0dvy0-82pesa",6,""],
 "1cvbyub-1559z3v":["ACT-08-09","s6mffb-oh6db9","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","ybkmsq-q03tic",115,""],
 "1kh9hij-kp8rul":["ACT-11-12","11khwtf-b09ijj","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","a43o86-6mg706",117,""],
 "1rinqga-l1bv3u":["IF-08-45","1ibxayg-1oqzv50","1wcsfuk-1po2p6a","9ffju2-asybhy","7i2wab-1h24wlf",12,""],
 "1kh6sya-mvb2lu":["ACT-11-13","1rq7sev-d6tovh","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",118,""],
 "1kh5cl4-1v23v1q":["ACT-11-14","1umb7qu-yi8pwu","9ffju2-asybhy","9ffju2-asybhy","3dtfz1-1c4jsnb",119,"接收着陆请求并判断是否需要紧急着陆"],
 "17sy7ox-l7vyjv":["IF-08-11","1it0jb6-nz6uvs","1wcsfuk-1po2p6a","9ffju2-asybhy","63yex2-1dcxtk8",9,""],
 "1kh769l-u1szpt":["ACT-08-68","1ff1v5t-1jcy8hp","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",10,""],
 "po0a3f-lxkx51":["ACT-09-21","1obqj4q-ulmbwe","9ffju2-asybhy","9ffju2-asybhy","20hegc-1f5i3ok",19,""],
 "1ptney6-jtsui0":["ACT-08-08","larbnn-1mc924l","9ffju2-asybhy","9ffju2-asybhy","1ko6f8y-c3wd9m",120,""],
 "p2fmpq-1osy6yi":["ACT-08-54","lspcd3-o15l65","9ffju2-asybhy","9ffju2-asybhy","1ewep1m-15qg9bq",103,""],
 "kpqo7w-d2hhca":["ACT-08-88","zj4fv6-1qpl6py","9ffju2-asybhy","9ffju2-asybhy","11xlj21-7h6uml",121,""],
 "kv1ztm-1gk8nho":["IF-08-43","ryxkvj-hjsh23","9ffju2-asybhy","1wcsfuk-1po2p6a","1iwkj9s-iig4go",12,""],
 "p2867m-1b536ho":["ACT-08-55","1e7ardo-d8rde","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","ybkmsq-q03tic",121,""],
 "1cv2did-1h3yf09":["ACT-08-10","w6emfg-hvr2je","9ffju2-asybhy","9ffju2-asybhy","1sq550c-1yvhn32",92,"跟踪航路点"],
 "kpo9jh-fogg5h":["ACT-08-81","5fwz2t-1ayq6y1","9ffju2-asybhy","9ffju2-asybhy","12iefmm-1v0crly",24,""],
 "17sy7j0-1o19n2i":["IF-08-09","aw8rcv-c799jd","9ffju2-asybhy","1wcsfuk-1po2p6a","1ckl37o-a1vw98",6,""],
 "1cv2kb7-tb5lbd":["ACT-08-11","19j9l7d-ljrflz","9ffju2-asybhy","9ffju2-asybhy","1oyr5ly-neo0vw",122,""],
 "1ptpnsi-100g1kc":["ACT-08-12","boqdz2-1r2tm92","9ffju2-asybhy","9ffju2-asybhy","48qptw-1a9izhc",2,""],
 "kpjjvo-1sh367a":["ACT-08-82","18xl05k-hww5gg","9ffju2-asybhy","9ffju2-asybhy","1hm35fx-16uj6ct",123,""],
 "17sy9py-rozjl2":["IF-08-10","1l2aftu-2ilfko","9ffju2-asybhy","1wcsfuk-1po2p6a","bkmgw4-s8s74c",124,""],
 "1cv36xt-1omdvip":["ACT-08-14","1wab37d-1wshahr","9ffju2-asybhy","9ffju2-asybhy","2y4mx-1g5hpwd",24,"抵达末航路点"],
 "17sx90n-o1b0vh":["IF-08-13","umc3o7-139qor1","9ffju2-asybhy","1wcsfuk-1po2p6a","x9qr41-ykdlfv",12,""],
 "6rlpcv-vq7a2h":["ACT-08-40","1mzfbqp-13f7co7","9ffju2-asybhy","9ffju2-asybhy","qhd1cl-zkja71",32,""],
 "17sy62g-13slbok":["IF-08-14","11y2sgg-rugjc6","9ffju2-asybhy","1wcsfuk-1po2p6a","1f5gro3-bru8ox",106,""],
 "104d7ik-1nz1myk":["ACT-08-29","12wetsp-1ks6ffn","9ffju2-asybhy","9ffju2-asybhy","1o2siml-6pyayv",125,"悬停等待"],
 "cibclf-9a1uy9":["IF-08-22","idiqog-o7z96k","1wcsfuk-1po2p6a","9ffju2-asybhy","1w085xk-14om1yo",9,""],
 "1kh4gdh-8kvt8t":["ACT-08-71","te7nv7-1ob2gft","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",10,"操作界面传递继续飞行指令"],
 "104lkcx-opivqv":["ACT-08-30","11w4yyl-1uqsv1f","9ffju2-asybhy","9ffju2-asybhy","kaqjxu-ddrn9u",92,"继续飞行"],
 "ci6pvf-14ih5h9":["IF-08-26","2m0aae-w3nopa","1wcsfuk-1po2p6a","9ffju2-asybhy","1l4jg6a-1l7xe2",9,""],
 "1kh741v-1s4o1h7":["ACT-08-72","1clb1p1-bf2ldn","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",10,""],
 "104ba0l-19iqi8v":["ACT-08-34","1gyzjk-utxcpm","9ffju2-asybhy","9ffju2-asybhy","20hegc-1f5i3ok",126,"执行一键降落"],
 "1cvd5ni-h1g3lw":["ACT-08-15","1vo8582-1sjh29g","9ffju2-asybhy","9ffju2-asybhy","yoq2we-ma2f6e",127,"在进近阶段减速下降"],
 "1cvcmsy-19gmej2":["ACT-08-16","9jh25h-1mf4kkv","9ffju2-asybhy","9ffju2-asybhy","12x9fki-1b9em7o",128,"对准着陆点"],
 "1cvb0lz-1trf5jt":["ACT-08-17","vuuvg9-11zw84h","9ffju2-asybhy","9ffju2-asybhy","1o2siml-6pyayv",127,"下降至悬停点"],
 "1pu3is4-1fnnynk":["ACT-08-18","vsa8pb-y6z1sr","9ffju2-asybhy","9ffju2-asybhy","1o2siml-6pyayv",126,"下降至着陆点"],
 "17sxy2j-17qb33v":["IF-08-15","t1dftq-1mofica","9ffju2-asybhy","1wcsfuk-1po2p6a","18isknq-cb27ks",12,""],
 "6rjm1f-93lvzz":["ACT-08-41","1qz6rp0-7cz9v8","9ffju2-asybhy","9ffju2-asybhy","1q0e5kx-1e7j9iv",32,""],
 "17squaz-1mvy2s7":["IF-08-16","1uhylf9-1ibxkvj","9ffju2-asybhy","1wcsfuk-1po2p6a","og97h7-9za095",106,""],
 "1cvbr8z-stisyd":["ACT-08-19","hltsen-1259dhx","9ffju2-asybhy","9ffju2-asybhy","12x9fki-1b9em7o",128,"修正着陆偏差"],
 "17sseuj-7l1k5r":["IF-08-17","145b9b9-15lhm3h","9ffju2-asybhy","1wcsfuk-1po2p6a","1cbc9er-6yhroz",12,""],
 "1cvayoe-1jawcou":["ACT-08-20","2vclv-1hgpi8b","9ffju2-asybhy","9ffju2-asybhy","1o2siml-6pyayv",129,"触地"],
 "xaob3r-ssmt7f":["IF-08-33","18rgfkp-1otlo7l","1wcum02-wxviye","9ffju2-asybhy","1hb9l5p-12zh9yd",42,""],
 "15w1uk0-50x25o":["ACT-08-21","1sps4wi-2lay3g","9ffju2-asybhy","9ffju2-asybhy","141ogwb-9ns7jz",130,""],
 "17sym7v-1s1lx2p":["IF-08-18","1b10h31-1vbj0oh","1wcsfuk-1po2p6a","9ffju2-asybhy","iy7ntk-10oe6iu",9,""],
 "1kh6lao-1d13m0k":["ACT-08-69","9hxv5q-15rfw","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",10,""],
 "1cvaw93-2a9c07":["ACT-08-22","1618vgw-1xauwzi","9ffju2-asybhy","9ffju2-asybhy","1sid3qf-1xnc1y5",131,""],
 "kprfdm-7eose6":["ACT-08-87","16o2fnf-1job64d","9ffju2-asybhy","9ffju2-asybhy","65hqbv-18nwk69",11,""],
 "17sxrj3-3ie0e7":["IF-08-19","1dqpixd-jn9kq5","9ffju2-asybhy","1wcsfuk-1po2p6a","2gv4zx-jd3yul",12,""],
 "1cv44xr-1xci8yz":["ACT-08-23","1l1criy-whof88","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","ybkmsq-q03tic",3,""],
 "ci5oxz-binhn1":["IF-08-27","1iwmexg-15p420a","1wcsfuk-1po2p6a","9ffju2-asybhy","abcjga-ppjmbm",9,""],
 "1kh6qtr-ofhvoz":["ACT-08-73","wyu8qr-5r6k9v","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",11,""],
 "104el8g-wpens2":["ACT-08-35","gvx82-1jfafnm","9ffju2-asybhy","9ffju2-asybhy","1jc360p-11rq8sf",132,""],
 "1cvklfg-xkv4yi":["ACT-08-24","1d3c22p-ivyuep","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","1drzlzz-ywqt0j",2,""],
 "p1utjw-1gr1tzi":["ACT-32-17","3xqm88-kn7zie","9ffju2-asybhy","9ffju2-asybhy","f6nkml-1ahpyvh",2,""],
 "6rl5bt-rzlbsv":["ACT-08-42","1wrls3w-8qgphy","9ffju2-asybhy","9ffju2-asybhy","1dv14p1-11a07xb",24,""],
 "17sso5b-1t3w4mz":["IF-08-20","11u74am-1a94cpw","9ffju2-asybhy","1wcu49f-1gl02qb","976cas-1x45qii",6,""],
 "1cv2p1t-2lqg5j":["ACT-08-25","16o60jw-d4ur1g","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",2,""],
 "16ax54j-b11asn":["ACT-09-01","e0gn9v-24ujwt","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","u8f2af-1167z3l",133,""],
 "16aq0pr-upnuuf":["ACT-09-02","e07n7k-1qusee6","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","u8f2af-1167z3l",133,""],
 "3y644l-1s6b4rd":["IF-09-01","1it0jb6-nz6uvs","1wcsfuk-1po2p6a","9ffju2-asybhy","63yex2-1dcxtk8",9,""],
 "3y7mbd-kjdw1r":["IF-09-02","gf5v1d-281nht","9ffju2-asybhy","1wcsfuk-1po2p6a","1rkq3cn-12rs77",12,""],
 "t9kggx-11hyigh":["ACT-09-18","h0tomp-r6il9x","9ffju2-asybhy","9ffju2-asybhy","1hylgfy-ufdw2m",134,""],
 "3y5p8j-56zgxl":["IF-09-07","fu14me-1man4s6","9ffju2-asybhy","1wcsfuk-1po2p6a","1akxui1-1k5ol01",106,""],
 "16aqu4k-qqj64o":["ACT-09-05","53gm0m-14a73lc","9ffju2-asybhy","9ffju2-asybhy","f6nkml-1ahpyvh",7,""],
 "1s2x118-pg8chc":["IF-09-12","v3g327-1vrr9jn","9ffju2-asybhy","1wcsfuk-1po2p6a","1fzn60z-1c8d367",106,""],
 "3y5qmf-170p0uf":["IF-09-03","o2vbwd-1x4qpkz","1wcsfuk-1po2p6a","9ffju2-asybhy","uxx0ds-12hlgg8",9,""],
 "6rjfl6-1fm3y2w":["ACT-09-08","p4f82y-1jhinba","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",11,""],
 "p28vns-1xm1cjg":["ACT-09-10","rg6dum-31dzp2","9ffju2-asybhy","9ffju2-asybhy","11vdeb3-ji2or",135,"按操控员的速度控制输入调节推力大小"],
 "1kh8tmv-1cq2krv":["ACT-09-15","3j59sf-2bppjp","9ffju2-asybhy","9ffju2-asybhy","80jxtl-1vzrbin",136,"按操控员的方向控制输入调节推力方向"],
 "kpqemt-1suad8j":["ACT-09-16","ad2gbr-d0mpzd","9ffju2-asybhy","9ffju2-asybhy","11hnd2o-vz5zvk",11,""],
 "3y562a-6hqfww":["IF-09-04","u90x9v-1kd0ksx","9ffju2-asybhy","1wcsfuk-1po2p6a","hocswt-lzb6x",12,""],
 "kv0s3z-g2q657":["IF-09-11","ryxkvj-hjsh23","9ffju2-asybhy","1wcsfuk-1po2p6a","1iwkj9s-iig4go",12,""],
 "p22mo6-1by5cbw":["ACT-09-19","1n3n1fk-pjmrk","9ffju2-asybhy","9ffju2-asybhy","19n2s9k-1hpywvw",113,""],
 "16atea4-1au01q2":["ACT-09-04","pg1x97-wy3c6z","9ffju2-asybhy","9ffju2-asybhy","1ceadun-1be6cp7",137,""],
 "16asvt4-1mjm3i6":["ACT-09-03","1jr875u-1vmrab4","9ffju2-asybhy","9ffju2-asybhy","qhd1cl-zkja71",138,""],
 "3yabzk-xfazba":["IF-09-05","1wydnva-1kkvdq6","9ffju2-asybhy","1wcsfuk-1po2p6a","efyae3-2ykygf",139,""],
 "3y60r4-1m7us7i":["IF-09-06","1m77dxc-1w0vyua","1wcsfuk-1po2p6a","9ffju2-asybhy","15wnsjx-1krv9ln",9,""],
 "1kh4hwl-1i3a7jr":["ACT-09-11","125bz4z-10yd3p9","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",10,""],
 "1kh52p1-fzvp3f":["ACT-09-12","1ypzhm9-vxjr9z","9ffju2-asybhy","9ffju2-asybhy","vg70jr-125n5hb",19,""],
 "1yp9647-1jz234f":["ACT-09-22","17bsr6c-1s74k9u","9ffju2-asybhy","9ffju2-asybhy","14vpt79-180nfwh",11,""],
 "3y9p2l-1o5m0x9":["IF-09-08","1l8s9yy-srg3iy","9ffju2-asybhy","1wcsfuk-1po2p6a","ettl9t-19a1cn5",12,""],
 "3y68rq-11zss8o":["IF-09-09","3shhes-1f0ivgq","1wcsfuk-1po2p6a","9ffju2-asybhy","1uzvilm-kk8bn4",15,""],
 "1kh6iiw-1umuj22":["ACT-09-13","14gjuzx-q9cdst","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",27,""],
 "1kh4dzf-8l3y75":["ACT-09-14","wp4dvp-yf8yoj","9ffju2-asybhy","9ffju2-asybhy","1bwayaa-1t84s60",2,""],
 "kpnh8a-fxoa74":["ACT-09-17","ojsupi-1c0wsuc","9ffju2-asybhy","9ffju2-asybhy","pquuim-abjk5o",11,""],
 "3ya5fy-gx2h08":["IF-09-10","pt53t7-1m5re83","9ffju2-asybhy","1wcsfuk-1po2p6a","y75kq9-1qywgtv",15,""],
 "16au7uh-8jsnyp":["ACT-09-06","8p5nj2-xltbwm","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","3t21-1x3o5rv",2,""],
 "8tn1pw-88yfog":["ACT-10-05","nt959q-1yssnha","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","3t21-1x3o5rv",133,""],
 "1cf11j2-n03h34":["ACT-10-03","a5rks5-z1d7m7","1wcryyj-10a0mkh","1wcryyj-10a0mkh","3t21-1x3o5rv",140,""],
 "1ceyrvx-if6cl":["ACT-10-01","buodqv-1xh988z","1wcryyj-10a0mkh","1wcryyj-10a0mkh","3t21-1x3o5rv",133,""],
 "1cf0562-1cab1ce":["ACT-10-02","293y3p-fivo4j","1wcryyj-10a0mkh","1wcryyj-10a0mkh","3t21-1x3o5rv",133,""],
 "p1y5vh-13gdh37":["ACT-37-11","8pbrfg-150c4pm","9ffju2-asybhy","9ffju2-asybhy","17exrm2-cuowuy",141,"显示航线数据中的待选备降点"],
 "po4kxy-1gjl7y8":["ACT-37-12","kcah3c-a70mu6","9ffju2-asybhy","9ffju2-asybhy","1d0jdkl-c6i707",142,"提供备降点选择与确认操作"],
 "3f09w-154vfcg":["ACT-10-06","10x94vf-v923hr","1wcryyj-10a0mkh","1wcryyj-10a0mkh","10eh1f3-1ooc29j",143,"指定备降点"],
 "1cezo8b-1x8gmdf":["ACT-10-04","3qworf-1mid5wb","1wcryyj-10a0mkh","1wcryyj-10a0mkh","a43o86-6mg706",144,"确认指定的备降点并决定执行备降"],
 "1bbts3b-hs2nn3":["IF-10-01","19ya2zb-1xdbr5x","1wcryyj-10a0mkh","9ffju2-asybhy","r0wq6v-xet4ol",8,""],
 "8tmrym-1m9u6uw":["ACT-12-15","9309ty-99v6o8","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",145,"提交指定备降点与指点备降指令"],
 "p1u5x7-17fhw4z":["ACT-12-28","1suoei2-1x5xzj0","9ffju2-asybhy","9ffju2-asybhy","gz14df-id90rd",146,"经通信链路传送已确认的指点备降指令"],
 "po9jte-1vr6soq":["ACT-12-32","rxmmno-12gvj9a","9ffju2-asybhy","9ffju2-asybhy","couh2q-1nnj8oy",147,"接收操作界面经通信链路发出的指点备降指令"],
 "12c6tav-lj7o0v":["ACT-12-05","lei5b8-1fpxvu8","9ffju2-asybhy","9ffju2-asybhy","17zztc2-12o33k2",3,"根据飞行模式和管道内外状态校验备降条件"],
 "p1yecf-1b80997":["ACT-12-31","1a2xkp7-11cd0mj","9ffju2-asybhy","9ffju2-asybhy","rtvlyr-v8832x",3,"提供已加载的电子围栏边界供备降点校验"],
 "12c6sih-1seq6mb":["ACT-12-06","1eqngbw-k34mgw","9ffju2-asybhy","9ffju2-asybhy","1hgkh5r-1nfoo7x",3,"校验备降点条件"],
 "n3sgw-ijosg":["ACT-37-05","1h6jvbd-5lrl91","9ffju2-asybhy","9ffju2-asybhy","17qnjql-175e0t",11,"反馈指点备降指令受理结果"],
 "kpmy3b-1sh5iit":["ACT-10-07","1q8sagb-a5pd5z","9ffju2-asybhy","9ffju2-asybhy","8ys35q-1ua3pr4",11,"显示指点备降受理结果"],
 "1bbpb4u-1aleqek":["IF-10-02","102ytkj-1z0ykfn","9ffju2-asybhy","1wcryyj-10a0mkh","ui9l7w-1yc6ctk",9,""],
 "12c83ze-ojeg4s":["ACT-12-07","146l7bx-7j5t17","9ffju2-asybhy","9ffju2-asybhy","17qnjql-175e0t",19,""],
 "12c6t6o-1v9vd0q":["ACT-12-08","n03kny-15gmp0k","9ffju2-asybhy","9ffju2-asybhy","c88uuq-1v5f7e",24,""],
 "12c6wij-veqj1x":["ACT-12-09","1265anx-1d4gxu7","9ffju2-asybhy","9ffju2-asybhy","1wpv05f-9ateo7",29,""],
 "8tmpib-6ye4n1":["ACT-12-17","yz1ajc-1s72hp0","9ffju2-asybhy","9ffju2-asybhy","17qnjql-175e0t",148,"切换至备降飞行计划"],
 "lwm6q-htj7wi":["ACT-37-06","134zvj8-1g66arm","9ffju2-asybhy","9ffju2-asybhy","99oyff-1atk0qx",92,"执行备降"],
 "po4ncw-gddyrs":["ACT-10-10","yse8ae-y57v6","9ffju2-asybhy","9ffju2-asybhy","llnz8y-187fgys",136,"按备降导引指令调节推力方向"],
 "po0vk3-1puxz29":["ACT-10-09","ysoxfa-1c9o93m","9ffju2-asybhy","9ffju2-asybhy","r9ht0k-pqas5k",135,"按备降导引指令调节推力大小"],
 "kq3iwf-9d81ux":["ACT-10-08","1722hha-1sfdkvo","9ffju2-asybhy","9ffju2-asybhy","12iefmm-1v0crly",24,""],
 "1bbrkek-f3ydta":["IF-10-03","1lkejr1-10jjotb","9ffju2-asybhy","1wcryyj-10a0mkh","9idepf-7zitmb",12,""],
 "6bmvul-1gbx4ab":["ACT-11-01","jblca0-ustk8q","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","u8f2af-1167z3l",67,"决定紧急着陆"],
 "5r81yy-1fvswhy":["IF-11-01","1ibxayg-1oqzv50","1wcsfuk-1po2p6a","9ffju2-asybhy","7i2wab-1h24wlf",12,""],
 "6bm3p4-1hbh8gm":["ACT-11-02","1d02rjg-10hfyl8","9ffju2-asybhy","9ffju2-asybhy","1st4uvc-ybnuii",67,"自主判定迫降"],
 "p1y0pj-12m18z":["ACT-11-21","gknyg4-19umy8g","9ffju2-asybhy","9ffju2-asybhy","80uw4l-wzftrd",113,"根据迫降请求生成迫降告警"],
 "kppca9-abe2ff":["ACT-11-15","iu9o5i-onzxas","9ffju2-asybhy","9ffju2-asybhy","3msh01-1r13jot",11,"显示自主迫降启动状态"],
 "p1xl51-nafxo3":["ACT-11-22","1hq8g9x-1f0xsgb","9ffju2-asybhy","9ffju2-asybhy","o83k8d-zreq1f",32,""],
 "5r7il5-dz6h45":["IF-11-02","1d6kwju-1adpjcg","9ffju2-asybhy","1wcsfuk-1po2p6a","13tuo3t-4907y9",12,""],
 "153u6av-k82n6v":["ACT-11-24","10vp0jg-1lus8hy","9ffju2-asybhy","9ffju2-asybhy","1m7ghu-zjcpac",149,"确认需要紧急着陆后发出迫降请求"],
 "p1xw3b-1spk8sh":["ACT-11-23","xf3jnd-opms9r","9ffju2-asybhy","9ffju2-asybhy","1735hhy-109oo88",29,"接收迫降请求并停止执行当前飞行计划"],
 "153p8m2-1s8zf72":["ACT-11-25","1fj8y64-1n7yk4e","9ffju2-asybhy","9ffju2-asybhy","1m7ghu-zjcpac",33,"向自动飞行导引发出迫降导引请求"],
 "153ur0a-tw9r72":["ACT-11-26","1d6vtwp-7kknb9","9ffju2-asybhy","9ffju2-asybhy","k1oxdw-asy76y",150,"根据迫降导引请求生成紧急着陆导引指令"],
 "153r5zx-uq1l27":["ACT-11-27","cbes6w-ag3h0k","9ffju2-asybhy","9ffju2-asybhy","r9ht0k-pqas5k",11,"按紧急着陆导引指令调节推力大小"],
 "153ub4e-aqv2ps":["ACT-11-28","cb8kc8-bc7h5w","9ffju2-asybhy","9ffju2-asybhy","llnz8y-187fgys",11,"按紧急着陆导引指令调节推力方向"],
 "1ohv6o3-13fqhh5":["ACT-11-30","18a1965-tyvfad","9ffju2-asybhy","9ffju2-asybhy","zotydj-1twvser",59,""],
 "14gruc-zf5gmu":["IF-11-16","zqgojo-1jsueo0","9ffju2-asybhy","1wcvi4y-1oiqt0u","brqngp-dbx9al",102,""],
 "79wg7i-c473em":["IF-11-11","4zl99y-7grrac","1wcsfuk-1po2p6a","9ffju2-asybhy","1g8y47j-1s9tpaz",9,""],
 "79w0wq-zj6kak":["IF-11-12","2t3h4t-1u6bclf","9ffju2-asybhy","1wcsfuk-1po2p6a","1hvcu45-brqmkb",12,""],
 "79skjb-cyc48l":["IF-11-13","10pzite-16pen0m","9ffju2-asybhy","1wcsfuk-1po2p6a","10efbdp-ih2g89",8,""],
 "5r7es5-1li094p":["IF-11-08","1it0jb6-nz6uvs","1wcsfuk-1po2p6a","9ffju2-asybhy","63yex2-1dcxtk8",9,""],
 "79rm8u-19jcoky":["IF-11-14","idiqog-o7z96k","1wcsfuk-1po2p6a","9ffju2-asybhy","1w085xk-14om1yo",9,""],
 "79t6g6-74xf8s":["IF-11-15","hned2u-pgkenq","9ffju2-asybhy","1wcsfuk-1po2p6a","eriohw-5u4uus",6,""],
 "fzuz8k-1olcwqe":["IF-11-18","18rgfkp-1otlo7l","1wcum02-wxviye","9ffju2-asybhy","1hb9l5p-12zh9yd",42,""],
 "fzxa5d-cawkbn":["IF-11-19","15k0p75-ak7493","1wcum02-wxviye","9ffju2-asybhy","74eqxl-1tv076d",42,""],
 "8tn18z-13ykpmf":["ACT-20-28","1t2df7y-uevn1w","9ffju2-asybhy","9ffju2-asybhy","1omzywl-1lgbu8t",130,""],
 "153pj09-1b7y92p":["ACT-11-29","enco6s-1dd041s","9ffju2-asybhy","9ffju2-asybhy","1o5z1oe-6fhkq2",2,"依据接地状态报告迫降着陆结果"],
 "5r9j12-14t3596":["IF-11-03","1lpskfu-1jsiqm0","1wcsfuk-1po2p6a","9ffju2-asybhy","dzsc9l-jq24jl",9,""],
 "1kh5wj3-1slo7xj":["ACT-11-11","vxdrll-1bxtfvh","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",10,"操作界面传递动力加锁指令"],
 "6bm8tb-17bds1t":["ACT-11-04","2hn6jg-19mqvr4","9ffju2-asybhy","9ffju2-asybhy","1sid3qf-1xnc1y5",131,"执行动力加锁"],
 "kpri33-w5t86n":["ACT-11-16","1p3h896-mu9r04","9ffju2-asybhy","9ffju2-asybhy","stahoq-1vne8xe",11,"显示迫降着陆与动力加锁状态"],
 "5ra5o9-1elu74z":["IF-11-04","oz9xcw-15xdjno","9ffju2-asybhy","1wcsfuk-1po2p6a","1iuk0pw-1f5qxse",12,""],
 "5ra911-1bnee2v":["IF-11-05","16fxsar-y7qd9j","9ffju2-asybhy","1wcu49f-1gl02qb","1bm16z-1knzm8t",12,""],
 "6bl47q-723noi":["ACT-11-05","awpajg-1w9k1ke","9ffju2-asybhy","9ffju2-asybhy","zotydj-1twvser",59,""],
 "5r7ixy-1wc6zou":["IF-11-06","pgzx6-1tqf8dk","9ffju2-asybhy","1wcvi4y-1oiqt0u","1h7ohfs-eyou7e",12,""],
 "14fu7p-ajn5wv":["IF-11-17","7pkht7-1lff479","9ffju2-asybhy","1wcvi4y-1oiqt0u","zwsrf7-uq2asl",6,""],
 "t6y2mg-u705e":["ACT-11-17","515e7x-ozsz4j","9ffju2-asybhy","9ffju2-asybhy","1bh3k2z-142ab8v",151,""],
 "8tq7b8-1koisak":["ACT-11-10","1rmkv7y-z012yk","1wcvi4y-1oiqt0u","1wcvi4y-1oiqt0u","1mm7bhn-1o1wgbv",151,""],
 "1wqi0ck-1nlb8mc":["IF-11-10","8dun7n-f16gdj","9ffju2-asybhy","1wcvi4y-1oiqt0u","1k2amb-wpxfbr",152,""],
 "t9j374-1v3107o":["ACT-11-18","197fb6v-lvrcm7","9ffju2-asybhy","9ffju2-asybhy","1jjpj6a-16wo42",46,""],
 "8tpujt-1tq07hx":["ACT-11-09","11afej9-10udbiz","1wcvi4y-1oiqt0u","1wcvi4y-1oiqt0u","145m9pu-1kw4p18",66,"通过应急撤离通道离开乘员舱"],
 "xasld4-43a7yq":["IF-11-09","1tkore3-q3llcj","9ffju2-asybhy","1wcvi4y-1oiqt0u","1vix9qe-14dmdoe",48,""],
 "6bmmx2-u5fdnk":["ACT-11-06","1nph1kf-1327vk9","1wcuj5q-fg88go","1wcuj5q-fg88go","3t21-1x3o5rv",153,""],
 "1q051l1-lqspz7":["ACT-11-07","1nqhib5-1mny7rr","1wcuj5q-fg88go","1wcuj5q-fg88go","3t21-1x3o5rv",153,""],
 "t9f970-7e5x8s":["ACT-11-19","1qk07af-ig0v3z","9ffju2-asybhy","9ffju2-asybhy","1az37bz-djwznf",2,""],
 "5r8loj-19n828p":["IF-11-07","1jg7egu-166rlng","9ffju2-asybhy","1wcu49f-1gl02qb","14zg2v3-e5wpm5",15,""],
 "6bippt-14egivz":["ACT-11-08","16o7wjj-19nmrx3","1wcu49f-1gl02qb","1wcu49f-1gl02qb","ssgtf2-fk47os",2,""],
 "n31dh-eexzqd":["ACT-37-01","bn55mm-i43kuw","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","3t21-1x3o5rv",154,"决定发起指点备降"],
 "12c6oj5-e6e97v":["ACT-12-04","10x94vf-v923hr","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","10eh1f3-1ooc29j",143,"指定备降点"],
 "lxinq-10vb5h2":["ACT-37-03","3qworf-1mid5wb","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","10eh1f3-1ooc29j",144,"确认指定的备降点并决定执行备降"],
 "i1xuks-17fvsk0":["IF-12-03","19ya2zb-1xdbr5x","1wcsfuk-1po2p6a","9ffju2-asybhy","1a8qm8r-16z9yvf",8,""],
 "8tnsn7-k5i3u7":["ACT-12-14","h3ty8c-326d52","9ffju2-asybhy","9ffju2-asybhy","n4w68a-uh9kak",155,""],
 "kda7z6-pq20ua":["ACT-12-36","1hg9bis-5v6ltu","9ffju2-asybhy","9ffju2-asybhy","10ofzhu-v9ah9k",67,"根据飞行模式和管道内外状态判断能否自动选点"],
 "p1ylvl-1uplez5":["ACT-12-29","1xhw5pg-2m8qhk","9ffju2-asybhy","9ffju2-asybhy","u04xa2-1jwriie",113,""],
 "12c3hog-1jjdrrc":["ACT-12-01","1acgsac-37t5ks","9ffju2-asybhy","9ffju2-asybhy","ecd0ve-gnao9w",156,"自动选定最佳备降点"],
 "kpqwb8-3uj7ua":["ACT-12-22","mmu3z8-1dpch1g","9ffju2-asybhy","9ffju2-asybhy","1955moe-fjoq4q",157,"显示自动备降点的待确认或取消状态"],
 "po8b1r-1k3qsij":["ACT-12-34","122c5sk-th7lo0","9ffju2-asybhy","9ffju2-asybhy","1n0lxe-1abg404",142,"提供自动备降点确认与取消操作"],
 "i1xje5-17e5vr5":["IF-12-01","ge2i48-mypmh4","9ffju2-asybhy","1wcsfuk-1po2p6a","uldusw-1pk3hds",8,""],
 "12c6oz6-11y3v12":["ACT-12-03","1642xrl-1w3bc1v","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","6zxjiw-ns5xac",158,""],
 "1hmmrd2-1r6jvtm":["IF-12-13","frdnoc-ymvo2k","1wcsfuk-1po2p6a","9ffju2-asybhy","kun7ga-ytc0io",9,""],
 "1kh6nfn-1lumqy3":["ACT-12-20","1hmiktb-1hekev5","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",10,""],
 "1kh4c5w-59foq8":["ACT-12-21","lj27nn-15a2xn5","9ffju2-asybhy","9ffju2-asybhy","14gryle-1u50ney",19,""],
 "1hmk05q-12yx9tu":["IF-12-14","f1inhs-1m98g6o","9ffju2-asybhy","1wcsfuk-1po2p6a","i07rb3-1bhxzgr",12,""],
 "12c6l1b-1bgal09":["ACT-12-02","2lnc1q-4za2a0","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","6zxjiw-ns5xac",144,"确认自动备降点"],
 "i1xrw7-1dlje5t":["IF-12-02","f34zps-cde3zo","1wcsfuk-1po2p6a","9ffju2-asybhy","1edxv5n-8i7qij",8,""],
 "1kh5ro6-1ka0jbe":["ACT-12-18","9pnk37-p0r1pz","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",34,"操作界面传递自动备降点确认"],
 "1kh4fo4-ag39ks":["ACT-12-19","krhpzp-9ykkyb","9ffju2-asybhy","9ffju2-asybhy","14gryle-1u50ney",30,"接收自动选定备降点的确认结果"],
 "i1y03q-1lt0dfi":["IF-12-04","9hger6-s4pt3a","9ffju2-asybhy","1wcu49f-1gl02qb","1xa4m8z-c8qjwv",26,""],
 "8tqank-cvq8zk":["ACT-12-16","6n6vd3-1d2vu3f","9ffju2-asybhy","9ffju2-asybhy","qzpf4t-vf8nq7",159,"提交含最佳备降点及对应航点集的自动备降指令"],
 "po5p2t-ogug3h":["ACT-12-33","1pvq4zt-1370i3t","9ffju2-asybhy","9ffju2-asybhy","1ibpkq1-tnc0lt",29,""],
 "n3elr-1lqoe2j":["ACT-37-07","omwmna-1bud6iu","9ffju2-asybhy","9ffju2-asybhy","f6nkml-1ahpyvh",7,"记录指点备降过程数据"],
 "79s4dw-1bid7lw":["IF-12-17","102ytkj-1z0ykfn","9ffju2-asybhy","1wcsfuk-1po2p6a","1d6st8q-1am448",9,""],
 "kpn0i7-a3ncvd":["ACT-12-23","4uz5g8-vq2rdq","9ffju2-asybhy","9ffju2-asybhy","8ys35q-1ua3pr4",11,"显示备降点不可用与重选提示"],
 "i1vq9i-19q5od4":["IF-12-05","pvaeeq-4mbjmy","9ffju2-asybhy","1wcsfuk-1po2p6a","vb6qkw-1trben0",12,""],
 "kpn2dm-na18di":["ACT-12-24","1216r8u-n847oe","9ffju2-asybhy","9ffju2-asybhy","8ys35q-1ua3pr4",24,""],
 "i1x9kg-ef9woe":["IF-12-06","11s11c4-rbx26y","9ffju2-asybhy","1wcsfuk-1po2p6a","153snl6-1xxpuac",6,""],
 "i1pqay-19hgtsy":["IF-12-07","asfz05-jkfrjz","9ffju2-asybhy","1wcu49f-1gl02qb","zn4j2a-12ojbls",12,""],
 "1ypfcqp-1ja8kpl":["ACT-12-35","1isye6k-gqzpf4","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",153,""],
 "i1xwpo-1q798nw":["IF-12-08","15n4fan-vtlig7","1wcu49f-1gl02qb","1wcuj5q-fg88go","16cr0j2-9jhviw",12,""],
 "12c7yme-g176p8":["ACT-12-10","1eraew4-73kow0","9ffju2-asybhy","9ffju2-asybhy","99oyff-1atk0qx",92,"依据切换后的飞行计划引导航空器飞往备降点"],
 "i1xppc-14tk6uc":["IF-12-12","1it0jb6-nz6uvs","1wcsfuk-1po2p6a","9ffju2-asybhy","63yex2-1dcxtk8",9,""],
 "i1pu9x-rf1tjf":["IF-12-09","1qi8g0m-eo1plo","9ffju2-asybhy","1wcsfuk-1po2p6a","1w3cpm2-sa2hke",6,""],
 "12c710v-wtaydl":["ACT-12-11","1lgb32j-1954zlv","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","ybkmsq-q03tic",160,""],
 "12c7c7m-1vour0g":["ACT-12-12","135wcdg-1xtiecq","9ffju2-asybhy","9ffju2-asybhy","1yyfujy-1wte2mk",127,"执行进近"],
 "12c2ae2-1evu3c6":["ACT-12-13","134t0so-bt2wk4","9ffju2-asybhy","9ffju2-asybhy","92x13f-1j3vlr1",126,"执行着陆"],
 "vid3rz-7v2yl7":["IF-12-15","18rgfkp-1otlo7l","1wcum02-wxviye","9ffju2-asybhy","1hb9l5p-12zh9yd",42,""],
 "via7hl-zkk5xz":["IF-12-16","1b10h31-1vbj0oh","1wcsfuk-1po2p6a","9ffju2-asybhy","iy7ntk-10oe6iu",9,""],
 "kpqsvs-6mm2wo":["ACT-12-26","uoueu9-cknxeh","9ffju2-asybhy","9ffju2-asybhy","1ratzs5-fbfsnv",11,""],
 "i1ubpj-14661kj":["IF-12-10","1o4ypnh-q2q4b9","9ffju2-asybhy","1wcsfuk-1po2p6a","1j50es0-s42hf4",12,""],
 "i1qvlb-gdw2op":["IF-12-11","m9jspj-xq3pav","9ffju2-asybhy","1wcu49f-1gl02qb","1tbt72i-77rblm",15,""],
 "1c09809-syshb9":["ACT-13-01","1vxymfd-1u1jyvv","9ffju2-asybhy","9ffju2-asybhy","gz14df-id90rd",161,""],
 "kpmzwx-3g13m7":["ACT-13-14","1t48dkv-ab6nvb","9ffju2-asybhy","9ffju2-asybhy","1d51vf4-1jtomni",162,""],
 "76v28i-1u52bkk":["IF-13-01","risyad-1nev9er","9ffju2-asybhy","1wcsfuk-1po2p6a","12gmuct-15sszr7",6,""],
 "76xrgm-1uvg1zc":["IF-13-02","1yre9wv-1hxq1mp","9ffju2-asybhy","1wcsfuk-1po2p6a","1fn83wm-1y05reo",26,""],
 "1c08sj4-1po2it2":["ACT-13-02","178qlx8-3a7buq","9ffju2-asybhy","9ffju2-asybhy","15c8l44-127zop6",32,""],
 "1c0avrj-390w1t":["ACT-13-11","121zg2r-8954kt","9ffju2-asybhy","9ffju2-asybhy","1cu49jt-1hzh73z",163,""],
 "1c0dfks-mkmyxq":["ACT-13-10","1fvw5ba-1jyndtg","9ffju2-asybhy","9ffju2-asybhy","rrfj4n-1uz5l3b",164,""],
 "1w19bqc-5bi1yc":["ACT-17-13","1m1zvum-2uzmik","9ffju2-asybhy","9ffju2-asybhy","1qbjqhz-1he7r1d",165,""],
 "1ypjmpn-hbq6o3":["ACT-13-16","nut0qa-15iu34s","9ffju2-asybhy","9ffju2-asybhy","yxlwou-1wop8rs",166,""],
 "78uajp-7ndni5":["IF-13-08","ygiidh-hrqze7","9ffju2-asybhy","1wcsfuk-1po2p6a","sxq6iy-1i7tko0",26,""],
 "1c098ko-183biow":["ACT-13-05","1iorrrj-1r8bvdz","9ffju2-asybhy","9ffju2-asybhy","gz14df-id90rd",167,""],
 "kpngph-162f93j":["ACT-13-15","gesjy9-w96gsf","9ffju2-asybhy","9ffju2-asybhy","1d51vf4-1jtomni",28,""],
 "76x877-1hs9wkz":["IF-13-05","l86kc3-17pgr5h","9ffju2-asybhy","1wcsfuk-1po2p6a","1ahnojf-1dyo4r1",26,""],
 "76wsfp-1018qnp":["IF-13-03","14yqtb0-1jit40u","9ffju2-asybhy","1wcsfuk-1po2p6a","8ha629-1t12oo9",106,""],
 "1c0ftlr-1hiun0v":["ACT-13-03","qe7zdq-1a2er7w","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","ybkmsq-q03tic",67,""],
 "scfxvv-1ghhirx":["ACT-13-04","1vxp1wq-13ga8o6","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","ybkmsq-q03tic",67,""],
 "76x8s7-1gulxzd":["IF-13-04","hq8m2g-1u3ytyq","1wcsfuk-1po2p6a","9ffju2-asybhy","mnbugt-zyh2ez",106,""],
 "1kh5bgl-r79wwb":["ACT-13-12","mbxjob-qxo769","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",34,""],
 "1kh64nz-1n70509":["ACT-13-13","1iod4lh-k6pesz","9ffju2-asybhy","9ffju2-asybhy","1d8u4yk-dcb7b8",168,""],
 "1c0dhq2-abqcha":["ACT-13-06","wb28fz-h2resn","9ffju2-asybhy","9ffju2-asybhy","gz14df-id90rd",28,""],
 "1c08crl-5ethmf":["ACT-13-07","1fq98u3-117dhvd","9ffju2-asybhy","9ffju2-asybhy","14whfke-equn6y",169,""],
 "76vtd4-agib9e":["IF-13-06","1kbnwzi-1g29bds","9ffju2-asybhy","1wcsfuk-1po2p6a","1nn5b70-1wt8xca",26,""],
 "1c097nn-elsbgt":["ACT-13-08","13pyiof-1sebt8l","9ffju2-asybhy","9ffju2-asybhy","gz14df-id90rd",170,""],
 "1c0g9gh-bn6dpb":["ACT-13-09","11mv6oy-1tya3du","9ffju2-asybhy","9ffju2-asybhy","gz14df-id90rd",28,""],
 "76wry4-19h4k04":["IF-13-07","qki0xx-jguhb","9ffju2-asybhy","1wcsfuk-1po2p6a","1ufsmgn-13zx6zl",26,""],
 "b1odqm-1hbl54c":["IF-14-01","19zyex3-3dqqkb","1wcu49f-1gl02qb","9ffju2-asybhy","19p45a4-1cjnqu",171,""],
 "1pjffbz-cohbtb":["ACT-14-01","d4c8pm-1j3ue5k","9ffju2-asybhy","9ffju2-asybhy","1qy7kyq-1al2zys",3,""],
 "1wdkr8m-o8pam2":["ACT-14-02","10ti1bs-1f2mipg","9ffju2-asybhy","9ffju2-asybhy","1qy7kyq-1al2zys",3,""],
 "1pjgwb0-1wr0h6i":["ACT-14-03","yaqucb-dzleqj","9ffju2-asybhy","9ffju2-asybhy","1qy7kyq-1al2zys",172,""],
 "b1mubl-22wsrf":["IF-14-02","ms7lon-4w3oqd","9ffju2-asybhy","1wcu49f-1gl02qb","1hxquit-1ve1rzz",171,""],
 "b158cg-1p0sdso":["IF-14-03","150tt96-nm0q0u","1wcsfuk-1po2p6a","9ffju2-asybhy","18lsvzc-31fxuw",171,""],
 "1kh4uwu-bskvx8":["ACT-14-16","hrs1h5-1ozccp1","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",27,""],
 "1pjerti-1ob3pt2":["ACT-14-04","1veg5yf-w1kiut","9ffju2-asybhy","9ffju2-asybhy","1bkowhp-tap2zb",172,""],
 "kpqkkm-5a3mi":["ACT-14-19","1rd43vv-gb6iad","9ffju2-asybhy","9ffju2-asybhy","2pg95d-bwdt8j",36,""],
 "b1o4ht-49wlzh":["IF-14-10","prda9k-1a791gg","9ffju2-asybhy","1wcsfuk-1po2p6a","1cyiyre-fmtso6",171,""],
 "1pjg8el-u519o1":["ACT-14-07","6e6yff-t1bvul","9ffju2-asybhy","9ffju2-asybhy","1qy7kyq-1al2zys",173,""],
 "1pjetaj-j5uljf":["ACT-14-09","c4bicv-h4acpt","9ffju2-asybhy","9ffju2-asybhy","1qy7kyq-1al2zys",38,""],
 "1wdlz38-1u90m2q":["ACT-14-10","c3cvnd-1uc3qr3","9ffju2-asybhy","9ffju2-asybhy","1qy7kyq-1al2zys",38,""],
 "kpql1o-1fkbpn6":["ACT-14-23","ehk8zb-1mina55","9ffju2-asybhy","9ffju2-asybhy","2pg95d-bwdt8j",36,""],
 "b1r9yo-ec7axs":["IF-14-11","9mnfa5-3b52mb","9ffju2-asybhy","1wcsfuk-1po2p6a","13ry5wl-fmb25",171,""],
 "b1ni9c-sc3fz2":["IF-14-12","2magfh-emb8hl","9ffju2-asybhy","1wcu49f-1gl02qb","1ov35zk-l76g3g",106,""],
 "1pjejnp-9hczab":["ACT-14-05","1m7lrbb-1ktwqp1","9ffju2-asybhy","9ffju2-asybhy","1qy7kyq-1al2zys",172,""],
 "1wdkq0e-1v4kjyk":["ACT-14-06","1r9fiqf-jwqpfx","9ffju2-asybhy","9ffju2-asybhy","1qy7kyq-1al2zys",174,""],
 "b1neqx-mme45b":["IF-14-04","bkp6mp-zp1iun","9ffju2-asybhy","1wcsfuk-1po2p6a","1r4sp4q-81l1gc",171,""],
 "po4om9-1msgavv":["ACT-14-26","150l77i-9hds94","9ffju2-asybhy","9ffju2-asybhy","3fih5p-1oxa9gx",36,""],
 "1pjc0is-1blb414":["ACT-14-11","1wi00h-1qbt9e9","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","i6x9l3-12e02r5",2,""],
 "b1pvuq-1kn5610":["IF-14-05","1r9hp0h-166e0xj","1wcsfuk-1po2p6a","9ffju2-asybhy","fdyka5-rrrldj",15,""],
 "1kh4v74-1wzdpey":["ACT-14-17","hz1hgi-104helq","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",27,""],
 "1pjg1l0-xrf788":["ACT-14-12","rml5i3-1d789mp","9ffju2-asybhy","9ffju2-asybhy","1bkowhp-tap2zb",3,""],
 "kpqnyk-3rzlh0":["ACT-14-20","1vb5123-32grfr","9ffju2-asybhy","9ffju2-asybhy","2pg95d-bwdt8j",11,""],
 "b1rwv1-1aqq6rt":["IF-14-15","10qpbox-8lmosz","9ffju2-asybhy","1wcsfuk-1po2p6a","1dxcijb-ov9ep1",15,""],
 "1pjf5a6-o70liu":["ACT-14-13","jgs62x-1oc9z0j","9ffju2-asybhy","9ffju2-asybhy","1qy7kyq-1al2zys",2,""],
 "b1moba-icury4":["IF-14-06","wzylqz-scjuxd","9ffju2-asybhy","1wcsfuk-1po2p6a","x1iiyj-p8sx7z",15,""],
 "b1osja-7i58sm":["IF-14-07","1ipa34w-13rxzfy","9ffju2-asybhy","1wcu49f-1gl02qb","1d0hfj5-y6j0bv",171,""],
 "1wdjkll-sl6gxj":["ACT-14-08","8v43sx-l8jrdb","9ffju2-asybhy","9ffju2-asybhy","1qy7kyq-1al2zys",7,""],
 "b1prhd-1numd87":["IF-14-13","bb4rrc-1gmwi3s","9ffju2-asybhy","1wcsfuk-1po2p6a","1nz59m1-l1al15",12,""],
 "b1s093-npkj2t":["IF-14-14","xbiz3a-kri7r0","9ffju2-asybhy","1wcu49f-1gl02qb","1sa4w7i-1vgvakm",106,""],
 "1pjgi4o-1kjcez0":["ACT-14-14","1vocem-tce0fw","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","i6x9l3-12e02r5",2,""],
 "b1r2k8-1fzw42a":["IF-14-08","1ouoce6-k0gde","1wcsfuk-1po2p6a","9ffju2-asybhy","2l922o-1eu6s5q",15,""],
 "1kh64pb-hz56et":["ACT-14-18","1y9fj5p-14vp8u3","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",27,""],
 "1pjhkmn-t0njmd":["ACT-14-15","1ke2xty-va57ss","9ffju2-asybhy","9ffju2-asybhy","1bkowhp-tap2zb",2,""],
 "b1n9mm-1okcada":["IF-14-09","las8vn-1k9ul8f","9ffju2-asybhy","1wcsfuk-1po2p6a","79ff5h-vgketx",15,""],
 "p1x4zu-4z5o8k":["ACT-15-22","ip27m9-1si09jb","9ffju2-asybhy","9ffju2-asybhy","gz14df-id90rd",175,""],
 "vs5euh-1o75k9h":["ACT-15-06","xiyoxc-1f87iza","9ffju2-asybhy","9ffju2-asybhy","1mxd7qf-w6qlv1",3,""],
 "vs1fmp-11d0821":["ACT-15-07","1yiz0ah-7c9tst","9ffju2-asybhy","9ffju2-asybhy","1mxd7qf-w6qlv1",176,""],
 "12vv4l2-1g48fe8":["IF-15-10","1d4ttoe-1cihj2m","9ffju2-asybhy","1wcu49f-1gl02qb","1dvmulk-d8z6po",106,""],
 "po17hw-vvm8gq":["ACT-15-24","2qchag-hrdbf8","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",172,""],
 "vs03fh-4tk1dv":["ACT-15-08","d4gk0u-cem8v8","9ffju2-asybhy","9ffju2-asybhy","1codhoa-th72vo",177,""],
 "vs16vt-1cnyeab":["ACT-15-16","1jutsi0-pwh4gy","9ffju2-asybhy","9ffju2-asybhy","1rsgual-z0ucpv",176,""],
 "12vtmi0-1w1ueu2":["IF-15-11","1d1c7es-gmztiu","9ffju2-asybhy","1wcu49f-1gl02qb","1qxr375-102yuwj",106,""],
 "vs6apm-8z47qk":["ACT-15-09","1svy2bl-goc1q1","9ffju2-asybhy","9ffju2-asybhy","1rsgual-z0ucpv",28,""],
 "12vszmi-1ting2u":["IF-15-05","1qif7tw-1pie9li","9ffju2-asybhy","1wcu49f-1gl02qb","mvp31m-bnf824",26,""],
 "12vuvi3-k0ex3l":["IF-15-01","f537ev-18474wv","1wcu49f-1gl02qb","9ffju2-asybhy","3sz3xi-1mjjily",15,""],
 "vs5x8m-1mg4p8u":["ACT-15-01","d3fi1j-1qm6le5","9ffju2-asybhy","9ffju2-asybhy","585rs8-512o5q",3,""],
 "1tawek-xn8kiy":["ACT-15-02","115i5wk-tceem4","9ffju2-asybhy","9ffju2-asybhy","did2lo-dexnjm",2,""],
 "1t4eni-gojzl0":["ACT-15-03","fw5nh4-pm69fq","9ffju2-asybhy","9ffju2-asybhy","did2lo-dexnjm",3,""],
 "vs25xx-1drqm33":["ACT-15-14","lyn9hv-srghd9","9ffju2-asybhy","9ffju2-asybhy","did2lo-dexnjm",2,""],
 "vry7yt-1pfaahr":["ACT-15-15","4if5s6-1alq38w","9ffju2-asybhy","9ffju2-asybhy","did2lo-dexnjm",2,""],
 "12vyb2x-9i6zel":["IF-15-08","zpijrc-19k6crg","9ffju2-asybhy","1wcu49f-1gl02qb","prylnd-bo4iln",15,""],
 "12u88di-1ya884g":["IF-15-09","15duoqp-kpwik9","1wcu49f-1gl02qb","9ffju2-asybhy","xiqdzx-1cvnqu7",15,""],
 "vs6989-71hyu9":["ACT-15-04","1tv4tyy-1rp301g","9ffju2-asybhy","9ffju2-asybhy","did2lo-dexnjm",2,""],
 "12vxzgk-le4nyu":["IF-15-02","7salp7-1dhpt6t","9ffju2-asybhy","1wcu49f-1gl02qb","1q24upi-1op8dmk",15,""],
 "kpmz6y-qa0bq2":["ACT-15-21","r1csuc-15ek1hg","9ffju2-asybhy","9ffju2-asybhy","1kaku8v-1p5o5b9",11,""],
 "12u953h-1egopn9":["IF-15-03","1owj6su-ywoxg","9ffju2-asybhy","1wcsfuk-1po2p6a","z6ia02-rz85qg",15,""],
 "vs4o26-2qj35g":["ACT-15-05","dk39ze-6bcm36","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","10eh1f3-1ooc29j",3,""],
 "12vvd7l-djxoed":["IF-15-04","1qfy763-1pwj9i9","1wcsfuk-1po2p6a","9ffju2-asybhy","1nx54g5-151qwm7",8,""],
 "1kh4za8-1tw58do":["ACT-15-19","gf9qmg-1rosgos","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",34,""],
 "1kh5e7r-1i59twz":["ACT-15-20","9pfslk-gtvxg8","9ffju2-asybhy","9ffju2-asybhy","yseapf-1p7lbf9",30,""],
 "12u8ik2-16uqxxw":["IF-15-06","16273e2-1fl34ww","1wcu49f-1gl02qb","9ffju2-asybhy","1yoyycu-fbpwom",171,""],
 "po0fgk-nkj2rw":["ACT-15-23","ek9odw-1y9cvku","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",36,""],
 "vryk43-c7buuh":["ACT-15-10","ulzs4z-1tvihlz","9ffju2-asybhy","9ffju2-asybhy","j3lamy-1wmgx5q",178,""],
 "1tbo8u-11b7pzy":["ACT-15-11","um89ef-ambf0h","9ffju2-asybhy","9ffju2-asybhy","j3lamy-1wmgx5q",28,""],
 "vs0cga-1i5b4ng":["ACT-15-12","130hkkq-3227ck","9ffju2-asybhy","9ffju2-asybhy","1rsgual-z0ucpv",178,""],
 "1tb3en-16s61ix":["ACT-15-13","620yvk-mbmxeo","9ffju2-asybhy","9ffju2-asybhy","1rsgual-z0ucpv",172,""],
 "vs6960-20sbng":["ACT-15-17","2x7fcw-1pixm5i","9ffju2-asybhy","9ffju2-asybhy","1rsgual-z0ucpv",3,""],
 "12u9lym-bb5cxw":["IF-15-12","12et7la-ge3nn2","9ffju2-asybhy","1wcu49f-1gl02qb","av894b-1o3n9nj",171,""],
 "vs1kxs-1syh34u":["ACT-15-18","xkx8zq-15zk9k6","9ffju2-asybhy","9ffju2-asybhy","j3lamy-1wmgx5q",178,""],
 "12u8gg7-h38rn9":["IF-15-13","1uujl9s-1upd7iu","9ffju2-asybhy","1wcu49f-1gl02qb","1af0nsw-1yaa2ig",171,""],
 "12ua0w4-zivuoo":["IF-15-14","1vdsjsc-186evsm","1wcu49f-1gl02qb","9ffju2-asybhy","e89n0u-1fnyacs",171,""],
 "12vuibu-bgq1he":["IF-15-07","1vj8u6y-gwk2cu","9ffju2-asybhy","1wcu49f-1gl02qb","w3gr3a-njauyc",171,""],
 "vs042l-9u50mb":["ACT-16-07","1fz1h5e-9s4fxa","9ffju2-asybhy","9ffju2-asybhy","f6nkml-1ahpyvh",7,""],
 "12u9hzf-vzvtnd":["IF-16-04","om8nng-zjtbte","9ffju2-asybhy","1wcu49f-1gl02qb","4kqef6-8mwkws",15,""],
 "vryyvv-1rbbfb9":["ACT-17-01","77ynha-1125uh4","9ffju2-asybhy","9ffju2-asybhy","1hylgfy-ufdw2m",67,""],
 "vs5ywt-10ffelr":["ACT-17-03","l3k17r-1r2xn2l","9ffju2-asybhy","9ffju2-asybhy","1hylgfy-ufdw2m",32,""],
 "12vuihj-2gpwzp":["IF-17-01","trr6w2-1esa03o","9ffju2-asybhy","1wcsfuk-1po2p6a","16q4riz-186go7r",106,""],
 "vrxp36-9yy9q4":["ACT-17-04","15imkdy-19ijx8w","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","u8f2af-1167z3l",179,""],
 "12vsowc-toftw":["IF-17-02","45w2uc-1pjf9m8","1wcsfuk-1po2p6a","9ffju2-asybhy","sax0sy-1wdj54m",106,""],
 "1kh4tmf-1bl3hix":["ACT-17-16","1tpyfbb-1t75dcr","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",34,""],
 "1kh56qe-5nw032":["ACT-17-17","wqeyah-nv3gj3","9ffju2-asybhy","9ffju2-asybhy","boyqg1-it1jgx",168,""],
 "po6vpo-zf2f0u":["ACT-17-23","1w7cm6v-3ljl5j","9ffju2-asybhy","9ffju2-asybhy","ni6tgh-1teb8o5",168,""],
 "vs0nd3-xioe9l":["ACT-17-05","1khwq9t-13825z","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","ltw1h7-k4r9d1",179,""],
 "vs59ju-1lika00":["ACT-17-06","132wxhh-pw288d","9ffju2-asybhy","9ffju2-asybhy","1hylgfy-ufdw2m",113,""],
 "t9if5m-1pkrxx2":["ACT-17-20","5qeldk-1m257bs","9ffju2-asybhy","9ffju2-asybhy","o83k8d-zreq1f",180,""],
 "12vv3pr-4r6nf":["IF-17-05","19hwtea-1k3deko","9ffju2-asybhy","1wcsfuk-1po2p6a","1hezhbo-1wdlj40",106,""],
 "vs06gr-uytein":["ACT-17-08","1krwuom-urxhl4","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","u8f2af-1167z3l",3,""],
 "6rkvl9-m5o8lx":["ACT-17-15","s37rxw-mkec60","9ffju2-asybhy","9ffju2-asybhy","1hylgfy-ufdw2m",32,""],
 "12vygi2-futcd4":["IF-17-11","1wl7ikd-mr0d7l","9ffju2-asybhy","1wcsfuk-1po2p6a","19nzz6w-1qtnefe",106,""],
 "12vy9po-1tctrck":["IF-17-08","19ya2zb-1xdbr5x","1wcsfuk-1po2p6a","9ffju2-asybhy","ijxreh-100ari3",8,""],
 "12uaqpz-13f79f7":["IF-17-09","1ibxayg-1oqzv50","1wcsfuk-1po2p6a","9ffju2-asybhy","1nsw2ue-1ra7uyg",12,""],
 "t9j3de-cz3cg4":["ACT-17-22","1desri-95319w","9ffju2-asybhy","9ffju2-asybhy","18oyvm7-k1kcx5",11,""],
 "12u88k8-a00880":["IF-17-10","1c1w6qb-xh13u9","9ffju2-asybhy","1wcsfuk-1po2p6a","inbbhc-1iiulja",12,""],
 "vry8ae-o3gbi8":["ACT-17-11","h4rcm8-1sjksiq","9ffju2-asybhy","9ffju2-asybhy","1m7ghu-zjcpac",67,"判断是否需要自动迫降"],
 "1w126ov-eqf56n":["ACT-17-14","lr6nss-s3bucc","9ffju2-asybhy","9ffju2-asybhy","1m7ghu-zjcpac",2,"启动自主迫降并报告启动状态"],
 "vrzesp-w0ffg3":["ACT-17-07","pww5qu-1kzywpe","9ffju2-asybhy","9ffju2-asybhy","1qzrfu-1xxl5ce",7,""],
 "12uad4l-est1yh":["IF-17-06","i43dsd-14k5xjd","9ffju2-asybhy","1wcsfuk-1po2p6a","1rvuad5-8dksip",181,""],
 "12vumlk-18wgb06":["IF-17-07","1w7xcqw-18e5q68","9ffju2-asybhy","1wcu49f-1gl02qb","xvql86-1m527g6",106,""],
 "1wql084-19ydt4c":["IF-18-12","1o2ze24-of5ezg","9ffju2-asybhy","1wcrix1-1giypph","ixd9ty-s2m7ke",12,""],
 "16vk2de-14ikz0e":["ACT-18-03","nhm1jj-1sxbw6h","9ffju2-asybhy","9ffju2-asybhy","v50bvv-1yccbdv",182,""],
 "16vov2q-1qol1mu":["ACT-18-01","1i8bthu-oiilay","9ffju2-asybhy","9ffju2-asybhy","r0nhal-6qy2q5",104,""],
 "t9l0m5-1ywlyhf":["ACT-18-25","1vun8s-bjyd3u","9ffju2-asybhy","9ffju2-asybhy","1tioyld-1kfcxmx",138,""],
 "12vu5up-tq5cp3":["IF-18-01","1x0pnwm-1uk87z2","9ffju2-asybhy","1wcsfuk-1po2p6a","j1auty-p483xq",139,""],
 "6rkqjx-vufu1b":["ACT-18-21","i6jrix-1glnlo9","9ffju2-asybhy","9ffju2-asybhy","qhd1cl-zkja71",32,""],
 "12u8gev-nsivdf":["IF-18-10","dec2ly-ps4kj2","9ffju2-asybhy","1wcsfuk-1po2p6a","1i2l4x1-1ftm4n7",106,""],
 "ofgzyg-hesvle":["ACT-18-22","1tape7c-1mlncio","9ffju2-asybhy","9ffju2-asybhy","od9h5-trmrz1",183,"发出避障悬停请求"],
 "ofgvcz-1ay7z45":["ACT-18-23","11dkfy5-bven5p","9ffju2-asybhy","9ffju2-asybhy","1ftyxd2-1bzowos",184,"根据抑制状态判断是否响应避障悬停请求"],
 "pnzap5-lxf1n9":["ACT-18-33","ge447n-1khg0td","9ffju2-asybhy","9ffju2-asybhy","14ai765-su5hxf",185,"提供左、中、右或悬停的避让选择操作"],
 "16vom30-18skic":["ACT-18-11","s1kq98-a0g1p4","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","10eh1f3-1ooc29j",185,"选择避让方式（左中右悬停）"],
 "12ua12u-i3tlqq":["IF-18-03","1u5wb2x-jjfbsr","1wcsfuk-1po2p6a","9ffju2-asybhy","1dnatp6-1uv3860",9,""],
 "1kh51b0-5o63po":["ACT-18-24","1cgik0k-wjqju4","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",10,"操作界面传递避让指令（左中右悬停）"],
 "p1xql7-y2svph":["ACT-18-30","16t2d25-tkzrkd","9ffju2-asybhy","9ffju2-asybhy","1s4qlzt-crjuft",75,""],
 "16vojmi-19v36w6":["ACT-18-12","ectt7o-1p8iq1o","9ffju2-asybhy","9ffju2-asybhy","1egxq9h-35qatb",3,""],
 "16vkiay-1ckf1zc":["ACT-18-13","17bmg22-sc61ty","9ffju2-asybhy","9ffju2-asybhy","1n4y9hl-1o4ezeb",3,""],
 "p1ssxa-1gnerie":["ACT-18-31","1ts1id6-c45p2m","9ffju2-asybhy","9ffju2-asybhy","vu8djt-1n79997",30,""],
 "16vnrht-63gycf":["ACT-18-07","12wetsp-1ks6ffn","9ffju2-asybhy","9ffju2-asybhy","1o2siml-6pyayv",125,"悬停等待"],
 "16vn05l-17ghoxl":["ACT-18-08","18tqp16-1j4dypg","9ffju2-asybhy","9ffju2-asybhy","1hf65ax-ovi0dp",24,""],
 "t6yvi1-xuap3x":["ACT-18-26","18zbpp5-1d607ah","9ffju2-asybhy","9ffju2-asybhy","18nvmqj-1224bpz",11,""],
 "12vyi02-z0xa7g":["IF-18-04","1m1motv-gqjp35","9ffju2-asybhy","1wcsfuk-1po2p6a","1e5hwid-1xv5s73",12,""],
 "16vp3uh-1wfqblv":["ACT-18-18","15c2yxp-1hm8zaf","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","ybkmsq-q03tic",186,""],
 "550syx-xi4pt7":["IF-18-14","swuabu-e9d6r4","9ffju2-asybhy","1wcsfuk-1po2p6a","cchd66-6iuyju",139,""],
 "16vnw9s-4rwdme":["ACT-18-05","18x8517-1hsgamz","9ffju2-asybhy","9ffju2-asybhy","qhd1cl-zkja71",32,""],
 "16vp4pc-lw81s4":["ACT-18-06","19s4nz5-1tvltov","9ffju2-asybhy","9ffju2-asybhy","hjexo-1ux8uti",185,"生成避让建议（左中右悬停）"],
 "p227em-1gotsm2":["ACT-18-32","gfjbz3-jqrabh","9ffju2-asybhy","9ffju2-asybhy","9ievoc-1dwegsa",187,"显示冲突物位置和避让建议（左中右悬停）"],
 "12vtim2-z1jz7i":["IF-18-02","c2rvof-1hqrpvl","9ffju2-asybhy","1wcsfuk-1po2p6a","1fy0gaf-14j8unj",106,""],
 "54su6k-g4zs5e":["IF-18-13","resnxq-8lu9g2","9ffju2-asybhy","1wcsfuk-1po2p6a","bs1p0e-1d1f5ig",12,""],
 "16vo2ds-bsaol6":["ACT-18-04","1ghop8p-tedr5h","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","ybkmsq-q03tic",104,""],
 "153qn4q-rsk4m":["ACT-18-34","8wgnka-66k0d0","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","u8f2af-1167z3l",67,""],
 "16vpcb2-113ok4u":["ACT-18-14","1f8k1kz-1y0hpjr","9ffju2-asybhy","9ffju2-asybhy","tpv0ux-sxm9j1",188,""],
 "16vpb6c-tvje30":["ACT-18-15","1yi8ajl-126b0up","9ffju2-asybhy","9ffju2-asybhy","1k7ehl2-o5mtt2",189,"向左侧子管道避让"],
 "16von63-2pipvt":["ACT-18-17","6cbl10-1vy1yiu","9ffju2-asybhy","9ffju2-asybhy","1k7ehl2-o5mtt2",190,"向右侧子管道避让"],
 "12u902x-1aqyuz3":["IF-18-09","1it0jb6-nz6uvs","1wcsfuk-1po2p6a","9ffju2-asybhy","63yex2-1dcxtk8",9,""],
 "16vppl5-13fe1vz":["ACT-18-09","80hnu7-mxl1op","9ffju2-asybhy","9ffju2-asybhy","1kf9zde-fm3392",67,""],
 "153t44n-1h35twr":["ACT-18-35","15w92o7-iubfrz","9ffju2-asybhy","9ffju2-asybhy","qhd1cl-zkja71",191,""],
 "t9l25w-x2sxzm":["ACT-18-27","odm8cl-l92inv","9ffju2-asybhy","9ffju2-asybhy","n32myk-12a71qy",192,""],
 "12u9lhi-lobaf6":["IF-18-05","1h582wf-10iy6q7","9ffju2-asybhy","1wcsfuk-1po2p6a","19bige0-uq95yi",12,""],
 "16vk82s-3qdvmc":["ACT-18-19","1ko1laz-dao1yd","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","ybkmsq-q03tic",3,""],
 "153tapx-91rbdh":["ACT-18-36","okc39c-1mrice4","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","10eh1f3-1ooc29j",3,""],
 "153q8yc-ufdvh6":["ACT-18-37","1vqwxaa-10t8v7o","9ffju2-asybhy","9ffju2-asybhy","i4s4xo-k8ygvg",193,"按回中指令从左侧或右侧子管道返回中间子管道"],
 "12vugpp-1govxlv":["IF-18-06","idiqog-o7z96k","1wcsfuk-1po2p6a","9ffju2-asybhy","1afrxd3-1tqi9ef",9,""],
 "16vp1eq-1jg6lto":["ACT-18-10","11w4yyl-1uqsv1f","9ffju2-asybhy","9ffju2-asybhy","1y297j0-1et8qvk",92,"继续飞行"],
 "12vuwlw-tcecso":["IF-18-07","hned2u-pgkenq","9ffju2-asybhy","1wcsfuk-1po2p6a","eriohw-5u4uus",6,""],
 "16vlwwv-nob2lv":["ACT-18-20","7lqatn-jhn6l7","9ffju2-asybhy","9ffju2-asybhy","f6nkml-1ahpyvh",7,""],
 "12vv6qc-btk5yk":["IF-18-08","7u6k6d-1vxbk43","9ffju2-asybhy","1wcsfuk-1po2p6a","k2hry8-mpvjks",15,""],
 "12u8u8f-12et39p":["IF-18-11","7u6k6d-1vxbk43","9ffju2-asybhy","1wcu49f-1gl02qb","vvdj8b-j3e39l",15,""],
 "uy6bb1-12txy2x":["ACT-19-01","1qvgm4i-1uij8eg","9ffju2-asybhy","9ffju2-asybhy","gz14df-id90rd",103,"采集应急通话可用状态"],
 "12vtjut-ev1uhr":["IF-19-01","ig29vx-q5flfh","9ffju2-asybhy","1wcvi4y-1oiqt0u","9yo09s-79vtyo",102,""],
 "uyaixs-1lcl5d6":["ACT-19-02","13awv34-itb9m","1wcvi4y-1oiqt0u","1wcvi4y-1oiqt0u","ssqnhf-16uuryd",194,"发起应急通话请求"],
 "12vsyyd-1rumexx":["IF-19-02","zzffpk-11h9vfa","1wcvi4y-1oiqt0u","9ffju2-asybhy","3idzm1-1ij0gvt",102,""],
 "uy8g3z-9zfuoh":["ACT-19-03","q9tzqj-1hp2nz","9ffju2-asybhy","9ffju2-asybhy","gz14df-id90rd",3,"校验应急通话请求"],
 "uy5clo-12mf2d4":["ACT-19-04","1si1lzf-8h1jmv","9ffju2-asybhy","9ffju2-asybhy","gz14df-id90rd",195,"建立应急通话通道"],
 "12u9m1t-f46qvh":["IF-19-03","7ks0aq-1q5pqaq","9ffju2-asybhy","1wcvi4y-1oiqt0u","yub9af-1dw3gcp",102,""],
 "12vtf8f-1sngusb":["IF-19-08","1oyqo6k-whxmq","1wcvi4y-1oiqt0u","9ffju2-asybhy","311ak6-s9thdm",102,""],
 "uy9yb0-1p731lq":["ACT-19-08","15zd7yo-6uvo8k","9ffju2-asybhy","9ffju2-asybhy","gz14df-id90rd",75,""],
 "uyay74-1targ6g":["ACT-19-09","wevqwc-188xsni","9ffju2-asybhy","9ffju2-asybhy","gz14df-id90rd",196,"回收应急通话状态"],
 "12uaig9-1g3k4pn":["IF-19-09","1v0r67l-8aiujh","9ffju2-asybhy","1wcvi4y-1oiqt0u","p9otlu-10eonvi",12,""],
 "12u8f6k-190mmzi":["IF-19-04","1ipqpfe-1qwdje0","1wcvi4y-1oiqt0u","9ffju2-asybhy","oxh07b-o9yufb",102,""],
 "t9ieon-bstlqn":["ACT-19-10","pghs91-8xyyd5","9ffju2-asybhy","9ffju2-asybhy","gz14df-id90rd",11,"在乘员与操控员之间传递通话语音"],
 "12u9ijy-v9me2q":["IF-19-05","1pfvv12-11iffc6","9ffju2-asybhy","1wcsfuk-1po2p6a","if7i3r-seq9cd",12,""],
 "uy8tqu-1io2dbs":["ACT-19-05","yi1ztk-mkwvfy","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","ssqnhf-16uuryd",197,"判读乘员需求"],
 "uyamrr-1sjs2m1":["ACT-19-06","7937gt-1t3sxsl","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","ssqnhf-16uuryd",197,"回应乘员需求"],
 "12u99id-16c2vqf":["IF-19-06","dir8kj-100vsp5","1wcsfuk-1po2p6a","9ffju2-asybhy","y047xb-dkktdl",12,""],
 "54t5h5-1e9q3yz":["IF-19-10","1wihrur-1n72mdd","9ffju2-asybhy","1wcvi4y-1oiqt0u","iu1cw2-1gi40z4",102,""],
 "uy9d0y-1elv0vm":["ACT-19-07","1gfrvd6-1lazqri","9ffju2-asybhy","9ffju2-asybhy","rrfj4n-1uz5l3b",7,"记录应急通话内容"],
 "12u89v0-1siexrw":["IF-19-07","19ya2zb-1xdbr5x","1wcsfuk-1po2p6a","9ffju2-asybhy","1tng308-8mami",8,""],
 "9m3c18-atyvaq":["IF-20-11","15k0p75-ak7493","1wcum02-wxviye","9ffju2-asybhy","74eqxl-1tv076d",42,""],
 "1g9zzcg-qackea":["ACT-20-01","qvlfqw-ymo5gu","9ffju2-asybhy","9ffju2-asybhy","1u1xxtv-v3mf3",67,""],
 "1ga4t13-1p6g0yl":["ACT-20-02","q79did-owatut","9ffju2-asybhy","9ffju2-asybhy","1hylgfy-ufdw2m",32,""],
 "zxtav4-qtpgmg":["IF-20-14","1eynn1m-dtoj8w","9ffju2-asybhy","1wcsfuk-1po2p6a","64ofmu-uwb57q",106,""],
 "1ypepdn-107z0e3":["ACT-20-34","1p6aj7i-1j0my3a","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",198,""],
 "12j18e5-19gt9ah":["IF-20-01","1snkyu8-vznigw","1wcu49f-1gl02qb","1wctrs8-vlvn5k","17u8m5p-oqtkzl",12,""],
 "1yp9gts-1t8qv2w":["ACT-20-35","zt9p75-67znir","1wctrs8-vlvn5k","1wctrs8-vlvn5k","3t21-1x3o5rv",3,""],
 "12j1y0i-1fjqqm6":["IF-20-02","19ql9mp-8ont2p","1wctrs8-vlvn5k","1wcu49f-1gl02qb","1u96ona-rr5tpc",12,""],
 "6rldts-1gevef4":["ACT-20-27","d5eyhs-8hyze0","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",75,""],
 "1yphw3s-1gnfj0m":["ACT-20-37","1rb0obd-szv0c1","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",199,""],
 "12iyv8u-5my1og":["IF-20-09","1jdlrhw-13c8jso","1wcu49f-1gl02qb","1wctrs8-vlvn5k","159wbr7-xlrkkz",12,""],
 "1ga34sz-we1ik7":["ACT-20-19","wpp5ar-16413cb","1wctrs8-vlvn5k","1wctrs8-vlvn5k","3t21-1x3o5rv",200,""],
 "1ga000l-19bnfbh":["ACT-20-20","11snvld-iqpvbf","1wctrs8-vlvn5k","1wctrs8-vlvn5k","3t21-1x3o5rv",201,""],
 "1g9xdxk-1qjl5gi":["ACT-20-03","1ivopac-65a5pm","1wctrs8-vlvn5k","1wctrs8-vlvn5k","3t21-1x3o5rv",202,""],
 "12it6e3-bfggjp":["IF-20-03","asv7n6-fr5q5o","1wctrs8-vlvn5k","1wcu49f-1gl02qb","9oq48a-17cn94s",12,""],
 "1ypizmb-o2g5jb":["ACT-20-41","ybdomg-a0yudg","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",3,""],
 "1ga11q7-1enfkvl":["ACT-20-05","kbpkv1-10lw3rz","1wctrs8-vlvn5k","1wctrs8-vlvn5k","3t21-1x3o5rv",67,""],
 "1ga4enm-ah2cfa":["ACT-20-06","prwpk4-4r82fw","1wctrs8-vlvn5k","1wctrs8-vlvn5k","3t21-1x3o5rv",203,""],
 "1ga4099-4vvgqv":["ACT-20-07","1yw7zug-i95mc0","1wctrs8-vlvn5k","1wctrs8-vlvn5k","3t21-1x3o5rv",204,""],
 "1ga19y3-1qs27lp":["ACT-20-08","1ixaxy4-mynh8k","1wctrs8-vlvn5k","1wctrs8-vlvn5k","3t21-1x3o5rv",151,""],
 "1ga2kdb-12jl1bn":["ACT-20-09","fnk7o-rgzf4o","1wctrs8-vlvn5k","1wctrs8-vlvn5k","3t21-1x3o5rv",103,""],
 "12iw19e-1koyvfi":["IF-20-05","11ebxn5-188sf4f","1wctrs8-vlvn5k","1wcu49f-1gl02qb","d7scl-89k7wv",12,""],
 "1yp8yon-bsuym7":["ACT-20-43","1y2cbdu-55rhcw","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",75,""],
 "1ga1w88-1te5vb8":["ACT-20-10","hmygz-paqtx1","1wctrs8-vlvn5k","1wctrs8-vlvn5k","3t21-1x3o5rv",3,""],
 "1ga0wpn-17jdj":["ACT-20-11","ev9sry-16q8di4","1wctrs8-vlvn5k","1wctrs8-vlvn5k","3t21-1x3o5rv",67,""],
 "1ga3xcf-1ic9wb5":["ACT-20-12","hdw3re-v74e3g","1wctrs8-vlvn5k","1wctrs8-vlvn5k","1rrgl5a-zqq5ca",67,""],
 "12iwre5-yvssq5":["IF-20-04","b24lj9-b1xwg5","1wctrs8-vlvn5k","1wcu49f-1gl02qb","p1pp0v-1mqb211",12,""],
 "1ypjwgp-q7l6it":["ACT-20-42","3erkpl-1igrx2t","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",199,""],
 "1ga568m-79gh8":["ACT-20-13","dpmxg0-n19mns","1wctrs8-vlvn5k","1wctrs8-vlvn5k","nd8xjc-1fiqrra",205,""],
 "1ypj86y-1i8vmza":["ACT-20-36","1g5rgal-tzf30l","1wctrs8-vlvn5k","1wctrs8-vlvn5k","3t21-1x3o5rv",2,""],
 "12iqbws-snn19g":["IF-20-07","ca4tw0-1byksru","1wctrs8-vlvn5k","1wcu49f-1gl02qb","d8ph8e-12cnsc2",12,""],
 "1ypflij-sf2nol":["ACT-20-40","8hj6j1-rfrs01","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",35,""],
 "1ga4rud-1oxptyt":["ACT-20-24","erbemm-tzzyh2","1wctrs8-vlvn5k","1wctrs8-vlvn5k","3t21-1x3o5rv",206,""],
 "1ga4glk-1jcdf5s":["ACT-20-25","1njdkne-145k5b2","1wctrs8-vlvn5k","1wctrs8-vlvn5k","3t21-1x3o5rv",203,""],
 "12ixoxx-1ynhacz":["IF-20-10","1tqjjrq-r0s7qq","1wctrs8-vlvn5k","1wcu49f-1gl02qb","1ne2i22-1qgl4ji",15,""],
 "1g9xagd-1vda1bp":["ACT-20-26","107n3jh-1n6qmo7","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",2,""],
 "1ga0tx8-1f8fyjo":["ACT-20-18","1w5fkhx-1s2sqjd","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",207,""],
 "1ga3vhx-1ap5z09":["ACT-20-14","1maa8z6-1sgsm1g","1wctrs8-vlvn5k","1wctrs8-vlvn5k","nd8xjc-1fiqrra",208,""],
 "1wqi5tp-graak9":["IF-20-12","1fkpyrf-1do19n5","1wctrs8-vlvn5k","9ffju2-asybhy","13x1ngt-1rr6r1z",42,""],
 "po0lrd-1yvo45r":["ACT-20-31","nlru5m-s6wooo","9ffju2-asybhy","9ffju2-asybhy","1b7ld9k-1d1uq7c",209,""],
 "1g9xd8x-1enc507":["ACT-20-15","1gmo69b-1kk7vn5","1wctrs8-vlvn5k","1wctrs8-vlvn5k","nd8xjc-1fiqrra",210,""],
 "1wqfa7l-754pzt":["IF-20-13","oyfczw-12j2x5u","1wctrs8-vlvn5k","9ffju2-asybhy","14ac0e1-19fh86x",42,""],
 "po0fyc-5vl5io":["ACT-20-32","ujul6s-97o0yo","9ffju2-asybhy","9ffju2-asybhy","1b7ld9k-1d1uq7c",211,""],
 "p1yksd-qnhjed":["ACT-20-30","p4gmzm-197y4pm","9ffju2-asybhy","9ffju2-asybhy","1wz8b0l-w2bto7",212,""],
 "po8jgi-16im7u0":["ACT-20-33","1wbaomw-1xpggsi","9ffju2-asybhy","9ffju2-asybhy","5afw1g-14wk2po",213,""],
 "1g9wqid-pzubft":["ACT-20-21","1nyifcj-ym1r3b","1wctrs8-vlvn5k","1wctrs8-vlvn5k","1rrgl5a-zqq5ca",214,""],
 "1ga1cts-uill02":["ACT-20-22","cqb29f-1ogj985","1wctrs8-vlvn5k","1wctrs8-vlvn5k","3t21-1x3o5rv",206,""],
 "1g9yqrt-173133t":["ACT-20-23","xljmp5-a02kd5","1wctrs8-vlvn5k","1wctrs8-vlvn5k","3t21-1x3o5rv",215,""],
 "1g9zubl-1j3tszv":["ACT-20-16","6bwwc9-dtlgb7","1wctrs8-vlvn5k","1wctrs8-vlvn5k","nd8xjc-1fiqrra",213,""],
 "1yp8yd6-13r3p9e":["ACT-20-39","hcpwf2-i7he8s","1wctrs8-vlvn5k","1wctrs8-vlvn5k","3t21-1x3o5rv",2,""],
 "12iq9pj-p53pml":["IF-20-06","1931ioc-1raepum","1wctrs8-vlvn5k","1wcu49f-1gl02qb","1n6y0g7-ml9mtn",15,""],
 "1g9xb19-1c45j6j":["ACT-20-17","1yl256m-1dd3y7e","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",213,""],
 "t6xxbl-1l3idux":["ACT-20-29","177w57f-1ogbqw5","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",2,""],
 "12iygtg-1q7eb44":["IF-20-08","amdfv8-atmips","1wcu49f-1gl02qb","1wcvpl1-m0m1qr","1b8mwtg-dn27c0",15,""],
 "1ypa16c-d3rcja":["ACT-20-38","w3g8nb-d2leit","1wcvpl1-m0m1qr","1wcvpl1-m0m1qr","3t21-1x3o5rv",35,""],
 "1u19aws-4dq86m":["ACT-21-01","1b8dpsh-fbjzj","1wcuj5q-fg88go","1wcuj5q-fg88go","1vs8ptx-1czy02f",3,""],
 "1u1ldpl-14hrglr":["ACT-21-02","1tgzz17-15oyyvj","1wcuj5q-fg88go","1wcuj5q-fg88go","3t21-1x3o5rv",3,""],
 "c0j5fo-abrf9u":["ACT-21-03","1y9cy3h-fxwm3v","1wcuj5q-fg88go","1wcuj5q-fg88go","3t21-1x3o5rv",3,""],
 "3lkmu-13x9o5i":["ACT-21-14","st9g03-1152vt5","1wcuj5q-fg88go","1wcuj5q-fg88go","3piyei-pqmxng",216,""],
 "1s2x3el-10mcb1":["IF-21-08","1hsf38r-1swkobp","1wcuj5q-fg88go","9ffju2-asybhy","glnmam-1n9vo6i",9,""],
 "3olc8-598g82":["ACT-21-16","1d0iovq-1q8px76","9ffju2-asybhy","9ffju2-asybhy","ixs8ne-1tp33k2",216,""],
 "8tmudk-1nm3756":["ACT-21-13","fr62fu-ay0sdc","9ffju2-asybhy","9ffju2-asybhy","ixs8ne-1tp33k2",217,""],
 "3igu2-lkelcy":["ACT-21-17","1cfzsj2-uazat0","9ffju2-asybhy","9ffju2-asybhy","ixs8ne-1tp33k2",11,""],
 "3pgqp-vlq0ax":["ACT-21-18","nf3odi-fp6gew","9ffju2-asybhy","9ffju2-asybhy","155z9hx-5mxi7f",218,""],
 "kwqgnq-1o1p6uo":["IF-21-01","dr7otv-1f9hz8v","1wcuj5q-fg88go","9ffju2-asybhy","1bsh8d-cqwn3b",8,""],
 "k9piw-1bky762":["IF-21-06","1c0mnzl-l5xbal","1lgasck-1v5cjw4","9ffju2-asybhy","1yy54q4-iwpweo",6,""],
 "1mni52c-1mdu19u":["ACT-21-10","a4p9dz-1klas39","9ffju2-asybhy","9ffju2-asybhy","1ktqt9e-yb2o42",80,""],
 "1u18ebf-1dl6qx":["ACT-21-04","1tpwlgv-zmnhjh","9ffju2-asybhy","9ffju2-asybhy","1wz8b0l-w2bto7",3,""],
 "iedrtn-12zsqxv":["ACT-21-29","1balu5w-56tva2","9ffju2-asybhy","9ffju2-asybhy","1wz8b0l-w2bto7",3,""],
 "t9kv9d-1snksr1":["ACT-21-21","1s510bz-1mkvgi1","9ffju2-asybhy","9ffju2-asybhy","1a46pee-1y2jdxi",3,""],
 "kwqv77-15cajfz":["IF-21-02","1thax8l-1oh5qbt","9ffju2-asybhy","1wcsfuk-1po2p6a","18e05xc-1l8dels",8,""],
 "6rjsqm-dle3tk":["ACT-21-11","1gumv3g-mn6m2g","9ffju2-asybhy","9ffju2-asybhy","q0d1wi-vy3cia",32,""],
 "kwq3p2-1qf98qu":["IF-21-05","c3rral-gg33bf","9ffju2-asybhy","1wcsfuk-1po2p6a","1b78ejf-12b1yht",106,""],
 "1u18bos-i7trxy":["ACT-21-05","17eum01-1psh339","9ffju2-asybhy","9ffju2-asybhy","erz49z-11hupn9",219,""],
 "1wpm67t-56jqi3":["IF-21-07","o2eq8j-1crjsfj","9ffju2-asybhy","1wcuj5q-fg88go","dqaq2z-129170p",26,""],
 "p1w9wo-1n5s3mi":["ACT-21-27","14uhbxz-o6eqgx","9ffju2-asybhy","9ffju2-asybhy","7rc68x-q13s4j",96,""],
 "c0j4s6-brzgby":["ACT-21-06","11hyfb9-1fzc8rd","9ffju2-asybhy","9ffju2-asybhy","feztfe-1qtf7xs",98,""],
 "6rjmfr-1hhsqix":["ACT-21-12","1tsho9z-2jfzsv","9ffju2-asybhy","9ffju2-asybhy","1eofk33-y28k67",11,""],
 "kwsc03-84rib7":["IF-21-03","1mj52q5-12tv84r","9ffju2-asybhy","1wcsfuk-1po2p6a","jjmj7j-q12yfd",12,""],
 "1u1lznr-1p3j82f":["ACT-21-07","1qvc86t-1skqg4h","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","a43o86-6mg706",219,""],
 "kwrnet-1a8aq0h":["IF-21-04","1nafvg8-u8joq0","1wcsfuk-1po2p6a","9ffju2-asybhy","lp8rlk-1rfoqr6",9,""],
 "1kh5fyf-1677it1":["ACT-21-19","hei84b-17mqu9j","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",10,""],
 "1kh5drc-tp28lc":["ACT-21-20","614ggv-10ymd8f","9ffju2-asybhy","9ffju2-asybhy","obbubm-1y6ti4o",11,""],
 "1u17zs6-3b2kdc":["ACT-21-08","h95d6z-t7nft7","1wcuj5q-fg88go","1wcuj5q-fg88go","3t21-1x3o5rv",3,""],
 "1ab31a6-13j2lmo":["IF-22-01","1ruyvf2-aupahe","1wcsfuk-1po2p6a","9ffju2-asybhy","15me8is-1yp1ua8",181,""],
 "1kh76h1-3uxlwp":["ACT-22-05","1eyhzil-r3nwof","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",18,""],
 "6rkuj3-1l5r11l":["ACT-22-02","c0yg81-w8itc9","9ffju2-asybhy","9ffju2-asybhy","1jrwew1-oa95qj",220,""],
 "6rl4yg-1e57lzq":["ACT-22-03","e165h2-1chdf1u","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",220,""],
 "t6yl7w-5cxa6a":["ACT-22-07","2wqrvv-qgxjdn","9ffju2-asybhy","9ffju2-asybhy","1mft00d-1ubhebf",3,""],
 "1ab432i-1c9jp8g":["IF-22-02","4bqd44-pmb3vw","9ffju2-asybhy","1wcsfuk-1po2p6a","e5xuwc-mmmtqc",181,""],
 "1ab8tl8-1pt9ppg":["IF-22-04","10nbld3-13epi1r","9ffju2-asybhy","1wcsfuk-1po2p6a","hoz297-cyyi8d",181,""],
 "54t9l2-jvzves":["IF-22-05","1nthd3h-1cdd51b","9ffju2-asybhy","1wcsfuk-1po2p6a","1mg5gq0-6qh3fe",8,""],
 "vy4mem-1pgghbe":["ACT-22-01","tfxni9-17pqkov","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","4ks3gx-15aja6v",3,""],
 "1ab6ou2-1txnotw":["IF-22-03","13z5ma-1if4saq","1wcsfuk-1po2p6a","9ffju2-asybhy","f36pvd-smxjcb",12,""],
 "1kh70zd-dwvk6d":["ACT-22-06","1h6qkfl-s2h3tj","9ffju2-asybhy","9ffju2-asybhy","1czm492-9x0nxg",34,""],
 "6rkz3m-mghqzc":["ACT-22-04","ak3431-9dqnfr","9ffju2-asybhy","9ffju2-asybhy","1jrwew1-oa95qj",75,""],
 "1pkq33b-3mzqxv":["ACT-23-01","1lo02qo-213ixe","1wcuj5q-fg88go","1wcuj5q-fg88go","1j8ini6-br9wq2",221,""],
 "uo0ibq-shixw4":["IF-23-09","1n75wqr-1271dfz","1wcuj5q-fg88go","9ffju2-asybhy","3od916-5w0dno",42,""],
 "ied6qf-1b9mwhl":["ACT-23-13","73s6ej-1e23mlh","9ffju2-asybhy","9ffju2-asybhy","k6g1zy-1x5g6pc",221,""],
 "1prulos-1qewz9e":["ACT-23-02","18qkifu-1lr6nt0","1wcuj5q-fg88go","1wcuj5q-fg88go","1j8ini6-br9wq2",3,""],
 "d7hub9-g73hzf":["ACT-23-15","1ms9dyl-17s5cd9","9ffju2-asybhy","9ffju2-asybhy","1oyr5ly-neo0vw",222,""],
 "d7cg9k-1xk51a4":["ACT-23-16","1qpzqto-1ck7kca","5ns19r-3u392d","5ns19r-3u392d","3t21-1x3o5rv",222,""],
 "1u6f65h-1qulahl":["IF-23-01","35apor-jt7dur","9ffju2-asybhy","5ns19r-3u392d","17wrplo-1drhrm",124,""],
 "ik845o-19heehw":["IF-23-11","1sjh0wp-m30593","5ns19r-3u392d","9ffju2-asybhy","dlk1bc-cbnz60",124,""],
 "d7ajql-1af9pvp":["ACT-23-17","1216xxb-1vabged","5ns19r-3u392d","5ns19r-3u392d","3t21-1x3o5rv",223,""],
 "1wqh8ub-1veb2h9":["IF-23-08","1hg964u-x6uipu","5ns19r-3u392d","9ffju2-asybhy","175kc3v-eplfz7",224,""],
 "1pklvk6-i91ll4":["ACT-23-03","vhey0y-11wxr8q","9ffju2-asybhy","9ffju2-asybhy","1oyr5ly-neo0vw",223,""],
 "1pknmxb-1s39u8h":["ACT-23-04","1xcmha5-1o6h1yv","9ffju2-asybhy","9ffju2-asybhy","1oyr5ly-neo0vw",225,""],
 "1u6di61-76mqlx":["IF-23-02","u656rs-3mizia","9ffju2-asybhy","5ns19r-3u392d","17ih9i3-z7cx4l",124,""],
 "1pklmxs-qrtnsu":["ACT-23-05","95r6pj-ktb8yl","1wcuj5q-fg88go","1wcuj5q-fg88go","ubgqiu-573c82",122,""],
 "t9jsa0-1mlshti":["ACT-23-12","z66u7a-1duwpwm","9ffju2-asybhy","9ffju2-asybhy","1oyr5ly-neo0vw",226,""],
 "1pkr8ci-w2fs0g":["ACT-23-08","1774nyh-g25nhv","9ffju2-asybhy","9ffju2-asybhy","1oyr5ly-neo0vw",227,""],
 "1u6dvar-lin9wx":["IF-23-06","1lajw96-10m2bz2","9ffju2-asybhy","5ns19r-3u392d","1fuqh7s-1f4kecu",124,""],
 "1prx7wv-1lu65c9":["ACT-23-09","1hk9jcw-87y0lo","9ffju2-asybhy","9ffju2-asybhy","1oyr5ly-neo0vw",228,""],
 "1u73zqj-3rb6vh":["IF-23-05","16k7669-1hbx7kx","9ffju2-asybhy","5ns19r-3u392d","1bew5pg-13xacre",124,""],
 "1u6fkwn-1378tr9":["IF-23-07","h92bra-1a17dmg","9ffju2-asybhy","5ns19r-3u392d","1ajxiir-10vp55x",124,""],
 "d7eamd-1uh4jdr":["ACT-23-18","t3nwu4-f5naby","5ns19r-3u392d","5ns19r-3u392d","3t21-1x3o5rv",229,""],
 "1pkr82c-1j33i1a":["ACT-23-07","1bagvp0-460mi2","1wcuj5q-fg88go","1wcuj5q-fg88go","ubgqiu-573c82",3,""],
 "t9g3on-7oe0td":["ACT-23-11","6izlql-ehvfyv","9ffju2-asybhy","9ffju2-asybhy","1oyr5ly-neo0vw",230,""],
 "1u6zvhp-1sdcvxf":["IF-23-03","15nlu3n-f4vsp3","9ffju2-asybhy","5ns19r-3u392d","1ld3m7j-1e93xn1",124,""],
 "1pkmlkh-swsmn":["ACT-23-06","6rccsb-ny3ul9","1wcuj5q-fg88go","1wcuj5q-fg88go","1j8ini6-br9wq2",231,""],
 "unt8kp-1iv4whp":["IF-23-10","1q3wet1-ufhmtv","1wcuj5q-fg88go","9ffju2-asybhy","1filr5h-1fvplq7",42,""],
 "iefw9n-2180xf":["ACT-23-14","73l4il-1mwdo99","9ffju2-asybhy","9ffju2-asybhy","k6g1zy-1x5g6pc",231,""],
 "t9j87k-1fqlxtm":["ACT-23-10","1hxcli-1d8mh5k","9ffju2-asybhy","9ffju2-asybhy","1mfqgt1-1qqfuyz",122,""],
 "1u72thx-1oay0e5":["IF-23-04","1nu8ut7-p21lg3","9ffju2-asybhy","1wcsfuk-1po2p6a","tshg9y-1tnqkwq",124,""],
 "ghyend-3xmxz1":["ACT-24-01","82ncr7-12t7hkp","9ffju2-asybhy","9ffju2-asybhy","f6nkml-1ahpyvh",120,""],
 "p1svwo-1r5obrs":["ACT-24-13","1j07rac-1hzlpts","9ffju2-asybhy","9ffju2-asybhy","17qnjql-175e0t",2,""],
 "ghulzu-13555n8":["ACT-24-02","lagaeo-158sj1w","9ffju2-asybhy","9ffju2-asybhy","r11aop-alwu0r",120,""],
 "t9gyta-zjaupa":["ACT-24-10","sag3dk-z6v3r8","9ffju2-asybhy","9ffju2-asybhy","1f7f856-1e5tjek",232,""],
 "b9ty7c-10bfdno":["IF-24-01","4yqw-1joh49a","9ffju2-asybhy","1wcu49f-1gl02qb","1bxs88i-1343er0",15,""],
 "ghxw7h-1lyp4w3":["ACT-24-05","qxfgfv-1its9ij","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",35,""],
 "gi36wl-zevmkd":["ACT-24-08","1f9mvez-rrcwhx","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",3,""],
 "b9uucb-16pucor":["IF-24-03","1dyms9y-630aau","1wcu49f-1gl02qb","9ffju2-asybhy","ftrs4z-q9zf0x",26,""],
 "t708x9-1bphm0v":["ACT-24-11","1tx3dv4-bzhqea","9ffju2-asybhy","9ffju2-asybhy","14whfke-equn6y",147,""],
 "p241z4-iqsthi":["ACT-24-14","1u0s0yr-1n7efmb","9ffju2-asybhy","9ffju2-asybhy","f6nkml-1ahpyvh",28,""],
 "14mhfp-vtjjvv":["ACT-25-01","1kpqo9y-1ecxys","1wcuj5q-fg88go","1wcuj5q-fg88go","gy6efs-17t4n8a",3,""],
 "8tpplz-12qnizh":["ACT-25-02","1id3rgz-hf02ln","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","1g8gj6y-1u93ybo",3,""],
 "lhbn3s-nal8ve":["ACT-26-01","8nbujg-1q4dr7e","1wcuj5q-fg88go","1wcuj5q-fg88go","nd8xjc-1fiqrra",233,""],
 "1wqhk01-1lc8esn":["IF-26-02","1uiijiw-1v91kw4","1wcuj5q-fg88go","9ffju2-asybhy","z978zd-1ng1xs1",42,""],
 "po4ob5-kzrk6p":["ACT-26-07","jwxtsn-e5e84j","9ffju2-asybhy","9ffju2-asybhy","1b7ld9k-1d1uq7c",209,""],
 "lhfprk-ptltw8":["ACT-26-02","8orelt-p2kyeh","1wcsfuk-1po2p6a","1wcsfuk-1po2p6a","nd8xjc-1fiqrra",3,""],
 "8tqeks-t2cv9c":["ACT-26-03","y36ckk-2klo2e","1wcuj5q-fg88go","1wcuj5q-fg88go","nd8xjc-1fiqrra",24,""],
 "9m7f0v-lqjjfr":["IF-26-01","39yi9q-8hjh8s","1wcuj5q-fg88go","9ffju2-asybhy","qgt42h-18lu1fj",42,""],
 "t9gjnu-3116ck":["ACT-26-06","ymgwph-1gi2x5z","9ffju2-asybhy","9ffju2-asybhy","1b7ld9k-1d1uq7c",234,""],
 "4tkzrd-aj262v":["ACT-27-02","3qxp3t-1ecnsv5","1wcuj5q-fg88go","1wcuj5q-fg88go","13efwch-efmhqb",235,""],
 "cz7mqh-cmcdzd":["IF-26-03","yyufwa-fc51w8","1wcuj5q-fg88go","9ffju2-asybhy","nu9mnd-1m6vs4x",42,""],
 "t9l0h9-14y7p63":["ACT-27-13","ef7ta1-ekuhbx","9ffju2-asybhy","9ffju2-asybhy","1vx0ef5-tgb4oz",236,""],
 "8tiwjc-pdgq72":["ACT-26-04","1yjplly-18hgu20","1wcuj5q-fg88go","1wcuj5q-fg88go","3t21-1x3o5rv",236,""],
 "1ygwnqy-1r6uyf8":["ACT-26-08","dv06nx-5vhonf","1wcuj5q-fg88go","1wcuj5q-fg88go","nd8xjc-1fiqrra",237,""],
 "cz8xu8-dm2a1a":["IF-26-04","h4wuas-ch4c52","1wcuj5q-fg88go","9ffju2-asybhy","3wzb1a-m716dc",42,""],
 "1ygu2ko-1wla3eq":["ACT-26-09","ba7aa3-1fkkh9r","9ffju2-asybhy","9ffju2-asybhy","1b7ld9k-1d1uq7c",209,""],
 "8tn0jw-trxg66":["ACT-26-05","1s681n8-i8mbxm","1wcuj5q-fg88go","1wcuj5q-fg88go","3t21-1x3o5rv",2,""],
 "1ypfaui-1ilo0fc":["ACT-27-15","18ofmry-ddprju","9ffju2-asybhy","9ffju2-asybhy","1b7ld9k-1d1uq7c",213,""],
 "4tq93k-1ium7pa":["ACT-27-03","13uf8c0-1v4bn4k","1wcuj5q-fg88go","1wcuj5q-fg88go","nd8xjc-1fiqrra",238,""],
 "4tlvez-92uhh5":["ACT-27-04","19erwtd-1aej4yn","1wcuj5q-fg88go","1wcuj5q-fg88go","nd8xjc-1fiqrra",239,""],
 "551g7u-1boj5yc":["IF-27-05","1qtn2et-47am1b","9ffju2-asybhy","1wcuj5q-fg88go","4rifyr-nleci7",240,""],
 "4tlzgt-ae6vg1":["ACT-27-01","1qgqlh3-vtcqx5","1wcuj5q-fg88go","1wcuj5q-fg88go","nd8xjc-1fiqrra",241,""],
 "cz9qiq-z5jewk":["IF-27-07","fmb5gs-g98upq","1wcuj5q-fg88go","9ffju2-asybhy","hg1hbl-1lvypot",42,""],
 "1yhe8w1-1x92zef":["ACT-27-18","1ffngo4-1u8zs1g","9ffju2-asybhy","9ffju2-asybhy","1b7ld9k-1d1uq7c",211,""],
 "9m2pvx-1pplw37":["IF-27-03","yyufwa-fc51w8","1wcuj5q-fg88go","9ffju2-asybhy","nu9mnd-1m6vs4x",42,""],
 "8tph7t-14my9xr":["ACT-27-12","2pf3gx-fp83xv","1wcuj5q-fg88go","1wcuj5q-fg88go","nd8xjc-1fiqrra",242,""],
 "1u6xzn6-gp7obw":["IF-27-04","8edt4x-1xp8f31","1wcuj5q-fg88go","9ffju2-asybhy","1wvloqv-1reyzwt",42,""],
 "1yhegkb-12t1nfj":["ACT-27-20","17i74yn-1sswmev","9ffju2-asybhy","9ffju2-asybhy","1vx0ef5-tgb4oz",236,""],
 "1yp85s4-13tut2i":["ACT-27-14","m61sre-1hfknto","1wcuj5q-fg88go","1wcuj5q-fg88go","3t21-1x3o5rv",3,""],
 "4tkvaq-wp9plw":["ACT-27-05","dhywo7-n1a29x","1wcuj5q-fg88go","1wcuj5q-fg88go","nd8xjc-1fiqrra",214,""],
 "1knxgm7-4ezkfh":["ACT-27-06","12ob6l2-15uaf0k","1wcuj5q-fg88go","1wcuj5q-fg88go","13efwch-efmhqb",243,""],
 "1yhepji-j6fs2u":["ACT-27-17","1imx7kf-111cpth","1wcuj5q-fg88go","1wcuj5q-fg88go","nd8xjc-1fiqrra",244,""],
 "cz7y43-166kxev":["IF-27-08","15fsbld-4g1zt3","1wcuj5q-fg88go","9ffju2-asybhy","1i4s89o-vutm7y",42,""],
 "1ygvmi5-hkewln":["ACT-27-19","6wi9o9-bj87d1","9ffju2-asybhy","9ffju2-asybhy","1b7ld9k-1d1uq7c",211,""],
 "4tr4ro-98zw0w":["ACT-27-07","16ulail-10yce2l","1wcuj5q-fg88go","1wcuj5q-fg88go","nd8xjc-1fiqrra",245,""],
 "1ko2pce-n0xssa":["ACT-27-08","uo95vr-hjcjf","1wcuj5q-fg88go","1wcuj5q-fg88go","nd8xjc-1fiqrra",246,""],
 "54tcrx-vmgqz5":["IF-27-06","14msseb-1xvmggr","1wcuj5q-fg88go","9ffju2-asybhy","5r0srm-7lx2bq",240,""],
 "4tmpoo-1jzfl1m":["ACT-27-09","1vweuzw-i621v0","1wcuj5q-fg88go","1wcuj5q-fg88go","1vs8ptx-1czy02f",3,""],
 "1v2rkm7-1aq79a1":["IF-27-01","1vmaer9-siskzl","1wcuj5q-fg88go","9ffju2-asybhy","cmfxvw-16vndva",8,""],
 "4tn56v-1octhcf":["ACT-27-10","ya0qyf-1fto4cl","9ffju2-asybhy","9ffju2-asybhy","19vdeba-1eaxzt4",3,""],
 "iedb3y-ifoctc":["ACT-27-16","j0s5b7-rj839f","9ffju2-asybhy","9ffju2-asybhy","1wz8b0l-w2bto7",3,""],
 "4tm22z-1i94n5p":["ACT-27-11","74yyi3-1mqptgd","9ffju2-asybhy","9ffju2-asybhy","1wz8b0l-w2bto7",67,""],
 "1v2ri28-dc4er4":["IF-27-02","t23afq-y33fzm","9ffju2-asybhy","1wcuj5q-fg88go","qi87ah-457tor",8,""],
 "1ktg1rz-1r4b403":["ACT-28-01","cofuco-w87cbw","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","3t21-1x3o5rv",3,""],
 "1ktghrj-1al3bp1":["ACT-28-02","1108np3-pj51fn","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","3t21-1x3o5rv",3,""],
 "1ktfco9-1e0m399":["ACT-28-03","1018ert-1jwdl93","1wcvpl1-m0m1qr","1wcvpl1-m0m1qr","1vs8ptx-1czy02f",247,""],
 "30mpny-e3z1cc":["IF-28-01","1jd5ous-ebqlnm","1wcvpl1-m0m1qr","9ffju2-asybhy","wszyby-1ujzhfq",12,""],
 "po9mpo-z9gj62":["ACT-28-16","ssa9eu-1vi82ou","9ffju2-asybhy","9ffju2-asybhy","1az37bz-djwznf",3,""],
 "1ktfma5-12nz6p9":["ACT-28-04","11mtb0x-yjewcl","9ffju2-asybhy","9ffju2-asybhy","2xgp2d-1c0cdkd",3,""],
 "30m6kv-16z33ep":["IF-28-08","1ialctj-16qh9ml","9ffju2-asybhy","1wcvpl1-m0m1qr","1dr0pl0-1rkt9x4",12,""],
 "1ktewj1-eivmlp":["ACT-28-05","gpm2r1-9ym9gx","9ffju2-asybhy","9ffju2-asybhy","1wz8b0l-w2bto7",248,""],
 "30gyrd-1usjee3":["IF-28-02","41yyko-4hwwag","9ffju2-asybhy","1wcvpl1-m0m1qr","hyrukv-1rpm2en",12,""],
 "ieergv-t8vc9n":["ACT-28-17","19oca2t-1s6cqr3","1wcuj5q-fg88go","1wcuj5q-fg88go","1j8ini6-br9wq2",249,""],
 "uo0k0w-foo092":["IF-28-13","17rtk23-x059ll","1wcuj5q-fg88go","9ffju2-asybhy","1n609fj-kk0xbv",42,""],
 "iedk62-74mz3k":["ACT-28-18","et9pkd-iu89qh","9ffju2-asybhy","9ffju2-asybhy","k6g1zy-1x5g6pc",250,""],
 "iecb89-67go4t":["ACT-28-19","nnjiao-1nfgpog","1wcuj5q-fg88go","1wcuj5q-fg88go","1j8ini6-br9wq2",251,""],
 "unzfds-c937no":["IF-28-14","qpr3ce-1t6w0mq","1wcuj5q-fg88go","9ffju2-asybhy","bghptw-1rnejx0",42,""],
 "ieemuv-11uhjrt":["ACT-28-20","9sk2f1-hv1qrj","9ffju2-asybhy","9ffju2-asybhy","k6g1zy-1x5g6pc",252,""],
 "1ktfk55-1gss7el":["ACT-28-06","z9josm-i620yk","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","1vs8ptx-1czy02f",3,""],
 "30hvpt-1bp5c3p":["IF-28-03","cvf412-1t9076c","1wcu7ax-1tyjg29","9ffju2-asybhy","1n0nc8h-efpff",8,""],
 "1ktenh5-1s7u5tn":["ACT-28-07","12mys7s-18taixu","9ffju2-asybhy","9ffju2-asybhy","1wz8b0l-w2bto7",3,""],
 "1ktem9u-pwc8qk":["ACT-28-08","758x6h-1jb8xv5","9ffju2-asybhy","9ffju2-asybhy","1wz8b0l-w2bto7",3,""],
 "30qu5o-mlfvgi":["IF-28-04","1kqe0fi-iudola","9ffju2-asybhy","1wcu7ax-1tyjg29","10mvglo-yokcv0",8,""],
 "30l8yw-18l62fa":["IF-28-09","17gc2v0-1ej7bic","9ffju2-asybhy","1wcu7ax-1tyjg29","1jpnv5g-1u4006y",8,""],
 "1ktg0lk-1hqccba":["ACT-28-09","1k8mzaq-k61ovw","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","1vs8ptx-1czy02f",7,""],
 "1ktfhq0-mtng8m":["ACT-28-10","1l6hxxk-164j7zg","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","1vs8ptx-1czy02f",253,""],
 "po0gkj-zkj4r":["ACT-30-30","1watf78-1af8jv8","9ffju2-asybhy","9ffju2-asybhy","1owbkn0-qfpbc2",213,""],
 "8tis4s-18oqvbw":["ACT-30-22","m7b4k9-gpv6ip","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","i37y8s-gxtmfc",254,""],
 "1wpn4gc-cw6rq4":["IF-28-10","nj78ko-17edipk","9ffju2-asybhy","1wcu7ax-1tyjg29","1wbrz3n-1hcqyzt",255,""],
 "v8zuv6-m5ehfg":["ACT-30-06","1kyzfaq-dj81q6","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","i37y8s-gxtmfc",256,""],
 "1wpmrb4-epwv60":["IF-28-11","12qlcyc-1pkxlde","1wcu7ax-1tyjg29","9ffju2-asybhy","3rq4au-1kfisoq",255,""],
 "1wpo4kb-1ejxk97":["IF-28-12","2dmr9y-lfn0ou","1wcu7ax-1tyjg29","9ffju2-asybhy","1y6y1tg-oik7v8",42,""],
 "1ktgyn9-1m5dya7":["ACT-28-11","14oakm9-w637d9","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","1vs8ptx-1czy02f",213,""],
 "30m90i-xhrp9w":["IF-28-05","x9wcp2-1j1875i","1wcu7ax-1tyjg29","9ffju2-asybhy","iuz2fo-iqqfb4",181,""],
 "1ktejkx-1pqql67":["ACT-28-12","t5td3w-1kx9fw8","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",199,""],
 "1ktj1qn-184ob5p":["ACT-28-13","1y8ovwr-ioxq4v","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",213,""],
 "iedt8f-1pwwl9v":["ACT-28-21","1eqjagj-1vzj9e3","1wcuj5q-fg88go","1wcuj5q-fg88go","1j8ini6-br9wq2",257,""],
 "unzr5i-brut62":["IF-28-15","1hofn5p-1e1zdxp","1wcuj5q-fg88go","9ffju2-asybhy","1sdumq1-1da2p1x",42,""],
 "iect6b-cptvc3":["ACT-28-22","es4fdn-16pisqx","9ffju2-asybhy","9ffju2-asybhy","k6g1zy-1x5g6pc",258,""],
 "iedi16-1s3nlny":["ACT-28-23","1vu14uu-1eh5t10","1wcuj5q-fg88go","1wcuj5q-fg88go","1j8ini6-br9wq2",259,""],
 "unss4w-h97yuc":["IF-28-16","x16jo8-1f10tce","1wcuj5q-fg88go","9ffju2-asybhy","1cfx6re-1p483ag",42,""],
 "iechhn-89i88z":["ACT-28-24","9rry2z-6h6iwb","9ffju2-asybhy","9ffju2-asybhy","k6g1zy-1x5g6pc",260,""],
 "1ktect4-gz18n0":["ACT-28-14","1n3g9t3-14e82a7","1wcvpl1-m0m1qr","1wcvpl1-m0m1qr","cft126-a7qxpy",3,""],
 "30l1ua-84kzmy":["IF-28-06","fmfdsz-8gyiep","1wcvpl1-m0m1qr","9ffju2-asybhy","8if5fo-qsil2a",8,""],
 "1ktgz94-1b0ukse":["ACT-28-15","1ftskf9-1483mq1","9ffju2-asybhy","9ffju2-asybhy","1wz8b0l-w2bto7",261,""],
 "30lamr-1u7e539":["IF-28-07","1rkz103-11joup7","9ffju2-asybhy","1wcu49f-1gl02qb","1hkjwxh-1s26xhp",181,""],
 "1oql34m-1n83bsk":["ACT-29-01","16chy8m-1cnp7sy","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",213,""],
 "1c4wy31-149si5":["IF-29-01","68obb3-1ex67y5","1wcu49f-1gl02qb","1wcvpl1-m0m1qr","1iklj7v-hg3m7r",181,""],
 "1p0zbhg-1t6ifoq":["ACT-29-02","1jb338n-v2fzgh","1wcvpl1-m0m1qr","1wcvpl1-m0m1qr","3t21-1x3o5rv",3,""],
 "1oqk90h-8c6vr1":["ACT-29-03","17lum8k-1iqxj4i","1wcvpl1-m0m1qr","1wcvpl1-m0m1qr","3t21-1x3o5rv",262,""],
 "1oqn3pv-2olquf":["ACT-29-05","1ckgypr-kwnhpr","1wcvpl1-m0m1qr","1wcvpl1-m0m1qr","1vs8ptx-1czy02f",247,""],
 "1c52a4w-1wrdy10":["IF-29-04","1vx1ddr-15um2mj","1wcvpl1-m0m1qr","9ffju2-asybhy","5sydr4-1ucmwgq",12,""],
 "1oqlgxk-5tcfq4":["ACT-29-06","gxjhgq-mgzns2","9ffju2-asybhy","9ffju2-asybhy","1wz8b0l-w2bto7",248,""],
 "1c4xp9f-z7kt0n":["IF-29-05","cl4fgl-16wwupl","9ffju2-asybhy","1wcvpl1-m0m1qr","vvyvqf-4x2qaf",12,""],
 "unzhcm-1190q4":["IF-29-15","17rtk23-x059ll","1wcuj5q-fg88go","9ffju2-asybhy","1n609fj-kk0xbv",42,""],
 "uo05jh-10ttn0z":["IF-29-16","qpr3ce-1t6w0mq","1wcuj5q-fg88go","9ffju2-asybhy","bghptw-1rnejx0",42,""],
 "1c4v52u-4fz2e2":["IF-29-02","1aqyguj-vsqdp3","1wcvpl1-m0m1qr","9ffju2-asybhy","n6dipo-1huuq2s",181,""],
 "p22zlo-1wjbkes":["ACT-29-17","2cui8-1tqvh92","9ffju2-asybhy","9ffju2-asybhy","f6nkml-1ahpyvh",213,""],
 "1p0vzcq-qt4ctq":["ACT-29-04","1ovjn15-n08x91","9ffju2-asybhy","9ffju2-asybhy","148os8h-1hd73gt",213,""],
 "1c4vdn1-1bjzrlz":["IF-29-03","1xb8d7v-1v9br1n","9ffju2-asybhy","1wcvpl1-m0m1qr","1reotz2-4zxlyk",181,""],
 "t9ktzj-1d9ezpb":["ACT-29-16","xw1pdr-1bj221b","9ffju2-asybhy","9ffju2-asybhy","1wz8b0l-w2bto7",213,""],
 "1c4vf35-ue3fpr":["IF-29-11","5oum3o-13b1t4s","9ffju2-asybhy","1wcvpl1-m0m1qr","djyw1l-1hurqch",181,""],
 "1p0us46-1xn790a":["ACT-29-07","5iyt5m-1mp971q","1wcvpl1-m0m1qr","1wcvpl1-m0m1qr","1vs8ptx-1czy02f",220,""],
 "1p0zbs4-7oo0vo":["ACT-29-08","lkqbd3-14vgodr","1wcvpl1-m0m1qr","1wcvpl1-m0m1qr","1vs8ptx-1czy02f",67,""],
 "1p0zjg4-sfxn76":["ACT-29-11","1npxpo7-u1wykj","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","1vs8ptx-1czy02f",263,""],
 "po0thg-9ggr7q":["ACT-29-18","5xaz6m-1nox746","9ffju2-asybhy","9ffju2-asybhy","1wz8b0l-w2bto7",213,""],
 "1wpmrud-1o6dww3":["IF-29-13","1qcbtpf-196xxff","9ffju2-asybhy","1wcu7ax-1tyjg29","6sxnvz-1d01anr",255,""],
 "1wpo1lr-1vp49mf":["IF-29-14","3dzv8h-189cprn","1wcu7ax-1tyjg29","9ffju2-asybhy","ndo471-1n0e50f",255,""],
 "1c4xlx7-8xp7v3":["IF-29-06","1hd4mps-16ldh28","1wcu7ax-1tyjg29","9ffju2-asybhy","e08s7w-ovbny0",181,""],
 "6rkdnt-1h8vouh":["ACT-29-14","169winy-10b1qji","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",213,""],
 "1c4wv6y-yjg6zc":["IF-29-07","rox51k-leicko","9ffju2-asybhy","1wcvpl1-m0m1qr","6r1ass-hvu462",181,""],
 "1p0vybm-zyhs7w":["ACT-29-09","4t97dt-svfu2t","1wcvpl1-m0m1qr","1wcvpl1-m0m1qr","cft126-a7qxpy",67,""],
 "1p0yv6b-1g94ilt":["ACT-29-10","jzb4if-1qa1q4l","1wcvpl1-m0m1qr","1wcvpl1-m0m1qr","cft126-a7qxpy",72,""],
 "6rluym-1o19g0y":["ACT-29-15","z8r4hs-6h66j4","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",264,""],
 "1c5355l-iy2aid":["IF-29-12","tcsuw1-14cdmjd","9ffju2-asybhy","1wcvpl1-m0m1qr","nzp80s-kc7tu0",12,""],
 "1p0wuxu-mr7np6":["ACT-29-13","htuafk-9jg9tk","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",36,""],
 "unzqu7-7gv5el":["IF-29-17","1hofn5p-1e1zdxp","1wcuj5q-fg88go","9ffju2-asybhy","1sdumq1-1da2p1x",42,""],
 "untbjl-1z04bmf":["IF-29-18","x16jo8-1f10tce","1wcuj5q-fg88go","9ffju2-asybhy","1cfx6re-1p483ag",42,""],
 "1c4vgie-10w35y8":["IF-29-08","14e2bbd-14yw9lb","1wcvpl1-m0m1qr","9ffju2-asybhy","1qlnizv-uhwhg9",8,""],
 "1oqllpz-g3xfnv":["ACT-29-12","1nr14pt-f8cm3j","9ffju2-asybhy","9ffju2-asybhy","1wz8b0l-w2bto7",261,""],
 "1c4vvnr-j2of79":["IF-29-09","1v0pmy3-1g3em8r","9ffju2-asybhy","1wcvpl1-m0m1qr","iha32c-11cb5m2",12,""],
 "1c4xkzm-zcotfo":["IF-29-10","3nc2kv-1fr5vkt","9ffju2-asybhy","1wcu49f-1gl02qb","1xutkqm-1yrxn4a",181,""],
 "2ccu0i-184exag":["ACT-30-19","4vmcck-qqbh66","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","cft126-a7qxpy",213,""],
 "1ywtiws-fslzw4":["IF-30-17","1ps8c8w-1bg6vai","1wcu7ax-1tyjg29","1wcu1hw-4tvbuq","1ypiwb5-1ggv25d",181,""],
 "t9glyq-1v9rp04":["ACT-30-23","b1ypmu-5xpcx8","1wcu1hw-4tvbuq","1wcu1hw-4tvbuq","3t21-1x3o5rv",213,""],
 "1ywvj7t-1coecv5":["IF-30-18","1mdz0hp-1xpruet","1wcu1hw-4tvbuq","1wcw9cq-maoq8g","1cf1ejx-249h4d",181,""],
 "1yww5qc-13x8jhw":["IF-30-19","izhzko-1c3q6t6","1wcw9cq-maoq8g","9ffju2-asybhy","1cjapmb-13wsww3",181,""],
 "po0dgo-sgzzye":["ACT-30-29","1d9r1yp-5qb7nv","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",262,""],
 "2chi7e-1vh54dm":["ACT-30-20","1fwho5w-aog68i","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",213,""],
 "1ywrjqz-12rxe3j":["IF-30-20","1qg71m8-7o90tc","9ffju2-asybhy","1wcw9cq-maoq8g","1ipihkk-1vhs2hq",12,""],
 "t6ygvo-zdo6mm":["ACT-30-24","169d0yt-1dcwpf3","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",213,""],
 "a6z5nj-4mqakf":["IF-30-01","1qdgule-8bp6re","9ffju2-asybhy","1wcu7ax-1tyjg29","4n3uw0-w2ikf0",181,""],
 "qqevdl-biztgf":["ACT-30-01","7owp1l-1fpi4rb","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","cft126-a7qxpy",3,""],
 "1vxq12n-11sb0dz":["ACT-30-02","1ehrinl-1tjfq5f","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","cft126-a7qxpy",3,""],
 "a70sfx-twzgo1":["IF-30-02","s4u3ks-zi0t8o","1wcu7ax-1tyjg29","9ffju2-asybhy","pu7g9i-1yxz1se",12,""],
 "t9kip2-1oxhw6":["ACT-30-25","c0g32k-5aqye0","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",262,""],
 "a6y8lq-lvmcqa":["IF-30-06","15i0plw-1xer1do","1wcu1hw-4tvbuq","9ffju2-asybhy","1khj0rq-1n166tm",12,""],
 "qqjb0k-g7m7ci":["ACT-30-03","168d24t-v51121","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",3,""],
 "1vxphs6-6ehzjm":["ACT-30-04","ddt0ou-16fm8xi","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",3,""],
 "a6rbye-2e0a0c":["IF-30-03","1kqnsrm-1338cyg","9ffju2-asybhy","1wcu7ax-1tyjg29","vdvrsq-vlqx5c",8,""],
 "a73kdz-y5qt91":["IF-30-14","6qnxb0-1hb8ez8","9ffju2-asybhy","1wcu7ax-1tyjg29","icniwp-1r05xgj",12,""],
 "a6yksn-14n4v07":["IF-30-04","13jipcz-1f5ryuj","1wcu7ax-1tyjg29","9ffju2-asybhy","9nvim-1r1armc",9,""],
 "qqfdie-v4wpwm":["ACT-30-05","renal1-1jvzexf","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",265,""],
 "6zf5mu-1mr9kui":["IF-30-22","nj78ko-17edipk","9ffju2-asybhy","1wcu7ax-1tyjg29","1wbrz3n-1hcqyzt",255,""],
 "6zbzzm-149dboo":["IF-30-21","12qlcyc-1pkxlde","1wcu7ax-1tyjg29","9ffju2-asybhy","3rq4au-1kfisoq",255,""],
 "1u6z8e7-vuieyl":["IF-30-23","2dmr9y-lfn0ou","1wcu7ax-1tyjg29","9ffju2-asybhy","1y6y1tg-oik7v8",42,""],
 "qqj8pg-1or2448":["ACT-30-07","8l3hkg-ry8u6","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","1vs8ptx-1czy02f",3,""],
 "a70lsm-3r0fc4":["IF-30-05","vobelm-1x2jmtk","1wcu7ax-1tyjg29","9ffju2-asybhy","sdjgxd-gnah8d",8,""],
 "t9j3dv-15fyk8h":["ACT-30-26","st6ez9-1v32hpn","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",30,""],
 "qqg9xm-ts7bxc":["ACT-30-08","hi50bh-kitaez","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",265,""],
 "qqeh9v-1a5x0yx":["ACT-30-09","15coc68-1bmxrx2","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",266,""],
 "1vxu8yj-yrhv81":["ACT-30-10","15dkbmz-1mxshdl","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",267,""],
 "po4rqd-1ussw1f":["ACT-30-28","13gays4-7yjogu","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",28,""],
 "qqhiyv-1lxv069":["ACT-30-11","pfyxta-15f48a0","9ffju2-asybhy","9ffju2-asybhy","10jh8ap-216zgh",28,""],
 "1vxpidg-63yuty":["ACT-30-12","7d1967-1id6m8j","9ffju2-asybhy","9ffju2-asybhy","10jh8ap-216zgh",28,""],
 "qqf2un-216szj":["ACT-30-13","1i68t1z-148wnwj","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",199,""],
 "a6ylwf-122fvbn":["IF-30-07","1pxjmwm-11ga2ia","9ffju2-asybhy","1wcu7ax-1tyjg29","9g39wb-repr7d",12,""],
 "a6ytpo-1hcjhe0":["IF-30-15","1ujg4sr-1rqe7j9","9ffju2-asybhy","1wcu7ax-1tyjg29","65nl5d-cb59ch",12,""],
 "qqjw22-1io5ycs":["ACT-30-14","tffpds-1l3etdw","9ffju2-asybhy","9ffju2-asybhy","1wz8b0l-w2bto7",3,""],
 "ieeqyh-tpb93p":["ACT-30-32","sqsy38-1iu1tru","9ffju2-asybhy","9ffju2-asybhy","1wz8b0l-w2bto7",268,""],
 "a6yrff-1m4ak2j":["IF-30-10","1ositxm-1cpsjha","9ffju2-asybhy","1wcu7ax-1tyjg29","1pyradq-142lyk8",8,""],
 "a6xybo-5mu4ce":["IF-30-16","64n5sq-tvplp8","9ffju2-asybhy","1wcu7ax-1tyjg29","1m35d7v-13gou9f",8,""],
 "6rkfnb-hjxs2z":["ACT-30-21","1ukdtj0-3w2eps","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",3,""],
 "a6yru8-vt6hj8":["IF-30-08","16skff6-c74zhw","9ffju2-asybhy","1wcu1hw-4tvbuq","1bunmid-1tzpi2j",8,""],
 "a6zvl5-ln5x5h":["IF-30-09","5nj251-caxdnv","1wcu1hw-4tvbuq","9ffju2-asybhy","gex13-mlqh95",8,""],
 "p1yj03-1673jx1":["ACT-30-27","yofozs-158f9e8","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",3,""],
 "qqf8ni-1ugb2yy":["ACT-30-15","ft344x-1rj2owj","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","1vs8ptx-1czy02f",3,""],
 "1vwjygr-1mt7psx":["ACT-30-16","1rwckfu-179a1gu","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","cft126-a7qxpy",3,""],
 "1ypa2eg-1954b1c":["ACT-30-31","1if7486-1o366z2","1wcvpl1-m0m1qr","1wcvpl1-m0m1qr","gy6efs-17t4n8a",3,""],
 "a72du1-7ub8s9":["IF-30-12","1i88mje-5mb5ww","1wcvpl1-m0m1qr","9ffju2-asybhy","1ny01mb-k9au91",181,""],
 "qqi7is-19f6eka":["ACT-30-17","ywqkwv-a5wfcx","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",36,""],
 "qqhsc0-1szahbm":["ACT-30-18","gsthxz-1m64onn","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",213,""],
 "a732eg-j3vopu":["IF-30-11","1c0m2hn-15y3bab","9ffju2-asybhy","1wcvpl1-m0m1qr","1faqjys-1vq95pk",181,""],
 "a6yhqu-anr8ag":["IF-30-13","i6w1tj-1x5dh4p","9ffju2-asybhy","1wcu49f-1gl02qb","1nt1o9c-32avhm",181,""],
 "1i657p4-14w8xxy":["ACT-31-01","5oexps-j0xvns","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","cft126-a7qxpy",3,""],
 "1ga9blo-1xrphs6":["IF-31-01","152zrwa-6dyl86","1wcu7ax-1tyjg29","9ffju2-asybhy","1cogr9p-c2zvt3",12,""],
 "1i69r7e-18000sg":["ACT-31-02","yiozmh-amerrz","9ffju2-asybhy","9ffju2-asybhy","j3lamy-1wmgx5q",3,""],
 "cl4yqr-onm40b":["ACT-31-03","29p96j-1vfiaa9","9ffju2-asybhy","9ffju2-asybhy","hqntnq-1v1sqmw",3,""],
 "1ga7vk5-g9x68j":["IF-31-06","tb1qpm-145brue","9ffju2-asybhy","1wcu7ax-1tyjg29","a5m9iq-df77x4",12,""],
 "p1x77e-1cf4ft0":["ACT-31-10","3in2le-17k6dcy","9ffju2-asybhy","9ffju2-asybhy","gz14df-id90rd",28,""],
 "1i675wo-1fykh0i":["ACT-31-04","ejidvs-544436","9ffju2-asybhy","9ffju2-asybhy","n0d0ud-1ume8f7",269,""],
 "1ga96tu-5adcfe":["IF-31-02","4mfp52-gxx7qa","9ffju2-asybhy","1wcu7ax-1tyjg29","13ro9md-2wx3fp",12,""],
 "1gae2rl-1m7q7op":["IF-31-03","chalju-1mtouno","1wcu7ax-1tyjg29","9ffju2-asybhy","z9y07k-1vlqpie",12,""],
 "p1y3b9-qec6ej":["ACT-31-11","atudfr-1rtxvon","9ffju2-asybhy","9ffju2-asybhy","1rsgual-z0ucpv",270,""],
 "1i69eyw-1h7dst2":["ACT-31-05","1j9ppo8-j2nn3s","9ffju2-asybhy","9ffju2-asybhy","123owai-18ph3g4",3,""],
 "cl3be7-1tzcc1z":["ACT-31-06","1eko67b-bt79kx","9ffju2-asybhy","9ffju2-asybhy","123owai-18ph3g4",3,""],
 "1gaelvo-4gjicc":["IF-31-04","ap0kbd-1mymxe5","9ffju2-asybhy","1wcu7ax-1tyjg29","fho5zr-g7qohl",8,""],
 "1gadtef-t4xfzp":["IF-31-07","97kivv-9jclux","9ffju2-asybhy","1wcu7ax-1tyjg29","qff2eh-cstxu7",12,""],
 "1i66aj4-17w9xe4":["ACT-31-09","a32fnz-1krtc4p","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","cft126-a7qxpy",271,""],
 "p1u8ra-1p7ky7w":["ACT-31-12","12z97ly-cb2a2g","9ffju2-asybhy","9ffju2-asybhy","f6nkml-1ahpyvh",3,""],
 "1i662lb-1mp64ax":["ACT-31-07","77nuhy-n9mfra","9ffju2-asybhy","9ffju2-asybhy","1voqvd6-p666iy",7,""],
 "1i65nka-wphbpy":["ACT-31-08","tfidgf-bm398x","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",36,""],
 "1ga88jx-1m2bnij":["IF-31-05","n9mbj4-xkd23o","9ffju2-asybhy","1wcu49f-1gl02qb","h6ys26-11t1r5y",12,""],
 "uydw2a-1yyql2c":["ACT-32-01","ztdeis-1dpadbe","9ffju2-asybhy","9ffju2-asybhy","2npug3-14i2gwx",272,""],
 "uyocso-krog90":["ACT-32-02","b08p7o-1w7jmxc","9ffju2-asybhy","9ffju2-asybhy","1az37bz-djwznf",273,""],
 "uyd7p6-fp8ju8":["ACT-32-03","7h7lhr-srelvt","9ffju2-asybhy","9ffju2-asybhy","f7e02z-1ugpic9",7,""],
 "15lkxlc-17j3ss":["IF-32-01","j52sj3-1xnfpxj","9ffju2-asybhy","1wcu49f-1gl02qb","15gvppo-q17vje",15,""],
 "nycc82-18t008a":["ACT-32-12","gxsh0v-ygxiob","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",3,""],
 "1jlkpqi-12yplko":["ACT-33-01","ejstqy-1n9i402","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",3,""],
 "1rqmzo6-1xluw18":["ACT-33-02","eh469h-tf7fhp","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",3,""],
 "1jlj6op-1qrjv0d":["ACT-33-03","1yj08z4-199p8go","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",274,""],
 "1rlxfq3-153cgv1":["IF-33-01","7cu21s-19ssbes","1wcu49f-1gl02qb","9ffju2-asybhy","1ordl0y-16m443k",15,""],
 "p1ssdq-13qnels":["ACT-33-12","v7omld-sa6m3b","9ffju2-asybhy","9ffju2-asybhy","1az37bz-djwznf",2,""],
 "1rlz316-dt6ydi":["IF-33-02","f746jy-gj4ob0","9ffju2-asybhy","1wcu49f-1gl02qb","1cmowxu-7k11du",15,""],
 "1jlj6jm-1fumcv0":["ACT-33-04","1cd2oc5-ik7q39","1wcu49f-1gl02qb","1wcu49f-1gl02qb","1drzlzz-ywqt0j",3,""],
 "1jllgmt-fsuqkb":["ACT-33-09","12xpguc-d92v5e","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",3,""],
 "1jljfay-4d5gb0":["ACT-33-05","143gllt-17uzcsb","1wcu49f-1gl02qb","1wcu49f-1gl02qb","1drzlzz-ywqt0j",273,""],
 "1jlimha-teb43a":["ACT-33-06","1ib4syf-ib9ymv","1wcu49f-1gl02qb","1wcu49f-1gl02qb","1drzlzz-ywqt0j",3,""],
 "1jljcvv-1sp62n9":["ACT-33-07","824ce3-p7n9u1","1wcu49f-1gl02qb","1wcu49f-1gl02qb","1drzlzz-ywqt0j",179,""],
 "1rqeoc7-1q3t3mb":["ACT-33-08","82988c-nv9252","1wcu49f-1gl02qb","1wcu49f-1gl02qb","1drzlzz-ywqt0j",179,""],
 "1rqff6c-rff05a":["ACT-33-11","1gmz5g6-46b8pw","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",113,""],
 "1jllkpq-1oohtly":["ACT-33-10","13sgxyy-6tekg6","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",113,""],
 "1fhb0oh-1579ubr":["ACT-34-01","13yg6bw-1u66o68","1wcvpl1-m0m1qr","1wcvpl1-m0m1qr","1drzlzz-ywqt0j",3,""],
 "1fhcluq-1ey97i2":["ACT-34-02","1nzgge0-rae4fo","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",275,""],
 "1fhbz0n-14t2vfv":["ACT-34-03","1k7f1dq-dkyzcq","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",205,""],
 "1fha8lw-1rzhxxw":["ACT-34-04","1e54z59-cx3j1n","1wcvpl1-m0m1qr","1wcvpl1-m0m1qr","3t21-1x3o5rv",247,""],
 "1fhf5h9-prmu7d":["ACT-34-05","i97j0t-f5mx8j","1wcvpl1-m0m1qr","1wcvpl1-m0m1qr","3t21-1x3o5rv",276,""],
 "1fhawvo-dlmdwo":["ACT-34-06","17d1fk4-1p6f4s2","1wcvpl1-m0m1qr","1wcvpl1-m0m1qr","3t21-1x3o5rv",3,""],
 "1fhg0cc-160mrau":["ACT-34-07","18obluq-p6hxfg","1wcvpl1-m0m1qr","1wcvpl1-m0m1qr","3t21-1x3o5rv",3,""],
 "1fhb1vy-9tij9i":["ACT-34-08","qukmrw-1tmj3si","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",277,""],
 "1d35gg7-1sqenfx":["ACT-34-09","snkzk8-1ambdf2","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",277,""],
 "1fhf5rf-e28g37":["ACT-34-10","wu13fw-ql2kuk","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",11,""],
 "1fhasbp-dcwh":["ACT-34-11","spfjeg-1mdmvdk","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",213,""],
 "1fhesxk-h1u8v8":["ACT-34-12","khzumm-pthbfq","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","cft126-a7qxpy",213,""],
 "1fhb1ci-17l7cyw":["ACT-34-14","t7ajoa-uhols6","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","3t21-1x3o5rv",3,""],
 "1d32a9e-nd8gsy":["ACT-34-15","18nj7cu-1swytwe","1wcu49f-1gl02qb","1wcu49f-1gl02qb","cft126-a7qxpy",3,""],
 "1fhad8h-120im0l":["ACT-34-16","taxzu0-6eyjro","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",3,""],
 "1d34qge-1jvds4k":["ACT-34-13","1n626j8-2abul6","1wcu7ax-1tyjg29","1wcu7ax-1tyjg29","3t21-1x3o5rv",278,""],
 "1fherme-k5evoi":["ACT-34-17","fkf9u5-1ckgsbr","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",273,""],
 "1d38cn9-1e10a91":["ACT-34-18","l7ohyo-rc7cuo","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",3,""],
 "1fhfj4o-1afhyni":["ACT-34-19","dt7i5y-px7f16","1wcu49f-1gl02qb","1wcu49f-1gl02qb","3t21-1x3o5rv",279,""],
 "14pk4jj-38pl41":["ACT-35-04","19jszam-1w4r76q","1wcrall-17i11wd","1wcrall-17i11wd","1drzlzz-ywqt0j",3,""],
 "14piszi-4qyw9c":["ACT-35-01","1rgst0p-1juptx3","1wcrall-17i11wd","1wcrall-17i11wd","3t21-1x3o5rv",247,""],
 "14q1eh8-bvsqhc":["ACT-35-02","qd8jgd-qfeqfn","1wcrall-17i11wd","1wcrall-17i11wd","3t21-1x3o5rv",33,""],
 "14pkiv0-1m9s0so":["ACT-35-03","uubitf-1s25pxx","1wcrall-17i11wd","1wcrall-17i11wd","3t21-1x3o5rv",3,""],
 "1ypf4bq-9kq6ag":["ACT-35-08","f4uz95-16hlirn","1wcrall-17i11wd","1wcrall-17i11wd","3t21-1x3o5rv",2,""],
 "1chccju-1e46x26":["IF-35-01","rzm5xx-1ebgvs7","1wcrall-17i11wd","9ffju2-asybhy","18lrjar-f5uuo3",9,""],
 "14q04aj-32cvrl":["ACT-35-05","1mfoe8y-t5t0e","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",280,""],
 "1chavww-15eceom":["IF-35-04","1wez3eb-109h96v","9ffju2-asybhy","1wcrall-17i11wd","1gnbx7o-n1sxzm",12,""],
 "1chccqk-pu2oa2":["IF-35-05","sdr0c8-bc36fu","1wcrall-17i11wd","9ffju2-asybhy","1rrg94j-xpz99l",9,""],
 "14q1gdx-1obypv":["ACT-35-06","oki2xm-1asjcze","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",3,""],
 "14pnm47-1mb7ubp":["ACT-35-07","plnrrd-1cyni25","9ffju2-asybhy","9ffju2-asybhy","tdcby6-u85gg8",281,""],
 "1chcbcm-wrlx20":["IF-35-02","1t2ku7d-1yea56l","9ffju2-asybhy","1wcrall-17i11wd","1le2hgm-6mnea8",12,""],
 "1chcqhr-6u5cwn":["IF-35-03","m76jrd-bk1u79","9ffju2-asybhy","1wcu49f-1gl02qb","fbk0ba-1wil8em",12,""],
 "1twwj38-16g90ri":["ACT-36-01","1dudq9d-eciqy3","1wcrall-17i11wd","1wcrall-17i11wd","3t21-1x3o5rv",205,""],
 "1twt9f9-d2omob":["ACT-36-11","9mbrvu-1uvp5p0","1wcrall-17i11wd","1wcrall-17i11wd","3t21-1x3o5rv",205,""],
 "po0ly1-1up5snl":["ACT-36-16","bez3kj-14r7izf","9ffju2-asybhy","9ffju2-asybhy","1b7ld9k-1d1uq7c",213,""],
 "1tws646-16mvzim":["ACT-36-02","13uf8c0-1v4bn4k","1wcuj5q-fg88go","1wcuj5q-fg88go","nd8xjc-1fiqrra",238,""],
 "3l6mvs-1vypw3q":["ACT-36-03","1357neh-szhjht","1wcuj5q-fg88go","1wcuj5q-fg88go","nd8xjc-1fiqrra",239,""],
 "1wql1p4-1fafvoe":["IF-36-01","lujv43-1hkxowh","9ffju2-asybhy","1wcuj5q-fg88go","nhgtel-18hvpjj",240,""],
 "1twuo7t-l58lhf":["ACT-36-04","14cq0a2-wsbiy8","1wcuj5q-fg88go","1wcuj5q-fg88go","ubgqiu-573c82",282,""],
 "po0vmr-15up9wt":["ACT-36-17","5y8uzc-1rna70k","9ffju2-asybhy","9ffju2-asybhy","1oyr5ly-neo0vw",283,""],
 "1twx1zo-84ar9k":["ACT-36-05","13e04cd-3ldi1n","1wcuj5q-fg88go","1wcuj5q-fg88go","ubgqiu-573c82",284,""],
 "1wpltbb-d8vqqj":["IF-36-02","luojl4-fvf5pe","9ffju2-asybhy","1wcuj5q-fg88go","1vuryio-xw9bcs",285,""],
 "1twrmtm-1t2x3ds":["ACT-36-06","135eybx-k5zxwb","1wcuj5q-fg88go","1wcuj5q-fg88go","1vs8ptx-1czy02f",254,""],
 "1wpml8r-1kx2wyr":["IF-36-03","ltpxmf-defk57","9ffju2-asybhy","1wcuj5q-fg88go","7ogd62-gi9v6u",255,""],
 "3lch6r-1mhavi1":["ACT-36-07","d8make-7k2cty","1wcuj5q-fg88go","1wcuj5q-fg88go","1vs8ptx-1czy02f",254,""],
 "1wpmv2v-asvwrv":["IF-36-04","aprcp0-18eokpi","9ffju2-asybhy","1wcuj5q-fg88go","pqzj91-8cxnc9",255,""],
 "1twrizi-9frvm4":["ACT-36-08","119od9z-15wk75","1wcuj5q-fg88go","1wcuj5q-fg88go","3t21-1x3o5rv",286,""],
 "1twwibb-qy7ld1":["ACT-36-09","4djnm1-rpwmhj","1wcuj5q-fg88go","1wcuj5q-fg88go","3t21-1x3o5rv",287,""],
 "1twscnk-1kxp4yq":["ACT-36-10","1na3skv-o72m4h","1wcuj5q-fg88go","1wcuj5q-fg88go","3t21-1x3o5rv",67,""],
 "1tws6n8-2ruct8":["ACT-36-12","185ntjy-5jf0wc","1wcuj5q-fg88go","1wcuj5q-fg88go","3t21-1x3o5rv",206,""],
 "1twrgfv-o5kvnp":["ACT-36-13","y8gmyc-hbnaq","1wcrall-17i11wd","1wcrall-17i11wd","3t21-1x3o5rv",279,""],
 "3l8470-g3b5nm":["ACT-36-14","1yhkq2a-119ycq8","1wcrall-17i11wd","1wcrall-17i11wd","3t21-1x3o5rv",279,""],
 "1twt0nx-1ihgkjx":["ACT-36-15","13y64oa-6b0eo2","1wcrall-17i11wd","1wcrall-17i11wd","3t21-1x3o5rv",205,""]
}};
const byCode=new Map(Object.values(catalog.defs).map(d=>[d[0],d]));
const aircraftId=Object.keys(catalog.roles).find(k=>catalog.roles[k][0]==='GAC-A6');
const bindingIssues={missing:'没有关联记录',ambiguous:'同一编号关联了多条记录',unmapped:'新增记录尚未配置动画',
 actor:'动作主体与关联记录不一致',peer:'动作对象已改变',name:'时序名称与源记录不一致',
 changed:'动作含义可能变化',direction:'传递方向不一致',links:'原承载或依赖关系已变化',
 role:'参与者缺失或不唯一',category:'接口类别缺失或不受支持',permission:'无法读取关联表'};
function linkedIndex(g,ids,field){
 const ix=new Map();
 for(const id of ids){
  const r=g.byId.get(id);if(!r)continue;
  const code=g.text(r,field);
  if(code)ix.set(code,ix.has(code)?null:r);
 }
 return ix;
}
async function readModel(base,fields,records){
 const u=dataGrid(fields,records);
 const collect=(g,keys)=>[...new Set(g.records.flatMap(r=>keys.flatMap(k=>g.cells(r,k))))];
 async function rows(keys,ids){
  const dests=new Set(keys.map(k=>u.dest(k)).filter(Boolean));
  if(dests.size!==1)throw Error('关联表不唯一');
  const table=await base.getTable([...dests][0]),meta=await table.getFieldMetaList();
  const result=[];
  if(typeof table.getRecordsByIds==='function'){
   try{
    for(let i=0;i<ids.length;i+=100){
     const batch=await table.getRecordsByIds(ids.slice(i,i+100));
     result.push(...(Array.isArray(batch)?batch:batch.records||[]));
    }
    if(new Set(result.map(r=>r?.recordId)).size===ids.length&&result.every(r=>r&&r.fields))return dataGrid(meta,result);
   }catch{/* fall through to paginated, read-only access */}
  }
  const chosen=new Set(ids),seen=new Set();result.length=0;
  let pageToken;
  do{
   const page=await table.getRecords({pageSize:200,pageToken});
   for(const rec of page.records)if(chosen.has(rec.recordId))result.push(rec);
   if(!page.hasMore)break;
   if(!page.pageToken||seen.has(page.pageToken))throw Error('分页重复');
   pageToken=page.pageToken;seen.add(pageToken);
  }while(true);
  return dataGrid(meta,result);
 }
 const keys=[['产生行为','复用的行为'],['关联接口信息'],['主执行者','相关方']];
 const fetch=(idx,extra=[])=>rows(keys[idx],[...new Set([...collect(u,keys[idx]),...extra])]).catch(()=>null);
 const [a,f]=await Promise.all([fetch(0),fetch(1)]);
 const p=await fetch(2,a?collect(a,['执行主体']):[]);
 const groups=new Map();
 for(const r of records){
  const candidates=new Map(),aliases=new Map();
  const refs=keys.map(k=>[...new Set(k.flatMap(n=>u.cells(r,n)))]);
  const add=(name,key)=>{
   if(!name)return;
   candidates.set(name,candidates.has(name)&&candidates.get(name)!==key?null:key);
  };
  add('GAC-A6',aircraftId);
  for(const id of refs[2]){
   const actor=p?.byId.get(id);if(!actor)continue;
   const key=idKey(id),name=principal(p,actor),known=catalog.roles[key];
   if(known&&known[0]===p.text(actor,'相关方编号')){
    add(name,key);add(known[1],key);aliases.set(key,name);
   }
  }
  const index=[a&&linkedIndex(a,refs[0],'行为编号'),f&&linkedIndex(f,refs[1],'接口编号')];
  groups.set(r.recordId,{uc:catalog.uc[idKey(r.recordId)],code:u.text(r,'场景用例编号'),a,f,p,candidates,index,aliases,
   main:new Set(u.cells(r,'主执行者').map(idKey)),linked:refs.slice(0,2)});
 }
 return groups;
}
function checkBinding(m,ctx){
 const code=m.tag,act=code.startsWith('ACT-'),iface=code.startsWith('IF-');
 const stop=(reason,extra)=>({state:reason==='unmapped'?'pending':'conflict',note:bindingIssues[reason]||reason,reason,neutral:true,...extra});
 const from=ctx.candidates?.get(m.from),to=ctx.candidates?.get(m.to);
 if(!from||!to)return stop(!ctx.p?'permission':'role');
 if(!act&&!iface)return !code&&!m.self&&from!==aircraftId&&to!==aircraftId?
   {state:'dialogue',note:'相关方之间的直接交互',action:'send'}:stop('missing');
 const g=act?ctx.a:ctx.f,ix=ctx.index?.[act?0:1];
 if(!g||!ix)return stop('permission');
 if(!ix.has(code))return stop('missing');
 const rec=ix.get(code);if(!rec)return stop('ambiguous');
 const id=idKey(rec.recordId),def=catalog.defs[id],name=g.text(rec,act?'行为名称':'承载数据');
 const details={recordKey:id,code,sourceName:name};
 if(compactText(name)!==compactText(m.title))return stop('name',details);
 if(act){
  const who=g.cells(rec,'执行主体');
  if(who.length!==1||idKey(who[0])!==from)return stop('actor',details);
 }else{
  const ends=g.text(rec,'方向').split('→').map(x=>ctx.candidates.get(x.trim()));
  if(ends.length!==2||ends[0]!==from||ends[1]!==to)return stop('direction',details);
 }
 if(def&&def[0]!==code&&byCode.has(code))return stop('编号已被其他记录使用',details);
 const category=iface?g.text(rec,'接口类别'):'';
 if(iface&&!['人员','能量','物料','信息'].includes(category))return stop('category',details);
 if(!def){
  if(act||byCode.has(code))return stop('unmapped',details);
  return genericInterface(category,details,'新接口按类别演示');
 }
 if(def[2]!==from||def[3]!==to)return stop(act?'peer':'direction',details);
 const approved=catalog.recipes[def[5]],renamed=def[1]!==fingerprint(compactText(name));
 const relChanged=sigLinks(g,rec,act?axis:ports)!==def[4];
 if(act&&relChanged)return stop('links',details);
 if(iface&&(approved[1]!==category||renamed||relChanged))return genericInterface(category,details,
   approved[1]!==category?'接口类别已变化，已按新类别显示':relChanged?'收发关联变化，按类别显示':'承载数据已变化，按类别显示');
 const [action,spec]=approved;
 if(act&&renamed){
  // A name edit may be grammatical or a different action. Do not let a
  // reused number, a shared noun, or a changed direction authorise motion.
  const canonical=def[6];
  const normalized=t=>compactText(t).replace(/^(?:执行|实施|进行)/,'');
  if(!canonical||normalized(canonical)!==normalized(name))return stop('changed',details);

 }
 const notice=renamed?'同义改名，沿用已核对动作':def[0]!==code?'编号变更，按原记录匹配':'';
 return {...details,state:notice?'review':'mapped',note:notice,action,token:def[6],
  spec:act&&spec?{kind:spec[0],caption:spec[1]}:null,
  medium:iface&&category!=='信息'?{category,glyph:action}:null,category};
}
function genericInterface(category,details,note){
 const glyph=({人员:'traveller',物料:'part',能量:'energyFlow',信息:'send'})[category];
 return {...details,state:'review',note,action:glyph,category,medium:category==='信息'?null:{category,glyph}};
}
function bindModel(raw,frames,ctx){
 if(!ctx)return;
 if(ctx.offline)ctx=offlineContext(raw);
 const changes=[];
 if(ctx.uc){
  if(ctx.uc[1]!==branchKey(raw))changes.push('分支条件或说明已变动');

 }else changes.push('用例尚未建立对照基线');
 if(raw.unknown?.length)changes.push('存在未识别的时序行');
 const primary=new Set((raw.boxes||[]).filter(b=>/主执行者|主角|主参与/.test(b.label)).flatMap(b=>b.members));
 const roles=new Map(raw.parts.map(p=>[p.alias,ctx.candidates?.get(p.name)]));
 const declared=new Set([...primary].map(a=>roles.get(a)).filter(Boolean));
 if(ctx.main&&declared.size&&(declared.size!==ctx.main.size||[...declared].some(k=>!ctx.main.has(k))))changes.push('主执行者与 A04 不一致');
 const names=new Map(raw.parts.map(p=>[p.alias,p.name]));
 for(const st of frames){
  const m={kind:'msg',self:st.frm===st.to,from:names.get(st.frm)||st.frm,to:names.get(st.to)||st.to,
    title:st.text,tag:st.code||'',directed:st.frm!==st.to&&st.code?.startsWith('ACT-')};
  st.binding=ctx.offline?offlineBinding(m,ctx):checkBinding(m,ctx);
 }
 finalizeBinding(raw,frames,ctx,changes,roles);
}
function inspectMapping(raw,text,context){
 const s=timeline(raw,text,context),rows=plan(s);
 const changes=[...(sourceBindings.get(s.steps)?.changes||[])];
 const list=rows.map(m=>({num:m.num,caption:mappingCaption(m),tag:m.tag,title:m.title,actors:m.actors,
  neutral:!!m.binding?.neutral,state:m.binding?.state||'pending',reason:detailReason(m),phase:m.phase,context:m.context,action:m.action}));
 return {list,changes,steps:rows.length,issues:list.filter(m=>!['mapped','dialogue'].includes(m.state)).length};
}

/* END UC-MODEL */
function timeline(raw,source='',context=null){
 const lines=source.split(/\r?\n/);
 const messageLines=lines.flatMap((line,i)=>/^\s*\w+\s*(?:--?>>|--?x|--?\)|--?>)\s*[+-]?\w+\s*:/.test(line)?[i+1]:[]);
 const frames=[],stack=[],notes=[],blocks=[],track=[],offset=[];
 const root={pending:[]};
 const active=()=>stack.map(g=>g.arms.at(-1));
 const scope=()=>active().map(controlTitle).join(' / ');
 let previous=null;
 function startArm(g,guard){
  const index=g.arms.length;
  const a={id:g.id,index,type:g.type,kind:index?g.type==='par'?'and':g.type==='critical'?'option':'else':g.type,
   guard:guard||'',start:frames.length,head:track.length,pending:[],notes:[]};
  g.arms.push(a);
  track.push({arm:a,parents:active().slice(0,-1)});
 }
 function finishArm(g){
  const a=g.arms.at(-1);
  a.stop=frames.length;a.limit=track.length;
  a.notes=a.pending.map(n=>n.text);delete a.pending;
 }
 function finishGroup(){
  const g=stack.pop();finishArm(g);
  g.end=frames.length-1;g.after=track.length;
  // Close before the next header. An empty arm still has its own row.
  (track.at(-1).close??=[]).push(g.id);
 }
 for(const st of raw.steps){
  const owner=stack.at(-1)?.arms.at(-1)||root;
  if(st.kind==='msg'){
   const n=frames.length,parents=active();
   const frame={...st,num:st.num??n+1,sourceRow:messageLines[n]||0,scope:scope(),notes:owner.pending,
    path:parents.map(a=>a.id+'-'+a.index),
    conditions:parents.map(({type,kind,guard,id,index,start})=>({type,kind,guard,id,index,start}))};
   owner.pending=[];frames.push(frame);previous=frame;
   offset.push(track.length);track.push({i:n,parents});
  }else if(st.kind==='note'){
   const note={where:st.over,text:st.text,scope:scope(),after:frames.length};
   notes.push(note);
   if(previous)previous.notes.push(note);else owner.pending.push(note);
  }else if(st.kind==='block'){
   const g={type:st.type,guard:st.guard,id:blocks.length,depth:stack.length,start:frames.length,arms:[]};
   blocks.push(g);stack.push(g);startArm(g,st.guard);previous=null;
  }else if(st.kind==='else'&&stack.length){
   const g=stack.at(-1);finishArm(g);startArm(g,st.guard);previous=null;
  }else if(st.kind==='blockend'&&stack.length){
   finishGroup();previous=null;
  }
 }
 while(stack.length)finishGroup();
 if(root.pending.length&&frames.length)frames.at(-1).notes.push(...root.pending);
 bindModel(raw,frames,context);
 fragments.set(frames,{track,offset,blocks});
 return {...raw,steps:frames,blocks,notes};
}
function structure(state){
 const rows=state.steps;
 if(!fragments.has(rows)){
  const offset=rows.map((_,i)=>i);
  fragments.set(rows,{track:offset.map(i=>({i,parents:[]})),offset,blocks:[]});
 }
 return fragments.get(rows);
}

// Only executed aircraft actions change the physical scene. A request, a route
// selection or an acknowledgement never moves the aircraft to a destination.
function initialFlight(rows){
 const acts=new Set(rows.filter(m=>m.from==='GAC-A6'&&m.self&&!m.tag.startsWith('IF-')).map(m=>m.title));
 const has=x=>acts.has(x);
 // A use case can start mid-flight. The opening loop is part of the
 // sequence diagram, even when there is no take-off message in this UC.
 const airborneCall=rows[0]?.conditions.some(c=>c.type==='loop'&&/^飞行全程|^飞行中/.test(c.guard))&&
   rows.some(m=>m.action==='call');
 let phase=airborneCall?'airborne':'station';
 if(!rows.some(m=>m.action==='lift')){
  if(has('执行紧急着陆')||has('根据迫降导引请求生成紧急着陆导引指令')||
    (has('下降至着陆点')&&rows.some(m=>m.conditions.some(c=>c.type==='loop'&&c.guard==='就地着陆开始至接地前'))))phase='urgent';
  else if(has('执行指点飞行'))phase='commanded';
  else if(has('执行备降'))phase='handover';
  else if(has('依据切换后的飞行计划引导航空器飞往备降点'))phase='select';
  else if(rows.some(m=>['avoidLeft','avoidRight','recenter'].includes(m.action)))phase='traffic';
  else if(has('按操控员的速度控制输入调节推力大小'))phase='manual';
  else if(has('按链路丢失策略自主保持安全飞行'))phase='link';
  else if(has('启动自主迫降并提供执行状态')||has('启动自主迫降并报告启动状态'))phase='warning';
 }
 return {phase,level:phase==='station'?0:1,contactStep:has('触地'),explicitLift:has('起飞至悬停高度')};
}
function advanceFlight(m,state){
 const t=m.title, prev=state.phase;
 let phase=prev,level=state.level;
 if(prev==='urgent'&&m.to==='GAC-A6'&&m.from==='起降场地'&&!m.lost&&/支撑反力与着陆冲击/.test(t)){
  phase='emergencyGround';state.level=level=0;
 }
 const alternate=prev==='divert'||prev==='alternate'||prev==='alternateFinal';
 switch(m.action){
  case 'lift':
   if(state.explicitLift&&t==='执行一键起飞'){
    phase='spool';m.action='prepareLift';
   }else {phase='takeoff';level=t.startsWith('起飞至')?0.72:0.45}
   break;
  case 'fly':
   if(t.startsWith('加速爬升'))phase='climb';
   else if(t==='执行指点飞行')phase='vector';
   else if(t==='执行备降'||t==='依据切换后的飞行计划引导航空器飞往备降点')phase='divert';
   else if(prev==='hold'||prev==='arrival')phase='arrival';
   else phase=alternate?'divert':'cruise';
   level=1;break;
  case 'avoidLeft':case 'avoidRight':case 'recenter':phase='avoid';level=1;break;
  case 'hover':phase=prev==='arrival'?'hold':prev==='traffic'||prev==='avoid'?'avoidHold':'hover';level=state.level||.72;break;
  case 'approach':phase=alternate?'alternateFinal':'final';level=t==='下降至悬停点'?0.42:0.61;break;
  case 'align':phase=alternate?'alternateFinal':'final';level=t==='对准着陆点'?Math.min(.57,level):level;break;
  case 'land':
   if(t==='执行紧急着陆'){phase='emergency';level=0}
   else {phase=alternate?'alternateFinal':'final';level=t==='执行一键降落'?Math.min(level,.82):state.contactStep?0.15:0}
   break;
  case 'contact':phase=alternate?'alternateGround':'landed';level=0;break;
 }
 if(m.self&&m.from==='GAC-A6'&&!m.tag.startsWith('IF-')){
  if(t==='抵达末航路点'&&level)phase='arrival';
  if(t==='切换至备降飞行计划'&&level)phase='alternate';
  if(/^启动自主迫降并(?:提供执行|报告启动)状态$/.test(t)&&level)phase='urgent';
  // With separate guidance, thrust and ground confirmation messages, keep
  // the last descent pose above the field until the contact guard has passed.
  if(level&&t==='按紧急着陆导引指令调节推力大小'){
   phase='emergency';m.action='decelerate';level=Math.min(level,.8);
  }else if(level&&t==='按紧急着陆导引指令调节推力方向'){
   phase='emergency';m.action='decelerate';level=Math.min(level,.62);
  }else if(prev==='emergency'&&m.action==='thrust'){
   level=Math.min(level,.19);
  }else if(t==='依据接地状态报告迫降着陆结果'){
   phase='emergencyGround';state.level=level=0;
  }
 }
 m.phase=phase;m.level=state.level;m.endLevel=level;m.airborne=state.level>0;
 state.level=level;
 state.phase=phase==='climb'?'cruise':phase==='emergency'&&!level?'emergencyGround':phase;
 if(m.action==='land'&&!level&&phase!=='emergency')state.phase=alternate?'alternateGround':'landed';
}
const phaseTitles={activeRoute:'沿当前航路继续',
 siteHold:'空中悬停',siteDescent:'就地下降',siteWait:'暂停下降',siteCheck:'核实接地',
 airborne:'飞行中',spool:'起飞准备',takeoff:'垂直起飞',climb:'爬升至巡航',cruise:'航路巡航',arrival:'末航路点',hold:'末点等待',hover:'悬停',
 final:'进近着陆',landed:'着陆区',select:'备降处置',alternate:'备降计划',divert:'备降航段',
 alternateFinal:'备降进近与着陆',alternateGround:'备降场地',urgent:'迫降处置',emergency:'紧急着陆',emergencyGround:'迫降现场',
 traffic:'空中避让',avoid:'管道避让',avoidHold:'避障悬停',manual:'远程操控',commanded:'远程指挥',vector:'指点飞行',
 link:'链路降级处置',warning:'飞行告警',handover:'操控权限移交'
};
function landscape(phase){
 switch(phase){
  case 'station':case 'spool':case 'takeoff':case 'hover':return 'port';
  case 'arrival':case 'hold':case 'final':case 'landed':return 'arrival';
  case 'alternateFinal':case 'alternateGround':return 'refuge';
  case 'urgent':case 'warning':return 'ridge';
  case 'siteHold':case 'siteDescent':case 'siteWait':case 'siteCheck':
  case 'emergency':case 'emergencyGround':return 'meadow';
  case 'divert':return 'valley';
  case 'avoid':case 'traffic':case 'avoidHold':return 'traffic';
  case 'manual':case 'vector':case 'commanded':case 'handover':case 'link':return 'suburb';
  default:return 'city';
 }
}

// The same "continue" command can resume a descent, not just a route.
// Resolve the enclosing task before selecting a movement. No step numbers
// or identifiers are used here so a reused action retains its local meaning.
const descentPhases=new Set(['siteHold','siteDescent','siteWait','siteCheck','emergency','emergencyGround']);
function descentFrame(m,previous){
 const {landingPart:part,action}=m;
 const prior=previous?.endLevel;
 let level=prior??m.level,end=level,phase=previous?.phase||m.phase;
 if(part==='start')phase='siteHold';
 if(part==='normal'){
   phase='siteDescent';
   if(action==='land')end=Math.min(level,.58);
   if(action==='thrust')end=Math.min(level,.40);
 }
 if(part==='loop'){
   if(!previous||!descentPhases.has(phase)||phase==='siteHold'){
     phase='siteDescent';
     if(!previous)level=end=.52;
   }
   if(action==='decelerate'||action==='thrust'&&phase==='emergency'){
     phase='emergency';
     // A late change to emergency guidance must never raise the aircraft.
     end=level*(action==='thrust'?.55:.82);
   }
   if(action==='hover'||(m.conditions.at(-1)?.guard.startsWith('本次着陆仍在暂停')&&action!=='resumeDescent'))phase='siteWait';
   if(action==='resumeDescent'){
     phase='siteDescent';end=level*.62;
   }
 }
 if(part==='impact'||part==='confirmed'){
   phase='emergencyGround';level=end=0;
 }
 if(part==='check'){
   // The sensor report alone does not prove contact. A visited support
   // reaction is independent evidence. Seeking directly has no such history.
   if(previous?.phase==='emergencyGround'){phase='emergencyGround';level=end=0;}
   else {phase='siteCheck';if(!previous)level=end=.15}
 }
 return {...m,phase,level,endLevel:end,airborne:level>0};
}
function bindDescent(rows){
 const inLoop=m=>m.conditions.some(c=>c.type==='loop'&&c.guard==='就地着陆开始至接地前');
 const impact=rows.find(m=>!m.lost&&m.from==='起降场地'&&m.to==='GAC-A6'&&m.title.includes('支撑反力与着陆冲击'));
 const verified=rows.find(m=>m.self&&m.from==='GAC-A6'&&m.title==='依据接地状态报告迫降着陆结果');
 if(!impact||!verified||impact.i>=verified.i||!rows.some(inLoop))return;
 let previous;
 for(const m of rows){
   const has=s=>m.conditions.some(c=>c.guard===s);
   const part=(has('尚未提交请求，操控员决定途中就地着陆')||has('操控链路可用，操控员决定途中就地着陆且尚未发令'))?'start':
     (has('已收到有效请求且未满足紧急着陆条件')||has('已收到有效着陆请求或已启动悬停后失联自动着陆，且无须紧急着陆'))?'normal':
     inLoop(m)?'loop':m.i>=verified.i?'confirmed':
     m.i>=impact.i?(has('A6 接触地面')?'impact':'check'):null;
   if(!part)continue;
   if(part==='loop'&&m.self&&m.from==='GAC-A6'&&m.action==='fly'&&m.title==='继续飞行')m.action='resumeDescent';
   m.landingPart=part;
   // Standalone previews do not borrow state from an unselected option.
   const scope=m.conditions.map(a=>a.id+'-'+a.index).join('/');
   const seen=previous&&(scope===previous.scope||scope.startsWith(previous.scope+'/'))?previous.m:null;
   Object.assign(m,descentFrame(m,seen));
   previous={scope,m};
 }
}
// Keep only a real playback edge. Jumping into another fragment, scrubbing
// through matrix cells and inspecting a skipped option cannot commit it.
function selectDescent(n,m){
 const pending=n.landing;
 n.landing=null;
 if(!m.landingPart){n.frame=null;return}
 if(pending?.target===m.i){
   n.frame=pending.restore?{...m,...pending.restore}:descentFrame(m,pending.before);
 }else if(n.m!==m)n.frame=m;
}

// Matrix cells use the enclosing scope. Playback additionally inherits only
// the edge just traversed. A command, an option and a report are not motion.
function initialTask(initial,task){
 const inferred={select:'pending',traffic:'current',handover:'current',urgent:'landing',link:'current'};
 return {...initial,task:task||inferred[initial.phase]||'route',paused:false,mode:'unknown',link:'unknown',grounded:false};
}
function taskFrame(m,before,live=false){
 const t=m.eventName??m.title;
 const event=m.binding?.neutral||m.lost?'':t;
 const self=m.self&&m.from==='GAC-A6'&&m.tag.startsWith('ACT-');
 const after={...before};
 const landing=m.landingPart;
 let f={...m};
 if(live||!landing){
   if(landing)f=descentFrame(f,{phase:before.phase,endLevel:before.level});
   else{
    if(m.conditions.some(a=>a.guard.includes('以 A6 已在空中悬停为起始状态'))&&after.level>0)after.phase='siteHold';
    // Recompute the transition from the state reached by the chosen arm.
    const transition={...m,title:event,action:m.binding?.action||m.action};
    // A single-step preview of touchdown must not replay a descent
    // from the altitude before the optional approach.
    if(!live&&transition.action==='contact'&&after.level>0)after.level=Math.min(after.level,.15);
    if(m.lost)transition.action='send';
    if(m.binding?.neutral)transition.action='neutral';
    advanceFlight(transition,after);
    for(const k of ['phase','level','endLevel','airborne','action'])f[k]=transition[k];
   }
 }
 if(m.binding?.neutral||m.lost){
   f.phase=before.phase;f.level=f.endLevel=before.level;f.airborne=f.level>0;
   f.before=before;f.after={...before};return f;
 }
 for(const c of m.conditions){
  if(/^主备操控链路均(?:中断|已中断)$/.test(c.guard))after.link='lost';
  if(/^操控链路可用(?:，|$)/.test(c.guard))after.link='available';
 }
 if(self){
   if(event==='退出自动飞行模式')after.mode='autoExited';
   if(event==='恢复主链')after.link='available';
   if(event==='切换至备降飞行计划'||f.phase==='divert'&&f.action==='fly'&&event!=='继续飞行')after.task='diversion';
   if(f.action==='hover')after.paused=true;
   if(f.action==='lift')after.grounded=false;
   if(event==='继续飞行'&&['fly','resumeDescent'].includes(f.action)){
    after.paused=false;
    if(landing==='loop'||before.task==='landing'&&before.phase==='siteWait'){
      f.action='resumeDescent';f.phase='siteDescent';f.endLevel=Math.min(f.endLevel,before.level*.62);
    }else if(before.task==='diversion')f.phase='divert';
    else if(before.task==='current')f.phase='activeRoute';
   }
 }
 if(f.phase==='divert')after.task='diversion';
 if(landing||f.phase==='emergency')after.task='landing';
 if(m.action==='contact'||f.phase==='emergencyGround')after.grounded=true;
 if(landing==='loop')after.paused=f.phase==='siteWait';
 after.level=f.endLevel;
 after.phase=f.phase==='climb'?'cruise':f.phase==='emergency'&&!f.endLevel?'emergencyGround':f.phase;
 if(f.action==='land'&&!f.endLevel&&f.phase!=='emergency')after.phase=f.phase==='alternateFinal'?'alternateGround':'landed';
 if(f.action==='unseal')after.openDoor=true;
 if(f.action==='seal')after.openDoor=false;
 if(live)f.openDoor=!!before.openDoor;
 f.before=before;f.after=after;return f;
}
function bindTasks(rows,steps,initial,binding){
 const stack=[initialTask(initial,binding.task)];
 let prev=[];
 for(const m of rows){
  const path=steps[m.i].path;let k=0;
  while(k<path.length&&prev[k]===path[k])k++;
  stack.length=k+1;while(stack.length<=path.length)stack.push({...stack.at(-1)});
  const before=stack.at(-1);
  if(!m.binding.neutral&&!m.landingPart&&!before.level&&['fly','land','contact','approach','avoidLeft','avoidRight','recenter'].includes(m.action)){
    m.binding={...m.binding,state:'conflict',note:'缺少空中状态依据',neutral:true};
    m.action='neutral';m.status='待复核';
  }
  Object.assign(m,taskFrame(m,before));
  stack[stack.length-1]=m.after;prev=path;
 }
}
function selectTask(n,m){
 if(!m.before)return selectDescent(n,m);
 const pending=n.landing;n.landing=null;
 if(pending?.target===m.i){
  if(pending.machine)n.frame=taskFrame(m,pending.machine,true);
  else if(pending.before?.after)n.frame=taskFrame(m,pending.before.after,true);
  else n.frame=m;
 }else if(n.m!==m)n.frame=m;
}
const validMachine=d=>d&&(d.phase==='station'||Object.prototype.hasOwnProperty.call(phaseTitles,d.phase))&&Number.isFinite(d.level)&&d.level>=0&&d.level<=1&&
 ['pending','landing','current','route','diversion'].includes(d.task);


function plan(s){
 if(planCache.has(s.steps))return planCache.get(s.steps);
 const names=new Map(s.parts.map(p=>[p.alias,p.name])), ord=new Map(s.parts.map((p,i)=>[p.alias,i]));
 const input=s.steps.every(x=>x.kind==='msg')?s:timeline(s);
 const binding=sourceBindings.get(input.steps);
 const castParts=binding?input.parts.map(p=>({...p,name:catalog.roles[binding.roles.get(p.alias)]?.[1]||p.name})):input.parts;
 const world=mapCast({...input,parts:castParts});
 const stableNames=new Map(castParts.map(p=>[p.alias,p.name]));
 if(binding)for(const role of world.cast)role.displayName=names.get(role.id);
 const rows=input.steps.map((st,i)=>{
  const from=stableNames.get(st.frm)||st.frm,to=stableNames.get(st.to)||st.to,self=st.frm===st.to;
  const tag=st.code||(self?'内部动作':'交互');
  const binding=st.binding;
  const m={world,i,num:st.num??i+1,from,to,actors:from+(self?'':' → '+to),self,kind:'msg',
    binding,title:binding?.neutral?'':binding?.token||st.text,tag,
   arrow:st.arrow||"->>",dash:!!st.dashed,reverse:!self&&ord.get(st.frm)>ord.get(st.to),sourceRow:st.sourceRow||0,
   context:st.scope||'',conditions:st.conditions||[],notes:st.notes||[],fromId:st.frm,toId:st.to,
   color:st.code?.startsWith('ACT')?G:B};
  // These are properties of this occurrence, never of a shared IF identifier.
  m.lost=m.arrow.endsWith('x');
  m.directed=!self&&!m.lost&&tag.startsWith('ACT-');
  m.status=m.lost?(m.dash?'答复未送达':'未送达'):m.directed?'执行动作':
   m.arrow.endsWith(')')?(m.dash?'异步答复':'异步发送'):m.dash?'答复':'';
  m.medium=m.lost?null:binding?binding.medium||null:mediumFor(m);
  m.action=m.lost?'send':binding?.neutral?'neutral':binding?.action||m.medium?.glyph||interpret(m);
  if(binding?.neutral)m.status=binding.state==='pending'?'待映射':'待复核';
  return m;
 });
 // Never carry a potential outcome from an optional/alternative path into its sibling.
 const boardAt=rows.findIndex(m=>m.action==='board'),exitAt=rows.findIndex(m=>m.action==='exit');
 const initial=initialFlight(rows);
 const hasPassenger=world.cast.some(r=>passenger(r.name));
 const intercom=rows.some(m=>m.action==='call');
 const inCabin=hasPassenger&&boardAt<0&&(initial.level>0||exitAt>=0||rows.some(m=>m.action==='lift'||m.action==='land'));
 const trip={leftAt:-1};
 let states=[{...initial,inCabin,seated:inCabin}],prev=[];
 rows.forEach((m,i)=>{
   const path=input.steps[i].path||[];let k=0;
   while(k<path.length&&prev[k]===path[k])k++;
   states.length=k+1;while(states.length<=path.length)states.push({...states.at(-1)});
   const memory=states.at(-1);
   m.inCabin=memory.inCabin;
   if(hasPassenger){
     m.passengerTrip=trip;m.intercom=intercom;
     m.seated=memory.seated;
     if(m.action==='board'){
       memory.inCabin=true;
       memory.seated=false;
     }
     if(m.action==='sit')memory.seated=true;
     if(m.action==='exit'){
       memory.inCabin=memory.seated=false;
       // The normal disembarkation loop ends with the traveller outside.
       // An optional evacuation changes state only when actually visited.
       if(m.conditions.length&&m.conditions.every(c=>c.type==='loop'&&/下机|离机/.test(c.guard)))
         states[0].inCabin=states[0].seated=false;
     }
   }
   if(m.conditions.some(a=>a.guard.includes('以 A6 已在空中悬停为起始状态'))&&memory.level>0)
     memory.phase='siteHold';
   advanceFlight(m,memory);m.openDoor=!!memory.openDoor;
   if(m.action==='unseal')memory.openDoor=true;
   if(m.action==='seal')memory.openDoor=false;
   prev=path;
 });
 bindDescent(rows);
 if(binding)bindTasks(rows,input.steps,initial,binding);
 bindCorridor(rows,structure(input).blocks,binding?.corridorFrom);
 rows.forEach(m=>{m.visual=m.binding?.neutral?null:stageAction(m,rows)});
 // Present the live labels, never the canonical event keys.
 if(binding)for(const m of rows){
   m.eventName=m.title;
   m.title=input.steps[m.i].text;
   m.actors=names.get(m.fromId)+(m.self?'':' → '+names.get(m.toId));
 }

 planCache.set(s.steps,rows);return rows;
}
function caption(m){
 return [m.context,...m.notes.map(n=>(n.scope&&n.scope!==m.context?n.scope+' · ':'')+'注　'+n.text)].filter(Boolean).join('　');
}
function direction(m){
 if(m.lost)return m.from+' ⇢ '+m.to+'（'+m.status+'）';
 if(m.directed)return m.from+' 执行 · 对象 '+m.to;
 return m.self?m.from+' ↺':m.reverse?m.to+' ← '+m.from:m.from+' → '+m.to;
}


// One message list drives the diagram, highlighted arrow, scene and transport.
// The selected arrow can be reached directly even before continuous playback begins.
// Window over condition rows and arrows together. Keep the enclosing
// conditions at the top of the viewport when their original tabs scroll away.
// The same text metrics drive scrolling, pinned headers and the SVG itself.
// Grouping ASCII identifiers avoids breaking a UC reference between lines.
const fragmentMetrics=new WeakMap();
function measureConditions(state,W,widthOf){
 const {track,blocks}=structure(state);
 const saved=fragmentMetrics.get(track);
 if(saved?.width===W)return saved;
 function wrap(text,limit){
  if(!text)return [];
  const lines=[];let line='';
  const add=word=>{
   if(line&&widthOf(line+word)>limit){
    const last=[...line].at(-1);
    const tail=/^[，。；：、）】\]]/.test(word)||/[（【\[]$/.test(line)?last:'';
    lines.push(tail?line.slice(0,-tail.length):line);line=tail;
   }
   line+=word;
  };
  for(const token of text.match(/[A-Za-z0-9_-]+|[\s\S]/gu)||[]){
   if(widthOf(token)>limit){for(const ch of token)add(ch)}
   else add(token);
  }
  if(line)lines.push(line);
  return lines;
 }
 const sizes=new Map();
 for(const g of blocks){
  const inset=3+g.depth*6,tab=Math.max(61,g.type.length*10+23);
  const room=W-2*inset-tab-13;
  for(const arm of g.arms){
   const shown=situationSet(state).get(g.id)?.options.get(arm);
   const received=shown?.art==='check';
   const title=received?'['+shown.title+']':guardLabel(arm),limit=Math.max(48,room-107);
   const z=widthOf(title)*14.6<=limit?Math.min(16,limit/Math.max(1,widthOf(title))):15;
   const guards=wrap(title,limit/z+.001);
   const info=received?shown.body:arm.notes.join('　');
   const notes=wrap(info,Math.max(4,(room-27)/13.6));
   const extra=(guards.length-1)*20;
   sizes.set(arm,{guards,notes,z,extra,info,title,pin:26+extra,
    height:32+extra+(notes.length?notes.length*18+4:0)});
  }
 }
 const pins=t=>t.parents.reduce((h,a)=>h+sizes.get(a).pin,0);
 let minRoom=0;
 for(const t of track)minRoom=Math.max(minRoom,pins(t)+(t.arm?sizes.get(t.arm).height:0));
 const result={width:W,sizes,pins,minRoom};
 fragmentMetrics.set(track,result);
 return result;
}
function fragmentLayout(state,top,H,row,metrics){
 const {track,offset,blocks}=structure(state),room=H-top-9;
 const count=track.length,at=offset[state.i]??0;
 const height=t=>t.arm?metrics.sizes.get(t.arm).height:row;
 const sizes=track.map(t=>height(t)+3*(t.close?.length||0));
 let max=count-1,sum=0;
 for(let i=count-1;i>=0;i--){
  sum+=sizes[i];if(sum+metrics.pins(track[i])>room&&i<count-1)break;
  max=i;
 }
 max=Math.max(0,max);
 let auto=Math.min(at,max);sum=sizes[at]||0;
 for(let i=at-1;i>=0;i--){
  const need=sum+sizes[i]+metrics.pins(track[i]);
  if(need>room||need>room*.59+row*.5&&i<auto)break;
  sum+=sizes[i];auto=Math.min(i,max);
 }
 // Keep all alternatives in a short focused fragment together when they fit.
 const inner=track[at]?.parents.at(-1);
 if(inner){
  const g=blocks[inner.id],head=g.arms[0].head;
  const earliest=Math.min(auto,head);
  let used=0;
  for(let j=g.after-1;j>=earliest;j--){
   used+=sizes[j];if(used>room)break;
   if(j<=head&&used+metrics.pins(track[j])<=room){
    auto=Math.min(j,max);
    if(g.type==='alt'&&g.arms.length>1)break;
   }
  }
 }
 const first=Math.max(0,Math.min(max,Math.round(state.off??auto)));
 const visible=[];let y=top;
 for(const arm of track[first]?.parents||[]){
  const h=metrics.sizes.get(arm).pin;
  visible.push({arm,y,h,pinned:true});y+=h;
 }
 let stop=first;
 for(;stop<count;stop++){
  if(stop>first&&y+height(track[stop])>H-6)break;
  const t=track[stop];
  visible.push({...t,y,h:height(t)});y+=sizes[stop];
 }
 state.lastOff=first;state.scrollLimit=max;
 state.rowsVisible=visible.filter(t=>t.i!=null).length;
 return {visible,blocks,track,first,stop,auto,max,metrics,capacity:state.rowsVisible};
}
// SysML combined fragments. One operator tab per frame, not per operand.
// The watermark for a continuation is a viewport cue, not a source event.
function drawFragments(view,W,H,cur,widthOf){
 const {visible,blocks,stop}=view;
 const multiline=(lines,x,y,size,dy,color,weight)=>
  '<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-weight="'+weight+'" text-anchor="start">'+
   lines.map((s,i)=>'<tspan x="'+x+'" dy="'+(i?dy:0)+'">'+safe(s)+'</tspan>').join('')+'</text>';
 const spans=new Map();
 for(const t of visible){
  for(const a of [...(t.parents||[]),...(t.arm?[t.arm]:[])]){
   const span=spans.get(a.id);
   if(!span)spans.set(a.id,{start:t,last:t,inside:a});
   else span.last=t;
  }
 }
 let out='';
 for(const [id,span] of [...spans].sort((a,b)=>blocks[a[0]].depth-blocks[b[0]].depth)){
  const g=blocks[id],inside=cur>=g.start&&cur<=g.end;
  const [ink,pale]=palette[g.type]||palette.rect;
  const frame=inside?ink:'#77849c',sw=inside?1.65:1.25;
  const x=3+g.depth*6,r=W-x,first=span.start,last=span.last;
  const y=first.y,open=g.after>stop;
  const bottom=Math.min(H-3,last.y+last.h+1+Math.max(0,last.close?.indexOf(id)??0)*3);
  const pathD='M'+x+' '+bottom+'V'+y+'H'+r+'V'+bottom+(open?'':'H'+x);
  out+='<g data-fragment="'+g.type+'" data-block="'+id+'" data-depth="'+g.depth+'">'+
   line(pathD,frame,sw)+(open?line('M'+x+' '+bottom+'v3M'+r+' '+bottom+'v3',frame,sw,'stroke-dasharray="1 2"'):'');
  for(const t of visible){
   const a=t.arm;
   if(!a||a.id!==id)continue;
   const hot=cur>=a.start&&cur<a.stop,header=t===first;
   const y=t.y,hh=t.pinned?25:28,base=y+hh/2+5.7;
   const tab=g.type,tw=Math.max(61,tab.length*10+23);
   const {guards,notes,z,extra,info,title:guard}=view.metrics.sizes.get(a);
   const gx=x+tw+13,gw=Math.max(...guards.map(widthOf))*z+14;
   const range=(t.pinned||header&&a.index?'续　':'')+rangeOf(a);
   const title=tagOf(a)+' '+guard+'　'+rangeOf(a)+(info?'　'+info:'');
   out+='<g role="button" tabindex="0" style="cursor:pointer" data-condition="'+a.id+'" data-arm="'+a.index+'" data-type="'+a.kind+'" aria-label="'+safe(title)+'"><title>'+safe(title)+'</title>';
   if(header){
    out+=path('M'+x+' '+y+'h'+tw+'v'+(hh-9)+'l-10 9H'+x+'Z',inside?pale:white,frame,sw)+
     label(x+tw/2-2,base-1,tab,16,inside?ink:N,750);
   }else{
    out+=line('M'+x+' '+y+'H'+r,frame,1.45,'stroke-dasharray="8 5"');
   }
   out+=rect(gx-7,base-16,gw,21+extra,4,hot?pale:white,'opacity=".97"')+
    multiline(guards,gx,base,z,20,hot?ink:'#263751',hot?700:600)+
    rect(r-91,base-15,86,18,4,white,fade(.92))+
    label(r-8,base-1,range,12.7,hot?ink:'#657592',550,'end');
   if(info&&!t.pinned){
    const ny=y+28+extra,end=gx+Math.max(...notes.map(widthOf))*13.6+14;
    out+=path('M'+gx+' '+ny+'H'+(end-7)+'l7 7v'+(notes.length*18-3)+'H'+gx+'Z','#fff9e9','#dec894',1)+
      line('M'+(end-7)+' '+ny+'v7h7','#dec894',1)+
      multiline(notes,gx+5,ny+16,13.2,18,'#725527',500);
   }
   out+=rect(x,y,r-x,t.h,0,'transparent')+'</g>';
  }
  out+='</g>';
 }
 return out;
}

function diagram(svg,state,height,onPick,{width=780,row=46,top=93}={}){
 const parts=state.parts,frames=plan(state),N=parts.length;
 const physical=svg.parentElement?.clientWidth||width;
 const W=Math.min(width,Math.max(486,Math.min(722,78*N+72),Math.round(physical*1.19)));
 const widthOf=t=>[...t].reduce((a,c)=>a+(c.charCodeAt(0)<128?.57:1),0);
 const metrics=measureConditions(state,W,widthOf);
 const H=Math.max(top+row+18+metrics.minRoom,height*W/width);
 const cur=state.i,view=fragmentLayout(state,top,H,row,metrics);
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.dataset.current=String(cur);
 svg.setAttribute('aria-label','时序图，消息 '+(frames.length?cur+1:0)+' / '+frames.length);
 const x0=48,slot=(W-x0-18)/Math.max(1,N),X=new Map(parts.map((p,i)=>[p.alias,x0+slot*(i+.5)]));
 const fit=(x,y,t,z,c,b,w)=>label(x,y,t,Math.min(z,w/Math.max(1,widthOf(t))),c,b);
 let out=rect(0,0,W,H,0,white),m=frames[cur];
 const colors=[['#f3f5fd','#dee4f9'],['#f7f8fc','#e8ecf6'],['#edf7f6','#d4ece9']];
 (state.boxes||[]).forEach((b,i)=>{
  const a=b.members.filter(x=>X.has(x)).map(x=>X.get(x));if(!a.length)return;
  const l=Math.min(...a)-slot/2+2,w=Math.max(...a)-l+slot/2-2;
  out+=rect(l,8,w,H-15,5,colors[i%3][0])+rect(l,8,w,24,5,colors[i%3][1])+fit(l+w/2,25,b.label,14,'#384765',650,w-6);
 });

 for(const p of parts){
  const x=X.get(p.alias),w=Math.min(156,slot-6),hot=m&&(p.alias===m.fromId||p.alias===m.toId);
  const size=14,split=widthOf(p.name)*size>w-7,mid=Math.ceil(p.name.length/2),col=hot?B:'#364868';
  out+=rect(x-w/2,37,w,40,6,white,'stroke="'+(hot?B:'#a7b3c7')+'" stroke-width="'+(hot?1.8:1)+'"')+
     (split?fit(x,53,p.name.slice(0,mid),size,col,650,w-6)+fit(x,70,p.name.slice(mid),size,col,650,w-6):fit(x,62,p.name,size,col,650,w-6))+
     line('M'+x+' 77V'+(H-8),hot?'#93a2ce':'#c6cede',1.25,'stroke-dasharray="5 5"');
 }
 const decoration=drawFragments(view,W,H,cur,widthOf);
 for(const t of view.visible){
  if(t.i==null)continue;
  const {i,y}=t;
  const f=frames[i],a=X.get(f.fromId),b=X.get(f.toId),cy=y+row*.606;
  const active=i===cur,c=active?M:'#475a77',sw=active?2.6:1.5;
  const txt=f.title+(state.hideCode||!f.tag.includes('-')?'':'（'+f.tag+'）');
  let d=active?rect(3,y+1,W-6,row-2,6,'#f5e8f3','opacity=".91"'):'';
  d+=dot(36,y+row/2,12.5,active?M:'#e4eaf4')+fit(36,y+row/2+4.5,String(f.num),13,active?white:'#425172',700,23);
  if(a!=null&&b!=null){
   let ax=a,bx=b,by=cy,sign=b>a?1:-1;
   if(f.self){
    const sg=a>W-93?-1:1;sign=-sg;by=cy+10;
    d+=line('M'+a+' '+cy+'h'+sg*46+'v10H'+a,c,sw,f.dash?dash:'');
   }else d+=line('M'+a+' '+cy+'H'+b,c,sw,f.dash?dash:'')+dot(a,cy,2.6,c);
   if(f.arrow.endsWith('x')) d+=line('M'+(bx-5)+' '+(by-5)+'l10 10m-10 0l10 -10',c,sw+0.5);
   else if(f.arrow.endsWith(')')) d+=line('M'+(bx-10*sign)+' '+(by-5)+'l'+(10*sign)+' 5l'+(-10*sign)+' 5',c,sw);
   else if(f.arrow.endsWith('>>')) d+=path('M'+bx+' '+by+'l'+(-10*sign)+' -5v10Z',c);
  }
  const z=Math.min(active?15.5:14.5,(W-88)/Math.max(1,widthOf(txt)));
  const w=widthOf(txt)*z,mid=f.self?(a??W/2):((a??0)+(b??W))/2;
  const x=Math.min(W-34-w/2,Math.max(56+w/2,mid));
  d+=rect(x-w/2-4,cy-23,w+8,18,4,active?'#f5e8f3':white,'opacity=".92"')+
     label(x,cy-8,txt,z,c,active?700:500);
  if(f.notes.length)d+=dot(W-31,y+row-9,3.3,'#7087b3');
  out+='<g data-frame="'+i+'" data-msg="'+f.num+'" data-from="'+safe(f.fromId)+'" data-to="'+safe(f.toId)+'" tabindex="0" role="button" aria-current="'+(active?'step':'false')+'" style="cursor:pointer" aria-label="'+safe(f.num+' '+f.actors+' '+f.title)+'"><title>'+safe(f.actors+'　'+f.title+'　'+f.tag+'　'+caption(f))+'</title>'+d+rect(0,y,W,row,0,'transparent')+'</g>';
 }
 svg.innerHTML=out+'<g class="um-frames">'+decoration+'</g>';
 let down;
 const find=e=>e.target.closest('[data-frame],[data-condition]');
 const pick=node=>{
  if(node.dataset.frame!=null)onPick(+node.dataset.frame);
  else chooseBranch(state,+node.dataset.condition,+node.dataset.arm);
 };
 svg.onpointerdown=e=>{down=[e.clientX,e.clientY,find(e)]};
 svg.onclick=e=>{const node=find(e);if(node&&(!down||down[2]===node&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<6))pick(node);down=null};
 svg.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&find(e)){e.preventDefault();pick(find(e))}};
 return view;
}


function icon(action,c=B){
 switch(action){
 case 'neutral':return dot(0,0,19,white,'stroke="'+c+'" stroke-width="2.5"')+label(0,9,'?',26,c,650);
 case 'call':case 'voice':return rep(5,i=>{const h=[8,21,34,17,10][i];return line('M'+(i-2)*8+' '+(-h/2)+'v'+h,c,4)});
 case 'fence':return path('M-22 -10L-6 -22L18 -15L22 12L-4 19L-22 12Z','#fae7f5',M,3,'stroke-dasharray="5 4"');
 case 'route':case 'map':return path('M-23 -13L-9 -21L7 -12L23 -20V13L7 21L-9 12L-23 18Z','#e5ebfc',c,2)+line('M-9 -19V12M7 -10V19',c,1.5)+line('M-17 8L-6 -3L7 5L17 -8',M,3)+dot(17,-8,3,M);
 case 'radar':return dot(0,0,21,'none','stroke="'+c+'" stroke-width="2"')+dot(0,0,11,'none','stroke="'+c+'" stroke-width="1.5"')+move('sweep',path('M0 0L-20 -5A21 21 0 0 1 0 -21Z',c))+dot(12,-8,3,M);
 case 'link':return line('M-24 -6Q0 -30 24 -6M-16 3Q0 -13 16 3M-8 12Q0 4 8 12',c,4)+dot(0,19,3,c);
 case 'alert':return path('M0 -23L25 19H-25Z','#fff3e5',R,3)+line('M0 -8V4',R,4)+dot(0,11,2.5,R);
 case 'power':return rect(-23,-13,42,26,3,white,'stroke="'+c+'" stroke-width="3"')+rect(20,-6,5,12,1,c)+path('M0 -11L-11 2H-3L-5 11L7 -2H-1Z',c);
 case 'confirm':return dot(0,0,22,'#ecf7f1','stroke="'+G+'" stroke-width="2"')+line('M-11 0l8 8 15 -17',G,4);
 case 'lock':return line('M-12 0v-11a12 12 0 0 1 24 0v11',c,4)+rect(-18,-4,36,26,5,c)+dot(0,6,4,white)+line('M0 7v7',white,2.5);
 case 'repair':return path('M4 -5Q0 -24 20 -22L10 -12L17 -5L26 -15Q28 3 10 1L-11 22Q-19 26 -20 17Z',c)+dot(-13,16,3,white);
 case 'panel':return rect(-24,-19,48,33,4,c)+line('M-9 21H9M0 14V20',c,4)+line('M-16 -11H-5M-16 -5H-9M-16 3H-6M1 -11V6H17','#b4e6f0',2.4)+dot(10,-4,5,'none','stroke="#85efec" stroke-width="2"');
 case 'review':return dot(-4,-5,15,'#ecf4ff','stroke="'+c+'" stroke-width="4"')+line('M7 7L21 21',c,6)+line('M-12 -5H3',c,2);
 case 'force':return line('M-22 0H-5M5 0H22M-12 -7L-5 0L-12 7M12 -7L5 0L12 7M0 -18V18',c,3.6);
 case 'send':return rect(-23,-15,46,30,5,c)+line('M-15 -6H14M-15 4H5',white,3.6);
 case 'headset':return line('M-19 8V-2a19 19 0 0 1 38 0V8',c,4)+
  rect(-23,0,11,20,4,c)+rect(12,0,11,20,4,c);
 case 'assist':return dot(-12,-14,6,c)+line('M-12 -2V7L-19 21M-12 7L-4 20M-21 7L-14 -3L-4 2L2 -4',c,5)+
  line('M4 -10H23M15 -18L23 -10L15 -2',c,4);
 case 'work':return dot(-16,0,5,c)+move('beacon',dot(0,0,5,c))+dot(16,0,5,c);
 default:return rect(-17,-23,34,46,4,white,'stroke="'+c+'" stroke-width="2.5"')+rep(4,i=>line('M-10 '+(-13+8*i)+'h'+(i===3?12:20),i===0?M:c,2.4));
 }
}
// Abstract instrument illustrations. No invented readings or successful outcomes.
function instrument(a){
 const c='#aeece9',slate='#8ca2ca';
 const area=rect(-106,-48,212,113,9,fill('monitor'));
 const sweep=(d,n=170)=>line(d,c,4,'data-track="'+n+'" stroke-dasharray="'+n+'"');
 if(a==='distribute')return area+at(-76,8,icon('power',c),.65)+
  rep(3,i=>{const y=-26+34*i;return line('M-52 10h28V'+y+'H55',slate,2)+sweep('M-52 10h28V'+y+'H55',148)+rect(58,y-11,26,22,4,'#8295bf')+line('M64 '+(y-4)+'h13m-13 8h13','#e7efff',2)});
 if(a==='command')return area+rect(-82,-29,49,76,8,slate)+dot(-57,8,16,'#233c61')+
  line('M-65 9l8 -8 8 8 M-57 1v16',c,3)+line('M-28 8h60',slate,2,dash)+
  move('relay',dot(-26,8,6,c))+rect(35,-27,51,72,4,'#6582a5')+line('M44 -12h32m-32 12h26m-26 12h32',white,3);
 if(a==='signalLight')return area+rep(3,i=>at(55*(i-1),8,move('beacon',dot(0,0,22,['#60e6b2','#fff','#ff756c'][i],fade(.52)))+dot(0,0,11,['#60e6b2','#fff','#ff756c'][i])));
 if(a==='liftState'||a==='height')return area+
   line('M-83 46H82M55 -31V41',slate,2)+rep(7,i=>line('M55 '+(-29+i*11)+'h'+(i%2?10:16),slate,2))+
   line('M-10 34V-6',c,2,dash)+path('M-15 -4l5 -8 5 8Z',c)+
   move('float',line('M-50 -15h80M-46 -23h20m33 0h20M-36 -23v9M17 -23v9',white,3)+rect(-23,-26,26,24,8,'#afd5ea')+line('M-28 4H8',white,3))+
   sweep('M-78 54H78',157);
 if(a==='flightStatus')return area+path('M-102 8H102V56H-102Z','#506581')+line('M-104 8H104M-33 0h66m-55 -10h44m-28 -10h12',slate,2)+
  line('M-51 7h31l20 9 20 -9h31','#f6c470',4)+rep(6,i=>line('M72 '+(-23+i*12)+'h13',white,2))+move('float',path('M64 20L74 26 64 32Z',c));

 return null;
}


/* One clock for the caption, action and dwell. p is elapsed time, never a
   message index. The pose interpolator only sees the action interval. */
const timings=new WeakMap();
function timing(m){
 let v=timings.get(m);
 if(v)return v;
 const units=text=>[...text].reduce((a,c)=>a+(/[ -~]/.test(c)?.55:1),0);
 const words=units(m.title)+(m.self?0:3);
 // Charge for new guards once, not on every arrow inside a long fragment.
 const guard=(m.conditions||[]).filter(a=>a.start===m.i).reduce((n,a)=>n+units(a.guard||''),0);
 const extra=Math.min(1800,Math.round(65*(guard+units((m.notes||[]).map(n=>n.text).join('')))));
 const lead=850+Math.min(1950,Math.round(words*74))+Math.round(extra*.5);
 const act=m.self?(flightActs.has(m.action)||['board','exit'].includes(m.action)?2650:2100):2350;
 const hold=1100+Math.min(1450,Math.round(words*48))+Math.floor(extra*.5);
 v={lead,act,hold,total:lead+act+hold};timings.set(m,v);return v;
}
function pose(m,p){
 const t=timing(m);
 return sat((p*t.total-t.lead)/t.act);
}
function stepMS(state){
 return timing(plan(state)[state.i]).total/(state.speed||1);
}
function holdControl(parent,state){
 const box=document.createElement('label');
 box.className='um-hold';
 box.title='播完当前动作后停留。点击播放下一步时，按已选分支继续。';
 box.innerHTML='<input type="checkbox"><span>每步暂停</span>';
 const check=box.firstChild;
 check.checked=!!state.hold;
 check.onchange=()=>{state.hold=check.checked};
 parent.append(box);
}
const sceneCues=new WeakMap();
function present(svg,m,p){
 // Keep the reading position fixed across steps, outside the SVG artwork.
 // Time, badge, and text always reference the same parsed message.
 let ui=sceneCues.get(svg);
 if(!ui){
  style();
  const box=document.createElement('div');
  box.className='um-cue';
  box.innerHTML='<div class="um-copy" role="status" aria-atomic="true"><b class="um-number"></b><div class="um-line"><div class="um-speakers"><div class="um-who"><span></span><i aria-hidden="true"></i><span></span></div><strong class="um-status"></strong><span class="um-beat"></span></div><div class="um-say"></div></div></div><div class="um-meter"><i></i></div>';
  svg.before(box);
  const [src,dst]=box.querySelectorAll('.um-who span');
  ui={box,src,dst,arrow:box.querySelector('.um-who i'),num:box.querySelector('.um-number'),title:box.querySelector('.um-say'),bar:box.querySelector('.um-meter i')};
  ui.status=box.querySelector('.um-status');
  sceneCues.set(svg,ui);
 }
 if(ui.m!==m){
  ui.m=m;ui.box.dataset.message=m.num;
  ui.box.classList.toggle('um-own',m.self);
  ui.box.classList.toggle('um-back',!m.self&&m.reverse);
  ui.num.textContent=m.num;ui.num.setAttribute('aria-label','第 '+m.num+' 步');
  ui.title.textContent=m.title;ui.src.textContent=m.world.cast.find(r=>r.id===m.fromId)?.displayName||m.from;
  ui.dst.textContent=m.self?'':m.world.cast.find(r=>r.id===m.toId)?.displayName||m.to;
  ui.arrow.classList.toggle('um-dash',m.dash);
  ui.box.dataset.arrow=m.arrow;
  ui.box.classList.toggle('um-lost',m.lost);
  ui.box.classList.toggle('um-directed',m.directed);
  ui.status.textContent=m.status||m.visual?.caption||'';
  ui.box.dataset.operation=m.visual?.kind||m.action;
  ui.box.scrollTop=0;
 }
 if(m.corridor){
  const leg=legFor(m),names=['左管道','中管道','右管道'];
  const text=m.binding?.neutral?m.status:leg.unknown?'起始侧未指定':leg.from===leg.to?m.status:
   names[leg.from+1]+' → '+names[leg.to+1];
  if(ui.status.textContent!==text)ui.status.textContent=text;
 }
 const q=pose(m,p);
 const phase=q===0?'read':q===1?'hold':'act';
 if(phase!==ui.phase||ui.beatMsg!==m){
   ui.beatMsg=m;ui.phase=phase;ui.box.dataset.phase=phase;
   const act=m.lost?'传输中':m.medium?'交互演示':m.self||m.directed?'动作演示':m.dash?'正在回复':'正在传递';
   ui.box.querySelector('.um-beat').textContent=phase==='read'?'本步内容':phase==='act'?act:'本步回看';
 }
 ui.bar.style.transform='scaleX('+sat(p)+')';
 render(svg,m,q);
}

const flightActs=new Set(['resumeDescent','lift','prepareLift','decelerate','land','contact','avoidLeft','avoidRight','recenter','fly','thrust','rotorCheck','hover','align','approach']);
// One floor plan per UC, independent of the current message and of play order.
// A fixed camera lets an observer track a person even when the sender changes.
// Scale the illustrations around their anchors. Step pins, captions,
 // transfer arrows and route geometry keep their original coordinate system.
const artScale=.87;
const slots={
 west:[122,390,.78], east:[958,390,.76],
 nw:[174,135,.67], ne:[906,135,.67],
 sw:[210,649,.72], se:[870,649,.72], gate:[540,709,.69],
 apron:[540,412,1]
};
const lanes=['east','sw','ne','se','nw','gate','west'];
function mapCast(s){
 const primary=new Set((s.boxes||[]).filter(b=>/主执行者|主角|主参与/.test(b.label)).flatMap(b=>b.members));
 const cast=[],ids=new Set();
 function add(id,name){
  if(!id||ids.has(id))return;
  ids.add(id);
  cast.push({id,name,lead:primary.has(id),craft:/^GAC[- ]?A6$/i.test(name)});
 }
 for(const p of s.parts)add(p.alias,p.name||p.alias);
 for(const st of s.steps)if(st.kind==='msg'){add(st.frm,st.frm);add(st.to,st.to)}
 if(!cast.some(r=>r.craft))cast.push({id:null,name:'GAC-A6',craft:true,reference:true});
 // The operator and remote console are one workstation. Co-locate the
 // fleet service system without merging any lifelines or creating messages.
 const indoors=cast.filter(r=>/操控员|遥控站|机队服务站/.test(r.name))
   .sort((a,b)=>Number(b.lead)-Number(a.lead)||Number(/机队/.test(a.name))-Number(/机队/.test(b.name)));
 const desks=new Map(indoors.map((r,i)=>[r,['west','sw','nw'][i]]));
 function prefs(r){
  if(desks.get(r))return [desks.get(r)];
  if(r.lead&&indoors.length)return ['east','se','gate'];
  if(r.craft)return ['apron'];
  if(r.lead)return ['west','sw','nw'];
  if(passenger(r.name))return ['sw','gate'];
  if(/其他空域|卫星/.test(r.name))return ['nw','ne'];
  if(/环境|服务器/.test(r.name))return ['ne','nw'];
  if(/场地/.test(r.name))return ['east','ne'];
  if(/地勤|应急/.test(r.name))return ['se','gate'];
  if(/操控/.test(r.name))return ['east','sw','se'];
  if(/机队服务/.test(r.name))return ['east','gate','ne'];
  if(/局方|管理方|主管|运营方/.test(r.name))return ['nw','ne','se'];
  return [];
 }
 const taken=new Set();
 const priority=r=>r.craft?0:desks.get(r)?0.5:r.lead?1:/乘员|场地|环境|其他空域|卫星/.test(r.name)?2:/操控|地勤/.test(r.name)?3:4;
 let extra=0;
 for(const r of [...cast].sort((a,b)=>priority(a)-priority(b))){
  r.slot=[...prefs(r),...lanes].find(k=>!taken.has(k));
  if(!r.slot){
   // Future diagrams with more actors extend the forecourt instead of dropping people.
   r.slot='extra'+extra;r.x=140+(extra%4)*267;r.y=906+floor(extra/4)*223;r.scale=.78;extra++;
  }else [r.x,r.y,r.scale]=slots[r.slot];
  if(desks.get(r)){
   r.indoor=true;r.x=145;
   r.y=r.slot==='west'?(indoors.length===2?366:390):r.slot==='sw'?651:143;
  }else if(r.slot==='nw'&&indoors.length){
   if(/其他空域/.test(r.name)){
    const hasCorridor=s.steps.some(st=>st.kind==='msg'&&/^(?:执行[左右]管道避让|向[左右]侧子管道避让)$/.test(st.text));
    r.x=hasCorridor?266:335;r.y=hasCorridor?78:108;r.scale=.605;
   }
   else r.x=/维修主管/.test(r.name)&&indoors.length===1?300:396;
  }
  taken.add(r.slot);
  if(!r.craft)r.scale*=artScale;
  r.cy=r.y-(r.craft?69:54*r.scale);
  r.ly=r.y+(r.craft?82:66*r.scale/artScale);
  r.width=Math.max(106,Math.min(257,Math.ceil(25*[...r.name].reduce((n,ch)=>n+(/[ -~]/.test(ch)?.61:1),0))+34))+(r.reference?64:0);
 }
 // Reserve room for the busiest exchange without moving anyone during replay.
 const plane=cast.find(r=>r.slot==='apron');
 const byId=new Map(cast.map(r=>[r.id,r]));
 let balance=0,total=0;
 for(const st of s.steps){
  if(st.kind!=='msg'||st.frm===st.to)continue;
  const first=byId.get(st.frm),last=byId.get(st.to);
  if(!first||!last)continue;
  const other=first===plane?last:last===plane?first:null;
  if(other){
   balance+=Math.sign(plane.x-other.x);
   total++;
  }
 }
 const limit=taken.has('east')?48:cast.length<=3?106:76;
 if(total)plane.x+=Math.round(limit*balance/total);
 if(indoors.length)plane.x=Math.max(532,plane.x);
 // Keep the main actor clear of the neighbouring upper station when they exchange messages.
 const nw=cast.find(r=>r.slot==='nw'),west=cast.find(r=>r.slot==='west');
 if(nw&&!nw.indoor&&west&&!taken.has('ne')&&s.steps.some(st=>st.kind==='msg'&&
    ((st.frm===nw.id&&st.to===west.id)||(st.frm===west.id&&st.to===nw.id)))){
  nw.slot='ne';nw.x=slots.ne[0];
 }
 // Wide badges, including the send/receive suffix, stay inside the stage.
 for(const r of cast)r.x=Math.max(r.width/2+27,Math.min(1080-r.width/2-27,r.x));
 return {cast,height:790+Math.ceil(extra/4)*223};
}
const cobalt='#526bc5',teal='#237F83';
function fir(x,y,z=1){
 return at(x,y,oval(3,1,19,6,'#9fb6c9',fade(.45))+line('M0 0V-26','#7793aa',4)+
  path('M0 -60L-16 -17Q-1 -9 16 -17Z','#84c4bc')+path('M0 -60L16 -17Q9 -13 0 -13Z','#4a9d9f')+
  path('M0 -60L-11 -26L0 -24Z','#b0dcd1'),z);
}
function cones(x,y){
 return at(x,y,rep(3,i=>at(27*i,-10.8*i,prism(0,5,9,9,3,'#ee8857','#df6745','#bf604a')+path('M-6 0L-1 -20H1L6 0Z','#f18a57')+path('M-5 -5L-3 -10H3L5 -5Z',white))));
}
function hall(x,y,z,levels=3){
 const h=levels*13;
 return at(x,y,shade(0,-17,137,48)+prism(0,-h,105,68,h,white,'#d8e5f4','#b1c9e8')+
 rep(levels,i=>line('M-65 '+(-h-19+i*13)+'l65 26 101 -40.4',i===0?cobalt:'#7094c9',7)+
 rep(9,j=>line('M'+(7+j*11)+' '+(-h+j*-4.4+1+i*13)+'v8','#b6caed',1.8)))+
 prism(0,-h-6,105,68,7,white,'#d5e1f3','#91abd7')+prism(15,-h-55,37,30,9,'#eef5ff','#cbdaef','#a2b7da')+
 rep(3,i=>line('M'+(6+i*6)+' '+(-h-64+i*2.4)+'l20 -8','#a2b5cf',2)),z);
}
function tower(){
 return shade(0,-6,80,26)+prism(0,0,38,36,7,'#e4edf9')+
 path('M-15 -8L-11 -90H13L19 -8L0 -1Z','#f9fbff')+path('M0 -1V-90H13L19 -8Z','#a9bcde')+
 rep(3,i=>line('M-13 '+(-62+i*7)+'l13 5 15 -6','#7088bb',2))+
 prism(0,-75,33,33,7,white,cobalt,'#334e9f')+prism(0,-101,30,30,23,'#a7bfdd','#627cb1','#365581')+
 rep(5,i=>line('M'+(i*10-20)+' '+(-99-Math.abs(i-2)*4)+'v20','#afdcf6',2))+
 prism(0,-107,34,34,6,white,'#d5e5f8','#97afd6')+line('M1 -119v-26M17 -119v-14',muted,3)+dot(1,-145,3.2,M);
}
function gardens(x,y,z=1){
 return at(x,y,prism(0,0,68,28,6,'#c0e3dc','#b6d2de','#a7bed4')+fir(-4,-9,.66)+fir(16,-17,.97)+fir(38,-26,.74),z);
}
function apronLight(x,y){
 return at(x,y,prism(0,2,9,9,3)+line('M0 -3v-35','#9cacc5',3)+path('M-8 -42H8L5 -32H-5Z','#7891b2')+line('M-6 -39H6','#ffdf86',4));
}
// Open-front terminal. The common walls, floor and fascia enclose both
// workspaces, with a clear corridor between their independently routed ports.
function terminal(roles){
 if(!roles.length)return '';
 const high=Math.min(...roles.map(r=>r.y))-211;
 const low=Math.max(...roles.map(r=>r.y+(r.lead?115:97)));
 const y=Math.max(14,high),h=low-y;
 const desk=roles.some(r=>/操控员/.test(r.name))&&!roles.some(r=>/遥控站/.test(r.name));
 const inside=path('M14 40L74 16H238V'+(h-31)+'L210 '+h+'H14Z','#e4eafa','#c4d1e8',2)+
  rep(floor((h-121)/37),i=>line('M19 '+(115+i*37)+'l238 -95','#d3dfef',1))+
  rect(74,24,164,83,1,'#afc9ec')+
  rep(5,i=>rect(80+31*i,33,27,65,0,i%2?'#d5e9fd':'#c6e0f7'))+
  line('M77 77H238M77 106H238',white,4)+
  path('M14 39L74 15V107L14 131Z','#9db7dc')+
  path('M14 39H22V'+h+'H14Z','#839fc8')+
  path('M14 '+h+'H209L272 '+(h-31)+'v14L209 '+(h+14)+'H14Z','#bbcee6')+
  line('M14 '+h+'H209L272 '+(h-31),white,4)+
  rep(floor((h-65)/66),i=>line('M25 '+(88+i*66)+'v32','#fff',3));
 const sign=path('M8 20L73 -6H275L211 20Z',white,'#b8cde5',2)+
  path('M211 20L275 -6V25L211 51Z','#303c82')+rect(8,20,203,31,1,B)+
  rep(3,i=>rect(21+i*6,38-i*4,3,6+i*4,1,'#a6e4e4'))+
  label(116,44,'航站点',23,white,650)+line('M20 54H203','#76cdc5',3);
 const equipment=desk?roles.filter(r=>/操控员/.test(r.name)).map(r=>
  at(106,r.y-y-122,rect(-48,-15,96,30,7,white,'stroke="#b0c5e4" stroke-width="1.5"')+
   label(0,7,'遥控站',21,B,650))).join(''):'';
 const rail=roles.length>1?at(0,roles.at(-1).y-y-167,
  path('M25 9H202L253 -12V-1L202 20H25Z','#aec4e1')+
  path('M25 -8H202L253 -29V-12L202 9H25Z','#f7fbfe')+
  line('M30 5H202L253 -16','#6c9cd4',3)+foliage(51,-4,.56)):'';
 return at(13,y,group('scale(.9 1)',inside+rail)+group('scale(.87 1)',sign)+equipment,1,'data-terminal="1"');
}
function sceneTitle(m,mini){
 const text=m.action==='recenter'?'返回中管道':phaseTitles[m.phase];
 if(!text||mini)return '';
 const w=58+23*text.length;
 const heading=m.corridor?at(858,37,label(-23,7,'航向',22,muted,600)+
  group('rotate('+(Math.atan(slope)*180/Math.PI)+')',line('M5 0H57',B,4)+path('M43 -9L64 0L43 9Z',B))):'';
 return heading+at(598,36,rect(-w/2,-21,w,42,21,white,'stroke="#c1d2ea" stroke-width="1.8"')+
  dot(20-w/2,0,5.6,/迫降|紧急|告警/.test(text)?'#dd8054':teal)+label(9,8,text,23,N,650));
}
function peak(x,y,k){
 return at(x,y,shade(0,-14,123,40)+path('M-112 -18L-19 -140L98 -27L12 6Z','#a2d2cc')+
 path('M-19 -140L98 -27L12 6Z','#66a9ad')+path('M-112 -18L-50 -54L-19 -140L-5 -64L12 6Z','#85bdb7')+
 path('M-19 -140L23 -99L-5 -108L-12 -90L-30 -104L-51 -97Z','#e9f5f3'),k);
}
// Keep the moving ground legible behind the fixed message endpoints.
function avenue(d){
 return line(d,white,25)+line(d,'#cbd2db',18)+line(d,white,1.8,'stroke-dasharray="9 11"');
}
function park(x,y,k=1){
 return at(x,y,prism(0,35,112,94,4,'#d6eacb','#c4dabb','#bbd1b0')+
  line('M-73 -1H95M0 29L1 -41','#fffdf5',4)+
  rep(5,i=>fir(-59+i*29,-8+Math.abs(i-2)*2,.42+(i%3)*.095)),k);
}
function cropFields(x,y,k){
 const plot=(a,b,c)=>at(a,b,path('M0 0L-85 -34L0 -68L85 -34Z',c)+
  rep(5,i=>line('M'+(-66+13*i)+' '+(-33+5.2*i)+'l65 -26','#fff',2,fade(.6))));
 return at(x,y,plot(0,-74,'#d5e3b8')+plot(-94,-37,'#eddfb5')+
  plot(94,-37,'#e2eac9')+plot(0,0,'#c4dbb3')+
  rep(4,i=>fir(-98+23*i,-29+i*9.2,.45+i%2*.15)),k);
}
function city(x,y,k){
 return at(x,y,hall(3,-22,.55,10)+hall(77,-40,.51,6)+hall(147,-16,.51,12)+hall(-38,-11,.42,5)+
  hall(43,21,.66,7)+hall(122,39,.54,4)+gardens(195,2,.56)+gardens(-32,15,.45),k);
}
function rollingHills(){
 return path('M0 396L395 198L585 274L1145 50V0H0Z','#deebd5')+
   path('M63 849L821 545L1068 645L1290 555V900H77Z','#d7e9ce')+
   rep(5,i=>peak(330+135*i,177-i%2*13,.35+.125*(i%3)))+
   rep(11,i=>fir(225+i*67,212-i*11+21*(i%2),.48+.19*(i%3)))+
   rep(12,i=>fir(485+i*47,695-i*13+17*(i%3),.52+.17*(i%3)));
}
function outskirts(){
 return cropFields(667,698,.93)+cropFields(906,599,.84)+
  park(371,555,.64)+hall(404,586,.41,2)+hall(453,563,.36,3)+
  rep(5,i=>fir(733+i*31,572-i*12.4,.51+i%2*.15));
}
function district(world,land){
 const has=k=>world.cast.some(r=>r.slot===k);
 const apron=world.cast.find(r=>r.slot==='apron');
 const rooms=world.cast.filter(r=>r.indoor).sort((a,b)=>a.y-b.y);
 const port=['port','arrival','refuge'].includes(land), meadow=land==='meadow';
 const edge='M16 275L155 114L540 73L925 114L1064 275V511L920 669L540 744L160 669L16 511Z';
 const frame=shade(540,501,535,281)+
 path('M16 511L160 669L540 744L920 669L1064 511V531L920 689L540 764L160 689L16 531Z','#c7d4e9')+
 path('M540 744L920 669L1064 511V531L920 689L540 764Z','#a7b9d9')+path(edge,'#e9eff8','#cfdbec',2);
 const grid=rep(15,i=>line('M'+(i*91-530)+' 150l1230 632M'+(i*91-325)+' 790l1250 -647','#c9d6e9',1.25));
 const forest=['valley','refuge','ridge','meadow'].includes(land);
 let floor=rect(-128,-60,1370,980,0,forest?'#f2f7ea':'#f1f5fb')+group('',grid,fade(.24));
 let vista='',detail='';
 if(port){
  floor+=line('M31 468L540 672L1090 452M25 366L539 160L1110 388',white,21)+
   line('M31 468L540 672L1090 452M25 366L539 160L1110 388','#dee6f3',14);
  if(land==='refuge')floor+=rollingHills();
  else if(land==='arrival'){floor+=park(337,561,.67)+park(716,620,.69)+hall(789,604,.43,3);vista+=city(691,169,.6)}
  else{
   if(!has('ne'))vista+=gardens(860,175,.83);
   if(!has('se')&&has('east'))vista+=hangar(852,584,.61);
   if(!has('east'))vista+=hangar(952,401,.65);
  }
  vista+=at(546,162,hall(-31,9,.55,3)+at(43,4,tower(),.63),artScale);
  if(!has('gate'))vista+=gardens(527,671,.56);
  detail+=apronLight(apron.x-145,apron.y+60)+apronLight(apron.x+145,apron.y+60)+at(apron.x,apron.y+3,pad(.74*artScale));
 }else if(forest){
  floor+=rollingHills();
  if(land==='valley')floor+=cropFields(437,635,.82)+cropFields(704,632,.81)+hall(783,548,.39,2);
  else if(land==='ridge')floor+=peak(708,672,.88)+peak(630,671,.56)+park(394,567,.64);
  else floor+=path('M217 416L603 262L948 400L562 555Z','#d8ecd5')+
   rep(7,i=>fir(312+i*36,594+i*14,.64+(i%2)*.25))+rep(6,i=>fir(856+i*22,299+i*9,.56+(i%2)*.21));
 }else if(land==='suburb'){floor+=outskirts()+gardens(493,149,.88);vista+=move('groundScroll',city(691,170,.6))}
 else{
  if(land!=='traffic')vista+=move('groundScroll',city(568,161,.50));
  floor+=avenue('M122 789L1097 399M-6 366L1094 806')+
   park(732,603,.48)+city(342,609,.53)+gardens(712,673,.54);
  if(land!=='traffic')floor+=hall(891,560,.53,7);
 }
 if(!port&&!meadow){
  const cloud=(x,y,k)=>at(x,y,oval(0,7,78,15,white)+oval(-25,0,36,22,white)+oval(10,-6,36,29,white)+oval(46,4,26,18,white),k,fade(.84));
  detail+=move('mist',land==='traffic'?cloud(852,183,.65)+cloud(363,522,.51):
   cloud(757,219,.72)+cloud(383,476,.62)+cloud(812,567,.63));
 }
 const top='<clipPath id="@terrain">'+path(edge,white)+'</clipPath>'+
 '<g clip-path="url(#@terrain)">'+move('groundScroll',floor)+'</g>'+line(edge,'#cad7e8',1.7)+
 line('M16 511L160 669L540 744L920 669L1064 511',white,4);
 return frame+top+vista+detail+terminal(rooms)+
 rep(Math.round((world.height-790)/223),i=>at(540,931+223*i,rect(-519,-163,1038,205,32,'#e9eff7')+line('M-518 -8H518','#b8c7dc',25)+line('M-518 -8H518',white,2,dash)));
}

function hangar(x,y,k){
 return at(x,y,shade(0,-6,139,45)+prism(0,-50,100,90,56,white,'#d5e2f5','#a5bfdd')+
  group('matrix(1 .40 0 1 -84 -79)',rect(0,0,74,47,2,'#8ca7d3')+rep(5,i=>line('M2 '+(3+i*9)+'H72','#bcd0e7',4)))+
  prism(0,-57,102,94,9,white,cobalt,'#455d9e')+rep(5,i=>line('M'+(-76+i*16)+' '+(-88+i*6.4)+'l82 -33','#d8e4f7',4))+
  rep(5,i=>line('M'+(10+i*17)+' '+(-38-i*6.8)+'v16','#6087bd',10))+cones(-88,4),k);
}
function otherAircraft(){
 return shade(6,15,104,23)+move('float',at(0,-75,
 path('M-108 -41L-84 -40L-46 -17L64 13Q107 31 86 40Q74 48 44 38L-67 -5Z','#6b8dbf')+
 path('M-97 -38L-71 -27L-48 -20L72 12Q120 31 87 36Q65 39 39 27L-59 -7Z',white,'#829ccc',2)+
 path('M-43 -14L-84 -62L-104 -69L-91 -31Z',cobalt)+path('M-12 -4L53 -55L79 -54L26 3L7 14L-62 42L-86 37Z','#bbcde9','#6383b1',2)+
 path('M62 11L84 18L75 23L57 17Z',N)+rep(4,i=>dot(-33+i*10,-8+i*3,2.6,N)),1.14));
}
function cabinView(r,m,active){
 const tone=active?(m.self||m.directed?teal:r.id===m.fromId?B:M):'#879ec8';
 const inCall=m.action==='call', voice=m.action==='voice'&&active&&!m.lost&&/发话|语音|舱内需求通话/.test(m.title);
 const receiving=m.toId===r.id;
 const seated=m.seated||m.action==='sit';
 const wall=path('M-121 -47L-38 -169L113 -129L119 -8L14 24L-119 -10Z','#d9e6fa')+
   group('matrix(.98 .27 0 1 45 -108)',rect(-32,-41,69,83,24,white)+rect(-26,-35,57,71,20,'#8cb4df')+
    path('M-25 -5Q-15 -20 0 -9Q20 -10 30 4V20H-25Z','#f6fbff')+path('M-25 9L12 2L30 11V28H-25Z','#9fbbdc'))+
   path('M-114 -7L13 -44L130 -15L69 57L-98 57Z','#aebfdc')+
   path('M-119 -48L-91 -164L-48 -169L-75 -12L-109 13Z','#eef4ff');
 const chair=prism(-26,-19,47,40,17,'#acbada','#6476a3','#536692')+
   line('M-48 -48L-61 -111','#52618d',31)+line('M-42 -53L-55 -111','#8292bd',23);
 const buckle=active&&!m.binding?.neutral&&/^(系紧约束装置|解除约束)$/.test(m.title);
 const occupant=seated?at(-20,31,person('乘员',m.intercom?'phone':'seat'),1.06)+
   path('M-63 -46L-10 -33L-9 -20L-59 -32Z','#36466d')+line('M-59 -47L-9 -34','#aec4de',6):
   at(0,13,person('乘员'),.95);
 const device=group('matrix(.95 .24 0 1 26 -71)',
    rect(-16,-12,47,48,7,'#556588')+rect(-15,-15,46,47,7,white)+
    rect(-10,-10,36,35,5,'#24375b')+dot(8,7,10,inCall?M:'#7393c0')+
    line('M5 2q-4 6 7 10',white,2.5)+
    (inCall?move('request',dot(8,7,15,'none','stroke="'+M+'" stroke-width="3"')):''));
 const arm=m.intercom?at(-32,-95,group(inCall?'':'rotate(17)',
   line('M0 0L19 26','#b14883',14)+at(19,26,group(inCall?'':'rotate(36)',
   line('M0 0H30','#a73c79',12)+line('M30 0h10','#f6b58f',9)+line('M39 0h8','#ffcca8',5),inCall?'data-m="finger"':'')),
   inCall?'data-m="dialArm"':'')):'';
 const wave=voice?at(31,-110,group(receiving?'translate(20 0) scale(-1 1)':'',move('voice',rep(3,i=>line('M'+i*8+' '+(-6-i*5)+'q'+(8+i*4)+' '+(6+i*5)+' 0 '+(12+i*10),teal,4))))):'';
 const border=dot(0,0,112,'#d7e4fa','stroke="white" stroke-width="12"')+
   dot(0,0,111,'none','stroke="'+tone+'" stroke-width="'+(active?6:3)+'"');
 const belt=buckle?line('M-51 -84L-19 -40L12 -58','#fff',12)+
  line('M-51 -84L-19 -40L12 -58',B,7)+move(m.title==='解除约束'?'releaseLatch':'fastenLatch',rect(-27,-48,16,14,3,white,'stroke="'+N+'" stroke-width="3"')):'';
 const scene='<clipPath id="@inside"><circle r="107"/></clipPath>'+
   '<g clip-path="url(#@inside)">'+at(0,75,wall+chair+occupant+belt+(m.intercom?device:'')+arm+wave)+'</g>';
 const head=rect(-53,-127,106,37,16,tone)+label(0,-101,'舱内',25,white,650);
 return at(0,-91,border+scene+head,1,'data-cabin="'+(seated?'seated':'inside')+'"');
}
function cabinDetail(m){
 if(!m.inCabin||m.action==='exit')return m;
 const cast=m.world.cast.map(r=>{
  if(!passenger(r.name))return r;
  const big=r.slot==='east'&&m.world.cast.length<=3;
  const x=big?898:r.x,y=big?445:r.y,scale=big?1.42*artScale:r.scale*1.12;
  return {...r,cabin:true,x,y,scale,cy:y-91*scale,ly:y+34*scale+27,radius:112*scale};
 });
 return {...m,world:{...m.world,cast}};
}
function magnifier(m){
 const guest=m.world.cast.find(r=>r.cabin);
 if(!guest)return '';
 const plane=m.world.cast.find(r=>r.craft);
 const x=guest.x,y=guest.cy,R=guest.radius-2;
 // The two edges are tangents to the enlarged view, never message arrows.
 const a=plane.x+6*artScale,b=plane.y-69-10*artScale-72*m.level;
 return '<path data-m="lens" data-detail="'+[a,b,x,y,R].join(' ')+'" fill="#c4d2f0" fill-opacity=".52" stroke="#97add2" stroke-width="2"/>';
}
function fieldStation(m){
 const remote=!['arrival','refuge','port'].includes(landscape(m.phase));
 return shade(4,2,123,42)+prism(0,37,127,125,10,'#edf4fa')+
  (remote?at(-12,-20,pad(.35)):prism(-25,-6,54,62,6,'#c7dedc')+rep(3,i=>apronLight(-76+i*34,-18+i*13)))+
  line('M39 -10V-142',muted,4)+move('windsock',path('M40 -141L111 -129V-112L40 -119Z','#ed865f')+
  line('M59 -136V-120M86 -133V-117',white,9))+cones(28,28);
}

function crew(role,busy){
 let worker=/地勤|维修|应急/.test(role),guest=/乘员/.test(role);
 let props=role.includes('主管')?at(-49,-16,foliage(0,0,1.3)):guest?line('M40 -45v-18h13v19',muted,4)+rect(31,-46,31,44,6,'#5974c6')+line('M40 -35v25m8 -24v25','#93ade8',3)+dot(38,0,3.7,N)+dot(57,0,3.7,N):
 worker?prism(-46,-36,42,46,44,'#fff','#94aed6','#657fb6')+prism(-46,-39,44,48,7,white,cobalt,N)+rep(2,i=>line('M-82 '+(-36+13*i)+'l28 11',white,3)):
 at(-52,-11,foliage(0,0,1.14));
 if(role==='应急保障团队')props=at(-54,-19,person(role),.84)+at(50,-9,person(role),.89);
 return shade(0,0,99,21)+props+at(0,0,person(role,busy?'reach':'stand'),1.02);
}

function locationArt(r,m){
 const active=r.id===m.fromId||(!m.lost&&r.id===m.toId);
 const act=active?m.action:'', role=r.name;
 if(r.craft){
  const flying=flightActs.has(act)?act!=='rotorCheck':m.airborne;
  const board=['board','exit'].includes(m.action);
  const hatch=board?'open':act==='unseal'||act==='seal'?act:m.openDoor?'open':'';
  const scan=act==='rotorCheck'?rep(6,i=>at([-96,50,-179,161,-84,115][i],[-116,-116,-90,-90,-71,-71][i],
    oval(0,0,55,27,'#d59fed','stroke="'+M+'" stroke-width="4"'),1,'data-m="zone'+i+'"')):'';
  const wash=act==='thrust'?rep(4,i=>at(-139+90*i,-63,move('wash',line('M0 0v50m-6 -8l6 9 6 -9','#7692c3',4,dash)))):'';
  return move('shadow',shade(0,0,175,39))+wash+move('air',air(flying,hatch,board?m.action:m.inCabin?(m.seated||m.action==='sit'?'seat':'inside'):'')+scan);
 }
 if(/操控员|签派员|维护升级终端|遥控站/.test(role))return at(0,-3,consoleUnit(role,act),.78);
 if(/服务站|服务器|仓库|补能|管理平台/.test(role))return at(0,-2,system(role),role.includes('云')?.66:.77);
 if(/其他空域/.test(role))return otherAircraft();
 if(r.cabin)return cabinView(r,m,active);
 if(/起降场/.test(role))return fieldStation(m);
 if(/局方|空域属地|环境|导航系统|运营方|^高域$/.test(role))return at(0,-2,building(role),.81);
 if(passenger(role)&&['board','exit'].includes(act))return move('walker',shade(0,2,50,11)+person(role,'walk',act==='exit'));
 const left=r.x>540;
 return group(left?'scale(-1 1)':'',crew(role,active));
}
function roleCaption(r,m,mini){
 if(r.displayName)r={...r,name:r.displayName};
 const src=r.id===m.fromId,dst=r.id===m.toId,active=src||dst;
 const tone=active?(m.directed||m.self?teal:src?B:m.lost?'#a03a46':M):N;
 const w=r.width,h=43;
 if(mini)return '';
 const tag=r.reference?'参照':!active||m.self?'':m.directed?(src?'执行':'对象'):
  m.lost?(src?'发':'目标'):src?'发':'收';
 const pin=src?54:0;
 const l=tag?tag.length*23+12:0;
 const total=w+(r.reference?0:l);
 const half=(total+pin)/2;
 const x=Math.min(1074-half,Math.max(half+6,r.x)),y=r.ly;
 const pt=Math.min(25,(w-24-(r.reference?64:0))/[...r.name].reduce((k,c)=>k+(/[ -~]/.test(c)?.61:1),0));
 const plate=rect(-total/2,-h/2+3,total,h,10,'#6c85ac',fade(.2))+
 rect(-total/2,-h/2,total,h,10,active?tone:white,'stroke="'+(active?tone:'#c5d3eb')+'" stroke-width="2"')+
 label(-l/2,8.5,r.name,pt,active?white:tone,650).replaceAll('@','&#64;')+
 (tag?line('M'+(total/2-l-5)+' -12v24',active?'#ffffff88':'#ced8e9',1.8)+label(total/2-l/2-2,7.5,tag,20,active?white:muted,600):'');
 const lead=r.lead?rect(-56,20,112,32,7,'#e6e7ff','stroke="#c4cbfa" stroke-width="1.5"')+label(0,43,'主执行者',21,B,650):'';
 const badge=!src?'':at(-total/2-1,0,dot(0,0,25,M,'stroke="white" stroke-width="3"')+
   label(0,m.num>=100?7:9,m.num,m.num>=100?21:26,white,700),1,'data-step-pin="'+m.num+'"');
 return at(x,y,lead+at(pin/2,0,plate)+badge,1,'data-caption="'+safe(r.id||'reference').replaceAll('@','&#64;')+'"');
}
function halo(r,m){
 const src=r.id===m.fromId,dst=r.id===m.toId;
 if(!src&&!dst)return '';
 if(r.cabin||r.craft&&m.corridor)return '';
 if(dst&&m.lost)return '';
 const tone=m.self||m.directed?teal:src?B:M,rx=r.craft?155:122*r.scale, ry=r.craft?54:44*r.scale;
 const pulse=shape=>dst&&m.directed?'':move(src?'emit':'arrive',shape);
 if(r.craft&&!['port','arrival','refuge'].includes(landscape(m.phase))){
  const arc='M-106 -8Q-110 18 0 18T106 -8';
  return at(r.x,r.y+6,line(arc,white,8)+line(arc,tone,4)+
    pulse(at(0,7,line(arc,tone,3),1.15)),artScale);
 }
 return at(r.x,r.y+8,oval(0,0,rx+7,ry+4,tone,'fill-opacity=".09" stroke="#fff" stroke-width="8"')+
 oval(0,0,rx+7,ry+4,'none','stroke="'+tone+'" stroke-width="5"')+
 pulse(oval(0,0,rx+17,ry+11,'none','stroke="'+tone+'" stroke-width="5"')));
}
// Route only the current exchange. Inflate the printed labels as obstacles and
// use a visibility graph so a transfer never looks like a stop at a third actor.
function connects(a,b,box){
 const [x,y,X,Y]=box;
 let min=0,max=1;
 for(const [u,d,lo,hi] of [[a[0],b[0]-a[0],x,X],[a[1],b[1]-a[1],y,Y]]){
   if(!d){if(u<=lo||u>=hi)return false;continue;}
   const q=(lo-u)/d,t=(hi-u)/d;
   min=Math.max(min,Math.min(q,t));max=Math.min(max,Math.max(q,t));
   if(max-min<.00001)return false;
 }
 return true;
}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function signalRoute(m){
 const cast=m.world.cast;
 const A=cast.find(r=>r.id===m.fromId),Z=cast.find(r=>r.id===m.toId);
 const middle=r=>[r.x,r.cy-(r.craft?72*m.level:0)];
 const a=middle(A),z=middle(Z),blocks=[];
 for(const r of cast){
  if(r.indoor&&/操控员/.test(r.name))blocks.push([r.x-60,r.y-162,r.x+86,r.y-88]);
  const w=r.width/2+(r===A?69:r===Z?46:28)+((m.directed||m.lost)&&(r===A||r===Z)?12:0);
  blocks.push([r.x-w,r.ly-51,r.x+w,r.ly+(r.lead?81:51)]);
  // A path that approaches a person from behind must go around the face as well.
  if(!r.cabin&&/乘员|地勤|维修员|维修主管|飞行主管|应急/.test(r.name)){
   const h=r.y-154*r.scale;
   blocks.push([r.x-43,h-40,r.x+43,h+40]);
  }
  if(/操控员|签派员/.test(r.name)){
   const x=r.x-58*r.scale,y=r.y-113*r.scale;
   blocks.push([x-38,y-36,x+38,y+36]);
  }
  if(r!==A&&r!==Z){
   const d=r.cabin?r.radius:r.craft?163*artScale:/乘员|地勤|主管|维修员/.test(r.name)?59*artScale:106*r.scale;
   blocks.push([r.x-d,r.y-(r.craft?(m.airborne?298:227):167*r.scale),r.x+d,r.y+11]);
  }
 }
 const stationTop=Math.min(...cast.filter(r=>r.indoor).map(r=>r.y));
 if(isFinite(stationTop))blocks.push([31,stationTop-219,195,stationTop-137]);
 const clear=(u,v)=>!blocks.some(box=>connects(u,v,box));
 let points=[a,z];
 if(!clear(a,z)){
  const verts=[a,z];
  for(const [l,t,r,b] of blocks)for(const x of [l,r])for(const y of [t,b]){
   if(x>17&&x<1063&&y>=18&&y<m.world.height-18&&clear([x,y],[x,y]))verts.push([x,y]);
  }
  const cost=verts.map(()=>Infinity),done=new Set(),prev=[];cost[0]=0;
  while(done.size<verts.length){
   let i=-1;
   for(let j=0;j<verts.length;j++)if(!done.has(j)&&cost[j]<(i<0?Infinity:cost[i]))i=j;
   if(i<0||i===1)break;
   done.add(i);
   verts.forEach((v,j)=>{
    if(done.has(j))return;
    const c=cost[i]+dist(verts[i],v)+19;
    if(c<cost[j]&&clear(verts[i],v)){prev[j]=i;cost[j]=c}
   });
  }
  if(prev[1]!=null){
   points=[];for(let j=1;j!=null;j=prev[j])points.unshift(verts[j]);
  }
 }
 function trim(i,j,r){
  const p=points[i],q=points[j],d=dist(p,q)||1;
  // End the shaft at the visible object, not at the outside of its halo.
  const inset=r.cabin?r.radius+6:r.craft?53*artScale:/乘员|地勤|维修员|主管/.test(r.name)?28*artScale:54*r.scale;
  const cut=m.lost&&r===Z?Math.min(d*.43,inset+38):Math.min(d*(r.cabin?.48:.23),inset);
  return [p[0]+(q[0]-p[0])*cut/d,p[1]+(q[1]-p[1])*cut/d];
 }
 points[0]=trim(0,1,A);
 points[points.length-1]=trim(points.length-1,points.length-2,Z);
 const a0=points[0],b=points.at(-1),v=points.at(-2);
 const angle=Math.atan2(b[1]-v[1],b[0]-v[0])*180/Math.PI;
 let d='M'+a0.join(' ');
 for(let i=1;i<points.length-1;i++){
  const k=points[i];
  const toward=p=>p.map((c,j)=>k[j]+(c-k[j])*Math.min(.3,18/(dist(k,p)||1))).join(' ');
  d+=' L'+toward(points[i-1])+' Q'+k.join(' ')+' '+toward(points[i+1]);
 }
 d+=' L'+b.join(' ');
 return {d,start:a0,end:b,angle};
}
const routes=new WeakMap(),terrain=new WeakMap();

// One continuous shot. Speech direction depends on the actual neighbouring
// messages in this operand, not the reused action ID or an assumed layout.
// Choose the depicted action before looking at individual nouns. In
// particular a switch, refusal or check must not show the requested result.
// The same rules are used by the full scene and the storyboard thumbnails.
const operationRules=[
 [/^在操作界面按“一键着陆”并二次确认$/,'landKey','二次确认'],
 [/^传递经操控员确认的着陆请求$/,'relayControl','传递请求'],
 [/^接收着陆请求并判断是否需要紧急着陆$/,'review','判断紧急性'],
 [/^确认需要紧急着陆后发出迫降请求$/,'issue','发出请求'],
 [/^根据迫降导引请求生成紧急着陆导引指令$/,'guidance','生成导引'],
 [/^操作界面接收.*回执$/,'receive','接收回执'],
 [/^由速度控制转发动力自检指令$/,'relayControl','转发指令'],
 [/^显示动力自检结论/,'read','自检结论'],
 [/^显示.*告警闭环状态/,'read','闭环状态'],
 [/^显示自动备降点的待确认或取消状态/,'options','候选状态'],
 [/^提供.*备降点(?:选择与确认|确认与取消)操作/,'options','提供选项'],
 [/^确认.*备降点/,'point','确认选点'],
 [/^核对约束状态/,'belt','核对约束'],
 [/^核实航空器实际落点/,'position','核实落点'],
 [/^根据抑制状态判断/,'review','响应判断'],
 [/^执行暂停指令$/,'pausePlan','执行暂停'],
 [/^执行恢复指令$/,'resumePlan','执行恢复'],
 [/^操作界面传递.*查询/,'relayControl','传递查询'],
 [/^操作界面传递.*请求/,'relayControl','传递请求'],
 [/^操作界面传递.*(?:签署|确认|方案|凭据)/,'relayControl','界面传递'],
 [/^操作界面传递/,'relayControl','传递指令'],
 [/^启用自动飞行$/,'auto','自动飞行'],
 [/^选择抑制避障悬停/,'pickSetting','选择抑制'],
 [/^选择解除避障悬停抑制/,'pickSetting','选择解除'],
 [/^停止响应避障悬停请求/,'toggleOff','停止响应'],
 [/^恢复对避障悬停请求/,'toggleOn','恢复响应'],
 [/^显示冲突解除与恢复就绪提示/,'read','恢复就绪'],
 [/^判断是否需要自动备降$/,'assess','判断备降'],
 [/^判断航空器位于.*子管道/,'lanes','判断位置'],
 [/^连接外部冷却设施$|^机上冷却接口.*设施连接$/,'coolIn','连接冷却'],
 [/^断开外部冷却设施$|^机上冷却接口.*设施断开$/,'coolOut','断开冷却'],
 [/^主动中止充电$/,'chargeStop','中止充电'],
 [/^销毁存储介质$/,'shred','介质销毁'],
 [/^按注销证明.*清除电子注册信息/,'erase','清除登记'],
 [/^设置任务状态为待审批/,'read','等待审批'],
 [/^写入软件$/,'software','写入软件'],
 [/^写入参数$/,'software','写入参数'],
 [/^取消本次加载/,'cancel','取消加载'],
 [/^系紧约束装置/,'fasten','系紧约束'],[/^解除约束$/,'releaseBelt','解除约束'],
 [/^观察舱外环境/,'outside','舱外观察'],
 [/^为乘员及随身物品移向出口/,'aisle','通往出口'],
 [/^疏散无关人员/,'evacuate','人员疏散'],[/^引导未离机乘员/,'evacuate','引导离机'],
 [/^提示包线信息/,'envelope','飞行包线'],
 [/^缩减非关键业务/,'reduce','缩减业务'],
 [/^确定操控员可以执行/,'review','可用操作'],
 [/^依据备降执行通报协调/,'aid','应急协调'],
 [/^提供回收时的拆解分件要求/,'read','拆解要求'],
 [/^加贴单独标识/,'mark','加贴标识'],
 [/^提供遥控站的配对关系/,'pair','配对信息'],
 [/^处置不一致项/,'review','处理差异'],
 [/^界定架次/,'segment','界定架次'],[/^确定处置方式/,'review','处置选择'],
 [/^重置累计值/,'resetCount','重置累计'],
 [/^将电池置于安全状态/,'safePower','电池防护'],
 [/^汇总补能完成时的电池状态/,'battery','电池状态'],
 [/^在储能泄放后提供电池拆离条件/,'battery','拆离准备'],
 [/^显示.*告警|^生成.*告警/,'warning','告警'],
 [/^提供当前自动飞行模式状态|^监视飞行状态/,'mode','飞行模式'],
 [/^通过正常出入|^为乘员提供进入乘员舱的通道|^为乘员提供离开乘员舱的通道|^提供乘员离开乘员舱的应急撤离通道/,'aisle','出入通道'],
 [/^打开舱门$/,'handleOpen','操作开门'],[/^关闭舱门$/,'handleClose','操作关门'],
 [/^排除开舱拦阻/,'aisle','开舱准备'],
 [/^容纳.*随身物品|^调整随身载荷|^清查行李舱|^清理遗留物品/,'baggage','随身物品'],
 [/^座椅承受|^容纳登机乘员|^调整乘员座位|^为在座乘员提供/,'seat','乘员座位'],
 [/^抑制传至乘员的噪声|^将发话乘员的语音/,'audio','舱内声音'],
 [/^握持出入辅助设施|^承受乘员握持力/,'grip','出入扶手'],
 [/^感知周边环境|^监视空域态势|^识别冲突物|^探测航空器周围/,'detect','目标探测'],
 [/^监视避让机动执行|^监视备降航迹/,'waypoint','航迹监视'],
 [/^给出返回飞行管道/,'lanes','回管道'],
 [/^承受着陆冲击|^承受坠撞载荷/,'impact','机体受力'],
 [/^准备接机|^依据备降执行通报安排接机/,'landingSite','接机准备'],
 [/^为乘员提供可取用的舱内应急设备|^按需取用舱内应急设备|^实施人员救助/,'aid','应急保障'],
 [/^提供.*身份|^确定操控员的角色|^加载设备的身份|^将账号与角色|^核实操控员身份/,'identity','身份信息'],
 [/^恢复主链/,'primary','主链恢复'],
 [/^判定接管|^判定操控员失能|^监视操控员状态|^提出席位交接/,'identity','操控席位'],
 [/^根据.*判断|^判定(?!告警)|^核实|^清查|^核对|^现场验证|^自主判定|^检出不正常状态|^决定紧急着陆/,'review','核查'],
 [/^按回收方案将航空器固定/,'tether','装车固定'],
 [/^承受装车|^承受卸车/,'load','装卸载荷'],
 [/^在 A6 航空器上发起全机上电|^启动全机上电时序/,'supply','上电'],
 [/^从机上系留点拆除/,'untether','拆除系留'],
 [/^实施拆解分件|^拆除防护件/,'removeUnit','拆解'],
 [/^防护包装|^现场封存航空器|^交付退役部件/,'pack','封装交付'],
 [/^切换回运营模式|^退出维护模式/,'mode','模式切换'],
 [/^申请.*维护模式|^提报.*申请|^编制.*申请/,'issue','提出申请'],
 [/^更新.*履历|^汇总升级|^整理.*信息|^汇总现场/,'store','汇总记录'],
 [/^生成比对不一致项/,'warning','暂缓放行'],
 [/^依据已知备降信息确定地面搜寻/,'search','搜寻范围'],
 [/^下达报废处置方案|^制定回收方案|^设置待退役状态|^变更处置方式|^核销残值/,'store','处置记录'],

 [/^计算剩余可飞时间和任务可达性$/,'endurance','航时核算'],
 [/^显示.*剩余(?:续航|电量)|^计算剩余能力$/,'endurance','续航信息'],
 [/^启动自动备降评估$/,'assess','备降评估'],
 [/^自动选定最佳备降点$/,'point','自动选点'],
 [/^决定发起指点备降$/,'options','准备选点'],
 [/^取消备降$/,'cancel','申请取消'],
 [/^提供航空器当前水平位置$/,'position','位置'],
 [/^提供当前生效的飞行计划与航路点$/,'waypoint','生效航线'],
 [/^对比实际航迹与计划航线/,'deviation','航迹比对'],
 [/^解算姿态信息$/,'attitude','姿态'],
 [/^提供航空器当前航向$/,'heading','航向'],
 [/^提供航空器对地水平速度$/,'groundSpeed','水平地速'],
 [/^提供航空器爬升率或下降率$/,'verticalSpeed','垂直速度'],
 [/^提供航空器.*高度/,'altitude','高度'],
 [/^提供航空器接地或离地状态$/,'contactState','接地状态'],
 [/^提供当前日期与时间|^建立系统通信时基/,'time','时间基准'],
 [/^向动力装置分配高压电能/,'drive','动力供电'],
 [/^为机载用电设备分配低压电能|^提供当前低压供电状态/,'supply','低压供电'],
 [/^按指令接通高压电源/,'supply','高压上电'],
 [/^执行紧急下电/,'powerOff','紧急下电'],
 [/^动力解锁$/,'unlock','动力解锁'],
 [/^(停桨加锁|执行动力加锁)$/,'inhibit','动力加锁'],
 [/^按.*调节推力方向/,'vector','推力方向'],
 [/^根据.*调节推力大小|^按.*调节推力大小/,'force','推力大小'],
 [/^(?:显示机外|通过显示界面查看机外)/,'camera','机外视频'],
 [/^退出自动飞行模式/,'manual','退出自动'],
 [/^接替操控席位/,'handoff','接替操控'],
 [/^监测链路质量|^显示链路与导航状态/,'radio','链路监测'],
 [/^自动切换主备链路/,'switchLink','主备切换'],
 [/^按链路丢失策略自主保持安全飞行/,'lostLink','失联保持'],
 [/^显示链路丢失与自主响应状态/,'lostLink','失联状态'],
 [/^持续广播本机识别信息/,'broadcast','广播识别'],
 [/^通过网络.*发送本机识别信息|^向空域管理平台转报/,'broadcast','转报识别'],
 [/^根据冲突解除状态清除.*告警/,'clearAlert','清除告警'],
 [/^生成避让航段/,'segment','规划航段'],
 [/^提供左、中、右或悬停|^选择避让方式|^生成避让建议|^显示冲突物位置/,'optionsLane','避让选择'],
 [/^进入待命状态|^保持待命状态/,'standby','待命'],
 [/^连接补能接口|^连接外部电源|^机上.*接口.*连接$/,'plug','接入'],
 [/^断开(?:补能装置|外部)|^机上.*接口.*断开$/,'unplug','断开'],
 [/^与.*交换充电参数/,'chargeData','充电参数'],
 [/^向航空器提供充电电能|^控制高压电池充电/,'charging','电能传输'],
 [/^主动中止充电|^停止向航空器供电/,'chargeStop','停止供电'],
 [/^识别并报告充电过温/,'chargeWarn','充电异常'],
 [/^执行电池均衡/,'balance','电池均衡'],
 [/^监控剩余电量|^在充电桩上查看充电状态|^显示补能完成状态/,'battery','电量监测'],
 [/^拆下电池/,'removeBattery','拆下电池'],
 [/^泄放储能/,'drain','储能泄放'],
 [/^通过外部灯光|^自动开启航行灯|^开关防撞灯/,'lights','机外灯光'],
 [/^(?:维持|控制|自动开启).*通风/,'fan','通风'],
 [/^(?:调节|提供).*舱.*温度/,'temp','舱温'],
 [/^播发安全须知|^用语音提示|^播报离机通告/,'speaker','语音播报'],
 [/^约束装置.*扣紧/,'fasten','扣紧约束'],
 [/^约束装置.*解除约束/,'releaseBelt','解除约束'],
 [/^提供当前座位占用与约束状态/,'belt','座位约束'],
 [/^拆下转运小车/,'unmount','拆下小车'],
 [/^安装转运小车/,'mount','安装小车'],
 [/^通过牵引连接部位/,'tow','牵引受力'],
 [/^连接系留装置|^通过机上系留点|^按现场要求将航空器固定/,'tether','系留固定'],
 [/^折叠支臂/,'fold','折叠支臂'],[/^展开支臂/,'unfold','展开支臂'],
 [/^取下螺旋桨|^拆除桨叶/,'offRotor','拆下桨叶'],[/^装回螺旋桨/,'onRotor','装回桨叶'],
 [/^将航空器运往目的地/,'transport','地面运输'],
 [/^将航空器装上运输车辆/,'loadTruck','装车'],[/^将航空器从运输车辆上卸下/,'unloadTruck','卸车'],
 [/^实施整机吊运/,'hoist','整机吊运'],
 [/^开展搜寻|^按地面应急预案开展搜寻/,'search','搜寻'],
 [/^从设备舱拆出|^拆除载荷|^拆除涉密件/,'removeUnit','拆出部件'],
 [/^将设备装入/,'fitUnit','装入部件'],
 [/^挂起寿命处置/,'standby','暂停处置'],
 [/^计算剩余寿命|^重算剩余寿命|^累计架次使用量/,'time','寿命统计'],
 [/^禁止航空器使用/,'blocked','禁止使用'],
 [/^拒绝.*(?:设备|连接|接入)/,'blocked','拒绝接入'],
 [/^锁定(?:账号|会话|任务|舱门)/,'locked','锁定'],
 [/^更新.*密钥|^加载.*密钥|^恢复.*密钥/,'key','链路密钥'],
 [/^建立配对关系/,'pair','设备配对'],
 [/^更新.*台账|^回写.*台账/,'store','更新台账'],
 [/^进入升级模式|^加载升级包/,'software','软件升级'],
 [/^(?:进入|切换至|建立)维护模式/,'service','维护模式'],
 [/^实施排故作业/,'service','排故'],
 [/^加贴退役标识/,'retire','退役标识'],
 [/^通过吊运连接部位|^通过连接部位承受/,'load','载荷'],
 [/^设置现场警戒标识|^划定现场警戒范围/,'boundary','警戒区']
];
function operationFor(m){
 if(!m.self||m.tag.startsWith('IF-'))return null;
 const hit=operationRules.find(([re])=>re.test(m.title));
 return hit?{kind:hit[1],caption:hit[2]}:null;
}

function stageAction(m,rows){
 const s=m.title||'',prev=rows[m.i-1],next=rows[m.i+1];
 const role=id=>m.world.cast.find(r=>r.id===id);
 const speech=/舱内需求通话|乘员需求通报|回应乘员需求|操控员回应语音|传递通话语音|判读乘员需求/.test(s);
 if(m.lost)return {kind:'lost',caption:'未送达'};
 if(m.binding?.state==='review'&&!m.binding.token&&m.binding.category)
  return {kind:'transfer',caption:m.binding.category+'传递'};
 if(speech){
   let a=role(m.fromId),b=role(m.toId),kind='voice';
   if(m.self&&/传递通话语音/.test(s)){
     if(!prev||!next||prev.self||next.self||prev.toId!==m.fromId||next.fromId!==m.fromId||
        prev.context!==m.context||next.context!==m.context||prev.lost||next.lost||
        !/通话|回应乘员/.test(prev.title)||!/通报|回应语音/.test(next.title))return null;
     a=role(prev.fromId);b=role(next.toId);kind='relaySpeech';
   }else if(m.self)kind=/判读/.test(s)?'listen':'speak';
   if(a&&b)return {kind,back:kind==='speak'||(!m.self&&/回应/.test(s))||(kind==='relaySpeech'&&passenger(b.name)),
     sign:a.x>b.x?-1:1,caption:({listen:'听取需求',speak:'语音回应',relaySpeech:'机内转送',voice:m.dash?'回传语音':'传送语音'})[kind]};
 }
 if(m.medium)return {kind:'transfer',caption:({人员:'人员通行',物料:'物料传递',能量:m.medium.glyph==='force'?'受力':'能量传递'})[m.medium.category]};
 if(!m.self)return {kind:'transfer',caption:m.directed?'执行动作':m.status||(/指令/.test(s)?'发出指令':/请求/.test(s)?'发出请求':'传递信息')};
 if(flightActs.has(m.action)||['board','exit','unseal','seal','sit','call'].includes(m.action))return null;
 if(m.phase==='siteCheck')return {kind:'contactState',caption:'接地核实'};
 if(m.binding)return m.binding.spec||null;
 const operation=operationFor(m);
 if(operation)return operation;
 const types=[
   [/^切换至备降飞行计划/,'reroute','切换计划'],
   [/^指定备降点|^选择.*(?:着陆|备降)点/,'point','选定位置'],
   [/^显示.*待选备降点/,'options','显示候选点'],
   [/^建立应急通话通道/,'connect','建立通道'],
   [/^回收应急通话状态/,'disconnect','回收状态'],
   [/^(?:接收|收到|受理)/,'receive','接收处理'],
   [/^(?:向.*发出|发起|提交|发出|发送|经.*传送)/,'issue','发出'],
   [/^(?:记录|存储|保存|归档|写入)/,'store','记录'],
   [/^(?:采集|读取|获取)/,'read','采集信息'],
   [/^(?:核对|校验|检查|判断|判读|评估|复核|校核|比对|确认)/,'review','核查'],
   [/^(?:停止|中止|终止).*计划/,'stopPlan','停止计划'],
   [/^暂停.*任务/,'pausePlan','暂停任务']
 ];
 const type=types.find(([re])=>re.test(s));
 if(type)return {kind:type[1],caption:type[2]};
 if(m.action==='review')return {kind:'review',caption:'核查'};
 return null;
}
function soundShape(v){
 const heights=v.back?[8,17,30,17,10,20,8,11,5]:[6,10,16,9,19,32,21,11,6];
 return at(0,0,rep(heights.length,i=>rect(i*5-22,-heights[i]/2,3.6,heights[i],1.8,v.back?M:B)),1,'data-speech="'+(v.back?'reply':'request')+'"');
}
// Local process glyphs use a common 96 × 48 area. Motion follows the
// component in question. No measured value is inferred from a message.
function operationArt(v,m){
 const k=v.kind,blue='#434ba0',c='#087c81',pale='#dee8fa',steel='#8094b9',warn='#b14e26';
 const stroke=(color,w=2.7)=>'stroke="'+color+'" stroke-width="'+w+'"';
 const arrow=(x,y,d,z=1,color=c)=>at(x,y,group('rotate('+d+')',line('M-14 0H14M6 -7L14 0L6 7',color,3.6)),z);
 const open=(x,y,r=4)=>dot(x,y,r,white,stroke(blue));
 const ring=(x,y,r=10)=>at(x,y,move('focusRing',dot(0,0,r,'none',stroke(c,3))));
 const draw=(d,color=c,w=3.4)=>line(d,color,w,'pathLength="100" data-track="100" stroke-dasharray="100 101"');
 const bolt=path('M3 -13L-9 2H-2L-5 13L9 -3H2Z',c);
 const power=(x=0,y=0,z=1)=>at(x,y,icon('power',c),z);
 const ground=line('M-41 19H41',steel,3);
 const vehicle=(x,y,z=1)=>at(x,y,line('M-19 -2H19M-14 -3v-6m28 6v-6M-22 -9h16m12 0h16M-8 5l-3 6h22l-3 -6',blue,2.5)+
  rect(-10,-7,20,14,6,pale,stroke(N,2))+path('M-1 -5h6l3 5h-9Z',blue),z);
 const post=(x,y)=>at(x,y,line('M-8 15L0 -8L8 15M-5 8L4 1M5 8L-4 1',blue,2.6)+dot(0,-10,3,blue)+
  move('beacon',line('M-7 -17q-7 7 0 14M7 -17q7 7 0 14',c,3)));
 const way='M-39 8L-16 -11L7 4L38 -11';
 const signal=(color=blue)=>line(way,color,2.7)+open(-39,8)+open(-16,-11)+open(7,4)+open(38,-11);
 const close=()=>line('M-7 -7L7 7M-7 7L7 -7',R,4);
 const scan=(x=0)=>at(x,0,move('compare',line('M-39 0H39',c,3)));
 const plug=rect(-22,-11,20,22,4,blue)+line('M-39 0H-22M-2 -5H7M-2 5H7',blue,4);
 const socket=rect(8,-14,15,28,3,c)+line('M23 0H40',c,4);
 const pack=rect(-17,-13,34,26,4,pale,stroke(blue))+line('M-9 -5H9M-9 2H5',blue,2.4);
 const rotor=(x,y,z=1)=>at(x,y,oval(0,0,17,4,'none',stroke(steel,1.6))+line('M-15 0h30',blue,3.2)+dot(0,0,3,N),z);
 const thing=rect(-18,-7,36,14,5,pale,stroke(blue))+line('M-15 -7l6 -6h15l9 6',N,2.5);
 const truck=rect(-39,5,77,7,2,blue)+path('M20 5V-10H31L40 0V5Z',pale,blue,2.5)+dot(-28,15,5,N)+dot(12,15,5,N)+dot(30,15,5,N);
 switch(k){
 case 'evacuate':return line('M-30 20v-40H-4v40',blue,4)+move('glide',dot(1,-14,5,c)+line('M-9 1L0 -5L10 2M1 -6L-2 7L-12 16M-2 7L7 10L10 19',c,4)+arrow(26,-4,0,.68));
 case 'envelope':return path('M-34 16L-26 -2L-7 -17H21L34 16Z',pale,stroke(blue))+scan();
 case 'reduce':return line('M-38 -13H35M-38 0H35M-38 13H35',steel,5)+draw('M-38 -13H35M-38 0H-17M-38 13H-17',c,5);
 case 'outside':return rect(-34,-21,68,42,16,pale,stroke(blue))+line('M-29 8L-5 -4L12 10L22 4L29 8',steel,3)+scan();
 case 'mark':return rect(-24,-18,48,36,4,pale,stroke(blue))+move('fit',rect(-16,-9,32,18,3,blue)+line('M-10 -3H10M-10 3H3',white,3));
 case 'resetCount':return at(-21,0,icon('file',blue),.73)+move('beacon',arrow(12,0,0,.7)+label(35,7,'0',21,c,700));
 case 'safePower':return power(-17,0,.95)+draw('M21 -19L36 -13V1Q36 12 21 19Q6 12 6 1V-13Z');
 case 'relayControl':return rect(-42,-20,28,40,4,blue)+line('M-35 -10h14M-35 0h14M-35 10h7',white,3)+
   line('M-13 0H8',steel,2,dash)+move('glide',arrow(-1,0,0,.44))+vehicle(28,1,.85);
 case 'warning':return move('beacon',icon('alert'));
 case 'mode':return at(-21,0,icon('panel',blue),.75)+vehicle(23,0,.9)+ring(23,0,18);
 case 'aisle':case 'handleOpen':case 'handleClose':return line('M-20 19V-19H20V19',blue,4)+
   (k==='aisle'?move('glide',arrow(0,0,0,1.35)):at(11,0,move(k==='handleOpen'?'pullLever':'pushLever',line('M0 0h-23',c,6)+dot(0,0,6,N))));
 case 'baggage':return rect(-24,-10,48,28,6,pale,stroke(blue))+line('M-9 -10v-9h18v9M-13 -8v23M14 -8v23',blue,3)+scan();
 case 'seat':return line('M-20 -18l6 28h29M-4 11v8M-15 19H9',blue,5)+dot(-5,-13,7,c)+move('beacon',line('M-6 -3L-3 1H13L19 15',c,6));
 case 'audio':return move('beacon',icon('headset',blue));
 case 'grip':return line('M-34 18v-29h68v29',blue,5)+move('beacon',rect(-18,-17,36,13,5,c));
 case 'detect':return icon('radar',c);
 case 'impact':return ground+vehicle(0,5,.93)+move('float',arrow(-31,4,-90,.75)+arrow(31,4,-90,.75));
 case 'landingSite':return at(0,0,pad(.18))+ring(0,0,22);
 case 'aid':return rect(-27,-12,54,34,6,pale,stroke(blue))+line('M-9 -12v-8h18v8',blue,3)+move('beacon',line('M0 -5v19M-10 4h20',c,6));
 case 'identity':return rect(-32,-19,64,38,5,pale,stroke(blue))+dot(-15,-5,6,blue)+line('M-23 10Q-16 -3 -7 10M0 -7h23M0 5h16',blue,4)+scan();
 case 'primary':return post(-24,4)+vehicle(24,0,.8)+draw('M-14 -7H8');
 case 'untether':return vehicle(0,-2,1)+ground+move('fadeAlert',line('M-34 18L-13 -3M34 18L13 -3',blue,4));
 case 'pack':return at(0,11,prism(0,0,25,25,9,pale,steel,blue))+draw('M-14 -4L12 6v9');


 case 'endurance':case 'assess':
  return power(-27,-2,.67)+line('M-5 9L10 -8L24 3L39 -8',steel,3)+draw('M-5 9L10 -8L24 3L39 -8')+open(-5,9,3)+open(39,-8,4)+
    (k==='assess'?at(10,2,dot(0,0,14,white,stroke(blue,2))+label(0,8,'?',22,blue,800)):ring(39,-8,9));
 case 'heading':return dot(0,0,22,'none',stroke(steel,2))+rep(8,i=>group('rotate('+45*i+')',line('M0 -21v4',blue,2.7)))+
  label(-33,6,'N',17,N,700)+path('M-10 12L10 -13L5 4Z',blue)+path('M-10 12L-5 -4L10 -13Z',c)+ring(0,0,12);
 case 'groundSpeed':return ground+rep(5,i=>line('M'+(i*18-36)+' 15v5',steel,2))+
  vehicle(-23,-5,.86)+move('glide',arrow(15,-5,0,1.16));
 case 'verticalSpeed':return vehicle(-16,0,.95)+move('float',line('M24 -20V20M17 -13L24 -20L31 -13M17 13L24 20L31 13',c,3.5));
 case 'altitude':return ground+vehicle(-13,-11,.86)+line('M19 -15V18M13 -15H32M13 18H32',steel,2.4)+draw('M19 16V-14')+rep(4,i=>line('M21 '+(-8+7*i)+'h5',blue,2));
 case 'contactState':return ground+vehicle(0,m.phase==='siteCheck'?0:m.airborne?-8:7,1.02)+move('beacon',line('M-14 15h28',c,3));
 case 'attitude':return dot(0,0,22,pale,stroke(blue,2))+path('M-21 0a21 21 0 0 0 42 0Z','#a2b5d4')+line('M-26 0H26M-6 -13H6M-9 12H9',white,2.2)+move('beacon',line('M-32 0h20l12 6 12 -6h20',blue,3.4));
 case 'time':return dot(0,0,20,pale,stroke(blue))+line('M0 -11V1L10 7',N,3)+draw('M-23 0a23 23 0 0 1 46 0');
 case 'position':return ring(0,0,17)+dot(0,0,5,c)+line('M-24 0h14M10 0h14M0 -24v14M0 10v14',blue,3);
 case 'waypoint':case 'segment':return signal()+draw(way);
 case 'deviation':return signal(steel)+draw('M-39 8L-16 3L7 17L38 -11',M);
 case 'lanes':case 'optionsLane':
  return rep(3,i=>line('M-44 '+(-15+i*15)+'h88',steel,2,dash))+(k==='lanes'?move('probe',rect(-5,-22,10,44,2,'#519eaa',fade(.4))):move('beacon',arrow(-15,0,-90,.95)+arrow(15,0,90,.95))+rect(-2,-6,4,12,1,N));
 case 'drive':case 'supply':
  return power(-28,1,.62)+draw('M-10 1H2V-13H23M2 1V14H23')+(k==='drive'?rotor(29,-13,.88)+rotor(29,14,.88):rep(2,i=>rect(20,-20+i*26,20,14,3,pale,stroke(blue))));
 case 'powerOff':case 'chargeStop':return power(-19,0,.85)+move('pinpoint',rect(9,-13,26,26,4,R)+rect(15,-7,14,14,1,white));
 case 'unlock':case 'locked':case 'inhibit':return (k==='locked'?'':rotor(-24,-5,1.1)+line('M-24 -3v14',blue,4))+
  at(k==='locked'?0:20,0,move(k==='unlock'?'shackle':'beacon',line('M-11 -2v-8a11 11 0 0 1 22 0v8',blue,4))+rect(-16,-5,32,25,4,blue)+dot(0,5,3,white)+line('M0 5v7',white,2.5),.92);
 case 'force':case 'vector':return rotor(0,-12,1.5)+move('washCue',arrow(-11,6,k==='force'?90:54,.76)+arrow(11,6,k==='force'?90:54,.76));
 case 'camera':return rect(-35,-20,70,40,6,pale,stroke(blue))+path('M-31 13L-11 -6L1 5L15 -2L31 14Z',steel)+scan();
 case 'manual':case 'auto':case 'handoff':return at(-22,0,icon('panel',blue),.78)+arrow(3,1,0,.5)+
   (k==='auto'?move('beacon',label(31,6,'AP',18,c,700)):rect(15,9,28,7,2,blue)+move('beacon',line('M29 9L34 -9',N,4)+dot(34,-9,6,c)));
 case 'radio':case 'broadcast':case 'lostLink':case 'switchLink':return post(-27,4)+vehicle(24,0,.82)+
  (k==='lostLink'?at(-1,-5,close()):k==='switchLink'?draw('M-15 -2Q0 26 17 12')+line('M-15 -6Q0 -24 13 -12',steel,2,dash):draw('M-13 -7H9'));
 case 'clearAlert':return move('fadeAlert',at(0,0,icon('alert'),.98))+draw('M-22 17L22 -18',blue);
 case 'toggleOn':case 'toggleOff':return rect(-32,-15,64,30,15,pale,stroke(blue))+move(k==='toggleOff'?'leftSwitch':'rightSwitch',dot(0,0,11,k==='toggleOff'?steel:c));
 case 'standby':return signal(steel)+dot(0,0,19,white,stroke(blue))+move('beacon',rect(-8,-9,5,18,1,blue)+rect(3,-9,5,18,1,blue));
 case 'plug':case 'unplug':return move(k==='plug'?'joinA':'partA',plug)+move(k==='plug'?'joinB':'partB',socket);
 case 'chargeData':return power(-26,0,.64)+move('beacon',arrow(9,-7,0,.7)+arrow(9,7,180,.7))+rect(27,-19,15,38,4,blue)+at(34,0,bolt,.55);
 case 'charging':case 'drain':return rect(-40,-17,19,34,4,blue)+at(-30,0,path('M2 -10L-7 2H0L-2 10L7 -2H0Z',white))+
  line('M-19 0H5',steel,2.5)+move(k==='drain'?'drain':'energy',bolt)+power(24,0,.78);
 case 'chargeWarn':return power(-18,0,.87)+move('beacon',at(20,-1,icon('alert'),.78));
 case 'battery':case 'balance':return power(0,0,1.3)+scan();
 case 'lights':return vehicle(0,0,1.15)+move('beacon',dot(-30,-10,6,'#ee9b39')+dot(30,-10,6,'#ee9b39'));
 case 'fan':return move('sweep',rep(4,i=>group('rotate('+(i*90)+')',path('M0 -1Q-17 -16 0 -22Q14 -21 0 -1',c))))+dot(0,0,5,blue);
 case 'temp':return line('M-4 9V-14a5 5 0 0 1 10 0V9',blue,3)+dot(1,12,8,blue)+draw('M1 10V-10',c)+rep(4,i=>line('M11 '+(-15+7*i)+'h8',steel,2));
 case 'speaker':return path('M-30 -9H-21L-6 -20V20L-21 9H-30Z',blue)+move('beacon',line('M3 -10q10 10 0 20M13 -17q17 17 0 34',c,4));
 case 'fasten':case 'releaseBelt':case 'belt':return move(k==='fasten'?'joinA':k==='releaseBelt'?'partA':'beacon',rect(-36,-7,27,14,1,blue)+rect(-11,-4,16,8,2,steel))+
   move(k==='fasten'?'joinB':k==='releaseBelt'?'partB':'beacon',rect(5,-11,14,22,3,c)+rect(19,-7,17,14,1,blue));
 case 'mount':case 'unmount':case 'tow':return vehicle(0,-8,1.14)+move(k==='mount'?'fit':k==='unmount'?'remove':'glide',line('M-21 10H21',blue,4)+dot(-15,15,5,N)+dot(15,15,5,N));
 case 'tether':case 'load':return vehicle(0,-2,1)+ground+draw('M-34 18L-13 -3M34 18L13 -3');
 case 'fold':case 'unfold':return thing+rep(2,i=>group('scale('+(i?-1:1)+' 1)',at(11,0,move(k,line('M0 0H28',c,5)+dot(28,0,4,blue)))));
 case 'offRotor':case 'onRotor':return thing+move(k==='onRotor'?'dropPart':'liftPart',rotor(0,-10,1.1));
 case 'transport':return move('glide',at(0,0,truck+at(-11,-2,thing,.97),.92));
 case 'loadTruck':case 'unloadTruck':return truck+move(k==='loadTruck'?'dropPart':'liftPart',at(-10,-2,thing,.79));
 case 'hoist':return move('hoist',line('M0 -22V-6L-15 6M0 -6L15 6',c,2.6)+at(0,9,thing));
 case 'search':return signal(steel)+move('glide',at(9,0,icon('review',c),.9));
 case 'fitUnit':case 'removeUnit':case 'removeBattery':return rect(5,-19,37,38,3,pale,stroke(blue))+move(k==='fitUnit'?'fit':'remove',at(15,0,k==='removeBattery'?power(0,0,.73):pack,.82));
 case 'blocked':return dot(0,0,21,white,stroke(R,3))+draw('M-14 14L14 -14',R,4);
 case 'key':return dot(-15,1,10,'none',stroke(blue,4))+draw('M-5 1h34v10M18 1v6',blue,4);
 case 'pair':return post(-20,3)+post(20,3)+draw('M-8 -7H8');
 case 'software':return at(-20,0,icon('panel',blue),.82)+move('float',arrow(22,0,-90,1.1));
 case 'service':return move('beacon',icon('repair',blue));
 case 'retire':return thing+move('pinpoint',at(19,3,close()));
 case 'boundary':return move('beacon',icon('fence'));
 case 'cancel':return signal(steel)+move('pinpoint',at(7,4,close()));
 default:return '';
 }
}

function inlineAction(r,m){
 const v=m.visual;
 if(!v||r.cabin)return '';
 // Local aircraft relay: the same packet enters from the last sender's
 // side and exits toward the next receiver. No external message is added.
 if(v.kind==='relaySpeech'){
   const c=v.back?M:B;
   const background=rect(-135,-26,270,55,27,white,'stroke="#bdc9e2" stroke-width="2"')+
      line('M-103 1H103','#d8e5f3',6)+rep(3,i=>line('M'+(64+15*i)+' -8l9 9 -9 9',c,4));
   const packet=move('voiceRoute',rect(-35,-23,70,46,19,v.back?'#f9e4f1':'#e1e7ff')+group('scale('+v.sign+' 1)',soundShape(v)));
   return at(r.x,r.cy+62,group('scale('+v.sign+' 1)',background+packet),.95,'data-operation="relaySpeech"');
 }
 const c=teal,light='#dce9f6',blue='#555bbc';
 let shape='',note=v.caption;
 const sheet=(x,y,w=40)=>rect(x,y,w,44,4,'#edf3ff','stroke="#6578a6" stroke-width="2"')+
   rep(3,i=>rect(x+6,y+9+i*10,w-(i===2?19:12),4,2,i===1?blue:'#8197be'));
 const packet=at(0,0,icon('send',blue),.78);
 const tray=line('M-25 8V20H25V8',c,5);
 const plan=line('M-39 16L-13 -4L14 10L39 -14','#889cb9',3.4,dash)+dot(-39,16,5,blue)+dot(39,-14,5,blue);
 switch(v.kind){

 case 'listen':case 'speak':{
   const listen=v.kind==='listen';
   const gear=listen?line('M-41 0a15 16 0 0 1 30 0M-40 -2V12M-12 -2V12',blue,5):
     rect(-31,-18,12,25,6,M)+line('M-37 -5v3a12 12 0 1 0 24 0v-3M-25 10v8M-33 18h16',M,3);
   shape=gear+move(listen?'heard':'spoken',at(17,0,soundShape(v),.87));break;
 }
 case 'connect':case 'disconnect':{
   const close=v.kind==='connect';
   shape=move(close?'joinA':'partA',rect(-33,-12,29,24,5,blue)+rect(-6,-6,10,12,2,blue))+
     move(close?'joinB':'partB',rect(4,-12,29,24,5,c));break;
 }
 case 'read':
   shape=rep(6,i=>rect(-40+i*14,16-[13,22,14,35,22,31][i],9,[13,22,14,35,22,31][i],2,i%2?blue:'#94b8da'))+
     move('probe',rect(-6,-25,12,48,3,'#66c8bd',fade(.42))+line('M0 -24V23',c,3));break;
 case 'review':
   shape=sheet(-43,-22)+sheet(3,-22)+move('compare',rect(-47,-4,94,9,3,'#96e1d2',fade(.72))+line('M-46 0H46',c,3));break;
 case 'store':
   shape=sheet(-13,-20,37)+move('fileDrop',sheet(-25,-21,37))+path('M-38 1H35L29 24H-32Z',blue)+rect(-19,8,36,5,2,white);break;
 case 'issue':case 'receive':
   shape=tray+move(v.kind==='issue'?'launch':'collect',at(0,-3,packet,.88));break;
 case 'point':case 'options':case 'reroute':
   shape=plan+dot(23,19,5,c)+dot(-10,-18,5,c);
   if(v.kind==='reroute')shape+=move('newPlan',line('M-39 16L-13 -4L23 19',c,4,'stroke-dasharray="80 90"'))+move('pinpoint',dot(23,19,10,'none','stroke="'+c+'" stroke-width="3"'));
   else if(v.kind==='point')shape+=move('selectSite',dot(0,0,12,'none','stroke="'+c+'" stroke-width="3"')+line('M-18 0h9M9 0H18M0 -18v9M0 9v9',c,3));
   else shape+=move('pinpoint',dot(-10,-18,10,'none','stroke="'+c+'" stroke-width="3"')+dot(23,19,10,'none','stroke="'+c+'" stroke-width="3"'));break;
 case 'landKey':
   shape=rect(-39,-23,78,45,7,'#edf3ff', 'stroke="#6578a6" stroke-width="2"')+
    line('M-19 -13v20M-27 -1l8 8 8 -8M-30 13h22',blue,3.5)+
    move('pinpoint',dot(17,0,15,c)+label(17,6,'2',18,white,700));break;
 case 'guidance':
   shape=path('M-39 19h78',white,blue,3)+line('M0 -23V11M-9 3L0 12L9 3',blue,3)+move('washCue',line('M-25 -19l6 6 6 -6M13 -19l6 6 6 -6',c,4));break;
 case 'pickSetting':
   shape=sheet(-31,-21,49)+move('pinpoint',path('M3 -6L29 5L17 8L10 21Z',blue,white,2));break;
 case 'coolIn':case 'coolOut':{
   const open=v.kind==='coolOut';
   shape=move(open?'partA':'joinA',line('M-41 -4H-5',blue,10)+rect(-16,-14,13,20,3,blue))+
     move(open?'partB':'joinB',line('M6 -4H39',c,10)+rect(3,-14,12,20,3,c))+
     rep(3,i=>group('translate(0 14) rotate('+60*i+')',line('M-11 0H11',blue,2.4)));
   break;
 }
 case 'erase':case 'shred':
   shape=move('fileDrop',sheet(-15,-23,30))+rect(-30,5,60,9,3,blue)+
    (v.kind==='shred'?rep(5,i=>line('M'+(-14+7*i)+' 14v'+(7+i%2*4),c,4)):line('M-14 -16L14 9M14 -16L-14 9',c,4));break;
 case 'resumePlan':
   shape=plan+move('pinpoint',dot(0,0,21,blue)+path('M-6 -11L12 0L-6 11Z',white));break;
 case 'stopPlan':case 'pausePlan':
   shape=plan+move('pinpoint',dot(0,0,21,blue)+(v.kind==='stopPlan'?rect(-9,-9,18,18,2,white):rect(-9,-10,6,20,1,white)+rect(3,-10,6,20,1,white)));break;
 default:shape=operationArt(v,m);if(!shape)return '';
 }
 // Score nearby spaces in world coordinates. Prefer the same side for a
 // whole action sequence, keeping the actor and the contact label free.
 const y=r.cy-(r.craft&&!m.corridor?72*m.level:0),x=r.x,k=r.craft?1.13:Math.max(.9,Math.min(1.1,r.scale+.29));
 const sign=x>540?-1:1;
 const reach=r.craft?234:178;
 const sites=[[sign*reach,18],[-sign*reach,18],[sign*reach,-72],[-sign*reach,-72],[0,-170],
   [sign*reach,84],[-sign*reach,84],[0,158],[0,-218],[sign*253,-96],[-sign*253,-96]].map(([dx,dy],i)=>{
   const X=Math.max(72,Math.min(1008,x+dx)),Y=Math.max(75,Math.min(m.world.height-72,y+dy));
   let score=i;
   for(const a of m.world.cast){
     const width=a.craft?158:(a.radius||a.width/2||93);
     const height=a.craft?94:(a.radius||73);
     if(Math.abs(X-a.x)<width+61*k&&Math.abs(Y-a.cy+(a.craft&&!m.corridor?72*m.level:0))<height+55*k)score+=a.craft?45:20;
     const half=(a.width+(a===r?54:0))/2;
     const center=Math.min(1074-half,Math.max(half+6,a.x));
     if(Math.abs(X-center)<half+64*k&&Y+56*k>a.ly-30&&Y-50*k<a.ly+(a.lead?56:31))score+=60;
   }
   return {X,Y,score};
 }).sort((a,b)=>a.score-b.score);
 const {X,Y}=sites[0],ax=x+(X-x)*.56,ay=y+(Y-y)*.56;
 return line('M'+ax+' '+ay+'L'+X+' '+Y,'#859ac3',2.4)+dot(ax,ay,4,blue)+
   at(X,Y,rect(-60,-44,120,100,14,'#45618b',fade(.13))+rect(-60,-48,120,99,14,white,'stroke="#8ca4cd" stroke-width="2"')+
   at(0,-12,shape)+rect(-59,18,118,32,12,'#e5eefb')+label(0,41,note,Math.min(20,105/[...note].length),'#263f72',650),k,'data-operation="'+v.kind+'"');
}

function exchange(m,mini){
 if(m.binding?.neutral)return '';
 let route=routes.get(m);
 if(!route){route=signalRoute(m);routes.set(m,route)}
 const speech=m.visual?.kind==='voice';
 const {d,start,end,angle}=route, c=speech?(m.visual.back?M:B):m.lost?'#b84050':m.color===G?teal:B;
 return line(d,white,mini?17:11,'opacity=".95"')+
  line(d,c,mini?10:5.4,'data-trace="1" '+(m.medium?'data-medium="'+m.medium.category+'" ':'')+(m.dash?'stroke-dasharray="12 13"':''))+
  at(...start,dot(0,0,7.5,c,'stroke="#fff" stroke-width="3"'))+
  (m.directed?'':move('courier',speech?rect(-30,-22,60,44,13,white,'stroke="'+c+'" stroke-width="3"')+soundShape(m.visual):dot(0,0,mini?18:17,white,'stroke="'+c+'" stroke-width="3.2"')+(m.medium?at(0,0,transportGlyph(m.medium.glyph,c),mini?.7:.61):mini?dot(0,0,12,M):at(0,0,icon(m.action,c),.49))))+
  group('translate('+end.join(' ')+') rotate('+angle+')',m.arrow.endsWith('x')?line('M-10 -10L10 10M-10 10L10 -10',c,6):
   m.arrow.endsWith(')')?line('M-18 -10L4 0L-18 10',c,5):m.arrow.endsWith('>>')?path('M4 0L-18 -10L-14 0L-18 10Z',c,'white',3):'');
}
function selfAction(r,m){
 if(m.binding?.neutral)return '';
 if(r.cabin||flightActs.has(m.action)||['board','exit','unseal','seal'].includes(m.action))return '';
 const prop=inlineAction(r,m);if(prop)return prop;
 if(r.craft && instrument(m.action)){
  return at(r.x+186,r.cy+32-(!m.corridor?72*m.level:0),instrument(m.action),.73*artScale);
 }
 const x=r.craft?r.x+153:r.indoor?r.x+126:r.x+(r.x>540?-1:1)*109*r.scale,y=r.craft?r.cy+16-(!m.corridor?72*m.level:0):r.cy-61*r.scale;
 return at(x,y,move('float',dot(0,4,35,'#8393ad',fade(.22))+dot(0,0,35,white,'stroke="'+teal+'" stroke-width="3"')+
  icon(m.action,teal)+move('statusRing',dot(0,0,39,'none','stroke="'+teal+'" stroke-width="3"'))),artScale);
}
// A branch choice belongs to the playing timeline, not to previews of its
// siblings in the matrix. Keep only the traversed side past the join.
function bindCorridor(rows,blocks,from){
 const first=rows.find(m=>m.action==='avoidLeft'||m.action==='avoidRight');
 if(!first)return;
 const fork=first.conditions.findLast(c=>c.type==='alt');
 const join=fork?blocks[fork.id].end+1:first.i+1;
 const back=rows.find(m=>m.action==='recenter')?.i??rows.length;
 const outward=Number.isInteger(from)&&from<back?rows[from]?.action:null;
 const trip={side:outward==='avoidLeft'?-1:outward==='avoidRight'?1:0,returned:false};
 for(const m of rows){
  if(landscape(m.phase)!=='traffic')continue;
  const side=m.action==='avoidLeft'?-1:m.action==='avoidRight'?1:0;
  const part=side?'out':m.action==='recenter'?'back':m.i<join?'before':m.i<back?'follow':'after';
  m.corridor={part,side,trip};
 }
}
// Committing the actual step, unlike drawing a matrix tile, remembers an
// evacuation across the optional fragment's join. Seeking back clears it.
function selectPassenger(m){
 const p=m?.passengerTrip;
 if(!p)return;
 if(m.i<=p.leftAt||m.action==='board')p.leftAt=-1;
 if(m.action==='exit')p.leftAt=m.i;
}
function selectCorridor(m){
 if(!m?.corridor)return;
 const {part,side,trip}=m.corridor;
 if(part==='before'||part==='out')trip.side=side;
 if(part!=='after')trip.returned=part==='back';
}
// Axonometric basis. Forward follows the AirCab nose towards the lower
// right. Positive cross-track means aircraft-right, not screen-right.
const slope=.42,lanePitch=130,advance=72,flightGap=41;
function project(along,side){
 return [along-side*lanePitch,slope*(along+side*lanePitch)];
}
function legFor(m){
 const {part,side,trip}=m.corridor;
 if(part==='out')return {from:0,to:side,start:0};
 if(part==='before')return {from:0,to:0,start:0};
 if(part==='back')return {from:trip.side,to:0,start:trip.side?advance:2*advance,unknown:!trip.side};
 if(part==='after'&&trip.returned)return {from:0,to:0,start:2*advance};
 return {from:trip.side,to:trip.side,start:trip.side?advance:0};
}
function lanePoint(leg,t){
 // Continuous forward progress, zero lateral speed on entry and exit.
 const u=leg.from===leg.to?0:t;
 return project(leg.start+advance*u,leg.from+(leg.to-leg.from)*smooth(u));
}
function corridorMap(x,y,leg,mini){
 const body=[],signs=[];
 for(const side of [-1,0,1]){
  const chosen=leg.to===side,ink=chosen?teal:'#596e9d';
  const level=X=>y+slope*(X-x+2*lanePitch*side);
  const X=944,Y=level(X);
  const d='M271 '+level(271)+'L1016 '+level(1016);
  body.push(line(d,white,56,fade(.94)),line(d,chosen?'#c8ede9':'#e1e8f6',50),
   line(d,ink,chosen?3:2,'stroke-dasharray="15 11" opacity=".65" data-lane="'+side+'"'));
  for(const a of [310,455,833]){
   body.push(at(a,level(a),group('rotate('+(Math.atan(slope)*180/Math.PI)+')',
    path('M-12 -10L10 0L-12 10L-6 0Z',ink)),chosen?1.16:.94));
  }
  if(!mini)signs.push(at(X,Y,rect(-57,-20,114,40,11,chosen?teal:white,'stroke="'+ink+'" stroke-width="2"')+
   label(0,8,['左管道','中管道','右管道'][side+1],23,chosen?white:ink,700),1,'data-lane-sign="'+side+'"'));
 }
 function trace(curve){
  // Cubic control points advance in thirds. This is exactly lanePoint(t).
  const knot=(n,side)=>project(curve.start+advance*n/3,side).join(' ');
  const d='M'+knot(0,curve.from)+'C'+knot(1,curve.from)+' '+knot(2,curve.to)+' '+knot(3,curve.to);
  const [sx,sy]=lanePoint(curve,0),[ex,ey]=lanePoint(curve,1);
  return at(x,y,line(d,white,15)+line(d,B,8,'data-course="1"'+(leg.unknown?' stroke-dasharray="10 10"':''))+
   dot(sx,sy,7,white,'stroke="'+B+'" stroke-width="4"')+dot(ex,ey,10,B,'stroke="white" stroke-width="4"'));
 }
 const route=leg.unknown?trace({...leg,start:advance,from:-1})+trace({...leg,start:advance,from:1}):
  leg.from!==leg.to?trace(leg):'';
 return '<g clip-path="url(#@terrain)">'+body.join('')+'</g>'+route+signs.join('');
}
function scene(m,mini,leg){
 const world=m.world;
 if(!terrain.has(world))terrain.set(world,new Map());
 const maps=terrain.get(world),land=landscape(m.phase);
 if(!maps.has(land))maps.set(land,district(world,land));
 let output=maps.get(land)+sceneTitle(m,mini);
 if(leg){
  const craft=world.cast.find(r=>r.craft);
  const x=craft.x-54,y=craft.y-30,[sx,sy]=lanePoint(leg,0);
  output+=corridorMap(x,y,leg,mini);
  // Route any following message to the actual aircraft position.
  const shifted={...craft,x:x+sx,y:y+sy,cy:y+sy-69-flightGap,ly:y+sy+82};
  m={...m,world:{...world,cast:world.cast.map(r=>r===craft?shifted:r)}};
 }
 m=cabinDetail(m);
 output+=magnifier(m);
 const roles=[...m.world.cast].sort((a,b)=>a.y-b.y);
 output+=roles.map(r=>halo(r,m)).join('');
 const translate=(r,content)=>leg&&r.craft?move('traverse',content):content;
 for(const r of roles){
  const active=r.id===m.fromId||(!m.lost&&r.id===m.toId);
  const art=locationArt(r,m);
  const state=active?(m.self?'self':r.id===m.fromId?'from':m.directed?'object':'to'):'idle';
  const frozen=(!active||state==='object')&&!r.craft?art.replace(/data-m="[^"]+"/g,''):art;
  const marker=leg&&r.craft?line('M0 -'+(66+flightGap)+'V0',white,6)+line('M0 -'+(66+flightGap)+'V0',B,2.8,dash)+
   dot(0,0,13,white,'stroke="'+B+'" stroke-width="3" data-projection="1"')+dot(0,0,7,B):'';
  output+=translate(r,at(r.x,r.y,frozen+marker,r.scale,'data-role="'+safe(r.id||'reference').replaceAll('@','&#64;')+'" data-state="'+state+'" opacity="'+(r.reference?.48:active||r.craft?1:.85)+'"'));
 }
 const actor=roles.find(r=>r.id===m.fromId);
 if(!m.self)output+=exchange(m,mini);
 if(m.self||m.directed)output+=selfAction(actor,m);
 return output+roles.map(r=>translate(r,roleCaption(r,m,mini))).join('');
}


let serial=0;
const renderCache=new WeakMap();
function setFrame(ref,p){
 p=sat(p);const {m,groups,spin,bars,tracks}=ref, t=smooth((p-.07)/.84), turn=Math.sin(t*Math.PI), step=t*5*Math.PI;
 // Interpolate between the two recorded poses, including on direct seek.
 // The view tracks the fuselage along a route. Only a manoeuvre moves the ground.
 let airP=m.level+(m.endLevel-m.level)*t,dx=0,scroll=0;
 switch(m.action){
  case 'hover':airP+=.032*Math.sin(2*Math.PI*t);break;
  case 'align':dx=((m.eventName??m.title)==='对准着陆点'?-56:42)*(1-t);break;
  case 'approach':dx=(m.eventName??m.title)==='下降至悬停点'?0:-50*(1-t)**2;break;
  case 'fly':{
   const ramp=m.phase==='climb'?t*t:t;
   scroll=m.phase==='arrival'?0:148*(ramp-.5);
   dx=-94*(ramp-.5);
   airP+=.036*turn;
   break;
  }
  case 'land':if(m.phase==='emergency')dx=109*(1-t)**2;break;
 }

 for(let [e,key,base] of groups){
   let tr='',alpha=1;
   switch(key){
    case 'probe':tr='translate('+(-36+72*t)+' 0)';break;
    case 'compare':tr='translate(0 '+(-17+35*t)+')';break;
    case 'joinA':case 'joinB':case 'partA':case 'partB':tr='translate('+((key.endsWith('A')?-1:1)*12*(key.startsWith('join')?1-t:t))+' 0)';break;
    case 'fileDrop':tr='translate('+(12*(1-t))+' '+(26*t-6)+')';break;
    case 'launch':case 'collect':tr='translate(0 '+(9-25*(key==='launch'?t:1-t))+')';break;
    case 'newPlan':e.setAttribute('stroke-dashoffset',80*(1-t));break;
    case 'selectSite':tr='translate('+(-10+33*t)+' '+(-18+37*t)+')';break;
    case 'pinpoint':alpha=smooth((t-.45)*2);break;
    case 'voiceRoute':tr='translate('+(-92+184*t)+' 0) scale(1 '+(.84+.28*Math.abs(Math.sin(step)))+')';break;
    case 'spoken':case 'heard':tr='translate('+(14*((key==='heard'?1-t:t)-.5))+' 0) scale(1 '+(.85+.28*Math.abs(Math.sin(step)))+')';break;
    case 'groundScroll':tr='translate('+scroll+' '+(-scroll*.4)+')';break;
    case 'traverse':{
     const [x,y]=lanePoint(ref.leg,t),[x0,y0]=lanePoint(ref.leg,0);
     tr='translate('+(x-x0)+' '+(y-y0)+')';break;
    }
    case 'mist':tr='translate('+scroll*.48+' '+(-scroll*.19)+')';break;
    case 'air':tr='translate('+(dx*.53)+' '+(-69-72*airP-(ref.leg?flightGap:0))+') scale('+(.69*artScale)+')';break;
    case 'shadow':tr='translate('+(4+dx*.53)+' 8) scale('+((.82-airP*.26)*artScale)+')';alpha=1-airP*.54;break;
    case 'wash':tr='translate(0 '+24*t+')';alpha=turn;break;
    case 'windsock':tr='rotate('+(7*Math.sin(t*9))+' 40 -133)';break;
    case 'statusRing':alpha=.27+.58*turn;break;
    case 'courier':{
     const pt=ref.trace.getPointAtLength(ref.distance*(.06+.85*t));
     tr='translate('+pt.x+' '+pt.y+') scale('+(.56+.44*turn)+')';
     alpha=m.lost?sat((.9-t)*6):.09+.91*Math.min(1,turn*3);break;
    }
    case 'lens':{
     const [a,b,x,y,R]=ref.detail,ax=a+dx*.53,ay=b-72*(airP-m.level);
     const angle=Math.atan2(ay-y,ax-x),arc=Math.acos(Math.min(1,R/Math.hypot(ax-x,ay-y)));
     const edge=u=>[x+R*Math.cos(u),y+R*Math.sin(u)].join(' ');
     e.setAttribute('d','M'+ax+' '+ay+'L'+edge(angle-arc)+'L'+edge(angle+arc)+'Z');break;
    }
    case 'dialArm':tr='rotate('+(17*(1-smooth(t/.48)))+')';break;
    case 'finger':{
     const u=smooth(t/.48);
     tr='rotate('+(36-29*u)+')';break;
    }
    case 'request':tr='translate(8 7) scale('+(1+.43*smooth((t-.46)/.54))+') translate(-8 -7)';alpha=smooth((t-.4)/.16)*(1-.67*smooth((t-.72)/.28));break;
    case 'voice':alpha=.45+.55*Math.abs(Math.sin(3*Math.PI*t));break;
    case 'occupant':alpha=smooth(((m.action==='exit'?1-t:t)-.8)/.16);break;
    case 'walker':{
     const r=m.world.cast.find(r=>r.id===m.fromId);
     const q=m.action==='exit'?1-t:t;
     const apron=m.world.cast.find(r=>r.slot==='apron');
     const x=(apron.x-30-r.x)*q/r.scale,y=((apron.y+17-r.y)*q-21*smooth((q-.74)/.26)-2*Math.abs(Math.sin(step)))/r.scale;
     tr='translate('+x+' '+y+') scale('+(1-.38*q)+')';alpha=1-smooth((q-.78)/.16);break;
    }
    case 'unseal':case 'seal':{const q=key==='seal'?1-t:t;tr='matrix('+(1-.61*q)+' '+.08*q+' 0 1 '+246*q+' '+(-50*q)+')';alpha=1-.32*q;break;}
    case 'relay':tr='translate('+52*t+' 0)';break;
    case 'fastenLatch':case 'releaseLatch':{const q=key==='fastenLatch'?1-t:t;tr='translate('+(-26*q)+' '+(-35*q)+')';break}
    case 'pullLever':case 'pushLever':tr='rotate('+(54*(key==='pullLever'?t:1-t))+')';break;
    case 'glide':tr='translate('+(-6+12*t)+' 0)';break;
    case 'shackle':tr='rotate('+(-37*t)+' -11 -2)';break;
    case 'energy':case 'drain':tr='translate('+(-18+24*(key==='energy'?t:1-t))+' 0) scale(.58)';alpha=turn;break;
    case 'fit':case 'remove':tr='translate('+(-26*(key==='fit'?1-t:t))+' 0)';break;
    case 'liftPart':case 'dropPart':tr='translate(0 '+(-10*(key==='dropPart'?1-t:t))+')';break;
    case 'fold':case 'unfold':tr='rotate('+(-48*(key==='fold'?t:1-t))+')';break;
    case 'hoist':tr='translate(0 '+(5-10*t)+')';break;
    case 'washCue':tr='translate(0 '+(-5+9*t)+')';break;
    case 'rightSwitch':case 'leftSwitch':tr='translate('+((key==='rightSwitch'?1:-1)*(2*t-1)*16)+' 0)';break;
    case 'fadeAlert':alpha=1-.77*t;break;
    case 'focusRing':tr='scale('+(1+turn*.26)+')';alpha=1-turn*.45;break;
    case 'voice':alpha=.42+.58*Math.abs(Math.sin(t*7));break;
    case 'sweep':tr='rotate('+(t*260)+')';break;
    case 'scan':tr='translate(0 '+96*t+')';break;
    case 'blink':alpha=.56+.44*Math.cos(4*Math.PI*t);break;
    case 'head':tr='rotate('+turn*4+' -2 -137)';break;
    case 'reach':tr='rotate('+(-turn*21)+')';break;
    case 'hand':tr='rotate('+(turn*27)+')';break;
    case 'float':tr='translate(0 '+(-7*turn)+')';break;
    case 'beacon':alpha=.25+.75*Math.abs(Math.cos(2*Math.PI*t));break;
    case 'emit':case 'arrive':alpha=m.self?.18+.76*turn:key==='emit'?Math.max(0,.95-t*1.75):sat(2*t-1);break;
    default:{
     if(key.startsWith('zone'))alpha=.05+.5*Math.max(0,1-Math.abs(Number(key.slice(4))-t*5));
     const phase=Math.sin(step)*(key.endsWith('-1')?-1:1);
     if(key.startsWith('arm'))tr='rotate('+(phase*22)+')';
     if(key.startsWith('leg'))tr='rotate('+(-phase*23)+')';
     if(key.startsWith('knee'))tr='rotate('+(Math.max(0,-phase)*29)+')';
    }
   }
   if(tr)e.setAttribute('transform',base+tr);
   if(alpha!==1||e.hasAttribute('opacity'))e.setAttribute('opacity',alpha);
 }
 for(const e of spin)e.setAttribute('transform','rotate('+(Number(e.dataset.a)+Number(e.dataset.spin)*p*972)+')');
 for(const e of bars){
   const h=17+49*Math.abs(Math.sin(5*t+Number(e.dataset.bar)*.67));
   e.setAttribute('height',h);e.setAttribute('y',10-h/2);
 }
 for(const e of tracks)e.setAttribute('stroke-dashoffset',Number(e.dataset.track)*(1-smooth((p-Number(e.dataset.delay||0))/.52)));
}
function render(svg,m,p,mini=false){
 if(!svg)return;
 if(!m){svg.replaceChildren();renderCache.delete(svg);['msg','from','to','phase','mapping','task'].forEach(k=>delete svg.dataset[k]);return;}
 let ref=renderCache.get(svg);
 const trip=m.corridor?.trip;
 const exited=m.passengerTrip?.leftAt>=0&&m.i>m.passengerTrip.leftAt;
 if(!ref||ref.exited!==exited||ref.m!==m||ref.mini!==mini||ref.side!==trip?.side||ref.returned!==trip?.returned||!svg.firstChild){
  let id='ucm'+(++serial)+'_';
  svg.setAttribute('viewBox','0 0 1080 '+m.world.height);
  svg.setAttribute('preserveAspectRatio',mini?'xMidYMid meet':'xMidYMin meet');
  svg.dataset.mapping=m.binding?.state||'unbound';
  svg.dataset.task=m.after?.task||'';
  svg.dataset.phase=m.phase;svg.dataset.msg=m.num;svg.dataset.from=m.fromId;svg.dataset.to=m.toId;svg.setAttribute('role','img');svg.setAttribute('aria-label',m.tag+' '+m.title+' '+m.actors);
  const leg=trip?legFor(m):null;
  svg.innerHTML=('<defs>'+defs+'</defs><g stroke-linecap="round" stroke-linejoin="round">'+scene(exited?{...m,inCabin:false}:m,mini,leg)+'</g>').replaceAll('@',id);
  let all=s=>[...svg.querySelectorAll(s)];
  ref={m,mini,groups:all('[data-m]').map(e=>[e,e.dataset.m,(e.getAttribute('transform')||'')+' ']),spin:all('[data-spin]'),bars:all('[data-bar]'),tracks:all('[data-track]')};
  ref.exited=exited;ref.leg=leg;ref.side=trip?.side;ref.returned=trip?.returned;
  ref.detail=ref.groups.find(([,key])=>key==='lens')?.[0].dataset.detail.split(' ').map(Number);
  ref.trace=svg.querySelector('[data-trace]');
  if(ref.trace)ref.distance=ref.trace.getTotalLength();
  renderCache.set(svg,ref);
 }
 setFrame(ref,p);
}
// Follow source structure without renumbering messages. Browse/seek still
// exposes every arrow. Continuous play chooses one arm, then joins its parent.
function route(state,from,choice){
 const {track,offset,blocks}=structure(state);
 let k=from<0?0:offset[from]+1;
 // Closing marks at a join can belong to an unvisited sibling. Only
 // interrupt for a break on the path we left (including a note-only arm).
 let entered=track[k-1]?.parents||[];
 if(choice){
  const g=blocks[choice.id];
  const arm=g.arms[choice.skip?0:choice.index];
  entered=track[arm.head].parents;
  if(choice.skip)k=g.after;
  else {entered=entered.concat(arm);k=arm.head+1}
 }
 while(true){
  const closing=track[k-1]?.close||[];
  for(const id of closing){
   const g=blocks[id];
   if(g.type==='break'&&entered.some(a=>a.id===id))return {halt:id};
  }
  const t=track[k];
  if(!t)return {end:true};
  if(t.i!=null)return {i:t.i};
  const a=t.arm,g=blocks[a.id];
  // Once the source explicitly says automatic landing has started,
  // offering "no landing was started" contradicts the selected arm.
  // Keep the subsequent normal/emergency descent decision visible.
  if(choice&&!choice.skip&&g.type==='break'&&g.start>g.end&&
     g.guard==='未收到有效着陆请求，且未启动失联自动着陆，也未启动自主紧急着陆'){
    const origin=blocks[choice.id],picked=origin.arms[choice.index];
    if(origin.type==='alt'&&origin.after===a.head&&picked.start===picked.stop&&
       ((/确认悬停后持续失联，已转入自动着陆$/.test(picked.guard)&&picked.notes.some(s=>s.includes('无须按键')))||
        (/UC-13 已确定从悬停位置自动着陆$/.test(picked.guard)&&picked.notes.some(s=>s.includes('不重复等待'))))){k=g.after;continue}
  }
  if(a.index&&['alt','critical'].includes(a.type)){k=g.after;continue}
  if(!a.index&&(['alt','opt','break'].includes(a.type)||a.type==='critical'&&g.arms.length>1))return {ask:g.id};
  k++;
 }
}
const navigation=new WeakMap();
// Read the same control-flow edges as playback. A step interval is a span in
// the source, not a promise that all of its nested branches will execute.
const stepSpan=(lo,hi)=>lo<hi?'第 '+(lo+1)+(hi>lo+1?'–'+hi:'')+' 步':'';
function branchEffect(state,choice){
 const {blocks}=structure(state),g=blocks[choice.id];
 const a=g.arms[choice.skip?0:choice.index],next=route(state,-1,choice);
 const exclusive=g.type==='alt'||g.type==='critical';
 const skipped=[];
 const skip=(lo,hi)=>{const name=stepSpan(lo,hi);if(name)skipped.push(name)};
 if(choice.skip||exclusive&&a.start===a.stop)skip(g.start,g.end+1);
 else if(exclusive){skip(g.start,a.start);skip(a.stop,g.end+1)}
 else if(g.type==='par'&&a.index)skip(g.start,a.start);
 const span=choice.skip?'':stepSpan(a.start,a.stop);
 const caption=choice.skip?(g.type==='break'?'未触发中断':'跳过此段'):armTitle(a);
 const nested=structure(state).blocks.some(b=>b.id!==g.id&&structure(state).track[b.arms[0].head].parents.includes(a)&&
   (['opt','alt','break'].includes(b.type)||b.type==='critical'&&b.arms.length>1));
 const join=exclusive||g.type==='opt'?route(state,-1,{id:g.id,skip:true}):null;
 const location=next.i!=null?'第 '+(next.i+1)+' 步':next.ask!=null?'下一判断':next.halt!=null?'中断演示':'本路径结束';
 const label=skipped.length?'跳过'+skipped.join('、'):choice.skip?'继续后续流程':span?'本段'+span:'本段无独立动作';
 const before=skipped.length&&!choice.skip&&span&&a.start>g.start;
 const after=skipped.length&&!choice.skip&&span&&a.stop<g.end+1;
 const order=[];
 if(before)order.push('跳过'+skipped[0]);
 if(span)order.push((g.type==='par'?'从'+location+' 开始':'本段'+span));
 if(after)order.push('跳过'+skipped.at(-1));
 if(!span&&skipped.length)order.push(label);
 if(g.type==='break'&&!choice.skip)order.push('中断演示');
 else if(!span)order.push(location);
 else if(join?.i!=null&&join.i>next.i)order.push((nested?'未中断时汇合于第 ':'汇合于第 ')+(join.i+1)+' 步');
 else if(join?.ask!=null)order.push('接续下一判断');
 return {choice,caption,span,skipped,next,join,location,label,before,after,nested,summary:order.join('  →  ')};
}
// Small diagrams reuse the player assets. Only the selection, scan or
// route indicator moves. A received command is not a change of flight plan.
function situationArt(kind){
 const ink='#494ea8',teal='#087e82',orange='#bd6229';
 const grid=rep(9,i=>line('M'+(-140+i*48)+' 132l330 -132M'+(-140+i*48)+' 0l330 132','#d7e2f2',.7));
 const plane=(x,y,k)=>shade(x,y+31,k*210,k*36)+at(x,y,air(),k);
 const pin=(x,y,c,k=1)=>at(x,y,path('M0 0Q-12 -13 -12 -20a12 12 0 1 1 24 0Q12 -13 0 0Z',c,white,1.5)+dot(0,-20,4.4,white),k);
 const cursor=path('M0 0L5 23L10 16L16 26L21 23L15 13L24 12Z',N,white,1.8);
 const lens=(x,y)=>at(x,y,shade(3,12,28,9)+line('M11 11l12 12',N,7)+dot(0,0,17,white,'stroke="'+ink+'" stroke-width="4"')+line('M-10 2L-5 -2L3 2L9 -5',teal,2.2)+dot(9,-5,2.4,teal));
 const radio=(x,y,cut)=>at(x,y,rect(-28,-16,56,32,9,white,'stroke="#c9d6e9"')+
  rep(4,i=>rect(-18+i*6,9-(6+i*4),4,6+i*4,1,cut?'#bac6db':teal))+
  (cut?line('M10 -5l10 10m0 -10L10 5',orange,3):line('M8 1l4 4 9 -10',teal,3)));
 let layer='';
 if(kind==='pick'){
  layer=at(69,98,platform(163,55)+consoleUnit('操控员',''),.43)+
   path('M122 83l74 -37 68 27 -74 39Z','#e0e9fc',white,1.8)+
   line('M135 89l35 -18 34 11 37 -18',ink,2,'stroke-dasharray="4 4"')+
   at(170,71,pad(.061))+at(239,64,pad(.06))+at(204,83,pad(.087))+
   pin(204,81,ink,1.24)+at(211,78,cursor,.9,'class="um-point"');
 }else if(kind==='check'){
  layer=plane(77,61,.305)+path('M120 90l78 -31 70 28 -78 33Z','#e1f1f4',white,1.6)+
   line('M122 89l31 -13 32 12 41 -17',teal,2,dash)+at(185,88,pad(.084))+pin(185,87,teal,1.16)+
   at(213,66,lens(0,0),1,'class="um-scan"');
 }else if(kind==='assess'){
  // The power symbol identifies the endurance check. Neither charge level
  // nor loss of the control link is known at this decision point.
  const energy=at(157,12,rect(0,0,104,33,9,white,'stroke="#c5dce3" class="um-art-key"')+
   rect(9,8,28,17,3,'#e2f6f3','stroke="'+teal+'" stroke-width="2"')+rect(38,13,2.8,7,1,teal)+
   path('M25 9L18 17H22L21 24L29 15H24Z',teal)+label(71,21,'剩余航时',12.2,N,650),1,'class="um-endurance"');
  const station=at(24,104,shade(0,1,23,9)+prism(0,6,17,17,4,white,'#bdcee8','#889cc5')+
   line('M-8 0L0 -30L8 0M-6 -7L3 -17M6 -7L-3 -17',N,2.2)+
   dot(0,-31,3.5,ink)+line('M-7 -38Q-14 -31 -7 -24M7 -38Q14 -31 7 -24',ink,2.4)+
   line('M-11 -42Q-22 -31 -11 -20M11 -42Q22 -31 11 -20',ink,2.4,'class="um-uplink"'));
  const leg='M87 103L134 84L166 97L221 75';
  layer=station+line(leg,white,5)+line(leg,ink,2.3,'stroke-dasharray="5 5" class="um-plan-check"')+
   line('M87 71V99','#9caad2',1.4,'stroke-dasharray="2 3"')+
   dot(87,103,4,white,'stroke="'+ink+'" stroke-width="2"')+dot(134,84,2.6,ink)+dot(166,97,2.6,ink)+at(221,75,pad(.118))+
   group('',label(221,107,'原定着陆点',12.2,N,650),'class="um-art-key"')+plane(85,54,.289)+energy;
 }else if(kind==='lost'||kind==='linked'){
  const cut=kind==='lost',c=cut?orange:teal;
  layer=at(50,91,platform(160,55)+consoleUnit('操控员',''),.33)+
   plane(213,68,.24)+line('M96 68H119M151 68H169',c,2.5,dash)+radio(134,68,cut);
 }else return '';
 return '<svg aria-hidden="true" viewBox="0 0 270 132" class="um-picture" focusable="false">'+
  ('<defs>'+defs+'</defs><g stroke-linejoin="round" stroke-linecap="round">'+group('',grid,fade(.66))+layer+'</g>').replaceAll('@','umArt-'+kind+'-')+'</svg>';
}

// Bind the illustrated cases to verified conditions and participating
// messages, never to a UC number, branch index or step interval.
const situations=new WeakMap();
function situationSet(state){
 if(situations.has(state.steps))return situations.get(state.steps);
 const {blocks}=structure(state),cards=new Map();
 situations.set(state.steps,cards);
 const clean=a=>armTitle(a).replace(/^\[|\]$/g,'').trim();
 const fresh='操控链路可用，操控员决定指点备降且尚未发令';
 const group=blocks.find(b=>b.type==='alt'&&b.arms.some(a=>[fresh,'操控员决定指点备降且尚未发令'].includes(clean(a))));
 if(!group||group.arms.length!==3)return cards;
 const find=name=>group.arms.find(a=>clean(a)===name);
 const current=!!find(fresh);
 const pick=find(fresh)||find('操控员决定指点备降且尚未发令');
 const check=find(current?'其他用例已提交指点备降指令，且未发生悬停后失联':'其他用例已提交指点备降指令');
 const assess=find('A6 根据故障或操控链路状态评估备降');
 if(!check||!assess||check.start!==check.stop||!check.notes.some(s=>s.includes('UC-17')&&s.includes('UC-19')&&s.includes('沿用原备降点，从校验开始')))return cards;
 const rows=plan(state);
 if(rows.some(m=>m.binding?.neutral)||sourceBindings.get(state.steps)?.changes?.length)return cards;
 const has=(a,actor,title,to=actor)=>rows.slice(a.start,a.stop).some(m=>!m.lost&&m.from===actor&&m.to===to&&m.title===title);
 const op='操控员',aircraft='GAC-A6';
 if(!has(pick,op,'指定备降点')||!has(pick,op,'确认指定的备降点并决定执行备降')||
    !has(pick,op,'指点备降指令（含已确认的备降点）',aircraft)||!has(pick,aircraft,'接收操作界面经通信链路发出的指点备降指令')||
    !has(assess,aircraft,'判断是否需要自动备降')||!has(assess,aircraft,'计算剩余可飞时间和任务可达性'))return cards;
 const enter=a=>route(state,-1,{id:group.id,index:a.index});
 const start=enter(check).i,link=blocks[enter(assess).ask];
 if(enter(pick).i!==pick.start||start!==group.end+1||rows[start]?.title!=='提供航空器当前水平位置'||
    !has({start,stop:rows.length},aircraft,'校验备降点条件')||link?.type!=='alt'||link.arms.length!==2)return cards;
 // The A-B flow may be nested in the A-A / A-B route decision.
 const mission=blocks.find(b=>b.type==='alt'&&b.arms.length===2&&clean(b.arms[0])==='A-A 需要备降'&&
    clean(b.arms[1])==='A-B 需改降至备降点'&&b.arms[1].head+1===pick.head);
 const holdGate=blocks.find(b=>b.type==='break'&&b.after===(mission?.arms[0].head??pick.head)&&b.guard==='A6 已悬停，随后主备操控链路均中断'&&
   b.arms[0].notes.some(s=>s.includes('UC-13')&&(s.includes('自动着陆')||s.includes('接续原备降航段'))));
 const lost=link.arms.find(a=>clean(a)===(holdGate?'失联前未悬停，主备操控链路均中断':'主备操控链路均中断')),usable=link.arms.find(a=>clean(a)==='操控链路可用');
 if(!lost||!usable||!rows.slice(pick.start,pick.stop).some(m=>m.title==='显示航线数据中的待选备降点'))return cards;
 const card=(art,title,body,action,feedback)=>({art,title,body,action,feedback});
 const relatedNotes=rows[start].notes.filter(n=>n.text.includes('UC-10')&&n.text.includes('接替人')||n.text.startsWith('悬停后失联时'));
 const suspended=current&&lost.notes.some(t=>t.includes('默认执行自动备降'));
 cards.set(group.id,{title:'备降处置从哪里开始？',relatedNotes,options:new Map([
  [pick,card('pick','操控员还没发令',(current?'操控链路可用。':'')+'操控员在遥控站查看本次航线的备降点，选中一个并确认，再把指令发给 A6。','看操控员选点、发令','先由操控员选点并确认，再发送指令')],
  [check,card('check','A6 已收到操控员的指令',current?'操控员在处理飞行告警或应急请求时已选点发令，之后未发生悬停后失联。A6 直接校验指定的备降点。':'处置飞行告警或响应乘员应急请求时，操控员已选点发令。A6 直接核对这个点是否可用、能否飞到。','看 A6 校验指定的备降点','沿用操控员指定的备降点，直接开始校验')],
  [assess,card('assess','A6 需要判断是否备降',holdGate?'发生故障，或 A6 尚未悬停就失联时，核对剩余航时和任务可达性。':'发生故障或主备操控链路都中断时，A6 估算还能飞多久，判断能否按原计划飞到目的地。','先选操控链路状态','接下来要区分操控链路是否可用')]
 ])});
 if(mission&&mission.arms[0].notes.some(t=>t.includes('不另选备降点'))){
   cards.set(mission.id,{title:'这次飞行原计划在哪里着陆？',options:new Map([
    [mission.arms[0],card('','A-A 游览，返回起飞场','A6 返回原 A 场，不另选备降点。正常航线飞行中失联时，按链路降级处置沿原航线回场。','查看返航前的判断','返回原 A 场')],
    [mission.arms[1],card('','A-B 飞行，改降至备降点','原计划飞往 B 场。下一步区分操控员准备发令、已发令和 A6 自主评估。','查看备降如何发起','核对发令与评估状态')]
   ])});
 }
 if(holdGate)cards.set(holdGate.id,{title:'主备操控链路中断前，A6 已经悬停了吗？',options:new Map([
  [holdGate.arms[0],card('','已悬停，随后失联','已开始着陆时，A6 继续下降。备降中为避障悬停时，A6 保留原备降点，核对原路径能否通行。','转到链路降级处置说明','按任务和悬停原因查看后续处置')],
  [null,card('','未出现悬停后失联','按照当前操控链路和备降指令的实际状态，继续判断是否需要备降。','选择备降情形','继续查看备降情形')]
 ])});
 const gate=blocks.find(b=>b.type==='break'&&b.after===(holdGate?holdGate.arms[0].head:pick.head)&&b.guard==='已满足紧急着陆条件'&&b.arms[0].notes.some(t=>t.includes('UC-11')));
 if(gate)cards.set(gate.id,{title:'是否已满足紧急着陆条件？',options:new Map([
  [gate.arms[0],card('','已满足，转入迫降处置','无需先进入飞行管道或完成备降。本次备降演示到此结束，后续处置见迫降飞行。','结束备降演示','转入迫降处置')],
  [null,card('','尚未满足，继续看备降','选择操控员是否已发令，或查看 A6 如何评估备降。','选择备降情形','继续查看备降情形')]
 ])});
 const interrupt=blocks[route(state,-1,{id:link.id,index:usable.index}).ask];
 if(lost.notes.some(s=>s.includes('立即评估'))&&interrupt?.type==='break'&&interrupt.guard.includes('评估期间收到人工指点')){
  if(interrupt.guard.includes('不超过 10 秒')&&usable.notes.some(n=>n.includes('单个电机')&&n.includes('单个高压电池')&&n.includes('单个低压电池'))){
   cards.set(interrupt.id,{title:'A6 还要继续自动评估吗？',options:new Map([
    [interrupt.arms[0],card('','收到操控员的备降指令，或指定故障尚未超过 10 秒','收到指令后，A6 转去校验操控员指定的备降点。若仅有单个电机、单个高压电池或单个低压电池失效，持续不超过 10 秒时，A6 继续监视。','查看停止自动评估的原因','本次自动评估到此结束')],
    [null,card('','未收到人工指令，故障符合继续评估的条件','A6 核对位置和飞行计划，计算剩余可飞时间，再判断是否需要备降。其他故障按各自的条件判断。','继续看 A6 评估','继续评估是否需要备降')]
   ])});
  }
  cards.set(link.id,{title:'操控员还能联系上 A6 吗？',options:new Map([
   [lost,card('lost',holdGate?'失联前未悬停，主备操控链路都已中断':'主备操控链路都已中断',holdGate?'A6 核对位置、航线和剩余航时。失联前已悬停时，按当时任务和暂停原因处理。':suspended?'悬停后失联，A6 默认自动备降。这里演示计划尚未切换时的评估。已有生效备降计划时保留原目标。':'A6 立即评估当前位置、飞行计划和剩余可飞时间，无需等待故障持续 10 秒。','看 A6 立即评估','A6 立即评估是否需要备降')],
   [usable,card('linked','操控链路仍然可用','先看是否收到操控员的备降指令。若只有单个电机、单个高压电池或单个低压电池失效，还要核对故障持续时间。','查看评估是否继续','先核对人工指令和故障持续时间')]
  ])});
 }
 return cards;
}
// Compute viewer-facing differences from the same edge as the player.
// Only describe actions reached before the next decision or the join.
function branchStory(state,effect){
 const {choice,next}=effect,{blocks}=structure(state),g=blocks[choice.id],a=g.arms[choice.skip?0:choice.index];
 const story=situationSet(state).get(g.id)?.options.get(choice.skip?null:a);
 if(story)return story;
 const step=i=>{const m=plan(state)[i];return m.actors+'　'+m.title+(m.lost?'（未送达）':'')};
 const ask=blocks[next.ask],halt=next.halt!=null;
 const question=ask&&(situationSet(state).get(ask.id)?.title||ask.arms.map(armTitle).join(' / '));
 const inherited=!choice.skip&&armTitle(a)==='其他用例已提交指点备降指令'&&a.notes.some(s=>s.includes('沿用原备降点，从校验开始'));
 const title=choice.skip?(g.type==='break'?'没有出现上述情况':'不执行这段活动'):inherited?'已有指点备降指令':armTitle(a);
 const foot=halt?'结束本次演示':next.end?'到达本条路径终点':question?'继续选择':'从这里播放';
 const action=next.i!=null?step(next.i):question?'下一项　'+(question.length>44?'核对后续条件':question):foot;
 const notes=choice.skip?'':inherited?'沿用指令中的备降点，直接开始校验，不重复选点或发令。':a.notes.join('　');
 let body=notes||action,follow='';
 if(!notes&&(halt||next.end))body=halt?'这条路径在此中断，后面的动作不再播放。':'这里已没有后续动作。';
 if(next.i!=null&&next.i>=a.start&&next.i<a.stop&&!choice.skip&&!notes){
  let end=next.i;
  for(let edge=route(state,end);edge.i!=null&&edge.i>end&&edge.i<a.stop;edge=route(state,end))end=edge.i;
  if(end>next.i)follow=step(end);
 }
 return {title,body,follow,action:notes&&action!==foot?action:foot,feedback:action};
}
function impactNotice(svg,state){
 const ui=sceneCues.get(svg),n=navigation.get(state.steps);
 if(!ui||!n)return;
 const result=n.effect;
 if(ui.effect===result)return;
 ui.effect=result;
 if(!ui.receipt){
  const b=document.createElement('button');b.type='button';b.className='um-receipt';
  b.title='重新选择这处分支';ui.box.prepend(b);ui.receipt=b;
 }
 const b=ui.receipt;
 b.replaceChildren();b.hidden=!result;
 if(!result){b.onclick=null;return}
 const {choice}=result,{title,feedback}=branchStory(state,result);
 for(const [cls,txt] of [['flag','已选情形'],['cond',title],['jump',feedback],['edit','改选 ›']]){
  const part=document.createElement('span');part.className='um-r-'+cls;part.textContent=txt;b.append(part);
 }
 b.onclick=()=>chooseBranch(state,choice.id,choice.skip?null:choice.index);
}


function armLabels(el,a){
 const colors=palette[a.type]||palette.rect;
 el.style.setProperty('--arm',colors[0]);el.style.setProperty('--pale',colors[1]);
}
function closeFlow(state){
 const n=navigation.get(state.steps);
 if(n?.dialog){n.dialog.close();n.dialog.remove();n.dialog=null}
}
// The last numbered arrow can still be followed by a note-only decision.
function atEnd(state){
 return navigation.get(state.steps)?.finished===state.i||route(state,state.i).end===true;
}
function forward(state,from,choice){
 const action=route(state,from,choice),n=navigation.get(state.steps);
 if(n){
   // Only carry state across an edge the player actually follows. When
   // revisiting an earlier decision, discard the outcome of its old arm.
   const origin=choice?structure(state).blocks[choice.id]?.start:from+1;
   const frame=n.frame;
   n.landing=frame&&origin>frame.i&&action.i>frame.i
     ?{target:action.i,before:frame}:null;
 }
 if(n)n.finished=action.end||action.halt!=null?state.i:null;
 if(action.i!=null)return action.i;
 if(n){
  n.api.pause();
  if(action.ask!=null)chooseBranch(state,action.ask,null,true);
  else if(action.halt!=null)chooseBranch(state,action.halt,null,false,true);
  else if(choice)chooseBranch(state,choice.id,choice.index,false,true,true);
 }
 return -1;
}
function chooseBranch(state,id,index,deciding=false,finished=false,complete=false){
 const n=navigation.get(state.steps);if(!n)return;
 const steps=state.steps,{blocks}=structure(state);
 const g=blocks[id];if(!g)return;
 if(!deciding&&!finished)n.api.pause();
 closeFlow(state);
 const box=document.createElement('dialog');n.dialog=box;
 box.className='um-choice';armLabels(box,g);
 const scenes=!finished&&situationSet(state).get(g.id);
 const title=complete?'本路径已结束':finished?'已到中断条件，停止本次演示':scenes?.title||({
  alt:'选择想看的情形',opt:'是否演示这段可选活动？',break:'出现了以下情况吗？',
  par:'并行活动',loop:'循环活动'
 }[g.type]||'分支活动');
 box.setAttribute('aria-label',title);
 box.innerHTML='<div class="um-choice-top"><strong>'+safe(title)+'</strong><button type="button" aria-label="关闭" class="um-close">×</button></div>'+
 '<div class="um-choice-body"></div>';
 document.body.append(box);
 const body=box.lastElementChild;
 function tag(name,text,css,parent=body){
  const el=document.createElement(name);el.textContent=text;el.className=css;parent.append(el);return el;
 }
 function close(){if(n.dialog===box)n.dialog=null;box.remove()}
 box.querySelector('.um-close').onclick=()=>box.close();
 box.onclose=close;
 box.onclick=e=>{if(e.target===box){const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()}};
 function proceed(option){
  if(state.steps!==steps){box.close();return}
  box.close();close();
  const change=branchEffect(state,option);
  n.effect=change.next.i==null?null:change;
  n.context=change.next.ask!=null||change.next.halt!=null||change.next.end?change:null;
  const i=forward(state,-1,option);
  if(i>=0)n.api.run(i);
 }
 if(deciding&&n.context){
  const change=n.context;
  const trail=tag('div','','um-trace');
  tag('strong','已选','',trail);
  const picked=branchStory(state,change);
  tag('span',picked.title,'',trail);
  // A note-only arm may be the only evidence of a state change.
  // Keep it visible at the next decision without creating a new message.
  if(!change.choice.skip&&!change.span&&picked.body&&picked.body!==picked.title)
    tag('p',picked.body,'um-note');
 }
 n.context=null;
 if(finished){
  const a=complete?g.arms[index]:g.arms[0];
  const selection=situationSet(state).get(id)?.options.get(a);
  tag('strong',a?(selection?.title||armTitle(a)):'已跳过此段，无后续步骤。','um-result');
  if(selection)tag('p',selection.body,'um-note');
  else for(const text of a?.notes||[])tag('p',text,'um-note');
  const b=tag('button','返回时序图','um-option');b.onclick=()=>box.close();
 }else{
  const help={
   loop:'按时序图演示一轮。可再次选择重播本轮。',
   par:'各路并行发生，播放器按图中顺序依次讲解。'
  }[g.type];
  if(help)tag('p',help,'um-note');
  const gallery=tag('div','','um-gallery');
  if(scenes?.options.get(g.arms[0])?.art)box.classList.add('um-illustrated');
  if(scenes)gallery.style.setProperty('--cols',String(scenes.options.size));
  const audit=tag('details','','um-audit');
  tag('summary',!deciding&&blocks.length>1?'查看时序依据或定位其他分支':'查看时序依据','',audit);
  if(!deciding&&blocks.length>1){
   const selector=tag('select','','um-select',audit);selector.setAttribute('aria-label','定位分支');
   for(const b of blocks){
    const name=situationSet(state).get(b.id)?.title||armTitle(b.arms[0]);
    const place=stepSpan(b.start,b.end+1)||'无独立消息';
    selector.add(new Option('第 '+(b.id+1)+' 处　'+b.type+'　'+place+'　·　'+name,b.id));
   }
   selector.value=String(g.id);
   selector.onchange=()=>chooseBranch(state,+selector.value);
  }
  for(const n of scenes?.relatedNotes||[])tag('div',n.text,'um-source',audit);
  function renderOption(a,skip=false){
   const option=skip?{id,skip:true}:{id,index:a.index};
   const effect=branchEffect(state,option),story=branchStory(state,effect);
   const live=!deciding&&(n.effect?.choice.id===id
    ?(skip?!!n.effect.choice.skip:n.effect.choice.index===a.index)
    :!skip&&(n.m.conditions||[]).some(c=>c.id===id&&a.index===c.index));
   const btn=tag('button','','um-option um-route'+(live?' is-current':'')+(skip?' um-skip':''),gallery);
   btn.type='button';if(skip)btn.dataset.skip='1';else btn.dataset.selectArm=a.index;
   if(live)btn.setAttribute('aria-current','true');
   if(story.art)btn.innerHTML=situationArt(story.art);
   const head=tag('span','','um-route-head',btn);
   tag('span',story.title,'um-name',head);
   if(live)tag('span','当前','um-current',head);
   tag('span',(story.follow?'先看　':'')+story.body,'um-description',btn);
   if(story.follow)tag('span','随后　'+story.follow,'um-description',btn);
   const action=tag('span',story.action,'um-action',btn);
   tag('span','›','um-chevron',action).setAttribute('aria-hidden','true');
   btn.onclick=()=>proceed(option);
   const source=tag('div','','um-source',audit);
   tag('strong',story.title,'',source);
   if(!skip)tag('div',a.kind+'　'+armTitle(a),'',source);
   if(!skip&&a.notes.length)tag('div',a.notes.join('　'),'',source);
   tag('div',effect.summary||effect.location,'um-source-range',source);
  }
  for(const a of g.arms)renderOption(a);
  if(g.type==='opt'||g.type==='break'||g.type==='alt'&&g.arms.length===1)renderOption(g.arms[0],true);
 }
 box.showModal();
}
function branchBar(el,state,m,api){
 style();
 selectCorridor(m);selectPassenger(m);
 const {blocks}=structure(state);
 let n=navigation.get(state.steps);
 if(!n){n={};navigation.set(state.steps,n)}
 if(n.m!==m)n.finished=null;
 if(n.effect&&n.effect.next.i!==m.i)n.effect=null;
 selectTask(n,m);
 n.api=api;n.m=m;
 el.replaceChildren();el.classList.add('um-conditions');
 const conditions=m.conditions||[];
 for(const a of conditions){
  const button=document.createElement('button');button.type='button';
  button.className='um-crumb';armLabels(button,a);button.title=controlTitle(a)+'　切换分支';
  const t=document.createElement('b');t.textContent=tagOf(a);
  const card=situationSet(state).get(a.id)?.options.get(blocks[a.id].arms[a.index]);
  const text=document.createElement('span');text.textContent=card?.title||guardLabel(a);
  if(!card)button.append(t);button.append(text);button.onclick=()=>chooseBranch(state,a.id,a.index);el.append(button);
 }
 if(blocks.length){
  const target=n.effect?.choice.id??conditions.at(-1)?.id??blocks.find(g=>g.start>=m.i)?.id??0;
  const link=document.createElement('button');link.className='um-open';link.type='button';
  link.textContent=n.effect||conditions.length?'切换分支 ▾':'分支总览 · '+blocks.length+' ▾';
  link.onclick=()=>chooseBranch(state,target);el.append(link);
 }
 const selected=n.effect?.choice;
 const related=selected&&situationSet(state).get(selected.id)?.relatedNotes;
 const visibleNotes=related?m.notes.filter(note=>!related.includes(note)):m.notes;
 if(visibleNotes.length){
  const notes=document.createElement('span');notes.className='um-annotations';
  notes.textContent=visibleNotes.map(n=>'注　'+n.text).join('　');el.append(notes);
 }
 el.hidden=!el.childElementCount;
}

function style(){
 if(document.getElementById('ucm-style'))return;
 const sheet=document.createElement('style');sheet.id='ucm-style';
 sheet.textContent=`

.um-conditions:not([hidden]){display:flex;align-items:center;flex-wrap:wrap;gap:5px;line-height:1.4;text-align:left}
.um-conditions .um-crumb,.um-conditions .um-open{display:inline-flex;align-items:center;max-width:100%;gap:5px;cursor:pointer;border:none;background:var(--pale);color:var(--arm);font:500 13px/1.45 "Microsoft YaHei",sans-serif;padding:3px 8px;border-radius:5px;text-align:left;white-space:normal;overflow-wrap:anywhere}
.um-conditions .um-crumb b{flex:none;white-space:nowrap;font:700 12px/1.45 Arial;letter-spacing:.4px}
.um-conditions .um-crumb:hover,.um-conditions .um-open:hover{box-shadow:inset 0 0 0 1px currentColor}
.um-conditions button.um-open{font-size:12px;background:#f2f4fb;color:#42469a;font-weight:600;white-space:nowrap}
.um-conditions .um-annotations{font-size:12px;color:#79531e;line-height:1.6}
.um-shell .um-info:has(.um-crumb),#stage #intro:has(.um-crumb){height:auto;min-height:100px;max-height:36%;padding-bottom:5px}
.um-choice{font:14px/1.55 "Microsoft YaHei",sans-serif;width:min(520px,94vw);max-width:94vw;max-height:86vh;box-sizing:border-box;position:fixed;margin:auto;border:1px solid #d6deeb;padding:0;background:white;color:#243455;border-radius:15px;box-shadow:0 20px 78px #20345336;text-align:left}
.um-choice::backdrop{background:rgba(23,35,65,.30)}
.um-choice-top{display:flex;align-items:center;gap:10px;padding:16px 18px 12px;border-bottom:1px solid #e7ecf3;font-size:17px}
.um-choice-top>b,.um-symbol{font:bold 13px/1.55 Arial;color:var(--arm);background:var(--pale);padding:4px 7px;border-radius:5px}
.um-choice-body{padding:16px 18px 18px;display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}
.um-choice button{cursor:pointer;font:inherit}
.um-choice .um-close{margin-left:auto;line-height:24px;font-size:23px;color:#566887;background:transparent;border:0;padding:0 6px}
.um-choice .um-select{background:white;color:#36517c;max-width:100%;font-size:14px;padding:8px 10px;border:1px solid #ced7e7;border-radius:7px}
.um-choice .um-note{font-size:13px;color:#5a6c88;line-height:1.6;margin:0}
.um-choice button.um-option{display:grid;align-items:center;grid-template-columns:auto 1fr auto;gap:6px 10px;padding:13px 12px;text-align:left;border:1px solid #d8dfed;background:white;border-radius:8px;color:#21314d;white-space:normal;line-height:1.55}
.um-choice .um-option.is-current,.um-choice .um-option:hover{border-color:var(--arm);background:var(--pale)}
.um-choice .um-option:hover b,.um-choice .um-option.is-current b{color:white;background:var(--arm)}
.um-choice .um-name{font-weight:650;overflow-wrap:anywhere}
.um-choice small{color:var(--arm);font-size:12px;text-align:right}
.um-choice .um-explain{grid-column:2/-1;font-size:13px;color:#556782}
.um-choice .um-option.um-skip{display:block;text-align:center;color:#42469a;font-weight:650}
.um-tile .um-path{display:block;max-width:100%;font-size:12px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding:2px 6px;background:var(--pale);color:var(--arm);border-radius:4px}


#app:has(#right .um-deck) #left,.ucp:has(.um-deck) .ucp-seq{display:none}
#app:has(#right .um-deck) #right{flex:1}
.ucp:not(.anim-only) .ucp-scene:has(.um-shell){height:clamp(445px,59vh,760px)}
.ucp:has(.um-deck) .ucp-scene{height:clamp(470px,72vh,920px)}

.ucp:has(.um-shell){container:ucview / inline-size;display:grid;grid-auto-columns:minmax(0,1fr)}
@container ucview (min-width:1050px){
 .ucp:not(.anim-only):not(:has(.um-deck))>.ucp-seq{grid-area:1/1;height:clamp(530px,69vh,860px);margin-right:4px}
 .ucp:not(.anim-only):not(:has(.um-deck))>.ucp-scene:has(.um-shell){grid-area:1/2;height:clamp(530px,69vh,860px);margin:0 0 0 4px}
 .ucp:not(.anim-only):not(:has(.um-deck))>.ucp-ctrl{grid-area:2/1/3/3}
 .ucp:not(.anim-only):not(:has(.um-deck))>.ucp-foot{grid-area:3/1/4/3}
}
.um-shell,.um-deck{font-family:"HarmonyOS Sans SC","Microsoft YaHei",sans-serif;color:#202d4b;box-sizing:border-box}
.um-shell *,.um-deck *{box-sizing:border-box}
.um-shell{width:100%;height:100%;min-height:235px;display:flex;flex-direction:column;overflow:hidden;background:linear-gradient(180deg,#fff 40%,#f5f8fe);text-align:left}
.um-shell .um-view{display:flex;flex:1;flex-direction:column;min-height:0}
.um-shell .um-info{height:clamp(86px,12vh,128px);flex-shrink:0;max-height:34%;overflow:auto;scrollbar-width:thin}
.um-shell .um-info .um-title,.um-shell .um-info .um-guard{max-height:none}
.um-shell .um-h{display:flex;align-items:center;gap:7px;padding:12px 16px 0;flex-wrap:wrap;line-height:1.45}
.um-shell .um-kind,.um-deck .um-kind{font-size:12px;letter-spacing:.2px;font-weight:700;white-space:normal}
.um-guard{color:#83672a;font-size:12px;margin:4px 16px 0;line-height:1.42;overflow:auto;max-height:12%;flex-shrink:0}
.um-shell .um-view svg.um-stage{display:block;min-height:0;flex:1;width:100%;height:0}
.um-shell .um-buttons{padding:6px 12px 9px;display:flex;justify-content:center;flex-wrap:wrap;gap:7px}
.um-shell button,.um-deck button{font:inherit;cursor:pointer}
.um-shell button.um-btn,.um-deck button.um-btn{color:#42469A;font-size:13px;font-weight:600;line-height:20px;padding:4px 11px;border-radius:6px;border:1px solid #d0d8ef;background:#fff;white-space:nowrap}
.um-shell button.um-btn:hover,.um-deck button.um-btn:hover{background:#f3f1fa}
.um-shell button:disabled,.um-deck button:disabled{opacity:.4;cursor:default}
.um-deck{container-type:inline-size;overflow:auto;overscroll-behavior:contain;width:100%;height:100%;min-height:0;flex:1;background:white;padding:0 12px 14px}
.um-deck .um-pager{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 0;position:sticky;top:0;z-index:4;background:white;border-bottom:1px solid #e5e9f4}
.um-pager span{color:#586886;font-size:13px;margin-right:auto}
.um-board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:0 16px;position:relative}
.um-deck button.um-tile{border:0;outline-offset:-2px;position:relative;display:flex;flex-direction:column;align-items:center;color:inherit;background:transparent;padding:8px 0 16px;min-width:0;overflow:visible;white-space:normal;line-height:1.42;border-radius:9px}
.um-deck button.um-tile:hover,.um-tile:focus-visible{background:#f6f8ff}
.um-deck button.um-tile.um-picked{background:linear-gradient(0deg,#f7f1fa,transparent 88%)}
.um-deck .um-tile svg{display:block;width:100%;height:auto;aspect-ratio:1080/790;max-height:214px;position:relative;pointer-events:none}
.um-deck .um-rail{display:grid;place-items:center;position:relative;width:100%;height:32px;margin:1px 0 6px}
.um-rail:before{content:"";position:absolute;left:0;right:0;height:3px;background:#929bcf}
.um-deck .um-tile:first-child .um-rail:before{left:50%}
.um-deck .um-tile:last-of-type .um-rail:before{right:50%}
.um-deck .um-reverse:last-of-type .um-rail:before{left:50%;right:0}
.um-rail i{display:grid;place-items:center;background:#42469a;color:white;border-radius:99px;font-size:14px;font-weight:700;font-style:normal;height:29px;min-width:29px;padding:0 6px;box-shadow:0 0 0 4px white;z-index:2}
.um-picked .um-rail i{background:#ab3e90}
.um-rail b{position:absolute;right:8%;width:9px;height:9px;border:solid #707ab7;border-width:2px 2px 0 0;transform:rotate(45deg)}
.um-reverse .um-rail b{right:auto;left:8%;transform:rotate(225deg)}
.um-tile:last-of-type b{display:none}
.um-tile .um-cap{font-size:clamp(13px,1.5cqw,17px);font-weight:650;max-width:100%;padding:0 10px;overflow-wrap:anywhere;text-align:center}
.um-tile .um-sub{font-size:12px;color:#63708b;padding:6px 8px 0;overflow-wrap:anywhere}
.um-tile .um-kind{margin-top:4px}
.um-turn{position:absolute;pointer-events:none;border:solid #929bcf;border-width:3px 3px 3px 0;border-radius:0 16px 16px 0;width:16px}
.um-turn.left{border-width:3px 0 3px 3px;border-radius:16px 0 0 16px}
/* Dedicated subtitle space keeps names, paths and branch buttons unobscured. */
.um-shell .um-view,#stage{container:ucscene / inline-size}
.um-shell .um-info,#stage #intro,.um-shell .um-info:has(.um-crumb),#stage #intro:has(.um-crumb){height:auto;min-height:0;max-height:25%;padding:10px 14px 4px;overflow:auto}
.um-shell .um-h,#stage .meta{display:flex;align-items:center;flex-wrap:wrap;gap:5px 12px;padding:0;margin:0;line-height:1.4}
.um-h .um-index,#stage #pos{color:#586886;font:600 13px/1.5 "HarmonyOS Sans SC","Microsoft YaHei",sans-serif;font-variant-numeric:tabular-nums}
.um-h .um-kind,#stage #kind{padding:2px 7px;border-radius:5px;font-size:12px;font-weight:650}
.um-shell .um-guard,#stage #cond{margin:5px 0 0;padding:0;max-height:none;overflow:visible}
.um-hold{display:inline-flex;align-items:center;gap:6px;margin-left:auto;color:#434f70;font:600 13px/1.5 "HarmonyOS Sans SC","Microsoft YaHei",sans-serif;cursor:pointer;white-space:nowrap;user-select:none}
.um-hold input[type=checkbox]{margin:0;width:15px;height:15px;flex:none;cursor:pointer;accent-color:#42469a}
.um-hold:has(:checked){color:#42469a}
.um-cue{position:relative;box-sizing:border-box;flex:none;margin:5px 2.5% 6px;background:#202d4b;border-radius:12px;color:white;overflow:hidden;box-shadow:0 3px 9px #15284a1c}
.um-copy{display:flex;align-items:center;justify-content:flex-start;gap:clamp(10px,2.2cqw,20px);padding:11px clamp(12px,3cqw,26px) 14px}
.um-number{flex:none;display:grid;place-items:center;border-radius:50%;width:clamp(36px,7.4cqw,56px);aspect-ratio:1;background:#ab3e90;color:white;font:700 clamp(16px,3.45cqw,26px)/1 Arial;letter-spacing:-.35px;font-variant-numeric:tabular-nums;box-shadow:0 0 0 2px #ffffff30}
.um-line{min-width:0;overflow-wrap:anywhere}
.um-speakers{display:flex;align-items:center;gap:3px 10px;flex-wrap:wrap;margin-bottom:3px}
.um-status{font:600 clamp(11px,1.9cqw,15px)/1.55 "Microsoft YaHei",sans-serif;padding:0 7px;border-radius:5px;background:#dce7ff1f;color:#d2dfff}
.um-status:empty{display:none}
.um-line{flex:1}
.ucp.anim-only .um-copy{padding:9px 20px 12px}
.ucp.anim-only .um-cue{width:min(1060px,95%);margin:5px auto 2px}
.ucp.anim-only .um-say{font-size:clamp(16px,2.1cqw,25px)}
.ucp.anim-only .um-view{position:relative}
@container ucview (min-width:1000px){
 @media (min-aspect-ratio: 7/5) {
   .ucp.anim-only .um-view .um-info{position:absolute;left:5px;top:8px;z-index:1;width:20%;max-height:68%;padding:10px 12px}
   /* Leave both side rails free for branch selection and playback commands. */
   .ucp.anim-only .um-view .um-cue{width:min(1060px,calc(60% - 16px));margin:12px auto 0}
   .ucp.anim-only .um-view .um-guard{margin-top:12px}
   .ucp.anim-only .um-view .um-buttons{position:absolute;top:9px;right:6px;max-width:20%}
   .ucp.anim-only .um-view .um-hold{margin:6px 3px}
   .ucp.anim-only .um-view .um-annotations{width:100%}
   .ucp.anim-only .um-view svg.um-stage{max-width:60%;margin:0 auto}
 }
}
.um-beat{font-size:13px;color:#c5d2f0;margin-left:auto;white-space:nowrap}
.um-cue[data-phase=act] .um-beat{color:#91eada}
.ucp.anim-only:has(.um-shell)>.ucp-ctrl{grid-area:2/1;margin-top:8px}
.ucp.anim-only:has(.um-shell)>.ucp-scene{grid-area:1/1;height:clamp(370px,74vh,950px)}
.ucp:has(.um-shell)>.ucp-foot{display:none}
.ucp #ucpFull[aria-pressed=true]{background:#eaefff;border-color:#aab9ed;color:#363e8c}
.ucp .ucp-ctrl{flex-wrap:wrap}
.ucp .ucp-ctrl input[type=range]{min-width:75px}
.ucp:has(.um-deck) #ucpFull{display:none}
@media(max-height:660px){.ucp.anim-only:has(.um-shell)>.ucp-scene{height:68vh}}

.um-lost .um-status{background:#833344;color:#fff2ee}
.um-directed .um-status{background:#185258;color:#b1fff5}
.um-directed .um-who span:last-child{color:#8be0d7}
.um-say{font:700 clamp(17px,3.45cqw,29px)/1.34 "HarmonyOS Sans SC","Microsoft YaHei",sans-serif;color:white;letter-spacing:.25px;text-wrap:pretty}
.um-who{font:600 clamp(13px,2.35cqw,18px)/1.4 "HarmonyOS Sans SC","Microsoft YaHei",sans-serif;margin:0 0 2px;display:flex;align-items:center;gap:10px;color:#c1d1ff}
.um-who i{flex:none;width:clamp(20px,5cqw,44px);height:0;border-top:2px solid #b2c1e0;position:relative}
.um-who i.um-dash{border-top-style:dashed}
.um-back .um-who{flex-direction:row-reverse;justify-content:flex-end}
.um-back .um-who i{transform:rotate(180deg)}
.um-who i:after{content:'';position:absolute;right:0;top:-5px;width:7px;height:7px;border-right:2px solid #c9d7fa;border-top:2px solid #c9d7fa;transform:rotate(45deg)}
.um-cue[data-arrow$=">>"] .um-who i:after{width:0;height:0;top:-6px;right:-1px;border:5px solid transparent;border-left:9px solid #c9d7fa;border-right:0;transform:none}
.um-cue[data-arrow$=">"]:not([data-arrow$=">>"]) .um-who i:after{display:none}
.um-lost .um-who i:after{width:14px;height:14px;top:-8px;right:-4px;border:0;background:linear-gradient(#ffabba,#ffabba) center/100% 2px no-repeat,linear-gradient(#ffabba,#ffabba) center/2px 100% no-repeat,#202d4b}
.um-who span:last-child{color:#f6afdf}
.um-own .um-who{color:#8be0d7}
.um-own .um-who i,.um-own .um-who span:last-child{display:none}
.um-meter{position:absolute;bottom:0;height:4px;left:0;right:0;background:#ffffff21}
.um-meter i{display:block;width:100%;height:100%;transform-origin:left center;background:linear-gradient(90deg,#9da6ff,#f38bd5)}
.um-cue[data-phase=hold] .um-meter i{background:#f3a0df}
#stage #film{margin-bottom:0}
@container ucscene (max-width:480px){
 .um-shell .um-info,#stage #intro,.um-shell .um-info:has(.um-crumb),#stage #intro:has(.um-crumb){padding:6px 8px 2px}
 .um-shell .um-h,#stage .meta{gap:3px 7px}
 .um-hold,.um-h .um-index,#stage #pos{font-size:12px}
 .um-copy{gap:10px;padding:8px 12px 11px}
 .um-cue{margin:4px 7px;border-radius:9px}
 .ucp.anim-only .um-copy{padding:8px 12px 11px}
 .um-shell .um-buttons{padding:4px 8px 6px}
}
@container ucview (max-width:1049px){
 .ucp:has(.um-shell)>.ucp-scene{order:-2;margin-top:0}
 .ucp:has(.um-shell)>.ucp-ctrl{order:-1}
}
@media(max-width:980px){
 #solo #leftside{height:clamp(510px,72svh,650px)}
}

.um-choice{width:min(648px,94vw);max-height:min(88vh,900px);overflow:auto;scrollbar-width:thin}
.um-choice .um-choice-top{position:sticky;top:0;z-index:1;background:#fff;padding:14px 18px}
.um-choice .um-choice-body{gap:10px;padding:14px 18px 18px}
.um-choice .um-select{width:100%;font:13px/1.55 "Microsoft YaHei",sans-serif;background:#f8f9fd}
.um-choice.um-illustrated{width:min(942px,94vw)}
.um-choice.um-illustrated .um-choice-top{padding:19px 24px 4px;border:0;font-size:21px;color:#182d50}
.um-choice.um-illustrated .um-choice-body{padding:14px 24px 15px;gap:15px}
.um-choice .um-close:focus-visible,.um-choice .um-audit summary:focus-visible{outline:2px solid #646bc8;outline-offset:2px;border-radius:5px}
.um-choice .um-gallery{display:grid;grid-template-columns:minmax(0,1fr);gap:10px}
.um-illustrated .um-gallery{grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:14px}
.um-choice .um-option.um-route{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:8px;padding:13px 16px 12px;background:white;border:1px solid #d6e0ee;color:#223357;border-radius:12px;text-align:left;font-weight:400;min-width:0;overflow-wrap:anywhere;white-space:normal}
.um-illustrated .um-option.um-route{padding:0 17px 15px;gap:10px;overflow:hidden}
.um-choice .um-route.is-current{border-color:#646ac0;box-shadow:inset 0 0 0 1px #646ac0}
.um-choice .um-route:hover,.um-choice .um-route:focus-visible{border-color:#484fa8;box-shadow:0 4px 14px #3440931c,inset 0 0 0 1px #484fa8;background:#f8f9ff}
.um-choice .um-picture{display:block;width:calc(100% + 32px);margin:1px -16px 5px;height:auto;max-height:148px;background:linear-gradient(170deg,#fbfcff,#eaf0fb);border-radius:10px 10px 0 0}
.um-choice .um-route-head,.um-choice .um-action,.um-choice .um-trace{display:flex;align-items:center;gap:8px;min-width:0}
.um-choice .um-route-head{color:#182c4d;font-size:16px;line-height:1.45}
.um-illustrated .um-route-head{font-size:17px}
.um-choice .um-current{background:#eceefd;color:#4147a0;border-radius:5px;white-space:nowrap;font-weight:600;padding:2px 6px;font-size:12px}
.um-illustrated .um-current{position:absolute;right:11px;top:10px;background:#42469a;color:#fff;padding:3px 8px}
.um-choice .um-description{font-size:14px;line-height:1.7;color:#475e7c}
.um-choice .um-action{font-weight:600;font-size:14px;line-height:1.6;color:#414797;margin-top:auto}
.um-illustrated .um-action{border-top:1px solid #e2e7f2;padding-top:12px}
.um-illustrated .um-description{padding-bottom:6px}
.um-choice .um-chevron{margin-left:auto;font:22px/1 Arial}
.um-choice .um-audit{color:#475c7a;font-size:13px;line-height:1.65}
.um-choice .um-audit summary{cursor:pointer;width:fit-content;padding:2px 0;color:#465c80}
.um-choice .um-source{margin-top:9px;padding:9px 12px;border-radius:7px;background:#f5f7fb;overflow-wrap:anywhere}
.um-choice .um-source strong{color:#213354}
.um-choice .um-source-range{color:#42469a}
.um-choice .um-select{margin-top:10px}
.um-choice .um-trace{align-items:baseline;border-radius:6px;color:#283f63;background:#edf1fa;padding:8px 11px;font-size:13px}
.um-choice .um-trace strong{flex:none;color:#43489a}
@media(prefers-reduced-motion:no-preference){
 @keyframes um-point{to{transform:translate(-6px,-5px)}}
 @keyframes um-scan{to{transform:translate(-9px,6px)}}
 @keyframes um-plan-check{to{stroke-dashoffset:-20}}
 @keyframes um-uplink{50%{opacity:.22}}
 .um-choice .um-route:is(:hover,:focus-visible) .um-point path{animation:um-point .95s ease-in-out infinite alternate}
 .um-choice .um-route:is(:hover,:focus-visible) .um-scan>g{animation:um-scan 1s ease-in-out infinite alternate}
 .um-choice .um-route:is(:hover,:focus-visible) .um-plan-check{animation:um-plan-check 1.8s linear infinite}
 .um-choice .um-route:is(:hover,:focus-visible) .um-uplink{animation:um-uplink 1.4s ease-in-out infinite}
}
@media(max-width:860px){
 .um-illustrated .um-gallery{grid-template-columns:minmax(0,1fr);gap:10px}
 .um-choice.um-illustrated{width:min(625px,94vw)}
 .um-choice.um-illustrated .um-choice-top{padding:12px 14px 3px;font-size:18px}
 .um-choice.um-illustrated .um-choice-body{padding:9px 12px;gap:9px}
 .um-illustrated .um-option.um-route{display:grid;grid-template-columns:minmax(82px,30%) minmax(0,1fr);gap:5px 10px;align-items:center;padding:10px}
 .um-illustrated .um-route-head{font-size:15px}
 .um-illustrated .um-current{position:static;font-size:11px;padding:1px 4px}
 .um-illustrated .um-description{font-size:13px;padding-bottom:0;line-height:1.55}
 .um-illustrated .um-action{border:0;padding:0;font-size:13px}
 .um-illustrated .um-endurance text,.um-illustrated .um-art-key{display:none}
 .um-illustrated .um-endurance{transform:translate(166px,4px) scale(1.95)}
 .um-illustrated .um-picture{grid-row:1/4;width:100%;margin:0;border-radius:8px;height:100%;max-height:112px}
}
:is(#journey #player .ucp,.um-shell) .um-conditions button.um-open{background:#42469a;color:#fff;font-size:13px;padding:5px 10px;line-height:1.45}
.um-conditions .um-crumb{font-weight:600}
:is(#journey #player .ucp,.um-shell) .um-cue button.um-receipt{display:flex;align-items:center;gap:9px 13px;flex-wrap:wrap;width:100%;text-align:left;font:600 14px/1.5 "Microsoft YaHei",sans-serif;color:#fff;background:#39438a;cursor:pointer;border:0;border-radius:0;padding:8px 18px;box-sizing:border-box}
:is(#journey #player .ucp,.um-shell) .um-cue button.um-receipt:hover{background:#424b99}
:is(#journey #player .ucp,.um-shell) .um-cue button.um-receipt:focus-visible{outline:2px solid #bbbfff;outline-offset:-3px}
.um-r-edit{color:#e3e9ff;white-space:nowrap;font-size:12px;padding-left:11px;border-left:1px solid #8996de}
.um-r-flag{color:#d6dcff;flex:none;font-size:12px;font-weight:500}
.um-r-cond{overflow-wrap:anywhere}
.um-r-jump{margin-left:auto;font-variant-numeric:tabular-nums;color:#a5ffe9}
@media(max-width:580px){
 .um-choice .um-choice-body{padding:10px;gap:8px}
 .um-choice:not(.um-illustrated) .um-option.um-route{padding:11px;gap:7px}
 .um-choice .um-route-head{font-size:14px}
 :is(#journey #player .ucp,.um-shell) .um-cue button.um-receipt{font-size:12px;gap:2px 6px;padding:6px 10px}
 .um-shell .um-r-jump{margin-left:0}
 .um-r-edit{margin-left:auto}
}
.um-choice .um-close{border-radius:6px;min-width:29px}
.um-choice .um-close:focus-visible{outline:2px solid #848ed3;outline-offset:1px}
.um-choice .um-close:hover{background:#edf0fb}
.um-choice .um-route:focus-visible{outline:2px solid #737bc8;outline-offset:2px}


.um-shell[hidden],.um-shell [hidden],.um-deck [hidden]{display:none!important}
`;
 document.head.appendChild(sheet);
}
function deck(host,rows,selected,select,close){
 style();
 host.classList.add('um-deck');let page=floor(Math.max(0,selected)/6),observer,raf,active=-1,alive=true;
 let tiles=[];
 host.innerHTML='<div class="um-pager"><span></span><button class="um-btn" data-p="-1">上一组</button><button class="um-btn" data-p="1">下一组</button><button class="um-btn" data-p="0">返回动画</button></div><div class="um-board"></div>';
 const board=host.lastElementChild;
 function layout(){
   if(!alive)return;
   let cols=host.clientWidth<410?1:host.clientWidth<740?2:3;
   board.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';
   tiles.forEach((o,i)=>{
    const r=floor(i/cols),rev=!!(r%2);
    o.btn.style.gridColumn=rev?cols-i%cols:1+i%cols;
    o.btn.style.gridRow=r+1;o.btn.classList.toggle('um-reverse',rev);
   });
   board.querySelectorAll('.um-turn').forEach(n=>n.remove());
   for(let i=cols;i<tiles.length;i+=cols){
     let a=tiles[i-1].rail.getBoundingClientRect(),b=tiles[i].rail.getBoundingClientRect(),y=board.getBoundingClientRect().top;
     const turn=document.createElement('span'),left=(i/cols)%2===0;
     turn.className='um-turn'+(left?' left':'');
     turn.style.cssText=(left?'left':'right')+':0;top:'+(a.top+14.5-y)+'px;height:'+(b.top-a.top+3)+'px';
     board.appendChild(turn);
   }
 }
 function stop(){
   cancelAnimationFrame(raf);
   let o=tiles[active];if(o)render(o.svg,o.m,.58,true);active=-1;
 }
 function preview(i){
   if(i===active)return;stop();
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   active=i;let time=performance.now();
   function tick(t){
    if(!alive||!host.isConnected||active!==i)return;
    let o=tiles[i],ms=timing(o.m).total;render(o.svg,o.m,pose(o.m,((t-time)%ms)/ms),true);
    raf=requestAnimationFrame(tick);
   }
   raf=requestAnimationFrame(tick);
 }
 function paint(){
   stop();board.replaceChildren();host.scrollTop=0;
   let start=page*6,end=Math.min(start+6,rows.length);
   host.querySelector('.um-pager span').textContent='时序 '+(start+1)+'–'+end+' / '+rows.length;
   host.querySelector('[data-p="-1"]').disabled=page===0;host.querySelector('[data-p="1"]').disabled=end===rows.length;
   tiles=rows.slice(start,end).map((m,i)=>{
    const btn=document.createElement('button');btn.type='button';btn.className='um-tile'+(m.i===selected?' um-picked':'');
    btn.innerHTML='<svg></svg><span class="um-rail"><i>'+(m.i+1)+'</i><b></b></span><span class="um-cap">'+safe(m.title)+'</span><span class="um-sub">'+safe(direction(m))+'</span><span class="um-kind" style="color:'+m.color+'">'+safe(m.tag)+'</span>';
    const a=m.conditions?.at(-1);
    if(a){
     const chip=document.createElement('span');chip.className='um-path';armLabels(chip,a);
     chip.textContent=controlTitle(a);btn.querySelector('.um-kind').before(chip);
    }
    board.appendChild(btn);
    let svg=btn.firstElementChild;render(svg,m,.58,true);
    btn.onpointerenter=()=>preview(i);btn.onpointerleave=stop;btn.onfocus=()=>preview(i);btn.onblur=stop;
    btn.title=[m.title,caption(m)].filter(Boolean).join('　');btn.onclick=()=>{stop();select(m.i)};
    btn.dataset.msg=m.num;return {btn,svg,m,rail:btn.querySelector('.um-rail')};
   });layout();
 }
 host.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{let d=Number(b.dataset.p);if(!d)return close();page+=d;paint()});
 paint();observer=new ResizeObserver(layout);observer.observe(host);observer.observe(board);
 return ()=>{alive=false;stop();observer.disconnect();host.replaceChildren();host.classList.remove('um-deck')};
}


// Connect either legacy player. Single steps and continuous playback use the same clock.
const attached=new WeakMap();
function attach(svg,state,now,api){
 if(!svg)return;
 const host=(svg.closest('.um-shell')||svg).parentElement;
 let r=attached.get(host);
 if(!r){
  style();
  const frame=document.createElement('section');frame.className='um-shell';
  frame.innerHTML='<div class="um-view"><div class="um-info"><div class="um-h"><span class="um-index"></span><span class="um-kind"></span></div><div class="um-guard"></div></div><div class="um-buttons"><button type="button" class="um-btn">重播本步</button><button type="button" class="um-btn">分镜矩阵</button></div></div><div hidden></div>';
  host.appendChild(frame);const view=frame.firstElementChild,grid=frame.lastElementChild;
  svg.classList.add('um-stage');view.insertBefore(svg,view.lastElementChild);
  r={frame,view,grid}; attached.set(host,r);
  r.close=()=>{if(r.detach)r.detach();r.detach=null;grid.hidden=true;view.hidden=false};
  const [one,map]=view.querySelectorAll('button');
  holdControl(view.querySelector('.um-h'),state);
  r.replay=()=>{api.pause();r.close();api.single()};
  one.onclick=r.replay;
  map.onclick=()=>{
   api.pause();view.hidden=true;grid.hidden=false;
   r.detach=deck(grid,plan(state),state.i,i=>{r.close();api.go(i);r.replay()},r.close);
  };
 }
 if(r.steps!==state.steps){
  if(r.steps)closeFlow({steps:r.steps});
  r.steps=state.steps;
 }
 const m=plan(state)[state.i];
 if((r.current!==m||state.playing)&&r.detach)r.close();
 if(!m){r.current=null;r.frame.hidden=true;render(svg,null,1);return;}
 r.frame.hidden=false;
 if(r.current!==m){
   r.current=m;
   r.view.querySelector('.um-info').scrollTop=0;
   const kind=r.view.querySelector('.um-kind'),guard=r.view.querySelector('.um-guard');
   r.view.querySelector('.um-index').textContent='时序 '+m.num+' / '+state.steps.length;
   kind.textContent=m.tag;kind.title=m.binding?.note||'';kind.style.color=m.color;kind.style.background=m.color+'0e';
   branchBar(guard,state,m,{pause:api.pause,run:api.run});
 }
 present(svg,navigation.get(state.steps)?.frame||m,now);
 impactNotice(svg,state);
}
function release(svg){if(!svg)return;const el=svg.closest('.um-shell');const r=el&&attached.get(el.parentElement);if(r){closeFlow({steps:r.steps});r.close()}}
function replay(svg){
 const el=svg?.closest('.um-shell'),r=el&&attached.get(el.parentElement);
 if(r&&r.current)r.replay();
}
function position(state){
 const m=plan(state)[state.i],track=m?.corridor?.trip,pax=m?.passengerTrip;
 const nav=navigation.get(state.steps),picked=nav?.effect;
 const live=nav?.frame;
 const model=sourceBindings.get(state.steps);
 const machine=(live?.i===state.i?live:m)?.before;
 const descent=live?.landingPart&&live.i===state.i?
  {level:live.level,endLevel:live.endLevel,phase:live.phase}:undefined;
 return {...(model?{stamp:model.stamp,machine}:{}),...(descent?{descent}:{}),choice:picked?.next.i===state.i?picked.choice:undefined,step:state.i,progress:sat(state.curP||0),hold:!!state.hold,single:!!state.stopAfter,side:track?.side,returned:track?.returned,leftAt:pax?.leftAt};
}
function restorePosition(state,saved){
 if(!saved||saved.step!==state.i)return;
 const model=sourceBindings.get(state.steps);
 if(model&&model.stamp!==saved.stamp){state.i=0;state.curP=0;return false}
 const choice=saved.choice;
 if(choice&&structure(state).blocks[choice.id]?.arms[choice.skip?0:choice.index]){
  const effect=branchEffect(state,choice);
  if(effect.next.i===state.i)navigation.set(state.steps,{...navigation.get(state.steps),effect});
 }
 state.curP=sat(saved.progress||0);
 state.stopAfter=!!saved.single;
 state.hold=!!saved.hold;
 const m=plan(state)[state.i],track=m?.corridor?.trip,pax=m?.passengerTrip;
 const d=saved.descent;
 if(m?.landingPart&&d&&descentPhases.has(d.phase)&&[d.level,d.endLevel].every(x=>Number.isFinite(x)&&x>=0&&x<=1)){
   const restore={phase:d.phase,level:d.level,endLevel:d.endLevel,airborne:d.level>0};
   navigation.set(state.steps,{...navigation.get(state.steps),landing:{target:state.i,restore}});
 }
 if(model&&validMachine(saved.machine)){
   navigation.set(state.steps,{...navigation.get(state.steps),landing:{target:state.i,machine:{...saved.machine}}});
 }
 if(track&&[-1,0,1].includes(saved.side)){
   track.side=saved.side;track.returned=!!saved.returned;
 }
 if(pax&&Number.isInteger(saved.leftAt)&&saved.leftAt>=0&&saved.leftAt<state.i&&plan(state)[saved.leftAt]?.action==='exit')
   pax.leftAt=saved.leftAt;
}
window.UCMotion={modelStamp:state=>sourceBindings.get(state.steps)?.stamp,readModel,inspectMapping,branchStory,branchEffect,position,restorePosition,timing,pose,stepMS,present,holdControl,branchBar,route,atEnd,forward,closeFlow,timeline,plan,diagram,direction,caption,render,deck,attach,release,replay};
})();
/* END UC-MOTION */
/* ---------- UC 动画播放器：时序图逐步揭示 + 2.5D 场景动画（供 A04 详情页使用） ---------- */
(function(){

  var ROW_H = 46;
  var sceneOnly=true;

  var S = { steps: [], parts: [], boxes: [], blocks: [], i: 0, playing: false, speed: 1, off: null, manual: false, lastOff: 0, rowsVisible: 1 };
  var raf = null, stepStart = 0;
  var refs = null;

  function drawSeq(){
    if(!refs)return;
    const {clientWidth:w,clientHeight:h}=refs.seqWrap;
    const height=w&&h?Math.max(310,Math.min(1300,Math.round(780*h/w))):420;
    const v=UCMotion.diagram(refs.seqSvg,S,height,playRow);
    if(refs.followBtn)refs.followBtn.style.display=S.manual&&v.auto!==v.first?'':'none';
  }

  function drawScene(progress){
    if(refs)UCMotion.attach(refs.sceneSvg,S,progress,{pause,single(){S.curP=0;play(true,true)},go:gotoStep,run(i){gotoStep(i);play(true)}});
  }
  function playRow(i){
    pause();gotoStep(i);UCMotion.replay(refs.sceneSvg);
  }

  /* ---------- 底部步骤条 ---------- */
  function updateFooter(){
    var st = S.steps[S.i];
    var tag = refs.footerTag, detail = refs.footerDetail, prog = refs.footerProg, bar = refs.footerBar;
    if (!tag) return;
    if (!st){ tag.textContent = ""; detail.textContent = ""; prog.textContent = ""; return; }
    if (st.kind === "msg" && st.code){
      var type = st.code.split("-")[0];
      tag.textContent = st.code;
      tag.className = "tag " + type;
      detail.textContent = st.text || "";
      bar.style.background = type === "ACT" ? "#1e6e3c" : "#1450a0";
    } else if (st.kind === "msg"){
      tag.textContent = "消息"; tag.className = "tag"; detail.textContent = st.text || ""; bar.style.background = "#8a919c";
    } else if (st.kind === "note"){
      tag.textContent = "说明"; tag.className = "tag"; detail.textContent = st.text || ""; bar.style.background = "#8a919c";
    } else {
      tag.textContent = "分镜"; tag.className = "tag";
      detail.textContent = st.kind === "blockend" ? ("结束 " + st.type) : ((st.type || "") + " " + (st.guard || "")).trim();
      bar.style.background = "#8a919c";
    }
    prog.textContent = "时序 " + (S.i + 1) + " / " + S.steps.length;
  }

  /* ---------- 播放控制 ---------- */
  var started = false;
  function followNow(){
    S.manual = false; S.off = null;
    drawSeq();
  }
  function bindSeqScroll(){
    var wrap = refs.seqWrap;
    if (!wrap) return;
    wrap.addEventListener("wheel", function(e){
      e.preventDefault();
      var delta = e.deltaY > 0 ? 1 : -1;
      var cur = S.lastOff || 0;
      S.off = cur + delta;
      S.manual = true;
      drawSeq();
    }, { passive: false });
    var drag = null;
    refs.abort=new AbortController();const listenerOpts={signal:refs.abort.signal};
    wrap.addEventListener("mousedown", function(e){
      if (e.button !== 0) return;
      drag = { y: e.clientY, off: S.lastOff || 0 };
      wrap.style.cursor = "grabbing";
    });
    window.addEventListener("mousemove", function(e){
      if (!drag || Math.abs(drag.y-e.clientY)<6 || !wrap.isConnected) return;
      var rows = (drag.y - e.clientY) / ROW_H;
      S.off = drag.off + Math.round(rows);
      S.manual = true;
      drawSeq();
    },listenerOpts);
    window.addEventListener("mouseup", function(){
      if (!drag) return;
      drag = null;
      wrap.style.cursor = "";
    },listenerOpts);
  }
  function setPlayLabel(txt){ if (refs && refs.playBtn) refs.playBtn.textContent = txt; }
  function showEndBtn(on){ if (refs && refs.endBtn) refs.endBtn.style.display = on ? "" : "none"; }
  function reflectPlayState(){
    if (S.playing) setPlayLabel("❚❚ 暂停播放");
    else if (S.curP>=1 && UCMotion.atEnd(S)) setPlayLabel("▶ 重新播放");
    else if (S.curP>=1) setPlayLabel("▶ 播放下一步");
    else if (S.i > 0||S.curP>0) setPlayLabel("▶ 继续播放");
    else setPlayLabel("▶ 开始播放");
  }
  function endPlay(){
    if(refs) UCMotion.release(refs.sceneSvg);
    S.playing = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    if(refs&&refs.layout)refs.layout.disconnect();
    if(refs&&refs.abort)refs.abort.abort();
    if (refs && refs.onEnd) refs.onEnd(S.i, S.speed, UCMotion.position(S));
    const close=refs?.onClose;refs=null;
    if(close)close();
  }
  function tick(ts){
    if (!S.playing) return;
    if (!stepStart) stepStart = ts;
    var dur = UCMotion.stepMS(S);
    var p = Math.min(1, (ts - stepStart) / dur);
    S.curP = p;
    drawScene(p);
    if (p >= 1){
      if(S.hold||S.stopAfter){pause();return}
      const target=UCMotion.forward(S,S.i);if(target<0)return;
      S.i=target; stepStart = 0; S.curP = 0; refresh();
    }
    raf = requestAnimationFrame(tick);
  }
  function play(chosen=false,single=false){
    started = true;
    S.manual = false; S.off = null;
    if (!S.steps.length) return;
    drawSeq();
    if (!chosen && S.curP>=1 && UCMotion.atEnd(S)){ S.i=0; S.curP=0; refresh(); }
    if(!chosen&&((!S.i&&!S.curP)||S.curP>=1)){
      const target=UCMotion.forward(S,S.curP>=1?S.i:-1);if(target<0)return;
      gotoStep(target);
    }
    S.stopAfter=single||(S.curP>0&&S.curP<1&&S.stopAfter);
    S.playing = true; stepStart = S.curP>0&&S.curP<1?performance.now()-S.curP*UCMotion.stepMS(S):0;
    setPlayLabel("❚❚ 暂停播放");
    showEndBtn(true);
    raf = requestAnimationFrame(tick);
  }
  function pause(){
    S.playing = false;
    if (raf) cancelAnimationFrame(raf);
    reflectPlayState();
    drawScene(S.curP);
  }
  function refresh(){
    if(S.playing)S.manual=false;
    if (!S.manual) S.off = null;
    drawSeq();
    drawScene(S.playing||S.curP>0 ? S.curP : .54);
    updateFooter();
    if (refs.seek){ refs.seek.max = String(Math.max(1, S.steps.length)); refs.seek.value = String(S.i + 1); }
    if (refs.stepLabel) refs.stepLabel.textContent = (S.steps.length ? S.i + 1 : 0) + " / " + S.steps.length;
  }
  function gotoStep(i){
    if (!S.steps.length) return;
    S.manual = false; S.off = null;
    S.curP=0;S.stopAfter=false;
    S.i = Math.max(0, Math.min(S.steps.length - 1, i));
    refresh();
    if (!S.playing) reflectPlayState();
  }

  function esc(t){ return String(t == null ? "" : t).replace(/[&<>"]/g, function(c){ return ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" })[c]; }); }

  /* ---------- 挂载 ---------- */
  function mount(box, mermaid, opts){
    opts = opts || {};
    var onClose = opts.onClose || null;
    if (window.__ucPlayStop) { try { window.__ucPlayStop(); } catch (e) {} }
    var parsed = (window.SeqView && window.SeqView.parse) ? window.SeqView.parse(mermaid || "") : { parts: [], steps: [], boxes: [], blocks: [] };
    parsed=UCMotion.timeline(parsed,mermaid||"",opts?.mapping||{offline:true});
    S.parts = parsed.parts || []; S.steps = parsed.steps || []; S.boxes = parsed.boxes || []; S.blocks = parsed.blocks || [];
    S.stopAfter=false;S.hold=false;stepStart=0;
    S.i = 0; S.playing = false; S.speed = (opts && opts.speed) || 1; S.off = null; S.manual = false; S.curP = 0;
    box.innerHTML =
      '<div class="ucp">'
      + '<div class="ucp-seq" id="ucpSeqWrap"><svg id="ucpSeq" viewBox="0 0 780 420" preserveAspectRatio="xMidYMid meet"></svg><button class="ucp-follow" id="ucpFollow" style="display:none">⤓ 回到当前步骤</button></div>'
      + '<div class="ucp-ctrl">'
      + '<button id="ucpRestart" title="重播">↺</button>'
      + '<button id="ucpPrev" title="浏览原图上一条消息">◀</button>'
      + '<button id="ucpPlay" class="primary">▶ 开始播放</button>'
      + '<button id="ucpNext" title="浏览原图下一条消息">▶</button>'
      + '<select id="ucpSpeed" title="播放倍速"><option value="0.5">0.5X</option><option value="1">1X</option><option value="2">2X</option><option value="4">4X</option><option value="8">8X</option><option value="16">16X</option></select>'
      + '<input id="ucpSeek" type="range" min="1" max="1" value="1" step="1" />'
      + '<span id="ucpStepLabel">1 / 1</span>'
      + '<button id="ucpFull" title="保留进度和分支，切换时序图">显示时序图</button>'
      + '<button id="ucpEnd" title="结束播放" style="display:none">✕ 结束播放</button>'
      + '</div>'
      + '<div class="ucp-scene" id="ucpSceneWrap"><svg id="ucpScene" viewBox="0 0 900 460" preserveAspectRatio="xMidYMid meet"></svg></div>'
      + '<div class="ucp-foot"><div class="bar" id="ucpBar"></div><div class="tag" id="ucpTag"></div><div class="detail" id="ucpDetail"></div><div class="prog" id="ucpProg"></div></div>'
      + '</div>';
    refs = {
      box: box,
      seqWrap: document.getElementById("ucpSeqWrap"), seqSvg: document.getElementById("ucpSeq"),
      sceneWrap: document.getElementById("ucpSceneWrap"), sceneSvg: document.getElementById("ucpScene"),
      playBtn: document.getElementById("ucpPlay"), seek: document.getElementById("ucpSeek"),
      stepLabel: document.getElementById("ucpStepLabel"),
      footerTag: document.getElementById("ucpTag"), footerDetail: document.getElementById("ucpDetail"),
      footerProg: document.getElementById("ucpProg"), footerBar: document.getElementById("ucpBar"),
      endBtn: document.getElementById("ucpEnd"), fullBtn: document.getElementById("ucpFull"),
      followBtn: document.getElementById("ucpFollow"),
      speedSel: document.getElementById("ucpSpeed"),
      root: box.querySelector(".ucp"), onEnd: opts.onEnd || null, onClose: onClose
    };
    document.getElementById("ucpPlay").onclick = function(){ if (S.playing) pause(); else play(); };
    document.getElementById("ucpRestart").onclick = function(){ pause(); S.manual = false; S.off = null; S.i = 0; S.curP=0; refresh(); play(); };
    document.getElementById("ucpPrev").onclick = function(){ if(S.i>0)playRow(S.i-1); };
    document.getElementById("ucpNext").onclick = function(){ if(S.i<S.steps.length-1)playRow(S.i+1); };
    document.getElementById("ucpSeek").oninput = function(e){ pause(); gotoStep(parseInt(e.target.value, 10) - 1); };
    document.getElementById("ucpSpeed").onchange = function(e){
      var sp = parseFloat(e.target.value) || 1;
      S.speed = sp;
      if (S.playing){
        // 平滑衔接：保持当前步骤已完成的进度比例
        stepStart = performance.now() - (S.curP || 0) * UCMotion.stepMS(S);
      }
    };
    document.getElementById("ucpEnd").onclick = endPlay;
    var followBtn = document.getElementById("ucpFollow");
    if (followBtn) followBtn.onclick = followNow;
    bindSeqScroll();
    refs.layout = new ResizeObserver(()=>{if(refs?.seqWrap.clientWidth)drawSeq()});
    refs.layout.observe(refs.seqWrap);
    function layout(){
      refs.root.classList.toggle("anim-only",sceneOnly);
      refs.fullBtn.setAttribute("aria-pressed",String(!sceneOnly));
      refs.fullBtn.textContent=sceneOnly?"显示时序图":"隐藏时序图";
      if(!sceneOnly)drawSeq();
    }
    refs.fullBtn.onclick=()=>{sceneOnly=!sceneOnly;layout()};
    layout();
    if (refs.speedSel) refs.speedSel.value = String(S.speed);
    if (typeof opts.resumeAt === "number" && opts.resumeAt >= 0 && opts.resumeAt < S.steps.length){
      S.i = opts.resumeAt;
      UCMotion.restorePosition(S,opts.position);
      started = true;
      showEndBtn(true);
    }
    refresh();
    if(S.steps.length){
      if(opts.single)playRow(S.i);
      else if(S.curP>=1)reflectPlayState();
      else play();
    }
    return { stop: stop };
  }
  function stop(){
    if(refs&&refs.layout)refs.layout.disconnect();
    if(refs&&refs.abort)refs.abort.abort();
    if(refs) UCMotion.release(refs.sceneSvg);
    S.playing = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;refs=null;
  }
  window.__ucPlayStop = stop;

  window.UcPlay = { mount: mount, stop: stop, finish:endPlay };
})();
